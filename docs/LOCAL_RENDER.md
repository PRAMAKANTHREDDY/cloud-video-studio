# Render on your laptop (free, low load)

One command runs the whole pipeline on this computer, at low priority with one render thread:

```
python scripts/render_local.py
```

The final video is `out/final_video_vertical.mp4`. Paste `out/credits.txt` into the YouTube description.

## One-time setup (Windows)
1. Install Node.js 20+, Python 3.10+ and FFmpeg (for example `winget install OpenJS.NodeJS.LTS Python.Python.3.12 Gyan.FFmpeg`).
2. `pip install requests pillow yt-dlp google-genai edge-tts`
3. Optional, for cut-out stickers: `pip install "rembg[cpu]" onnxruntime`
4. Create a `.env` file in this folder (it is git-ignored) with `GEMINI_API_KEY=...` for the Charon voice.
   Without it the free Edge-TTS Telugu voice is used. `PEXELS_API_KEY` / `PIXABAY_API_KEY` are optional.

## Re-runs are cheap
Downloads, the voiceover and every unchanged scene are reused. Edit one scene and re-run: only that scene renders again.

- `--threads 2`: faster, more load
- `--only fuxi,cta`: force these scenes to re-render
- `--fresh-voice`: re-make the voiceover after changing the script
- `--fresh-media`: re-download footage

## Footage rules (fair use)
News / YouTube clips are 3.5 s, muted, under your own commentary, credited on screen and in `credits.txt`,
and together stay under 30% of the video. Everything else comes from free-licence sites (Wikimedia, Openverse,
Pexels, Pixabay). If a site blocks a download, the scene's `fallback` picture is used.

## Media safety rules (automatic)

Every downloaded picture and clip goes through `scripts/media_guard.py` before it can be used:

- **No baked-in text.** Footage with subtitles, news tickers, lower-third banners or big title text is
  rejected (small corner logos are fine). `pickBest` only picks windows with no such text; if the
  whole source has it, the item's `fallback` is used. Fallbacks are checked the same way and can be
  a list: the first clean one wins.
- **Right country.** A photo whose own title/description/categories mention another country or a
  joint exercise (e.g. "U.S., Indian Army ... Yudh Abhyas" for an Indian Army query) is skipped.
  Add `"avoid": ["word", ...]` to an item to skip more.
- **Picture check (optional).** With `GEMINI_API_KEY` set, each picture is also shown to Gemini with
  the item's `expect` text ("Indian Army soldiers in Indian uniforms"); wrong subject or baked-in
  text means it is skipped. Set `CVS_VISION_CHECK=0` to turn this off, `CVS_VISION_MODEL` to change model.
- **Old cache is re-checked**, so files fetched before these rules are rejected and fetched again
  (the old file is kept beside it as `*.rejected`).
- **Nothing is cropped.** Every style shows the whole picture/clip on a blurred copy of itself;
  zoom/focus props no longer cut anything off. Only `fit: "crop"` (never used by default) crops.
- `allowText: true` on a media item switches the text check off for that item (e.g. a quoted headline).
- If ffmpeg is installed but not on PATH (winget/choco/scoop/C:\ffmpeg), `render_local.py` finds it.

## Subtitles are off by default

Many viewers can't read Telugu, so no subtitles are burned in. The script's word timings are still
made (scene cuts are synced to them) and pictures use the freed space. To turn subtitles back on for
one video set `"captions": { "burn": true, ... }` in its storyboard meta.

## Pictures match the narration

Every media item can carry `"expect"` (what it must show). Downloads, cached files and backups
(`fallback`) are all checked against it; a backup that shows something else (e.g. a jet for a
robot wolf) is skipped. When nothing matching is left, a neutral dark background is used instead of
a wrong picture.
