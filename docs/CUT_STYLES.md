# Cut styles: `pro_supercut` and `pro_text_match_cut`

Two editing styles for Shorts and long videos. Both are `pro_*` templates (built on `engines/remotion/src/core`),
so they use the shared type scale, safe areas and fonts. Code: `engines/remotion/src/pro/CutStyles.tsx`.
Demo storyboard: `examples/cut_styles_demo.json`. Validator rules: R14 (supercut) and R15 (match cut).

---

## 1. Supercut (`pro_supercut`)

A hook made of many very short clips (0.12-0.5 s each) of different people saying the same word,
"AI, AI, AI…", hard-cut on the beat. After the last clip a title lands on an end card where the word
scrolls in rows behind it.

### Real clips (pluggable inputs)

```json
{
  "id": "supercut_hook",
  "engine": "remotion",
  "type": "pro_supercut",
  "durationSec": 4.2,
  "props": {
    "word": "AI",
    "clips": [
      { "src": "assets/videos/supercut/ai_01.mp4", "startSec": 3.42, "label": "Sundar Pichai, Google I/O" },
      { "src": "assets/videos/supercut/ai_02.mp4", "startSec": 11.06 },
      "assets/videos/supercut/ai_03.mp4"
    ],
    "bpm": 120,
    "beatsPerClip": 0.5,
    "clipAudio": true,
    "title": "అందరి నోట ఒకటే మాట",
    "highlight": ["ఒకటే"]
  }
}
```

- `clips[]`: a path, or `{ src, startSec, label, focusX, focusY, word }`. `startSec` is the in-point:
  the frame **where the person starts saying the word** (find it on a frame sheet + waveform of the clip,
  not from the YouTube timestamp).
- Any entry with no `src` gets an illustrated speaker card instead, so you can mix real clips and cards.
- `clipAudio: true`: `stitch_final.py` cuts each clip's own audio to its slot (`scripts/supercut_timing.py`,
  6 ms fades, -16 LUFS) and lays it under the scene. That is the "AI! AI! AI!" sound. Leave it off and the
  sound design adds a soft tick on every cut instead.
- `showWord: true` also stamps the word over real clips. `label` shows a small name tag (use it for credit).
- Real clips follow the fair-use rules (R12): short, your own commentary around them, credit shown.
  YouTube blocks GitHub runners, so download clips on the laptop into `assets/videos/supercut/`.

### Illustrated fallback (no clips available)

Leave out `clips` and set `count` (default 12). Every card is an **original flat illustration** of a different
person (skin tones, hair, glasses, clothes vary) in one of six framings that rotate: TV news frame with a LIVE bar,
video-call tile, podcast ring-light + mic, stage spotlight, selfie phone with REC, torn-paper B&W cut-out.
The mouth opens and closes so they read as talking. The word sits in a speech mark whose type style changes
every card (white bubble, accent block, outlined, dark tag). `words[]` gives per-card variants
(`"AI", "ఏఐ", "A.I.", "AI?"`). Telugu words switch to Noto Sans Telugu automatically. No stock pictures.

### Timing

| Prop | Effect |
|---|---|
| `clipSec` | Length of every clip (default 0.32 s). Clamped to 0.12-0.5 s. |
| `bpm` + `beatsPerClip` | Cut on the music: 120 bpm × 0.5 = a cut every 0.25 s. |
| `beats[]` | Exact cut times in seconds (wins over the others). Use it to cut on the voice or a music track. |
| `accelerate` | Each clip 8% shorter than the last, so the rhythm speeds into the title. |
| `counter` | "AI ×7" tally top-left (default on). |
| `title`, `highlight[]`, `kicker` | End card. `kicker` can use `{n}` for the clip count ("{n} సార్లు"). |

The end card starts when the last clip ends. Give it at least 0.7 s (R14 warns). A supercut hook may run up
to ~5 s as the first scene (the R3 hook rule allows it because the picture changes every ≤ 0.5 s).

Run `node scripts/validate_storyboard.mjs` and read the R14 lines: clip length over 0.5 s, fewer than 6 clips,
clips that don't fit in the scene, a missing title tail, stills used as clips.

---

## 2. Text match cut (`pro_text_match_cut`)

A transition inside one scene: the on-screen text of shot A becomes the text (or shape) of shot B, and the
picture changes underneath. (It lives in one clip because the stitcher's `xfade` can't see text positions.)

```json
{
  "id": "jobs_to_bots",
  "engine": "remotion",
  "type": "pro_text_match_cut",
  "durationSec": 2.4,
  "props": {
    "mode": "morph",
    "from": { "text": "JOBS", "bg": "paper", "kicker": "2020" },
    "to":   { "text": "BOTS", "bg": "ink", "kicker": "2030", "color": "#FACC15" },
    "matchAtSec": 0.9,
    "matchSec": 0.5
  }
}
```

### Modes

| Mode | What happens | Best for |
|---|---|---|
| `morph` (default) | Letters both words share glide to their new place (longest common subsequence); the others blur out / rise in. Size, colour and font interpolate. | Two words that share letters: JOBS → BOTS, 2020 → 2030, LOAN → LION, ₹500 → ₹5000 |
| `align` | A's whole word slides and scales onto B's word, then dissolves into it while the picture cuts. | Same word in a new context, Telugu words (ఉద్యోగం → ఉద్యోగం?), a word on a sign becoming a headline |
| `shape` | A's word collapses into a solid block that grows into B's shape (`box`, `circle`, `bar`, `underline`), then B's text lands on it. | Word → object: BRAIN → CHIP, ZERO → a coin, a name → a stamp |

### Per side (`from`, `to`)

`text`, `image` | `video` (optional), `bg` (`ink`, `paper`, `accent`, `red` or a hex colour; an illustrated
backdrop with halftone / stripes / grid texture is drawn when there is no picture), `font`
(`anton`, `oswald`, `marker`, `typewriter`, `telugu`; default: Anton for Latin, Noto Sans Telugu otherwise),
`size` (`mega`, `display`, `h1`), `scale`, `x` / `y` (0-1 centre), `color`, `kicker`.
`to.shape`, `to.shapeSize: [w, h]` (fractions of the width) and `to.shapeColor` for shape mode.

### Scene props

`mode`, `unit` (`letter` | `word`; default letter for Latin/numbers, word for Telugu, because Telugu conjuncts
must not be split), `matchAtSec` (default 40% of the scene), `matchSec` (default 0.45 s; 0.35 s for align),
`cut` (`cut` = hard cut at the midpoint of the match, the classic match cut; `mask` = B grows out of the word
as a circle).

R15 checks: both texts set, A on screen ≥ 0.5 s before the match, B holds ≥ 0.6 s after it, match 0.2-0.8 s,
morph words that share no letters (use `align` or `shape`), words over 16 characters.

### Across two scenes

To match-cut between two separate scenes (e.g. a `pro_broll` and a `pro_kinetic`), put the word at the same
`x`/`y`/`size` in both and use `"transition": "cut"`. Use `pro_text_match_cut` when you want the letters to move.

---

## Sound

`scripts/sound_design.py`: supercut = `drive` mood, tick on every cut (fallback cards) and a hit when the title
lands; text match cut = `reveal` mood with a short whoosh at the match.

## Preview locally (cloud container only, never on the 8 GB laptop)

```bash
REMOTION_BROWSER=/path/to/chrome-headless-shell \
node scripts/render_clips_local.mjs --storyboard examples/cut_styles_demo.json --out out/clips --concurrency 4
```
