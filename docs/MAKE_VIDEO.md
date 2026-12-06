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
- **Pop-out:** on the 1-2 strongest moments the subject pops out of its photo with a glow (`pro_popout`).
  Needs a one-time `pip install "rembg[cpu]" onnxruntime` (plus a 176 MB model on first use). CPU only, a few seconds
  per picture. Without it those scenes become a clean punch-in on the photo.
- **Brain hooks (picked from your script):** mystery "?" open loop paid off later (`pro_mystery` + `sameAs`),
  countdown `#3 #2 #1` (`pro_rank`), before/after slider (`pro_slider`), live climbing counter (`pro_ticker`),
  typed message reveal (`pro_typed`), montage that speeds up into the climax (`pro_montage` + `accelerate`),
  fake-out flips (reveal mood: silence + hit) and a callback ending that repeats the opening picture.
- **Maps (`pro_map`):** paper-look globe that flies into the place, borders drawing in, glowing routes with arrows,
  range circles and pins. **Real outlines:** name a country, Indian state, district, city or area in `outlines` and its
  actual shape draws itself in, glows, and everything else dims. The camera frames each outline by itself, so going
  India -> Telangana -> Hyderabad is one line of JSON:
  `"outlines": [{"name": "Telangana", "kind": "state", "label": "తెలంగాణ", "atSec": 0.8}, {"name": "Hyderabad", "kind": "district", "state": "Telangana", "atSec": 2.4}]`
  Where shapes come from (credits are added to `credits.txt` automatically):
  * India, its 36 states/UTs and districts: bundled DataMeet India files, based on Survey of India (CC BY 4.0).
    India is always drawn with its official boundary, including all of J&K and Ladakh. Pakistan and China use
    Natural Earth shapes with India's territory cut out. Districts are 2011 Census boundaries (old 10 Telangana
    districts); for a new district use `"kind": "area"` so it comes from OpenStreetMap.
  * Other countries: Natural Earth (public domain), bundled.
  * Cities, areas, anything else: OpenStreetMap (ODbL), looked up once on your laptop by
    `scripts/resolve_outlines.py` and cached in `assets/maps/osm/`. Places OSM puts in Pakistan or China but that are
    inside India's official boundary are skipped.
  Rebuild the bundled India files with `scripts/build_india_maps.py` (not needed normally).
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
- Optional, in `.env` (each source is skipped silently when its key is missing; see `.env.example`):
  `PIXABAY_API_KEY`, `PEXELS_API_KEY` (Pexels stopped giving out new keys), `UNSPLASH_ACCESS_KEY`, `FLICKR_API_KEY`.

## Media sources

Photos are searched in this order, and every picture goes through the same checks (metadata, burned-in text,
Gemini "does it show what the line says"):

1. Wikimedia Commons / Wikipedia and Openverse (no key).
2. Pexels and Pixabay (with keys).
3. Unsplash (`UNSPLASH_ACCESS_KEY`; credited "Photo by NAME on Unsplash"; each used photo is reported to Unsplash as their API rules ask).
4. Flickr (`FLICKR_API_KEY`; only CC BY, CC BY-SA, CC0 and Public Domain Mark photos).
5. Web image search (DuckDuckGo, no key), **only** for a named film, person or event (news items, or photos whose
   search names someone). Pinterest and stock-photo sites are skipped, the short side must be at least 720 px, and it
   is credited under fair use as "page title / site (page link)". If the Gemini check can't run, a web picture is used
   only when its page title or address contains the subject's name. Plan entries can force it with `"web": true` / `false`.

Google's Custom Search API is closed to new users, so Google Images is not used.

Media with a non-commercial (NC) or no-derivatives (ND) licence is never used (the channel is monetised).
If a scene still has no picture after all backups, it reuses the nearest good picture from another scene of the
same video (logged as `[credits] sNN: no clean media, reusing ...`), so the video never shows an empty dark frame.
- node, ffmpeg, Python with `requests`, `pillow`, `google-genai`, and `yt-dlp` for news clips (see `docs/LOCAL_RENDER.md`).

Fair use is a legal judgement, not a guarantee. News clips are kept short, muted, credited and under your own commentary to lower the risk.
