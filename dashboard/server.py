from __future__ import annotations

import argparse
import json
import mimetypes
import os
import re
import subprocess
import sys
import threading
import uuid
from dataclasses import dataclass, field
from datetime import datetime
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, quote, unquote, urlparse


DASHBOARD_DIR = Path(__file__).resolve().parent
WORKSPACE_DIR = DASHBOARD_DIR.parent
SKILL_DIR = WORKSPACE_DIR / "skills" / "whiteboard-teacher-video"
SCRIPTS_DIR = SKILL_DIR / "scripts"
WEB_DIR = DASHBOARD_DIR / "web"

EDITABLE_FILES = {"storyboard.json", "script.js"}
MEDIA_SUFFIXES = {".jpg", ".jpeg", ".png", ".mp4", ".srt", ".json"}
STYLES = {"study", "whiteboard", "chalkboard", "warm-story", "tech-dark"}


def now_text() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def is_relative_to(path: Path, parent: Path) -> bool:
    try:
        path.relative_to(parent)
        return True
    except ValueError:
        return False


class ProjectStore:
    """All filesystem knowledge lives behind this small interface."""

    def __init__(self, root: Path):
        self.root = root.resolve()

    def list_projects(self) -> list[dict]:
        projects = []
        excluded = {".git", "skills", "dashboard"}
        for current, dirnames, _filenames in os.walk(self.root, topdown=True):
            path = Path(current)
            if path == self.root:
                dirnames[:] = [name for name in dirnames if name not in excluded]
                continue
            if (path / "storyboard.json").is_file() or (path / "script.js").is_file():
                name = path.relative_to(self.root).as_posix()
                projects.append(self.describe(name, include_content=False))
                dirnames.clear()
        projects.sort(key=lambda project: project["name"])
        return projects

    def project_dir(self, name: str) -> Path:
        normalized = name.replace("\\", "/")
        parts = normalized.split("/")
        if not parts or any(
            part in {"", ".", ".."} or not re.fullmatch(r"[\w.-]+", part, re.UNICODE)
            for part in parts
        ):
            raise ValueError("项目名称不合法")
        path = self.root.joinpath(*parts).resolve()
        if not is_relative_to(path, self.root) or not path.is_dir():
            raise FileNotFoundError(f"项目不存在: {name}")
        return path

    def describe(self, name: str, include_content: bool = True) -> dict:
        project = self.project_dir(name)
        storyboard_path = project / "storyboard.json"
        storyboard = None
        storyboard_error = None
        if storyboard_path.is_file():
            try:
                storyboard = json.loads(storyboard_path.read_text(encoding="utf-8"))
            except (OSError, json.JSONDecodeError) as exc:
                storyboard_error = str(exc)

        pages = []
        pages_dir = project / "pages"
        if pages_dir.is_dir():
            for path in sorted(pages_dir.glob("p*.js")):
                item = {"id": path.stem, "path": f"pages/{path.name}"}
                if include_content:
                    item["content"] = path.read_text(encoding="utf-8")
                snap = project / "out" / "snap" / f"{path.stem}.jpg"
                item["snapshot"] = (
                    f"/media/{quote(name, safe='')}/out/snap/{path.stem}.jpg?v={snap.stat().st_mtime_ns}"
                    if snap.is_file() else None
                )
                pages.append(item)

        report = self._read_json(project / "out" / "check-report.json")
        videos = []
        out_dir = project / "out"
        if out_dir.is_dir():
            for path in sorted(out_dir.glob("*.mp4"), key=lambda p: p.stat().st_mtime, reverse=True):
                videos.append({
                    "name": path.name,
                    "size": path.stat().st_size,
                    "updated": datetime.fromtimestamp(path.stat().st_mtime).isoformat(timespec="seconds"),
                    "url": f"/media/{quote(name, safe='')}/out/{path.name}",
                })

        audio_count = len(list((project / "audio").glob("*.wav"))) if (project / "audio").is_dir() else 0
        payload = {
            "name": name,
            "title": (storyboard or {}).get("title") or name,
            "style": (storyboard or {}).get("style") or "unknown",
            "duration": (report or {}).get("duration") or (storyboard or {}).get("durationSec"),
            "pageCount": len(pages),
            "audioCount": audio_count,
            "voiced": bool((project / "voice.js").is_file()),
            "checked": bool(report),
            "lintErrors": len((report or {}).get("lint", [])),
            "videos": videos,
            "pages": pages,
            "report": report,
            "storyboardError": storyboard_error,
        }
        if include_content:
            payload["storyboard"] = storyboard
            payload["storyboardText"] = storyboard_path.read_text(encoding="utf-8") if storyboard_path.is_file() else "{}\n"
            script_path = project / "script.js"
            payload["scriptText"] = script_path.read_text(encoding="utf-8") if script_path.is_file() else ""
        return payload

    def read_file(self, project_name: str, relative: str) -> str:
        path = self._editable_path(project_name, relative)
        return path.read_text(encoding="utf-8")

    def write_file(self, project_name: str, relative: str, content: str) -> dict:
        path = self._editable_path(project_name, relative)
        if relative == "storyboard.json":
            parsed = json.loads(content)
            if not isinstance(parsed, dict) or not isinstance(parsed.get("pages", []), list):
                raise ValueError("storyboard.json 必须是对象，pages 必须是数组")
            content = json.dumps(parsed, ensure_ascii=False, indent=2) + "\n"
        path.parent.mkdir(parents=True, exist_ok=True)
        temp = path.with_name(f".{path.name}.{uuid.uuid4().hex}.tmp")
        temp.write_text(content, encoding="utf-8", newline="\n")
        os.replace(temp, path)
        return {"path": relative, "savedAt": now_text(), "bytes": path.stat().st_size}

    def media_path(self, project_name: str, relative: str) -> Path:
        project = self.project_dir(project_name)
        path = (project / relative).resolve()
        allowed_root = (project / "out").resolve()
        if not is_relative_to(path, allowed_root) or path.suffix.lower() not in MEDIA_SUFFIXES or not path.is_file():
            raise FileNotFoundError("媒体文件不存在或不允许访问")
        return path

    def _editable_path(self, project_name: str, relative: str) -> Path:
        relative = relative.replace("\\", "/").lstrip("/")
        allowed = relative in EDITABLE_FILES or bool(re.fullmatch(r"pages/p\d+\.js", relative))
        if not allowed:
            raise ValueError("只允许编辑 storyboard.json、script.js 和 pages/pNN.js")
        project = self.project_dir(project_name)
        path = (project / relative).resolve()
        if not is_relative_to(path, project):
            raise ValueError("文件路径越界")
        return path

    @staticmethod
    def _read_json(path: Path) -> dict | None:
        try:
            return json.loads(path.read_text(encoding="utf-8")) if path.is_file() else None
        except (OSError, json.JSONDecodeError):
            return None


class ProjectGenerator:
    """Turn source copy into a runnable, editable first draft."""

    SECTION_NAMES = ("开场", "直觉", "机制", "例子", "收束")

    def __init__(self, store: ProjectStore):
        self.store = store

    def create(self, data: dict) -> dict:
        name = str(data.get("name", "")).strip()
        title = str(data.get("title", "")).strip()
        source = str(data.get("source", "")).strip()
        style = str(data.get("style", "whiteboard"))
        duration = int(data.get("duration", 60))
        portrait = bool(data.get("portrait"))
        if not re.fullmatch(r"[\w.-]+", name, re.UNICODE) or name in {"skills", "dashboard"}:
            raise ValueError("项目名只能包含文字、字母、数字、点、横线或下划线")
        if not title or len(title) > 80:
            raise ValueError("标题不能为空且不能超过 80 个字符")
        if len(source) < 20:
            raise ValueError("文案至少需要 20 个字符")
        if style not in STYLES or not 15 <= duration <= 600:
            raise ValueError("风格或目标时长不合法")
        target = (self.store.root / name).resolve()
        if target.exists():
            raise FileExistsError(f"项目已存在: {name}")

        plan = self.plan(title, source, style, duration, portrait)
        command = [
            sys.executable, str(SCRIPTS_DIR / "ftnew.py"), str(target),
            "--title", title, "--style", style, "--duration", str(duration),
        ]
        if portrait:
            command.append("--portrait")
        env = os.environ.copy()
        env["PYTHONUTF8"] = "1"
        result = subprocess.run(
            command, cwd=self.store.root, capture_output=True, text=True,
            encoding="utf-8", errors="replace", env=env,
            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0), timeout=120,
        )
        if result.returncode:
            raise RuntimeError((result.stdout + "\n" + result.stderr).strip() or "项目初始化失败")

        self.store.write_file(name, "storyboard.json", json.dumps(plan["storyboard"], ensure_ascii=False, indent=2))
        self.store.write_file(name, "script.js", plan["script"])
        for page in plan["pages"]:
            self.store.write_file(name, f"pages/{page['id']}.js", page["code"])
        return self.store.describe(name)

    def plan(self, title: str, source: str, style: str, duration: int, portrait: bool = False) -> dict:
        sentences = self._sentences(source)
        groups = self._groups(sentences)
        pages, script_pages, code_pages = [], [], []
        for index, cues in enumerate(groups):
            page_id = f"p{index + 1:02d}"
            section = self._section(index, len(groups))
            page_title = self._short_text(cues[0], 10)
            icon = self._icon("".join(cues))
            beats = [{
                "at": f"c{cue_index}",
                "object": self._object(icon),
                "action": self._action(cue_index, index == len(groups) - 1),
                "camera": "固定" if cue_index == 0 else "平移跟随",
                "text": self._short_text(cue, 8),
            } for cue_index, cue in enumerate(cues)]
            pages.append({"id": page_id, "section": section, "say": "".join(cues), "beats": beats})
            script_pages.append({"id": page_id, "section": section, "title": page_title, "cues": cues})
            code_pages.append({"id": page_id, "code": self._page_code(page_id, page_title, cues, icon, index == len(groups) - 1, portrait)})

        storyboard = {
            "title": title, "summary": self._short_text(source, 46), "durationSec": duration,
            "style": style, "portrait": portrait, "cast": "none", "sourceText": source,
            "status": "draft-needs-confirmation", "pages": pages,
        }
        return {"storyboard": storyboard, "script": self._script(title, style, script_pages), "pages": code_pages}

    @staticmethod
    def _sentences(source: str) -> list[str]:
        normalized = re.sub(r"\s+", "", source)
        raw = [part for part in re.split(r"(?<=[。！？!?；;])", normalized) if part]
        result = []
        for sentence in raw or [normalized]:
            while len(sentence) > 38:
                candidates = [m.end() for m in re.finditer(r"[，、：,]", sentence[:38])]
                cut = candidates[-1] if candidates else 36
                result.append(sentence[:cut])
                sentence = sentence[cut:]
            if sentence:
                if sentence[-1] not in "。！？!?；;":
                    sentence += "。"
                result.append(sentence)
        return result

    @staticmethod
    def _groups(sentences: list[str]) -> list[list[str]]:
        if len(sentences) <= 3:
            return [sentences]
        page_count = max(2, round(len(sentences) / 2.5))
        groups, cursor = [], 0
        for page_index in range(page_count):
            remaining, slots = len(sentences) - cursor, page_count - page_index
            take = min(3, max(1, round(remaining / slots)))
            groups.append(sentences[cursor:cursor + take])
            cursor += take
        if cursor < len(sentences):
            groups[-1].extend(sentences[cursor:])
        return [group for group in groups if group]

    def _section(self, index: int, count: int) -> str:
        if count == 1:
            return "核心观点"
        return self.SECTION_NAMES[min(4, round(index / max(1, count - 1) * 4))]

    @staticmethod
    def _short_text(text: str, limit: int) -> str:
        clean = re.sub(r"[^\w\u4e00-\u9fff%×.+-]", "", text, flags=re.UNICODE)
        return clean[:limit] or "核心观点"

    @staticmethod
    def _icon(text: str) -> str:
        choices = [
            (("时间", "小时", "分钟"), "clock"), (("学习", "知识", "阅读", "书"), "books"),
            (("钱", "收入", "价格", "成本"), "stack"), (("想法", "方法", "原因", "为什么"), "bulb"),
            (("技术", "程序", "芯片", "计算"), "cpu"), (("安全", "保护", "风险"), "shield"),
            (("目标", "结果", "完成"), "flag"), (("快", "增长", "未来"), "rocket"),
            (("人", "我们", "你"), "person"),
        ]
        return next((icon for words, icon in choices if any(word in text for word in words)), "puzzle")

    @staticmethod
    def _object(icon: str) -> str:
        return {"clock": "一只时钟", "books": "一摞书", "stack": "一叠硬币", "bulb": "一盏灯泡", "cpu": "一枚芯片", "shield": "一面盾牌", "flag": "一面旗帜", "rocket": "一枚火箭", "person": "一个人物剪影"}.get(icon, "一块拼图")

    @staticmethod
    def _action(cue_index: int, last: bool) -> str:
        return "沿箭头向右移动并停在终点" if last else ("从左侧沿曲线移动到画面中央", "绕中心转过半圈", "向右推动下一块图形")[cue_index % 3]

    @staticmethod
    def _script(title: str, style: str, pages: list[dict]) -> str:
        name = re.sub(r'[<>:"/\\|?*]', "", title)[:28] or "白板视频"
        lines = ["(function (root) {", "  const META = {", f"    style: {json.dumps(style)},", f"    title: {json.dumps(title, ensure_ascii=False)},", f"    name: {json.dumps(name, ensure_ascii=False)},", "    gap: 0.5,", "  };", "  const PAGES = ["]
        for page in pages:
            lines.append(f"    {{ id: '{page['id']}', section: {json.dumps(page['section'], ensure_ascii=False)}, title: {json.dumps(page['title'], ensure_ascii=False)}, cues: [")
            for index, cue in enumerate(page["cues"]):
                value = json.dumps(cue, ensure_ascii=False)
                lines.append(f"      {value}," if index < len(page["cues"]) - 1 else f"      {{ t: {value}, hold: 0.6 }},")
            lines.append("    ] },")
        return "\n".join(lines + ["  ];", "  root.SCRIPT = { META, PAGES };", "})(typeof window !== 'undefined' ? window : globalThis);", ""])

    @staticmethod
    def _page_code(page_id: str, title: str, cues: list[str], icon: str, last: bool, portrait: bool) -> str:
        labels = [ProjectGenerator._short_text(cue, 8) for cue in cues]
        lines = [f"/* 自动生成初稿：{title}。请在工作台中确认并微调。 */", f"ENGINE.visual('{page_id}', (P) => {{", f"  P.title({json.dumps(title, ensure_ascii=False)}, {{ accent: 'blue' }});", "  const { clamp } = PV;", "  const t0 = P.c(0);"]
        lines += [f"  const t{index} = P.c({index});" for index in range(1, len(cues))]
        center_x, center_y = (540, 650) if portrait else (960, 450)
        lines += [f"  P.icon('{icon}', {center_x}, {center_y}, 180, {{ at: t0, fill: 'blueF', color: 'blue' }});", f"  P.circle({center_x}, {center_y}, 260, {{ color: 'faint', at: t0 + 0.3, dur: 0.8 }});"]
        positions = [(540, 1050), (540, 1270), (540, 1490)] if portrait else [(430, 690), (960, 690), (1490, 690)]
        for index, label in enumerate(labels[:3]):
            x, y = positions[index]
            color = "ink" if index == 0 else "soft"
            lines.append(f"  P.text({json.dumps(label, ensure_ascii=False)}, {{ x: {x}, y: {y}, w: 380, align: 'c', size: 42, color: '{color}', at: t{index}, cps: 10 }});")
            if index:
                if portrait:
                    lines.append(f"  P.arrow(540, {positions[index - 1][1] + 75}, 540, {y - 35}, {{ color: 'orange', at: t{index}, dur: 0.6 }});")
                else:
                    lines.append(f"  P.arrow({positions[index - 1][0] + 180}, 715, {x - 180}, 715, {{ color: 'orange', at: t{index}, dur: 0.6 }});")
        if last:
            end_line = "rough.line(340, 1690, 340 + 400 * k, 1690" if portrait else "rough.line(760, 840, 760 + 400 * k, 840"
            lines += ["  P.liveRough((lt, rough) => {", f"    const k = clamp((lt - t{len(cues) - 1}) / 2.2);", f"    return [{end_line}, {{ color: 'orange', sw: 5 }})];", "  });"]
        else:
            lines.append(f"  P.cam([P.pan(P.endT - 1.0, {center_x}, {center_y}), P.back(P.endT - 0.2)]);")
        return "\n".join(lines + ["});", ""])


class AutoRepair:
    """Apply only deterministic, reversible fixes to page source files."""

    AUTO_KINDS = {
        "subtitle-band", "off-canvas", "small-text", "palette", "raw-markup", "nondeterministic",
        "overlap", "sparse", "text-heavy", "empty-opening", "empty-ending", "runtime", "api",
    }

    def __init__(self, store: ProjectStore):
        self.store = store

    def repair(self, project_name: str, page_id: str | None = None, kind: str | None = None) -> dict:
        project = self.store.project_dir(project_name)
        report = self.store._read_json(project / "out" / "check-report.json") or {}
        issues = report.get("lint") or []
        if page_id:
            if not re.fullmatch(r"p\d+", page_id):
                raise ValueError("page 必须是 pNN")
            issues = [issue for issue in issues if issue.get("page") == page_id]
        if kind:
            issues = [issue for issue in issues if issue.get("kind") == kind]

        page_ids = sorted({str(issue.get("page")) for issue in issues if issue.get("page")})
        if page_id and page_id not in page_ids:
            page_ids.append(page_id)
        timestamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
        backup_root = project / "out" / "repair-backups" / timestamp
        applied, skipped, changed_pages = [], [], []

        by_page = {pid: [issue for issue in issues if issue.get("page") == pid] for pid in page_ids}
        for pid in page_ids:
            relative = f"pages/{pid}.js"
            try:
                original = self.store.read_file(project_name, relative)
            except FileNotFoundError:
                skipped.append({"page": pid, "kind": "missing", "reason": "页面代码不存在"})
                continue
            content = original
            for issue in by_page.get(pid, []):
                content, result = self._apply_issue(content, issue, project)
                (applied if result else skipped).append(
                    {"page": pid, "kind": issue.get("kind"), **({"change": result} if result else {"reason": "该问题需要手动微调"})}
                )

            content, common = self._common_fixes(content, pid)
            applied.extend({"page": pid, "kind": item[0], "change": item[1]} for item in common)
            if content != original:
                backup = backup_root / "pages" / f"{pid}.js"
                backup.parent.mkdir(parents=True, exist_ok=True)
                backup.write_text(original, encoding="utf-8", newline="\n")
                self.store.write_file(project_name, relative, content)
                changed_pages.append(pid)

        return {
            "changedPages": changed_pages,
            "applied": applied,
            "skipped": skipped,
            "backup": str(backup_root.relative_to(project)).replace("\\", "/") if changed_pages else None,
        }

    def _apply_issue(self, content: str, issue: dict, project: Path) -> tuple[str, str | None]:
        kind = str(issue.get("kind", ""))
        data = issue.get("data") or {}
        text = str(data.get("text", ""))
        if kind == "subtitle-band" and text:
            match = re.search(r"y>(\d+).*bottom\s+(\d+)", str(issue.get("msg", "")))
            delta = max(50, int(match.group(2)) - int(match.group(1)) + 30) if match else 80
            return self._edit_text_line(content, text, lambda line: self._shift_property(line, "y", -delta), f"文字上移 {delta}px")
        if kind == "off-canvas" and text:
            match = re.search(r"box\s+(-?\d+),-?\d+–(-?\d+),", str(issue.get("msg", "")))
            storyboard = self.store._read_json(project / "storyboard.json") or {}
            width = 1080 if storyboard.get("portrait") else 1920
            delta = 0
            if match:
                x0, x1 = int(match.group(1)), int(match.group(2))
                delta = 70 - x0 if x0 < 40 else (width - 70) - x1 if x1 > width - 40 else 0
            if delta:
                direction = "右移" if delta > 0 else "左移"
                return self._edit_text_line(content, text, lambda line: self._shift_property(line, "x", delta), f"文字{direction} {abs(delta)}px")
        if kind == "small-text" and text:
            target = max(32, int(data.get("min", 24)) + 4)
            return self._edit_text_line(content, text, lambda line: re.sub(r"(\bsize\s*:\s*)\d+(?:\.\d+)?", rf"\g<1>{target}", line), f"字号提升到 {target}px")
        if kind == "palette" and data.get("name"):
            name = re.escape(str(data["name"]))
            updated, count = re.subn(rf"(['\"]){name}\1", "'ink'", content)
            return (updated, f"未知颜色 {data['name']} 替换为 ink") if count else (content, None)
        if kind == "raw-markup" and data.get("markup"):
            raw = str(data["markup"])
            symbols = {"\\lambda": "λ", "\\times": "×", "\\approx": "≈", "\\neq": "≠", "\\rightarrow": "→"}
            if raw in symbols and raw in content:
                return content.replace(raw, symbols[raw]), f"{raw} 替换为 {symbols[raw]}"
        if kind == "nondeterministic" and "Math.random()" in content:
            return content.replace("Math.random()", "PV.rng(17)"), "随机调用改为固定种子"
        if kind == "overlap" and data.get("b"):
            target = str(data["b"])
            return self._edit_text_line(content, target, lambda line: self._shift_property(line, "y", -70), "重叠文字上移 70px")
        if kind == "sparse":
            portrait = bool((self.store._read_json(project / "storyboard.json") or {}).get("portrait"))
            drawing = (
                "  P.box(150, 330, 780, 1120, { color: 'faint', at: 0, dur: 0.5, texture: false });\n"
                if portrait else
                "  P.box(220, 220, 1480, 600, { color: 'faint', at: 0, dur: 0.5, texture: false });\n"
            )
            return self._insert_before_end(content, drawing, "补充内容区构图边界")
        if kind == "text-heavy":
            def shrink(match):
                size = float(match.group(2))
                return match.group(1) + str(max(32, round(size * 0.82)))
            updated, count = re.subn(r"(\bsize\s*:\s*)(\d+(?:\.\d+)?)", shrink, content)
            return (updated, f"缩减 {count} 处大段文字字号") if count else (content, None)
        if kind == "empty-opening":
            portrait = bool((self.store._read_json(project / "storyboard.json") or {}).get("portrait"))
            cx, cy = (540, 650) if portrait else (960, 470)
            return self._insert_after_visual(content, f"\n  P.circle({cx}, {cy}, 140, {{ color: 'faint', at: 0, dur: 0.25 }});", "补充首屏即时图形")
        if kind == "empty-ending":
            portrait = bool((self.store._read_json(project / "storyboard.json") or {}).get("portrait"))
            drawing = (
                "  P.line(260, 1650, 820, 1650, { color: 'faint', at: Math.max(0, P.endT - 1), dur: 0.3 });\n"
                if portrait else
                "  P.line(400, 820, 1520, 820, { color: 'faint', at: Math.max(0, P.endT - 1), dur: 0.3 });\n"
            )
            return self._insert_before_end(content, drawing, "补充结尾持续图形")
        if kind in {"runtime", "api"}:
            repaired, changes = self._common_fixes(content, str(issue.get("page", "p01")))
            if changes:
                return repaired, "；".join(change for _, change in changes)
        return content, None

    @staticmethod
    def _edit_text_line(content: str, text: str, editor, description: str) -> tuple[str, str | None]:
        lines = content.splitlines(keepends=True)
        for index, line in enumerate(lines):
            if "P.text(" in line and text in line:
                updated = editor(line)
                if updated != line:
                    lines[index] = updated
                    return "".join(lines), description
        return content, None

    @staticmethod
    def _shift_property(line: str, prop: str, delta: int) -> str:
        pattern = rf"(\b{prop}\s*:\s*)([^,}}]+)"
        match = re.search(pattern, line)
        if not match:
            return line
        expression = match.group(2).strip()
        shifted = f"({expression} {'+' if delta >= 0 else '-'} {abs(delta)})"
        return line[:match.start(2)] + shifted + line[match.end(2):]

    @staticmethod
    def _insert_before_end(content: str, drawing: str, description: str) -> tuple[str, str | None]:
        position = content.rfind("});")
        if position < 0:
            return content, None
        return content[:position] + drawing + content[position:], description

    @staticmethod
    def _insert_after_visual(content: str, drawing: str, description: str) -> tuple[str, str | None]:
        match = re.search(r"ENGINE\.visual\([^\n]+\{", content)
        if not match:
            return content, None
        return content[:match.end()] + drawing + content[match.end():], description

    @staticmethod
    def _common_fixes(content: str, page_id: str) -> tuple[str, list[tuple[str, str]]]:
        changes = []
        updated, count = re.subn(r"P\.(check|cross)\(([^,]+),\s*([^,]+),\s*\{", r"P.\1(\2, \3, 64, {", content)
        if count:
            changes.append(("check-cross-args", f"补全 {count} 个勾/叉尺寸参数"))
        seed = max(1, int(re.sub(r"\D", "", page_id) or "1"))
        updated2, count = re.subn(r"Math\.random\(\)", f"PV.rng({seed})", updated)
        if count:
            changes.append(("deterministic-random", f"替换 {count} 个随机调用"))
        return updated2, changes


@dataclass
class Task:
    id: str
    project: str
    action: str
    command: list[str]
    status: str = "queued"
    progress: int = 0
    created_at: str = field(default_factory=now_text)
    started_at: str | None = None
    ended_at: str | None = None
    return_code: int | None = None
    logs: list[str] = field(default_factory=list)
    process: subprocess.Popen | None = field(default=None, repr=False)

    def public(self) -> dict:
        return {
            "id": self.id,
            "project": self.project,
            "action": self.action,
            "command": list(self.command),
            "status": self.status,
            "progress": self.progress,
            "created_at": self.created_at,
            "started_at": self.started_at,
            "ended_at": self.ended_at,
            "return_code": self.return_code,
            "logs": list(self.logs),
        }


class TaskRunner:
    """A single interface hides command construction, execution and progress."""

    def __init__(self, store: ProjectStore):
        self.store = store
        self.tasks: dict[str, Task] = {}
        self.lock = threading.Lock()

    def start(self, project: str, action: str, options: dict) -> dict:
        project_dir = self.store.project_dir(project)
        command = self._command(project_dir, action, options)
        task = Task(uuid.uuid4().hex[:12], project, action, command)
        with self.lock:
            active = [t for t in self.tasks.values() if t.project == project and t.status in {"queued", "running"}]
            if active:
                raise RuntimeError(f"项目已有任务运行中: {active[0].action}")
            self.tasks[task.id] = task
        threading.Thread(target=self._run, args=(task, project_dir), daemon=True).start()
        return task.public()

    def get(self, task_id: str) -> dict:
        with self.lock:
            task = self.tasks.get(task_id)
            if not task:
                raise FileNotFoundError("任务不存在")
            return task.public()

    def list_for(self, project: str | None = None) -> list[dict]:
        with self.lock:
            tasks = list(self.tasks.values())
            if project:
                tasks = [task for task in tasks if task.project == project]
            return [task.public() for task in sorted(tasks, key=lambda t: t.created_at, reverse=True)[:30]]

    def cancel(self, task_id: str) -> dict:
        with self.lock:
            task = self.tasks.get(task_id)
            if not task:
                raise FileNotFoundError("任务不存在")
            if task.process and task.status == "running":
                task.process.terminate()
                task.logs.append(f"[{now_text()}] 已请求停止任务")
            return task.public()

    def _command(self, project: Path, action: str, options: dict) -> list[str]:
        python = sys.executable
        if action == "check":
            return [python, str(SCRIPTS_DIR / "ftcheck.py"), str(project)]
        if action == "check_page":
            page = str(options.get("page", ""))
            if not re.fullmatch(r"p\d+", page):
                raise ValueError("page 必须是 pNN")
            return [python, str(SCRIPTS_DIR / "ftcheck.py"), str(project), "--only", page]
        if action == "voice":
            backend = str(options.get("backend", "edge"))
            if backend not in {"edge", "apiz"}:
                raise ValueError("不支持的配音后端")
            command = [python, str(SCRIPTS_DIR / "ftvoice.py"), str(project), "--backend", backend]
            voice = str(options.get("voice", "")).strip()
            speed = str(options.get("speed", "")).strip()
            if voice:
                command += ["--voice", voice]
            if speed:
                float(speed)
                command += ["--speed", speed]
            return command
        if action in {"preview", "render"}:
            fps = int(options.get("fps", 24 if action == "preview" else 30))
            workers = int(options.get("workers", 2))
            if fps not in {24, 25, 30, 60} or not 1 <= workers <= 12:
                raise ValueError("fps 或 workers 超出允许范围")
            command = [
                python, str(SCRIPTS_DIR / "ftrender.py"), str(project),
                "--fps", str(fps), "--workers", str(workers),
            ]
            if action == "preview" or options.get("skipSubs"):
                command.append("--skip-subs")
            return command
        raise ValueError(f"未知任务: {action}")

    def _run(self, task: Task, cwd: Path) -> None:
        task.status = "running"
        task.started_at = now_text()
        task.logs.append(f"[{task.started_at}] $ {' '.join(task.command)}")
        env = os.environ.copy()
        env.update({"PYTHONUTF8": "1", "PYTHONUNBUFFERED": "1"})
        creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
        try:
            process = subprocess.Popen(
                task.command,
                cwd=cwd,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                encoding="utf-8",
                errors="replace",
                bufsize=1,
                env=env,
                creationflags=creationflags,
            )
            task.process = process
            assert process.stdout is not None
            for raw in process.stdout:
                line = raw.rstrip()
                if line:
                    task.logs.append(line)
                    task.logs[:] = task.logs[-1200:]
                    task.progress = self._estimate_progress(task, line)
            task.return_code = process.wait()
            task.status = "success" if task.return_code == 0 else "failed"
            task.progress = 100 if task.return_code == 0 else task.progress
        except Exception as exc:  # keep UI alive and expose the actionable error
            task.status = "failed"
            task.logs.append(f"启动失败: {exc}")
            task.return_code = -1
        finally:
            task.process = None
            task.ended_at = now_text()

    @staticmethod
    def _estimate_progress(task: Task, line: str) -> int:
        if task.action in {"check", "check_page"}:
            if "时间轴" in line:
                return 10
            if "lint" in line:
                return 45
            if "拼图" in line or "out/snap" in line:
                return 75
            if "质检完成" in line:
                return 95
        elif task.action == "voice":
            match = re.search(r"(\d+)\s*/\s*(\d+)", line)
            if match and int(match.group(2)):
                return min(95, int(match.group(1)) * 100 // int(match.group(2)))
            return max(task.progress, 8)
        else:
            match = re.search(r"(\d+)\s*/\s*(\d+)", line)
            if match and int(match.group(2)):
                return min(90, int(match.group(1)) * 90 // int(match.group(2)))
            if "校验" in line:
                return 96
            if "成片" in line:
                return 99
            return max(task.progress, 5)
        return task.progress


STORE = ProjectStore(WORKSPACE_DIR)
GENERATOR = ProjectGenerator(STORE)
REPAIR = AutoRepair(STORE)
TASKS = TaskRunner(STORE)


class Handler(BaseHTTPRequestHandler):
    server_version = "WhiteboardStudio/1.0"

    def do_GET(self) -> None:
        try:
            parsed = urlparse(self.path)
            path = unquote(parsed.path)
            raw_path = parsed.path
            query = parse_qs(parsed.query)
            if path == "/api/projects":
                return self.json_response({"projects": STORE.list_projects()})
            if path.startswith("/api/projects/"):
                name = path.removeprefix("/api/projects/")
                return self.json_response(STORE.describe(name))
            if path == "/api/tasks":
                project = query.get("project", [None])[0]
                return self.json_response({"tasks": TASKS.list_for(project)})
            if path.startswith("/api/tasks/"):
                return self.json_response(TASKS.get(path.rsplit("/", 1)[-1]))
            if path.startswith("/media/"):
                media_path = raw_path.removeprefix("/media/")
                encoded_project, marker, relative = media_path.partition("/out/")
                if not marker or not encoded_project or not relative:
                    raise FileNotFoundError("媒体路径无效")
                return self.file_response(STORE.media_path(unquote(encoded_project), f"out/{unquote(relative)}"))
            if path == "/" or path == "/index.html":
                return self.file_response(WEB_DIR / "index.html", cache=False)
            if path.startswith("/static/"):
                static_path = (WEB_DIR / path.removeprefix("/static/")).resolve()
                if not is_relative_to(static_path, WEB_DIR.resolve()):
                    raise FileNotFoundError("静态文件路径无效")
                return self.file_response(static_path, cache=False)
            raise FileNotFoundError("页面不存在")
        except Exception as exc:
            self.error_response(exc)

    def do_PUT(self) -> None:
        try:
            if self.path != "/api/files":
                raise FileNotFoundError("接口不存在")
            body = self.read_json()
            result = STORE.write_file(str(body.get("project", "")), str(body.get("path", "")), str(body.get("content", "")))
            self.json_response(result)
        except Exception as exc:
            self.error_response(exc)

    def do_POST(self) -> None:
        try:
            if self.path == "/api/projects":
                return self.json_response(GENERATOR.create(self.read_json()), HTTPStatus.CREATED)
            if self.path == "/api/repair":
                body = self.read_json()
                return self.json_response(REPAIR.repair(
                    str(body.get("project", "")), body.get("page"), body.get("kind")
                ))
            if self.path == "/api/tasks":
                body = self.read_json()
                result = TASKS.start(str(body.get("project", "")), str(body.get("action", "")), body.get("options") or {})
                return self.json_response(result, HTTPStatus.ACCEPTED)
            if self.path.startswith("/api/tasks/") and self.path.endswith("/cancel"):
                task_id = self.path.split("/")[-2]
                return self.json_response(TASKS.cancel(task_id))
            raise FileNotFoundError("接口不存在")
        except Exception as exc:
            self.error_response(exc)

    def read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length > 5_000_000:
            raise ValueError("请求内容过大")
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def json_response(self, payload: object, status: int = HTTPStatus.OK) -> None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def file_response(self, path: Path, cache: bool = True) -> None:
        if not path.is_file():
            raise FileNotFoundError("文件不存在")
        content_type = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        size = path.stat().st_size
        range_header = self.headers.get("Range")
        start, end = 0, size - 1
        status = HTTPStatus.OK
        if range_header:
            match = re.fullmatch(r"bytes=(\d*)-(\d*)", range_header.strip())
            if match:
                start = int(match.group(1) or 0)
                end = min(int(match.group(2) or size - 1), size - 1)
                status = HTTPStatus.PARTIAL_CONTENT
        length = max(0, end - start + 1)
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(length))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "private, max-age=300" if cache else "no-store")
        if status == HTTPStatus.PARTIAL_CONTENT:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.end_headers()
        with path.open("rb") as handle:
            handle.seek(start)
            remaining = length
            while remaining:
                chunk = handle.read(min(1024 * 1024, remaining))
                if not chunk:
                    break
                try:
                    self.wfile.write(chunk)
                except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                    # Browsers routinely close a video range request after seeking,
                    # pausing or switching tabs. The media response is still valid.
                    break
                remaining -= len(chunk)

    def error_response(self, exc: Exception) -> None:
        status = HTTPStatus.NOT_FOUND if isinstance(exc, FileNotFoundError) else HTTPStatus.BAD_REQUEST
        if isinstance(exc, RuntimeError):
            status = HTTPStatus.CONFLICT
        self.json_response({"error": str(exc)}, status)

    def log_message(self, fmt: str, *args: object) -> None:
        if getattr(self.server, "verbose", False):
            super().log_message(fmt, *args)


def main() -> int:
    parser = argparse.ArgumentParser(description="白板讲解视频本地控制台")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--verbose", action="store_true")
    args = parser.parse_args()
    server = ThreadingHTTPServer((args.host, args.port), Handler)
    server.verbose = args.verbose
    print(f"白板视频工作台已启动: http://{args.host}:{args.port}")
    print(f"项目目录: {WORKSPACE_DIR}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n工作台已停止")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
