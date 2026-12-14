"""Build the AI DID WHAT? #2 (ChatGPT caught his stroke) storyboard from voice_prep segments.

Usage: python3 tools/chatgpt_stroke/make_storyboard.py segments.json out.json voice.wav
Same look as the Jeep Short (pro_footage_story + cut-out stages), styles per tools/style_map.
"""
import json, sys, copy
segs = json.load(open(sys.argv[1])); out = sys.argv[2]; voice = sys.argv[3]
durs = {s["i"]: s["dur"] for s in segs}
GAP = 0.06
I = "assets/images/chatgpt_stroke/"
SER = "AI DID WHAT? #2"
CR_CHAT = "Chat photos: Shaare Zedek"
ORANGE, RED, GREEN, INK = "#E8622C", "#FF3B30", "#22A55B", "#1B140F"

def fs(**p):
    p.setdefault("series", SER); return ("pro_footage_story", p)

def stage(**p):
    return ("pro_cutout_stage", p)

# (line index, id, (type, props), beat, palette, share) ; share splits one voice line into shots
S = [
 (0, "s00_hook", stage(bg={"colors": ["#FFF6EF", "#FFD9C7"], "image": I + "J2.jpg", "spot": "#FFFFFF"},
     layers=[{"image": I + "L4_cut.png", "x": 0.5, "y": 0.50, "h": 0.30, "z": 0.1, "in": "none", "glow": ORANGE, "order": 20, "keys": [{"t": 0, "s": 1.0}, {"t": 2.6, "s": 1.07}]}],
     texts=[{"text": "STROKE", "x": 0.5, "y": 0.30, "size": 300, "color": RED, "order": 10, "in": "none"},
            {"text": "CHATGPT CAUGHT HIS STROKE", "x": 0.5, "y": 0.72, "size": 80, "color": "#FFFFFF", "box": INK, "in": "none", "order": 30},
            {"text": "before he knew", "x": 0.5, "y": 0.79, "size": 64, "color": INK, "box": "#FFFFFF", "in": "rise", "at": 0.5, "order": 30}],
     title="CHATGPT CAUGHT HIS STROKE", flashAt=[0.05]), True, "intense", 0.52),
 (0, "s00b_realchat", stage(bg={"colors": ["#1B140F", "#2A1C14"], "image": I + "C1.jpg", "spot": "#10A37F"},
     texts=[{"text": "REAL CHAT", "x": 0.5, "y": 0.20, "size": 120, "color": "#FFFFFF", "box": "#10A37F", "in": "slam", "at": 0.05, "order": 30},
            {"text": "about his computer", "x": 0.5, "y": 0.80, "size": 66, "color": INK, "box": "#FFFFFF", "in": "rise", "at": 0.3, "order": 30}]), False, None, 0.48),
 (1, "s01_chat", stage(bg={"colors": ["#F4F1EC", "#E4DED6"], "image": I + "K3.jpg", "spot": "#FFFFFF"},
     texts=[{"text": "60 yrs · Jerusalem", "x": 0.5, "y": 0.22, "size": 56, "color": "#FFFFFF", "box": INK, "in": "rise", "at": 0.05, "order": 30},
            {"text": "my PC keeps freezing, help?", "x": 0.6, "y": 0.42, "size": 60, "color": "#FFFFFF", "box": "#2F6FEB", "in": "type", "at": 0.25, "order": 30},
            {"text": "Sure! Let's fix it.", "x": 0.4, "y": 0.52, "size": 60, "color": INK, "box": "#FFFFFF", "in": "rise", "at": 1.9, "order": 30}]), False, None, 1),
 (2, "s02_scramble", fs(bg={"image": I + "C2.jpg", "focusX": 50, "darken": 0.42, "push": 1.1},
     tags=[{"text": "letters swapped", "x": 0.5, "y": 0.18, "at": 0.9, "bg": RED, "color": "#FFFFFF"}],
     caption={"serif": "his messages", "sans": "started scrambling", "at": 0.05}, footCredit=CR_CHAT), False, None, 1),
 (3, "s03_noticed", fs(bg={"image": I + "C3.jpg", "focusX": 50, "darken": 0.42, "push": 1.12},
     caption={"serif": "but ChatGPT", "sans": "noticed instantly", "at": 0.05}, leak="in", leakColors=["#FF6A3D", "#FF2E63"], footCredit=CR_CHAT), True, "pleasant", 1),
 (4, "s04_warning", stage(bg={"colors": ["#1B140F", "#3A1410"], "image": I + "C4.jpg", "spot": RED},
     texts=[{"text": "\u201cI'm concerned that", "x": 0.5, "y": 0.30, "size": 70, "color": "#FFFFFF", "box": "#10A37F", "in": "type", "at": 0.1, "order": 30},
            {"text": "what you're saying", "x": 0.5, "y": 0.36, "size": 70, "color": "#FFFFFF", "box": "#10A37F", "in": "type", "at": 0.7, "order": 30},
            {"text": "isn't coherent\u201d", "x": 0.5, "y": 0.42, "size": 70, "color": "#FFFFFF", "box": "#10A37F", "in": "type", "at": 1.3, "order": 30},
            {"text": "CALL EMERGENCY NOW", "x": 0.5, "y": 0.58, "size": 104, "color": "#FFFFFF", "box": RED, "in": "slam", "at": 2.4, "order": 30},
            {"text": "ChatGPT, as reported", "x": 0.5, "y": 0.66, "size": 40, "color": "#FFFFFF", "in": "rise", "at": 2.8, "order": 30}],
     shakeAt=[2.4]), True, "alarm", 1),
 (5, "s05_speech", fs(bg={"image": I + "P1.jpg", "focusX": 50, "push": 1.06, "darken": 0.1},
     caption={"serif": "then his speech", "sans": "failed too", "at": 0.05}, subscribe={"at": 0.6, "dur": 2.3},
     footCredit="Photo: Dennis Cortés, CC0"), False, None, 1),
 (6, "s06_hospital", fs(bg={"image": I + "H1.jpg", "focusX": 45, "push": 1.08},
     tags=[{"text": "Shaare Zedek · Jerusalem", "x": 0.5, "y": 0.58, "at": 0.15}],
     caption={"serif": "straight to", "sans": "the hospital", "at": 0.05}, footCredit="Photo: Nizzan Cohen, CC BY 4.0"), False, None, 1),
 (7, "s07_tia", fs(bg={"image": I + "M3.jpg", "focusX": 50, "push": 1.1, "darken": 0.2},
     big={"text": "TIA", "y": 0.30, "size": 460, "color": "#FFD2B0", "at": 0.1, "shadow": True},
     stamps=[{"text": "MINI-STROKE", "x": 0.5, "y": 0.50, "at": 0.8, "size": 110, "color": RED}],
     caption={"serif": "diagnosis", "sans": "transient ischemic attack", "at": 0.05}, footCredit="Photo: Lizadeborah03, CC BY-SA 4.0"), True, "intense", 1),
 (8, "s08_first", stage(bg={"colors": ["#FFF6EF", "#F3E3D6"], "image": I + "G5.jpg", "spot": "#FFFFFF", "dots": True},
     layers=[{"image": I + "B3_cut.png", "x": 0.5, "y": 0.47, "h": 0.30, "z": 0.1, "in": "zoom", "at": 0.1, "order": 20, "rings": "#10A37F",
              "keys": [{"t": 0.2, "s": 1.0}, {"t": 3.0, "s": 1.08}]}],
     texts=[{"text": "FIRST", "x": 0.5, "y": 0.27, "size": 330, "color": ORANGE, "order": 10, "in": "slam", "at": 0.0},
            {"text": "first known case", "x": 0.5, "y": 0.70, "size": 78, "color": "#FFFFFF", "box": INK, "in": "rise", "at": 0.4, "order": 30},
            {"text": "say Shaare Zedek doctors", "x": 0.5, "y": 0.77, "size": 52, "color": INK, "box": "#FFFFFF", "in": "rise", "at": 1.2, "order": 30}]), False, None, 0.5),
 (8, "s08b_unrelated", stage(bg={"colors": ["#1B140F", "#2A1C14"], "image": I + "E3.jpg", "spot": ORANGE},
     texts=[{"text": "ON ITS OWN", "x": 0.5, "y": 0.30, "size": 150, "color": "#FFFFFF", "box": ORANGE, "in": "slam", "at": 0.05, "order": 30},
            {"text": "in a chat about a PC", "x": 0.5, "y": 0.78, "size": 66, "color": INK, "box": "#FFFFFF", "in": "rise", "at": 0.4, "order": 30}]), False, None, 0.5),
 (9, "s09_onein3", fs(bg={"image": I + "A4.jpg", "focusX": 50, "push": 1.08, "darken": 0.1},
     big={"text": "1 in 3", "y": 0.30, "size": 330, "color": "#FFD2B0", "at": 0.1, "shadow": True},
     caption={"serif": "untreated?", "sans": "major stroke within a year", "at": 0.05},
     tags=[{"text": "CDC", "x": 0.5, "y": 0.50, "at": 1.2, "bg": INK, "color": "#FFFFFF"}], footCredit="Photo: Ilan Ossendryver, CC BY 4.0"), True, "intense", 1),
 (10, "s10_notdoctor", fs(bg={"image": I + "E2.jpg", "focusX": 55, "push": 1.06, "darken": 0.1},
     stamps=[{"text": "NOT A DOCTOR", "x": 0.5, "y": 0.42, "at": 0.6, "size": 110, "color": RED}],
     caption={"serif": "but remember", "sans": "AI is not a doctor", "at": 0.05}, footCredit="Photo: Hanay, CC BY-SA 3.0"), False, None, 1),
 (11, "s11_question", fs(bg={"image": I + "B1.jpg", "focusX": 50, "push": 1.1},
     caption={"serif": "could AI", "sans": "save your life?", "at": 0.05}, footCredit="Photo: Edeh Sophia, CC0"), False, None, 1),
 (12, "s12_comment", stage(bg={"colors": ["#FFF6EF", "#FFD9C7"], "image": I + "J2.jpg", "spot": "#FFFFFF"},
     layers=[{"image": I + "L4_cut.png", "x": 0.5, "y": 0.50, "h": 0.30, "z": 0.1, "in": "none", "order": 20, "glow": ORANGE}],
     texts=[{"text": "STROKE", "x": 0.5, "y": 0.30, "size": 300, "color": RED, "order": 10, "in": "none"},
            {"text": "LIFESAVER or RISK?", "x": 0.5, "y": 0.72, "size": 84, "color": "#FFFFFF", "box": INK, "in": "rise", "at": 0.05, "order": 30},
            {"text": "comment below", "x": 0.5, "y": 0.79, "size": 60, "color": INK, "box": "#FFFFFF", "in": "rise", "at": 0.25, "order": 30}]), True, "pleasant", 1),
]
scenes = []; shots = []; t = 0.0
for li, sid, (typ, props), beat, pal, share in S:
    d = durs[li] + GAP
    # line 0 is split into two shots; the last line gets an end hold
    if share != 1: d = round(d * share, 3)
    if li == 12: d += 1.0
    d = round(d, 3)
    sc = {"id": sid, "engine": "remotion", "type": typ, "durationSec": d, "transition": "cut", "props": copy.deepcopy(props), "mood": "reveal" if beat else "neutral"}
    if beat: sc["beat"] = True
    if pal: sc["sfxPalette"] = pal
    scenes.append(sc); t += d

# ---- v2 (14 Dec): new studio styles (best style per line from style_map) + FX pack on every shot ----
NEW = {
 "s07_tia": ("pro_text_portal", {"word": "TIA", "sub": "mini-stroke confirmed", "image": I + "M3.jpg", "bg": "#F5F2EB"}),
 "s09_onein3": ("pro_cutout_stage", {"bg": {"colors": ["#1B140F", "#2A1C14"], "image": I + "A4.jpg", "spot": "#FF6A3D"},
     "texts": [{"text": "1 in 3", "x": 0.5, "y": 0.34, "size": 330, "color": "#FFD2B0", "in": "slam", "at": 0.1, "order": 30},
               {"text": "UNTREATED MINI-STROKE", "x": 0.5, "y": 0.18, "size": 60, "color": "#FFFFFF", "box": RED, "in": "rise", "at": 0.0, "order": 30},
               {"text": "major stroke within a year", "x": 0.5, "y": 0.74, "size": 64, "color": INK, "box": "#FFFFFF", "in": "rise", "at": 0.8, "order": 30},
               {"text": "CDC", "x": 0.5, "y": 0.80, "size": 44, "color": "#FFFFFF", "box": INK, "in": "rise", "at": 1.2, "order": 30}],
     "shakeAt": [0.15]}),
}
FX = {
 "s00_hook": {"lightSweep": True},
 "s00b_realchat": {"inTransition": "zoom_in_cut", "filter": "halation"},
 "s01_chat": {"inTransition": "whip_left", "filter": "dof_focus"},
 "s02_scramble": {"inTransition": "rgb_glitch", "filter": "halation"},
 "s03_noticed": {"inTransition": "film_flash"},
 "s04_warning": {"inTransition": "zoom_in_cut"},
 "s05_speech": {"inTransition": "whip_up", "filter": "cinema_teal_orange"},
 "s06_hospital": {"inTransition": "whip_left", "filter": "cinema_teal_orange", "lightSweep": True},
 "s07_tia": {"inTransition": "film_flash"},
 "s08_first": {"inTransition": "whip_up", "lightSweep": True},
 "s08b_unrelated": {"inTransition": "whip_right"},
 "s09_onein3": {"inTransition": "zoom_in_cut", "lightSweep": True},
 "s10_notdoctor": {"inTransition": "whip_left", "filter": "cinema_teal_orange"},
 "s11_question": {"inTransition": "zoom_out_cut"},
 "s12_comment": {"inTransition": "film_flash"},
}
for sc in scenes:
    if sc["id"] in NEW:
        sc["type"], sc["props"] = NEW[sc["id"]][0], copy.deepcopy(NEW[sc["id"]][1])
    sc["props"].update(FX.get(sc["id"], {}))
for sc in scenes:
    if sc["id"] == "s00_hook":
        lay = sc["props"]["layers"][0]; lay.update({"holo": True, "circuits": ORANGE, "circuitCount": 10})
meta = {
 "title": "ChatGPT caught his stroke", "language": "te", "width": 1080, "height": 1920, "fps": 30,
 "theme": {"background": "#120E0B", "surface": "#1B140F", "accent": ORANGE, "accentSecondary": RED, "textPrimary": "#FFFFFF", "textMuted": "#E9DED3", "filmGrain": False},
 "hook": {"payoff": "ChatGPT spotted a man's stroke during a computer-help chat, before he knew"},
 "publish": {"keywords": ["ChatGPT", "AI", "stroke", "OpenAI", "Shaare Zedek"]},
 "media": [], "voiceSource": "file", "voiceover": voice, "voiceTrimSilence": False, "voiceSpeed": 1.0,
 "captions": {"enabled": False},
 "sound": {"music": "assets/music/stroke_bed.mp3", "musicDb": -1, "sfx": True, "palette": "pleasant", "cutSfx": "beats"},
}
json.dump({"meta": meta, "scenes": scenes}, open(out, "w"), ensure_ascii=False, indent=1)
print("total", round(t, 2), "scenes", len(scenes))
