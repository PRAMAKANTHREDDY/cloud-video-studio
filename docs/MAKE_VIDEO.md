# Make a video from a script (one command)

1. Write your Telugu script in a text file, e.g. `scripts_in/ai_scam.txt` (save as UTF-8).
   Write it exactly as it should be spoken. The voice says your words; nothing is rewritten.
2. In the project folder run:

```
python scripts/make_video.py scripts_in/ai_scam.txt
```

3. Wait (about 30-40 minutes for a 60-second Short; the laptop stays usable, everything runs at low priority).
4. Your video is in `videos/ai_scam/ai_scam.mp4`. Paste `videos/ai_scam/credits.txt` into the YouTube description.

## What happens

| Step | What the studio does |
| :--- | :--- |
| Plan | Gemini reads the script and plans the edit: scene cuts on your exact words, a style per scene (cards, window, versus, full-screen, stat card, phone, payment, share), short Telangana-Telugu stickers, and what each scene should show. |
| Media | Real pictures and footage: Wikimedia / Openverse photos, Pexels / Pixabay / Wikimedia / Archive footage, and short news clips from YouTube for real events (max 4 s, muted, credited, under your narration). Every item has backups. |
| Safety | Every download is checked: no subtitles / tickers / title text baked in, right country and subject (Gemini looks at each picture), nothing cropped. Bad media is skipped, never cropped to hide it. |
| Voice | Gemini TTS, voice Charon, Telangana urban style. Captions are timed from your script. |
| Render | Remotion scenes, music and sound effects, QA report, `credits.txt`. |

## Made to get views (without lying)

- **Hook first:** scene 1 is the most striking real visual with your boldest fact as the sticker. No intro.
- **Fast cuts:** a new picture at least every ~3 seconds; moving footage and news preferred over stills.
- **Tease and reveal:** early stickers raise the question, the reveal scene gets the "reveal" music and effects.
- **Loop ending:** the last scene shows the hook's picture again, so a replay flows straight on.
- **No subtitles:** many viewers can't read Telugu, so the picture gets the whole screen.
- **`videos/<name>/publish.md`:** a fact check of every claim with sources (Google Search), 3 titles, cover text,
  description with sources + credits + hashtags, a pinned-comment question, and a hook score with a stronger first line
  if yours scores below 8. Read the fact check before you upload. ⚠️ means a claim needs a fix.
- **`--improve`:** writes a stronger draft of your script (same facts, better hook, tease, loop and comment question)
  to `videos/<name>/script_suggested.txt`. It is never used automatically; copy what you like into your own .txt.
- **`--series "Part 3"`:** small series tag on the first scene.

## Options

- `--plan-only` makes the plan and storyboard (`videos/<name>/storyboard.json`) and stops, so you can check it.
  Then run `python scripts/make_video.py scripts_in/ai_scam.txt --plan videos/ai_scam/plan.json` to render that plan.
- `--name my_video` sets the folder name.
- `--voice-style "calm, storytelling"` changes the tone of the voice.
- Edit `videos/<name>/plan.json` (stickers, searches, styles) and re-run with `--plan` to change the edit without a new plan.
  Downloaded media and the voice are reused, so a re-run only redoes what changed.

## Needs

- `GEMINI_API_KEY` in `.env` (planning, picture checks and the voice).
- Optional: `PEXELS_API_KEY` / `PIXABAY_API_KEY` in `.env` for more free stock footage.
- node, ffmpeg, Python with `requests`, `pillow`, `google-genai`, and `yt-dlp` for news clips (see `docs/LOCAL_RENDER.md`).

Fair use is a legal judgement, not a guarantee. News clips are kept short, muted, credited and under your own commentary to lower the risk.
