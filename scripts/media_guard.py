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


_GEMINI_DOWN: list[bool] = [False]  # set once the key's quota is used up: stop asking for the rest of the run


def _note_gemini_error(exc: Exception) -> None:
    if "429" in str(exc) or "RESOURCE_EXHAUSTED" in str(exc):
        if not _GEMINI_DOWN[0]:
            print("[vision] Gemini quota used up: picture checks off for the rest of this run", flush=True)
        _GEMINI_DOWN[0] = True


def vision_check(path: Path, expect: str, model: str | None = None) -> dict[str, Any] | None:
    """Gemini check. Returns {"ok": bool, "why": str} or None when it cannot run (no key / SDK / error)."""
    if os.environ.get("CVS_VISION_CHECK", "1") == "0" or not os.environ.get("GEMINI_API_KEY") or _GEMINI_DOWN[0]:
        return None
    try:
        from google import genai  # type: ignore
        from google.genai import types  # type: ignore
    except Exception:  # noqa: BLE001
        return None
    try:
        client = gemini_client()
        parts = [types.Part.from_bytes(data=b, mime_type="image/jpeg" if not path.suffix.lower() == ".png" else "image/png")
                 for b in _frames_for_vision(path)]
        if not parts:
            return None
        resp = gemini_generate(client, "flash", log=lambda *_: None, contents=[*parts, VISION_PROMPT.format(expect=expect)],
                               config=types.GenerateContentConfig(response_mime_type="application/json", temperature=0))
        data = json.loads(resp.text or "{}")
        ok = bool(data.get("matches", True)) and not bool(data.get("burned_text", False))
        return {"ok": ok, "why": str(data.get("why", ""))[:200], "matches": data.get("matches"), "burned_text": data.get("burned_text")}
    except Exception as exc:  # noqa: BLE001
        _note_gemini_error(exc)
        print(f"[vision] check skipped for {path.name}: {str(exc)[:160]}", flush=True)
        return None


RANK_PROMPT = """You are the picture editor of a fast, high-retention YouTube Short. The line being spoken needs: "{expect}".
You get {n} candidates, numbered 1..{n} in order{video_note}.
Score EACH candidate 1-10 on:
- relevance: does it clearly show what the line needs (right subject, right country/people, right film or person)?
- impact: would it stop a viewer scrolling: striking composition, dramatic light, faces / emotion, scale, motion?
- quality: sharp, large enough, no watermark, no subtitles / tickers / big title text baked in.
Answer ONLY with JSON: {{"scores": [{{"i": 1, "relevance": 0, "impact": 0, "quality": 0, "best_frame": 1, "why": "<few words>"}}, ...]}}"""

_RANK_CACHE_FILE = Path("assets/fetched/_rank_cache.json")


def rank_media(paths: list[Path], expect: str, video_frames: int = 0) -> list[dict[str, Any]] | None:
    """ONE Gemini call that scores several candidates for the same line (saves quota vs one call each).
    Returns [{"i", "relevance", "impact", "quality", "best_frame", "why"}] in input order, or None when
    Gemini can't run (no key, quota used up, error): callers then fall back to the one-by-one checks.
    For clips, `video_frames` frames per candidate are sent and best_frame (1-based) says which one is best."""
    if not paths or os.environ.get("CVS_VISION_CHECK", "1") == "0" or not os.environ.get("GEMINI_API_KEY") or _GEMINI_DOWN[0]:
        return None
    import hashlib
    key = hashlib.sha256((expect + "|" + "|".join(hashlib.sha256(p.read_bytes()).hexdigest() for p in paths)).encode()).hexdigest()
    try:
        cache = json.loads(_RANK_CACHE_FILE.read_text(encoding="utf-8")) if _RANK_CACHE_FILE.exists() else {}
    except Exception:  # noqa: BLE001
        cache = {}
    if key in cache:
        return cache[key]
    try:
        from google.genai import types  # type: ignore
        client = gemini_client()
        parts = []
        for k, p in enumerate(paths, 1):
            frames = _frames_for_vision(p, n=video_frames or 3) if p.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"} else [_small_jpeg(p)]
            parts.append(types.Part.from_text(text=f"Candidate {k}:"))
            parts += [types.Part.from_bytes(data=b, mime_type="image/jpeg") for b in frames if b]
        note = f" (each clip as {video_frames or 3} frames in time order)" if video_frames else ""
        resp = gemini_generate(client, "flash", log=lambda *_: None,
                               contents=[*parts, RANK_PROMPT.format(expect=expect, n=len(paths), video_note=note)],
                               config=types.GenerateContentConfig(response_mime_type="application/json", temperature=0))
        data = json.loads(resp.text or "{}")
        by_i = {int(x.get("i", 0)): x for x in data.get("scores") or [] if isinstance(x, dict)}
        out = []
        for k in range(1, len(paths) + 1):
            x = by_i.get(k, {})
            out.append({"i": k, "relevance": float(x.get("relevance", 0) or 0), "impact": float(x.get("impact", 0) or 0),
                        "quality": float(x.get("quality", 0) or 0), "best_frame": int(x.get("best_frame", 1) or 1),
                        "why": str(x.get("why", ""))[:120]})
        cache[key] = out
        try:
            _RANK_CACHE_FILE.parent.mkdir(parents=True, exist_ok=True)
            _RANK_CACHE_FILE.write_text(json.dumps(cache), encoding="utf-8")
        except Exception:  # noqa: BLE001
            pass
        return out
    except Exception as exc:  # noqa: BLE001
        _note_gemini_error(exc)
        print(f"[rank] skipped ({str(exc)[:120]})", flush=True)
        return None


def _small_jpeg(path: Path, size: int = 512) -> bytes:
    try:
        from PIL import Image
        import io
        im = Image.open(path).convert("RGB")
        im.thumbnail((size, size))
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=80)
        return buf.getvalue()
    except Exception:  # noqa: BLE001
        return path.read_bytes()


# ---- Gemini model choice -------------------------------------------------------------------
# Older google-genai versions talk to API "v1", where the "-latest" aliases do not exist (404).
# So always use v1beta, and if a name is still unknown, ask the API which models this key has.
_MODEL_CACHE: dict[str, list[str]] = {}


def gemini_client():
    from google import genai  # type: ignore
    return genai.Client(http_options={"api_version": "v1beta"})


def gemini_models(client, tier: str = "pro") -> list[str]:
    """Model names to try, best first. "pro" also falls back to flash models (free keys often have
    a zero Pro quota). Env override first, then -latest aliases, then what ListModels offers."""
    env = os.environ.get("CVS_PLAN_MODEL" if tier == "pro" else "CVS_VISION_MODEL")
    if "all" not in _MODEL_CACHE:
        found: list[str] = []
        try:
            for m in client.models.list():
                n = str(getattr(m, "name", "")).removeprefix("models/")
                acts = getattr(m, "supported_actions", None) or []
                if not n.startswith("gemini") or (acts and "generateContent" not in acts):
                    continue
                if re.search(r"tts|image|embed|live|audio|lite|exp|customtools|robotics|computer|-\d{2}-\d{2}", n):
                    continue
                found.append(n)
        except Exception:  # noqa: BLE001
            pass

        def ver(n: str) -> float:
            v = re.findall(r"gemini-(\d+(?:\.\d+)?)", n)
            return float(v[0]) if v else 0.0
        _MODEL_CACHE["all"] = sorted(found, key=lambda n: (-ver(n), "preview" in n, len(n)))
    listed = _MODEL_CACHE["all"]
    pro = ["gemini-pro-latest", *[n for n in listed if "pro" in n][:2]]
    flash = ["gemini-flash-latest", *[n for n in listed if "flash" in n][:3]]
    order = (pro + flash) if tier == "pro" else flash
    return list(dict.fromkeys([m for m in [env, *order] if m]))


def gemini_generate(client, tier: str, log=print, **kwargs):
    """generate_content over gemini_models(), handling the usual free-key failures:
    404 (model gone) -> next model; 429 with a zero quota -> skip that whole family (pro/flash);
    503 busy -> wait and retry the same model twice."""
    import time
    dead: set[str] = set()
    last: Exception | None = None
    for model in gemini_models(client, tier):
        fam = "pro" if "pro" in model else "flash"
        if fam in dead:
            continue
        for attempt in range(3):
            try:
                resp = client.models.generate_content(model=model, **kwargs)
                if attempt or model != gemini_models(client, tier)[0]:
                    log(f"(Gemini model used: {model})")
                return resp
            except Exception as exc:  # noqa: BLE001
                last, msg = exc, str(exc)
                if "503" in msg or "UNAVAILABLE" in msg or "overloaded" in msg.lower():
                    if attempt < 2:
                        log(f"{model} is busy, retrying in {15 * (attempt + 1)} s ...")
                        time.sleep(15 * (attempt + 1))
                        continue
                elif "429" in msg and re.search(r"limit: ?0\b", msg):
                    log(f"{model}: this key has no quota for {fam} models, skipping them")
                    dead.add(fam)
                else:
                    log(f"{model} failed: {msg[:160]}")
                break
    raise RuntimeError(f"Gemini failed: {last}")
