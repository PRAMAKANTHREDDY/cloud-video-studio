#!/usr/bin/env python3
"""Studio Editor (V1): a local web editor for cloud-video-studio storyboards.

    python studio.py              # opens http://localhost:8765 in your browser
    python studio.py --port 9000 --no-browser

Only the Python standard library is needed to start it. The parts it calls are the ones the repo already uses:
  * frame previews  -> Remotion (engines/remotion, `npm ci` once), rendered by studio/still_worker.mjs
  * photo cut-outs  -> scripts/prepare_cutouts.py (needs `pip install rembg`)
  * style library   -> scripts/style_map.py CATALOGUE (every style the studio can build)
  * suggestions     -> scripts/style_map.classify (best style for a spoken line)

storyboard.json stays the single source of truth: every save writes the JSON file, and the old version
is kept in .studio/history/ first. The preview worker starts only when you ask for a frame, renders one
frame at a time at low priority, and shuts itself down after 5 idle minutes, so the laptop stays cool.
Nothing is uploaded anywhere.
"""
from __future__ import annotations

import argparse
import glob
import json
import mimetypes
import os
import re
import shutil
import subprocess
import sys
import threading
import time
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

ROOT = Path(__file__).resolve().parent
UI = ROOT / "studio"
WORK = ROOT / ".studio"
HISTORY = WORK / "history"
STILLS = WORK / "stills"
UPLOADS = ROOT / "assets" / "images" / "studio_uploads"
IMAGE_EXT = {".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif"}
IDLE_SHUTDOWN_SEC = 300
LOW_PRIORITY = 0x00004000 if os.name == "nt" else 0  # BELOW_NORMAL_PRIORITY_CLASS on Windows

sys.path.insert(0, str(ROOT / "scripts"))


# ---------------------------------------------------------------------------------------------
# helpers
# ---------------------------------------------------------------------------------------------

def rel(p: Path) -> str:
    return p.resolve().relative_to(ROOT).as_posix()


def safe_path(p: str) -> Path:
    """A path inside the repo (never outside it, never inside .git)."""
    full = (ROOT / unquote(p).lstrip("/\\")).resolve()
    if full != ROOT and ROOT not in full.parents:
        raise ValueError("path outside the project")
    if ".git" in full.relative_to(ROOT).parts:
        raise ValueError("path not allowed")
    return full


def read_json(p: Path):
    return json.loads(p.read_text(encoding="utf-8"))


def popen_kw() -> dict:
    kw: dict = {"cwd": str(ROOT)}
    if LOW_PRIORITY:
        kw["creationflags"] = LOW_PRIORITY
    else:
        kw["preexec_fn"] = lambda: os.nice(10)  # type: ignore[assignment]
    return kw


# ---------------------------------------------------------------------------------------------
# projects (storyboards)
# ---------------------------------------------------------------------------------------------

def list_projects() -> list[dict]:
    pats = ["storyboard.json", "storyboards_archive/**/*.json", "videos/**/*.json", "examples/**/*.json"]
    out, seen = [], set()
    for pat in pats:
        for f in sorted(glob.glob(str(ROOT / pat), recursive=True)):
            p = Path(f)
            if p in seen or "node_modules" in p.parts:
                continue
            seen.add(p)
            try:
                d = read_json(p)
            except Exception:
                continue
            if not isinstance(d, dict) or not isinstance(d.get("scenes"), list):
                continue
            if not all(isinstance(sc, dict) and sc.get("type") for sc in d["scenes"]):
                continue  # plans / shot lists, not storyboards
            out.append({
                "path": rel(p),
                "title": (d.get("meta") or {}).get("title") or p.stem,
                "scenes": len(d["scenes"]),
                "modified": p.stat().st_mtime,
            })
    out.sort(key=lambda x: (x["path"] != "storyboard.json", -x["modified"]))
    return out


def save_project(path: str, data: dict) -> dict:
    p = safe_path(path)
    if p.suffix != ".json" or not isinstance(data.get("scenes"), list):
        raise ValueError("not a storyboard")
    if p.exists():
        HISTORY.mkdir(parents=True, exist_ok=True)
        stamp = time.strftime("%Y%m%d_%H%M%S")
        shutil.copy2(p, HISTORY / f"{p.stem}_{stamp}.json")
    tmp = p.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, p)
    return {"ok": True, "saved": rel(p), "at": time.strftime("%H:%M:%S")}


# ---------------------------------------------------------------------------------------------
# styles, examples, skills, suggestions
# ---------------------------------------------------------------------------------------------

_cache: dict = {}


def renderable_types() -> set[str]:
    src = ROOT / "engines/remotion/src"
    found: set[str] = set()
    idx = src / "pro/index.tsx"
    if idx.exists():
        body = idx.read_text(encoding="utf-8").split("PRO_TEMPLATES", 1)[-1]
        found |= set(re.findall(r"^\s*([a-z][a-z0-9_]+)\s*:", body, re.M))
    for f in (src / "pro").glob("*.tsx"):
        found |= set(re.findall(r'^\s*["\']?(pro_[a-z0-9_]+)["\']?\s*:', f.read_text(encoding="utf-8"), re.M))
    router = src / "SceneRouter.tsx"
    if router.exists():
        found |= set(re.findall(r'case\s+"([a-z0-9_]+)"', router.read_text(encoding="utf-8")))
    return found


def example_scenes() -> dict[str, dict]:
    """type -> one real scene that uses it (from the saved storyboards), to start a new scene from."""
    ex: dict[str, dict] = {}
    for proj in list_projects():
        try:
            for sc in read_json(ROOT / proj["path"])["scenes"]:
                t = sc.get("type")
                if t and t not in ex:
                    ex[t] = {**sc, "_from": proj["path"]}
        except Exception:
            continue
    return ex


def styles() -> dict:
    if "styles" in _cache:
        return _cache["styles"]
    render = renderable_types()
    ex = example_scenes()
    items: dict[str, dict] = {}
    try:
        import style_map  # scripts/style_map.py

        for s in style_map.CATALOGUE.values():
            items[s.id] = {
                "id": s.id, "num": style_map.NUM.get(s.id, ""), "looks": s.looks, "where": s.where,
                "photo": s.photo, "hook": s.hook, "legacy": s.legacy,
            }
    except Exception as e:  # the editor still works with the scanned list
        print(f"[studio] style_map not loaded ({e}); using the scanned style list only")
    for t in render:
        items.setdefault(t, {"id": t, "num": "", "looks": "", "where": "engines/remotion", "photo": True,
                             "hook": False, "legacy": False})
    for it in items.values():
        it["renders"] = it["id"] in render
        it["example"] = it["id"] in ex
        it["group"] = (
            "Cut-out & photo" if any(k in it["id"] for k in ("cutout", "popout", "fullbleed", "footage", "broll", "photo"))
            else "Vox" if "vox" in it["id"] or it["id"].startswith("vx_")
            else "Data & numbers" if any(k in it["id"] for k in ("stat", "number", "chart", "counter", "rank", "isotype", "metric", "data"))
            else "Maps" if any(k in it["id"] for k in ("map", "atlas", "geo", "globe", "territory"))
            else "News & documents" if any(k in it["id"] for k in ("news", "doc_", "paper", "gazette", "quote", "redact", "editorial", "article"))
            else "Cut styles" if any(k in it["id"] for k in ("supercut", "match_cut", "newspaper"))
            else "Tech & sci-fi" if any(k in it["id"] for k in ("sci_", "tech", "terminal", "code", "glitch", "ai_", "hud", "node"))
            else "Phone & UI" if any(k in it["id"] for k in ("phone", "ui_", "app", "payment", "chat", "me_"))
            else "Politics & world" if it["id"].startswith("pol_")
            else "Skill builds" if not it["renders"]
            else "Studio styles" if it["id"].startswith("pro_")
            else "Classic templates"
        )
        it["skill"] = (
            "cinematic-film" if it["id"].startswith("cinematic") else
            "kaz-documentary-2" if it["id"].startswith("kaz") else
            "motion-effects" if it["id"].startswith("me_") else
            "vox-explainer" if it["id"].startswith("vx_") else
            "animated-chart" if it["id"].startswith("chart_") else
            "faceless-shorts" if it["id"].startswith("fs_") else ""
        ) if not it["renders"] else ""
    out = {"styles": sorted(items.values(), key=lambda x: (not x["renders"], x["group"], x["id"])), "examples": ex}
    _cache["styles"] = out
    return out


def skills() -> list[dict]:
    out = []
    for f in sorted((ROOT / ".claude/skills").glob("*/SKILL.md")):
        txt = f.read_text(encoding="utf-8")
        m = re.search(r"^description:\s*(.+)$", txt, re.M)
        out.append({"name": f.parent.name, "description": (m.group(1).strip() if m else "")[:400],
                    "path": rel(f), "scripts": sorted(p.name for p in (f.parent / "scripts").glob("*.py"))})
    return out


def suggest(line: str, index: int, n: int) -> dict:
    import style_map

    c = style_map.classify(line, index, max(n, 1))
    return {"beat": c.beat, "signals": c.signals, "styles": c.styles[:8]}


def list_assets(q: str) -> list[str]:
    base = ROOT / "assets"
    out = []
    for p in base.rglob("*"):
        if p.suffix.lower() in IMAGE_EXT and (not q or q.lower() in p.as_posix().lower()):
            out.append(rel(p))
            if len(out) >= 400:
                break
    return sorted(out)


# ---------------------------------------------------------------------------------------------
# frame preview worker (Remotion, one bundle, one frame at a time, auto-stops when idle)
# ---------------------------------------------------------------------------------------------

class StillWorker:
    def __init__(self) -> None:
        self.proc: subprocess.Popen | None = None
        self.lock = threading.Lock()
        self.last_used = 0.0
        threading.Thread(target=self._idle_watch, daemon=True).start()

    def _start(self) -> None:
        node = shutil.which("node")
        if not node:
            raise RuntimeError("Node.js is not installed (needed for frame previews).")
        if not (ROOT / "engines/remotion/node_modules/@remotion/renderer").exists():
            raise RuntimeError("Run `npm ci` in engines/remotion once to enable frame previews.")
        self.proc = subprocess.Popen(
            [node, str(UI / "still_worker.mjs")], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
            stderr=sys.stderr, text=True, encoding="utf-8", bufsize=1, **popen_kw())

    def render(self, job: dict) -> dict:
        with self.lock:
            if not self.proc or self.proc.poll() is not None:
                self._start()
            assert self.proc and self.proc.stdin and self.proc.stdout
            self.proc.stdin.write(json.dumps(job, ensure_ascii=False) + "\n")
            self.proc.stdin.flush()
            while True:
                line = self.proc.stdout.readline()
                if not line:
                    self.stop()
                    raise RuntimeError("The preview worker stopped. See the terminal for the error.")
                if line.startswith("@@RESULT "):
                    break
                sys.stderr.write(line)
            self.last_used = time.time()
            return json.loads(line[len("@@RESULT "):])

    def stop(self) -> None:
        if self.proc and self.proc.poll() is None:
            self.proc.terminate()
            try:
                self.proc.wait(5)
            except subprocess.TimeoutExpired:
                self.proc.kill()
        self.proc = None

    def running(self) -> bool:
        return bool(self.proc and self.proc.poll() is None)

    def _idle_watch(self) -> None:
        while True:
            time.sleep(20)
            if self.running() and time.time() - self.last_used > IDLE_SHUTDOWN_SEC and not self.lock.locked():
                print("[studio] preview worker idle for 5 min, stopping it to keep the laptop cool")
                self.stop()


WORKER = StillWorker()


def render_still(path: str, scene_id: str, t: float, scale: float) -> dict:
    sb = read_json(safe_path(path))
    scene = next((s for s in sb["scenes"] if s.get("id") == scene_id), None)
    if not scene:
        raise ValueError("scene not found (save first?)")
    if scene.get("engine", "remotion") != "remotion":
        raise ValueError(f"engine '{scene.get('engine')}' scenes are previewed by their own skill, not in the editor")
    fps = int((sb.get("meta") or {}).get("fps", 30))
    frame = max(0, int(round(t * fps)))
    STILLS.mkdir(parents=True, exist_ok=True)
    out = STILLS / f"{re.sub(r'[^A-Za-z0-9_-]', '_', scene_id)}_{frame}_{int(time.time())}.jpg"
    for old in STILLS.glob(f"{re.sub(r'[^A-Za-z0-9_-]', '_', scene_id)}_*.jpg"):
        old.unlink(missing_ok=True)
    res = WORKER.render({"meta": sb.get("meta") or {}, "scene": scene, "frame": frame, "out": str(out), "scale": scale})
    if not res.get("ok"):
        raise RuntimeError(res.get("error", "render failed"))
    return {"ok": True, "image": rel(out), "frame": res.get("frame", frame), "ms": res.get("ms")}


# ---------------------------------------------------------------------------------------------
# uploads + cut-outs
# ---------------------------------------------------------------------------------------------

def save_upload(name: str, body: bytes) -> str:
    UPLOADS.mkdir(parents=True, exist_ok=True)
    stem = re.sub(r"[^A-Za-z0-9_-]+", "_", Path(name).stem)[:60] or "image"
    ext = Path(name).suffix.lower()
    if ext not in IMAGE_EXT:
        raise ValueError("only images can be uploaded here")
    p = UPLOADS / f"{stem}{ext}"
    k = 1
    while p.exists():
        p = UPLOADS / f"{stem}_{k}{ext}"
        k += 1
    p.write_bytes(body)
    return rel(p)


def make_cutout(src: str, kind: str) -> dict:
    s = safe_path(src)
    out = s.with_name(f"{s.stem}_cut.png")
    if out.exists() and out.stat().st_size > 1024:
        return {"ok": True, "image": rel(out), "cached": True}
    WORK.mkdir(parents=True, exist_ok=True)
    tmp = WORK / "cutout_job.json"
    tmp.write_text(json.dumps({"meta": {"cutouts": [{"src": rel(s), "out": rel(out), "kind": kind}]}, "scenes": []}),
                   encoding="utf-8")
    r = subprocess.run([sys.executable, "scripts/prepare_cutouts.py", "--storyboard", str(tmp)],
                       capture_output=True, text=True, encoding="utf-8", errors="replace", **popen_kw())
    log = (r.stdout + r.stderr)[-1500:]
    if "No module named 'rembg'" in log:
        return {"ok": False, "error": "Cut-outs need rembg once: pip install rembg"}
    if r.returncode != 0 or not out.exists():
        return {"ok": False, "error": log.strip().splitlines()[-1] if log.strip() else "cut-out failed", "log": log}
    return {"ok": True, "image": rel(out)}


# ---------------------------------------------------------------------------------------------
# HTTP
# ---------------------------------------------------------------------------------------------

class Handler(BaseHTTPRequestHandler):
    server_version = "StudioEditor/1"

    def log_message(self, fmt: str, *args) -> None:  # quiet
        if args and str(args[1]).startswith(("4", "5")):
            sys.stderr.write("[http] " + fmt % args + "\n")

    def _send(self, code: int, body: bytes, ctype: str) -> None:
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _json(self, data, code: int = 200) -> None:
        self._send(code, json.dumps(data, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")

    def _body(self) -> bytes:
        n = int(self.headers.get("Content-Length") or 0)
        return self.rfile.read(n) if n else b""

    def do_GET(self) -> None:  # noqa: N802
        u = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        try:
            if u.path in ("/", "/index.html"):
                return self._send(200, (UI / "index.html").read_bytes(), "text/html; charset=utf-8")
            if u.path.startswith("/ui/"):
                f = (UI / u.path[4:]).resolve()
                if UI not in f.parents or not f.is_file():
                    return self._json({"error": "not found"}, 404)
                return self._send(200, f.read_bytes(), mimetypes.guess_type(f.name)[0] or "application/octet-stream")
            if u.path == "/api/projects":
                return self._json(list_projects())
            if u.path == "/api/load":
                return self._json(read_json(safe_path(q["path"])))
            if u.path == "/api/styles":
                return self._json(styles())
            if u.path == "/api/skills":
                return self._json(skills())
            if u.path == "/api/text":
                p = safe_path(q["path"])
                return self._send(200, p.read_bytes(), "text/plain; charset=utf-8")
            if u.path == "/api/assets":
                return self._json(list_assets(q.get("q", "")))
            if u.path == "/api/status":
                return self._json({"worker": WORKER.running()})
            if u.path == "/file":
                p = safe_path(q["path"])
                if not p.is_file():
                    return self._json({"error": "not found"}, 404)
                return self._send(200, p.read_bytes(), mimetypes.guess_type(p.name)[0] or "application/octet-stream")
            return self._json({"error": "not found"}, 404)
        except Exception as e:
            return self._json({"error": str(e)}, 400)

    def do_POST(self) -> None:  # noqa: N802
        u = urlparse(self.path)
        try:
            if u.path == "/api/upload":
                name = unquote(self.headers.get("X-Filename", "image.png"))
                return self._json({"ok": True, "image": save_upload(name, self._body())})
            data = json.loads(self._body() or b"{}")
            if u.path == "/api/save":
                return self._json(save_project(data["path"], data["data"]))
            if u.path == "/api/still":
                return self._json(render_still(data["path"], data["sceneId"], float(data.get("t", 0)),
                                               float(data.get("scale", 0.4))))
            if u.path == "/api/cutout":
                return self._json(make_cutout(data["image"], data.get("kind", "person")))
            if u.path == "/api/suggest":
                return self._json(suggest(data.get("line", ""), int(data.get("index", 1)), int(data.get("n", 3))))
            if u.path == "/api/stop":
                WORKER.stop()
                return self._json({"ok": True})
            return self._json({"error": "not found"}, 404)
        except Exception as e:
            return self._json({"ok": False, "error": str(e)}, 400)


def main() -> int:
    ap = argparse.ArgumentParser(description="Studio Editor: edit storyboards in your browser")
    ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--no-browser", action="store_true")
    a = ap.parse_args()
    srv = ThreadingHTTPServer(("127.0.0.1", a.port), Handler)
    url = f"http://localhost:{a.port}"
    print(f"Studio Editor running at {url}  (Ctrl+C to stop)")
    if not a.no_browser:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        WORKER.stop()
        srv.server_close()
        print("Stopped. Nothing is left running in the background.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
