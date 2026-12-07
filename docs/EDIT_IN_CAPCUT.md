# Finish a video by hand in CapCut or DaVinci Resolve (~15 minutes)

The studio prepares everything; you do the final cut by eye.

## 1. Make the kit

```powershell
python scripts/render_local.py --storyboard storyboard.json --out-dir out/ai_cinema_v2
python scripts/export_kit.py --work out/ai_cinema_v2 --out exports/ai_cinema
```

The kit folder holds:

| File | What it is |
|---|---|
| `voice.wav` | the voiceover (put it on the timeline first, at 00:00) |
| `music_bed.wav`, `sfx_track.wav`, `sfx/` | music and sound effects as separate tracks |
| `captions.srt` | Telugu captions, 2-4 words a line, timed to the words |
| `media/NN_...` | every clip and picture, numbered in timeline order; clips are already cut to length |
| `media/original/` | the uncut downloads, if you want a different part of a clip |
| `rendered/NN_...mp4` | the studio's own version of each scene (maps, number cards, photo cards) |
| `shot_list.md` / `shot_list.csv` | for every shot: start-end time, the spoken words, the file, the move, the text pop, the transition, the credit |
| `rough_cut.mp4` | the studio's full render, to compare with |
| `credits.txt`, `description.txt` | paste into the YouTube description |
| `VERIFY.txt` | the checks the kit passed |

There is no timeline (XML) file: open `shot_list.md` next to the editor and place the shots by its times.

## 2. CapCut (desktop or mobile)

1. New project, ratio **9:16**. Import the whole kit folder (Media > Import).
2. Drag `voice.wav` to the audio track at 00:00. Lock it.
3. Drag the `media/` files to the video track **in number order** (01, 02, 03 ...). Each clip already has the
   right length; for a picture (.jpg) set its length to the shot's `length` from the shot list.
   Where the shot list's `file` is in `rendered/`, use that clip (it is the map / number card).
4. Every picture: Animation > In > none, then Basic > Keyframes: scale 100% at the start, 108% at the end
   (the shot list says push-in or pan). No shake effects.
5. Text pops (`text_pop` column): Text > add the words, bold, white with a black stroke, the last word yellow,
   animation "Pop" or "Scale in", put it at the shot's start time, lower third.
6. Captions (optional): Text > Import captions > `captions.srt`.
7. Music: drag `music_bed.wav` under the voice, volume about -18 dB (or use CapCut's Auto-ducking on the voice).
   Add `sfx_track.wav` at 00:00, or single effects from `sfx/` at the cuts you like.
8. Transitions: cut everywhere; use the shot list's `transition_in` only where it says zoom / whip / fadeblack.
9. Export: 1080 x 1920, 30 fps, high bitrate.

## 3. DaVinci Resolve

1. New project. File > Project Settings: timeline **1080 x 1920**, 30 fps (also tick "Use vertical resolution").
2. Media page: drag the kit folder into the Media Pool.
3. Edit page: put `voice.wav` on audio track 1 at 00:00:00:00.
4. Put the `media/` files on video track 1 in number order. For a picture, right-click > Change Clip Duration to the
   shot's `length`. Where the shot list's `file` is in `rendered/`, use that clip.
5. Smooth push on a picture: Inspector > Dynamic Zoom on (Ease: Ease In and Out), or keyframe Zoom 1.00 to 1.08.
6. Text pops: Effects > Titles > Text+, bold font with Telugu (Noto Sans Telugu), at the `text_pop` times.
7. Captions: File > Import > Subtitle > `captions.srt`, drag it to the timeline at 00:00.
8. Music `music_bed.wav` on audio track 2 at about -18 dB (Fairlight: sidechain the voice to duck it), `sfx_track.wav` on track 3.
9. Deliver page: H.264, 1080 x 1920, 30 fps. Render.

## 4. Before you upload

- Watch once on your phone. Every shot should match the words in the shot list's `spoken` column.
- Paste `description.txt` (it already holds the credits; the fair-use items are listed first).
