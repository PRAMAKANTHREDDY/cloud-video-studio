"""Build the Grok lawsuit Short: voice mix, storyboard (pro_case_file shots), shots.json, delivery.json.

Usage (repo root):  python3 tools/grok_lawsuit/build.py
Inputs (tracked): assets/voice_parts/grok_lawsuit/ (voice_prep clips, already 1.15x), tools/grok_lawsuit/files/,
assets/cutouts/grok_*.png, assets/images/grok_court.jpg.  Guide: docs/EDITING_GUIDE_grok_lawsuit.md
"""
import json, shutil, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
VP = ROOT / "assets/voice_parts/grok_lawsuit"
VID = ROOT / "videos/grok_lawsuit"
VID.mkdir(parents=True, exist_ok=True)
segs = json.loads((VP / "segments.json").read_text(encoding="utf-8"))
spec = json.loads((ROOT / "scripts_in/grok_lawsuit_segments.json").read_text(encoding="utf-8"))
GAP = 0.06
IDS = ["s01_hook", "s02_who", "s03_filed", "s04_analyst", "s05_daily", "s06_gone", "s07_refused", "s08_failed",
       "s09_date", "s10_others", "s11_first", "s12_who", "s13_help"]
IMAGES = {
    "s01_hook": ["grok_musk"], "s02_who": ["grok_wrench"], "s03_filed": [], "s04_analyst": ["grok_football"],
    "s05_daily": ["grok_chips"], "s06_gone": ["grok_dollars"], "s07_refused": ["grok_handset"], "s08_failed": ["grok_padlock"],
    "s09_date": ["grok_lily"], "s10_others": ["grok_files"], "s11_first": ["grok_mics"], "s12_who": ["grok_gavel"],
    "s13_help": ["grok_handset"],
}
MOODS = {"s01_hook": "drive", "s02_who": "tension", "s03_filed": "tension", "s04_analyst": "drive", "s05_daily": "tension",
         "s06_gone": "reveal", "s07_refused": "proud", "s08_failed": "reveal", "s09_date": "proud", "s10_others": "tension",
         "s11_first": "reveal", "s12_who": "reveal", "s13_help": "proud"}
BEATS = {"s01_hook", "s06_gone", "s08_failed", "s11_first"}
PIN = "bespoke AI CASE FILE look (Ramakanth, 19 Dec: stunning visuals, new styles, not simple)"

scenes, shots, t_end = [], [], 0.0
lines = dict(zip(IDS, spec["segments"]))
for s in segs:
    sid = IDS[s["i"]]
    t0 = round(t_end * 30) / 30
    t_end += s["dur"] + GAP
    d = round(round(t_end * 30) / 30 - t0, 4)
    imgs = [f"assets/cutouts/{n}.png" for n in IMAGES[sid]] + (["assets/images/grok_court.jpg"] if sid == "s03_filed" else [])
    sc = {"id": sid, "engine": "remotion", "type": "pro_case_file", "durationSec": d, "transition": "cut", "mood": MOODS[sid],
          "props": {"shot": sid, "images": imgs}}
    if sid in BEATS:
        sc["beat"] = True
    scenes.append(sc)
    shots.append({"id": sid, "line": lines[sid], "style": "pro_case_file", "durationSec": d, "pinned": PIN})

work = VID / "_voice"; work.mkdir(exist_ok=True)
sil = work / "gap.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", str(GAP), str(sil)], check=True)
lst = work / "concat.txt"
lst.write_text("".join(f"file '{(VP / s['file']).as_posix()}'\nfile '{sil.as_posix()}'\n" for s in segs))
voice = ROOT / "assets/voice/grok_lawsuit_charon.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-ar", "24000", "-ac", "1", str(voice)], check=True)

meta = {
 "title": "Grok AI lawsuit: what is alleged", "language": "te", "width": 1080, "height": 1920, "fps": 30,
 "theme": {"background": "#F4EFE6", "surface": "#111114", "accent": "#FFD60A", "accentSecondary": "#FF3B2F", "textPrimary": "#111114", "textMuted": "#444444", "filmGrain": False},
 "hook": {"payoff": "An AI chatbot is accused of giving betting tips and costing a life; Elon Musk's company is sued"},
 "publish": {"keywords": ["Grok", "xAI", "Elon Musk", "AI lawsuit", "AI safety"]},
 "captions": {"enabled": False}, "progressBar": False,
 "sound": {"music": "auto", "musicDb": -2, "sfx": True, "palette": "intense", "cutSfx": "beats"},
 "media": [], "voiceSource": "file", "voiceover": "assets/voice/grok_lawsuit_charon.wav", "voiceTrimSilence": False, "voiceSpeed": 1.0,
 "_note": "Grok lawsuit Short. Guide: docs/EDITING_GUIDE_grok_lawsuit.md. Voice already 1.15x (voice_prep).",
}
(VID / "storyboard.json").write_text(json.dumps({"meta": meta, "scenes": scenes}, ensure_ascii=False, indent=1), encoding="utf-8")
(VID / "shots.json").write_text(json.dumps(shots, ensure_ascii=False, indent=1), encoding="utf-8")
for f in ("script.txt", "facts.txt", "title_and_description.txt"):
    shutil.copyfile(ROOT / "tools/grok_lawsuit" / "files" / f, VID / f)
shutil.copyfile(VP / "take.wav", VID / "voice_take.wav")

used = {}
for sc in scenes:
    for img in sc["props"]["images"]:
        if img.endswith(".png"):
            used.setdefault(img, []).append(sc["id"])
imgs = []
for img, ids in used.items():
    stem = Path(img).stem
    full = ROOT / f"assets/cutouts/{stem}_full.png"
    kind = "person" if "musk" in stem else ("none" if stem in ("grok_dollars", "grok_mics") else "object")
    e = {"file": "../../" + img, "kind": kind, "shots": ids, "loop_end": len(ids) > 1 and ids[-1] == "s13_help"}
    if full.exists():
        e["full"] = f"../../assets/cutouts/{stem}_full.png"
    imgs.append(e)
delivery = {
 "name": "grok_lawsuit", "format": "short", "video": "../../out/grok_lawsuit/preview_video_vertical.mp4",
 "voice": {"final": "../../assets/voice/grok_lawsuit_charon.wav", "raw": "voice_take.wav", "speed": 1.15, "takes": 1},
 "music": {"stem": "../../out/grok_lawsuit/music_ducked.wav"},
 "sfx": {"cues": []},
 "script": {"file": "script.txt", "facts": "facts.txt", "payoff_keywords": ["కేసు", "ఏఐ"], "allow": []},
 "publish": {"file": "title_and_description.txt", "keywords": meta["publish"]["keywords"]},
 "shots": "shots.json", "images": imgs,
 "overrides": {"cutout": "Ramakanth supplied this Musk photo himself (19 Dec 2026, 14:30 IST); the right shoulder is cropped by the photo frame"},
}
(VID / "delivery.json").write_text(json.dumps(delivery, ensure_ascii=False, indent=1), encoding="utf-8")
print("scenes", len(scenes), "total", round(t_end, 2), [(s["id"], s["durationSec"]) for s in scenes])
