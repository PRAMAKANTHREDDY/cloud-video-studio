# AI jobs + UBI Short (final)

- 60 s, 1080x1920, 30 fps. Charon voice (Gemini TTS, one take per line via `.github/workflows/voice-segments.yml`).
- Visuals: `tools/ai_ubi_build/build.mjs` (HTML + window.seek), rendered frame by frame with `tools/ai_ubi_build/render.mjs`.
- Timing: `tools/ai_ubi_build/assemble.py` cuts every shot 0.06 s before its voice line and times subtitles to the voice; it also mixes voice + original code-made SFX/music (`tools/ai_ubi_build/sfx.py`) to -14 LUFS.
- Photos: see `media_lists/ai_ubi_candidates.json` (Pexels licence / Wikimedia Commons, credits there).
- Never uploaded to YouTube.
