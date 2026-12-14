# AI DID WHAT? #3: Claude removed the ads from his parents' TV — editing guide

Status (14 Dec 2026): script v1 approved by Ramakanth ("go ahead, use good clear real looking footage"). This guide is the build plan. **Never upload to YouTube.**

Format 1080x1920, 30 fps, about 48 s. Small series tag `AI DID WHAT? #3` top-left on every scene.
Voice: Gemini TTS `Charon`, ONE take (`scripts_in/ai_tv_hack_onetake.json`, temperature 0.7), plus single-line reference takes (`scripts_in/ai_tv_hack_segments.json`) so every shot starts on its own first word. Split with `tools/voice_prep.py take.wav scripts_in/ai_tv_hack_segments.json OUT --speed 1.15 --ref REFDIR`.
Rules: `AGENTS.md` (final gate, style map), `docs/TECH_SHORTS_PLAYBOOK.md`, skill `tech-shorts-playbook`, `shorts-qa-checklist`.
Look: the same look as the Jeep Short (`docs/EDITING_GUIDE_jeep_ai.md`): bright cream paper (`#F4EEE6`) with real cut-outs and a giant italic serif number behind them, alternating with full-bleed real photos and footage in a warm grade, two-voice captions (Instrument Serif Italic + Inter SemiBold), and warm light-leak transitions on beats only. **Not** the flat clip-art / blue-gradient look of the Smart TV Short (hidden_cost_01).

Approved text: `/mnt/project-files/ai_tv_hack/script_v1.md` (project files). The TTS version is phonetic (numbers and English words in Telugu script). The approved wording is unchanged.

`meta.hook.payoff`: "AI deleted 25 junk apps from his parents' TV using just the model number".
`meta.publish.keywords`: `["Claude Code", "AI", "Smart TV", "CleanYourTV", "Android TV"]`.

## Real media (all real photos of real TVs, no stock)

| Key | File | What it shows | Licence / credit |
|---|---|---|---|
| R1 `stock_home` | Gathin23/cleanyourtv `docs/stock-home.jpg` | Photo of the parents' TV before: a sponsored banner at the top of the stock home screen | MIT, "Photo: Gathin / CleanYourTV" |
| R2 `new_home` | `docs/new-home.jpg` | The same TV after: clean home with Netflix, Prime Video, YouTube, JioHotstar | MIT |
| R3 `before_after` | `docs/stock-vs-new-side.jpg` | Before → after side by side | MIT |
| R4 `netflix_focus` | `docs/focus-2-up-netflix.png` | Screen capture of the new launcher | MIT |
| R5 `card` | `docs/card.jpg` | Project card: 548 models, 149 brands (today's numbers; we only say the dated 300 / 86) | MIT |
| R6 `samsung_before` | victaphu/glass-home-samsung-tv `docs/screenshots/on-tv/07-samsung-home-before.jpg` | Photo of the Samsung TV's stock Tizen home | MIT, "Photo: Glass Home / victaphu" |
| R7 `samsung_after` | `docs/screenshots/on-tv/01-app-moraine-lake.jpg`, `02-app-aurora.jpg` | Photos of the same Samsung TV after: wallpaper + glass dock | MIT |
| R8 `glass_home` | `docs/screenshots/home.png` | Screen capture of Glass Home | MIT |
| X1 `doooyle_speed` | X post by Ryan Doyle (@doooyle), 17 Oct 2026 | Video: his TV menus flying after Claude removed the bloatware | short muted clips, credit "Video: @doooyle / X" |
| X2 `gathint` | X post by Gathin (@gathint), 17 Oct 2026 | His original post's photos | credit "@gathint / X" |

X1 / X2 are fetched only if Ramakanth approves the CI download (see the thread). Without them, shots 7 and 9 use R1 / R2 / R3 with a slow push-in and parallax; the plan below marks the swap.

Cut-outs (`rembg` + 10 px white sticker edge): `tv_before.png` (the TV from R1, perspective kept), `tv_after.png` (from R2), `tv_samsung.png` (from R6). An original phone frame (drawn in code, no brand) holding the R6 photo for the "phone as eyes" beat. No person cut-outs (nobody is shown).

## Shot list

Each shot starts on its own first word (segment id = voice line). Style numbers come from `docs/STYLE_MAP.md` beat types: number → cut-out stage with big number behind; footage → `pro_footage_story`; AI chat / code → terminal card.

| # | Segment | Template | On screen | Caption (serif / sans) | Sound |
|---|---|---|---|---|---|
| 1 | s01_hook | `pro_footage_story`, paper | Frame 1 complete and bright: `tv_before` cut-out centred, giant orange serif **25** behind it, slow push-in. A small red `AD` tag on the TV's banner at 0.4 s | *AI hacked* / THIS TV | **beat**: soft hit on frame 1 |
| 2 | s02_payoff | paper | Same stage, `tv_after` replaces `tv_before` (pop), green stamp **25 APPS DELETED** | *now it looks like* / AN APPLE TV | none |
| 3 | s03_gathin | R1 full-bleed | Real photo of the parents' TV. Tag `Gathin · his parents' Xiaomi TV` | *his parents'* / XIAOMI TV | none |
| 4 | s04_ad | R1, punch-in 1.6x on the sponsored banner | Red tag `SPONSORED` on the banner | *an ad* / BEFORE NETFLIX | none |
| 5 | s05_slow | R1, darker, push-in | Tags `apps nobody uses` / `slow` pop in | *slow.* / BLOATED. | none |
| 6 | s06_us | paper | `tv_before` cut-out, giant serif **YOU?** behind | *sound familiar?* / YOUR TV TOO | none |
| 7 | s07_claude | R1 blurred 14 px + terminal card | Terminal types `> claude` / `here's my TV model. remove the ads.` | *so he asked* / CLAUDE CODE | **beat**: leak in |
| 8 | s08_wifi | R1 → X1 if fetched | Tags `found on Wi-Fi` then `25 packages removed` (red counter style) | *25 packages* / GONE, ONE BY ONE | none |
| 9 | s09_home | R2 full-bleed (X1 clip if fetched) | The clean home screen | *a new home screen* / NO ADS | none |
| 10 | s10_views | R3 before / after | Giant serif **8.6M** over the top, tag `"looks like an Apple TV now"` | *8.6 million* / VIEWS | none |
| 11 | s11_twist | paper (dark warm `#1A1410`, after 3 s so allowed) | `tv_samsung` cut-out, giant serif **?** behind | *plot twist* | **beat**: leak, intense colours |
| 12 | s12_samsung | R6 full-bleed | Tag `Samsung · Tizen` + red `not Android` | *this trick* / DIDN'T WORK | none |
| 13 | s13_eyes | paper | Original phone frame (drawn) holding R6, giant serif **EYES** behind it, a camera-shutter flash on the phone | *a phone camera* / AS ITS EYES | none |
| 14 | s14_control | R7 (moraine lake → aurora at half way) | Real Samsung TV after. Tag `checked every change` | *it redesigned* / THE WHOLE TV | none |
| 15 | s15_stars | paper | `tv_after` cut-out, giant green serif **41,000** behind | *41,000 stars* / IN 10 DAYS | **beat**: leak + soft chime |
| 16 | s15b_subscribe (overlay on 15/16) | `subscribe` pill animation, no voice | — | — | tiny click |
| 16 | s16_models | R5 card / R4 | Giant serif **300** and tag `about 15 min per TV` | *300 TV models* / 86 BRANDS | none |
| 17 | s17_dead | R1 darkened 45% | Red stamp **BRICKED** | *some TVs* / DIED TRYING | none (no alarm in this video) |
| 18 | s18_cta | paper | Same stage as frame 1 (`tv_before`, giant **25**), so the loop is clean; `YES` (green) and `NO WAY` (red) swing in | *would you let AI* / HACK YOUR TV? | none |

Credits on screen, bottom-right, 26 px, 70% white: `Photos: Gathin / CleanYourTV (MIT)` on R1-R5 shots, `Photos: Glass Home / victaphu (MIT)` on R6-R8, `Video: @doooyle / X` on X1.

## Sound

- Music: a real, calm modern-tech bed ducked under the voice (music 10-22 dB under voice, `musicDb` about -18). If no licensed track can be fetched, the studio's generated bed is used and noted in the delivery message.
- Beats (4): shots 1, 7, 11, 15. Pleasant palette, shot 11 intense (sub drop). No alarm.
- Every other cut is silent.

## Fact sheet (labels must match)

| Claim | Source |
|---|---|
| Gathin's parents' Xiaomi TV showed a sponsored ad before Netflix; he gave Claude Code the model number; it found the TV on Wi-Fi, removed 25 Xiaomi packages, wrote a new launcher; posted 17 Oct 2026, "looks like an Apple TV now" | TechCrunch 19 Oct; 404 Media 20 Oct; Cybernews 27 Oct |
| 8.6M views; 41,000+ GitHub stars in under 10 days; about 15 minutes | Cybernews 27 Oct |
| About 300 TV models, 86 brands (v3.0) | Wccftech 26 Oct |
| Samsung TV runs Tizen, ADB didn't work; Claude used a phone camera to see the screen and check its changes | Gadget Review 27 Oct; Teknoblog 25 Oct; victaphu/glass-home-samsung-tv |
| Some users bricked a TV trying | TechCrunch 19 Oct (linked user post) |

Not claimed: Gathin's nationality; Xiaomi app names; that it is safe to copy (the CTA warns it can brick a TV).

## QA before any preview

1. `node scripts/validate_storyboard.mjs` and `cd engines/remotion && npx tsc --noEmit`.
2. `tools/voice_prep.py` passes (no misplaced cut).
3. After render: `scripts/qa_video.py` with no `hook`, `glitch` or `sound` error. Frame 0 at full size: bright, complete.
4. Contact sheet, one frame every 0.5 s; check every frame (cut-off text, captions over a subject, credits readable).
5. `title_and_description.txt` passes `scripts/check_publish_text.py`; final passes `scripts/final_gate.py`.
