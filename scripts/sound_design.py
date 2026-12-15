#!/usr/bin/env python3
"""
Situation-aware sound design (no copyrighted audio, only ffmpeg).

1. MUSIC BED that follows the story. Each scene has a mood (set `"mood"` on a scene, or it is
   guessed from the template): calm -> tension -> reveal -> drive -> calm ... Moods are
   synthesized in one key (D minor) so sections blend, and joined with crossfades. The bed is
   ducked under the voice by the stitcher (sidechain), so it swells only in the gaps.

2. SOUND EFFECTS placed on the moments that matter, not on every cut:
   whoosh on whip/slide transitions, impact on flash cuts / punchlines / VS slams,
   riser into reveals and chapter cards, boom on the hook, shutter clicks on montage cuts,
   pop on list items / CTA, ding when a stat lands, scribble when a callout circle draws.
   Events closer than 0.35s are thinned so it never gets busy, and each effect has 2-3
   variations so nothing repeats identically.

3. KEY BEATS ONLY (tech-channel rules, docs/TECH_SHORTS_PLAYBOOK.md). A plain slide change is
   silent. A cut gets a sound only when the incoming scene has `"beat": true` (or a flash/glitch
   transition). Mark 3-6 beats in a 45 s Short: the hook, the big number, the twist, the payoff.

4. CURATED PALETTES picked by topic mood. Every logical cue (whoosh, hit, boom, riser, pop, ding ...)
   is played through a palette:
     pleasant  soft swells, clean risers, subtle clicks, glass chimes (explainers, wow facts, products)
     intense   sub drops, slams, tension risers (danger, collapse, war, scams, twists)
     auto      per scene: tension / heartbeat moods -> intense, everything else -> pleasant (default)
   Per scene override: `"sfxPalette": "pleasant" | "intense"`.

5. ONE ALARM MAX. `alarm` (or any alert/siren cue) plays at most once per video; extra ones are
   dropped and reported. The validator (R18) fails a storyboard that asks for more.

Called by engines/ffmpeg/stitch_final.py when `meta.sound` is present:
  "sound": { "music": "auto" | "path/to/royalty_free.mp3" | "none", "musicDb": -15,
             "sfx": true, "sfxLevel": 1.0, "palette": "auto" | "pleasant" | "intense",
             "cutSfx": "beats" | "all" }
Writes <work>/sound_cues.json (every cue with its time) so qa_video.py can check the sound rules.

CLI test:  python3 scripts/sound_design.py --storyboard sb.json --timeline out/x.timeline.json --out-dir out/sound
"""

from __future__ import annotations

import argparse
import json
import random
import subprocess
from pathlib import Path
from typing import Any

SR = 48000

# ----------------------------------------------------------------------------------------------
# SFX synthesis (aevalsrc expressions). random(0) = white noise in ffmpeg expressions.
# ----------------------------------------------------------------------------------------------
SFX_RECIPES: dict[str, list[tuple[float, str, str]]] = {
    # name: [(duration, expression, post-filter)]
    "whoosh": [
        (0.42, "(random(0)*2-1)*sin(PI*t/0.42)^2", "bandpass=f=1100:w=900,highpass=f=180,flanger=delay=2:depth=4,volume=1.6"),
        (0.36, "(random(0)*2-1)*sin(PI*t/0.36)^3", "bandpass=f=1600:w=1200,highpass=f=250,volume=1.8"),
        (0.5, "(random(0)*2-1)*sin(PI*t/0.5)^2", "bandpass=f=800:w=700,highpass=f=150,flanger=delay=3:depth=6,volume=1.6"),
    ],
    "hit": [
        (0.9, "0.9*sin(2*PI*(70*t-28*t*t))*exp(-5*t)+0.5*(random(0)*2-1)*exp(-38*t)", "lowpass=f=5000,aecho=0.7:0.5:60:0.25"),
        (0.8, "0.9*sin(2*PI*(62*t-22*t*t))*exp(-6*t)+0.45*(random(0)*2-1)*exp(-45*t)", "lowpass=f=4200,aecho=0.7:0.5:80:0.2"),
    ],
    "boom": [
        (2.0, "1.0*sin(2*PI*(52*t-14*t*t))*exp(-2.2*t)+0.35*(random(0)*2-1)*exp(-18*t)", "lowpass=f=2400,aecho=0.8:0.6:120|240:0.35|0.2"),
    ],
    "riser": [
        (1.2, "0.5*sin(2*PI*(180*t+380*t*t))*(t/1.2)^2+0.4*(random(0)*2-1)*(t/1.2)^3", "highpass=f=200,lowpass=f=7000"),
        (1.0, "0.5*sin(2*PI*(220*t+520*t*t))*(t/1.0)^2+0.35*(random(0)*2-1)*(t/1.0)^3", "highpass=f=250,lowpass=f=8000"),
    ],
    "pop": [
        (0.16, "0.8*sin(2*PI*(900-1500*t)*t)*exp(-38*t)", "highpass=f=200"),
        (0.14, "0.8*sin(2*PI*(1150-1800*t)*t)*exp(-42*t)", "highpass=f=200"),
    ],
    "tick": [(0.05, "0.7*sin(2*PI*2400*t)*exp(-140*t)", "highpass=f=800")],
    "ding": [
        (1.1, "0.45*sin(2*PI*1318.5*t)*exp(-4*t)+0.25*sin(2*PI*1975.5*t)*exp(-5*t)+0.12*sin(2*PI*2637*t)*exp(-7*t)", "aecho=0.6:0.4:90:0.2"),
    ],
    # gentle, slow warm bell chime for mid-roll subscribe pill
    "bell": [
        (1.5, "0.38*sin(2*PI*987.77*t)*exp(-2.6*t)+0.22*sin(2*PI*1479.98*t)*exp(-3.2*t)+0.10*sin(2*PI*1975.53*t)*exp(-4.0*t)", "aecho=0.55:0.35:110:0.22,volume=0.85"),
    ],
    "shutter": [
        (0.12, "(random(0)*2-1)*(exp(-90*t)+0.7*exp(-90*abs(t-0.055))*gte(t,0.055))", "bandpass=f=3000:w=2600,volume=1.4"),
    ],
    "scribble": [
        (0.45, "(random(0)*2-1)*(0.5+0.5*sin(2*PI*22*t))*sin(PI*t/0.45)", "bandpass=f=2600:w=1800,volume=0.9"),
    ],
    # phone ring: two short trills (400+450 Hz, Indian-style double ring)
    "ring": [
        (2.2, "0.35*(sin(2*PI*400*t)+sin(2*PI*450*t))*(lt(t,0.4)+gte(t,0.6)*lt(t,1.0))*(0.6+0.4*gt(sin(2*PI*20*t),0))", "highpass=f=250,lowpass=f=3400,aecho=0.5:0.3:40:0.15,volume=3"),
    ],
    # call disconnected: three short busy beeps
    "hangup": [
        (1.25, "0.45*sin(2*PI*425*t)*(lt(t,0.2)+gte(t,0.45)*lt(t,0.65)+gte(t,0.9)*lt(t,1.1))", "highpass=f=300,lowpass=f=3000"),
    ],
    # one heartbeat (lub-dub)
    "heartbeat": [
        (0.8, "0.9*sin(2*PI*(55*t))*exp(-22*t)+0.7*sin(2*PI*48*(t-0.22))*exp(-24*(t-0.22))*gte(t,0.22)", "lowpass=f=180,volume=2.2"),
    ],
    # message / notification ping
    "notify": [
        (0.5, "0.4*sin(2*PI*1568*t)*exp(-9*t)*lt(t,0.18)+0.4*sin(2*PI*2093*(t-0.16))*exp(-8*(t-0.16))*gte(t,0.16)", "aecho=0.5:0.3:60:0.15"),
    ],
    # ---- curated PLEASANT palette: soft, clean, premium (tech explainers, wow facts) ----
    # soft airy swell into a key slide (replaces the whoosh)
    "swell": [
        (0.9, "(0.22*sin(2*PI*440*t)+0.16*sin(2*PI*659.25*t)+0.10*sin(2*PI*880*t)+0.22*(random(0)*2-1))*sin(PI*min(t/0.62,1)/2)^2*(1-gte(t,0.62)*(t-0.62)/0.28)", "lowpass=f=2600,highpass=f=220,aecho=0.6:0.5:110|190:0.3|0.18"),
        (0.8, "(0.22*sin(2*PI*392*t)+0.16*sin(2*PI*587.33*t)+0.20*(random(0)*2-1))*sin(PI*min(t/0.55,1)/2)^2*(1-gte(t,0.55)*(t-0.55)/0.25)", "lowpass=f=2400,highpass=f=220,aecho=0.6:0.5:110|190:0.3|0.18"),
    ],
    # clean riser: a pure glide with a little air, no harsh noise
    "softriser": [
        (1.1, "0.32*sin(2*PI*(330*t+190*t*t))*(t/1.1)^2+0.12*(random(0)*2-1)*(t/1.1)^3", "lowpass=f=3600,highpass=f=240,aecho=0.5:0.4:90:0.25"),
    ],
    # subtle UI click for word pops and list items
    "click": [
        (0.05, "0.55*sin(2*PI*1750*t)*exp(-170*t)+0.18*(random(0)*2-1)*exp(-420*t)", "highpass=f=700,lowpass=f=9000"),
        (0.05, "0.55*sin(2*PI*2050*t)*exp(-180*t)+0.18*(random(0)*2-1)*exp(-420*t)", "highpass=f=700,lowpass=f=9000"),
    ],
    # glass chime when a number or fact lands
    "chime": [
        (1.3, "0.28*sin(2*PI*1046.5*t)*exp(-3.2*t)+0.2*sin(2*PI*1568*(t-0.08))*exp(-3.2*(t-0.08))*gte(t,0.08)+0.06*sin(2*PI*3136*t)*exp(-6*t)", "aecho=0.6:0.45:120|210:0.3|0.18"),
    ],
    # warm, round thump (no crack) for a clean beat
    "softhit": [
        (0.7, "0.75*sin(2*PI*(92*t-34*t*t))*exp(-8*t)+0.08*(random(0)*2-1)*exp(-60*t)", "lowpass=f=1400,aecho=0.6:0.4:90:0.22"),
    ],
    # very soft air pass (only for designed whip/slide moves on a beat)
    "airwhoosh": [
        (0.5, "(random(0)*2-1)*sin(PI*t/0.5)^3", "lowpass=f=1500,highpass=f=200,volume=1.2"),
    ],
    # ---- curated INTENSE palette: dramatic topics (danger, twist, collapse) ----
    "subdrop": [
        (1.6, "0.95*sin(2*PI*(32*t+19.3*(1-exp(-3*t))))*exp(-1.7*t)+0.25*(random(0)*2-1)*exp(-40*t)", "lowpass=f=900,aecho=0.7:0.5:140:0.25"),
    ],
    "slam": [
        (0.9, "0.9*sin(2*PI*(62*t-22*t*t))*exp(-6*t)+0.4*(random(0)*2-1)*exp(-32*t)+0.12*sin(2*PI*1870*t)*exp(-11*t)", "lowpass=f=5200,aecho=0.7:0.5:70:0.25"),
    ],
    "tensionriser": [
        (1.4, "0.38*sin(2*PI*(110*t+300*t*t))*(t/1.4)^2+0.3*(random(0)*2-1)*(t/1.4)^3+0.22*sin(2*PI*55*t)*(t/1.4)", "highpass=f=60,lowpass=f=6500"),
    ],
    # ALERT: two-tone alarm. At most ONCE per video (enforced in plan_cues + validator R18).
    "alarm": [
        (1.0, "0.32*sin(2*PI*880*t)*lt(mod(t,0.5),0.25)+0.32*sin(2*PI*660*t)*gte(mod(t,0.5),0.25)", "highpass=f=300,lowpass=f=3500,afade=t=out:st=0.7:d=0.3"),
    ],
    "glitch": [
        (0.35, "(random(0)*2-1)*gt(sin(2*PI*31*t),0.2)*exp(-4*t)+0.4*sin(2*PI*880*t)*gt(sin(2*PI*13*t),0.6)", "highpass=f=300,volume=0.9"),
    ],
}

# default loudness of each effect (linear gain before the global sfxLevel)
SFX_GAIN = {"swell": 0.34, "softriser": 0.3, "click": 0.2, "chime": 0.26, "softhit": 0.45, "airwhoosh": 0.22,
            "subdrop": 0.62, "slam": 0.55, "tensionriser": 0.36, "alarm": 0.3,
            "whoosh": 0.42, "hit": 0.55, "boom": 0.6, "riser": 0.34, "pop": 0.32, "tick": 0.25, "ding": 0.3, "shutter": 0.3, "scribble": 0.28, "glitch": 0.35, "ring": 0.45, "hangup": 0.4, "heartbeat": 0.6, "notify": 0.35}


# Logical cue -> recipe, per palette. Templates ask for logical cues ("hit", "pop" ...); the palette
# decides how they sound. Anything not listed plays as itself.
PALETTES: dict[str, dict[str, str]] = {
    "pleasant": {"beat": "swell", "whoosh": "airwhoosh", "hit": "softhit", "boom": "chime", "riser": "softriser", "pop": "click",
                 "tick": "click", "ding": "chime", "bell": "chime", "glitch": "click", "shutter": "click", "notify": "chime"},
    "intense": {"beat": "slam", "whoosh": "whoosh", "hit": "slam", "boom": "subdrop", "riser": "tensionriser", "pop": "pop",
                "tick": "tick", "ding": "ding"},
}
INTENSE_MOODS = {"tension", "heartbeat"}
# recipes that build up to their peak: start them early so the peak lands on the cue time
PEAK_OFFSET = {"swell": 0.6}
# alert / alarm style sounds: at most ONE per video (the user found 3 alarms in one Short irritating)
ALERT_CUES = {"alarm", "siren", "alert"}
MAX_ALERTS = 1
# small, frequent "detail" cues; everything else is a KEY-BEAT cue
DETAIL_CUES = {"tick", "pop", "click", "scribble", "shutter"}


def palette_for(scene: dict[str, Any], mood: str, default: str) -> str:
    p = str(scene.get("sfxPalette") or (scene.get("props") or {}).get("sfxPalette") or default or "auto").lower()
    if p in PALETTES:
        return p
    return "intense" if mood in INTENSE_MOODS else "pleasant"

def ff(args: list[str]) -> None:
    proc = subprocess.run(["ffmpeg", "-y", "-v", "error", "-nostdin", *args], capture_output=True, text=True, stdin=subprocess.DEVNULL)
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg failed: {proc.stderr[-800:]}")


def build_sfx_library(out_dir: Path) -> dict[str, list[Path]]:
    lib: dict[str, list[Path]] = {}
    out_dir.mkdir(parents=True, exist_ok=True)
    for name, variants in SFX_RECIPES.items():
        lib[name] = []
        for i, (dur, expr, post) in enumerate(variants):
            p = out_dir / f"{name}_{i}.wav"
            if not p.exists():
                ff(["-f", "lavfi", "-i", f"aevalsrc='{expr}':s={SR}:d={dur}", "-af", f"{post},afade=t=out:st={max(0.0, dur - 0.04):.3f}:d=0.04,pan=stereo|c0=c0|c1=c0,alimiter=limit=0.9", str(p)])
            lib[name].append(p)
    return lib


# ----------------------------------------------------------------------------------------------
# Music moods (D minor). t restarts at 0 for each section; sections are crossfaded.
# ----------------------------------------------------------------------------------------------
def mood_expr(mood: str) -> tuple[str, str]:
    pad = "0.16*sin(2*PI*73.42*t)*(0.8+0.2*sin(2*PI*0.21*t))+0.11*sin(2*PI*110*t)*(0.75+0.25*sin(2*PI*0.13*t))+0.07*sin(2*PI*174.61*t)*(0.6+0.4*sin(2*PI*0.09*t))"
    if mood == "calm":
        return pad, "lowpass=f=900,aecho=0.6:0.6:200|360:0.3|0.2"
    if mood == "tension":
        beat = 0.6  # 100 bpm
        kick = f"0.55*sin(2*PI*(58*mod(t,{beat})-30*mod(t,{beat})^2))*exp(-11*mod(t,{beat}))"
        tick = f"0.05*(random(0)*2-1)*exp(-70*mod(t+{beat / 2},{beat}))"
        ost = f"0.1*sin(2*PI*146.83*t)*exp(-7*mod(t,{beat / 2}))"
        return f"{pad}*0.8+{kick}+{tick}+{ost}", "lowpass=f=2600,aecho=0.5:0.4:150:0.2"
    if mood == "heartbeat":
        # dark pad + low heartbeat at 76 bpm: tense but quiet, never covers the voice
        beat = 0.79
        lub = f"0.5*sin(2*PI*55*mod(t,{beat}))*exp(-22*mod(t,{beat}))"
        dub = f"0.38*sin(2*PI*48*mod(t-0.22,{beat}))*exp(-24*mod(t-0.22,{beat}))*gte(t,0.22)"
        return f"{pad}*0.6+{lub}+{dub}", "lowpass=f=900"
    if mood == "proud":
        # warm D-major swell that keeps rising: for proud India endings / the solution
        swell = "min(1,0.35+0.12*t)"
        chord = "0.12*sin(2*PI*146.83*t)+0.1*sin(2*PI*185.0*t)+0.09*sin(2*PI*220*t)+0.05*sin(2*PI*293.66*t)*(0.6+0.4*sin(2*PI*0.25*t))"
        beat = 0.5
        kick = f"0.45*sin(2*PI*(60*mod(t,{beat})-32*mod(t,{beat})^2))*exp(-12*mod(t,{beat}))*gte(t,1.5)"
        return f"({chord})*{swell}+{kick}", "lowpass=f=4200,aecho=0.6:0.5:220|380:0.3|0.2"
    if mood == "reveal":
        bright = "0.08*sin(2*PI*220*t)*(0.7+0.3*sin(2*PI*0.3*t))+0.06*sin(2*PI*293.66*t)*(0.6+0.4*sin(2*PI*0.17*t))+0.04*sin(2*PI*440*t)*(0.5+0.5*sin(2*PI*0.23*t))"
        return f"{pad}+{bright}", "lowpass=f=3200,aecho=0.6:0.6:240|420:0.35|0.25"
    # drive / payoff: 120 bpm, bass walks D-F-A, 8th-note hats
    beat = 0.5
    kick = f"0.6*sin(2*PI*(60*mod(t,{beat})-32*mod(t,{beat})^2))*exp(-12*mod(t,{beat}))"
    bassf = f"(73.42*lt(mod(t,4),2)+87.31*gte(mod(t,4),2)*lt(mod(t,4),3)+110*gte(mod(t,4),3))"
    bass = f"0.16*sin(2*PI*{bassf}*t)*exp(-3*mod(t,{beat / 2}))"
    hat = f"0.045*(random(0)*2-1)*exp(-90*mod(t,{beat / 2}))"
    return f"{pad}*0.7+{kick}+{bass}+{hat}", "lowpass=f=5200,aecho=0.4:0.3:120:0.15"


TYPE_MOOD = {
    "pro_hook": "tension",
    "pro_glitch": "tension",
    "pro_callout": "tension",
    "pro_kinetic": "reveal",
    "pro_chapter": "reveal",
    "pro_split_reveal": "reveal",
    "pro_zoom_through": "reveal",
    "pro_montage": "drive",
    "pro_supercut": "drive",
    "pro_text_match_cut": "reveal",
    "pro_newspaper": "tension",
    "pro_studio_white": "calm",
    "pro_benchmark": "drive",
    "pro_terminal": "drive",
    "pro_app_flow": "drive",
    "pro_paper_diorama": "calm",
    "pro_pixel": "drive",
    "pro_node_flow": "reveal",
    "pro_editorial_serif": "calm",
    "pro_number_stack": "reveal",
    "pro_keynote_glow": "reveal",
    "pro_particle_network": "calm",
    "pro_ai_chat": "calm",
    "pro_vox_isotype": "reveal",
    "pro_vox_stack": "drive",
    "pro_vox_line": "tension",
    "pro_vox_receipt": "tension",
    "pro_vox_rank": "reveal",
    "pro_vox_strike": "tension",
    "pro_vox_stage": "drive",
    "pro_vox_flagmap": "reveal",
    "pro_post_stack": "tension",
    "pro_cutout_stage": "drive",
    "pro_cards": "drive",
    "pro_phone": "tension",
    "pro_voiceclone": "tension",
    "pro_payment": "tension",
    "pro_codeword": "calm",
    "pro_share": "drive",
    "pro_window": "tension",
    "pro_versus": "drive",
    "pro_stat_card": "drive",
    "pro_fullbleed": "drive",
    "pro_popout": "reveal",
    "pro_mystery": "tension",
    "pro_rank": "drive",
    "pro_slider": "drive",
    "pro_ticker": "tension",
    "pro_typed": "tension",
    "pro_map": "calm",
    "pro_stat": "drive",
    "pro_vox": "drive",
    "pro_compare": "drive",
    "pro_news": "tension",
    "pro_timeline": "calm",
    "pro_quote": "calm",
    "pro_list": "drive",
    "pro_cta": "calm",
}


def scene_moods(scenes: list[dict[str, Any]]) -> list[str]:
    moods: list[str] = []
    prev = "tension"
    for s in scenes:
        m = str(s.get("mood") or (s.get("props") or {}).get("mood") or TYPE_MOOD.get(str(s.get("type")), prev))
        if m not in {"calm", "tension", "reveal", "drive", "heartbeat", "proud"}:
            m = prev
        moods.append(m)
        prev = m
    return moods


def build_music(scenes: list[dict[str, Any]], starts: list[float], total: float, out: Path, work: Path) -> Path:
    moods = scene_moods(scenes)
    # merge runs of the same mood; absorb sections shorter than 3.5s into the previous one
    sections: list[list[Any]] = []
    for i, m in enumerate(moods):
        st = starts[i]
        if sections and sections[-1][0] == m:
            continue
        sections.append([m, st])
    merged: list[list[Any]] = []
    for k, (m, st) in enumerate(sections):
        end = sections[k + 1][1] if k + 1 < len(sections) else total
        if merged and end - st < 3.5:
            continue
        merged.append([m, st])
    if not merged:
        merged = [["tension", 0.0]]
    merged[0][1] = 0.0
    xf = 0.6
    parts: list[Path] = []
    work.mkdir(parents=True, exist_ok=True)
    for k, (m, st) in enumerate(merged):
        end = merged[k + 1][1] if k + 1 < len(merged) else total
        dur = max(1.0, end - st + xf)
        expr, post = mood_expr(m)
        p = work / f"music_{k:02d}_{m}.wav"
        ff(["-f", "lavfi", "-i", f"aevalsrc='{expr}':s={SR}:d={dur:.3f}", "-af", f"{post},pan=stereo|c0=c0|c1=c0,alimiter=limit=0.85", str(p)])
        parts.append(p)
    if len(parts) == 1:
        cur = parts[0]
    else:
        cur = parts[0]
        for k in range(1, len(parts)):
            nxt = work / f"music_mix_{k:02d}.wav"
            ff(["-i", str(cur), "-i", str(parts[k]), "-filter_complex", f"[0][1]acrossfade=d={xf}:c1=tri:c2=tri", str(nxt)])
            cur = nxt
    out.parent.mkdir(parents=True, exist_ok=True)
    fade_out = max(0.0, total - 0.6)  # short tail so the loop back to the hook stays tight
    # half a second of silence right before each reveal, so the reveal hits harder
    gaps = [starts[i] for i in range(1, len(moods)) if moods[i] in ("reveal", "proud") and moods[i - 1] not in ("reveal", "proud") and starts[i] > 1.0]
    dips = "".join(f",volume=0.04:enable='between(t,{g - 0.5:.3f},{g:.3f})'" for g in gaps)
    # normalise the bed to -14 LUFS so "musicDb" means "this many dB under a normal voice"
    ff(["-i", str(cur), "-af", f"atrim=0:{total:.3f},loudnorm=I=-14:TP=-2:LRA=11,afade=t=in:st=0:d=0.03,afade=t=out:st={fade_out:.3f}:d=0.6{dips}", "-ar", str(SR), str(out)])
    print(f"[sound] music bed: {' -> '.join(m for m, _ in merged)} ({total:.1f}s)")
    return out


def plan_cues(scenes: list[dict[str, Any]], starts: list[float], durs: list[float], fps: int,
              cfg: dict[str, Any] | None = None, report: dict[str, Any] | None = None) -> list[tuple[str, float, float]]:
    cfg = cfg or {}
    raw: list[tuple[str, float, float, int]] = []  # (logical name, time, gain-multiplier, scene index)
    moods = scene_moods(scenes)
    every_cut = str(cfg.get("cutSfx", "beats")).lower() == "all"
    cur = [0]

    def add(name: str, t: float, g: float = 1.0) -> None:
        if t >= 0:
            raw.append((name, t, g, cur[0]))

    for i, s in enumerate(scenes):
        cur[0] = i
        t0, d = starts[i], durs[i]
        typ = str(s.get("type", ""))
        tr = str(s.get("transition", "cut") or "cut").lower()
        props = s.get("props") or {}
        # KEY BEATS ONLY: a slide change is silent unless the incoming scene is marked "beat": true
        # (flash / glitch transitions are impact moments by design and count as beats).
        if i > 0 and (every_cut or s.get("beat") or tr in {"flash", "glitch"}):
            if tr.startswith("whip") or tr.startswith("smooth") or tr.startswith("slide") or tr in {"wipeleft", "wiperight", "hblur", "blur"}:
                add("whoosh", t0 - 0.18)
            elif tr in {"flash", "fadewhite", "glitch", "pixelize"}:
                add("hit", t0, 0.9)
            else:  # a hard cut on a beat: pleasant = soft swell that peaks on the cut, intense = slam
                add("beat", t0, 0.9)
        # rising into a reveal from a different mood
        if i > 0 and moods[i] in ("reveal", "proud") and moods[i - 1] not in ("reveal", "proud"):
            add("riser", t0 - 1.6, 0.8)   # rises, then the music drops out for 0.5 s ...
            add("hit", t0 + 0.02, 1.0)    # ... and the reveal lands on a hit
        # clean sound: hits only at the hook, section changes and number reveals (no hit on every sticker)
        if typ == "pro_supercut":  # also when it is the hook (scene 0)
            import supercut_timing  # same folder

            clips = supercut_timing.clip_list(props)
            n = len(clips) or max(3, round(float(props.get("count", 12))))
            sl = supercut_timing.slots(n, fps, round(d * fps), props)
            if not (props.get("clipAudio") and clips):
                for k, (st, _e) in enumerate(sl):  # illustrated cards: a soft tick on every cut
                    if k:
                        add("tick", t0 + st / fps, 0.55)
            if sl and props.get("title"):
                add("hit", t0 + sl[-1][1] / fps, 0.9)  # the title lands on a hit
        if i == 0:
            add("boom", 0.0, 1.0)  # the hook lands on a hard hit, no fade-in
            add("hit", 0.0, 0.8)
        elif typ == "pro_kinetic":
            lines = props.get("lines") or [props.get("title")]
            n = max(1, len(lines))
            times = props.get("times") if isinstance(props.get("times"), list) else None
            for k in range(n):
                tt = float(times[k]) if times and k < len(times) else k * d / n
                add("hit", t0 + tt + 0.02, 0.85)
        elif typ == "pro_compare":
            add("hit", t0 + 8 / fps, 0.9)
        elif typ == "pro_stat":
            land = min(d * 0.6, 1.6)
            for k in range(3):
                add("tick", t0 + 0.15 + k * land / 4, 0.8)
            add("ding", t0 + land)
        elif typ == "pro_chapter":
            add("boom", t0 + 0.02, 0.7)
        elif typ == "pro_montage":
            pass  # clean cuts, the music carries the rhythm
        elif typ == "pro_newspaper":
            clips = props.get("clippings") or [props]
            for k, c in enumerate(clips):
                at = float(c.get("atSec", k * d / max(1, len(clips))))
                if k:
                    add("whoosh", t0 + at - 0.12, 0.6)  # defocus -> next clipping racks in
                add("scribble", t0 + at + 0.35, 0.5)  # marker following the typed headline
                typed = len(str(c.get("headline", ""))) / float(c.get("cps", 24) or 24)
                add("hit", t0 + at + typed + 1.3, 0.55)  # focus pull / punch-in
        elif typ == "pro_text_match_cut":
            at = float(props.get("matchAtSec", d * 0.4))
            add("whoosh", t0 + at - 0.05, 0.6)
        elif typ == "pro_callout":
            fz = float(props.get("freezeAtSec", 0.5))
            add("hit", t0 + fz, 0.8)
            add("scribble", t0 + fz + 4 / fps)
        elif typ == "pro_glitch":
            add("glitch", t0)
        elif typ == "pro_split_reveal":
            add("whoosh", t0 + 0.02, 0.8)
        elif typ == "pro_zoom_through":
            mid = min(d * 0.5, 1.1)
            add("riser", t0 + max(0.0, mid - 1.0), 0.8)
            add("hit", t0 + mid, 0.8)
        elif typ in {"pro_list", "pro_timeline"}:
            items = props.get("items") or []
            n = max(1, len(items))
            for k in range(n):
                add("pop", t0 + k * d / n + 0.05)
        elif typ == "pro_cards":
            items = props.get("items") or []
            n = max(1, len(items))
            span = min(1.1, d * 0.55 / n)
            for k, it in enumerate(items[:1]):
                at = float(it.get("atSec", k * span)) if isinstance(it, dict) else k * span
                add("whoosh", t0 + at - 0.05, 0.5)
        elif typ == "pro_window":
            add("whoosh", t0 + 0.0, 0.7)
            if isinstance(props.get("inset"), dict):
                add("whoosh", t0 + float(props["inset"].get("atSec", 1.0)) - 0.05, 0.7)
        elif typ == "pro_versus":
            add("whoosh", t0, 0.8)
            add("hit", t0 + 12 / fps, 0.9)
        elif typ == "pro_stat_card":
            add("hit", t0 + 1.1, 0.7)  # the number lands
        elif typ == "pro_map":
            add("whoosh", t0 + 0.1, 0.6)
            for k, pn in enumerate(props.get("pins") or []):
                if isinstance(pn, dict):
                    add("pop", t0 + float(pn.get("atSec", 0.9 + k * 0.35)), 0.7)
            for r in props.get("rings") or []:
                if isinstance(r, dict):
                    add("hit", t0 + float(r.get("atSec", 0.8)), 0.6)
        elif typ == "pro_vox":
            for st in props.get("strips") or []:
                add("hit", t0 + float(st.get("atSec", 0.1)) + 0.05, 0.75)
            for pc in props.get("punch") or []:
                add("whoosh", t0 + float(pc.get("atSec", 0)) - 0.12, 0.6)
            if props.get("circle"):
                add("scribble", t0 + float(props["circle"].get("atSec", 0.4)), 0.8)
            if props.get("threads"):
                add("riser", t0 + float(props["threads"].get("atSec", 0.3)), 0.5)
                if props["threads"].get("retractAtSec") is not None:
                    add("glitch", t0 + float(props["threads"]["retractAtSec"]), 0.8)
            if props.get("bar"):
                add("boom", t0 + float(props["bar"].get("atSec", 0.6)) + 1.0, 0.9)
            if props.get("stamp"):
                add("boom", t0 + float(props["stamp"].get("atSec", 0.4)) + 0.1, 0.9)
            if props.get("grid"):
                add("heartbeat", t0 + float(props["grid"].get("atSec", 0.8)), 0.8)
            if props.get("masked"):
                add("whoosh", t0 + float(props["masked"].get("atSec", 0.3)), 0.7)
            if props.get("split"):
                add("pop", t0 + float(props["split"].get("atSec", 0.3)) + 0.1, 0.8)
        elif typ == "pro_mystery":
            add("heartbeat", t0 + 0.1, 0.7) if "heartbeat" in SFX_RECIPES else add("riser", t0 + 0.1, 0.6)
            if props.get("revealAtSec") is not None:
                add("hit", t0 + float(props["revealAtSec"]), 1.0)
        elif typ == "pro_rank":
            add("boom", t0 + 0.03, 0.8)
            add("whoosh", t0 + 0.2, 0.7)
        elif typ == "pro_slider":
            add("whoosh", t0 + 0.3, 0.8)
        elif typ == "pro_ticker":
            for k in range(int(min(d, 4.0) / 0.4)):
                add("tick", t0 + 0.15 + k * 0.4, 0.7)
        elif typ == "pro_typed":
            for k in range(int(min(d, 3.0) / 0.36)):
                add("tick", t0 + 0.2 + k * 0.36, 0.5)
            add("glitch", t0 + min(d - 0.4, 0.2 + len(str(props.get("text", ""))) * 2.2 / fps), 0.7)
        elif typ == "pro_popout":
            pa = float(props.get("popAtSec", 0.45))
            add("whoosh", t0 + pa - 0.15, 0.7)
            add("boom", t0 + pa + 0.05, 0.75)
        elif typ == "pro_fullbleed":
            pass  # clean: no pop on every shot
        elif typ == "pro_phone":
            ans = props.get("answerAtSec"); hang = props.get("hangupAtSec"); red = props.get("redialAtSec")
            if props.get("ring", True) and (ans is None or float(ans) > 0.4) and (red is None or float(red) > 0.4):
                add("ring", t0 + 0.05)
            if ans is not None:
                add("pop", t0 + float(ans), 0.7)
            if hang is not None:
                add("hangup", t0 + float(hang))
            if red is not None:
                add("ring", t0 + float(red) + 0.1, 0.6)
                add("ding", t0 + float(red) + 0.8, 0.8)
            if props.get("bubble"):
                add("notify", t0 + float(props.get("bubbleAtSec", 0.6)), 0.6)
        elif typ == "pro_voiceclone":
            if props.get("mode", "record") == "record":
                add("tick", t0 + float(props.get("redAtSec", 0.8)), 0.9)
                add("hit", t0 + float(props.get("redAtSec", 0.8)) + 0.05, 0.6)
            else:
                add("whoosh", t0 + 0.1, 0.8)
                add("glitch", t0 + 1.1, 0.8)
        elif typ == "pro_payment":
            for k in range(4):
                add("tick", t0 + 1.0 + k * 0.18, 0.7)
            add("hit", t0 + float(props.get("warnAtSec", 1.9)), 1.0)
        elif typ == "pro_codeword":
            add("pop", t0 + 0.05)
            add("ding", t0 + 18 / fps, 0.8)
            times = props.get("stepTimes") or []
            for k, _ in enumerate(props.get("steps") or []):
                add("whoosh", t0 + (float(times[k]) if k < len(times) else 0.9 + k * 0.9) - 0.05, 0.6)
        elif typ == "pro_share":
            add("whoosh", t0 + 0.15, 0.7)
            add("notify", t0 + 1.1)
        elif typ == "pro_cta":
            add("pop", t0 + 14 / fps)
        if props.get("subscribeBadge"):
            sub_at = float(props.get("subscribeAtSec", 0.45)) + 0.35
            add("bell", t0 + sub_at, 0.72)
        for c in s.get("sfxCues") or []:
            if isinstance(c, dict) and c.get("name") in SFX_RECIPES:
                add(str(c["name"]), t0 + float(c.get("at", 0)), float(c.get("gain", 1.0)))

    # A slide change that is NOT a key beat stays silent: drop template entrance sounds that sit on
    # the cut of a non-beat scene (small detail cues such as ticks / pops later in the shot stay).
    if not every_cut:
        silent_cuts = [starts[i] for i in range(1, len(scenes)) if not scenes[i].get("beat")
                       and str(scenes[i].get("transition", "cut") or "cut").lower() not in {"flash", "glitch"}]
        raw = [c for c in raw if c[0] in DETAIL_CUES or c[0] in ALERT_CUES or c[3] == 0
               or not any(-0.3 <= c[1] - sc <= 0.3 for sc in silent_cuts)]

    # ONE ALARM MAX: keep the first alert-type cue, drop the rest (and say so)
    alerts = [c for c in sorted(raw, key=lambda c: c[1]) if c[0] in ALERT_CUES]
    dropped = alerts[MAX_ALERTS:]
    for c in dropped:
        raw.remove(c)
        print(f"[sound] dropped extra alert '{c[0]}' at {c[1]:.2f}s (max {MAX_ALERTS} alarm per video)")
    # palette: logical cue -> curated recipe, chosen by the scene's mood / topic
    default_pal = str(cfg.get("palette", "auto")).lower()
    cues: list[tuple[str, float, float]] = []
    for name, t, g, si in raw:
        pal = palette_for(scenes[si], moods[si], default_pal)
        rec = PALETTES.get(pal, {}).get(name, name)
        if rec not in SFX_RECIPES:
            rec = {"beat": "hit"}.get(rec, rec)
        cues.append((rec, max(0.0, t - PEAK_OFFSET.get(rec, 0.0)), g))
    if report is not None:
        report["droppedAlerts"] = [{"name": c[0], "at": round(c[1], 3)} for c in dropped]

    # thin: keep at most one cue per 0.35s window (prefer the heavier effect)
    weight = {"alarm": 6, "subdrop": 5, "slam": 4, "softhit": 4, "swell": 3, "chime": 2, "softriser": 3, "tensionriser": 3, "airwhoosh": 2, "click": 1, "ring": 6, "hangup": 6, "notify": 3, "heartbeat": 2, "boom": 5, "hit": 4, "riser": 3, "glitch": 3, "whoosh": 2, "ding": 2, "scribble": 2, "shutter": 1, "pop": 1, "tick": 0}
    cues.sort(key=lambda c: c[1])
    kept: list[tuple[str, float, float]] = []
    for c in cues:
        if c[0] in {"riser", "softriser", "tensionriser"} | ALERT_CUES:  # risers / the one alarm layer over a hit
            kept.append(c)
            continue
        clash = [k for k in kept if k[0] not in {"riser", "softriser", "tensionriser"} | ALERT_CUES and abs(k[1] - c[1]) < 0.35]
        if not clash:
            kept.append(c)
        elif weight.get(c[0], 0) > max(weight.get(k[0], 0) for k in clash):
            for k in clash:
                kept.remove(k)
            kept.append(c)
    return sorted(kept, key=lambda c: c[1])


def build_sfx_track(cues: list[tuple[str, float, float]], lib: dict[str, list[Path]], total: float, level: float, out: Path) -> Path | None:
    if not cues:
        return None
    rnd = random.Random(7)
    inputs: list[str] = []
    parts: list[str] = []
    last_variant: dict[str, int] = {}
    for i, (name, t, g) in enumerate(cues):
        variants = lib[name]
        v = rnd.randrange(len(variants))
        if len(variants) > 1 and last_variant.get(name) == v:
            v = (v + 1) % len(variants)
        last_variant[name] = v
        inputs += ["-i", str(variants[v])]
        ms = max(0, int(round(t * 1000)))
        gain = SFX_GAIN.get(name, 0.4) * g * level * rnd.uniform(0.9, 1.05)
        parts.append(f"[{i}:a]volume={gain:.3f},adelay={ms}|{ms}[e{i}]")
    mix = "".join(f"[e{i}]" for i in range(len(cues)))
    graph = ";".join(parts) + f";{mix}amix=inputs={len(cues)}:normalize=0:duration=longest,apad=whole_dur={total:.3f},atrim=0:{total:.3f}[out]"
    out.parent.mkdir(parents=True, exist_ok=True)
    ff([*inputs, "-filter_complex", graph, "-map", "[out]", str(out)])
    print(f"[sound] {len(cues)} sound effects: " + ", ".join(f"{n}@{t:.1f}s" for n, t, _ in cues[:40]))
    return out


def write_cue_report(cues: list[tuple[str, float, float]], scenes: list[dict[str, Any]], starts: list[float], rep: dict[str, Any], out: Path) -> None:
    """sound_cues.json: every cue + the counts qa_video.py checks (alarms, sounds on cuts, density)."""
    cuts = starts[1:]
    on_cut = sum(1 for c in cuts if any(abs(t - c) <= 0.25 and n not in DETAIL_CUES for n, t, _ in cues))
    key = [c for c in cues if c[0] not in DETAIL_CUES]
    data = {
        "cues": [{"name": n, "at": round(t, 3), "gain": round(g, 3)} for n, t, g in cues],
        "alerts": sum(1 for n, _, _ in cues if n in ALERT_CUES),
        "cuts": len(cuts),
        "cutsWithSound": on_cut,
        "keyBeatCues": len(key),
        "droppedAlerts": rep.get("droppedAlerts", []),
    }
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, indent=1), encoding="utf-8")
    print(f"[sound] cue report: {on_cut}/{len(cuts)} cuts have a sound, {data['alerts']} alarm(s), {len(key)} key-beat cues")


def design(meta: dict[str, Any], scenes: list[dict[str, Any]], starts: list[float], durs: list[float], total: float, work: Path) -> dict[str, Any]:
    cfg = meta.get("sound") if isinstance(meta.get("sound"), dict) else {}
    fps = int(meta.get("fps", 30))
    result: dict[str, Any] = {"music": None, "musicDb": float(cfg.get("musicDb", -15.0)), "sfx": None}
    music = str(cfg.get("music", "auto"))
    if music == "auto":
        result["music"] = build_music(scenes, starts, total, work / "music_bed.wav", work / "_music")
    elif music not in {"none", ""} and Path(music).exists():
        result["music"] = Path(music)
    if cfg.get("sfx", True):
        lib = build_sfx_library(work / "_sfx_lib")
        rep: dict[str, Any] = {}
        cues = plan_cues(scenes, starts, durs, fps, cfg, rep)
        result["sfx"] = build_sfx_track(cues, lib, total, float(cfg.get("sfxLevel", 1.0)), work / "sfx_track.wav")
        write_cue_report(cues, scenes, starts, rep, work / "sound_cues.json")
    return result


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--storyboard", required=True)
    ap.add_argument("--timeline", required=True, help="<final>.timeline.json written by stitch_final.py")
    ap.add_argument("--out-dir", default="out/sound")
    a = ap.parse_args()
    sb = json.loads(Path(a.storyboard).read_text(encoding="utf-8"))
    tl = json.loads(Path(a.timeline).read_text(encoding="utf-8"))
    scenes = sb["scenes"][: len(tl)]
    starts = [x["start"] for x in tl]
    durs = [x["duration"] for x in tl]
    total = starts[-1] + durs[-1]
    print(design(sb["meta"], scenes, starts, durs, total, Path(a.out_dir)))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
