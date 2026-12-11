---
name: cut-styles
description: Build a supercut hook (many 0.12-0.5 s clips of different people saying the same word, "AI, AI, AI") or a text match cut (word in shot A morphs / aligns / turns into a shape in shot B) with the pro_supercut and pro_text_match_cut templates. Use when a script opens on a repeated word, when someone says "supercut", "match cut", "text match cut", "word morph", or when two shots share a word or number.
---

# Cut styles: supercut + text match cut

Full reference: `docs/CUT_STYLES.md`. Code: `engines/remotion/src/pro/CutStyles.tsx`. Example: `examples/cut_styles_demo.json`.

## When to use which

- **Supercut (`pro_supercut`)** — the hook. The word everyone is saying (AI, UPI, బంగారం, "layoffs"). 8-16 clips, every one 0.12-0.5 s, cut on the beat, then a title card. First scene only, up to ~5 s.
- **Text match cut (`pro_text_match_cut`)** — a turn in the story carried by a word: before → after (2020 → 2030), cause → effect (JOBS → BOTS), word → object (BRAIN → CHIP). Max one or two per Short, at the story's turns.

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

## Checks before pushing

- `node scripts/validate_storyboard.mjs` shows no R14 / R15 warnings (or each one is deliberate).
- `cd engines/remotion && npx tsc --noEmit`.
- Frame sheet of the scene (every 2nd frame around the match / every cut): no empty first frame, the word is readable on every supercut clip, the matched letters land on B's letters, nothing under the Shorts UI.
- Shorts QA checklist: section "Cut styles".
