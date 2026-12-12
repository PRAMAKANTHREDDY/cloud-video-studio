#!/usr/bin/env python3
"""
11-second demo of the tech-channel rules (docs/TECH_SHORTS_PLAYBOOK.md). It is NOT a video for upload.

  * Hook: the payoff ("1,000,000 satellites") is on frame 1, the frame is bright, no fade or black.
  * Captions: big English / Tenglish keywords, 2-3 words, key word in yellow (script_captions keyword mode).
  * Sound: plain slide changes are silent, sounds only on the 3 scenes marked "beat"; pleasant palette
    on calm scenes, intense palette on the twist; the storyboard asks for TWO alarms and the designer
    keeps one.
  * Motion: one idea per shot, expo-out easing, a 4-colour palette, one typeface.

Then it runs scripts/qa_video.py on the demo (passes) and on a "before" cut that copies the SpaceX
mistakes (dark first frame, fade-in, black frame at 2.9 s), which fails the new hook check.

Usage: python3 tools/demos/tech_hook_sound_demo.py --out out/demo   (needs ffmpeg, numpy, Pillow, Inter)
"""

from __future__ import annotations

import argparse
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
import script_captions  # noqa: E402
import sound_design  # noqa: E402

W, H, FPS = 720, 1280, 30
INK, PAPER, BLUE, YELLOW, RED = (11, 16, 32), (246, 247, 251), (47, 107, 255), (255, 214, 10), (255, 59, 48)
FONT = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"

STORYBOARD = {
    "meta": {
        "width": W, "height": H, "fps": FPS,
        "hook": {"payoff": "Musk wants 1,000,000 AI satellites in orbit"},
        "sound": {"music": "auto", "musicDb": -18, "palette": "auto", "cutSfx": "beats"},
        "captions": {"enabled": True, "mode": "keywords", "fontPx": 92, "keywords": [
            {"text": "10 LAKH satellites", "key": "10 LAKH", "atSec": 0.0},
            {"text": "SPACE DATA CENTRE", "key": "SPACE", "atSec": 2.4},
            {"text": "FREE solar power", "key": "FREE", "atSec": 4.6},
            {"text": "ORBIT traffic JAM", "key": "JAM", "atSec": 6.8},
            {"text": "GENIUS or DANGER?", "key": "DANGER?", "atSec": 9.0},
        ]},
    },
    "scenes": [
        {"id": "hook", "type": "pro_stat", "durationSec": 2.4, "beat": True, "mood": "reveal"},
        {"id": "space_dc", "type": "pro_map", "durationSec": 2.2, "mood": "calm"},
        {"id": "solar", "type": "pro_stat_card", "durationSec": 2.2, "mood": "calm"},
        {"id": "twist", "type": "pro_kinetic", "durationSec": 2.2, "beat": True, "mood": "tension", "transition": "cut",
         "props": {"lines": ["x"], "times": [0.05]},
         "sfxCues": [{"name": "alarm", "at": 0.15, "gain": 0.9}, {"name": "alarm", "at": 1.4, "gain": 0.9}]},
        {"id": "payoff", "type": "pro_cta", "durationSec": 2.0, "beat": True, "mood": "reveal"},
    ],
}


def ease_out(x: float) -> float:  # expo-out: fast start, long soft landing
    x = min(1.0, max(0.0, x))
    return 1 - 2 ** (-10 * x) if x < 1 else 1.0


_GRAD: dict = {}


def gradient(c1, c2) -> Image.Image:
    key = (c1, c2)
    if key not in _GRAD:
        t = np.linspace(0, 1, H)[:, None, None]
        _GRAD[key] = (np.array(c1)[None, None, :] * (1 - t) + np.array(c2)[None, None, :] * t).repeat(W, axis=1).astype(np.uint8)
    return Image.fromarray(_GRAD[key].copy())


def stage(c1, c2, lt: float, dot=(255, 255, 255)) -> tuple[Image.Image, ImageDraw.ImageDraw]:
    """Gradient + a slow drifting dot grid: the frame is never still, and never one flat colour."""
    im = gradient(c1, c2)
    d = ImageDraw.Draw(im)
    off = (lt * 36) % 48
    for y in range(-48, H + 48, 48):
        for x in range(24, W, 48):
            yy = y - off
            d.ellipse([x - 3, yy - 3, x + 3, yy + 3], fill=dot)
    return im, d


def text_c(d: ImageDraw.ImageDraw, y: float, s: str, size: int, fill, alpha: float = 1.0, bg=None) -> None:
    f = ImageFont.truetype(FONT, size)
    w = d.textlength(s, font=f)
    col = fill if bg is None else tuple(int(bg[i] + (fill[i] - bg[i]) * alpha) for i in range(3))
    d.text(((W - w) / 2, y), s, font=f, fill=col)


PAPER2 = (214, 222, 240)


def frame(sid: str, lt: float, before: bool) -> Image.Image:
    if sid == "hook":
        if before:  # the SpaceX mistake: dark space, problem first, fade from black
            im = gradient((4, 6, 16), (10, 14, 30))
            d = ImageDraw.Draw(im)
            text_c(d, 520, "Power grids are failing...", 40, (150, 160, 190), ease_out(lt / 1.2), (6, 8, 20))
            k = min(1.0, lt / 0.8)
            return Image.eval(im, lambda v: int(v * k))
        im, d = stage((47, 107, 255), (130, 178, 255), lt, (98, 146, 255))
        s = 1.0 + 0.05 * ease_out(lt / 2.4)
        cx, cy = W / 2, 520
        for k in range(18):  # orbit of satellites, staggered fly-in, expo-out, then a slow spin
            p = ease_out((lt - 0.03 * k) / 0.7)
            a = k / 18 * 2 * math.pi + lt * 0.35
            r = 300 + 60 * (1 - p)
            x, y = cx + r * math.cos(a), cy + r * 0.5 * math.sin(a)
            if p > 0.02 and not (abs(x - cx) < 330 and cy - 110 < y < cy + 135):  # never cross the number
                d.rounded_rectangle([x - 12, y - 7, x + 12, y + 7], 3, fill=(255, 255, 255))
        text_c(d, cy - 95 - 6 * (s - 1) * 20, "1,000,000", int(112 * s), (255, 255, 255))
        text_c(d, cy + 70, "AI SATELLITES", 52, YELLOW)
        return im
    if sid == "space_dc":
        im, d = stage(PAPER, PAPER2, lt, (200, 208, 228))
        p = ease_out(lt / 0.9)
        cx, cy = W / 2, 540
        d.ellipse([cx - 150, cy - 150, cx + 150, cy + 150], fill=BLUE)
        d.ellipse([cx - 150, cy - 150, cx + 150, cy + 150], outline=INK, width=6)
        d.arc([cx - 290, cy - 200, cx + 290, cy + 200], 200, 200 + 340 * p, fill=INK, width=8)
        a = math.radians(200 + 340 * p)
        x, y = cx + 290 * math.cos(a), cy + 200 * math.sin(a)
        d.rounded_rectangle([x - 46, y - 26, x + 46, y + 26], 10, fill=YELLOW, outline=INK, width=5)
        d.rectangle([x - 90, y - 8, x - 50, y + 8], fill=INK)
        d.rectangle([x + 50, y - 8, x + 90, y + 8], fill=INK)
        return im
    if sid == "solar":
        im, d = stage(PAPER, PAPER2, lt, (200, 208, 228))
        p = ease_out(lt / 1.0)
        cx = W / 2
        d.ellipse([cx - 120, 300, cx + 120, 540], fill=YELLOW, outline=INK, width=6)
        for k in range(12):  # rays draw on, staggered
            q = ease_out((lt - 0.04 * k) / 0.5)
            a = k / 12 * 2 * math.pi
            r1, r2 = 140, 140 + 50 * q
            d.line([cx + r1 * math.cos(a), 420 + r1 * math.sin(a), cx + r2 * math.cos(a), 420 + r2 * math.sin(a)], fill=INK, width=8)
        d.rounded_rectangle([100, 640, W - 100, 720], 40, fill=(255, 255, 255), outline=INK, width=5)
        d.rounded_rectangle([108, 648, 108 + (W - 216) * p, 712], 32, fill=BLUE)
        return im
    if sid == "twist":
        im, d = stage(RED, (200, 30, 40), lt, (230, 60, 60))
        rng = np.random.default_rng(4)
        pts = rng.uniform([60, 260], [W - 60, 800], size=(90, 2))
        n = int(90 * ease_out(lt / 1.1))
        for x, y in pts[:n]:
            d.rounded_rectangle([x - 14, y - 8, x + 14, y + 8], 3, fill=(255, 255, 255), outline=INK, width=2)
        return im
    im, d = stage(PAPER, PAPER2, lt, (200, 208, 228))
    p = 0.35 + 0.65 * ease_out(lt / 0.7)
    d.rounded_rectangle([70, 400, 70 + 270 * p, 640], 32, fill=BLUE, outline=INK, width=5)
    d.rounded_rectangle([W - 70 - 270 * p, 400, W - 70, 640], 32, fill=RED, outline=INK, width=5)
    text_c(d, 445, "?", 130, INK, ease_out((lt - 0.3) / 0.5), PAPER)
    return im


def render(out_dir: Path, before: bool) -> Path:
    sb = json.loads(json.dumps(STORYBOARD))
    scenes = sb["scenes"]
    starts, t = [], 0.0
    for s in scenes:
        starts.append(t)
        t += s["durationSec"]
    total = t
    durs = [s["durationSec"] for s in scenes]
    name = "before_spacex_style" if before else "after_new_rules"
    work = out_dir / f"_{name}"
    work.mkdir(parents=True, exist_ok=True)

    # captions: keyword mode (same writer CI uses)
    cap = sb["meta"]["captions"]
    pages = script_captions.keyword_pages([], cap["keywords"], total)
    ass = work / "captions.ass"
    script_captions.write_keywords_ass(pages, ass, W, H, "#FFD60A", "Inter ExtraBold", 92)

    # frames
    fr = work / "frames"
    fr.mkdir(exist_ok=True)
    n = int(round(total * FPS))
    for i in range(n):
        tt = i / FPS
        k = max(j for j in range(len(scenes)) if starts[j] <= tt + 1e-6)
        im = frame(scenes[k]["id"], tt - starts[k], before)
        if before and 2.87 <= tt < 2.94:  # the dip to black at 2.9 s
            im = Image.new("RGB", (W, H), (0, 0, 0))
        im.save(fr / f"{i:04d}.png")

    # sound: new designer (after) or every-cut whoosh + 3 alarms (before)
    if before:
        sb["meta"]["sound"]["cutSfx"] = "all"
        sb["meta"]["sound"]["palette"] = "intense"
        sound_design.MAX_ALERTS = 99
        scenes[0]["sfxCues"] = [{"name": "alarm", "at": 1.6}]
    else:
        sound_design.MAX_ALERTS = 1
    sd = sound_design.design(sb["meta"], scenes, starts, durs, total, work / "_sound")
    mix = work / "mix.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(sd["music"]), "-i", str(sd["sfx"]), "-filter_complex",
                    f"[0]volume={sd['musicDb']}dB[m];[m][1]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5[a]",
                    "-map", "[a]", "-ar", "48000", str(mix)], check=True)
    mp4 = out_dir / f"{name}.mp4"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", str(FPS), "-i", str(fr / "%04d.png"), "-i", str(mix),
                    "-vf", f"ass={ass}:fontsdir=/usr/share/fonts/opentype/inter", "-c:v", "libx264", "-pix_fmt", "yuv420p",
                    "-crf", "20", "-c:a", "aac", "-b:a", "160k", "-shortest", str(mp4)], check=True)
    # qa_video looks for <video dir>/_sound/sound_cues.json
    qa = subprocess.run([sys.executable, str(ROOT / "scripts" / "qa_video.py"), "--video", str(mp4),
                         "--sound-cues", str(work / "_sound" / "sound_cues.json"),
                         "--report", str(out_dir / f"qa_{name}.json")], capture_output=True, text=True)
    (out_dir / f"qa_{name}.txt").write_text(qa.stdout, encoding="utf-8")
    print(qa.stdout)
    return mp4


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="out/demo")
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    render(out, before=False)
    render(out, before=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
