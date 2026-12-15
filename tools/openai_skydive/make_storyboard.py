"""Build the OpenAI Skydive Short (v5: approved script, OpenAI demo footage + cut-outs, richer colour).

Usage (repo root):  python3 tools/openai_skydive/make_storyboard.py
Inputs (all tracked): assets/voice_parts/openai_skydive/ (voice_prep line clips, already 1.15x, + raw take),
tools/openai_skydive/files/ (script, facts, title), assets/cutouts/skydive_*.png.
Footage (NOT tracked, public repo): assets/footage/openai_skydive/<name>.mp4, cut by
tools/openai_skydive/FOOTAGE.md. A shot whose clip is missing falls back to its cut-out version, so the
storyboard always builds.
Writes videos/openai_skydive/{storyboard,shots,delivery}.json + script/facts/title and
assets/voice/openai_skydive_charon.wav. Guide: docs/EDITING_GUIDE_openai_skydive.md
"""
import json
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
VP = ROOT / "assets/voice_parts/openai_skydive"
VID = ROOT / "videos/openai_skydive"
FOOT = ROOT / "assets/footage/openai_skydive"
VID.mkdir(parents=True, exist_ok=True)
segs = json.loads((VP / "segments.json").read_text(encoding="utf-8"))
spec = json.loads((ROOT / "scripts_in/openai_skydive_v5_segments.json").read_text(encoding="utf-8"))
GAP = 0.06
C = "assets/cutouts/"
F = "assets/footage/openai_skydive/"
CREDIT = "Footage: OpenAI"
SERIES_T = "AI DID WHAT?"
# richer palette (v2): saturated gradients instead of pale sky
INK, WHITE, LIME, CORAL = "#0B1020", "#FFFFFF", "#C6FF3D", "#FF5A36"
ELECTRIC = {"colors": ["#2A4BFF", "#8A5CFF"], "spot": "#9FB4FF"}
SUNSET = {"colors": ["#FF5A36", "#FFB547"], "spot": "#FFE0A3"}
NIGHT = {"colors": ["#0E1536", "#3A2C8F"], "spot": "#6E7BFF"}
SERIES = {"text": SERIES_T, "x": 0.16, "y": 0.045, "size": 34, "font": "sans", "color": INK, "box": LIME, "order": 200}


def has(name):
    return (FOOT / f"{name}.mp4").exists()


def big(text, y, size, color=WHITE, at=0.0, order=5):  # at 0 = on screen at frame 0
    return {"text": text, "x": 0.5, "y": y, "size": size, "color": color, "font": "anton", "order": order,
            "at": at if at > 0 else -1.0, "in": "slam"}


def cap(text, y, at, size=72, color=WHITE, box=None):
    t = {"text": text, "x": 0.5, "y": y, "size": size, "color": color, "font": "anton", "order": 150, "at": at,
         "in": "rise" if at > 0 else "none"}
    if box:
        t["box"] = box
    return t


def tag(text, x, y, at, bg=INK, color=WHITE, size=56):
    return {"text": text, "x": x, "y": y, "size": size, "color": color, "box": bg, "font": "sans", "order": 160, "at": at, "in": "rise"}


def cursor(keys, at=0.0):
    return {"image": C + "skydive_cursor.png", "x": keys[0]["x"], "y": keys[0]["y"], "h": 0.075, "z": 0, "order": 120,
            "in": "none", "at": at, "keys": keys[1:], "trail": 4, "shadow": True, "float": 0, "rings": LIME}


def stage(bg, layers, texts, **kw):
    return {"type": "pro_cutout_stage", "props": {"bg": bg, "layers": layers, "texts": [SERIES] + texts, **kw}}


def foot(name, serif, sans, big_=None, tags=(), y=0.80, **bg):
    """Full-bleed real footage (pro_footage_story), punchy two-voice caption, credit bottom-right."""
    b = {"video": F + name + ".mp4", "grade": "none", "push": 0.06, **bg}
    p = {"bg": b, "caption": {"serif": serif, "sans": sans, "y": y, "at": 0.0}, "series": SERIES_T, "footCredit": CREDIT}
    if big_:
        p["big"] = big_
    if tags:
        p["tags"] = list(tags)
    return {"type": "pro_footage_story", "props": p, "pinned": "real OpenAI demo footage (Ramakanth, 15 Dec: use real footage)"}


MAC_DESK = {"image": C + "skydive_macbook_desk.png", "x": 0.5, "y": 0.54, "h": 0.42, "z": 0.3, "order": 20, "in": "none",
            "float": 4, "keys": [{"t": 3.2, "s": 1.05}], "shadow": True}
MOUSE = {"image": C + "skydive_mouse.png", "x": 0.5, "y": 0.835, "h": 0.085, "z": 0.1, "order": 30, "in": "none", "float": 0}

S = {}
# v5 (approved 15 Dec): Ramakanth's hook, OpenAI's own demos, 26X, limits, what it means, CTA.
# A footage shot uses OpenAI's official clip when it exists locally, else its cut-out stage.
# 1 HOOK: the Mac working by itself. Bright first frame, payoff text on frame 0.
S["s01_hook"] = foot("hook_mac", "no hands.", "no desk?",
                     big_={"text": "NO HANDS", "y": 0.16, "size": 230, "color": LIME}, darken=0.3) if has("hook_mac") else stage(ELECTRIC, [
    MAC_DESK, MOUSE,
    cursor([{"x": 0.30, "y": 0.42}, {"t": 0.5, "x": 0.64, "y": 0.37}, {"t": 1.1, "x": 0.42, "y": 0.50},
            {"t": 1.7, "x": 0.72, "y": 0.47}, {"t": 2.4, "x": 0.36, "y": 0.40}, {"t": 3.0, "x": 0.62, "y": 0.51}])],
    [big("NO HANDS", 0.28, 225, LIME), cap("NO DESK?", 0.93, 0.0, 84, WHITE, INK)])
# 2 LAUNCH: OpenAI's own Skydive hero film (from openai.com) behind the name
S["s02_launch"] = foot("talk_demo", "Skydive", "by OpenAI · launched yesterday",
                       big_={"text": "SKYDIVE", "y": 0.30, "size": 250, "color": WHITE}) if has("talk_demo") else stage(SUNSET, [
    {"image": C + "skydive_mic.png", "x": 0.5, "y": 0.62, "h": 0.46, "z": 0.2, "order": 20, "in": "rise", "at": -1.0,
     "keys": [{"t": 3.0, "s": 1.05}]}],
    [big("SKYDIVE", 0.35, 290, WHITE), tag("BY OPENAI", 0.5, 0.20, 0.3, INK, WHITE, 60), cap("LAUNCHED YESTERDAY", 0.92, 1.0, 70, WHITE, INK)])
# 3 WHAT: sees the screen, hears you, drives mouse + keyboard
S["s03_what"] = foot("apps_demo", "you talk.", "it clicks",
                     big_={"text": "YOU TALK.", "y": 0.16, "size": 200, "color": WHITE}, darken=0.4) if has("apps_demo") else stage(ELECTRIC, [
    {"image": C + "skydive_macbook_voice.png", "x": 0.5, "y": 0.53, "h": 0.33, "z": 0.3, "order": 20, "in": "right", "at": -1.0,
     "keys": [{"t": 4.5, "s": 1.06}]},
    cursor([{"x": 0.38, "y": 0.42}, {"t": 0.8, "x": 0.60, "y": 0.38}, {"t": 1.5, "x": 0.47, "y": 0.47},
            {"t": 2.3, "x": 0.66, "y": 0.43}, {"t": 3.1, "x": 0.42, "y": 0.40}], at=0.3)],
    [big("YOU TALK.", 0.21, 220, WHITE), big("IT CLICKS.", 0.33, 190, LIME, at=0.6, order=6),
     tag("SEES YOUR SCREEN", 0.5, 0.74, 0.6), tag("HEARS YOU", 0.5, 0.80, 1.6), tag("MOUSE + KEYBOARD", 0.5, 0.86, 2.8, LIME, INK)])
# 4 BEFORE: starts before you finish the sentence
S["s04_before"] = stage(NIGHT, [
    {"image": C + "skydive_keyboard_card.png", "x": 0.5, "y": 0.57, "h": 0.20, "z": 0.2, "order": 20, "in": "zoom", "at": -1.0,
     "glow": LIME, "keys": [{"t": 3.0, "s": 1.08, "r": -4}]}],
    [big("BEFORE", 0.40, 360, LIME), cap("YOU EVEN FINISH", 0.78, 0.3, 96)])
# 5 RECIPE -> GROCERY ORDER (OpenAI demo)
S["s05_recipe"] = foot("recipe", "a recipe photo", "→ grocery order",
                       tags=[{"text": "OPENAI DEMO", "x": 0.5, "y": 0.20, "at": 0.3, "bg": INK, "color": WHITE}]) if has("recipe") else stage(SUNSET, [
    {"image": C + "skydive_recipe_card.png", "x": 0.5, "y": 0.52, "h": 0.24, "z": 0.2, "order": 20, "in": "drop", "at": -1.0,
     "keys": [{"t": 0.6, "r": -5}, {"t": 5.0, "s": 1.06, "r": -2}]}],
    [big("RECIPE", 0.35, 330, WHITE), tag("HANDWRITTEN", 0.5, 0.69, 0.6, INK),
     tag("→ GROCERY ORDER", 0.5, 0.77, 2.2, LIME, INK, 64)])
# 6 MEETING MOVED (OpenAI demo)
S["s06_meeting"] = foot("meeting", "one sentence.", "meeting moved",
                        tags=[{"text": "OPENAI DEMO", "x": 0.5, "y": 0.20, "at": 0.3, "bg": INK, "color": WHITE}]) if has("meeting") else stage(ELECTRIC, [
    {"image": C + "skydive_pocketwatch.png", "x": 0.5, "y": 0.53, "h": 0.34, "z": 0.2, "order": 20, "in": "rise", "at": -1.0,
     "keys": [{"t": 2.5, "r": 8, "s": 1.05}]}],
    [big("MOVED", 0.34, 350, WHITE), cap("TO TOMORROW", 0.80, 0.4, 96, LIME)])
# 7 DANNY: "a gift"
S["s07_danny"] = foot("danny_edit", "“a gift”", "video editing, by voice",
                      tags=[{"text": "DANNY KURTZMAN · ACTOR", "x": 0.5, "y": 0.20, "at": 0.3, "bg": INK, "color": WHITE}]) if has("danny_edit") else stage(SUNSET, [
    {"image": C + "skydive_macbook_editor.png", "x": 0.5, "y": 0.53, "h": 0.33, "z": 0.3, "order": 20, "in": "rise", "at": -1.0,
     "keys": [{"t": 6.0, "s": 1.07}]}],
    [big("“A GIFT”", 0.31, 260, WHITE), tag("DANNY KURTZMAN", 0.5, 0.735, 0.8), tag("MUSCULAR DYSTROPHY", 0.5, 0.79, 1.8, WHITE, INK, 44),
     tag("VIDEO EDITING BY VOICE", 0.5, 0.85, 3.4, LIME, INK, 50)])
# 8 26X: the riser beat (+ subscribe pop)
bg8 = {"video": F + "fast_clicks.mp4", "blur": 14, "darken": 0.45, "grade": "none"} if has("fast_clicks") else {"paper": "#FFC93C"}
S["s08_26x"] = {"type": "pro_footage_story", "props": {
    "bg": bg8, "big": {"text": "26X", "y": 0.40, "size": 520, "color": LIME if has("fast_clicks") else "#2A4BFF"},
    "layers": [{"image": C + "skydive_stopwatch.png", "x": 0.5, "y": 0.60, "h": 0.26}],
    "caption": {"serif": "26 times faster", "sans": "than OpenAI's old computer AI", "y": 0.84, "dark": not has("fast_clicks")},
    "subscribe": {"at": 2.4, "dur": 2.2}, "series": SERIES_T, **({"footCredit": CREDIT} if has("fast_clicks") else {})}}
# 9 NOT PERFECT: Matt Shumer
S["s09_notperfect"] = stage(NIGHT, [
    {"image": C + "skydive_mouse2.png", "x": 0.5, "y": 0.52, "h": 0.17, "z": 0.2, "order": 20, "in": "drop", "at": -1.0,
     "keys": [{"t": 0.6, "r": -8}, {"t": 3.0, "r": 6}]},
    cursor([{"x": 0.42, "y": 0.40}, {"t": 2.0, "x": 0.58, "y": 0.43}, {"t": 2.3, "x": 0.40, "y": 0.45}, {"t": 2.6, "x": 0.61, "y": 0.41}], at=1.6)],
    [big("NOT PERFECT", 0.355, 190, CORAL), tag("“FEELS LIKE JARVIS”", 0.5, 0.70, 1.5, LIME, INK, 58),
     tag("“SILLY MISTAKES”", 0.5, 0.78, 4.0, CORAL, WHITE, 64), cap("— MATT SHUMER, EARLY TESTER", 0.87, 4.6, 48)])
# 10 LIMITS: locked Mac, Mac only, $100+
S["s10_limits"] = stage(SUNSET, [
    {"image": C + "skydive_cash_card.png", "x": 0.5, "y": 0.55, "h": 0.24, "z": 0.2, "order": 20, "in": "zoom", "at": -1.0,
     "keys": [{"t": 5.0, "s": 1.07, "r": 3}]}],
    [big("$100+", 0.33, 360, WHITE), tag("LOCKED MAC = NO", 0.5, 0.72, 0.3, INK), tag("MAC ONLY", 0.3, 0.80, 2.4, LIME, INK),
     tag("PRO PLAN", 0.7, 0.80, 3.4, LIME, INK)])
# 11 MEANS: we learned computers, now they learn us
S["s11_means"] = stage(ELECTRIC, [
    {"image": C + "skydive_iphone.png", "x": 0.5, "y": 0.55, "h": 0.36, "z": 0.2, "order": 20, "in": "rise", "at": -1.0,
     "keys": [{"t": 6.0, "s": 1.06}]}],
    [big("FLIPPED", 0.33, 320, LIME), tag("WE LEARNED COMPUTERS", 0.5, 0.80, 1.4, INK, WHITE, 52),
     tag("NOW THEY LEARN US", 0.5, 0.87, 4.2, LIME, INK, 60)], flashAt=[0.0])
# 12 NEXT INTERFACE: mouse -> touch -> voice
S["s12_next"] = stage(NIGHT, [
    {"image": C + "skydive_iphone_back.png", "x": 0.5, "y": 0.56, "h": 0.34, "z": 0.2, "order": 20, "in": "zoom", "at": -1.0,
     "glow": LIME, "keys": [{"t": 4.0, "s": 1.07}]}],
    [big("NEXT?", 0.31, 360, WHITE), tag("MOUSE", 0.2, 0.83, 0.4), tag("→ TOUCH", 0.5, 0.83, 1.1), tag("→ VOICE", 0.8, 0.83, 1.8, LIME, INK)])
# 13 CTA: loop back to the hook Mac
S["s13_cta"] = foot("hook_loop", "your first", "command?",
                    big_={"text": "YOUR FIRST COMMAND?", "y": 0.16, "size": 120, "color": LIME}, darken=0.4) if has("hook_loop") else stage(ELECTRIC, [
    MAC_DESK, MOUSE, cursor([{"x": 0.60, "y": 0.50}, {"t": 1.2, "x": 0.45, "y": 0.45}, {"t": 2.6, "x": 0.34, "y": 0.43}])],
    [big("YOUR FIRST", 0.20, 200, WHITE), big("COMMAND?", 0.30, 200, LIME, at=0.3, order=6), cap("TELL ME IN THE COMMENTS", 0.92, 0.6, 60, WHITE, INK)])

# style-map overrides (gate warns only): the matcher reads these lines wrongly
PIN = {"s03_what": "'మీ' x3 is ordinary Telugu ('your screen, your voice'), not a repeated-word supercut line",
       "s08_26x": "'ప్రకారం' attributes a number to OpenAI; this is the 26X stat beat, not a quote"}
BEATS = {"s01_hook", "s05_recipe", "s08_26x", "s11_means"}
MOODS = {"s01_hook": "drive", "s02_launch": "drive", "s03_what": "drive", "s04_before": "tension", "s05_recipe": "proud",
         "s06_meeting": "proud", "s07_danny": "proud", "s08_26x": "reveal", "s09_notperfect": "tension", "s10_limits": "tension",
         "s11_means": "reveal", "s12_next": "reveal", "s13_cta": "proud"}

scenes, shots, t_end = [], [], 0.0
lines = dict(zip(spec["ids"], spec["segments"]))
for s in segs:
    sid = spec["ids"][s["i"]]
    t0 = round(t_end * 30) / 30  # cut on whole frames so the picture never drifts from the voice
    t_end += s["dur"] + GAP
    d = round(round(t_end * 30) / 30 - t0, 4)
    body = dict(S[sid]); pinned = body.pop("pinned", None) or PIN.get(sid)
    sc = {"id": sid, "engine": "remotion", "durationSec": d, "transition": "cut", "mood": MOODS[sid], **body}
    if sid in BEATS:
        sc["beat"] = True
    scenes.append(sc)
    sh = {"id": sid, "line": lines[sid], "style": body["type"], "durationSec": d}
    if pinned:
        sh["pinned"] = pinned
    shots.append(sh)

# voice: line clips joined with GAP s of silence (already 1.15x from voice_prep)
work = VID / "_voice"; work.mkdir(exist_ok=True)
sil = work / "gap.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", str(GAP), str(sil)], check=True)
lst = work / "concat.txt"
lst.write_text("".join(f"file '{(VP / s['file']).as_posix()}'\nfile '{sil.as_posix()}'\n" for s in segs))
voice = ROOT / "assets/voice/openai_skydive_charon.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-ar", "24000", "-ac", "1", str(voice)], check=True)

meta = {
 "title": "OpenAI Skydive: the end of sitting at a computer?", "language": "te", "width": 1080, "height": 1920, "fps": 30,
 "theme": {"background": "#2A4BFF", "surface": INK, "accent": LIME, "accentSecondary": CORAL, "textPrimary": WHITE, "textMuted": "#D6DBFF", "filmGrain": False},
 "hook": {"payoff": "The days of sitting at a computer to work may be ending"},
 "publish": {"keywords": ["OpenAI Skydive", "ChatGPT", "AI", "Mac", "Computer use"]},
 "captions": {"enabled": False}, "progressBar": False,
 "sound": {"music": "auto", "musicDb": -2, "sfx": True, "palette": "pleasant", "cutSfx": "beats"},
 "media": [], "voiceSource": "file", "voiceover": "assets/voice/openai_skydive_charon.wav", "voiceTrimSilence": False, "voiceSpeed": 1.0,
 "_note": "OpenAI Skydive Short v5. Guide: docs/EDITING_GUIDE_openai_skydive.md. Voice already 1.15x (voice_prep). Footage local only.",
}
(VID / "storyboard.json").write_text(json.dumps({"meta": meta, "scenes": scenes}, ensure_ascii=False, indent=1), encoding="utf-8")
(VID / "shots.json").write_text(json.dumps(shots, ensure_ascii=False, indent=1), encoding="utf-8")
for f in ("script.txt", "facts.txt", "title_and_description.txt"):
    shutil.copyfile(ROOT / "tools/openai_skydive/files" / f, VID / f)
shutil.copyfile(VP / "take.wav", VID / "voice_take.wav")

# delivery.json for scripts/final_gate.py (cut-outs only for the shots that use them)
used = {}
for sc in scenes:
    for ly in sc["props"].get("layers", []):
        img = ly["image"]
        if "cursor" in img:
            continue
        used.setdefault(img, []).append(sc["id"])
imgs = []
for img, ids in used.items():
    stem = Path(img).stem
    full = ROOT / f"assets/cutouts/{stem}_full.png"
    kind = "person" if "altman" in stem else ("none" if "card" in stem else "object")
    e = {"file": "../../" + img, "kind": kind, "shots": ids, "loop_end": len(ids) > 1 and ids[-1] == "s13_cta"}
    if full.exists():
        e["full"] = f"../../assets/cutouts/{stem}_full.png"
    imgs.append(e)
delivery = {
 "name": "openai_skydive", "format": "short", "video": "../../out/openai_skydive/final_video_vertical.mp4",
 "voice": {"final": "../../assets/voice/openai_skydive_charon.wav", "raw": "voice_take.wav", "speed": 1.15, "takes": 1},
 "music": {"stem": "../../out/openai_skydive/music_ducked.wav"},
 "sfx": {"cues": []},
 "script": {"file": "script.txt", "facts": "facts.txt", "payoff_keywords": ["కంప్యూటర్", "అయిపోవచ్చు"], "allow": []},
 "publish": {"file": "title_and_description.txt", "keywords": meta["publish"]["keywords"]},
 "shots": "shots.json", "images": imgs,
}
(VID / "delivery.json").write_text(json.dumps(delivery, ensure_ascii=False, indent=1), encoding="utf-8")
print("scenes", len(scenes), "total", round(t_end, 2), "footage shots:", [s["id"] for s in shots if s.get("pinned")])
