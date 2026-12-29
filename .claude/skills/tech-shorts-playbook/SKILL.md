---
name: tech-shorts-playbook
description: Channel rules for every new Short (tech and interesting tech facts). Payoff in the first line and a bright first frame, no black or fade frames in the first 3 s, big English or Tenglish keyword captions (no Telugu script on screen), sound only on key beats with a pleasant or intense palette, one alarm max, and the premium motion craft bar. Use when writing a script, building a storyboard, editing a guide, or reviewing a preview.
---

# Tech Shorts playbook

> **`docs/ORIGINALITY_RULES.md` (29 Dec 2026) is strict and wins over everything here.**
>
> **Telugu Shorts: `docs/GROWTH_RULES.md` (27 Dec 2026) wins** on topic, opening, length, text size, captions, visuals and the ending.

**Read `docs/STORY_RULES.md` first:** it is binding for every new script and wins on story, length, pacing and the ending.

Full rules: `docs/TECH_SHORTS_PLAYBOOK.md`. Read it before writing a script or a storyboard. Why they exist: the SpaceX space data centre Short lost 55% of viewers in 3 s (problem-first line, dark first frame, a black frame at 2.9 s).

## Default look (since 13 Dec 2026)
Reference build: the Jeep AI Short ("this format or style is stunning"). Template `pro_footage_story`: full-bleed real footage or photos on warm cream paper, warm grade, slow push-in, big **Instrument Serif** number or phrase with **Inter** sans words, light-leak transitions on beats only, real cut-outs with the number behind the subject. Read `docs/EDITING_GUIDE_jeep_ai.md` and `storyboards_archive/jeep_ai_final.json` before planning a new Short. Never the Smart TV look (flat clip-art icons on a gradient).

## Script
0. Full natural sentences (median >= 7 words, not baby talk), no clock times or other needless details, every number in `facts.txt` with a URL (`scripts/gate/script_lint.py`).
1. Topic is tech or a surprising tech fact. One idea per Short.
2. **Line 1 = the payoff or shock** ("Musk is putting 10 lakh AI satellites in space!"), never the problem. Put it in `meta.hook.payoff` in English.
3. Then proof, why or how, the "but", and a closing thought that loops back to frame 1. The comment question goes in the description and pinned comment, never in the voice.

## Storyboard
- **Pick every shot's style from the style map** (`docs/STYLE_MAP.md`): run `python3 scripts/style_map.py --script <script.txt>` and use each line's best style (fallbacks only when the best can't be built). List the shots in `delivery.json` `"shots"`; the final gate fails a shot that is not its beat's best style or a listed fallback. The editing guide's shot table names the style per shot from the same map.
1. Scene 0: the payoff in big words, **bright background** (luma >= 0.3), already moving, no fade-in, no `fade`/`fadeblack`/`iris` in the first 3 s.
2. On-screen text in **English or Tenglish only**. No Telugu script in `props` (validator R17).
3. Captions: `"captions": { "enabled": true, "mode": "keywords", "fontPx": 92, "keywords": [{ "text": "10 LAKH satellites", "key": "10 LAKH", "anchor": "<spoken Telugu word>" }] }`. 2-3 words a page, key word yellow.
4. Sound: `"sound": { "music": "auto", "palette": "auto" | "pleasant" | "intense", "cutSfx": "beats" }`. Mark **3-6** scenes `"beat": true` (hook, big number, twist, payoff). All other cuts are silent.
5. **At most one** `alarm` cue in the whole video (validator R18 error).
6. Craft bar: one idea and one focal point per shot, at most 3 moving groups, expo-out easing (`EASE_OUT`) with 60-120 ms staggers, the 5-colour palette, one type family, slow camera drift, nothing busy.

## Visuals (hard rule since 12 Dec 2026, see playbook section 7)
1. **No plain text slides.** Every scene shows real pictures, cut-outs or footage; text-only only as <= 1.2 s punctuation, never two in a row, >= 80% of scenes with images (validator R19).
2. **Real cut-outs, not clip-art:** licensed photos (Wikimedia Commons PD / CC0 / CC BY / BY-SA, credited) cut out with rembg + white sticker edge (`scripts/prepare_cutouts.py`).
3. **Build beats in `pro_cutout_stage`:** layered cut-outs, keyframes, depth, glow / rings / circuits / `holo`, text behind the subject, meters. Show a story action, not a caption on a background.
4. **Vox collage for numbers:** the giant number goes behind cut-outs of the people or things it is about.
5. **Full upper body, nothing missing:** every person cut-out shows head, hair, both shoulders, chest and the arms/hands in the photo; nothing cut by the photo edge, no detached pieces, no holes. `scripts/prepare_cutouts.py` rejects failures (`kind`: person/object, `src` may list candidates; `allowPartial` only for a deliberate close-up). Look at every cut-out on a coloured background before using it.
6. **Clean frames:** no full-screen animated CSS conic / repeating gradients (they corrupt frames in Chrome); `qa_video.py` glitch check must pass.

## Title and description (since 12 Dec 2026, playbook section 8)
- Exactly ONE title and ONE description in `title_and_description.txt` (`TITLE`, `DESCRIPTION` and `TAGS` sections, no options; TAGS = 10+ comma-separated tags incl. every keyword and one Telugu tag, <= 500 chars).
- Storyboard sets `meta.publish.keywords` (English, primary first; validator R20).
- Title: `<English keyword> <Telugu / Tenglish hook> `, under ~70 characters, no emoji.
- Description: line 1 English keywords + names; 2-3 line Telugu / Tenglish summary; real sources and dated quotes; credits; `Send this to a friend in tech`; closing question; last line 5-7 hashtags incl. `#TeluguTech #Tech #Shorts` + topic tags.

## Checks
- **Final gate:** `python3 scripts/final_gate.py videos/<name>/delivery.json` must pass (QA_PASS.json) before anything is called final. Voice 1.15x, one take, no gaps; music 10-22 dB under the voice; `TAGS` section in the title file. See `docs/FINAL_GATE.md`.
- `python scripts/check_publish_text.py videos/<name>/title_and_description.txt --storyboard <storyboard.json>` passes (exit 0) before delivery.
- `python scripts/monetization_check.py videos/<name>/storyboard.json --checklist` passes (exit 0), and you **MUST** include the generated **YouTube Studio Settings Checklist** (`videos/<name>/yt_studio_checklist.md`, see `CLAUDE.md`) in your delivery / publish reply so Ramakanth sees every YT Studio toggle (`Altered content: Yes/No`, `Made for Kids: No`, `Category: Science & Technology`, `Video & Title language: Telugu`, `Monetization Self-Cert`, `Tags`, `Pinned comment`).
- `node scripts/validate_storyboard.mjs`: no R17 / R18 / R19 / R20 / R21 errors.
- After the render: `scripts/qa_video.py` has no `hook` error (bright frame 1, no black / fade frame in 0-3 s, every frame checked) no `glitch` error (no single broken frame anywhere) and no `sound` error (`out/_sound/sound_cues.json`: one alarm max, not a sound on every cut).
- Look at frame 0 at full size before sending anything.
- Reference: `python3 tools/demos/tech_hook_sound_demo.py --out out/demo` renders an 11 s "after" that passes QA and a SpaceX-style "before" that fails it.

## Subs and likes (since 12 Dec 2026)
Every Short is a numbered series episode (top-left tag). No spoken subscribe, follow, like or comment line (`docs/STORY_RULES.md`); a silent on-screen subscribe animation mid-video is fine. A like cue only on a useful takeaway (`SAVE THIS`). Put an easy yes/no comment question in the description and pinned comment and tease the next episode in the pinned comment. Details: `docs/TECH_SHORTS_PLAYBOOK.md` section 9.
