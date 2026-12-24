import json
import tempfile
import unittest
from pathlib import Path

import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from server import AutoRepair, ProjectGenerator, ProjectStore, Task, TaskRunner  # noqa: E402


class ProjectStoreTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.project = self.root / "001-test"
        (self.project / "pages").mkdir(parents=True)
        (self.project / "storyboard.json").write_text(
            json.dumps({"title": "测试", "pages": [{"id": "p01"}]}, ensure_ascii=False),
            encoding="utf-8",
        )
        (self.project / "script.js").write_text("const META = {};\n", encoding="utf-8")
        (self.project / "pages" / "p01.js").write_text("ENGINE.visual('p01', P => {});\n", encoding="utf-8")
        self.store = ProjectStore(self.root)

    def tearDown(self):
        self.temp.cleanup()

    def test_discovers_and_describes_project(self):
        projects = self.store.list_projects()
        self.assertEqual(projects[0]["name"], "001-test")
        self.assertEqual(projects[0]["pageCount"], 1)

    def test_discovers_project_nested_inside_collection(self):
        nested = self.root / "012-资本与商业" / "三角套汇"
        (nested / "pages").mkdir(parents=True)
        (nested / "storyboard.json").write_text(
            json.dumps({"title": "三角套汇", "pages": []}, ensure_ascii=False),
            encoding="utf-8",
        )
        (nested / "script.js").write_text("const META = {};\n", encoding="utf-8")

        projects = self.store.list_projects()
        names = [project["name"] for project in projects]

        self.assertIn("012-资本与商业/三角套汇", names)
        self.assertEqual(
            self.store.describe("012-资本与商业/三角套汇")["title"],
            "三角套汇",
        )

    def test_nested_project_path_cannot_escape_workspace(self):
        with self.assertRaises(ValueError):
            self.store.project_dir("012-资本与商业/../../outside")

    def test_writes_storyboard_atomically_and_formats_json(self):
        self.store.write_file("001-test", "storyboard.json", '{"pages": []}')
        self.assertEqual(json.loads((self.project / "storyboard.json").read_text(encoding="utf-8")), {"pages": []})

    def test_rejects_path_escape(self):
        with self.assertRaises(ValueError):
            self.store.write_file("001-test", "../outside.js", "bad")

    def test_builds_page_check_command(self):
        runner = TaskRunner(self.store)
        command = runner._command(self.project, "check_page", {"page": "p01"})
        self.assertEqual(command[-2:], ["--only", "p01"])

    def test_rejects_invalid_page(self):
        runner = TaskRunner(self.store)
        with self.assertRaises(ValueError):
            runner._command(self.project, "check_page", {"page": "../x"})

    def test_running_task_can_be_serialized_without_process_object(self):
        task = Task("abc", "001-test", "check", ["python", "check.py"])
        task.process = object()
        public = task.public()
        self.assertNotIn("process", public)
        self.assertEqual(public["id"], "abc")

    def test_copy_is_split_into_runnable_storyboard_and_pages(self):
        generator = ProjectGenerator(self.store)
        plan = generator.plan(
            "测试主题",
            "为什么时间总是不够用？我们常常低估任务切换的成本。每次被打断以后，大脑都要重新寻找上下文。把相似任务集中处理，可以减少这种损耗。最后给重要工作留出完整时间块。",
            "whiteboard",
            60,
        )
        self.assertGreaterEqual(len(plan["storyboard"]["pages"]), 2)
        self.assertEqual(len(plan["storyboard"]["pages"]), len(plan["pages"]))
        self.assertIn("root.SCRIPT", plan["script"])
        self.assertIn("ENGINE.visual('p01'", plan["pages"][0]["code"])
        for page in plan["storyboard"]["pages"]:
            self.assertTrue(all(len(beat["text"]) <= 8 for beat in page["beats"]))

    def test_portrait_plan_uses_vertical_layout(self):
        generator = ProjectGenerator(self.store)
        plan = generator.plan(
            "竖屏测试", "第一句介绍问题。第二句解释原因。第三句给出方法。第四句总结答案。",
            "whiteboard", 30, portrait=True,
        )
        code = "\n".join(page["code"] for page in plan["pages"])
        self.assertIn("x: 540, y: 1050", code)
        self.assertNotIn("1490, 690", code)
        self.assertTrue(plan["storyboard"]["portrait"])

    def test_long_copy_is_not_limited_to_twelve_pages(self):
        generator = ProjectGenerator(self.store)
        source = "".join(f"这是第{i}句，用来测试长文案自动生成。" for i in range(1, 41))
        plan = generator.plan("长文案测试", source, "whiteboard", 300)
        self.assertGreater(len(plan["storyboard"]["pages"]), 12)
        self.assertTrue(any(page["id"] == "p13" for page in plan["pages"]))
        self.assertTrue(all(1 <= len(page["beats"]) <= 3 for page in plan["storyboard"]["pages"]))

    def test_auto_repair_moves_subtitle_text_and_creates_backup(self):
        (self.project / "out").mkdir()
        (self.project / "out" / "check-report.json").write_text(json.dumps({"lint": [{
            "page": "p01", "kind": "subtitle-band",
            "msg": 'subtitle band (y>905): "答案" bottom 962',
            "data": {"text": "答案"},
        }]}, ensure_ascii=False), encoding="utf-8")
        source = "ENGINE.visual('p01', P => {\n  P.text('答案', { x: 960, y: 820, size: 38 });\n});\n"
        (self.project / "pages" / "p01.js").write_text(source, encoding="utf-8")
        result = AutoRepair(self.store).repair("001-test", "p01", "subtitle-band")
        repaired = (self.project / "pages" / "p01.js").read_text(encoding="utf-8")
        self.assertEqual(result["changedPages"], ["p01"])
        self.assertIn("y: (820 - 87)", repaired)
        self.assertTrue((self.project / result["backup"] / "pages" / "p01.js").is_file())

    def test_auto_repair_offsets_overlapping_text(self):
        (self.project / "out").mkdir()
        (self.project / "out" / "check-report.json").write_text(json.dumps({"lint": [{
            "page": "p01", "kind": "overlap", "msg": "text overlap", "data": {"a": "A", "b": "B"},
        }]}), encoding="utf-8")
        (self.project / "pages" / "p01.js").write_text(
            "ENGINE.visual('p01', P => {\n  P.text('A', { x: 800, y: 500 });\n  P.text('B', { x: 900, y: 520 });\n});\n",
            encoding="utf-8",
        )
        result = AutoRepair(self.store).repair("001-test")
        repaired = (self.project / "pages" / "p01.js").read_text(encoding="utf-8")
        self.assertEqual(result["changedPages"], ["p01"])
        self.assertIn("y: (520 - 70)", repaired)

    def test_auto_repair_expands_sparse_page(self):
        (self.project / "out").mkdir()
        (self.project / "out" / "check-report.json").write_text(json.dumps({"lint": [{
            "page": "p01", "kind": "sparse", "msg": "sparse page", "data": {"percent": 20},
        }]}), encoding="utf-8")
        result = AutoRepair(self.store).repair("001-test")
        repaired = (self.project / "pages" / "p01.js").read_text(encoding="utf-8")
        self.assertEqual(result["changedPages"], ["p01"])
        self.assertIn("P.box(220, 220, 1480, 600", repaired)


if __name__ == "__main__":
    unittest.main()
