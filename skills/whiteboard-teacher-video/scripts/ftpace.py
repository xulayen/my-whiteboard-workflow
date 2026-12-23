"""单笔节奏检查：任意时刻画面上只有一支笔。

规则（见 SKILL.md「★★ 单笔节奏」与 references/audio-sync.md 铁律 A/B）：
  1. 不同绘制单元之间 at 至少错开 0.5s，同一单元内标签允许晚 0.2–0.4s。
  2. 任何元素的 at 不得早于它所属 cue 的语音起点（不预画）。
  3. 开场前 3.5 秒必须是钩子：首句 ≤ 22 字、念完 ≤ 3.5s、不是寒暄；
     问句开场允许，但必须在 3.5s 内接上承诺/结论（见 SKILL.md「★★ 前 3 秒钩子」）。

这个脚本只做机器能判的部分：把 pages/pNN.js 里的 `at:` 表达式求值成页内秒，
聚类找「同一时刻多笔齐发」的簇，再对着时间轴报违规。构图好坏仍需看图。

用法
----
  python ftpace.py <项目目录> [--only p01,p02] [--gap 0.5] [--json]

产物
----
  stdout 人类可读摘要；--json 时输出结构化结果。
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ftlib import ENGINE, SkillError, run_node_capture  # noqa: E402

# at: 后面的表达式，取到逗号/右括号/行尾为止
AT_RE = re.compile(r"\bat\s*:\s*([^,}\n]+)")
# 别名赋值：const t0 = P.c(0), t1 = P.c(1) 这类逗号连写也要抓到
ALIAS_RE = re.compile(r"(\w+)\s*=\s*(P\.(?:cw?|ce)\([^)]*\)|P\.endT)")
# 页内 P.c(n) / P.cw(n, '词') / P.ce(n) / P.endT
CALL_RE = re.compile(r"P\.(c|ce)\((\d+)\)|P\.cw\((\d+),\s*'([^']*)'|P\.endT")
# 开场不许出现的寒暄/自我介绍句式（命中即判违规）
BORING_OPENERS = ("大家好", "欢迎来到", "今天我们来聊", "今天我们聊", "最近很多人问", "我是", "这里是")


def eval_expr(expr: str, cues: list[dict], alias: dict[str, float], end_t: float, cw_bias: float) -> float | None:
    """把 at 表达式求值成页内相对秒；认不出来就返回 None。"""
    e = expr.strip()

    def sub(m: re.Match) -> str:
        kind, idx, widx, _word = m.group(1), m.group(2), m.group(3), m.group(4)
        if kind in ("c", "ce"):
            i = int(idx)
            if i >= len(cues):
                return "None"
            base = cues[i]["at"]
            return repr(base + (0.0 if kind == "c" else cues[i].get("dur", 3.0)))
        if widx is not None:  # P.cw(i, '词')
            i = int(widx)
            if i >= len(cues):
                return "None"
            return repr(cues[i]["at"] + cw_bias)  # 无字级时间戳时按句首+偏置估
        return repr(end_t)  # P.endT

    e2 = CALL_RE.sub(sub, e)
    for k, v in alias.items():
        e2 = re.sub(rf"\b{re.escape(k)}\b", repr(v), e2)
    if "None" in e2:
        return None
    try:
        return float(eval(e2, {"__builtins__": {}}, {}))  # 限定表达式，只含数字与 + - * /
    except Exception:
        return None


def analyse_page(src: str, cues: list[dict], gap: float, cw_bias: float) -> dict:
    end_t = cues[-1]["at"] + cues[-1].get("dur", 3.0)
    alias: dict[str, float] = {}
    for m in ALIAS_RE.finditer(src):
        name, call = m.group(1), m.group(2)
        if call == "P.endT":
            alias[name] = end_t
            continue
        val = eval_expr(call, cues, {}, end_t, cw_bias)
        if val is not None:
            alias[name] = val

    times: list[float] = []
    for m in AT_RE.finditer(src):
        v = eval_expr(m.group(1), cues, alias, end_t, cw_bias)
        if v is not None:
            times.append(round(v, 2))
    times.sort()

    # 聚类：相邻间隔 < gap 视为同一簇（同一单元标签允许 0.2–0.4s，故 gap 默认 0.5）
    clusters: list[list[float]] = []
    for t in times:
        if clusters and t - clusters[-1][-1] < gap:
            clusters[-1].append(t)
        else:
            clusters.append([t])

    dense = [c for c in clusters if len(c) >= 3]      # 3 笔及以上同刻：明确违规
    tight = [c for c in clusters if len(c) == 2]      # 2 笔：可能是图形+标签，人工判断

    early = [t for t in times if t < cues[0]["at"] - 0.05]

    def label(t: float) -> str:
        """把一个时刻翻译成「第几秒 / 属于第几句」。"""
        i = 0
        for k, c in enumerate(cues):
            if t >= c["at"]:
                i = k
        off = t - cues[i]["at"]
        return f"{t:.1f}s（第{i + 1}句 +{off:.1f}s）"

    return {
        "elements": len(times),
        "times": times,
        "dense": [{"at": c[0], "n": len(c), "where": label(c[0])} for c in dense],
        "tight": [{"at": c[0], "n": len(c), "where": label(c[0])} for c in tight],
        "early": early,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="单笔节奏检查")
    ap.add_argument("project")
    ap.add_argument("--only", default=None, help="只查某几页，如 p01,p02")
    ap.add_argument("--gap", type=float, default=0.5, help="同刻判定阈值（默认 0.5s）")
    ap.add_argument("--cw-bias", type=float, default=0.4, help="P.cw 无字级时间戳时的估计偏置（默认 0.4s）")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()

    project = Path(args.project).resolve()
    if not (project / "script.js").exists():
        raise SkillError(f"{project} 下没有 script.js")
    pages_dir = project / "pages"
    if not pages_dir.is_dir():
        raise SkillError(f"{project} 下没有 pages/")

    tl = json.loads(run_node_capture([str(ENGINE / "tools" / "pages.mjs"), "--json"], cwd=project))
    pages = {p["id"]: p for p in tl.get("pages", [])}

    only = set(args.only.split(",")) if args.only else None
    report: dict = {"project": str(project), "gap": args.gap, "pages": [], "summary": {}}

    # 开场钩子：首句是否在前 3.5 秒里把人抓住（见 SKILL.md「★★ 前 3 秒钩子」）
    first = tl.get("pages", [{}])[0]
    if first:
        c0 = first["cues"][0]
        nxt = first["cues"][1]["at"] if len(first["cues"]) > 1 else first["end"]
        dur0 = nxt - c0["at"]
        text0 = c0.get("text", "")
        core = re.sub(r"[，。！？、；：“”‘’（）《》〈〉…—\-,.!?;:'\"\s]", "", text0)
        is_q = text0.strip().endswith(("？", "?"))
        # 问句当钩子可以，但必须在 3.5 秒内接上承诺/结论（第二句开始 ≤ 3.5s）
        follow = None if len(first["cues"]) < 2 else round(first["cues"][1]["at"] - c0["at"], 2)
        follow_ok = (not is_q) or (follow is not None and follow <= 3.55)
        boring = next((k for k in BORING_OPENERS if k in text0), None)
        report["summary"]["opening"] = {
            "text": text0, "chars": len(core), "dur": round(dur0, 2),
            "is_question": is_q, "follow_in": follow,
            "question_only": is_q and not follow_ok,
            "boring": boring,
            "ok": len(core) <= 22 and dur0 <= 3.55 and follow_ok and not boring,
        }

    for src_path in sorted(pages_dir.glob("p*.js")):
        pid = src_path.stem
        if only and pid not in only:
            continue
        if pid not in pages:
            continue
        cues = pages[pid]["cues"]
        for c in cues:  # 补每句时长，供 ce / dur 估算
            pass
        for i, c in enumerate(cues):
            c["dur"] = (cues[i + 1]["at"] - c["at"]) if i + 1 < len(cues) else (pages[pid]["speechEnd"] - c["at"])
        res = analyse_page(src_path.read_text(encoding="utf-8"), cues, args.gap, args.cw_bias)
        res["id"] = pid
        report["pages"].append(res)

    n_dense = sum(len(p["dense"]) for p in report["pages"])
    n_early = sum(len(p["early"]) for p in report["pages"])
    report["summary"].update({"dense_clusters": n_dense, "early_elements": n_early,
                              "pages_checked": len(report["pages"])})

    if args.json:
        print(json.dumps(report, ensure_ascii=False, indent=1))
        ok = n_dense == 0 and n_early == 0 and report["summary"].get("opening", {}).get("ok", True)
        return 0 if ok else 1

    print(f"→ 单笔节奏 · {project.name} · 阈值 {args.gap}s")
    op = report["summary"].get("opening")
    if op:
        mark = "✓" if op["ok"] else "✗"
        why = []
        if op["chars"] > 22:
            why.append(f"首句 {op['chars']} 字 > 22")
        if op["dur"] > 3.55:
            why.append(f"首句 {op['dur']:.1f}s > 3.5s")
        if op["question_only"]:
            why.append("问句开场，3.5 秒内没接上承诺/结论")
        if op.get("boring"):
            why.append(f"寒暄/自我介绍开场「{op['boring']}」")
        tail = ""
        if op.get("is_question") and op.get("follow_in") is not None:
            tail = f"（问句，{op['follow_in']:.1f}s 后接承诺）"
        print(f"  {mark} 开场钩子：{op['dur']:.1f}s / {op['chars']} 字「{op['text']}」{tail}"
              + ("　→ " + "；".join(why) if why else ""))

    for p in report["pages"]:
        flags = []
        if p["dense"]:
            flags.append(f"{len(p['dense'])} 处多笔齐发")
        if p["tight"]:
            flags.append(f"{len(p['tight'])} 处紧邻")
        if p["early"]:
            flags.append(f"{len(p['early'])} 个元素预画")
        head = f"  {p['id']}  {p['elements']:>2} 笔"
        print(f"{head}  " + ("；".join(flags) if flags else "✓"))
        for d in p["dense"]:
            print(f"      ✗ {d['where']} 同时 {d['n']} 笔 → 拆成相隔 ≥0.6s")
        for d in p["tight"]:
            print(f"      · {d['where']} 同时 2 笔（若是图形+标签可放过）")

    print(f"\n  多笔齐发：{n_dense} 处 · 预画：{n_early} 个元素 · 共查 {len(report['pages'])} 页")
    op_ok = report["summary"].get("opening", {}).get("ok", True)
    if n_dense or n_early:
        print("  ★ 违规页必须改成「一笔一笔画」，再重跑本检查")
        return 1
    if not op_ok:
        print("  ★ 开场不是钩子：改首句（≤22 字、3.5 秒内给反差/痛点/数字/承诺），再重跑本检查")
        return 1
    print("  ✓ 单笔节奏通过 · 开场钩子通过")
    return 0


if __name__ == "__main__":
    sys.exit(main())
