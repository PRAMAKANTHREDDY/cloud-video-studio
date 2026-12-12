# Editing guide: AI awareness long video, intro (AI vs US #1)

Status: script approved by Ramakanth (12 Dec 2026, his own Telugu opening + one added line). Storyboard v2 approved with one change (last shot: people going to work, not the child). Build approved ("start making the video now").

- Format: 16:9, 1920x1080, 30 fps, ~52 s, intro of the 12-minute long video.
- Voice: Charon, one Gemini TTS call per line (`scripts_in/ai_awareness_intro_segments.json`, workflow `voice-segments.yml`). Shot cuts land on the voice (segment starts).
- Look: Johnny Harris / Vox documentary. Warm paper (`#f3ead6` + `assets/images/paper_texture.png` at 18%), film grain, vignette, Anton for big type, Permanent Marker for red hand notes, Oswald for labels. Real photos only, cut out with rembg (isnet-general-use), white sticker outline, drop shadow, parallax. Big word or number always **behind** the subject. Small red `AI vs US #1` series tag top-left on every shot (playbook section 9).
- On screen: English keywords only, never Telugu script.
- Photos: Wikimedia Commons, free licences only, fetched with `media-candidates.yml` (`media_lists/ai_awareness_*.json`). Credits go in the description.

Skills used: `vox-explainer` (paper, grain, motion on twos for hand-drawn marks), `cut-styles` (text match cut / shape match: wheel → wafer), `motion-effects` (masked type, parallax), `tech-shorts-playbook` (bright first frame, sound only on key beats, one alarm max), `shorts-qa-checklist` (frame check before preview).

## Shot by shot

| # | VO (segment) | Visual | Motion | Sound |
|---|---|---|---|---|
| 1 | seg 0: "నిప్పు తర్వాత... చక్రం!" | Bright paper. Real red wooden spoke wheel (Commons "Houten spaakwiel", CC BY-SA 4.0), `THE WHEEL` behind, FIRE polaroid (campfire photo) taped left, `~3500 BC` red marker. | Frame 1 complete and moving (wheel already spinning, slow push-in). Polaroid slaps in at "నిప్పు", red arcs draw on at "చక్రం". | Low drum hit on "చక్రం" **[HIT]** |
| 2 | seg 1: "ఆ ఒక్క సృష్టితో..." | Bullock cart cut-out (Harnai bullock cart, CC BY 3.0), `LIFE CHANGED` behind. | The wheel from shot 1 scales down onto the cart's back wheel (position match), cart slides in from left, speed lines. | bed only |
| 3 | (music) | Cart wheel → steam-train wheel morph, outline `18` / solid `30`. | Wheel keeps spinning; a light ring wipes cart → train (radial split). | soft tick |
| 4 | (music) | Mysore NBL steam loco cut-out, `STEAM` behind, `1830s · India 1853`. | Train wheel pulls back into the loco, loco slides across with parallax. | soft tick |
| 5 | (music) | Train wheel → Model T wheel, then the 1908 Model T cut-out, `1908` behind. | Morph ring, car drives in. | soft tick |
| 6 | (music) | Modern alloy wheel, `TODAY` behind, blue motion arcs, cool grey bg. | Fastest spin, arcs rotate. | riser into shot 7 |
| 7 | seg 2: "కానీ ఇప్పుడు... అదే ఏఐ!" | Dark data-centre hallway (Amravati data centre), real 12-inch silicon wafer (CC BY-SA 3.0) as the new "wheel", giant glowing `AI` behind, `the next wheel` note. | Alloy wheel ghost spins down and the wafer takes its place (shape match cut), light sweep across. | Bass drop on "ఏఐ" **[HIT]** |
| 8 | seg 3: "నచ్చినా నచ్చకపోయినా..." | Graph paper, red line from 0 → vertical, cart / loco / Model T crawl along it, chip at the top. `FASTER THAN EXPECTED`. | Line draws left to right, then shoots up; small objects ride the line. | bed |
| 9 | seg 4: "మంచికా కీడుకా..." | Corkboard: Sam Altman, Geoffrey Hinton, Elon Musk high-res cut-outs, red string, giant red `?` behind, clippings `GOOD FOR US?` / `...OR DANGEROUS?`. | Cut-outs pin in one by one, string draws, slow push. | bed |
| 10 | seg 5: "5–10 సంవత్సరాల్లో..." | `2026` → `2036`, TOCABI humanoid robot cut-out, `5–10 YEARS` caption. | Robot walks across (parallax), arrow draws, 2036 slams in. | ticking clock bed |
| 11 | seg 6: "ఇప్పటికే జరుగుతున్నాయి" | Black-and-white Kolkata street, man on phone cut-out, blue scan band revealing `FEED RANKED BY AI ✓` etc. | Scan band sweeps left to right; list ticks on. | bed |
| 12 | seg 7: "మీకు కనిపించట్లేదు అంతే." | Giant eye macro, `YOU CAN'T SEE IT` on a black bar, redaction bars. | Hard cut, bars slam in. | music cuts out (silence) |
| 13 | seg 8: "మనం సిద్ధంగా ఉన్నామా?" | Bright paper again, real commuters going to work cut-out, `ARE WE / READY?` behind them. | Slow push-in on the people, words stamp in. Then channel intro. | final hit + tail |

Rules checked: bright first frame (luma ≥ 95), no black/fade frames in 0-3 s, sound only on the 3 marked hits, no alarm in the intro, no Telugu script on screen.

## Build

Frames are HTML pages driven by `window.seek(t)`, captured with Playwright + Chrome, encoded with ffmpeg (H.264, yuv420p, 30 fps), mixed with the Charon segments and a procedural music bed (original, generated in code). Source and photo credits: `media_lists/ai_awareness_*.json` + the candidate workflow manifest.
