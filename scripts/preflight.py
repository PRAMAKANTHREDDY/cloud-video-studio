#!/usr/bin/env python3
"""Pre-flight: find what will block a build BEFORE any download, TTS call or render.

    python3 scripts/preflight.py videos/<name>/storyboard.json

Threads used to stall half-way through a build on things that were knowable up front: an X / Instagram
video link that cannot be downloaded, a music-site link, a missing music file or photo, no yt-dlp, a
voice slower than 1.15x. This lists all of them at once. Exit 1 when something will fail the build
(ERROR); WARN items have a fallback but are worth fixing. render_local.py runs it as step 0.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from gate import originality  # noqa: E402

# login walls / anti-bot (social video) and music sites (copyright + no direct download): never fetchable here
BLOCKED_HOSTS = {
    "x.com": "X / Twitter video (login + anti-bot)", "twitter.com": "X / Twitter video (login + anti-bot)",
    "t.co": "X / Twitter link", "instagram.com": "Instagram (login wall)", "facebook.com": "Facebook (login wall)",
    "fb.watch": "Facebook video (login wall)", "tiktok.com": "TikTok (anti-bot)", "threads.net": "Threads (login wall)",
    "linkedin.com": "LinkedIn (login wall)", "snapchat.com": "Snapchat (login wall)",
    "spotify.com": "music site (copyrighted, no download)", "soundcloud.com": "music site (copyright / Content ID)",
    "jiosaavn.com": "music site (copyrighted film music)", "gaana.com": "music site (copyrighted film music)",
    "wynk.in": "music site (copyrighted)", "music.apple.com": "music site (copyrighted)",
    "music.youtube.com": "music site (copyright / Content ID)", "epidemicsound.com": "music site (needs a paid login)",
    "artlist.io": "music site (needs a paid login)", "uppbeat.io": "music site (needs a login)",
}
MEDIA_EXT = r"\.(png|jpe?g|webp|gif|svg|mp4|mov|webm|m4v|wav|mp3|m4a|aac|ogg|json)$"


def host_problem(url: str) -> str:
    try:
        u = urlparse(url)
        host = (u.hostname or "").lower().removeprefix("www.").removeprefix("m.").removeprefix("mobile.")
    except ValueError:
        return ""
    for h, why in BLOCKED_HOSTS.items():
        if host == h or host.endswith("." + h):
            return why
    if host.endswith("pixabay.com") and "/music" in u.path:
        return "Pixabay music page (anti-bot; download it by hand into assets/music/)"
    return ""


def blocklist() -> set[str]:
    f = ROOT / "assets" / "media_blocklist.txt"
    if not f.exists():
        return set()
    return {ln.strip() for ln in f.read_text(encoding="utf-8").splitlines() if ln.strip() and not ln.startswith("#")}


def local_refs(obj, out: set[str]) -> None:
    if isinstance(obj, str):
        if re.match(r"^(assets|music|videos)/", obj.replace("\\", "/")) and re.search(MEDIA_EXT, obj, re.I):
            out.add(obj.replace("\\", "/"))
    elif isinstance(obj, list):
        for v in obj:
            local_refs(v, out)
    elif isinstance(obj, dict):
        for v in obj.values():
            local_refs(v, out)


def env_has(name: str) -> bool:
    if os.environ.get(name):
        return True
    f = ROOT / ".env"
    return f.exists() and re.search(rf"^\s*{name}\s*=\s*\S", f.read_text(encoding="utf-8", errors="ignore"), re.M) is not None


def check(sb: dict) -> list[tuple[str, str]]:
    F: list[tuple[str, str]] = []
    meta = sb.get("meta") or {}
    media = [m for m in meta.get("media") or [] if isinstance(m, dict)]
    cutouts = [c for c in meta.get("cutouts") or [] if isinstance(c, dict)]
    made = {str(m.get("out", "")).replace("\\", "/") for m in media} | {str(c.get("out", "")).replace("\\", "/") for c in cutouts}
    bad = blocklist()

    for m in media:
        for field in ("url", "pageUrl"):
            url = str(m.get(field) or "")
            if not url:
                continue
            why = host_problem(url)
            has_fallback = bool(m.get("optional") or m.get("fallbackSearch") or m.get("fallback"))
            if why:
                F.append(("WARN" if has_fallback else "ERROR",
                          f"media {m.get('out')}: {why}: {url}" + (" (fallback will be used)" if has_fallback else
                          ". Replace it with a YouTube / news / Wikimedia link, or download it by hand into assets/")))
            if url.strip() in bad:
                F.append(("ERROR", f"media {m.get('out')}: {url} is in assets/media_blocklist.txt"))

    refs: set[str] = set()
    local_refs({"scenes": sb.get("scenes") or [], "meta": {k: v for k, v in meta.items() if k not in ("media",)}}, refs)
    for c in cutouts:  # a cut-out source may be a photo another media item downloads
        srcs = c.get("src") if isinstance(c.get("src"), list) else [c.get("src")]
        for s in srcs:
            if s and str(s).replace("\\", "/") not in made and not (ROOT / str(s)).exists():
                F.append(("ERROR", f"cut-out source missing: {s}"))
    for r in sorted(refs - made):
        if r.startswith("assets/fetched/"):
            continue  # made by fetch_media for older storyboards
        if not (ROOT / r).exists():
            lvl = "ERROR" if r == str(meta.get("bgMusic", "")).replace("\\", "/") else "WARN"
            F.append((lvl, f"file not found: {r}" + (" (meta.bgMusic: the final gate fails without music)" if lvl == "ERROR" else "")))

    speed = meta.get("voiceSpeed", 1.15)
    try:
        if float(speed) < 1.15:
            F.append(("WARN", f"meta.voiceSpeed {speed}: the final voice must be 1.15x (fine only if the voice file is already sped up)"))
    except (TypeError, ValueError):
        F.append(("ERROR", f"meta.voiceSpeed {speed!r} is not a number"))
    src = meta.get("voiceSource", "tts")
    tts = meta.get("tts") or {}
    if src == "tts" and str(tts.get("provider", "gemini")) == "gemini" and not env_has("GEMINI_API_KEY"):
        F.append(("WARN", "no GEMINI_API_KEY in the environment or .env: a new Charon take cannot be made (a cached take still works)"))
    if src == "tts":  # docs/ORIGINALITY_RULES.md: a Telugu video uses Ramakanth's own recording
        name = str(meta.get("name") or sb.get("name") or "")
        why = originality.voice_error(meta.get("originality") or {"voice": "charon"}, originality.language(meta))
        if why and not originality.exempt(name):
            F.append(("ERROR", f"{why} (meta.voiceSource 'file' + meta.voiceover for his recording, or meta.originality.voice_ok)"))
    if str(tts.get("voice", "Charon")) != "Charon":
        F.append(("ERROR", f"meta.tts.voice is {tts.get('voice')!r}: the channel voice is Charon"))
    if src == "file" and meta.get("voiceover") and not (ROOT / str(meta["voiceover"])).exists():
        F.append(("ERROR", f"voiceover file missing: {meta['voiceover']}"))

    tools = ["ffmpeg", "ffprobe", "node"]
    if any(m.get("kind") in ("video_url", "video_search") for m in media):
        tools.append("yt-dlp")
    for t in tools:
        if not shutil.which(t):
            F.append(("ERROR" if t != "yt-dlp" else "WARN", f"{t} not found on PATH"))
    if cutouts:
        import importlib.util
        if importlib.util.find_spec("rembg") is None:
            F.append(("WARN", "rembg not installed: cut-out scenes fall back to plain photos (pip install \"rembg[cpu]\" onnxruntime)"))
    return F


def main(argv: list[str]) -> int:
    if not argv:
        print(__doc__)
        return 2
    sb = json.loads(Path(argv[0]).read_text(encoding="utf-8"))
    F = check(sb)
    for lvl, msg in sorted(F, key=lambda x: x[0] != "ERROR"):
        print(f"[preflight {lvl}] {msg}")
    errors = sum(1 for lvl, _ in F if lvl == "ERROR")
    print(f"pre-flight: {errors} error(s), {len(F) - errors} warning(s)" + (" -> fix these before building" if errors else ""))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
