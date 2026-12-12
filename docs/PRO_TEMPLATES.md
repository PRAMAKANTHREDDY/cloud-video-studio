# Pro templates, captions and QA (Dec 2026 upgrade)

The old 88 templates each set their own text sizes and motion, so the same bugs kept coming back.
The new **`pro_*`** set is built on one shared system in `engines/remotion/src/core/`:

| File | What it guarantees |
| :--- | :--- |
| `core/layout.ts` | One type scale and safe areas for 9:16, 16:9 and 1:1. Text never smaller than the minimum, never under the Shorts UI, never in the caption band. |
| `core/motion.ts` | Camera moves, punch-in pulses on beats, impact shake. Frames never sit still. |
| `core/Text.tsx` | Headlines auto-fit to N lines, highlight keywords with a marker, reveal word by word. |
| `core/Media.tsx` | Photos and video clips with movement. Wide media in a vertical frame gets a blurred fill (`fit: "auto"`) so nothing is cropped. |
| `core/ProScene.tsx` | Wraps every scene: animated background, grain, vignette, flash on the cut, exit push, safe-area debug overlay. |
| `core/fonts.ts` | Noto Sans Telugu and Noto Sans are bundled, so every machine measures and draws Telugu text the same way. |

## The 12 templates

| type | Use it for | Main props |
| :--- | :--- | :--- |
| `pro_hook` | First 1-3 s | `image`/`video`, `kicker`, `title`, `highlight[]`, `subtitle`, `stat`, `statLabel`, `motion` |
| `pro_broll` | The cut you use most (every 1.5-3 s) | `image`/`video`, `label`, `kicker`, `highlight[]`, `motion`, `fit`, `focusY` |
| `pro_cutout` | Text behind subject | `cutout` (transparent PNG), `bgImage`, `bigText`, `title`, `kicker` |
| `pro_kinetic` | Punchlines and twists | `lines[]`, `times[]`, `highlight[]`, `bgImage` |
| `pro_stat` | Big number count-up | `value`, `prefix`, `suffix`, `decimals`, `label`, `context`, `barPercent`, `bgImage` |
| `pro_compare` | A vs B | `title`, `left{image,label,value}`, `right{...}` |
| `pro_news` | Article, quote or screenshot proof that stays readable | `image` + `focus:[x,y,w,h]`, or text mode with `publication`, `headline`, `quoteText`, `highlightPhrase` |
| `pro_quote` | A person's quote | `image`, `quote`, `name`, `role` |
| `pro_timeline` | Dates, one event at a time | `title`, `items[{year,text,image,atSec}]` |
| `pro_list` | "3 reasons" | `title`, `items[]` |
| `pro_chapter` | Chapter cards (long videos) or part breaks | `number`, `title`, `subtitle`, `image` |
| `pro_cta` | Ending with a question that asks for comments | `question`, `highlight[]`, `image`, `commentPrompt`, `subscribeText` |

`motion` can be `push_in`, `pull_out`, `pan_left`, `pan_right`, `drift_up`, `handheld` or `none`.
Optional `beats: [seconds]` adds punch-in zooms on those moments.

Transitions: `cut` (the default and the trend), `whip`/`whip_left`/`whip_right`/`whip_up`, `flash`, `zoom`, `blur`, `glitch`, plus the old ones. Keep them 0.1-0.25 s.

## Telugu captions (no Whisper)

```json
"captions": { "enabled": true, "mode": "script", "wordsPerPage": 3 }
```

`scripts/script_captions.py` takes the exact words from `meta.tts.script` (or `meta.captions.script` when you supply your own .wav) and times them to the voice:
1. It finds the pauses with ffmpeg.
2. It spreads words by Telugu syllable count.
3. It snaps each sentence end to the nearest pause.

The same timings also drive `anchorText` scene sync, so Whisper is never installed for Telugu.
The timing is an estimate, not speech recognition, so check sync on the first render.

`"progressBar": true` adds a thin progress bar at the top of the video.

## Voice source (stops stale voiceovers)

Set `meta.voiceSource` to `"tts"` (generate from the script), `"parts"` (use `assets/voice_parts/*.wav`) or `"file"`.
If .wav parts exist and a TTS script is enabled with no `voiceSource` set, both the validator and CI stop with an error instead of silently using the old audio.

## Recurring issues and the check against each

| # | Problem seen in past videos | Check |
| :--- | :--- | :--- |
| R1 | An old voiceover (McAfee) replaced the new script's voice | `voiceSource` is required when it's ambiguous (validator + CI) |
| R2 | No captions, because Whisper writes Hindi for Telugu | Script-timed captions. The validator blocks Whisper for Telugu |
| R3 | Scenes animate in, then freeze for 2-3 s | Every pro scene keeps moving. The validator warns on long shots. `qa_video.py` flags any still stretch over 0.9 s |
| R4 | Tiny text (22-28px) on Shorts | Shared type scale with a minimum size. The validator warns when legacy templates are used |
| R5 | Text too long to fit | Auto-fit text. The validator warns on long titles |
| R6 | Missing pictures leave empty or black scenes | The validator checks every media path against disk, `meta.media` and `meta.cutouts` |
| R7 | Large empty or black areas | Animated background by default. `qa_video.py` flags mostly-flat frames |
| R8 | Wide footage cropped in vertical (cut-off text) | `fit: "auto"` / blur fill by default (Remotion + FFmpeg `raw_clip`) |
| R9 | Unreadable website screenshots | `pro_news` zooms into the `focus` region with a marker highlight |
| R10 | Black flashes between scenes | `qa_video.py` black-gap check |
| R11 | Voice and pictures drift apart (scenes spread evenly because Whisper failed on Telugu) | Scenes are cut on `anchorText` using script-timed words, not Whisper. The validator errors when an anchor isn't in the script; `--timing` prints predicted scene lengths |
| R12 | Copyright strikes from news / YouTube clips | Fair-use guard: `fairUse.purpose` required, clips clamped to 5 s, muted, under 30% of runtime, on-screen `Source:` credit, `out/credits.txt` for the description, fallback media if the site blocks the download |
| R13 | Music too loud, too quiet, or obviously looping | Procedural mood bed normalized to -14 LUFS, mixed at -15 dB and side-chain ducked under the voice; sections crossfade by mood |
| R14 | Supercut clips too long / too few / title squeezed | Validator R14 (`docs/CUT_STYLES.md`) |
| R15 | Match cut too fast to read, or B cut off | Validator R15 |
| R16 | Newspaper clipping too long / no highlight / gone before the marker finishes | Validator R16 |

## Checks: what runs where

**On the laptop (light, a few seconds):**
```bash
node scripts/validate_storyboard.mjs
cd engines/remotion && npx tsc --noEmit
```

**In the cloud on every push:**
- `preview-stills` job: 3 low-res stills per scene with safe-area guides, in `preview-sheet`. It takes a few minutes and finds layout problems before a full render.
- Full render: the `stitch-video` job runs `scripts/qa_video.py` and uploads `qa-report-*`. The run fails if QA finds errors, but the video and reports are still uploaded.

To get only the preview, run the workflow by hand with `preview_only: true`.


## Round 2 additions

### Sharp editing styles
| Type | What it does | Key props |
|---|---|---|
| `pro_montage` | 3-5 fast cuts with a word per cut, flash + kick on each cut | `media[]`, `words[]` |
| `pro_callout` | Freeze-frame, circle draws round the subject, arrow + label | `image`, `target [x,y]`, `radius`, `label`, `freezeAtSec`, `title` |
| `pro_glitch` | RGB-split slices and chromatic title, for twists | `image`, `title`, `highlight` |
| `pro_split_reveal` | Picture slides in as three slices, then the title lands | `image`, `kicker`, `title` |
| `pro_zoom_through` | Punches into a point of the picture and crossfades to the detail shot | `image`, `detail`, `target`, `title`, `label` |

Any pro scene can add `props.fx`: `light_leak`, `letterbox`, `scanlines`, `rgb_pulse`, `vignette_pulse`.

### Sound design (`meta.sound`)
```json
"sound": { "music": "auto", "musicDb": -15, "sfx": true }
```
- Music follows the story. Each scene has a mood: `calm`, `tension`, `reveal` or `drive` (set `"mood"` on a scene; otherwise it is guessed from the template). Short sections merge, so the music never jumps every second.
- Sound effects come from the edit: whoosh on transitions, hit on stat slams, riser into a reveal, tick on count-ups, shutter on callouts, glitch on glitch scenes. Cues closer than 0.35 s are thinned so it never sounds busy.
- Everything is generated by FFmpeg (no downloads, no licence issues) and ducked under the voice. To use your own track, set `meta.bgMusic` and leave out `meta.sound.music`.

### Real footage (fair use)
```json
{ "kind": "video_url", "url": "https://www.youtube.com/watch?v=...", "out": "assets/fetched/news_x.mp4",
  "startSec": 2, "durationSec": 4, "optional": true, "fallback": "assets/fetched/backup.jpg",
  "fairUse": { "purpose": "news commentary: ...", "credit": "auto" } }
```
- `credit: "auto"` looks up the real channel name at download time.
- Keep clips at 4 s or less, muted, with your own narration over them. Never re-upload whole reports.
- Prefer Pexels / Pixabay / Wikimedia / Openverse (free licences) for general b-roll; use news clips only for the moment you're commenting on.
- Copy `out/credits.txt` (in the `resolved-plan` artifact) into the YouTube description.
- YouTube may block GitHub runners; then the `fallback` is used automatically and the render still finishes.
- Fair use is a legal judgement, not a guarantee. These rules lower the risk; they don't remove it.


## Cut styles (Dec 2026)
| Type | What it does | Key props |
|---|---|---|
| `pro_supercut` | Hook of many 0.12-0.5 s clips of different people saying the same word ("AI, AI, AI"), cut on the beat, then a title card. Pluggable real clips (with their own audio) or original illustrated speaker cards | `word`, `words[]`, `clips[]`, `count`, `clipSec` / `bpm` / `beats[]`, `accelerate`, `clipAudio`, `title` |
| `pro_text_match_cut` | Text in shot A morphs / aligns / turns into a shape in shot B; or (`mode: "pages"`) one highlighted phrase stays locked while pages flash behind it | `mode` (morph, align, shape, pages), `phrase`, `pages[]`, `from{text,bg,image}`, `to{text,bg,shape}`, `matchAtSec`, `matchSec`, `cut` |

| `pro_newspaper` | Vox newspaper animation / transition: headline types on over crumpled newsprint, marker follows the typing, deck highlighted line by line, cut-out rises, focus-pull punch-in, next clipping racks in from blur | `clippings[{date, headline, highlight[], deck, deckHighlight, publication, image, cps, atSec}]`, `enter` |

Full guide: `docs/CUT_STYLES.md`. Validator rules R14 (supercut), R15 (match cut), R16 (newspaper).


## Studio styles (Dec 2026)
Twelve templates from the "remotion styles" YouTube trend, for 9:16 and 16:9: `pro_studio_white`, `pro_benchmark`,
`pro_terminal`, `pro_app_flow`, `pro_paper_diorama`, `pro_pixel`, `pro_node_flow`, `pro_editorial_serif`,
`pro_number_stack`, `pro_keynote_glow`, `pro_particle_network`, `pro_ai_chat`. Any of them takes `skipIntroSec` to
start fully drawn (hook rule). Full guide: `docs/STUDIO_STYLES.md`, skill `studio-styles`.
