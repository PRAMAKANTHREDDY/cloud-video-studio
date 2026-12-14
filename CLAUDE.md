# Claude & Agent Rules — Uncovered Telugu (`cloud-video-studio`)

Read and follow **`AGENTS.md`** in full for architecture, Telangana Telugu voice rules (`1.15x` single-take `Charon` TTS, phonetic Telugu script, big English/Tenglish on-screen keywords, no Telugu script on screen), smart beat-to-style selection (`scripts/style_map.py` / `docs/STYLE_MAP.md`), and low-token production rules.

---

## MANDATORY RULE: Always Remind Ramakanth of All YouTube Studio Settings

Whenever you **deliver a finished video** OR whenever the user asks for **YouTube Title / Description / Tags / Upload instructions / Publishing help**, you **MUST ALWAYS** include:

1. **The ONE validated Title, ONE Description, and comma-separated `TAGS`** (validated by `python scripts/check_publish_text.py ...`).
2. **The Monetization & Final Gate status** (`python scripts/monetization_check.py ... --checklist` and `python scripts/final_gate.py videos/<name>/delivery.json`).
3. **The Video-Specific YouTube Studio Settings Checklist** (generated automatically in `videos/<name>/yt_studio_checklist.md`, or run `python scripts/monetization_check.py <storyboard_or_delivery.json> --checklist`). **Never skip this block — always tailor item #3 (`Altered content`) and item #4 (`Self-Certification`) to the exact video:**

   - **Visibility (First 10 min):** Upload as **Unlisted** or **Scheduled** first -> wait until YouTube **Checks** confirm **Copyright: No issues** & **Ad suitability: Green `$`** before making it **Public**.
   - **Audience (`Made for Kids`):** **No, it's not made for kids** *(never 'Yes' — 'Yes' disables comments, bell notifications & ~80% of ad RPM)*; Age restriction = **No**.
   - **Altered / Synthetic Content (`Show more -> Altered content`):**
     - Tell the user **`YES — Tick 'Yes' (REQUIRED)`** whenever the video uses realistic AI video/images of real-looking people, places, or events (Google Flow, Veo, Kling, Runway, Nano Banana, Midjourney, Sora) or cloned voices — skipping this risks YouTube demonetization / YPP suspension.
     - Tell the user **`No`** when the video uses only real footage/photos, `rembg` cutouts, maps, and motion graphics.
   - **Monetization & Ad-Suitability Self-Certification:** Turn **Monetization = ON** -> tick **`None of the above`** (unless `monetization_check.py` flagged an opening-15s sensitive news/conflict warning, in which case specify the exact light news/educational rating). For long-form (`>= 8 min`), turn **ON** Mid-roll ads.
   - **Paid Promotion (`Show more -> Paid promotion`):** Leave **UNCHECKED** (unless sponsored).
   - **Category (`Show more -> Category`):** **`Science & Technology`** *(keeps recommendations locked onto tech viewers)*.
   - **Language (`Show more -> Language and captions certification`):** **Video language = `Telugu`**; **Title & description language = `Telugu`** *(critical so YouTube sends the 1K–1.5K seed batch to Telugu-speaking viewers)*.
   - **Tags (`Show more -> Tags`):** Paste the exact comma-separated `TAGS` line from `title_and_description.txt` (English tech keywords first + `"Telugu tech"`, `<= 500` chars).
   - **Shorts Remixing & License:** `Standard YouTube License`; Remixing = **`Allow video and audio remixing`** (and link **Related Video** if paired with a long-form video).
   - **Comments & Pinned Comment:** Comments = **`On`** (`Hold potentially inappropriate` moderation) -> immediately post & **PIN** the closing Telugu comment question from `title_and_description.txt`.

---

## Mandatory Pre-Delivery Gates (Zero Exceptions)

- `python scripts/monetization_check.py <script_or_storyboard_or_delivery> --checklist` -> **0 errors** (`docs/MONETIZATION_GATE.md`).
- `node scripts/validate_storyboard.mjs <storyboard.json>` -> **0 errors** (`R1–R21`).
- `python scripts/check_publish_text.py <title_and_description.txt> --storyboard <storyboard.json>` -> **0 errors** (`P1–P6`).
- `python scripts/final_gate.py videos/<name>/delivery.json` -> writes `QA_PASS.json` + `yt_studio_checklist.md`.
- Visual QA: inspect **one** compact contact sheet JPEG of the rendered MP4 before delivering.
