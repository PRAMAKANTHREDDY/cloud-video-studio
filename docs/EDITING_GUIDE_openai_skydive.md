# OpenAI Skydive: "The cursor nobody is touching" (editing guide)

Status (15 Dec 2026): script v2 was approved by Ramakanth ("go"). This guide is the build plan. **Never upload to YouTube.**

Format: 1080x1920, 30 fps, about 45 s. A small series tag `AI DID WHAT?` sits top-left on every scene.
Voice: Gemini TTS `Charon`, temperature 0.7, recorded per shot (`scripts_in/openai_skydive_segments.json`, workflow `voice-segments.yml`), played at `meta.voiceSpeed: 1.15` (atempo, no pitch shift). Style: a sharp 28-year-old Hyderabadi tech creator telling a friend something amazing he just saw. Curious and quietly excited, not dramatic.
Rules: `docs/TECH_SHORTS_PLAYBOOK.md`, skill `tech-shorts-playbook`, skill `shorts-qa-checklist`, `VOX_MOTION_BIBLE.md`.

## Why v2 (Ramakanth, 15 Dec)

v1 was "informative but people will scroll". v2 is a story with an open loop:

1. **Hook = a visual mystery**, not a number: "this cursor, nobody is holding it". The cursor is already moving on frame 1.
2. **An open loop at 12 s** ("who built it, and why Apple should worry... I'll tell you at the end") pays off at 31 s.
3. **One human story** (Danny Kurtzman) in the middle, where retention usually drops.
4. **One number only** (26X).
5. The CTA question loops back to the mouse from the hook.

## Script

Approved text: `/mnt/project-files/openai_skydive/script_v2.md` (project files). Phonetic TTS (no ASCII digits or English words), one row per shot: `scripts_in/openai_skydive_segments.json`.
One wording fix from v2 for accuracy: "ఒక్క మాటతోనే" (with a single word) became "కేవలం మాటలతోనే" (just by talking). The source says he operated the editor by voice, not with one word.

`meta.hook.payoff`: "OpenAI's new AI clicks around your Mac while you just talk".
`meta.publish.keywords`: `["OpenAI Skydive", "ChatGPT", "AI", "Mac", "Computer use"]`.

## Look (all scenes)

- Template: **`pro_footage_story`** on bright paper backgrounds (`bg.paper`), so frame 1 is bright and nothing is black.
  Each scene is **real cut-out photos** (rembg, 10 px white sticker edge, `float` parallax) with a **giant serif word or number behind the subject** (`big`), plus the two-voice caption (Instrument Serif Italic + Inter SemiBold). That makes it Vox-style and never a plain text slide (R19).
- Palette: paper `#F6F1E8` / `#EAF2FF` (cool tech scenes), accent OpenAI-green-free `#2F6BFF` blue + `#FF5A36` coral for the "Apple tension" beats. Text dark on paper (`caption.dark: true`).
- Motion: expo-out entrances, 70 ms staggers, at most 3 moving groups per shot. The cursor is a cut-out of a real macOS-style pointer photo/scan with a motion trail drawn by `lines[]` (glowing path) so it "moves by itself".
- Transitions: hard cuts on the first word of each line. A `leak` wash (blue `#8FB3FF` to white) only on the 3 section beats (s04 open loop, s07 26X, s09 secret).
- Subscribe: `subscribe` animation at about 22 s on s06, no voice.

## Cut-outs (real photos, background removed)

All from Wikimedia Commons (CC BY / CC BY-SA / public domain), cut with `rembg` into `assets/cutouts/skydive_*.png`. Credits are listed in `assets/cutouts/skydive_credits.json` and in the description.

| Cut-out | Source photo | Used in |
|---|---|---|
| `skydive_macbook.png` | a MacBook Pro photo, open, front view | s01, s02, s03, s07, s11 |
| `skydive_mouse.png` | a computer mouse photo | s01, s08, s12 |
| `skydive_keyboard.png` | an Apple keyboard photo | s08, s12 |
| `skydive_mic.png` | a studio microphone photo | s02, s05, s06 |
| `skydive_iphone.png` | an iPhone photo | s10 |
| `skydive_altman.png` | reuse `assets/cutouts/sing_altman.png` (already cut, already credited) | s11 (small, "OpenAI") |
| `skydive_apple_park.png` | Apple Park aerial or an Apple Store photo | s04, s09 |

There's no free photo of Danny Kurtzman or Ari Weinstein, so **we don't show their faces** and don't fake them. Danny's beat uses the microphone and a video-editor timeline. Ari's team beat uses the app chain (Workflow, Shortcuts, OpenAI) as original pill tags, not lifted logos.

## Shot list

Times are approximate before the voice. Each shot is cut to its own voice segment (+0.15 s tail).

| # | id | Line (Tenglish meaning) | On screen | Big text behind | Caption (serif / sans) | Sound |
|---|---|---|---|---|---|---|
| 1 | s01_hook | "This cursor, nobody's holding it. A person is just talking." | MacBook cut-out, centre. A cursor races across its screen on a glowing path (`lines`), clicking twice (small pulse rings). A mouse cut-out sits beside it, still, with a `NO HANDS` stamp | `NO HANDS` | *nobody* / is touching this | **beat**: soft double click |
| 2 | s02_skydive | "Skydive, released yesterday by OpenAI, watches your screen live and listens" | Mic cut-out left, MacBook right, a voice waveform line flowing from mic to laptop | `SKYDIVE` | *Skydive* / by OpenAI | none |
| 3 | s03_works | "opens apps, types, does the whole job, starts before you finish" | MacBook with a terminal card typing (`terminal`: `open Mail`, `type...`, `done`), tags `APPS` `TYPING` `FILES` popping in | `YOU TALK` | *you talk.* / it clicks. | none |
| 4 | s04_loop | "But if you knew who built it, you'd see why Apple should worry. End lo chepta." | Apple Park cut-out, small, with a big coral `?` stamp. A tiny clock tag ticking `00:30` | `?` | *who* built it? | **beat**: low tension hit + `leak` |
| 5 | s05_danny | "Danny Kurtzman, actor and writer, muscular dystrophy, using a mouse for hours isn't easy" | Mouse cut-out, slightly tilted, with a strike line through it. Tag `DANNY KURTZMAN · ACTOR, WRITER` | `HOURS` | *every click* / is hard | none |
| 6 | s06_gift | "With Skydive he ran video editing software just by talking. 'It's a gift.'" | Mic cut-out + MacBook showing a clean editor timeline (code-built) whose playhead moves with the voice waveform. Quote stamp `"A GIFT"`. Subscribe animation at about 22 s | `GIFT` | *"a gift"* / video editing by voice | none |
| 7 | s07_26x | "In its fastest mode it's 26 times faster than OpenAI's old computer AI" | MacBook cut-out, cursor path drawn very fast | `26X` (huge, blue) | *26 times* / faster | **beat**: one speed riser (the only riser) + `leak` |
| 8 | s08_faster | "'We're now faster than keyboard and mouse,' said its engineer" | Keyboard and mouse cut-outs, with the `strike` treatment over `KEYBOARD + MOUSE` | `FASTER` | *faster than* / keyboard + mouse | none |
| 9 | s09_secret | "The secret: Ari Weinstein's team earlier built an app called Workflow" | Pill tag chain starts: `WORKFLOW` (2014). Apple Park cut-out small in the corner | `SECRET` | *the secret* / Workflow | **beat**: soft reveal chime + `leak` |
| 10 | s10_shortcuts | "Apple bought it and made it Shortcuts, on every iPhone" | iPhone cut-out, chain grows `WORKFLOW → APPLE → SHORTCUTS` | `2017` | *Apple bought it* / now Shortcuts | none |
| 11 | s11_sameteam | "The same team that gave Apple automation built OpenAI's Mac-controlling AI" | MacBook + Altman cut-out (small, right), chain ends `→ OPENAI SKYDIVE` | `SAME TEAM` | *same team* / now OpenAI | none |
| 12 | s12_cta | "Last days for mouse and keyboard? Would you hand your computer to AI?" | Mouse cut-out sliding towards the MacBook, cursor path loops back to the s01 position (loop ending) | `YOUR MOUSE?` | *would you* / hand AI your mouse? | none |

Captions: keywords only, English, never Telugu script.

## Sound

- Music: `palette: "pleasant"`, a light electronic bed at -18 dB under the voice (10-22 dB rule), `cutSfx: "beats"`.
- Beats (4): s01, s04, s07, s09. No whoosh on other cuts. **No alarm in this video.**

## Fact sheet (keep labels accurate)

| Claim | Status | Source |
|---|---|---|
| Skydive launched 14 Dec 2026, a mode in the ChatGPT Mac app that watches the screen and acts while you talk | Fact | MacRumors, TechCrunch (14 Dec) |
| Starts work while you're still describing the task | Fact (OpenAI) | MacRumors |
| Up to 26x faster than existing computer use (Fastest speed) | OpenAI's claim | MacRumors, TechCrunch |
| Danny Kurtzman, actor/writer with muscular dystrophy, operated video editing software by voice, "a gift" | As reported | TechCrunch (single source, so nothing beyond it) |
| "We are now faster than the keyboard and mouse" (Ryan Hileman) | Quote | TechCrunch |
| Ari Weinstein and Conrad Kramer built Sky (acquired by OpenAI) and earlier Workflow, which Apple bought in 2017 and turned into Shortcuts | Fact | MacRumors |
| "Apple should worry" | **Our framing**, not reported. Don't show any Apple statement | n/a |

Sources:
- https://www.macrumors.com/2026/12/14/openai-skydive-real-time-mac-control/
- https://techcrunch.com/2026/12/14/openais-skydive-offers-high-speed-voice-controlled-computer-use/
- https://www.bloomberg.com/news/articles/2026-12-14/openai-s-skydive-will-let-users-control-computers-by-voice-at-human-speed

## Build steps (preview mode first)

1. `voice-segments.yml` with `spec=scripts_in/openai_skydive_segments.json`, `ids=[0..11]`, then concatenate with 0.12 s gaps, atempo 1.15, into `assets/voice/openai_skydive_charon.wav`. Durations set each scene's `durationSec`.
2. Cut-outs: download the Wikimedia photos, `rembg` and sticker edge, saved under `assets/cutouts/skydive_*.png`.
3. Storyboard `videos/openai_skydive/storyboard.json` (all `pro_footage_story`), then `python3 scripts/preflight.py` and `node scripts/validate_storyboard.mjs` with 0 errors.
4. **Preview at half size** (`--preview`, from PR #3), then `final_gate.py videos/openai_skydive/delivery.json --preview <mp4>` must pass. Show it with one contact sheet.
5. After "go" on the preview, render the full-size final once (voice and cut-outs from cache), then the final gate writes `QA_PASS.json` and `yt_studio_checklist.md`.

## QA before showing the preview

- Frame 0 at full size: bright, complete, the cursor already moving, no fade.
- One 320 px contact sheet (0, 0.5, 1, 2, 3 s, then every 3 s): no plain text frames, no glitches, no clipped cut-outs, no Telugu script.
- SFX only on the 4 beats. Music 10-22 dB under the voice.

## As built (preview v1, 15 Dec 2026)

Builder: `tools/openai_skydive/make_storyboard.py` (storyboard archived in `storyboards_archive/openai_skydive.json`). Preview gate passed (`final_gate.py --preview`, 0 errors).

Changes from the plan above, forced by the gate or by the photos available:
- **Templates:** `pro_cutout_stage` for every shot except s07 (`pro_footage_story` with the subscribe animation). The style map allows it as a fallback for every line, while `pro_footage_story` failed the style map on the quote, secret, deal and app-flow lines.
- **One picture per shot** (repeat check). s01 and s12 share the MacBook and mouse as the loop-back. The pictures by shot: s01 MacBook Pro 16 with our desktop screen plus a wired mouse, s02 AKG C214 mic, s03 MacBook Pro 13 with our "Listening" screen, s04 Apple Park photo card, s05 pocket stopwatch ("HOURS"), s06 MacBook Pro 16 with our editor screen, s07 Hanhart stopwatch, s08 wireless mouse, s09 iPhone 13 Pro back ("Workflow" was an iPhone app), s10 iPhone 13 Pro and Pro Max, s11 Sam Altman (Village Global, CC BY 2.0; labelled "OpenAI CEO", not as a team member), s12 loop.
- **Laptop screens** are our own generic UI illustrations, warped into the photo's screen. No real app UI or logos are copied. The cursor is our own drawing.
- **Voice:** one Charon take, split with `tools/voice_prep.py` at 1.15x. Two long pauses in lines 4 and 5 were squeezed (gate: no gap over 0.35 s). Scene cuts are quantised to whole frames, so the picture never drifts from the voice.
- **Music:** `"music": "auto"` synth bed at `musicDb: -2`. The stitcher's sidechain ducking takes about 8 dB more, which lands it in the 10-22 dB window. At -18 it measured 32 dB under the voice, which is inaudible.
- Rendered with `REMOTION_BROWSER=$CHROME_PATH` in the cloud container (remotion.media is blocked there).
