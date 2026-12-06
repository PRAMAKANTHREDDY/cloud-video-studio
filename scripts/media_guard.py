#!/usr/bin/env python3
"""
Media safety guards used by fetch_media.py (and qa_video.py).

1. burned_text_frames(video)  -> finds footage with text baked into the picture: subtitles,
   news tickers, lower-thirds, big title cards. Works offline with ffmpeg only.
   How: text stays perfectly still for a second or more while normal footage moves, and it is a
   long horizontal row of sharp edges. A small corner logo is short, so it is allowed.
2. metadata_conflict(query, text) -> rejects a photo whose own title / description / categories say
   it shows a different country or a joint exercise (e.g. "U.S., Indian Army soldiers ... Yudh
   Abhyas" for a query about the Indian Army).
3. vision_check(path, expect) -> optional Gemini look at the picture: is it really `expect`, and is
   there baked-in text? Runs only when GEMINI_API_KEY and google-genai are available; otherwise it
   returns None and the offline checks still apply.

We never crop or zoom to hide a problem: bad media is rejected and another candidate (or the
storyboard's fallback) is used instead.
"""

from __future__ import annotations

import json
import os
import re
import subprocess
from pathlib import Path
from typing import Any

GUARD_VERSION = 2  # 2: cached files are also checked against their subject (vision)

# --- 1. burned-in text in footage ------------------------------------------------------------
_W, _H, _ROWS, _COLS = 480, 270, 18, 12
_EDGE = 70          # grey-level jump that counts as a sharp edge
_CELL_HOT = 0.04    # share of a cell's pixels that are still sharp edges for 1s
TEXT_RUN = 3        # this many hot cells side by side in one row (= 1/4 of the width) = a text line


def _gray_frames(video: Path, fps: float) -> list[bytes]:
    res = subprocess.run(
        ["ffmpeg", "-nostdin", "-v", "error", "-i", str(video), "-vf", f"fps={fps},scale={_W}:{_H}",
         "-f", "rawvideo", "-pix_fmt", "gray", "-"],
        capture_output=True, stdin=subprocess.DEVNULL,
    )
    raw, size = res.stdout, _W * _H
    return [raw[i:i + size] for i in range(0, len(raw) - size + 1, size)]


def _longest_runs_numpy(frames: list[bytes]) -> list[int]:
    import numpy as np  # type: ignore

    f = np.frombuffer(b"".join(frames), np.uint8).reshape(len(frames), _H, _W).astype(np.int16)
    e = np.zeros(f.shape, bool)
    e[:, :, 1:] = np.abs(np.diff(f, axis=2)) > _EDGE
    still = e[:-2] & e[1:-1] & e[2:]
    cells = still.reshape(len(still), _ROWS, _H // _ROWS, _COLS, _W // _COLS).mean(axis=(2, 4)) > _CELL_HOT
    out = []
    for t in range(len(cells)):
        best = 0
        for r in range(_ROWS):
            run = 0
            for v in cells[t, r]:
                run = run + 1 if v else 0
                best = max(best, run)
        out.append(best)
    return out


def _longest_runs_pure(frames: list[bytes]) -> list[int]:
    cw, ch = _W // _COLS, _H // _ROWS
    edges = []
    for fr in frames:
        m = bytearray(_W * _H)
        for y in range(_H):
            o = y * _W
            for x in range(1, _W):
                if abs(fr[o + x] - fr[o + x - 1]) > _EDGE:
                    m[o + x] = 1
        edges.append(m)
    out = []
    for t in range(len(edges) - 2):
        a, b, c = edges[t], edges[t + 1], edges[t + 2]
        best = 0
        for r in range(_ROWS):
            run = 0
            for col in range(_COLS):
                hits = 0
                for y in range(r * ch, (r + 1) * ch):
                    o = y * _W + col * cw
                    for x in range(o, o + cw):
                        if a[x] and b[x] and c[x]:
                            hits += 1
                hot = hits / (cw * ch) > _CELL_HOT
                run = run + 1 if hot else 0
                best = max(best, run)
        out.append(best)
    return out


def burned_text_frames(video: Path, fps: float = 2.0) -> list[bool]:
    """One flag per sampled frame (at `fps`): True where a line of baked-in text is on screen."""
    frames = _gray_frames(video, fps)
    if len(frames) < 3:
        return [False] * len(frames)
    try:
        runs = _longest_runs_numpy(frames)
    except ImportError:
        runs = _longest_runs_pure(frames)
    flags = [r >= TEXT_RUN for r in runs]
    # the stillness test needs 3 frames, so spread each hit over the frames it covers
    full = [False] * len(frames)
    for i, f in enumerate(flags):
        if f:
            full[i] = full[i + 1] = full[i + 2] = True
    return full


def has_burned_text(video: Path) -> bool:
    return any(burned_text_frames(video))


# --- 2. photo metadata: wrong country / joint exercise ----------------------------------------
COUNTRIES: dict[str, list[str]] = {
    "india": [r"\bindia\b", r"\bindian\b", r"\bbharat"],
    "china": [r"\bchina\b", r"\bchinese\b", r"\bpla\b", r"people'?s liberation army"],
    "usa": [r"\bU\.?\s?S\.?(?=[\s,]|$)", r"\bUSA\b", r"united states", r"\bamerican?\b", r"\bus army\b", r"\busmc\b", r"\bnavy seals?\b", r"\bpentagon\b"],
    "pakistan": [r"\bpakistan", r"\bpak army\b"],
    "russia": [r"\brussia", r"\bsoviet\b"],
    "uk": [r"\bbritish\b", r"united kingdom", r"\broyal (?:army|navy|air force|marines)\b"],
    "france": [r"\bfrench\b", r"\bfrance\b"],
    "japan": [r"\bjapan", r"\bjgsdf\b"],
    "taiwan": [r"\btaiwan", r"\broc army\b", r"republic of china"],
    "israel": [r"\bisrael", r"\bidf\b"],
    "ukraine": [r"\bukrain"],
    "nepal": [r"\bnepal"],
    "bangladesh": [r"\bbangladesh"],
    "sri lanka": [r"\bsri lanka"],
}
JOINT_WORDS = [r"joint (?:military )?exercise", r"\bbilateral\b", r"\bmultinational\b", r"yudh abhyas", r"\bmalabar\b",
               r"\bvajra prahar\b", r"\bcope india\b", r"\btiger triumph\b", r"\bnomadic elephant\b",
               r"\bsampriti\b", r"\bmitra shakti\b", r"\bdharma guardian\b", r"exercise indra\b", r"\bgaruda shakti\b", r"exercise shakti\b"]


def _countries_in(text: str) -> set[str]:
    found = set()
    for name, pats in COUNTRIES.items():
        for p in pats:
            flags = 0 if name == "usa" and p.startswith(r"\bU") else re.I
            if re.search(p, text, flags):
                found.add(name)
                break
    return found


def metadata_conflict(query: str, text: str, avoid: list[str] | None = None) -> str:
    """Returns a reason when the candidate's own metadata says it is not what the query asks for."""
    text = re.sub(r"[_+]", " ", text)
    query = re.sub(r"[_+]", " ", query)
    for a in avoid or []:
        if a and a.lower() in text.lower():
            return f"metadata mentions '{a}'"
    wanted = _countries_in(query)
    if not wanted:
        return ""
    found = _countries_in(text)
    others = found - wanted
    if others:
        return f"metadata mentions {', '.join(sorted(others))} (asked for {', '.join(sorted(wanted))})"
    for p in JOINT_WORDS:
        if re.search(p, text, re.I):
            return f"joint exercise photo ('{re.search(p, text, re.I).group(0)}'): other countries' troops may be in it"
    return ""


# --- 3. optional Gemini picture check ---------------------------------------------------------
VISION_PROMPT = """You check stock media for a YouTube Short. Look at the picture(s) (frames of one clip, or one photo).
Expected subject: "{expect}"
Answer ONLY with JSON: {{"matches": true|false, "burned_text": true|false, "why": "<one short sentence>"}}
- matches: false if the main subject is clearly something else, or the people/uniforms/flags/vehicles shown belong to a
  different country or organisation than the expected subject says (e.g. US soldiers for "Indian Army soldiers").
- burned_text: true if the picture has text baked into it that is not part of the real scene: subtitles, captions,
  news tickers or lower-third banners, big title text, "breaking news" slates. A small channel logo/watermark in a
  corner does NOT count. Text that is physically in the scene (signs, writing on a vehicle) does NOT count."""


def _frames_for_vision(path: Path, n: int = 3) -> list[bytes]:
    if path.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}:
        return [path.read_bytes()]
    try:
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                                   capture_output=True, text=True, stdin=subprocess.DEVNULL).stdout.strip() or 0)
    except ValueError:
        dur = 0
    out = []
    for k in range(n):
        t = dur * (k + 0.5) / n
        r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-ss", f"{t:.2f}", "-i", str(path), "-frames:v", "1",
                            "-vf", "scale=768:-2", "-f", "image2", "-c:v", "mjpeg", "-"],
                           capture_output=True, stdin=subprocess.DEVNULL)
        if r.stdout:
            out.append(r.stdout)
    return out


def vision_check(path: Path, expect: str, model: str | None = None) -> dict[str, Any] | None:
    """Gemini check. Returns {"ok": bool, "why": str} or None when it cannot run (no key / SDK / error)."""
    if os.environ.get("CVS_VISION_CHECK", "1") == "0" or not os.environ.get("GEMINI_API_KEY"):
        return None
    try:
        from google import genai  # type: ignore
        from google.genai import types  # type: ignore
    except Exception:  # noqa: BLE001
        return None
    try:
        client = genai.Client()
        parts = [types.Part.from_bytes(data=b, mime_type="image/jpeg" if not path.suffix.lower() == ".png" else "image/png")
                 for b in _frames_for_vision(path)]
        if not parts:
            return None
        resp = client.models.generate_content(
            model=model or os.environ.get("CVS_VISION_MODEL", "gemini-flash-latest"),
            contents=[*parts, VISION_PROMPT.format(expect=expect)],
            config=types.GenerateContentConfig(response_mime_type="application/json", temperature=0),
        )
        data = json.loads(resp.text or "{}")
        ok = bool(data.get("matches", True)) and not bool(data.get("burned_text", False))
        return {"ok": ok, "why": str(data.get("why", ""))[:200], "matches": data.get("matches"), "burned_text": data.get("burned_text")}
    except Exception as exc:  # noqa: BLE001
        print(f"[vision] check skipped for {path.name}: {exc}", flush=True)
        return None
