# SpaceX AI data centres in space: editing guide (3D-first)

Status: script approved by Ramakanth (Gemini-checked, 3 edits applied). Silent preview v1 built. **No voiced render until Ramakanth says go. Never upload to YouTube.**

Format 1080x1920, 30 fps, about 58 s. Voice: Gemini TTS `Charon`, same style prompt as earlier Shorts (TELUGU_VOICE_GUIDE.md), no pitch shift. In `meta.tts.script` only, write numbers and acronyms phonetically (పది లక్షలు, వంద రెట్లు, ఏఐ, చాట్‌జీపీటీ, స్పేస్‌ఎక్స్, ఇరవై నాలుగు గంటలు). On screen, keep 10 లక్షలు, 100X, AI, 24/7.

## Final script (do not change)

1. భూమి మీద కరెంటు, నీళ్లు సరిపోవట్లేదని… ఎలాన్ మస్క్ ఏకంగా స్పేస్లోనే AI డేటా సెంటర్ కట్టేస్తున్నాడు!
2. అదీ ఒకటో రెండో కాదు — ఏకంగా 10 లక్షల శాటిలైట్లతో! ఇప్పుడు ఆకాశంలో ఉన్న మొత్తం శాటిలైట్లకంటే దాదాపు 100 రెట్లు! దీనికి అమెరికా గవర్నమెంట్ కూడా గ్రీన్ సిగ్నల్ ఇచ్చేసింది.
3. అసలు స్పేస్కి ఎందుకు వెళ్లాలి అనుకుంటున్నారా? మనం వాడే ChatGPT లాంటి AI నడవాలంటే, లక్షల కంప్యూటర్ చిప్స్ 24 గంటలూ ఆగకుండా పనిచేయాలి. వాటికి పెద్ద పెద్ద నగరాలకు సరిపడా కరెంటు కావాలి… ఆ చిప్స్ వేడెక్కకుండా కూల్ చేయడానికి కోట్ల లీటర్ల నీళ్లు కావాలి. ఇంత లోడ్ని భూమి మీద మన పవర్ గ్రిడ్స్ తట్టుకోలేకపోతున్నాయి!
4. అందుకే SpaceX ఒక క్రేజీ ప్లాన్ వేసింది. భూమికి వందల కిలోమీటర్ల ఎత్తులో, ఏకంగా 10 లక్షల AI శాటిలైట్లను లాంచ్ చేయబోతోంది. అక్కడ 24 గంటలూ ఎండ ఉంటుంది కాబట్టి ఫ్రీగా సోలార్ పవర్ దొరుకుతుంది… పైగా భూమిలా చుక్క నీళ్లు కూడా వాడకుండా, స్పేస్లోనే ఆ చిప్స్ కూల్ అయిపోతాయి!
5. కానీ ఇక్కడే ఒక పెద్ద డేంజర్ ఉంది! ఇప్పటికే భూమి చుట్టూ వేల శాటిలైట్లు తిరుగుతున్నాయి. ఇప్పుడు ఇంకో 10 లక్షలు పంపితే… స్పేస్లోనే ఒక పెద్ద ట్రాఫిక్ జామ్ అయిపోయి, భవిష్యత్తులో రాకెట్లు ఎగరేయడమే ప్రమాదంగా మారొచ్చని సైంటిస్టులు వార్నింగ్ ఇస్తున్నారు!
6. మరి మస్క్ ప్లాన్… మాస్టర్ స్ట్రోకా? డేంజరా? కామెంట్ చేయండి 👇

## Fact sheet (every on-screen label)

| On screen | Source |
|---|---|
| FCC approved 1,000,000 satellites, decision 25 Nov 2026 | [Via Satellite, 25 Nov 2026](https://satellitetoday.com/connectivity/2026/11/25/fcc-approves-spacexs-1-million-satellite-orbital-data-center-constellation), [GeekWire](https://www.geekwire.com/2026/fcc-clears-spacex-million-satellites-starmind-data-center/) |
| Orbit 500 – 1,000 km | Same article: 500 km to 1,002 km |
| Solar arrays, radiators, optical (laser) links | Same article: Starlink-based solar arrays, deployable liquid radiators, optically linked constellation |
| American Astronomical Society asked the FCC to deny | Same article (petitions to deny from AAS, Amazon, Viasat) |
| Secure World Foundation: "qualitative shift" in scale | Same article |
| Water counter (crores of litres) | Illustrative count-up; the tank is labelled per day, no exact figure is claimed |

## What makes this 10x the UBI plan

The UBI Short was flat 2D cards on a grid. This one is built as a **real 3D world in Three.js**, so most shots are camera moves through space instead of slides:

1. **Real Earth, not a drawing.** A 4K NASA Blue Marble globe with city lights at night, a cloud layer, ocean glint and a glowing atmosphere. It's lit by a real sun direction, so there's a true day/night line.
2. **The 10 lakh swarm is real particles.** 2,20,000 GPU points each fly their own orbit inside the 500 – 1,000 km shell, so the Earth visibly gets wrapped. The counter counts up in Indian format (10,00,000).
3. **One continuous world.** The hook's dying city lights, the satellite shell, the collision and the loop ending all happen on the same Earth, so the story reads as one place.
4. **Colour code** (taught in the first 5 s): yellow `#FFD000` punch lines, gold `#FFC531` for SpaceX's plan and money/energy, cyan `#22E1FF` for AI and cooling, red `#FF3B47` for danger, loss, overload and debris, and green `#22C55E` only for the approval.
5. **Pattern interrupt every 1–1.5 s.** Each shot has a whip-in with motion blur, then a punch-in on every beat (`beats` in main.js) and a new layer or counter. No shot runs longer than 3.4 s. The twist runs 1.4 s.
6. **Text-behind-subject** on Musk (giant "SPACE" behind his head, his name never hidden). He swings in in 3D with a cyan rim light.
7. **Loop:** the last 0.5 s dives from the CTA back into the night-side India close-up of frame 1.

## Shot list (24 shots; times are from the preview, final times follow the Charon voice)

| # | Time | Voice | Visual | On-screen English | Skill / technique |
|---|---|---|---|---|---|
| 1 | 0.0–2.3 | భూమి మీద కరెంటు, నీళ్లు సరిపోవట్లేదని… | 3D Earth, night side over India. The camera speed-ramps back from close up as India's city lights flicker red and black out in patches. A red "GRID LOAD 100%" HUD blinks. | NO POWER. / NO WATER. (red / cyan) | title-sequence-3d (Three.js camera move, bloom), custom blackout shader |
| 2 | 2.3–4.7 | ఎలాన్ మస్క్ … AI డేటా సెంటర్ | Musk cut-out (M1, rembg) swings in in 3D with a cyan rim light. A giant outlined "SPACE" sits behind his head and fills cyan on the beat. Earth's limb is behind him. | AI DATA CENTRE + SPACE | text-behind-subject, vox-explainer cut-out with white edge |
| 3 | 4.7–6.8 | ఏకంగా 10 లక్షల శాటిలైట్లతో! | Orbiting camera. 2.2 lakh gold particles appear around Earth and wrap it in a shell. The counter runs 1 → 10,00,000. | 10,00,000 SATELLITES | animated-chart counter, GPU orbit particles |
| 4 | 6.8–9.7 | … దాదాపు 100 రెట్లు! | A 3D wall of 100 blocks. One cyan block = every satellite up there today. A gold wave then lights all 100, and "100X" slams in. | 100X / SPACEX PLAN = 100 BLOCKS | animated-chart (unit comparison), 3D instanced cubes |
| 5 | 9.7–11.9 | అమెరికా గవర్నమెంట్ గ్రీన్ సిగ్నల్ | An FCC document card flips up out of 3D. A green APPROVED stamp slams on with a shake and a flash. | USA SAYS YES (green) | motion-effects #12 perspective shift, stamp impact |
| 6 | 11.9–13.9 | అసలు స్పేస్కి ఎందుకు వెళ్లాలి? | Exponential pull-back from Earth's surface into space. | WHY / SPACE? | title-sequence-3d dolly |
| 7 | 13.9–16.5 | ChatGPT లాంటి AI నడవాలంటే | A phone with a generic AI chat. The question types out and the answer streams in, then the camera zooms through the screen (match cut into the chip). | EVERY ANSWER = CHIPS | motion-effects #01 morph / zoom-through |
| 8 | 16.5–19.3 | లక్షల చిప్స్ 24 గంటలూ | A 3D AI chip with a glowing die. The camera pulls back to reveal a field of 3,700 chips pulsing, and a 24/7 ring ticks. | LAKHS OF AI CHIPS / 24/7 / NON-STOP | 3D instanced mesh, animated-chart ring |
| 9 | 19.3–22.2 | నగరాలకు సరిపడా కరెంటు | Data-centre aisle photo (D2, Amravati, India) tilts in for 1 s. Then a 3D night city: 9 glowing power cables carry light pulses from the whole city into one data-centre block. | POWER OF A WHOLE CITY ⚡ | vox-explainer photo card, 3D city + TubeGeometry flows (motion-effects #15 flowing paths) |
| 10 | 22.2–25.6 | కోట్ల లీటర్ల నీళ్లు | The chip overheats (thermal red, "HOT 🔥"), then a big glass tank fills with moving waves and drops while the counter climbs to "5.0 కోట్లు". | CRORES OF LITRES | animated-chart counter, CSS wave |
| 11 | 25.6–28.4 | పవర్ గ్రిడ్స్ తట్టుకోలేకపోతున్నాయి! | The same 3D city: the load meter runs 72% → 138%, the cables turn red, sparks fly, the city lights flicker and fail, the camera shakes and a red pulse vignette kicks in. | GRID OVERLOAD (red) | impact rules: shake + red pulse |
| 12 | 28.4–30.4 | SpaceX ఒక క్రేజీ ప్లాన్ | Blueprint: the satellite schematic draws itself (solar wings, chip box, radiators, dish). Musk slides in, bottom right. | THE CRAZY PLAN | motion-effects stroke draw-on (SVG pathLength) |
| 13 | 30.4–33.0 | వందల కిలోమీటర్ల ఎత్తులో | The camera rises from just above the clouds to orbit. An altitude ruler fills 0 → 1,000 KM, and a gold shell glows at 500–1,000 km. | 1,000 KM + ఆర్బిట్ 500–1,000 కి.మీ. | 3D camera rise, HUD ruler |
| 14 | 33.0–35.7 | 10 లక్షల AI శాటిలైట్లను లాంచ్ | Starship liftoff photo (R1) card with rumble (1 s), then whip to orbit as the gold swarm streams around Earth. | 10 LAKH / AI SATELLITES | photo card + GPU swarm |
| 15 | 35.7–38.5 | 24 గంటలూ ఎండ… సోలార్ పవర్ | Hero 3D AI satellite (gold foil, cyan edge lights, "AI" label). The solar wings unfold in the sunlight, with a sun flare and a glint on the panels. Earth's curve is below. | 24H SUN / = FREE POWER | title-sequence-3d hero object, bloom |
| 16 | 38.5–41.4 | చుక్క నీళ్లు కూడా వాడకుండా… కూల్ | Close orbit on the satellite. The radiators glow hot orange, then cool to cyan as heat goes into space. A water drop gets a red strike-through. | ZERO WATER / 0 LITRES | emissive colour ramp, strike draw-on |
| 17 | 41.4–42.8 | కానీ ఇక్కడే ఒక పెద్ద డేంజర్! | **Twist (1.4 s):** 2 black frames with the music cut, then a red flood, a chromatic-split DANGER, ⚠, shake, flash and scanlines. | DANGER | shorts-qa impact rules |
| 18 | 42.8–45.4 | ఇప్పటికే … వేల శాటిలైట్లు | Earth with 12,000 white satellites orbiting. A real Starlink-train photo (S1) pops in as an inset. | ALREADY THOUSANDS UP THERE | GPU swarm + photo card |
| 19 | 45.4–47.4 | ఇంకో 10 లక్షలు పంపితే… | The camera pushes in as the gold/red swarm floods in and the atmosphere turns red. | +10,00,000 MORE SATELLITES? | counter, red tint |
| 20 | 47.4–49.6 | స్పేస్లోనే ట్రాఫిక్ జామ్ | Low-orbit view inside the jammed shell. Two satellites converge and collide: flash, shockwave ring and 22 fragments, then a debris ring spreads along the orbit. COLLISION ALERT blinks. | SPACE TRAFFIC JAM (red) | debris particles, impact flash + shake |
| 21 | 49.6–52.5 | రాకెట్లు ఎగరేయడమే ప్రమాదంగా | A 3D rocket climbs toward a striped red DEBRIS ZONE full of debris points, with a red pulse. | LAUNCH = RISK | 3D rocket, hazard band |
| 22 | 52.5–54.6 | సైంటిస్టులు వార్నింగ్ | Two quote cards flip up: AAS asked the FCC to deny the plan, and Secure World Foundation called it a "qualitative shift" in scale. Red highlighter on the key words. | SCIENTISTS WARN ⚠ | news-quote cards (CompareNewsQuote style) |
| 23 | 54.6–56.7 | మాస్టర్ స్ట్రోకా? డేంజరా? | Split screen: gold on the left, red on the right, Musk rising in the middle (the split line sits behind him, never over his face). | MASTER STROKE? / DANGER? | split-wipe |
| 24 | 56.7–58.6 | కామెంట్ చేయండి 👇 | Pulsing 💪 1 / ⚠ 2 buttons, COMMENT 1 OR 2 👇. The last 0.5 s dives into India at night, the exact first frame (loop). | MASTERSTROKE OR DANGER? | pro_cta, seamless loop |

Subtitles: Telugu, Noto Sans Telugu 58 px, bottom 400 px, 2–4 words per page, each at least 1 s. They're script-timed (never Whisper).

## Sound design (final render only)

Low space drone bed at -24 dB, ducked under the voice. **Whoosh** on every whip-in. **Pop** on every punch-line word. **Counter tick** on 10,00,000 / 100X / km / litres. **Electric crackle** on the grid overload. **Stamp thud** on APPROVED. **Twist:** the music stops for 2 frames, then a bass drop + alarm hit. **Impact** on the collision. A riser into the CTA. Master at -14 LUFS.

## QA (.claude/skills/shorts-qa-checklist), preview v1

Checked one frame every 0.5 s (`preview_frames_every_0.5s.jpg`). Fixed before sending: an empty first frame (the hook now has text on frame 0 with no whip), the twist's black beat (cut from 0.12 s to 0.05 s), the split line drawn over Musk's face (moved behind him), satellite shots blown out by bloom, the rocket hidden inside the Earth, the oversized collision flash, and the swarm washing out the Earth. Still open: the altitude shot's first 0.3 s is bright cloud, and the 100-block wall sits slightly left of centre at the start.

## Pipeline after go

1. Voice: `.github/workflows/voice-segments.yml` (Charon, one take per shot), then re-time `S[]` start/end in `tools/spacex_space_dc/main.js` to the real voice.
2. Render the frames (30 fps) with `render.mjs`, mix the voice + SFX + music with ffmpeg, -14 LUFS, reel-export rules (H.264, yuv420p, bt709).
3. QA every 0.5 s again. No YouTube upload.

## Post-mortem (Dec 2026): 1.2K views, 55% swiped away in the first 3 s

Average viewed was 70%, so the body worked; the opening didn't. The line opened on the problem ("power and water on Earth aren't enough") instead of the payoff, the first frame was dark space, and the twist dip left a black frame at 2.9 s. The mix also had a whoosh on every cut and the alarm 3 times. All of this is now a rule and a check: `docs/TECH_SHORTS_PLAYBOOK.md` (validator R17 / R18, `qa_video.py` hook and sound checks). The subtitles and sound plan above are the old style: don't copy them for new videos.
