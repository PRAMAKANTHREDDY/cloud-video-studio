"""Build the OpenAI Skydive Short storyboard from the voice_prep line clips.

Usage: python3 tools/openai_skydive/make_storyboard.py
Reads videos/openai_skydive/voice/segments.json (voice_prep output, already 1.15x), writes
assets/voice/openai_skydive_charon.wav (lines joined with GAP seconds) and storyboard.json.
Guide: docs/EDITING_GUIDE_openai_skydive.md
"""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
VID = ROOT / "videos/openai_skydive"
segs = json.loads((VID / "voice/segments.json").read_text(encoding="utf-8"))
spec = json.loads((ROOT / "scripts_in/openai_skydive_segments.json").read_text(encoding="utf-8"))
GAP = 0.06
C = "assets/cutouts/"
BLUE, CORAL, INK = "#2F6BFF", "#FF5A36", "#111827"
SKY = {"colors": ["#CFE3FF", "#FFFFFF"], "spot": "#FFFFFF", "dots": False}
PEACH = {"colors": ["#FFE1D6", "#FFFFFF"], "spot": "#FFFFFF"}
NIGHT = {"colors": ["#24305C", "#5A6FB0"], "spot": "#8FB3FF"}
SERIES = {"text": "AI DID WHAT?", "x": 0.16, "y": 0.045, "size": 34, "font": "sans", "color": "#FFFFFF", "box": INK, "order": 200}


def big(text, y, size, color, at=0.0, order=5):  # at 0 = already on screen at frame 0 (no empty first frame)
    return {"text": text, "x": 0.5, "y": y, "size": size, "color": color, "font": "anton", "order": order, "at": at if at > 0 else -1.0, "in": "slam"}


def cap(text, y, at, size=72, color=INK, box=None):
    t = {"text": text, "x": 0.5, "y": y, "size": size, "color": color, "font": "anton", "order": 150, "at": at, "in": "rise" if at > 0 else "none"}
    if box:
        t["box"] = box
    return t


def tag(text, x, y, at, bg=BLUE, color="#FFFFFF", size=56):
    return {"text": text, "x": x, "y": y, "size": size, "color": color, "box": bg, "font": "sans", "order": 160, "at": at, "in": "rise"}


def cursor(keys, at=0.0):
    return {"image": C + "skydive_cursor.png", "x": keys[0]["x"], "y": keys[0]["y"], "h": 0.075, "z": 0, "order": 120,
            "in": "none", "at": at, "keys": keys[1:], "trail": 4, "shadow": True, "float": 0, "rings": BLUE}


def stage(bg, layers, texts, **kw):
    return {"type": "pro_cutout_stage", "props": {"bg": bg, "layers": layers, "texts": [SERIES] + texts, **kw}}


S = {
 "s01_hook": stage(SKY, [
    {"image": C + "skydive_macbook_desk.png", "x": 0.5, "y": 0.54, "h": 0.42, "z": 0.3, "order": 20, "in": "none", "float": 4, "keys": [{"t": 3.2, "s": 1.05}]},
    {"image": C + "skydive_mouse.png", "x": 0.5, "y": 0.835, "h": 0.085, "z": 0.1, "order": 30, "in": "none", "float": 0},
    cursor([{"x": 0.30, "y": 0.42}, {"t": 0.5, "x": 0.64, "y": 0.37}, {"t": 1.1, "x": 0.42, "y": 0.50},
            {"t": 1.7, "x": 0.72, "y": 0.47}, {"t": 2.4, "x": 0.36, "y": 0.40}, {"t": 3.0, "x": 0.62, "y": 0.51}])],
    [big("NO HANDS", 0.235, 250, BLUE), cap("NOBODY IS TOUCHING IT", 0.93, 0.0, 74, INK, "#FFFFFF")]),
 "s02_skydive": stage(SKY, [
    {"image": C + "skydive_mic.png", "x": 0.33, "y": 0.60, "h": 0.46, "z": 0.2, "order": 20, "in": "rise", "at": -1.0,
     "keys": [{"t": 3.5, "s": 1.05}]}],
    [big("SKYDIVE", 0.24, 250, INK), tag("BY OPENAI", 0.5, 0.335, 0.4, BLUE),
     tag("SEES YOUR SCREEN", 0.72, 0.52, 1.6, INK, "#FFFFFF"), tag("HEARS YOUR VOICE", 0.72, 0.60, 2.6, INK, "#FFFFFF"),
     cap("RELEASED YESTERDAY", 0.90, 0.2)]),
 "s03_works": stage(SKY, [
    {"image": C + "skydive_macbook_voice.png", "x": 0.5, "y": 0.52, "h": 0.33, "z": 0.3, "order": 20, "in": "right", "at": -1.0, "keys": [{"t": 5.0, "s": 1.06}]},
    cursor([{"x": 0.38, "y": 0.40}, {"t": 0.8, "x": 0.60, "y": 0.36}, {"t": 1.5, "x": 0.47, "y": 0.46},
            {"t": 2.3, "x": 0.66, "y": 0.42}, {"t": 3.1, "x": 0.42, "y": 0.38}, {"t": 4.0, "x": 0.58, "y": 0.45}], at=0.3)],
    [big("YOU TALK.", 0.20, 210, BLUE), big("IT CLICKS.", 0.29, 150, INK, at=0.6, order=6),
     tag("APPS", 0.2, 0.74, 1.0), tag("TYPING", 0.5, 0.775, 1.5), tag("FILES", 0.8, 0.74, 2.0),
     cap("STARTS BEFORE YOU FINISH", 0.90, 2.9)]),
 "s04_loop": stage(NIGHT, [
    {"image": C + "skydive_apple_park_card.png", "x": 0.5, "y": 0.53, "h": 0.30, "z": 0.2, "order": 20, "in": "zoom", "at": -1.0,
     "glow": CORAL, "keys": [{"t": 3.8, "s": 1.06, "r": -3}]}],
    [big("?", 0.20, 520, CORAL), cap("WHO BUILT IT?", 0.78, 0.4, 96, "#FFFFFF"),
     cap("WHY SHOULD APPLE WORRY?", 0.85, 1.4, 60, "#FFFFFF"), tag("ANSWER AT THE END", 0.5, 0.92, 2.6, CORAL)],
    flashAt=[0.0]),
 "s05_danny": stage(PEACH, [
    {"image": C + "skydive_pocketwatch.png", "x": 0.5, "y": 0.50, "h": 0.36, "z": 0.2, "order": 20, "in": "rise", "at": -1.0,
     "keys": [{"t": 6.0, "r": 6}]}],
    [big("HOURS", 0.21, 330, CORAL), tag("DANNY KURTZMAN", 0.5, 0.735, 0.9, INK), tag("ACTOR · WRITER", 0.5, 0.785, 1.4, INK, "#FFFFFF", 44),
     tag("MUSCULAR DYSTROPHY", 0.5, 0.835, 2.6, CORAL, size=40), cap("EVERY CLICK IS HARD", 0.91, 3.6)]),
 "s06_gift": stage(SKY, [
    {"image": C + "skydive_macbook_editor.png", "x": 0.5, "y": 0.53, "h": 0.33, "z": 0.3, "order": 20, "in": "rise", "at": -1.0, "keys": [{"t": 4.5, "s": 1.06}]}],
    [big("“A GIFT”", 0.22, 230, BLUE), tag("VIDEO EDITING", 0.3, 0.76, 0.6, INK), tag("BY VOICE", 0.7, 0.76, 1.2, BLUE),
     cap("— DANNY KURTZMAN", 0.86, 2.4, 56)]),
 "s07_26x": {"type": "pro_footage_story", "props": {
    "bg": {"paper": "#F6F1E8"}, "big": {"text": "26X", "y": 0.40, "size": 520, "color": BLUE},
    "layers": [{"image": C + "skydive_stopwatch.png", "x": 0.5, "y": 0.60, "h": 0.26}],
    "caption": {"serif": "26 times faster", "sans": "than OpenAI's old computer AI", "y": 0.84, "dark": True},
    "subscribe": {"at": 2.4, "dur": 2.2}, "series": "AI DID WHAT?"}},
 "s08_faster": stage(SKY, [
    {"image": C + "skydive_mouse2.png", "x": 0.5, "y": 0.52, "h": 0.17, "z": 0.2, "order": 20, "in": "drop", "at": -1.0,
     "keys": [{"t": 0.6, "r": -8}]}],
    [big("FASTER", 0.27, 330, INK), cap("THAN KEYBOARD + MOUSE", 0.68, 0.6, 76, BLUE),
     tag("— OPENAI ENGINEER", 0.5, 0.76, 1.6, INK, "#FFFFFF", 44)]),
 "s09_secret": stage(PEACH, [
    {"image": C + "skydive_iphone_back.png", "x": 0.5, "y": 0.53, "h": 0.36, "z": 0.2, "order": 20, "in": "zoom", "at": -1.0, "keys": [{"t": 4.0, "s": 1.07}]}],
    [big("SECRET", 0.21, 290, CORAL), cap("ARI WEINSTEIN'S TEAM", 0.79, 0.8, 66),
     tag("BUILT “WORKFLOW”", 0.5, 0.86, 1.9, CORAL)]),
 "s10_shortcuts": stage(SKY, [
    {"image": C + "skydive_iphone.png", "x": 0.5, "y": 0.50, "h": 0.34, "z": 0.2, "order": 20, "in": "rise", "at": -1.0, "keys": [{"t": 4.5, "s": 1.06}]}],
    [big("2017", 0.21, 330, BLUE), tag("WORKFLOW", 0.2, 0.80, 0.3, INK, size=48), tag("→ APPLE", 0.5, 0.80, 0.9, INK, "#FFFFFF", 48),
     tag("→ SHORTCUTS", 0.8, 0.80, 1.5, BLUE, size=48)]),
 "s11_sameteam": stage(SKY, [
    {"image": C + "skydive_altman.png", "x": 0.5, "y": 0.62, "h": 0.46, "z": 0.2, "order": 20, "in": "rise", "at": -1.0, "keys": [{"t": 4.5, "s": 1.06}]}],
    [big("SAME TEAM", 0.21, 220, INK), tag("NOW BUILDING FOR OPENAI", 0.5, 0.30, 1.4, BLUE),
     tag("OPENAI CEO SAM ALTMAN", 0.5, 0.88, 0.5, INK, "#FFFFFF", 44)]),
 "s12_cta": stage(SKY, [
    {"image": C + "skydive_macbook_desk.png", "x": 0.5, "y": 0.54, "h": 0.42, "z": 0.3, "order": 20, "in": "none", "float": 4, "keys": [{"t": 3.2, "s": 1.05}]},
    {"image": C + "skydive_mouse.png", "x": 0.5, "y": 0.835, "h": 0.085, "z": 0.1, "order": 30, "in": "none", "float": 0},
    cursor([{"x": 0.60, "y": 0.50}, {"t": 1.2, "x": 0.45, "y": 0.45}, {"t": 2.6, "x": 0.34, "y": 0.43}])],
    [big("YOUR MOUSE?", 0.235, 165, BLUE), cap("WOULD YOU HAND IT TO AI?", 0.92, 0.5, 64, INK, "#FFFFFF")]),
}
BEATS = {"s01_hook": "reveal", "s04_loop": "tension", "s07_26x": "reveal", "s09_secret": "reveal"}
MOODS = {"s01_hook": "drive", "s02_skydive": "drive", "s03_works": "drive", "s04_loop": "tension", "s05_danny": "proud",
         "s06_gift": "proud", "s07_26x": "reveal", "s08_faster": "drive", "s09_secret": "tension", "s10_shortcuts": "tension",
         "s11_sameteam": "reveal", "s12_cta": "proud"}

scenes = []
t_end = 0.0
for s in segs:
    sid = spec["ids"][s["i"]]
    t0 = round(t_end * 30) / 30  # cut on whole frames so the picture never drifts from the voice
    t_end += s["dur"] + GAP
    d = round(round(t_end * 30) / 30 - t0, 4)
    sc = {"id": sid, "engine": "remotion", "durationSec": d, "transition": "cut", "mood": MOODS[sid], **S[sid]}
    if sid in BEATS:
        sc["beat"] = True
    scenes.append(sc)

# voice: the line clips joined with GAP seconds of silence (already 1.15x from voice_prep)
lst = VID / "voice/concat.txt"
sil = VID / "voice/gap.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", str(GAP), str(sil)], check=True)
lines = []
for s in segs:
    lines += [f"file '{(VID / 'voice' / s['file']).as_posix()}'", f"file '{sil.as_posix()}'"]
lst.write_text("\n".join(lines) + "\n")
voice = ROOT / "assets/voice/openai_skydive_charon.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-ar", "24000", "-ac", "1", str(voice)], check=True)

meta = {
 "title": "OpenAI Skydive: the cursor nobody is touching", "language": "te", "width": 1080, "height": 1920, "fps": 30,
 "theme": {"background": "#CFE3FF", "surface": "#FFFFFF", "accent": BLUE, "accentSecondary": CORAL, "textPrimary": INK, "textMuted": "#374151", "filmGrain": False},
 "hook": {"payoff": "OpenAI's new AI clicks around your Mac while you just talk"},
 "publish": {"keywords": ["OpenAI Skydive", "ChatGPT", "AI", "Mac", "Computer use"]},
 "captions": {"enabled": False}, "progressBar": False,
 "sound": {"music": "auto", "musicDb": -2, "sfx": True, "palette": "pleasant", "cutSfx": "beats"},
 "media": [], "voiceSource": "file", "voiceover": "assets/voice/openai_skydive_charon.wav", "voiceTrimSilence": False, "voiceSpeed": 1.0,
 "_note": "OpenAI Skydive Short (AI DID WHAT?). Guide: docs/EDITING_GUIDE_openai_skydive.md. Voice is already 1.15x (voice_prep), so voiceSpeed stays 1.0 here.",
}
(VID / "storyboard.json").write_text(json.dumps({"meta": meta, "scenes": scenes}, ensure_ascii=False, indent=1), encoding="utf-8")
print("scenes", len(scenes), "total", round(sum(s["durationSec"] for s in scenes), 2))
