# Cloud Video Studio

A **zero-laptop-load**, clip-level parallel video rendering pipeline built for GitHub Actions. Edit `storyboard.json` locally on an 8 GB non-GPU laptop, push to GitHub, and let up to 20 concurrent cloud runners render every scene in parallel, cache unchanged clips automatically, stitch transitions + auto-ducked audio + animated captions, and deliver `final_video.mp4`, a 5-second QA `contact_sheet.jpg`, and thumbnails.

> **Channel rules for new Shorts:** `docs/TECH_SHORTS_PLAYBOOK.md` (tech focus, payoff-first bright hook, English/Tenglish keyword captions, sound on key beats only, one alarm max, premium motion craft bar).

## Engines Included

| Engine | Best For | Cloud Execution |
| :--- | :--- | :--- |
| **`remotion`** | Kinetic hooks, Vox-style newspaper highlights, animated charts/counters, quote cards, split comparisons, 2.5D showcases | Parallel 1-runner-per-clip (Node + cached Chromium) |
| **`manim`** | Mathematical animations, bar charts, network flows, timelines, equations | Parallel 1-runner-per-clip inside `manimcommunity/manim:stable` (~15s startup) |
| **`map`** | Free Johnny Harris / Vox 3D map flyovers, animated routes & pins (MapLibre GL + Playwright, zero API key) | Parallel 1-runner-per-clip |
| **`ffmpeg`** | Raw video trims/loops, 4× supersampled smooth Ken Burns photo pans, gradient title cards | Batched in 1 parallel runner (saves runner boot overhead) |

## Built-In 2026 Production Features

- **Per-Clip SHA256 Caching (`actions/cache@v4`)**: Re-editing 1 scene out of 15 only re-renders that 1 clip; the other 14 restore in seconds.
- **Dual Format Support (`16:9` & `9:16`)**: Trigger `landscape` (1920×1080), `vertical` (1080×1920 Shorts/Reels), or `both` from GitHub Actions `workflow_dispatch`.
- **Optional CI Voiceover + Word-Level Captions**: Auto-generate voiceover with **Edge-TTS** (English, Telugu, Hindi, 100+ voices) and extract word-level timestamps with **faster-whisper** to render kinetic karaoke `.ass` subtitles.
- **Smooth `xfade` Transitions + Key-Beat SFX**: Supports `fade`, `fadeblack`, `wipeleft`, `slideleft`, `smoothleft`, `zoomin`, `dissolve`, or `cut` (no fade/black in a Short's first 3 s). Sounds play only on scenes marked `"beat": true`, from a pleasant or intense palette, with at most one alarm per video.
- **Broadcast Audio Mastering**: Automatic music **sidechain auto-ducking** under voiceover + YouTube `-14 LUFS` `loudnorm`.
- **5-Second Visual QA Contact Sheet**: Inspect every scene frame + audio waveform in `contact_sheet.jpg` before downloading the full MP4.
- **Pre-Baked Docker Image (`docker/Dockerfile.render`)**: Optional GHCR workflow cuts Remotion/Map runner setup down to ~15 seconds.

## Quickstart (On Your 8 GB Laptop)

1. Edit `storyboard.json` (or drop voiceover/images/music into `assets/`).
2. Run lightweight local validation (takes ~2 seconds, uses almost zero RAM):
   ```bash
   node scripts/validate_storyboard.mjs
   ```
   *(If you edited Remotion TypeScript files, install types once with `cd engines/remotion && npm install` and run `npx tsc --noEmit` — never run `remotion render` locally.)*
3. Push to GitHub (or trigger **Actions → Parallel Clip Render & Stitch → Run workflow**):
   - Choose `aspect`: `landscape` (16:9), `vertical` (9:16), or `both`.
   - Toggle `generate_captions` (`true`/`false`) and `render_thumbnails` (`true`/`false`).
4. Download `contact_sheet.jpg`, `final-video-*`, and `thumbnails` from the workflow run artifacts!
