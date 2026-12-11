---
name: cut-styles
description: Build a newspaper transition (Vox newspaper animation: typed headline, marker highlights, focus pull), a supercut hook (many 0.12-0.5 s clips of different people saying the same word, "AI, AI, AI") or a text match cut (a locked highlighted phrase while pages flash behind it, or a word that morphs / aligns / turns into a shape) with the pro_supercut, pro_text_match_cut and pro_newspaper templates. Use when a script opens on a repeated word, when someone says "supercut", "match cut", "text match cut", "word morph", "newspaper animation", "Johnny Harris style", or when two shots share a word or number.
---

# Cut styles: supercut, text match cut, newspaper transition

Full reference: `docs/CUT_STYLES.md`. Code: `engines/remotion/src/pro/CutStyles.tsx`. Example: `examples/cut_styles_demo.json`.

## When to use which

- **Supercut (`pro_supercut`)** — the hook. The word everyone is saying (AI, UPI, బంగారం, "layoffs"). 8-16 clips, every one 0.12-0.5 s, cut on the beat, then a title card. First scene only, up to ~5 s.
- **Text match cut, pages (`pro_text_match_cut` mode `pages`)** — the trend: a name/phrase everyone is talking about stays locked and highlighted while 8-15 different pages flash behind it (0.1-0.3 s each). Use it when the line is "everybody is talking about X".
- **Newspaper transition (`pro_newspaper`)** — proof that a story is real: the headline types on over crumpled newsprint, the marker follows the typing, the deck gets highlighted line by line, a focus-pull punch-in, then the next clipping racks in from blur.
- **Text match cut, word (`morph` / `align` / `shape`)** — a turn in the story carried by a word: before → after (2020 → 2030), cause → effect (JOBS → BOTS), word → object (BRAIN → CHIP). Max one or two per Short, at the story's turns.

## Supercut recipe

1. **Clips.** Real clips of real people saying the word are best. Download them on the laptop (YouTube blocks CI) into `assets/videos/supercut/`, 2-6 s each. For every clip, find the in-point on a frame sheet + waveform: `startSec` = the frame the word starts. Never guess from the YouTube timestamp.
2. **No clips?** Leave out `clips` and set `count`: original illustrated speakers (six framings rotating) are drawn. Mixing is fine: an entry without `src` becomes a card. Never fill the gap with stock photos.
3. **Timing.** Use `bpm` + `beatsPerClip` to cut on the music, `beats[]` to cut on exact times, or `clipSec` + `accelerate` to speed into the title. Keep every clip ≤ 0.5 s.
4. **Sound.** Real clips: `clipAudio: true` (each clip's own "AI!" is cut to its slot by `scripts/supercut_timing.py`). Cards: ticks are added automatically.
5. **End card.** `title` (+ `highlight`, `kicker` with `{n}`) and ≥ 0.7 s after the last clip.
6. **Credit.** `label` per clip names the speaker/source; fair-use rules (R12) apply.

## Text match cut recipe

1. Pick two short words (≤ 16 chars). Shared letters → `morph`. Same word / Telugu → `align`. Word becomes a thing → `shape` (`to.shape`: box, circle, bar, underline).
2. Contrast the two sides: `bg` paper → ink, or image → illustrated backdrop. The cut must be felt.
3. `matchAtSec` ≥ 0.5 s (read A first), `matchSec` 0.35-0.55 s, then hold B ≥ 0.6 s.
4. `cut: "mask"` lets B grow out of the word; the default hard cut at the midpoint is the classic match cut.
5. Put the match on the voice: `matchAtSec` = the moment the narrator says word B.

## Pages recipe (the Vox / Johnny Harris text match cut)

1. Collect 8-15 pages that contain the phrase: real article screenshots (`image` + `focus` box around the phrase, from a frame/screen check, never guessed) and/or original typeset pages (`text` containing the phrase).
2. `pageSec` 0.15-0.25, `accelerate: true`, `reveal: true` on the last page, phrase `y` in the top half.
3. Check every page frame: the phrase box sits on exactly the same pixels page to page; only the page moves.

## Newspaper recipe

1. One clipping per claim: your own one-line headline summary, 1-3 `highlight` words, a short deck, the real publication name as text (no logo), the date.
2. Cut-out PNG of the person (`meta.cutouts`) or `illustration: true`; never a rectangle photo.
3. `atSec` on the narration: each clipping starts on the word that introduces it, with headline length / cps + 2 s before the next one.
4. Frame-check: the marker never runs ahead of the typed letters, no deck line wraps twice, the cut-out never covers text.

## Checks before pushing

- `node scripts/validate_storyboard.mjs` shows no R14 / R15 / R16 warnings (or each one is deliberate).
- `cd engines/remotion && npx tsc --noEmit`.
- Frame sheet of the scene (every 2nd frame around the match / every cut): no empty first frame, the word is readable on every supercut clip, the matched letters land on B's letters, nothing under the Shorts UI.
- Shorts QA checklist: section "Cut styles".
