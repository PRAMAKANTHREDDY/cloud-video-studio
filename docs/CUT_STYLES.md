# Cut styles: `pro_supercut`, `pro_text_match_cut` and `pro_newspaper`

Two editing styles for Shorts and long videos. Both are `pro_*` templates (built on `engines/remotion/src/core`),
so they use the shared type scale, safe areas and fonts. Code: `engines/remotion/src/pro/CutStyles.tsx`.
Code for pages mode: `pro/PagesMatchCut.tsx`; newspaper: `pro/NewspaperStyles.tsx`.
Demo storyboard: `examples/cut_styles_demo.json`. Validator rules: R14 (supercut), R15 (match cut), R16 (newspaper).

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
| `pages` | One highlighted phrase stays locked while pages flash behind it (see below). | A name or phrase "everyone" is talking about: the Vox / Johnny Harris trend |
| `shape` | A's word collapses into a solid block that grows into B's shape (`box`, `circle`, `bar`, `underline`), then B's text lands on it. | Word → object: BRAIN → CHIP, ZERO → a coin, a name → a stamp |


### Mode `pages`: the trending text match cut (Vox / Johnny Harris, "Paper Animator" look)

This is the effect most people mean by "text match cut": **one highlighted phrase stays locked in the same
place on screen while the page around it changes every few frames** (articles, headlines, documents,
search results), all mentioning the same name or phrase. Then the last page holds (optionally pulling back).

```json
{
  "id": "everyone_says_ai",
  "engine": "remotion",
  "type": "pro_text_match_cut",
  "durationSec": 3.4,
  "props": {
    "mode": "pages",
    "phrase": "Artificial Intelligence",
    "size": "display",
    "count": 12,
    "pageSec": 0.2,
    "accelerate": true,
    "reveal": true,
    "pages": [
      { "title": "Tech Desk", "text": "... Artificial Intelligence will change how we work ..." },
      { "style": 3, "text": "Search results for the week show ... Artificial Intelligence was typed more than ..." },
      { "image": "assets/fetched/articles/ai_01.png", "focus": [0.12, 0.31, 0.38, 0.05] }
    ]
  }
}
```

- **Real screenshots** (`image` + `focus: [x, y, w, h]`, fractions of the picture, marking where the phrase is):
  the picture is scaled so that box lands on the locked phrase box at the same height on every page. Capture
  them with `meta.media` `web_screenshot` + `highlightText` (CI) or on the laptop; credit them (R12).
- **Original typeset pages** (`text` that contains the phrase, optional `title`, `style` 0-4 = crumpled paper,
  clean web page, newsprint, dark screen, old document): drawn in code with crumpled-paper lighting and
  depth-of-field blur on the lines away from the phrase. Mix both kinds freely. A page whose text lacks the
  phrase gets neutral filler.
- The yellow marker wipes across the phrase once (`highlightAtSec`, `highlightColor`), then stays on every page.
- Camera: a slow push over the whole scene, a small 3D tilt that changes per page, a 2-frame settle and a blur
  frame on every swap. `reveal: true` pulls back on the last page.
- `pageSec` 0.1-0.3 s (default 0.2), `accelerate` shortens each page by 10%, `holdSec` sets the last page.
- `y` (0-1) is where the phrase sits; keep it in the top half of a Short. The phrase auto-shrinks to fit.

### Per side (`from`, `to`) — modes morph / align / shape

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

## 3. Newspaper transition (`pro_newspaper`)

The Vox newspaper animation, rebuilt frame by frame from the reference edit (first ~4 s of the
"How to edit like Vox: newspaper animation" Short):

| Time | What happens |
|---|---|
| 0.0 s | Full-frame crumpled newsprint with a faint dot grid. The page stays still; only a slow push-in. |
| 0.0 s | The red date tag racks into focus (blurred pink bar, then a sharp tag). |
| 0.1 s | The headline **types on letter by letter** (`cps`, default 24 letters/s), each new letter blurring in. |
| with the typing | The yellow marker follows the typing across the `highlight[]` words, a few letters behind. |
| 0.6 s | The B&W cut-out with a red sticker edge rises from the bottom edge on the right. |
| after the headline | The deck blurs in, then each deck line gets the marker, one line after the other; the masthead rule draws. |
| ~60 % | Focus pull: the page defocuses for ~0.3 s while the camera punches in ~12 %, then snaps sharp. |
| next clipping | The page defocuses out and the next page racks in from blur (`enter: "focus"`, default), or slams in with a zoom blur (`enter: "slam"`). |

```json
{
  "id": "headlines",
  "engine": "remotion",
  "type": "pro_newspaper",
  "durationSec": 8.0,
  "props": {
    "clippings": [
      { "date": "Dec 11, 2026", "headline": "'Your one-line summary,' of the real story",
        "highlight": ["'Your one-line summary,'"], "deck": "Two or three short lines.",
        "publication": "Real publication name", "image": "assets/cutouts/person.png", "atSec": 0 },
      { "date": "డిసెంబర్ 11", "headline": "హైదరాబాద్‌లో ఏఐ ఉద్యోగాలు డబుల్", "highlight": ["ఏఐ ఉద్యోగాలు"],
        "deck": "...", "illustration": true, "atSec": 4.2 }
    ]
  }
}
```

- `highlight[]`: exact words or phrases of the headline (the marker follows the typing over them).
- `deckHighlight`: `true` (every line, default), `false`, or a list of phrases (only lines containing them).
- `cps` sets typing speed; `focusPullSec` moves the punch-in; `y` (0-1) is the top of the text block.
- Write the headline as your own short summary (under ~70 characters). The publication is plain serif type; never a real masthead logo. Credit the source (R12).
- `image` is a transparent cut-out PNG (`meta.cutouts`); with no cut-out, `illustration: true` draws an original person.
- Give each clipping time to type and settle: about headline length / cps + 2 s (R16 warns).

R16 checks: headline present and short, highlight words set, deck length, enough time per clipping for
typing + deck + focus pull, cut-out is a PNG.

---

## Sound

`scripts/sound_design.py`: supercut = `drive` mood, tick on every cut (fallback cards) and a hit when the title
lands; text match cut = `reveal` mood with a short whoosh at the match; newspaper = `tension`, a marker scribble while the headline types, a hit on the focus pull and a whoosh into every next clipping.

## Preview locally (cloud container only, never on the 8 GB laptop)

```bash
REMOTION_BROWSER=/path/to/chrome-headless-shell \
node scripts/render_clips_local.mjs --storyboard examples/cut_styles_demo.json --out out/clips --concurrency 4
```
