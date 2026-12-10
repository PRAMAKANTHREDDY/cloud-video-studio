---
name: shorts-qa-checklist
description: Mistakes that already reached the user on past Shorts (Canada MAID, Neuralink v1-v4) and the check that stops each one. Use before every push of a storyboard and before sending any preview.
---

# Shorts QA: mistakes never to repeat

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

## Captions / subtitles
- [ ] Subtitles small (about 60 px) at the bottom (marginBottomPx ~400), 3-4 words, each page at least 1.2 s. Never big and centred.
- [ ] Subtitles clear of insets and stamps.

## Maps
- [ ] Every country named in the line is fully visible at the end of the shot, with readable, non-overlapping labels.
- [ ] Map shot gets enough time: fly-in + draw + 1 s hold.

## Process
- [ ] Use the installed skills for real (vox-explainer, motion-effects, animated-chart, remotion-maps); say which shot uses which. Template-only edits look basic.
- [ ] One render per round. Frame-check before sending; list any remaining flaw in the message.
- [ ] Cut-outs are sized by HEIGHT inside the free area; the head is always fully in frame. Check the first frame of the shot is not empty.
