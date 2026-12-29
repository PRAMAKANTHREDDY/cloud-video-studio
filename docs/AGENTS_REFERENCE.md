# AGENTS reference (full rules, moved out of AGENTS.md on 14 Dec 2026 to cut reading cost)

> Read a section only when the task needs it. The short, binding rules are in `AGENTS.md`; nothing here was removed or relaxed.


This repository renders multi-engine videos **100% in GitHub Actions** using **clip-level matrix parallelism** (`plan-clips` → parallel `render-clip` / `render-manim` → `stitch-video`). It is specifically designed for an **8 GB non-GPU laptop** where local rendering is strictly forbidden.

## 000. Final gate (hard rule since 13 Dec 2026, `docs/FINAL_GATE.md`)

- **No video is a final until `python3 scripts/final_gate.py videos/<name>/delivery.json` passes and writes `QA_PASS.json` whose `video_sha256` matches the MP4.** This applies however the video was built (storyboard, cinematic-film, kaz-documentary-2, one-off ffmpeg / Blender scripts). Previews may skip it; finals may not.
- The gate fails: India maps without J&K / Ladakh / Aksai Chin (or anything drawn over them), incomplete or repeated cut-outs, voice slower than **1.15x** or with gaps, more than one TTS take on a Short, music missing or outside 10-22 dB under the voice, sound on most cuts or more than one alarm, baby-talk scripts, clock-time trivia, unsourced numbers, a weak line 1, dark / glitch / plain frames, and a title file without `TITLE`, `DESCRIPTION` **and `TAGS`**.
- Voice: Telugu videos use Ramakanth's own recording (`docs/ORIGINALITY_RULES.md`). For English, or when he allows it for one video: Gemini Charon only, through `scripts/tts_robust.py` (hard timeout, key and model rotation). Never Edge-TTS.
- Framework fixes go to `main`, never only a video branch.
- **Style map (`docs/STYLE_MAP.md`, `scripts/style_map.py`):** every one of the 216 styles has a fixed number (S001-S216) and every script line gets the studio's best style for its beat (69 beat types) (number, place, quote, news, A vs B, ranking, AI chat, code, twist, ending ...). `make_video.py` sets it automatically and stops before rendering if a shot breaks it; the final gate fails a `delivery.json` without `"shots"` (`[{id, line, style}]`) or with a shot that is not its beat's best style or a listed fallback. One-off builds (cinematic-film, kaz-documentary-2, editing guides) pick styles from the same table and list their shots.
- CI `.github/workflows/gates.yml` runs the gate tests and the India map scan on every push.

## 00. Channel rules (read first — `docs/TECH_SHORTS_PLAYBOOK.md`, skill `tech-shorts-playbook`)

- Channel focus: **tech and interesting tech facts** for viewers into tech.
- **Hook:** the payoff / shock is the first spoken line and is on the first frame (`meta.hook.payoff`). Frame 1 is bright and complete. No black, dark or fade frame in the first 3 s (validator R17, `qa_video.py` `hook` check on every frame).
- **On screen: English or Tenglish only.** No Telugu script in captions or template text (R17). Captions are `mode: "keywords"`: 2-3 words, bold, 80-100 px, outlined, key word in yellow. The voice stays Telangana Telugu (Charon).
- **Sound on key beats only:** mark 3-6 scenes `"beat": true`; every other slide change is silent. Palette by topic mood (`meta.sound.palette`: auto / pleasant / intense). **At most one alarm per video** (R18, `sound_design.py` drops extras, QA `sound`).
- **No plain text slides (R19, ERROR):** every Short scene shows real pictures, licensed background-removed cut-outs or footage (>= 80% of scenes; text-only only as <= 1.2 s punctuation, never two in a row). Build beats in `pro_cutout_stage`; put big numbers behind cut-outs (Vox collage). Never use full-screen animated CSS conic/repeating gradients (they corrupt frames); `qa_video.py` checks every frame for broken frames (`glitch`). Every person cut-out must show the full upper body (head, hair, both shoulders, chest, arms/hands in the photo) with nothing cut off, detached or holed: `scripts/prepare_cutouts.py` rejects failing cut-outs. See `docs/TECH_SHORTS_PLAYBOOK.md` section 7.
- **Animation:** stylish, clean, premium: one idea per shot, at most 3 moving groups, expo-out easing with staggers, one palette and one type family (craft bar in the playbook).
- Storyboards made before these rules carry `meta.legacy: true`, which turns the R17 hook / language errors into warnings. Never set it on a new video.

## 0. Pro templates + QA (read first — `docs/PRO_TEMPLATES.md`)

- New scenes MUST use the `pro_*` templates (built on `engines/remotion/src/core`). Legacy templates trigger validator warning R4.
- New templates MUST take sizes from `useLayout()` and motion from `core/motion.ts`; never hard-code px font sizes.
- Captions: `meta.captions = { enabled: true, mode: "keywords", keywords: [...] }` (English / Tenglish keyword pages timed to the Telugu voice, no Whisper). The old `mode: "script"` writes Telugu script and is refused for Telugu voices.
- Always set `meta.voiceSource` ("tts" | "parts" | "file") when voice parts exist.
- Shorts pacing (`docs/STORY_RULES.md`): something new every 2-3 s, not always a cut; hook <= 3 s; end on a thought that loops to line 1, no spoken request.
- After a render, read `qa-report-*` (black gaps, frozen frames, empty frames, loudness, captions).
- Cut styles (`docs/CUT_STYLES.md`, skill `cut-styles`): `pro_supercut` for a repeated-word hook (clips 0.12-0.5 s, real clips via `clips[]` + `clipAudio`, illustrated speaker cards otherwise; never stock filler), `pro_text_match_cut` (`pages` = the Vox / Johnny Harris locked-phrase trend; morph / align / shape for story turns carried by a word) and `pro_newspaper` (Vox newspaper animation: typed headline, marker following the typing, focus-pull punch-in, rack-focus into the next clipping). Validator rules R14 / R15 / R16.
- Studio styles (`docs/STUDIO_STYLES.md`, skill `studio-styles`): 12 trend styles for tech facts in 9:16 and 16:9 (`pro_benchmark`, `pro_terminal`, `pro_app_flow`, `pro_ai_chat`, `pro_node_flow`, `pro_number_stack`, `pro_keynote_glow`, `pro_particle_network`, `pro_paper_diorama`, `pro_pixel`, `pro_studio_white`, `pro_editorial_serif`) plus the Vox data desk (`pro_vox_isotype`, `pro_vox_stack`, `pro_vox_line`, `pro_vox_receipt`, `pro_vox_rank`, `pro_vox_strike`, `pro_vox_stage`, `pro_vox_flagmap`). Set `skipIntroSec` when one opens the video.

---

## 1. Golden Rules (Zero Heavy Load on Local Laptop)

1. **NEVER run full video renders locally.**
   - Do **not** run `npx remotion render`, `manim render`, `node engines/map/render_map.mjs`, or full `stitch_final.py` builds on the local laptop.
   - Do **not** install heavy Python rendering dependencies (`manim`, `pycairo`, `faster-whisper`, `torch`) or headless Chromium locally unless explicitly instructed.
2. **ALWAYS run lightweight local checks before committing or pushing:**
   ```bash
   node scripts/validate_storyboard.mjs
   cd engines/remotion && npx tsc --noEmit
   ```
   (If Python files were edited, also check syntax: `python -m py_compile engines/ffmpeg/render_single_clip.py engines/ffmpeg/stitch_final.py engines/manim/scenes.py scripts/generate_voice_and_captions.py`.)
3. **Keep `storyboard.json` as the single source of truth.**
   - Every scene must specify `id`, `engine` (`remotion` | `manim` | `map` | `ffmpeg`), and `durationSec` (or `anchorText` when using WhisperX voice-first auto-timing in CI).
   - Never hardcode dimensions or FPS inside scene components; always read from `meta.width`, `meta.height`, and `meta.fps`.
4. **Always parse matrix indices in base 10.**
   - Matrix `index` strings are zero-padded (`"000"`, `"008"`, `"010"`). Never interpolate them unquoted into JS array indexing (which treats `"010"` as octal `8`). Always use `parseInt(index, 10)` or `rawIndex`.

---

## 2. Parallel Matrix Architecture (`.github/workflows/parallel-render.yml`)

1. **`plan-clips`**:
   - Validates `storyboard.json`.
   - Optionally generates CI voiceover (Edge-TTS) and runs `faster-whisper` word-level alignment to auto-sync scene timings and emit animated `.ass` karaoke captions (`out/captions.ass`).
   - Runs `scripts/plan_matrix.mjs` to emit:
     - `matrix`: Heavy parallel jobs (`remotion`, `map`, and a batched `ffmpeg-batch` job so lightweight trims/Ken Burns clips don't waste runner boot time).
     - `manim_matrix`: Separate matrix jobs that run directly inside the pre-built `manimcommunity/manim:stable` container (~15s startup instead of 2+ minutes of `apt-get` + `pip`).
     - A SHA256 `cacheKey` per clip (hashing scene JSON + referenced asset + engine code) so untouched scenes restore from `actions/cache@v4` in ~2 seconds!
2. **`render-clip` & `render-manim`**:
   - Both run with `strategy.fail-fast: false` so one flaky scene never cancels the remaining parallel clips.
   - On cache miss, writes `out/current_clip.json` (`{ meta, scene }`), renders `out/clips/<index>_<id>.mp4`, saves it to cache, and uploads artifact `clip-<index>-<id>`.
   - Remotion uses `--props="../../out/current_clip.json"` (file path, never inline escaped JSON).
3. **`stitch-video`**:
   - Downloads all `clip-*` artifacts into `out/downloaded_clips`.
   - Sorts clips strictly by leading `<index>_` numeric prefix (`000_`, `001_`, ...).
   - Normalizes every clip to exact `meta.width`×`meta.height` at `meta.fps` (`yuv420p`, `setsar=1`).
   - Chains per-scene `xfade` transitions (or clean cuts), mixes `meta.voiceover`, optional `meta.bgMusic` with **sidechain auto-ducking** (`sidechaincompress`), per-scene `sfx` + transition whoosh SFX at exact transition-adjusted timestamps, masters audio to `-14 LUFS` (`loudnorm`), burns optional `.ass` captions, and writes:
     - `out/final_video.mp4`
     - `out/contact_sheet.jpg` (1 labeled frame per scene + audio waveform for 5-second visual QA on the laptop)
4. **`render-thumbnails`** (optional parallel job):
   - Renders 2 high-CTR thumbnail PNGs via Playwright from `meta.thumbnail` without touching the laptop.

---

## 3. Scaling Across Multiple Repos or Accounts (Multi-Repo Fan-Out)

- **Single Public Repo Tip:** Public GitHub repositories receive **unlimited free GitHub Actions minutes** (capped at 20 concurrent runners). Keep templates/workflows public and fetch private media via signed URLs (e.g., Cloudflare R2 free tier) before splitting accounts.
- **Multi-Repo / Multi-Account Fan-Out:** If you exceed the 20-concurrent-runner ceiling or private-repo monthly quota, keep your **Main Stitcher Repo** on your primary account and dispatch scene batches to worker repos (complying with GitHub's Terms of Service):
  ```bash
  # 1. Trigger a worker repo workflow
  gh workflow run parallel-render.yml \
    --repo <worker-owner>/<worker-repo> \
    -f clip_slice="0-9" \
    -f storyboard_ref="main"

  # 2. Download finished clip artifacts from the completed worker run into out/downloaded_clips
  gh run download <RUN_ID> \
    --repo <worker-owner>/<worker-repo> \
    --pattern "clip-*" \
    --dir out/downloaded_clips
  ```
  Store a fine-grained PAT (`actions:read` + `actions:write` on the worker repo) as `WORKER_GH_TOKEN` in the Main Stitcher Repo secrets.

---

## 4. Telangana Telugu Voice & Script Rules (Mandatory)

This channel's primary language is **spoken Telangana / Hyderabadi Telugu** (see `TELUGU_VOICE_GUIDE.md`). Whenever drafting scripts, captions, or `storyboard.json` scenes:

1. **Spoken Telangana Telugu only (never bookish textbook Telugu):**
   - Use `వస్తది`, `అవుతది`, `నడుస్తున్నది`, `అయినయ్`, `వచ్చిండ్రు`, `అనుకుండ్రు`, `చూడండ్రి`, `చేసుకోండ్రి` and conversational starters like `కానీ, అక్కడే...`, `నిజానికి,`, `ఇక్కడే ఒక ట్విస్ట్...`, `సరే,`, `హమ్మయ్య,`.
2. **Phonetic Telugu script for ALL numbers, acronyms, and English loanwords inside `meta.tts.script`:**
   - Never leave raw ASCII digits (`150`, `₹25,000`) or English acronyms (`G.O. 46`, `HMRL`, `AI`) inside spoken TTS scripts; write them phonetically in Telugu (`నూట యాభై`, `ఇరవై ఐదు వేలు`, `జీఓ నంబర్ నలభై ఆరు`, `హెచ్‌ఎంఆర్‌ఎల్`, `ఏఐ`).
3. **Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts`) defaults:**
   - Single-speaker voice: **`Charon`**.
   - Temperature: **`1.1`** for single-chunk videos, **`0.85`** for multi-part (10+ min) videos so Parts 1–3 keep uniform vocal pitch.
   - Chunk size: **~450–550 Telugu words (~3,500 chars)** per part at natural Act breaks.
   - Style prompt: always describe a warm, sharp 28-year-old Telangana / Hyderabadi YouTube creator talking to a friend—never ask for a `"narrator"`, `"documentary voiceover"`, `"news anchor"`, or `"dramatic pauses"`.
4. **Voice Post-Processing Rules (Zero Pitch-Shifting, Pitch-Preserving Speedup, Zero Robot Fallback):**
   - Only trim dead-air silences `>0.4s` gently (or set `voiceTrimSilence: false` on single-take voiceovers with explicit `startSec` sync) and RMS-match parts to `-16 dB`.
   - Use `meta.voiceSpeed` (default `1.15` — the user asked for 1.15x three times; `scripts/final_gate.py` fails anything slower — valid range `0.5`–`2.0`) for pitch-preserving FFmpeg `atempo` playback speedup — `sync_anchor_timings` automatically scales explicit `startSec` anchors by `1 / voiceSpeed` so visuals stay locked to the brisker audio. **NEVER** apply pitch-shifting (`asetrate` or `rubberband`).
   - **NEVER** silently fall back to robotic Edge-TTS when `meta.tts.provider === "gemini"`.
5. **Typography, Mixed-Media Vox Design & Captions (Read `VOX_MOTION_BIBLE.md`!):**
   - Before authoring or editing any `storyboard.json` or Remotion template (for both **9:16 Shorts** and **16:9 Long-Form videos**), follow **`VOX_MOTION_BIBLE.md`** and `docs/style_references/`.
   - **NEVER enable Whisper auto-captions on Telugu** (`meta.burnCaptions: false` by default)—Whisper hallucinates Devanagari Hindi on Telugu speech. Use `captions.mode: "keywords"` (big English / Tenglish keywords) instead. **No Telugu script on screen** (channel rule, Dec 2026).
   - Font stacks may keep `Noto Sans Telugu` as a fallback for old storyboards with generous vertical ascender spacing (`gap >= 32px`, `lineHeight >= 1.24`) so badges and Telugu vowels never collide.
   - Use `meta.cutouts` (`scripts/prepare_cutouts.py` via free `rembg` in CI) to generate transparent PNG subject cutouts for `vox_color_band`, `vox_grid_portrait`, `vox_red_circle_news`, and `vox_sticker_collage`.

---

6. **Shorts voice = one take (see `TELUGU_VOICE_GUIDE.md`, top section):** generate the whole script in ONE TTS call, then `tools/voice_prep.py` (split at pauses, trim edges, word gaps <= 0.18 s, -16 dB per line, QA exit code). Never stitch lines from separate TTS calls or keys; never pad lines with silence. Pass `--ref` single-line takes so every shot starts on its own first word; without them every line must end with . ! ? or …, and a cut outside a pause or a line far from its expected length fails QA.

## 5. Adding New Scenes or Templates

- **Remotion templates:** Add a React component in `engines/remotion/src/templates/`, register its `type` in `engines/remotion/src/SceneRouter.tsx` and `engines/remotion/src/types.ts`, and add it to `scripts/validate_storyboard.mjs`.
- **Manim scenes:** Add a `Scene` subclass in `engines/manim/scenes.py` reading `json.loads(os.environ.get("SCENE_PROPS", "{}"))`.
- **Map scenes:** Use `"engine": "map"` with `props.from`, `props.to`, `props.markers`, `props.route`, `props.pitch`, and `props.style` (`dark` | `positron` | `voyager`).
- **FFmpeg scenes:** Use `"engine": "ffmpeg"` with `type: "photo_pan"` | `"raw_clip"` | `"color_card"`. On `raw_clip`, set `props.fit: "blur_pad"` for widescreen news footage in 9:16 vertical Shorts and optional `props.sourceCredit` + `props.creditPosition` on `raw_clip`/`photo_pan`.

---

## 6. Cloud Internet Media & Footage Fetching (`meta.media`)

`scripts/fetch_media.py` runs inside GitHub Actions `plan-clips` **before** `prepare_cutouts.py` and `plan_matrix.mjs` (never on the local laptop), downloading public internet assets into `assets/fetched/` (gitignored locally, cached via `actions/cache@v4`, and written with provenance in `out/media_manifest.json`):

- **`image_url`**: Direct HTTPS image URL normalized via Pillow (`url`, `out`, optional `maxSize`).
- **`image_search`**: Free keyless search across Wikimedia Commons, Wikipedia PageImages, and Openverse, plus optional Pexels/Pixabay when `PEXELS_API_KEY` / `PIXABAY_API_KEY` secrets are set (`query`, `out`, optional `provider`, `orientation`, `minWidth`).
- **`video_url`**: Public web, news-channel, YouTube, Internet Archive, or direct `.mp4` URLs trimmed cleanly via `yt-dlp` + `ffmpeg` (`url`, `out`, optional `startSec`, `durationSec`, `maxHeight`, `keepAudio`).
- **`video_search`**: Free B-roll/news search across Pexels/Pixabay (when keyed), Wikimedia Commons, Internet Archive, and public YouTube (`query`, `out`, optional `provider`, `startSec`, `durationSec`, `maxSourceDurationSec`, `keepAudio`).
- **`web_screenshot`**: Headless Playwright Chromium capture of live news articles, Wikipedia pages, government sites, or web apps (`url`, `out`, optional `width`, `height`, `selector`, `scrollY`, `fullPage`, `darkMode`, `highlightText`).

Fetched images in `assets/fetched/` can chain directly into `meta.cutouts` (`rembg`), `photo_pan`, `doc_web_footage_card`, or any Remotion template; fetched video clips feed directly into `raw_clip` or `doc_web_footage_card`. Never attempt to bypass paywalls, logins, DRM, or CAPTCHAs/anti-bot gates.

## Delivery: ONE title and ONE description with every final video (rule since 12 Dec 2026)
Every final video goes to the project folder together with `title_and_description.txt` in the same folder. Why: the AI singularity Short shipped with three Telugu-first title options and a description with almost no English tech keywords, so YouTube search sent it to non-tech viewers ("sheru bhai photos", "charizard"). See `docs/TECH_SHORTS_PLAYBOOK.md` section 8 and the example `examples/title_and_description_ai_singularity.txt`.

1. **Exactly one title and one description.** The file has only a `TITLE` section (one line) and a `DESCRIPTION` section. No options, no numbered lists, no alternatives, no separate English summary / sources / hashtags sections.
2. **Keywords first:** the storyboard sets `meta.publish.keywords` (English, primary first, e.g. `["AI Singularity", "Elon Musk", "Sam Altman"]`; validator **R20**).
3. **Title:** contains `keywords[0]` and a short Telugu / Tenglish hook, no `| Telugu Tech` ending, no repeated formula (`docs/ORIGINALITY_RULES.md`). Under ~70 characters, no emoji.
4. **Description, in this order:** line 1 = English keywords and names (all of `meta.publish.keywords`); a 2-3 line Telugu / Tenglish summary that matches the script; real dated quotes (`Name (where, date): "quote"`) and source URLs where used; photo credits; `Send this to a friend in tech` (exactly once); the closing comment question; last line = 5-7 hashtags, always `#TeluguTech #Tech #Shorts` plus topic tags (`#AI`, `#ElonMusk`, ...). No emoji at the top, no hashtags elsewhere.
5. **Check before delivery (fails with exit 1):** `python scripts/check_publish_text.py videos/<name>/title_and_description.txt --storyboard <storyboard.json>` and `python scripts/monetization_check.py videos/<name>/storyboard.json --checklist` (see `docs/MONETIZATION_GATE.md`). `scripts/make_video.py` writes the file and runs these checks automatically. Never deliver a file that fails them.
6. **MANDATORY YouTube Studio Settings Reminder (Both Claude & Antigravity):** Every time you deliver a video OR whenever Ramakanth asks for YT Title / Description / Tags / Upload details, you **MUST** display the video-specific **YouTube Studio Settings Checklist** (generated in `videos/<name>/yt_studio_checklist.md` via `monetization.yt_studio_checklist()`, also documented in `CLAUDE.md`):
   - **Visibility:** Upload **Unlisted / Scheduled** first -> wait ~10 min for **Copyright: No issues** & **Ad suitability: Green `$`** before setting **Public**.
   - **Made for Kids:** **No, it's not made for kids** (Age restriction: **No**).
   - **Altered / Synthetic Content (`Show more`):** Explicitly tell him **`YES (REQUIRED)`** if realistic AI video/images (Flow, Veo, Kling, Runway, Nano Banana, Midjourney) depict real-looking events/places/people, or **`No`** if only real footage/photos, cutouts & motion graphics are used.
   - **Monetization & Self-Certification:** **ON** -> **`None of the above`** (or specify light news context if `monetization_check.py` flagged a sensitive word); turn **ON** mid-rolls for `>= 8 min` videos.
   - **Paid Promotion:** **Unchecked** (unless sponsored).
   - **Category:** **`Science & Technology`**.
   - **Language (`Show more`):** Video language = **`Telugu`**; Title & description language = **`Telugu`**.
   - **Tags (`Show more`):** Paste the comma-separated `TAGS` line (`<= 500` chars).
   - **Shorts Remixing & License:** Standard YouTube License; **`Allow video and audio remixing`** (+ **Related Video** link if paired).
   - **Comments & Pinned Comment:** Comments **`On`** -> immediately post & **PIN** the closing Telugu question.

Attach the video and the file in the delivery message, show the one title, description, and `TAGS`, and always include the **YouTube Studio Settings Checklist** above.

## Low-Token Production Rules (Fastest, Best Results)

1. **One video per fresh chat** (or run `/compact` before starting a new video) — avoids re-sending multi-day context on every tool call.
2. **Batch pipeline steps into 1 script**: combine trailer clip extraction, TTS generation, silence-trim/normalization, and audio mixing into one Python script instead of 10+ separate shell turns.
3. **Never inspect full-res `1080x1920` PNGs one by one**: build **one** compact `320px`-tile contact sheet JPEG (trailer scan or render spot-check) and read that single small image once.
4. **Render fast locally with JPEG sequences**: use `--sequence --image-format=jpeg --jpeg-quality=92 --concurrency=4`, then encode once with bundled `ffmpeg.exe` (`-c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k`).
5. **Reuse `GodsMovieShort.tsx` / `EditorialPaperCard` / `TrailerShot` / `PipelineStage`** patterns directly for editorial Shorts (bright cream-paper stat anchors + full-bleed text-free footage + two-line serif/sans lower-thirds + 5 key-beat SFX only).
6. **MANDATORY Post-Render Contact-Sheet QA**: NEVER deliver any rendered MP4 until you generate ONE compact 2-second contact sheet of the final MP4 and visually inspect every tile to confirm: (a) Frame 1 is bright & complete, (b) ZERO foreign text/outro logos/watermarks leaked into source clips, (c) every landscape clip/photo shows the full subject without awkward cropping, and (d) every beat matches the spoken topic at that exact timestamp.
