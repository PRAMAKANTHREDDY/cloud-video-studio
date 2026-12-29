---
name: shorts-qa-checklist
description: Mistakes that already reached the user on past Shorts (Canada MAID, Neuralink v1-v5, SpaceX space data centre) and the check that stops each one. Use before every push of a storyboard and before sending any preview.
---

> Long-form and every other video too: the full list of mistakes Ramakanth has caught is `docs/MISTAKES_LOG.md`. Check all of it before showing any preview.


# Shorts QA: mistakes never to repeat

**First: `python3 scripts/final_gate.py videos/<name>/delivery.json` must pass.** It enforces the repeats in code (India map, cut-outs, repeats, voice 1.15x / gaps / one take, music level, sounds, script, plain frames, tags; `docs/FINAL_GATE.md`). This list covers what code can't see.

Run this on the preview stills (preview-sheet) AND on the final video (1 frame every 0.5 s) before telling the user it is done. Report every hit honestly; never send a video with a known hit.

## Script
- [ ] Every line follows from the one before. No "those threads" before the threads are introduced. Read the script aloud once, line by line.
- [ ] Every number/claim has a source in the fact sheet. No invented people.

## Footage and narration
- [ ] The footage shows what the line says at that moment. "A robot, not a doctor" must open on the robot, not on a surgeon's face. Pick in/out points from a frame sheet of the actual clip file, not from the YouTube timestamp.
- [ ] No other company's app, logo or brand name visible (crop it out).
- [ ] No picture is used twice unless it is a deliberate callback.
- [ ] YouTube blocks GitHub runners: real clips must be downloaded on the laptop and committed to assets/videos/ (tools/fetch_*_clips.py). Never rely on meta.media video_url in CI.
- [ ] Check clip resolution after download. Under 720p: sharpen/upscale or use it small (cut-out/collage), never full-screen raw.

## Timing
- [ ] Every shot 3.5-6 s, one idea. Nothing held longer than ~4 s without a new beat (punch-in, strip, element).
- [ ] Every animation finishes at least 1 s before the cut (maps especially: camera, outlines, routes, labels all done, then hold 1 s). Compare atSec values with the shot length the voice actually gives.
- [ ] No still image on screen for more than ~4 s. Split long lines into two shots.

## Layers
- [ ] No empty box before its text appears (masked type containers stay invisible until they open).
- [ ] No black frames from transitions (no iris from black, no flash to black).
- [ ] Never draw circles or marks over a person's face. To feature a person use the Vox cut-out: B&W cut-out, thick white sticker edge, newsprint/halftone paper, yellow marker strip, dashed arrow, doodles.
- [ ] Text never runs off the frame edge. Long strips are split into two short strips.
- [ ] Source credit shown once (ProRouter `credit`), not twice.
- [ ] Dots/grids checked at full resolution before calling them broken (thumbnails lie).

## Voice (learned on the SpaceX Short)
- [ ] The whole voice is ONE TTS take (one call, one key). Lines stitched from separate calls sound like different people.
- [ ] `tools/voice_prep.py` passed: edge silence <= 0.06 s, no pause inside a line over 0.18 s, loudness spread <= 1.5 dB.
- [ ] Every shot starts on its own first word (SpaceX v3, 0:56: "SCIENTISTS WARN" shot played over the next line). `voice_prep.py` was run with `--ref` single-line takes, or every line ends with . ! ? or …; no "cut ... not in a pause" or "cut in the wrong place" fail in `qa_voice.json`.
- [ ] Listened to every "word gap" cut and every warning in `qa_voice.json`, and checked the frame at each of those cuts against the word being said.
- [ ] Gap between lines in the mix is about 0.06 s. Listen across every shot cut: no dead air, no voice change.

## Captions / subtitles (changed Dec 2026, see docs/TECH_SHORTS_PLAYBOOK.md)
- [ ] NO Telugu script on screen, in captions or in template text. Big English / Tenglish keywords only (`captions.mode: "keywords"`).
- [ ] Keyword pages: 2-3 words, bold, 80-100 px, thick outline, key word in yellow, each page 0.8-1.6 s, timed to the spoken word (`anchor`).
- [ ] Captions clear of insets, stamps, stats and faces.

## Maps
- [ ] INDIA: always draw India from `assets/maps/india_official.json` (Survey of India boundary, full J&K incl. Ladakh/Aksai Chin/Gilgit-Baltistan). NEVER use world-atlas / Natural Earth India (it cuts Kashmir; AI/UBI v1 shipped this). Check the northern border at full size before sending.
- [ ] Every country named in the line is fully visible at the end of the shot, with readable, non-overlapping labels.
- [ ] Map shot gets enough time: fly-in + draw + 1 s hold.

## Process
- [ ] Use the installed skills for real (vox-explainer, motion-effects, animated-chart, remotion-maps); say which shot uses which. Template-only edits look basic.
- [ ] One render per round. Frame-check before sending; list any remaining flaw in the message.
- [ ] Cut-outs are sized by HEIGHT inside the free area; the head is always fully in frame. Check the first frame of the shot is not empty.

## Learned from Neuralink v5 (user: "animations primitive, no modern editing")
- [ ] Hook: the first 1 s must MOVE (start mid-action, fast punch-in or speed ramp) and show a big question/claim on screen. A static laptop shot with a drawn circle is not a hook.
- [ ] Something new every 2-3 s, not every 4 s (a steady explanation scene counts when it gains a part, `docs/STORY_RULES.md`): punch-in/out, reframe, speed ramp, new layer, SFX hit. Same frame for 5 s = scroll-away.
- [ ] Cut-out collages must have depth and movement: 2.5D parallax (subject, paper, doodles on separate layers drifting at different speeds), a slight 3D tilt, and an outline/glow draw-on. A cut-out sitting still in one corner with empty paper is primitive.
- [ ] Balance the frame: the subject fills the free area (no half-empty paper). Strips never overlap the subject's head.
- [ ] No flat placeholder graphics: thread fans, plain bars and grey inset boxes need depth (shadow, glow, light sweep, 3D), or replace them with real footage.
- [ ] Transitions are designed: whip-pan with motion blur, zoom-through, match cut, mask wipe on the subject. Never only a hard cut or fade between every scene.
- [ ] Text animates per word (kinetic pop/scale/slide with overshoot), key words colour-flash on the beat. Static labels that just appear are not enough.
- [ ] Use text-behind-subject at least once (subject mask over a big title) — the signature modern-Shorts look.
- [ ] Impact moments (twist, numbers, stamp) get camera shake + flash frame + bass hit + chromatic split, then settle. Numbers count up, bars race, not jump.
- [ ] Map: textured globe/terrain with glow borders, 3D tilt and labels that never overlap (offset leader lines). A plain flat-colour globe reads as basic.
- [ ] Ending loops back into the first frame (seamless loop) so replays count.
- [ ] Before saying "pro", compare 3 frames side by side with a top channel's Short in the same niche. If ours looks flatter, it is not done.

## Cut styles (supercut, text match cut, newspaper, `docs/CUT_STYLES.md`)
- [ ] Supercut: every clip is 0.12-0.5 s, 6+ different people/cards, and every clip shows the person saying THE word at its in-point (`startSec` read from a frame sheet + waveform, not guessed). No validator R14 warning left.
- [ ] Supercut: the word is readable on every clip (or heard clearly with `clipAudio`), the title card holds >= 0.7 s, and no clip repeats. No stock photos as filler: use the illustrated speaker cards.
- [ ] Supercut with real clips: speaker credit via `label`, fair-use rules (R12), clip audio levelled (no clip much louder than the next).
- [ ] Text match cut: word A on screen >= 0.5 s before it moves, the match lasts 0.2-0.8 s, word B holds >= 0.6 s. No validator R15 warning left.
- [ ] Text match cut: check every 2nd frame across the match. Shared letters land exactly on B's letters (morph), A lands on B's box (align), the block lands on B's shape (shape). Telugu words use `align` (never split conjuncts).
- [ ] The match lands on the narration: `matchAtSec` = the moment the voice says word B.
- [ ] Text match cut, pages mode: the highlighted phrase sits on exactly the same pixels on every page (frame-step across 3 swaps); 8+ different pages, none repeated back to back; screenshots have a measured `focus` box; real articles credited.
- [ ] Newspaper: the headline finishes typing and the marker + deck highlights finish before the focus pull; the clipping holds ~1 s after that; no deck line wraps onto an orphan word; the cut-out never covers text; headline is our own short summary (no copied paragraph, no real masthead logo); the person is a cut-out PNG (or the drawn fallback), never a boxed photo; no validator R16 warning left.

## Learned from the SpaceX space data centre Short (1.2K views, 55% swiped away in 3 s)
- [ ] Line 1 of the script is the payoff / shock, not the problem. `meta.hook.payoff` is set and frame 1 shows it.
- [ ] Frame 1 is bright (QA `hook`: luma >= 70/255) and complete: no fade-in, no empty box, no caption pop-in.
- [ ] No black, dark or fade frame anywhere in 0-3 s. QA checks every frame; one black frame at 2.9 s is a fail.
- [ ] Sound only on the 3-6 key beats (`"beat": true`); plain slide changes are silent. No whoosh on every cut.
- [ ] One alarm per video at most (the SpaceX Short had 3 and it irritated the viewer). Other danger beats get a slam or sub drop.
- [ ] Palette fits the topic: pleasant (swell, soft riser, click, chime) for wow facts and explainers, intense (slam, sub drop, tension riser) for danger and twists.
- [ ] Every animated shot passes the craft bar: one idea, <= 3 moving groups, big elements, expo-out easing with staggers, one palette, one font. Busy city grids and rows of tiny icons are out.

## Learned from the AI singularity Short's search traffic (title / description, 12 Dec 2026)
- [ ] `title_and_description.txt` has exactly ONE title and ONE description (no options, no numbered list). Show both in the delivery message.
- [ ] `meta.publish.keywords` is set (English, primary first). No R20 error.
- [ ] Title contains the English keyword and a Telugu / Tenglish hook, no `| Telugu Tech` ending, not the same formula as the last 10 titles, under ~70 characters.
- [ ] `docs/ORIGINALITY_RULES.md`: his own voice (Telugu), a structure unlike the last three videos, a line with his own view in his words, proof files kept.
- [ ] Description line 1 = English keywords and names; last line = 5-7 hashtags with `#TeluguTech #Tech #Shorts`; `Send this to a friend in tech` once; closing question above the hashtags; quotes dated and sourced.
- [ ] `python scripts/check_publish_text.py <file> --storyboard <storyboard.json>` passes (including `[P6 monetization]`).
- [ ] `python scripts/monetization_check.py <storyboard_or_delivery.json> --checklist` passes with 0 errors (`docs/MONETIZATION_GATE.md`).
- [ ] **MANDATORY YouTube Studio Settings Checklist shown in your reply** (whenever delivering a video or when asked for YT publish info): explicitly tell the user every YT Studio setting to set for THIS video — Unlisted first until Green `$` check passes, `Made for Kids = No`, `Altered content = YES` (if realistic AI assets like Flow/Veo/Kling/Runway/Nano Banana were used) or `No`, `Monetization = ON` + `Self-Certification = None of the above`, `Category = Science & Technology`, `Video language = Telugu` & `Title/description language = Telugu`, `Tags` pasted in Show More, `Allow video and audio remixing`, and **Pin** the closing Telugu question in comments.
