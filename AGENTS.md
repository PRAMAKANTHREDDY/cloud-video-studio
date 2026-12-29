# AGENTS.md — Cloud Video Studio (short form)

**Before ANY preview: go through `docs/MISTAKES_LOG.md` line by line (every mistake Ramakanth ever caught). Add new ones there.**

Binding rules only. Everything else is in `docs/AGENTS_REFERENCE.md` (architecture, CI matrix, templates,
media kinds, voice details): **read a section there only when the task needs it.** Nothing was relaxed.

**Every new video: `docs/ORIGINALITY_RULES.md` is strict and wins over every other doc** (his own voice, varied titles and
structures, his own view in the script, proof kept). The final gate enforces it.

## 1. Workflow per video (never skip a step)

1. **Script first.** Write the script following `docs/ORIGINALITY_RULES.md`, `docs/GROWTH_RULES.md` (Telugu Shorts) and `docs/STORY_RULES.md` (every new video), show it, stop. No render or build until Ramakanth says **go**.
   Ask Ramakanth for his own view on the topic and use his words.
2. After the script is approved: ask for his voice recording of it (Telugu), and commit `docs/EDITING_GUIDE_<name>.md` (shot by shot, which skill / style /
   template, from `.claude/skills/` and `docs/STYLE_MAP.md`) to `main`.
3. **Pre-flight** before any download, TTS call or render: `python3 scripts/preflight.py <storyboard.json>`
   (blocked X / Instagram / music-site links, missing files, missing tools). Fix every ERROR first.
4. **Preview = one round:** `python3 scripts/make_video.py <script.txt> --preview` renders at half size and
   runs the **whole final gate** on it (`final_gate.py ... --preview`, writes `QA_PREVIEW.json`: frames,
   glitch / black / plain frames, music 10-22 dB under voice, repeats, sfx, title file). Show the preview only
   when it passes, with one contact sheet.
5. After **go** on the preview: the same command without `--preview` renders the full-size final once (voice,
   media and cut-outs come from cache, so only the scene render is repeated) and
   `final_gate.py videos/<name>/delivery.json` must write `QA_PASS.json`.
6. **Never upload to YouTube.** Deliver the MP4 + `title_and_description.txt` + the YT Studio checklist
   (`CLAUDE.md`).

## 2. Credit / time savers (always)

- Tweaks: edit the storyboard and re-run; only changed scenes re-render (per-scene fingerprint). `--only id`
  forces one scene. Never delete `out/<name>/clips*` to "start clean".
- Shared asset cache `~/.cvs_cache` (`scripts/asset_cache.py`): cut-outs, Charon takes and downloaded media
  are reused across videos. `--fresh-voice` / `--fresh-media` bypass it. `python3 scripts/asset_cache.py stats`.
- Batch steps into one script/command; read one 320 px contact sheet, never full-size frames one by one.
- Read only the doc / skill the current step needs. Don't re-read files already read in this thread.
- One video per chat (or `/compact` first).

## 3. Hard rules (gate-enforced; details in `docs/FINAL_GATE.md`)

- **No final without** `QA_PASS.json` whose `video_sha256` matches the MP4. Previews must pass `--preview`.
- **Hook:** payoff / shock is line 1 and frame 1; frame 1 bright and complete; no black / fade frame in the first 3 s.
- **Story, length, pacing, ending:** `docs/STORY_RULES.md` (Johnny Harris style) wins over older docs. One question,
  explain why / how, something new every 2-3 s (not always a cut).
- **Telugu Shorts:** `docs/GROWTH_RULES.md` (27 Dec 2026) wins on topic, story, text and visuals: topic test,
  three openings, 40-75 s, one place or object, small text, running Tenglish captions, one closing channel line.
- **On screen English / Tenglish only**, big keywords (`captions.mode: "keywords"`), never Telugu script.
- **Voice, Telugu:** Ramakanth's own recording, checked for noise, clipping and missing words. Charon only when he says so
  for that video.
- **Voice, English (and Telugu when he allows it):** Gemini **Charon** via `scripts/tts_robust.py`, one take per Short, final at **1.15x**
  (`atempo`, never pitch-shift), spoken Telangana Telugu, numbers/acronyms written phonetically in Telugu.
  Never Edge-TTS. (`TELUGU_VOICE_GUIDE.md` when writing a script.)
- **Sound:** sfx only on 3-6 key beats, pleasant or intense by topic, **at most one alarm**. Music 10-22 dB
  under the voice.
- **Visuals:** every scene built on real cut-out photos (rembg, sticker outline, parallax, full upper body),
  Vox-style, big number/text behind the subject. No plain text slides (R19), no stock filler, no full-screen
  CSS conic/repeating gradients. Premium motion (expo-out, staggers, <= 3 moving groups). New scenes use
  `pro_*` templates; style per line from `docs/STYLE_MAP.md` (`scripts/style_map.py`, enforced).
- **Maps:** India from the official boundary (J&K, Ladakh, Aksai Chin, Gilgit-Baltistan), nothing drawn over it.
- **Publish file:** exactly one `TITLE`, one `DESCRIPTION`, `TAGS` (`check_publish_text.py`).
- **Laptop:** 8 GB, no GPU. Renders run via `render_local.py` (low priority) or Actions; never `npx remotion
  render` / manim directly. Before pushing: `node scripts/validate_storyboard.mjs` and
  `cd engines/remotion && npx tsc --noEmit` (+ `py_compile` on edited Python).
- Framework fixes go to `main`. CI `gates.yml` runs the gate tests on every push.

## 4. Where things are (open only when needed)

| Need | File |
| --- | --- |
| Originality rules, strict, every new video (read first) | `docs/ORIGINALITY_RULES.md` |
| Growth rules for every Telugu Short | `docs/GROWTH_RULES.md` |
| Story rules for every script | `docs/STORY_RULES.md` |
| Gate checks and delivery.json format | `docs/FINAL_GATE.md`, `scripts/final_gate.py` docstring |
| Style per beat (S001-S216) | `docs/STYLE_MAP.md` (large: search it, don't read it all) |
| Telugu voice / script rules | `TELUGU_VOICE_GUIDE.md` |
| Vox motion design | `VOX_MOTION_BIBLE.md`, skill `vox-explainer` |
| Templates, cut styles, studio styles | `docs/PRO_TEMPLATES.md`, `docs/CUT_STYLES.md`, `docs/STUDIO_STYLES.md` |
| Channel playbook, hooks | `docs/TECH_SHORTS_PLAYBOOK.md` |
| Monetization gate | `docs/MONETIZATION_GATE.md` |
| make_video / media lists | `docs/MAKE_VIDEO.md` |
| CI matrix, media kinds, templates how-to | `docs/AGENTS_REFERENCE.md` |
| YouTube Studio settings rule (full) | `docs/YT_STUDIO_RULE.md` |
