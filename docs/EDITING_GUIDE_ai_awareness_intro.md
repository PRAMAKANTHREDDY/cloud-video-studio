# Editing guide: AI awareness intro (v3, paper desk)

This replaces the wheel-morph version, which was rejected. Style: Johnny Harris / Vox paper desk. Cream paper texture, taped photo prints, red marker, typewriter labels, film grain, vignette, slow 4% camera push per scene, light parallax (`data-px`).

## Rules this build follows
- Every cut-out is made with BiRefNet-general (`cut_bi.py`, one image per process to avoid running out of memory), then checked on a magenta background. People show the full upper body with nothing missing.
- Sticker outline: a stack of 4 white `drop-shadow` filters plus a soft shadow. Big text sits behind the subject.
- First frame is bright (min luma over first 3 s is 160). No black or fade frames. No Telugu script on screen.
- Sound hits only on 3 beats: drum on "chakram", boom on the AI slam, drum on the final "?". No alarm in the intro.
- Every scene starts with content on screen (no empty paper frames).

## Timeline (45.6 s, 30 fps)
| Scene | Time (s) | Content |
|---|---|---|
| 1 | 0.00-5.64 | Fire then THE WHEEL |
| 2 | 5.64-9.37 | 1853 first train on India map |
| 3 | 9.37-16.10 | Timeline to AI slam |
| 4 | 16.10-21.48 | FASTER than expected |
| 5 | 21.48-26.80 | NOT SURE (Hinton, Altman, Musk) |
| 6 | 26.80-34.06 | 5-10 YEARS |
| 7 | 34.06-37.00 | ALREADY happening |
| 8 | 37.00-39.37 | YOU CAN'T SEE IT |
| 9 | 39.37-45.62 | ARE WE READY? |

## Shot notes
1. **Fire then THE WHEEL**: taped campfire print, a red spoked wooden wheel cut-out spinning in front of THE WHEEL, red marker arc draws on, "#2 WHEEL" pops on the drum hit.
2. **1853**: official India map (assets/maps/india_official.json, Survey of India boundary), red circle on Bombay, typed label "16 APRIL 1853 - BOMBAY to THANE - 34 KM". Bullock cart marked "before...", loco cut-out slides in under a huge 1853.
3. **Timeline**: fire, cart, loco, Model T on a ruler. A red marker "?" waits on the right. On "ఏఐ" a huge red AI slams in and the TOCABI robot rises in front, and the old items go sepia.
4. **FASTER than expected**: data-centre print, a red exponential curve draws on, NVIDIA chip sticker. Note: "compute used to train top AI models ~4-5x more every year (Epoch AI, 2024)".
5. **NOT SURE**: Hinton, Altman, Musk cut-outs rise in front of the text. Sourced 2023 quote strips.
6. **5-10 YEARS**: man on phone cut-out, years 2026-2036 tick red one by one.
7. **ALREADY**: Kolkata street print with Ken Burns; HAPPENING rubber stamp slams.
8. **YOU CAN'T SEE IT**: full-bleed eye macro zoom; music drops out (silence beat).
9. **ARE WE READY?**: Paul Strand, Wall Street 1915 (people going to work), red marker "?" on the final drum. Series tag "AI vs US #1".

## Build
- Code: `tools/ai_awareness_intro_v3/` (`anim.html` + `v3.js` with `window.seek(t)`, `timing.py`, `music.py`, `mix.py`, `render.mjs`).
- Render: capture at a 1920x1300 viewport and clip to 1080 (avoids the Chrome bottom white-bar bug). 4 parallel workers take about 2.5 min.
- Encode: libx264 crf 18, yuv420p, AAC 192k, loudnorm -14 LUFS.
- Credits: see `intro_v3_credits.txt` in project files.

## v5 (current)
- Voice: one Gemini TTS take for the whole intro (calm, steady style, temperature 0.4), split on pauses. Per-line calls made the pitch jump.
- Music: "Hiding Your Reality", Kevin MacLeod (CC BY 4.0), from 57.6 s, so its lift lands on the AI slam. Ducked under the voice, near silent on "you can't see it", fading at the end. Mixed by `final_mix.py`. The old synth score is retired.
- Speed: the whole video runs at 1.15x (`setpts=PTS/1.15`, `atempo=1.15`). Final length 42.2 s.
- Map: official India boundary (see the AGENTS.md hard rule).
