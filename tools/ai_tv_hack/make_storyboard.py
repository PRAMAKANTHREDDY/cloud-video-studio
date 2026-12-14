"""Build the local storyboard for the AI TV hack Short (AI DID WHAT? #3) from voice segment durations.

Usage: python3 tools/ai_tv_hack/make_storyboard.py voice/segments.json out/storyboard.json assets/voice/ai_tv_hack_voice.wav
Guide: docs/EDITING_GUIDE_ai_tv_hack.md. Footage / photos / cut-outs live in assets/*/ai_tv_hack (local only).
"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
segs = json.load(open(sys.argv[1])); out = sys.argv[2]; voice = sys.argv[3]
spec = json.load(open(ROOT / "scripts_in/ai_tv_hack_segments.json"))
durs = {s["i"]: s["dur"] for s in segs}
GAP = 0.06
I = "assets/images/ai_tv_hack/"; F = "assets/footage/ai_tv_hack/"
SER = "AI DID WHAT? #3"
PAPER = "#F4EEE6"; ORANGE = "#E8622C"; GREEN = "#22A55B"; RED = "#FF3B30"; INK = "#1B140F"
CR_G = "Photos: Gathin / CleanYourTV (MIT)"
CR_V = "Photos: Glass Home / victaphu (MIT)"
def img(name, **kw): d = {"image": I + name}; d.update(kw); return d
def vid(name, **kw): d = {"video": F + name}; d.update(kw); return d
RED_TAG = {"bg": RED, "color": "#FFFFFF"}
# (id, props, beat, palette, credit)
S = [
 ("s01_hook", {"bg": {"paper": PAPER}, "big": {"text": "25", "y": 0.30, "size": 620, "color": ORANGE},
   "layers": [{"image": I + "tv_before.png", "x": 0.5, "y": 0.50, "h": 0.26, "in": "none"}],
   "tags": [{"text": "AD", "x": 0.31, "y": 0.42, "at": -1, **RED_TAG, "size": 48}],
   "caption": {"serif": "AI hacked", "sans": "this TV", "y": 0.78, "at": -1}}, True, None, None),
 ("s02_payoff", {"bg": {"paper": PAPER}, "big": {"text": "25", "y": 0.30, "size": 620, "color": ORANGE},
   "layers": [{"image": I + "tv_after.png", "x": 0.5, "y": 0.50, "h": 0.26, "in": "pop"}],
   "stamps": [{"text": "25 APPS DELETED", "x": 0.5, "y": 0.64, "at": "END-2.2", "rot": -5, "size": 78, "color": GREEN}],
   "caption": {"serif": "now it looks like", "sans": "an Apple TV", "y": 0.79, "at": 0.2}}, False, None, None),
 ("s03_gathin", {"bg": img("stock_home.jpg", focusX=42),
   "tags": [{"text": "Gathin · his parents' Xiaomi TV", "x": 0.5, "y": 0.22, "at": 0.3}],
   "caption": {"serif": "his parents'", "sans": "Xiaomi smart TV", "at": 0.1}}, False, None, CR_G),
 ("s04_ad", {"bg": img("stock_home.jpg", focusX=30, freezeAt=0.0, punch=1.55),
   "tags": [{"text": "SPONSORED", "x": 0.5, "y": 0.22, "at": 0.35, **RED_TAG}],
   "caption": {"serif": "an ad", "sans": "before Netflix", "at": 0.1}}, False, None, CR_G),
 ("s05_slow", {"bg": img("stock_home.jpg", focusX=62, darken=0.25),
   "tags": [{"text": "apps nobody uses", "x": 0.5, "y": 0.22, "at": 0.4}, {"text": "slow", "x": 0.5, "y": 0.29, "at": "W2", **RED_TAG}],
   "caption": {"serif": "slow.", "sans": "bloated.", "at": 0.1}}, False, None, CR_G),
 ("s06_us", {"bg": vid("doooyle_remote.mp4", focusX=40),
   "caption": {"serif": "sound familiar?", "sans": "your TV too", "at": 0.1}}, False, None, "Video: @doooyle / X"),
 ("s07_claude", {"bg": img("stock_home.jpg", focusX=45, blur=14, darken=0.35),
   "terminal": {"title": "claude code", "lines": ["> claude", "here's my TV model. remove the ads."], "at": 0.05, "y": 0.36},
   "caption": {"serif": "so he asked", "sans": "Claude Code", "at": 0.15}, "leak": "in"}, True, None, None),
 ("s08_wifi", {"bg": vid("doooyle_fast.mp4", focusX=45),
   "tags": [{"text": "TV found on Wi-Fi  ✓", "x": 0.5, "y": 0.20, "at": 0.4}, {"text": "25 packages removed", "x": 0.5, "y": 0.27, "at": "W2", **RED_TAG}],
   "caption": {"serif": "25 packages", "sans": "gone, one by one", "at": 0.1}}, False, None, "Video: @doooyle / X (same trick)"),
 ("s09_home", {"bg": img("new_home.jpg", focusX=38),
   "tags": [{"text": "NO ADS", "x": 0.5, "y": 0.22, "at": 0.8, "bg": GREEN, "color": "#FFFFFF"}],
   "caption": {"serif": "a brand-new", "sans": "home screen", "at": 0.1}}, False, None, CR_G),
 ("s10_views", {"bg": img("before_after_stack.jpg", focusX=50),
   "big": {"text": "8.6M", "y": 0.50, "size": 330, "color": "#FFFFFF", "at": 0.6},
   "tags": [{"text": "“looks like an Apple TV now”", "x": 0.5, "y": 0.20, "at": 0.3}],
   "caption": {"serif": "8.6 million", "sans": "views on X", "at": 0.1, "y": 0.80}}, False, None, CR_G),
 ("s11_twist", {"bg": {"paper": PAPER}, "big": {"text": "?", "y": 0.30, "size": 700, "color": RED},
   "layers": [{"image": I + "tv_samsung.png", "x": 0.5, "y": 0.50, "h": 0.26}],
   "caption": {"serif": "plot twist", "sans": "", "y": 0.78}, "leak": "in", "leakColors": ["#FF6A3D", "#FF2E63"]}, True, "intense", None),
 ("s12_samsung", {"bg": img("samsung_before.jpg", focusX=50),
   "tags": [{"text": "Samsung · Tizen", "x": 0.5, "y": 0.20, "at": 0.3}, {"text": "not Android  ✕", "x": 0.5, "y": 0.27, "at": "W2", **RED_TAG}],
   "caption": {"serif": "this trick", "sans": "didn't work", "at": 0.1}}, False, None, CR_V),
 ("s13_eyes", {"bg": {"paper": PAPER}, "big": {"text": "EYES", "y": 0.22, "size": 380, "color": ORANGE},
   "layers": [{"image": I + "phone_eyes.png", "x": 0.5, "y": 0.52, "h": 0.33, "sticker": False, "float": 10}],
   "caption": {"serif": "a phone camera", "sans": "as its eyes", "y": 0.80}}, False, None, None),
 ("s14_control", {"bg": img("samsung_after1.jpg", focusX=55),
   "tags": [{"text": "checks every change", "x": 0.5, "y": 0.20, "at": 0.5}],
   "caption": {"serif": "it redesigned", "sans": "the whole TV", "at": 0.1}}, False, None, CR_V),
 ("s15_stars", {"bg": {"paper": PAPER}, "big": {"text": "41,000", "y": 0.31, "size": 300, "color": GREEN},
   "layers": [{"image": I + "tv_after.png", "x": 0.5, "y": 0.52, "h": 0.26}],
   "caption": {"serif": "41,000 stars", "sans": "in 10 days", "y": 0.79}, "leak": "in"}, True, None, None),
 ("s16_models", {"bg": vid("snazzy_hero.mp4", focusX=50),
   "big": {"text": "300", "y": 0.30, "size": 420, "color": "#FFFFFF", "at": 0.3},
   "tags": [{"text": "about 15 min per TV", "x": 0.5, "y": 0.47, "at": "W2"}],
   "caption": {"serif": "300 TV models", "sans": "86 brands", "at": 0.1}}, False, None, "Video: @SnazzyLabs / X (same idea)"),
 ("s17_dead", {"bg": {"paper": PAPER}, "big": {"text": "DEAD", "y": 0.31, "size": 400, "color": INK},
   "layers": [{"image": I + "tv_dead.png", "x": 0.5, "y": 0.50, "h": 0.26, "float": 10}],
   "stamps": [{"text": "BRICKED", "x": 0.5, "y": 0.50, "at": "W2", "rot": -7, "size": 120, "color": RED}],
   "caption": {"serif": "some TVs", "sans": "died trying", "y": 0.79}}, False, None, None),
 ("s18_cta", {"bg": {"paper": PAPER}, "big": {"text": "25", "y": 0.30, "size": 620, "color": ORANGE},
   "layers": [{"image": I + "tv_before.png", "x": 0.5, "y": 0.50, "h": 0.26, "in": "none"}],
   "stamps": [{"text": "YES", "x": 0.27, "y": 0.66, "at": "END-2.4", "rot": -8, "size": 90, "color": GREEN},
              {"text": "NO WAY", "x": 0.73, "y": 0.66, "at": "END-1.8", "rot": 7, "size": 90, "color": RED}],
   "caption": {"serif": "would you let AI", "sans": "hack your TV?", "y": 0.80}}, False, None, None),
]
assert len(S) == len(spec["ids"]) and [s[0] for s in S] == spec["ids"], "shots must match voice segments"
scenes = []
for k, (sid, props, beat, pal, credit) in enumerate(S):
    d = round(durs[k] + GAP, 3)
    def fix(v):
        if isinstance(v, str) and v.startswith("END-"): return round(max(0.2, d - float(v[4:])), 2)
        if v == "W2": return round(d * 0.5, 2)
        return v
    for key in ("stamps", "tags"):
        for it in props.get(key, []): it["at"] = fix(it["at"])
    props["series"] = SER
    if credit: props["footCredit"] = credit
    if sid == "s15_stars": props["subscribe"] = {"at": 0.6, "dur": 2.3}
    sc = {"id": sid, "engine": "remotion", "type": "pro_footage_story", "durationSec": d, "transition": "cut",
          "props": props, "mood": "reveal" if beat else "neutral"}
    if beat: sc["beat"] = True
    if pal: sc["sfxPalette"] = pal
    if "video" in props.get("bg", {}):
        src = {"doooyle_remote.mp4": 2.6, "doooyle_fast.mp4": 4.3, "snazzy_hero.mp4": 8.9}[props["bg"]["video"].split("/")[-1]]
        if d > src - 0.05: props["bg"]["freezeAt"] = round(src - 0.2, 2)
    scenes.append(sc)

import copy
def split(sid, first, second_id, mk):
    for n, sc in enumerate(scenes):
        if sc["id"] != sid or sc["durationSec"] <= first + 1.0: continue
        rest = round(sc["durationSec"] - first, 3); sc["durationSec"] = round(first, 3)
        p = sc["props"]
        for key in ("stamps", "tags"):  # items timed after the split move to the second shot
            p[key] = [it for it in p.get(key, []) if it["at"] < first - 0.3]
        q = mk(rest); q["series"] = SER
        b = {"id": second_id, "engine": "remotion", "type": "pro_footage_story", "durationSec": rest, "transition": "cut", "props": q, "mood": "neutral"}
        scenes.insert(n + 1, b); return
split("s02_payoff", 2.6, "s02b_after", lambda d: {"bg": img("new_home.jpg", focusX=40), "footCredit": CR_G,
      "stamps": [{"text": "25 APPS DELETED", "x": 0.5, "y": 0.30, "at": 0.2, "rot": -5, "size": 78, "color": GREEN}],
      "caption": {"serif": "using just", "sans": "the model number", "at": 0.1}})
split("s08_wifi", 2.4, "s08b_gone", lambda d: {"bg": img("stock_home.jpg", focusX=45, blur=22, darken=0.6),
      "strike": {"from": "25", "to": "0", "x": 0.5, "y": 0.34, "at": 0.3, "size": 360},
      "layers": [{"image": I + "tv_before.png", "x": 0.5, "y": 0.66, "h": 0.20}],
      "caption": {"serif": "25 junk apps", "sans": "gone, one by one", "y": 0.86, "dark": False}})
split("s10_views", 2.3, "s10b_views", lambda d: {"bg": img("new_home.jpg", focusX=60, darken=0.2), "footCredit": CR_G,
      "big": {"text": "8.6M", "y": 0.40, "size": 330, "color": "#FFFFFF", "at": 0.1},
      "caption": {"serif": "8.6 million", "sans": "views on X", "at": 0.1, "y": 0.80}})
split("s14_control", 3.2, "s14b_after", lambda d: {"bg": img("samsung_after2.jpg", focusX=50), "footCredit": CR_V,
      "caption": {"serif": "no ads.", "sans": "its own look", "at": 0.1}})
split("s15_stars", 2.6, "s15b_card", lambda d: {"bg": img("before_after_stack.jpg", focusX=50, darken=0.12), "footCredit": CR_G,
      
      "caption": {"serif": "free for", "sans": "everyone", "at": 0.1}})
split("s16_models", 2.6, "s16b_quick", lambda d: {"bg": vid("samraaj_home.mp4", focusX=45), "footCredit": "Video: @samraaj / X (same idea)",
      "tags": [{"text": "about 15 min per TV", "x": 0.5, "y": 0.20, "at": 0.2}],
      "caption": {"serif": "15 minutes", "sans": "per TV", "at": 0.1}})
for sc in scenes:
    if sc["id"] == "s10_views": sc["props"].pop("big", None); sc["props"]["caption"] = {"serif": "before", "sans": "and after", "at": 0.1, "y": 0.80}
    if sc["id"] == "s16_models": sc["props"]["tags"] = []
    if sc["id"] == "s15_stars": sc["props"]["subscribe"] = {"at": 0.4, "dur": 2.1}
    v = sc["props"].get("bg", {}).get("video")
    if v:
        src = {"doooyle_remote.mp4": 2.6, "doooyle_fast.mp4": 4.3, "snazzy_hero.mp4": 8.9, "samraaj_home.mp4": 4.5}[v.split("/")[-1]]
        sc["props"]["bg"].pop("freezeAt", None)
        if sc["durationSec"] > src - 0.05: sc["props"]["bg"]["freezeAt"] = round(src - 0.2, 2)
for sc in scenes:
    bg = sc["props"].get("bg", {})
    if ("image" in bg or "video" in bg) and "darken" not in bg and "blur" not in bg:
        bg["darken"] = 0.32
total = sum(s["durationSec"] for s in scenes)
meta = {
 "title": "AI removed the ads from his parents' TV", "language": "te", "width": 1080, "height": 1920, "fps": 30,
 "theme": {"background": "#120E0B", "surface": INK, "accent": ORANGE, "accentSecondary": RED, "textPrimary": "#FFFFFF", "textMuted": "#E9DED3", "filmGrain": False},
 "hook": {"payoff": "AI deleted 25 junk apps from his parents' TV using just the model number"},
 "publish": {"keywords": ["Claude Code", "AI", "Smart TV", "CleanYourTV", "Android TV"]},
 "captions": {"enabled": False}, "progressBar": False,
 "sound": {"music": "auto", "musicDb": -18, "sfx": True, "palette": "pleasant", "cutSfx": "beats"},
 "media": [], "voiceSource": "file", "voiceover": voice, "voiceTrimSilence": False, "voiceSpeed": 1.0,
 "_note": "AI TV hack Short (AI DID WHAT? #3). Guide: docs/EDITING_GUIDE_ai_tv_hack.md. Voice already sped to 1.15x by tools/voice_prep.py.",
}
json.dump({"meta": meta, "scenes": scenes}, open(out, "w"), ensure_ascii=False, indent=1)
print("total", round(total, 2), "s,", len(scenes), "shots")
