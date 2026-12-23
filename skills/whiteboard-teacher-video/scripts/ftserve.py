"""本地预览：起一个 http 服务把项目打开，`/engine` 与 `/engine_modules` 指向 skill 里唯一的那份引擎。

用法
----
  python ftserve.py <项目目录> [--port 8123] [--no-open] [--portrait]

项目目录里不需要 engine / engine_modules —— 服务的挂载规则和渲染工具（ftcheck / ftrender）完全一致：
  /                  → 项目目录
  /engine/           → skill/engine
  /engine_modules/   → skill 的 node_modules
所以浏览器里看到的画面，就是工具截图、渲染出来的画面。

注意：直接双击项目里的 index.html（file://）打不开，因为 `/engine/boot.js` 在 file:// 下没有根。
看画面就用本脚本，或跑 ftcheck.py / ftrender.py。
"""

from __future__ import annotations

import argparse
import functools
import http.server
import os
import posixpath
import sys
import threading
import webbrowser
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ftlib import ENGINE, SKILL  # noqa: E402

MIME = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".map": "application/json; charset=utf-8",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".ttf": "font/ttf",
    ".otf": "font/otf",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".wav": "audio/wav",
    ".mp3": "audio/mpeg",
    ".wasm": "application/wasm",
}


def modules_dir() -> Path:
    """和 engine/tools/project.mjs:engineModulesDir() 一致：优先引擎自己的 node_modules。"""
    own = ENGINE / "node_modules"
    if (own / "roughjs").exists() and (own / "lxgw-wenkai-webfont").exists():
        return own
    beside = SKILL / "node_modules"
    if (beside / "roughjs").exists():
        return beside
    return own


class Handler(http.server.SimpleHTTPRequestHandler):
    mounts: list[tuple[str, Path]] = []

    def translate_path(self, path: str) -> str:  # noqa: D102
        raw = path.split("?", 1)[0].split("#", 1)[0]
        # URL 路径一律按 POSIX 处理（Windows 的 os.path.normpath 会给反斜杠，挂载前缀就匹配不上了）
        clean = posixpath.normpath("/" + raw.lstrip("/"))
        for prefix, root in self.mounts:
            if clean.startswith(prefix) or clean == prefix.rstrip("/"):
                rest = clean[len(prefix):] if clean.startswith(prefix) else ""
                return str(root / rest.lstrip("/\\"))
        return super().translate_path(path)

    def guess_type(self, path):  # noqa: D102
        ext = Path(str(path)).suffix.lower()
        return MIME.get(ext, "application/octet-stream")

    def end_headers(self):  # noqa: D102
        self.send_header("cache-control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):  # noqa: D102
        pass


def main() -> int:
    ap = argparse.ArgumentParser(description="本地预览 frametell 项目")
    ap.add_argument("project")
    ap.add_argument("--port", type=int, default=0, help="端口（默认随机，避免撞车）")
    ap.add_argument("--no-open", action="store_true", help="只起服务，不自动开浏览器")
    ap.add_argument("--portrait", action="store_true", help="加 ?portrait（竖屏项目由 META 决定，一般不用）")
    args = ap.parse_args()

    project = Path(args.project).resolve()
    if not (project / "index.html").exists():
        print(f"✗ 不是项目目录（缺 index.html）：{project}")
        return 2

    Handler.mounts = [("/engine_modules/", modules_dir()), ("/engine/", ENGINE)]
    handler = functools.partial(Handler, directory=str(project))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", args.port), handler)
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/index.html" + ("?portrait" if args.portrait else "")

    print(f"✓ 预览已就绪  {url}")
    print(f"  项目 {project}")
    print(f"  引擎 {ENGINE}")
    print("  Ctrl+C 结束")

    if not args.no_open:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n· 已停止")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
