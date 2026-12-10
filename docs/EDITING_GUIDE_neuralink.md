# Neuralink Short — editing guide (draft; commit to docs/ after script approval)

Format 1080x1920, 30 fps, ~42 s, Charon voice (Gemini TTS, Shorts style prompt from TELUGU_VOICE_GUIDE.md, no atempo, no pitch shift).
Look: vox-explainer palette (paper #FBF7EE, navy #14213D, red #B8312A, yellow #F2C230), torn paper, halftone, motion on twos. No stock images. Every visual is an original illustration or motion graphic built in code.

## Hard rules (fixes for the Canada video)
1. 10 shots, one idea per shot. Each shot is on screen 4.0–4.5 s. No shot under 3.5 s. No cut inside a shot.
2. Inside a shot only ONE thing moves at a time (slow push-in 100%→106%, or one element entering). No flash cuts, no random B-roll inserts.
3. Captions: phrase pages of max 3 words, 2 lines max, 92–100 px bold Telugu font (Noto Sans Telugu Black / Ramabhadra), white with 8 px navy stroke, centred at y≈1180 (inside the 360–1420 safe zone). Each page stays at least 1.0 s; if a phrase is shorter, merge it with the next. Active word highlighted yellow; no pop/bounce per word.
4. On-screen headline (the big number/word for the shot) is separate from captions, sits at y 380–700, and is held for the whole shot.
5. Maps: every country drawn whole from Natural Earth GeoJSON with d3-geo fitExtent and 10% padding. Nothing cropped at any frame. Check frame 0 and last frame.
6. No visual is used twice except the planned loop (shot 10 ends on the shot 1 chessboard).
7. Sound: low bed at -23 dB with ducking, one soft hit per shot change, final mix -14 LUFS.

## Real footage (v2, Neuralink's own YouTube channel, credit "Video: Neuralink" on screen)
| Tag | Clip | URL |
|---|---|---|
| A | Neuralink Live Update, March 2024 (Noland plays chess with his mind) | https://www.youtube.com/watch?v=25DgJNGwC0g |
| B | Automating Neurosurgery with Robotics (R1 robot) | https://www.youtube.com/watch?v=5hYg3rUfLiQ |
| C | Implant Manufacturing (the chip and threads) | https://www.youtube.com/watch?v=jF0t9DdQr7U |
| D | Controlling A Computer Just By Thinking | https://www.youtube.com/watch?v=4jinl9ykvg8 |
| E | Neuralink Live Update, July 2024 | https://www.youtube.com/watch?v=FASMejN_5gs |
| F | Monkey MindPong (2021 animal demo) | https://www.youtube.com/watch?v=jk9d2Vl665Q |
| G | Neuralink 2026 | https://www.youtube.com/watch?v=taitcm4jwDc |
Exact in/out points are picked at build time from a contact sheet of each clip (scripts/fetch_media.py video_url + yt-dlp, run in GitHub Actions). Each clip segment is 3.5–4.5 s, used once, never sped up, no jump cuts inside it. If a chosen frame turns out to show someone other than Noland, it is not used for a Noland line.

## Shot list (v2: real footage first, motion graphics on top)
| # | Narration (short) | Visual | Skill |
|---|---|---|---|
| 1 | చేతులు కదలవ్… చెస్ ఆడుతున్నడు | REAL: clip A, Noland at the laptop, cursor moving the chess piece. Slow 100→106% push-in. Headline "ఆలోచనతోనే చెస్!" | vox-explainer label call-out (circle on the cursor) |
| 2 | నోలాండ్ ఆర్బా, 2016 ప్రమాదం | REAL: freeze frame of Noland from clip A on a torn-paper card, name card + "2016" chip; body outline, below shoulders greyed | vox-explainer before/after + label call-out |
| 3 | 2024 జనవరి, న్యూరాలింక్ చిప్ | REAL: clip C, the coin-size implant in hand / close-up. Date chip "జనవరి 2024" | vox-explainer kinetic statement over footage |
| 4 | రోబో, 64 దారాలు, 1,024 ఎలక్ట్రోడ్లు | REAL: clip B, R1 robot inserting threads. Counter 0→1,024 in a glass panel | animated-chart counter + motion-effects #14 glass focus |
| 5 | టెలిపతీ, ఆలోచనతో కంప్యూటర్ | REAL: clip D, a participant moving a cursor by thought. "TELEPATHY" masked type | motion-effects #09 masked type |
| 6 | ట్విస్ట్: 15% మాత్రమే | GRAPHIC (no real footage of this exists): cutaway brain, threads pull out; bar 85% జారినయ్ / 15% మిగిలినయ్ | animated-chart bar (exact 85/15) |
| 7 | అమెరికా, కెనడా, బ్రిటన్, 30+ | GRAPHIC: three country cards, full outlines fitted with padding; small inset of clip G montage frame; counter "30+" | remotion-maps (GeoJSON, fitExtent) + vox-explainer cards |
| 8 | ఎఫ్‌డీఏ ఓకే, బ్లైండ్‌సైట్ | REAL: clip G participant shot, then "FDA ✓ ALS ట్రయల్" stamp; illustrated eye opens, label "ప్రయోగ దశ" | vox-explainer kinetic statement |
| 9 | 1,500 జంతువులు (రాయిటర్స్) | REAL: clip F, the monkey playing MindPong, darkened (this monkey is not claimed dead; the label is about the testing overall); on-screen "1,500 జంతువులు చనిపోయినయ్: రాయిటర్స్, 2022" | vox-explainer label call-out |
| 10 | కాలేజీ… వరమా? ప్రమాదమా? | REAL: clip E or A, Noland smiling/talking; split "వరమా? / ప్రమాదమా?"; last frame matches shot 1 for the loop | vox-explainer kinetic statement |

Real footage: 8 of 10 shots. Graphics only where no footage exists (thread retraction, the country map).

## Pipeline
1. Voice: scripts/generate_voice_and_captions.py (Charon). Captions timed from the script, then paged by rule 3 using remotion-best-practices → remotion-captions (Basic Captions element).
2. Build shots in Remotion following remotion-best-practices (one Sequence per shot, durations from the voice timestamps, minimum 3.5 s).
3. QA: scripts/qa_video.py plus a contact sheet at the middle of every shot and at each caption page. Reject if any caption page < 1.0 s, any shot < 3.5 s, any map cropped.
4. Export with reel-export (H.264, yuv420p, bt709, tv range, faststart) and ffprobe check.
5. No YouTube upload.

## Build v1 (as committed in storyboard.json)
Verified clip IDs and in-points, picked from frame sheets of each video (the URL list above was corrected):
| Shot | Clip | YouTube ID | Start |
|---|---|---|---|
| 1 | Noland's hands still, chess moving on the laptop (March 2024 Live Update) | ZzNHxC96rDE | 115 s |
| 2 | Noland talking to camera | ZzNHxC96rDE | 38 s |
| 3 | The implant close-up (Implant Manufacturing) | 4jinl9ykvg8 | 55 s |
| 4 | R1 robot in the operating room (Automating Neurosurgery) | KO53gwuqZUQ | 186 s |
| 5 | Chess screen close-up | ZzNHxC96rDE | 139 s |
| 6 | Graphic: 15% stat + bar | - | - |
| 7 | Globe fixed at lon -70, lat 45, zoom 1.0 to 1.08: US, Canada, UK all fully visible, outlines light up in turn | - | - |
| 8 | Participant using a computer (Controlling A Computer) | C8Y25O8ZCXk | 19 s |
| 9 | Monkey MindPong (the label is about testing overall, not this monkey) | rsCul1sp4hQ | 114 s |
| 10 | Noland smiling + comment question | ZzNHxC96rDE | 158 s |
Clips are 5 s, muted, played at 0.8x so each 4.5-6 s shot never freezes. Captions: burned, 3 words a page, 96 px, every page at least 1.0 s (scripts/script_captions.py minPageSec/fontPx). voiceSpeed 1.0 (no speed-up). meta.pacing "calm".

## v5 changes (after the v1-v4 review)
- Noland shots (2 and 10) are Vox cut-outs (B&W, white sticker edge) on newsprint paper with dashed arrow and doodles. No circles on faces.
- Shot 3 split in two: Neuralink HQ footage ("8 ఏళ్ల తర్వాత"), then the implant with threads, so no still holds > 4 s.
- Robot shot re-cut to open on the robot (source 2.4-5.0 s at 0.5x), implant inset kept.
- TELEPATHY box only appears as it opens; no iris from black; credit once.
- Map animation finishes by 2.7 s and holds, so all 3 countries and both routes are clear.
- Never-repeat checklist: .claude/skills/shorts-qa-checklist/SKILL.md
