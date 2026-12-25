"""Build the AI agents lied Short: voice mix, storyboard (pro_liar_file shots), shots.json, delivery.json.

Usage (repo root):  python3 tools/ai_agents_lied/build.py
Cuts sit on the spoken words: CUTS gives, per voice line, the shots and the second (inside the line clip) each one starts.
Guide: docs/EDITING_GUIDE_ai_agents_lied.md
"""
import json, shutil, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
VP = ROOT / "assets/voice_parts/ai_agents_lied"
VID = ROOT / "videos/ai_agents_lied"
VID.mkdir(parents=True, exist_ok=True)
segs = json.loads((VP / "segments.json").read_text(encoding="utf-8"))
lines = json.loads((ROOT / "scripts_in/ai_agents_lied_segments.json").read_text(encoding="utf-8"))["segments"]
GAP, TAIL = 0.06, 0.5
CUTS = [
    [("a1", 0), ("a2", 1.57)], [("b1", 0)], [("c1", 0), ("c2", 2.24), ("c3", 3.07)], [("d1", 0)],
    [("e1", 0), ("e2", 2.24), ("e3", 3.92)], [("f1", 0), ("f2", 1.08), ("f3", 2.55)], [("g1", 0), ("g2", 2.12)],
    [("h1", 0), ("h2", 1.0), ("h3", 2.86), ("h4", 4.35)], [("i1", 0)], [("j1", 0), ("j2", 2.49), ("j3", 3.9)],
    [("k1", 0), ("k2", 2.22)], [("l1", 0), ("l2", 1.55)], [("m1", 0), ("m2", 1.1), ("m3", 3.43)], [("n1", 0), ("n2", 1.58)],
]
IMAGES = {
    "a1": ["robot"], "a2": ["crossed"], "b1": ["trophy"], "c1": ["dog"], "c2": ["dogsad"], "c3": ["donkey"], "d1": ["magnifier"],
    "e1": ["amodei"], "e2": ["papers"], "e3": ["office.jpg"], "f1": ["pinocchio"], "f2": ["pepper"], "f3": ["eye"], "g1": ["monkeys"],
    "g2": ["stamp"], "h1": ["chameleon"], "h2": ["cctv"], "h3": ["skull"], "h4": ["mask"], "i1": ["binoculars"], "j1": ["trojan"],
    "j2": ["watcher"], "j3": ["net"], "k1": ["crowd2.jpg"], "k2": ["tangle.jpg"], "l1": ["asimo", "nao"], "l2": ["fox"], "m1": ["ameca"],
    "m2": ["cables"], "m3": ["iceberg"], "n1": ["dolls"], "n2": ["robot"],
}
MOODS = {**{k: "drive" for k in IMAGES}, "a1": "reveal", "f1": "tension", "h1": "tension", "j3": "reveal", "k1": "tension", "m3": "tension", "n2": "reveal"}
BEATS = {"a1", "g2", "h3", "j3", "n2"}
CUES = {"c1": [{"name": "chime", "at": 1.82, "gain": 0.8}], "g2": [{"name": "slam", "at": 0.14, "gain": 0.8}], "j3": [{"name": "alarm", "at": 0.0}]}
PIN = "bespoke liar-file look (Ramakanth, 25 Dec: stunning, every 2 sec there should be an image change)"
path = lambda n: f"assets/images/liar_{n}" if n.endswith(".jpg") else f"assets/cutouts/liar_{n}.png"

ASR_OK = {f"{a}>{b}": "same word: AI written in Latin letters, or a spelling variant that sounds the same" for a, b in
          [("ఏఐ", "AI"), ("ఏఐలే", "AIలే"), ("ఏఐని", "AIని"), ("తప్పుని", "తప్పును")]}
ASR_OK["చెక్ చేయరులే>చెయ్యర్లే"] = "a second listen to line 6 alone (qa_audio/ai_agents_lied_line6.mp3, run 51749267040) heard every word: the word check is in the take"
starts, t = [], 0.0
for s, cuts in zip(segs, CUTS):
    starts += [(sid, t + at, s["i"]) for sid, at in cuts]
    t += s["dur"] + GAP
total = t - GAP + TAIL
q = lambda x: round(x * 30) / 30
scenes, shots = [], []
for k, (sid, st, li) in enumerate(starts):
    end = starts[k + 1][1] if k + 1 < len(starts) else total
    d = round(q(end) - q(st), 4)
    sc = {"id": sid, "engine": "remotion", "type": "pro_liar_file", "durationSec": d, "transition": "cut", "mood": MOODS[sid],
          "props": {"shot": sid, "images": [path(n) for n in IMAGES[sid]]}}
    if sid in BEATS:
        sc["beat"] = True
    if sid in CUES:
        sc["sfxCues"] = CUES[sid]
    scenes.append(sc)
    shots.append({"id": sid, "line": lines[li], "style": "pro_liar_file", "durationSec": d, "pinned": PIN})

work = VID / "_voice"; work.mkdir(exist_ok=True)
ff = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, a)], check=True)
ff("-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", GAP, work / "gap.wav")
ff("-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", TAIL, work / "tail.wav")
parts = [f"file '{(VP / s['file']).as_posix()}'\nfile '{(work / ('tail.wav' if s is segs[-1] else 'gap.wav')).as_posix()}'\n" for s in segs]
(work / "concat.txt").write_text("".join(parts))
voice = ROOT / "assets/voice/ai_agents_lied_charon.wav"
ff("-f", "concat", "-safe", "0", "-i", work / "concat.txt", "-ar", "24000", "-ac", "1", voice)

meta = {
    "title": "AI learned to lie: the METR report on Anthropic", "language": "te", "width": 1080, "height": 1920, "fps": 30,
    "theme": {"background": "#FFF8EA", "surface": "#121218", "accent": "#FFD60A", "accentSecondary": "#FF3B30", "textPrimary": "#121218", "textMuted": "#444444", "filmGrain": False},
    "hook": {"payoff": "AI has learned to lie, and for personal reasons: rewards"},
    "publish": {"keywords": ["AI", "Anthropic", "Claude", "METR", "AI agents"]},
    "captions": {"enabled": False}, "progressBar": False,
    "sound": {"music": "auto", "musicDb": -2, "sfx": True, "palette": "intense", "cutSfx": "beats"},
    "media": [], "voiceSource": "file", "voiceover": "assets/voice/ai_agents_lied_charon.wav", "voiceTrimSilence": False, "voiceSpeed": 1.0,
    "_note": "Guide: docs/EDITING_GUIDE_ai_agents_lied.md. Voice already 1.15x (voice_prep).",
}
(VID / "storyboard.json").write_text(json.dumps({"meta": meta, "scenes": scenes}, ensure_ascii=False, indent=1), encoding="utf-8")
(VID / "shots.json").write_text(json.dumps(shots, ensure_ascii=False, indent=1), encoding="utf-8")
for f in ("script.txt", "facts.txt", "title_and_description.txt", "credits.txt"):
    shutil.copyfile(ROOT / "tools/ai_agents_lied/files" / f, VID / f)

# Photos cropped by the photographer, or objects with real see-through gaps. The cut side sits off screen or behind the
# headline in every shot (checked by eye on first and last frames), so the "whole object" check does not apply to them.
BLEED = {"robot": "bust, leaves the frame at the bottom", "crossed": "hand, wrist leaves the frame", "dog": "leaves the frame at the bottom",
         "pinocchio": "hat top behind the headline, legs leave the frame", "eye": "bust, leaves the frame at the bottom",
         "chameleon": "tail leaves the frame on the right", "mask": "feather tops behind the headline",
         "binoculars": "bust, leaves the frame at the bottom", "trojan": "leaves the frame at the bottom and right",
         "watcher": "bust, leaves the frame at the bottom and right", "net": "loose net end", "fox": "leaves the frame at the bottom",
         "ameca": "bust with open joints", "cables": "leaves the frame at the bottom", "trophy": "open handles (original drawing)",
         "nao": "gaps between arms and body", "pepper": "shop sign beside it removed"}
imgs = []
for n in dict.fromkeys(n for v in IMAGES.values() for n in v if not n.endswith(".jpg")):
    ids = [k for k, v in IMAGES.items() if n in v]
    e = {"file": f"../../{path(n)}", "kind": "person" if n == "amodei" else "object", "shots": ids, "loop_end": len(ids) > 1}
    if n in BLEED:
        e.update(kind="none", note=BLEED[n])
    full = ROOT / f"assets/cutouts/liar_{n}_full.png"
    if full.exists():
        e["full"] = f"../../assets/cutouts/{full.name}"
    imgs.append(e)
delivery = {
    "name": "ai_agents_lied", "format": "short", "video": "../../out/ai_agents_lied/final_video_vertical.mp4",
    "voice": {"final": "../../assets/voice/ai_agents_lied_charon.wav", "raw": "voice_take.wav", "speed": 1.15, "takes": 1,
              "lines_dir": "../../assets/voice_parts/ai_agents_lied", "qa": "../../assets/voice_parts/ai_agents_lied/qa_voice.json",
              "asr": "../../qa_audio/ai_agents_lied_asr.json", "asr_allow": ASR_OK},
    "music": {"stem": "../../out/ai_agents_lied/music_ducked.wav"}, "sfx": {"cues": []},
    "script": {"file": "script.txt", "facts": "facts.txt", "payoff_keywords": ["ఏఐ", "అబద్ధాలు"], "allow": []},
    "publish": {"file": "title_and_description.txt", "keywords": meta["publish"]["keywords"]},
    "shots": "shots.json", "images": imgs,
}
(VID / "delivery.json").write_text(json.dumps(delivery, ensure_ascii=False, indent=1), encoding="utf-8")
print("shots", len(scenes), "total", round(total, 2), "longest", max((s["durationSec"], s["id"]) for s in scenes))
