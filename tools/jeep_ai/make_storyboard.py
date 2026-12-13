"""Build videos-local storyboard for the AI Jeep Short from voice segment durations."""
import json, sys
segs = json.load(open(sys.argv[1]))  # voice_prep segments.json: [{i, file, dur}]
out = sys.argv[2]
voice = sys.argv[3]
spec = json.load(open("/home/user/cloud-video-studio/scripts_in/jeep_ai_segments.json"))
durs = {s["i"]: s["dur"] for s in segs}
GAP = 0.06
F = "assets/footage/jeep_ai/"
J = "assets/images/jeep_ai/xj_white_side.png"
JF = "assets/images/jeep_ai/xj_burgundy_front.png"
JR = "assets/images/jeep_ai/xj_black_rear.png"
SER = "AI DID WHAT? #1"
CR = "Footage: Muhammad Zulali / YouTube"
PAPER = "#F4EEE6"
def foot(clip, **kw):
    bg = {"video": F + clip + ".mp4"}; bg.update(kw); return bg
S = [
 ("s01_hook", {"bg": {"paper": PAPER}, "big": {"text": "1994", "y": 0.30, "size": 560, "color": "#E8622C"},
   "layers": [{"image": J, "x": 0.5, "y": 0.50, "h": 0.26}],
   "caption": {"serif": "AI hacked", "sans": "this 1994 Jeep", "y": 0.79},
   "tags": [{"text": "AI", "x": 0.30, "y": 0.36, "at": 0.9, "bg": "#1B140F", "color": "#FFB38A", "size": 46}]}, True, None),
 ("s02_hacked", {"bg": foot("hero", focusX=24),
   "caption": {"serif": "its own computer", "sans": "hacked by AI", "at": 0.05},
   "stamps": [{"text": "PASSED", "x": 0.5, "y": 0.36, "at": "END-0.75"}]}, False, None),
 ("s03_zulali", {"bg": foot("zulali", focusX=33),
   "tags": [{"text": "Muhammad Zulali · California", "x": 0.5, "y": 0.58, "at": 0.25}],
   "caption": {"serif": "his 1994", "sans": "Jeep Cherokee", "at": 1.2}}, False, None),
 ("s04_fail", {"bg": foot("fail", startSec=1.0, fill=0.56, focusX=22),
   "caption": {"serif": "failed", "sans": "again and again", "at": 0.1}}, False, None),
 ("s05_100", {"bg": {"paper": PAPER}, "big": {"text": "$100", "y": 0.31, "size": 470, "color": "#E8622C", "at": 0.05},
   "layers": [{"image": JF, "x": 0.5, "y": 0.50, "h": 0.35, "at": 0.0}],
   "caption": {"serif": "every retest", "sans": "costs about $100", "y": 0.79}}, False, None),
 ("s06_noscanner", {"bg": {"image": "assets/images/jeep_ai/connector.jpg", "focusX": 62},
   "tags": [{"text": "OBD-II scanner  ✕", "x": 0.5, "y": 0.30, "at": 0.5, "bg": "#FF3B30", "color": "#FFFFFF"},
            {"text": "1994 Jeep = no OBD-II port", "x": 0.5, "y": 0.38, "at": 1.3}],
   "caption": {"serif": "no scanner", "sans": "can talk to it", "at": 0.1}}, False, None),
 ("s07_claude", {"bg": foot("live", blur=14, darken=0.35),
   "terminal": {"title": "claude code", "lines": ["> claude", "read the wiring manual. find the protocol."], "at": 0.05, "y": 0.38},
   "caption": {"serif": "so he asked", "sans": "Claude Code", "at": 0.15}, "leak": "in"}, True, None),
 ("s08_sci", {"bg": foot("sci", fill=0.6, focusX=58),
   "tags": [{"text": "SCI · a 1990s protocol", "x": 0.5, "y": 0.20, "at": 1.0}],
   "caption": {"serif": "a 1990s language", "sans": "SCI protocol", "at": 0.1}}, False, None),
 ("s09_arduino", {"bg": foot("realwire", focusX=42), "big": {"text": "$3", "y": 0.27, "size": 420, "color": "#FFD2B0", "at": 0.2, "shadow": True},
   "caption": {"serif": "a $3 Arduino", "sans": "as the translator", "at": 0.1}}, False, None),
 ("s10_talked", {"bg": foot("live", focusX=35),
   "caption": {"serif": "for the first time", "sans": "the Jeep talked", "at": 0.1},
   "subscribe": {"at": 0.5, "dur": 2.3}}, True, None),
 ("s11_twist", {"bg": foot("plus22", startSec=0.9, fill=0.6, focusX=45),
   "tags": [{"text": "online tool: WRONG", "x": 0.5, "y": 0.20, "at": 0.6, "bg": "#FF3B30", "color": "#FFFFFF"}],
   "caption": {"serif": "plot twist", "sans": "the tool read it wrong", "at": 0.1},
   "leak": "in", "leakColors": ["#FF6A3D", "#FF2E63"]}, True, "intense"),
 ("s12_32kb", {"bg": foot("kb32", startSec=0.9, fill=0.58, focusX=45), "hex": {"at": 0.3, "x": 0.5, "y": 0.72},
   "caption": {"serif": "copied", "sans": "the whole 32 KB", "at": 0.1, "y": 0.80}}, False, None),
 ("s13_4months", {"bg": foot("chip", focusX=45),
   "tags": [{"text": "Made: Dec 1993", "x": 0.5, "y": 0.24, "at": 0.4}, {"text": "4 months too early", "x": 0.5, "y": 0.31, "at": 1.4, "bg": "#FF3B30", "color": "#FFFFFF"}],
   "caption": {"serif": "too old", "sans": "to reprogram", "at": 0.1}}, False, None),
 ("s14_codex", {"bg": foot("ram", fill=0.6, focusX=50),
   "tags": [{"text": "3 wires  →  ECU memory", "x": 0.5, "y": 0.18, "at": 1.0}, {"text": "EEPROM  ✓ saved", "x": 0.5, "y": 0.25, "at": "END-1.6", "bg": "#22A55B", "color": "#FFFFFF"}],
   "caption": {"serif": "so Codex", "sans": "snuck its own code in", "at": 0.1}}, False, None),
 ("s15_passed", {"bg": {"paper": PAPER}, "big": {"text": "$15", "y": 0.31, "size": 520, "color": "#22A55B", "at": 0.05},
   "layers": [{"image": JR, "x": 0.5, "y": 0.56, "h": 0.32}],
   "stamps": [{"text": "PASSED", "x": 0.5, "y": 0.44, "at": 1.0, "size": 130}],
   "caption": {"serif": "passed", "sans": "for about $15 in parts", "y": 0.79}, "leak": "in"}, True, None),
 ("s16_brain", {"bg": foot("dash", focusX=40),
   "tags": [{"text": "WIPERS", "x": 0.3, "y": 0.30, "at": "W1"}, {"text": "LIGHTS", "x": 0.7, "y": 0.36, "at": "W2"}, {"text": "FUEL", "x": 0.4, "y": 0.44, "at": "W3"}],
   "caption": {"serif": "now any AI", "sans": "can control it", "at": 0.1}}, False, None),
 ("s17_cta", {"bg": {"paper": PAPER}, "big": {"text": "1994", "y": 0.30, "size": 560, "color": "#E8622C"},
   "layers": [{"image": J, "x": 0.5, "y": 0.50, "h": 0.26}],
   "stamps": [{"text": "GENIUS", "x": 0.27, "y": 0.70, "at": "END-2.2", "rot": -8, "size": 84}, {"text": "DANGER?", "x": 0.73, "y": 0.70, "at": "END-1.5", "rot": 7, "size": 84, "color": "#FF3B30"}],
   "caption": {"serif": "would you", "sans": "give AI your car's brain?", "y": 0.82}}, False, None),
]
assert len(S) == len(spec["ids"])
FOOTCLIP = {}
scenes = []
t = 0.0
for k, (sid, props, beat, pal) in enumerate(S):
    d = round(durs[k] + GAP, 3)
    def fix(v):
        if isinstance(v, str) and v.startswith("END-"): return round(max(0.2, d - float(v[4:])), 2)
        if v in ("W1", "W2", "W3"): return round(d * {"W1": 0.42, "W2": 0.55, "W3": 0.68}[v], 2)
        return v
    for key in ("stamps", "tags"):
        for it in props.get(key, []): it["at"] = fix(it["at"])
    props["series"] = SER
    if "video" in props.get("bg", {}) or "image" in props.get("bg", {}):
        props["footCredit"] = CR
    sc = {"id": sid, "engine": "remotion", "type": "pro_footage_story", "durationSec": d, "transition": "cut", "props": props, "mood": "reveal" if beat else "neutral"}
    if beat: sc["beat"] = True
    if pal: sc["sfxPalette"] = pal
    if "video" in props.get("bg", {}):
        live = {"s11_twist": 1.5, "s14_codex": 2.6, "s07_claude": 9}.get(sid, 1.8)
        if d > live: props["bg"]["freezeAt"] = live
        FOOTCLIP[sid] = (props["bg"]["video"], props["bg"].get("startSec", 0), d)
    scenes.append(sc); t += d

import copy
def split(sid, first, second_id, second_props):
    """Cut one long voice line into two shots: first keeps `first` seconds, second takes the rest."""
    for n, sc in enumerate(scenes):
        if sc["id"] != sid or sc["durationSec"] <= first + 1.2: continue
        rest = round(sc["durationSec"] - first, 3); sc["durationSec"] = round(first, 3)
        b = copy.deepcopy(sc); b["id"] = second_id; b["durationSec"] = rest; b.pop("beat", None); b.pop("sfxPalette", None)
        b["props"] = second_props(sc["props"], rest)
        scenes.insert(n + 1, b); return

def s14b(p, d):
    q = {"bg": {"video": F + "wiring.mp4", "startSec": 1.3, "focusX": 50, "darken": 0.3, "freezeAt": min(1.5, d)}, "series": p["series"], "footCredit": CR,
         "tags": [{"text": "EEPROM  ✓ saved", "x": 0.5, "y": 0.22, "at": round(max(0.3, d - 1.6), 2), "bg": "#22A55B", "color": "#FFFFFF"}],
         "caption": {"serif": "saved forever", "sans": "in the car's memory", "at": 0.1}}
    return q
for sc in scenes:
    if sc["id"] == "s14_codex": sc["props"]["tags"] = sc["props"]["tags"][:1]
split("s14_codex", 4.0, "s14b_saved", s14b)

def s17b(p, d):
    q = copy.deepcopy(p)
    for st in q["stamps"]: pass
    q["stamps"] = [{"text": "GENIUS", "x": 0.27, "y": 0.70, "at": round(max(0.2, d - 3.0), 2), "rot": -8, "size": 84},
                   {"text": "DANGER?", "x": 0.73, "y": 0.70, "at": round(max(0.5, d - 2.3), 2), "rot": 7, "size": 84, "color": "#FF3B30"}]
    q["caption"] = {"serif": "genius or danger?", "sans": "tell me in the comments", "y": 0.82}
    return q
for sc in scenes:
    if sc["id"] == "s17_cta":
        sc["props"].update({"big": {"text": "AI?", "y": 0.30, "size": 560, "color": "#E8622C"},
                            "layers": [{"image": JF, "x": 0.5, "y": 0.52, "h": 0.33}], "stamps": [],
                            "caption": {"serif": "would you", "sans": "give AI your car's brain?", "y": 0.82}})
        orig = {"bg": sc["props"]["bg"], "big": {"text": "1994", "y": 0.30, "size": 560, "color": "#E8622C"},
                "layers": [{"image": J, "x": 0.5, "y": 0.50, "h": 0.26}], "series": sc["props"]["series"], "stamps": []}
split_src = None
for sc in scenes:
    if sc["id"] == "s17_cta": split_src = orig
split("s17_cta", 3.6, "s17b_loop", lambda p, d: s17b(split_src, d))
def s01b(p, d):
    return {"bg": p["bg"], "series": p["series"], "big": {"text": "32 yrs", "y": 0.30, "size": 400, "color": "#1B140F"},
            "layers": [{"image": J, "x": 0.5, "y": 0.52, "h": 0.30}],
            "stamps": [{"text": "MECHANIC ✕", "x": 0.5, "y": 0.66, "at": 0.25, "rot": -5, "size": 84, "color": "#FF3B30"}],
            "caption": {"serif": "not a mechanic", "sans": "he went to AI", "y": 0.80, "at": 0.1}}
split("s01_hook", 2.6, "s01b_mechanic", s01b)
t = sum(sc["durationSec"] for sc in scenes)
meta = {
 "title": "AI hacked a 32-year-old Jeep", "language": "te", "width": 1080, "height": 1920, "fps": 30,
 "theme": {"background": "#120E0B", "surface": "#1B140F", "accent": "#E8622C", "accentSecondary": "#FF3B30", "textPrimary": "#FFFFFF", "textMuted": "#E9DED3", "filmGrain": False},
 "hook": {"payoff": "AI hacked a 32-year-old Jeep's computer and got it through the pollution test"},
 "publish": {"keywords": ["Claude Code", "AI", "Jeep Cherokee", "Codex", "Arduino"]},
 "captions": {"enabled": False}, "progressBar": False,
 "sound": {"music": "assets/music/jeep_ai_bed.mp3", "musicDb": -21, "sfx": True, "palette": "pleasant", "cutSfx": "beats"},
 "media": [], "voiceSource": "file", "voiceover": voice, "voiceTrimSilence": False, "voiceSpeed": 1.0,
 "_note": "AI Jeep Short (AI DID WHAT? #1). Guide: docs/EDITING_GUIDE_jeep_ai.md. Footage/music/cut-outs are local only (not in the public repo).",
}
json.dump({"meta": meta, "scenes": scenes}, open(out, "w"), ensure_ascii=False, indent=1)
print("total", round(t, 2), "live footage", round(sum(min(d, {"s11_twist":2.8,"s14_codex":2.6}.get(k,1.4)) for k,(v,st,d) in FOOTCLIP.items() if k!="s07_claude"),1))
for sid, (v, st, d) in FOOTCLIP.items(): print(sid, v.split("/")[-1], "need", round(st + d, 2))
