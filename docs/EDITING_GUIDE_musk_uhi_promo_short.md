# Editing guide: "Musk's free money" promo Short (cut from the musk_uhi film)

Goal: a 50-60 s vertical Short that sells the 14-minute Telugu documentary. Same Charon voice, because every
clip is a narration line cut from the rendered film. Approved plan: Ramakanth, 21 Dec ("go").

## Build
```
python3 videos/musk_uhi/short/build_short.py videos/musk_uhi/short/plan.json out.mp4   # clips + captions + concat -> short/work/cut.mp4
python3 tools/bgm_bed.py short/work/cut.mp4 short/out/short.mp4 "0:doc_technology" -24  # BGM ~20 dB under the voice, ducked
```
`plan.json` names the chapter render each clip comes from and the narration line (index into that chapter's
`audio/timing.json`). Cut points snap to the silences in the rendered audio and never run into the next line.

## Layout (1080x1920, every frame)
- Background: bright paper (#F3EEE4 + fine grain) so the first frame is bright (luma ~220), no black or fade frames.
- Top: red pill "ELON MUSK'S FREE MONEY" (y 196-286, inside the Shorts safe area).
- Big English caption (Bebas Neue, up to 150 px) above the shot: yellow marker bar with black type, or red / black type.
- The film shot, full 16:9 (1040x585 + white border) at y 740. No crop: a 4:3 crop cut numbers off (MISTAKES_LOG 40).
- Under the shot: dark pill "TELUGU DOCUMENTARY · FULL VIDEO ON THE CHANNEL".
- Hard cuts only. No Telugu script on screen.

## Shots
| # | Film line | Caption | Why |
|---|---|---|---|
| 1 | intro 0: 2036 money worthless | MONEY WON'T MATTER BY 2036? (yellow) | payoff first line + first frame |
| 2 | intro 1: work optional, epic income | "EPIC INCOME" FOR ALL | the promise |
| 3 | intro 5: man building job robots promises free money | SAME MAN (red) | the irony |
| 4 | ch2 2: half of entry-level jobs (Amodei) | 50% OF ENTRY JOBS (yellow) | stakes |
| 5 | ch2 5: 4-5 lakh IT jobs at risk | 4-5 LAKH IT JOBS (red) | India angle |
| 6 | ch5 2: salary pipe cut, money to owner | WHO OWNS THE ROBOTS? (yellow) | the core question |
| 7 | ch5 15: jobs ours, profits theirs | WHO PAYS US? (red) | twist |
| 8 | intro 7: five-link chain | WHICH LINK BREAKS? + FULL VIDEO ON THE CHANNEL | loop / CTA |

## Sound
Film audio (voice + the film's own key-beat sfx) under a single calm tech-documentary track (Pixabay
"Documentary - Technology"), ducked, ~20 dB under the voice. No whoosh per cut, no alarm. Master ~-14.5 LUFS.

## QA before showing
Contact sheet of the whole Short, first-frame luma >= 95, blackdetect = 0, clip heads/tails silent (no clipped words).
