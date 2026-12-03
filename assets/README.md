# Assets Folder

Place episode media here (keep paths relative to the repo root in `storyboard.json`):

- `assets/voiceover.mp3` — Main narration track (optional: if omitted and `meta.tts.enabled` is `true`, CI generates it automatically via Edge-TTS).
- `assets/bg_music.mp3` — Background music track (automatically sidechain-ducked under voiceover by `stitch_final.py`).
- `assets/sfx/` — Short sound effects (`whoosh.wav`, `pop.wav`, `riser.wav`, `cash.wav`, etc.).
- `assets/images/` — High-res PNG/JPG stills for `photo_pan` or `parallax_showcase` scenes.
- `assets/clips/` — Raw B-roll MP4 clips for `raw_clip` scenes.

> **Tip for large media (>50 MB):** Instead of committing huge videos to Git, upload them to Cloudflare R2 (10 GB free, \$0 egress) or GitHub Releases and download them in a small pre-step inside `parallel-render.yml`.
