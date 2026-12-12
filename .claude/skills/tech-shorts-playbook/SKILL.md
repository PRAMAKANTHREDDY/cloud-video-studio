---
name: tech-shorts-playbook
description: Channel rules for every new Short (tech and interesting tech facts). Payoff in the first line and a bright first frame, no black or fade frames in the first 3 s, big English or Tenglish keyword captions (no Telugu script on screen), sound only on key beats with a pleasant or intense palette, one alarm max, and the premium motion craft bar. Use when writing a script, building a storyboard, editing a guide, or reviewing a preview.
---

# Tech Shorts playbook

Full rules: `docs/TECH_SHORTS_PLAYBOOK.md`. Read it before writing a script or a storyboard. Why they exist: the SpaceX space data centre Short lost 55% of viewers in 3 s (problem-first line, dark first frame, a black frame at 2.9 s).

## Script
1. Topic is tech or a surprising tech fact. One idea per Short.
2. **Line 1 = the payoff or shock** ("Musk is putting 10 lakh AI satellites in space!"), never the problem. Put it in `meta.hook.payoff` in English.
3. Then why, twist, and a comment question that loops back to frame 1.

## Storyboard
1. Scene 0: the payoff in big words, **bright background** (luma >= 0.3), already moving, no fade-in, no `fade`/`fadeblack`/`iris` in the first 3 s.
2. On-screen text in **English or Tenglish only**. No Telugu script in `props` (validator R17).
3. Captions: `"captions": { "enabled": true, "mode": "keywords", "fontPx": 92, "keywords": [{ "text": "10 LAKH satellites", "key": "10 LAKH", "anchor": "<spoken Telugu word>" }] }`. 2-3 words a page, key word yellow.
4. Sound: `"sound": { "music": "auto", "palette": "auto" | "pleasant" | "intense", "cutSfx": "beats" }`. Mark **3-6** scenes `"beat": true` (hook, big number, twist, payoff). All other cuts are silent.
5. **At most one** `alarm` cue in the whole video (validator R18 error).
6. Craft bar: one idea and one focal point per shot, at most 3 moving groups, expo-out easing (`EASE_OUT`) with 60-120 ms staggers, the 5-colour palette, one type family, slow camera drift, nothing busy.

## Checks
- `node scripts/validate_storyboard.mjs`: no R17 / R18 errors.
- After the render: `scripts/qa_video.py` has no `hook` error (bright frame 1, no black / fade frame in 0-3 s, every frame checked) and no `sound` error (`out/_sound/sound_cues.json`: one alarm max, not a sound on every cut).
- Look at frame 0 at full size before sending anything.
- Reference: `python3 tools/demos/tech_hook_sound_demo.py --out out/demo` renders an 11 s "after" that passes QA and a SpaceX-style "before" that fails it.
