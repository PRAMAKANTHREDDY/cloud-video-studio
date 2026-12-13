# AI hacked a 1994 Jeep: editing guide

Status (13 Dec 2026): script v2 approved by Ramakanth ("go"). This guide is the build plan. **Never upload to YouTube.**

Format 1080x1920, 30 fps, about 50 s. Small series tag `AI DID WHAT? #1` top-left on every scene (playbook section 9).
Voice: Gemini TTS `Charon`, one take (`TELUGU_VOICE_GUIDE.md`), temperature 0.7, `meta.voiceSpeed: 1.15` (channel default; the first draft of this guide said 1.0). Style: a sharp 28-year-old Hyderabadi tech creator telling a friend a story he can't believe is real. Amused and impressed, not dramatic.
Rules: `docs/TECH_SHORTS_PLAYBOOK.md` and skill `tech-shorts-playbook`, plus Ramakanth's notes for this video (below).

## Ramakanth's notes for this video (13 Dec)

1. **Look like the reference, not like the Smart TV Short.** Reference: Vaibhav Sisinty, "Germany Just Turned Live Cockroaches Into Military Spy Drones" (youtube.com/shorts/vIr8rrD5XI0). The Smart TV Short (flat clip-art icons on a blue gradient) got 1.1K views. Don't repeat that look.
2. **Real footage from Muhammad Zulali's own videos.** About 15 s in total, cut into 2-4 s pieces under our voice, never his audio, never one unbroken 15 s chunk. Credit it on screen and in the description.
3. **Subscribe ask = an on-screen animation in the middle (about 24 s), never in the voice.**
4. Good background music, good transitions.

## What we take from the reference (studied frame by frame)

| Reference does | We do |
|---|---|
| Real footage fills the frame most of the time, with a warm, filmic grade (soft contrast, warm highlights, light vignette, fine grain) | `pro_footage_story`: full-bleed footage, `grade: "warm"`, a slow push-in (3-6%) on every shot |
| Elegant mixed type: an *italic serif* phrase plus a clean sans phrase ("*live cockroaches* / into spy drones"), white, soft shadow, small to medium, centred in the lower-middle | Captions in the same two-voice style: **Instrument Serif Italic** for the emotional word, **Inter SemiBold** for the plain words. Big enough for a phone: serif 96-120 px, sans 56-64 px. Words rise in with a blur-to-sharp, 70 ms stagger. **No yellow block captions, no 8 px outlines** in this video |
| Warm light-leak colour washes (peach / pink) as the transition into a new section | `leak` transition on the 5 beats only (peach `#FFB38A` → pink `#FF7AA2`, 10 frames, screen blend). Never black, so it's also safe in the first 3 s. Everything else is a hard cut on the word |
| A real news headline shown as proof | `pro_newspaper`-style proof card: the MotorBiscuit headline, `web_screenshot` in CI, marker on "32-Year-Old Jeep" |
| Creator on camera in the bottom half | We are faceless: footage gets the whole frame instead |
| Cinematic music bed under a fast voice, no whooshes on every cut | A real track (below), ducked under the voice, with hits on beats only |

Channel rules still apply: payoff in line 1 and frame 1, bright first frame, no Telugu script on screen, real cut-outs with the big number behind the subject (Vox), at most 3 moving groups per shot.

## Script (approved v2; TTS version is phonetic)

Approved text: `/mnt/project-files/jeep_ai/script_v2.md` (project files). One-take TTS spec: `scripts_in/jeep_ai_onetake.json`. Segments (one row per shot): `scripts_in/jeep_ai_segments.json`. Mid-sentence cuts use reference takes (`--ref`), so the approved wording stays as written.

`meta.hook.payoff`: "AI hacked a 32-year-old Jeep's computer and got it through the pollution test".
`meta.publish.keywords`: `["Claude Code", "AI", "Jeep Cherokee", "Codex", "Arduino"]`.

## Footage map (source: Muhammad Zulali, "Claude reverse engineered my 32-year-old Jeep. Then it started controlling it.", youtube.com/watch?v=WPj3aQ-xxpI, and the follow-up "Claude built my 1994 Jeep a brain. Now any AI can use it.", youtube.com/watch?v=txfds2ITta8)

Downloaded on Ramakanth's PC into `media/jeep_ai_src/` (git-ignored), cut into `assets/footage/jeep_ai/*.mp4` (muted, 1080 wide, 2-4 s). Times below come from scouting and are refined after download.

| Clip | Source time | What it shows | Used in |
|---|---|---|---|
| F1 `jeep_hero` | main 0:58-1:02 | The Jeep, hood up, in a lit garage | 2, 17 |
| F2 `zulali_jeep` | main 0:02-0:05 | Zulali standing at the open hood | 3 |
| F3 `engine_bay` | main 7:46-7:50 | Engine bay close-up | 4 |
| F4 `wires` | main 2:28-2:32 | The diagnostic wires and connector | 6, 14 |
| F5 `breadboard` | main 0:28-0:32 / 10:28-10:32 | Arduino Nano on the breadboard, wired to the car | 9 |
| F6 `live_data` | main 3:58-4:02 | Laptop screen, live "Engine speed / Vehicle speed" lines | 10 |
| F7 `ecu_board` | main 1:28-1:31, 8:28-8:31 | The ECU circuit board, chips close-up | 12, 13 |
| F8 `brain` | brain video (picked after download) | The AI brain box / wipers or lights moving | 16 |

Total footage on screen: about 15 s (the rest are cut-out stages built from stills of the same footage).

Cut-outs (`rembg` + 10 px white sticker edge, from stills of the footage): `jeep_cutout.png` (F1), `arduino_cutout.png` (F5), `ecu_cutout.png` (F7). Background-removed stills, never the person (no person cut-out needed).

## Shot list

Times are approximate. Each shot starts on its own first word (anchor = first Telugu word of the segment).

| # | Time | Line (anchor) | Template | On screen | Text (serif / sans) | Sound |
|---|---|---|---|---|---|---|
| 1 | 0.0-2.6 | కాలిఫోర్నియాలో ఒకతను | `pro_cutout_stage`, bright cream paper `#F4EEE6` | Frame 1 complete: the Jeep cut-out (F1 still) centred, a giant italic serif **1994** behind it in warm orange, slow push-in from frame 1. A small "AI" chip slides in beside the hood at 1.2 s | *AI hacked* / THIS 1994 JEEP | **beat**: soft hit on frame 1 |
| 2 | 2.6-5.0 | ఆ ఏఐ ఏకంగా | `pro_footage_story` F1 | Real footage of the Jeep, warm grade. At "పాస్" a green **PASSED** stamp lands (rotated -6°) | *its own computer* / HACKED BY AI | stamp thud on PASSED |
| 3 | 5.0-8.4 | అమెరికాకు చెందిన | footage F2 | Zulali at the hood. Small name tag bottom-left: `Muhammad Zulali · California` | *Muhammad Zulali* / 1994 JEEP CHEROKEE | none |
| 4 | 8.4-10.4 | ఆ జీప్ పొల్యూషన్ | footage F3 | Engine bay. Three small red `FAIL` stamps land one after another (0.25 s apart) in the top third | *failed* / AGAIN AND AGAIN | none |
| 5 | 10.4-12.8 | దాన్ని ఒక్కోసారి | `pro_cutout_stage`, cream | Jeep cut-out small and low; giant serif **$100** behind it, a "× every try" tag under it | *$100* / EVERY TRY | none |
| 6 | 12.8-16.0 | పైగా ఈ కారు | footage F4 | The wires. A modern scanner tag `OBD-II scanner` slides in and gets a red X; label `1994 = no OBD-II port` | *no scanner* / CAN READ IT | none |
| 7 | 16.0-17.6 | అందుకే ఆయన | footage F6 (blurred 12 px, darkened 35%) + code-built terminal card | A clean terminal card types `> claude` and one line: `read the wiring manual. find the protocol.` | *so he asked* / CLAUDE CODE | **beat**: leak transition in |
| 8 | 17.6-20.6 | అది కారు వైరింగ్ | footage F4 → F7 (1.5 s each) | Wiring, then the board. A chip with `SCI · 1990s protocol` pins to the connector | *a 1990s language* / SCI PROTOCOL | none |
| 9 | 20.6-23.2 | కేవలం మూడు డాలర్ల | `pro_cutout_stage`, cream | Arduino cut-out (F5 still) centre, giant serif **$3** behind it; two thin lines draw from it to a Jeep icon (left) and a laptop icon (right), both small cut-outs | *a $3* / ARDUINO TRANSLATOR | none |
| 10 | 23.2-26.0 | దాంతో ఏ స్కానర్ | footage F6 | The real live-data screen. Lines scroll. Soft glow on "Engine speed" | *for the first time* / THE JEEP TALKED | **beat**: soft chime |
| 10b | 24.0-26.0 (overlay) | (no voice) | `subscribe_pill` overlay on shot 10 | Top area: a white pill slides down, `Subscribe` + bell, a cursor taps it, it turns to `Subscribed ✓`, then slides away. 2 s, no sound except a tiny click | — | tiny click |
| 11 | 26.0-29.0 | ఇక్కడే ట్విస్ట్ | footage F6 (freeze-frame, punch-in 1.3x) | A `+22% fuel` reading gets a red strike and flips to `-22%` | *the online tool was* / WRONG | **beat**: leak transition (intense colour: red-orange) |
| 12 | 29.0-31.4 | ఈసీయూ లోని | `pro_cutout_stage`, dark warm `#1A1410` (after 3 s, so allowed) | ECU cut-out (F7 still) centre, giant serif **32 KB** behind it; a thin stream of hex bytes flows out of the chip to the right | *copied* / THE WHOLE 32 KB | none |
| 13 | 31.4-34.0 | కానీ ఆ చిప్ | footage F7 | Board close-up. A calendar tag `Made: Dec 1993`, then `4 months too early` | *4 months* / TOO OLD TO REPROGRAM | none |
| 14 | 34.0-38.4 | దాంతో కోడెక్స్ | footage F4 | Three wires glow one by one (drawn SVG lines over the footage); a small code block travels along them into the ECU; `EEPROM ✓ saved` tag | *so Codex* / SNUCK CODE IN | none |
| 15 | 38.4-42.0 | ఫలితం? | `pro_cutout_stage`, bright cream | Jeep cut-out, giant serif **$15** behind it, big green **PASSED** stamp | *passed* / FOR JUST $15 | **beat**: leak + stamp |
| 16 | 42.0-46.0 | ఇప్పుడు దానికి | footage F8 | The AI brain footage. Three small tags pop in on the words: `WIPERS`, `LIGHTS`, `FUEL` | *any AI* / CAN CONTROL IT | none |
| 17 | 46.0-50.0 | కానీ నిజాయితీగా | `pro_cutout_stage`, cream | Jeep cut-out with the **1994** behind it again (same as frame 1, so the loop is clean). `GENIUS` (green) and `DANGER?` (red) swing in either side | *genius or* / DANGER? | none |

On-screen credit on every footage shot, bottom-right, 26 px, 70% white: `Footage: Muhammad Zulali / YouTube`.

## New template: `pro_footage_story` (engines/remotion/src/pro/FootageStory.tsx)

- Full-bleed `OffthreadVideo` (muted), `focusX` / `focusY` crop for 16:9 → 9:16, `startSec`, optional `freezeAt` and `punch`.
- `grade`: `warm` = contrast 1.06, saturate 1.08, sepia 0.08, warm highlight overlay, vignette 0.35, fine grain (static SVG noise, no animated gradients).
- Slow push-in 1.00 → 1.05 across the shot (`EASE_IN_OUT`).
- `words`: list of `{ text, font: "serif" | "sans", at }` rendered as one centred two-voice caption, rising in with a blur-to-sharp (expo-out, 0.45 s, 70 ms stagger), soft shadow `0 6px 24px rgba(0,0,0,0.45)`.
- `tags` (small pills), `stamps` (FAIL / PASSED), `strike` (number flip), `lines` (SVG wire glow), `credit`.
- `leak`: `"in" | "out" | "both"`, `leakColors`: 10-frame warm light-leak wash (screen blend) at the cut. Used on beats only.
- `subscribe`: `{ at, dur }` draws the subscribe pill animation over the shot.
- All sizes from `useLayout()`, all motion from `core/motion.ts`.

Fonts added: `@fontsource/instrument-serif` (400 + italic) and `@fontsource/inter` (600, 700), loaded in `core/fonts.ts`.

## Sound

- Music: real track, not the generated bed. First pick: "Documentary - Technology" (Pixabay, modern pulse, about 2:30), downloaded in CI, cut to start on a downbeat at 0.0 s, `musicDb: -17`, ducked under the voice. Pixabay tracks can carry Content ID; a claim on a Short only shares revenue, and the licence lets us clear it. Swap the track in `meta.sound.music` if Ramakanth prefers another.
- Beats (5): shots 1, 7, 10, 11, 15. Hits from the `pleasant` palette, except shot 11 (`intense`, a sub drop). No alarm in this video.
- Every other cut is silent.

## Media and credits

- Footage: Muhammad Zulali's YouTube videos, short muted clips under our commentary, credited on screen and in the description. About 15 s total.
- Proof card: MotorBiscuit article (13 Nov 2026), `web_screenshot` in CI.
- No logos as hero images. Claude / Codex appear only as text in the terminal card.

## Fact sheet (keep on-screen labels accurate)

| Claim | Source |
|---|---|
| 1994 Jeep Cherokee failed California smog test (high NOx at 25 mph) | MotorBiscuit 13 Nov 2026; FourWeekMBA |
| About $100 per test | FourWeekMBA |
| Car predates OBD-II; Claude Code found the SCI protocol; $3 Arduino Nano as translator | MotorBiscuit; FourWeekMBA |
| Online tool had the formula backward (+22% was really -22%) | MotorBiscuit |
| Claude copied the 32 KB program; ECU made Dec 1993, about 4 months before reprogrammable versions | MotorBiscuit; FourWeekMBA |
| Codex sent a small program over three diagnostic wires and stored it in EEPROM | MotorBiscuit; FourWeekMBA |
| Passed; parts about $15 (xj-scanner repo parts list) | FourWeekMBA |
| AI brain: wipers, lights, fuel; any AI via an MCP server | Tom's Hardware 4 Dec 2026 |
| The pass rests on Zulali's own video; changing emission software can break California's anti-tampering law | FourWeekMBA (not claimed on screen as advice) |

## QA before any preview

1. `node scripts/validate_storyboard.mjs` (no R17 / R18 / R19 / R20 errors) and `cd engines/remotion && npx tsc --noEmit`.
2. `tools/voice_prep.py` passes (no misplaced cut).
3. After render: `scripts/qa_video.py` with no `hook`, `glitch` or `sound` error. Frame 0 at full size: bright, complete.
4. Contact sheet, one frame every 0.5 s. Look at every frame for broken frames, cut-off text, captions over a subject.
5. Side by side with 3 frames of the reference: if ours looks busier or flatter, simplify first.
6. `title_and_description.txt`: one title, one description, `scripts/check_publish_text.py` passes.
