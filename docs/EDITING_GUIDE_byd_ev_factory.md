# BYD EV factory — editing guide

Status: approved script and build style. Format 1080x1920, 30 fps, approximately 50 seconds.

## Voice

- Gemini TTS, Charon, one whole-script take.
- Brisk natural Telangana / Hyderabadi creator pacing.
- `meta.voiceSpeed: 1.15` only when the voice is already 1.15x through the approved pipeline.
- Never Edge-TTS, pitch-shift, or stitch separate Charon takes.
- No Whisper captions in Telugu. Use `captions.mode: "keywords"` with English or Tenglish only.

## Visual language

Use premium mixed-media Vox / editorial motion:

- Frame 1 is a bright, complete EV-factory visual with immediate payoff: `>70% MADE IN CHINA`.
- Real uploaded aerial and robotic footage must lead the hook, factory, and automation beats.
- Use warm paper, halftone, bold red/yellow/ink accents, sticker cutouts, and hard offset shadows.
- Use no plain-text slides, full-screen gradients, stock filler, or repeated static cards.
- One main motion system per beat, with expo-out entrances and 2-3 second picture changes.
- No Telugu script on screen.

## Shot plan

| Time | Narration beat | Visual |
|---|---|---|
| 0-5 s | Three out of every four EVs are made in China | BYD factory aerial video; fast camera push to EV staging lots; large EV leader number |
| 5-12 s | Last year China made 1.6 crore EV cars | Animated 16,000,000 odometer, then 30 / MIN clock and EV ticks |
| 12-21 s | BYD Zhengzhou mega-factory is larger than Chandigarh | Aerial/factory reveal; 130 KM2 versus 114 KM2 comparison; animated map/zone outlines |
| 21-31 s | 545,000 cars and 60,000 workers | Drone-style staging-lot crossfade; 545,000 counter; 60,000 worker grid |
| 31-38 s | Thousands of robots run around the clock | Robotic assembly close-up and AGV automation; 24/7 AUTOMATION stamp |
| 38-46 s | China exported more than 2.5 million EV cars | Ro-Ro ship footage or carrier equivalent; export route lines and 2.5M+ -> 2X |
| 46-50 s | China leads the global automotive market | Opening aerial callback, strong global leader payoff, loop-ready ending |

## Local media

Pin these first:

- `assets/BYD/BYD_factory_aerial_view_09283f40.mp4`
- `assets/BYD/Robotic_arms_assembling_electric…_2a32d3e1.mp4`
- `assets/BYD/gemini_generated_video.mp4`
- `assets/BYD/Electric_vehicle_manufacturing_c…_118bfb63.png`
- `assets/BYD/Electric_vehicle_manufacturing_c…_b24e3dbc.png`
- `assets/BYD/Gemini_Generated_Image.png`
- `assets/BYD/pexels-bylukemiller-24589301.jpg`

Use the exact uploaded filenames. Ellipses shown by Windows globbing must not be replaced with guessed names.

## Missing media

Factory-to-scale map, worker close-ups, and Ro-Ro/export footage may come from hand-approved public media sources. The user is responsible for confirming the final factual labels and source claims.

## Sound

- Pleasant or intense bed, 10-22 dB under voice.
- Beats only for the opening reveal, 16-million counter, factory scale, automation, export route, and final payoff.
- At most one alarm.

## QA

- Run `python scripts/preflight.py <storyboard.json>`
- Run `node scripts/validate_storyboard.mjs <storyboard.json>`
- Run `cd engines/remotion && npx tsc --noEmit`
- Run `python scripts/final_gate.py videos/byd_ev_factory/delivery.json --preview <preview.mp4>`
- Inspect one compact preview contact sheet.
- Render final only after the user says go on the preview.
