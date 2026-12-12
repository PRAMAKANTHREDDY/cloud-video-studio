# Designer babies: editing guide

Status: silent preview v1 built. Script approved by Ramakanth **word for word** (no fact-softening edits, his call). Silent preview first. **No Charon voice or final render until Ramakanth says go. Never upload to YouTube.**

Format 1080x1920, 30 fps, about 44 s. Voice: Gemini TTS `Charon`, one take, same style prompt as earlier Shorts (`TELUGU_VOICE_GUIDE.md`), `voiceSpeed` 1.12, no pitch shift. Rules: `docs/TECH_SHORTS_PLAYBOOK.md` (bright payoff frame 1, no black or fade frame in 0-3 s, English / Tenglish only on screen, sound on beats only, at most one alarm) and `.claude/skills/shorts-qa-checklist`.

## Approved script (do not change)

1. **[0:00-0:06]** డిజైనర్ శారీస్ లాగా... ఇప్పుడు 'డిజైనర్ బేబీస్' టెక్నాలజీ వచ్చేసింది! అంటే మీకు పుట్టబోయే పిల్లల హైట్, కళ్ల రంగు, తెలివిని మీరే ముందే సెలెక్ట్ చేసుకోవచ్చు.
2. **[0:06-0:17]** ఇదేదో సినిమా కాదు, అమెరికాలో ఆల్రెడీ స్టార్ట్ అయిపోయింది. ల్యాబ్లో తయారు చేసిన పిండాల DNA చెక్ చేసి—దేనికి జబ్బులు రావు, ఎవరు హైట్ పెరుగుతారు, ఎవరికి తెలివి ఎక్కువ ఉంటుంది అని మార్కులు వేసుకున్న తర్వాత, అందులో టాప్ స్కోర్ ఉన్న బేబీనే పేరెంట్స్ సెలెక్ట్ చేసుకుంటున్నారు.
3. **[0:17-0:27]** ఇంకా షాకింగ్ ఏంటంటే... జస్ట్ సెలెక్ట్ చేసుకోవడమే కాదు, డైరెక్ట్గా బేబీ DNA నే కట్ చేసి, నచ్చినట్టు ఎడిట్ చేసే టెక్నాలజీ కూడా వచ్చేసింది. 2018 లోనే చైనాలో ఒక సైంటిస్ట్ ఇలా ఎడిట్ చేసి ట్విన్స్ని పుట్టించాడు... డైరెక్ట్గా జైలుకెళ్లాడు.
4. **[0:27-0:40]** ఇక్కడే అసలు భయం మొదలవుతుంది. ఈ టెక్నాలజీ ఫ్రీగా రాదు—కోట్లు ఖర్చవుతాయి. అంటే ఫ్యూచర్లో డబ్బున్నవాళ్ల పిల్లలు పుట్టుకతోనే జబ్బులు లేకుండా, సూపర్ స్మార్ట్గా పుడతారు. మరి మిడిల్ క్లాస్ పిల్లలు ఎంత కష్టపడినా... వాళ్లతో పోటీ పడగలరా?
5. **[0:40-0:44]** డబ్బు ఉంటే, మీ పిల్లల DNA మీరు మార్పిస్తారా... లేక నేచర్కి వదిలేస్తారా?

TTS script (`meta.tts.script`) writes the English bits phonetically: DNA → డీఎన్ఏ, 2018 → రెండు వేల పద్దెనిమిది. On screen they stay DNA / 2018.

## Background facts (for the on-screen cards; script wording stays as approved)

| On screen | Source |
|---|---|
| Embryo screening with polygenic scores (disease risk, height, IQ) is sold in the USA (Orchid Health, Heliospect, Nucleus Genomics) | [Washington Post, Jul 2024](https://www.washingtonpost.com/science/2024/07/16/embryo-screening-polygenic-ivf/), [The Guardian, Oct 2024 (Heliospect)](https://www.theguardian.com/science/2024/oct/14/us-startup-charging-couples-to-screen-embryos-for-iq) |
| 2018, China: He Jiankui edited the CCR5 gene in embryos with CRISPR; twin girls born | [Nature news, Nov 2018](https://www.nature.com/articles/d41586-018-07545-0) |
| Sentenced to 3 years in prison (Dec 2019) | [Science, Dec 2019](https://www.science.org/content/article/chinese-scientist-who-produced-genetically-altered-babies-sentenced-3-years-jail) |

Cards say "USA", "2018 · CHINA", "3 YEARS JAIL". No company logos on screen.

## Media (all licensed, credits in `assets/designer_babies/credits.json`, shown in the description)

| Key | What | Source / licence | Use |
|---|---|---|---|
| J1 | He Jiankui portrait | Wikimedia Commons "He Jiankui (cropped).jpg", The He Lab, CC BY 3.0 | rembg cut-out, B&W sticker (shot 9) |
| E1 | Real human embryo time-lapse grid | Commons "Where a Human Life Begins.png", LorenzoLorenzo01, CC BY-SA 4.0 | round crops of single embryos for the score board (shots 5-6) |
| I1 | ICSI needle entering an egg | Commons "ICSI intracytoplasmic sperm injection.png", Dr Elena Kontogianni, CC0 | microscope-lens zoom-through (shot 5) |
| J3 | He Jiankui at the Hong Kong genome-editing summit, Nov 2018 | Commons, VOA - Iris Tong, public domain | taped photo print (shot 8) |
| AI | Baby, rich kid, middle-class kid, parents, embryologist | Original images made for this video (`media_lists/designer_babies_ai.json`, Gemini image, `.github/workflows/ai-images.yml`) | rembg cut-outs |

No stock photos. DNA helix, price tag, jail bars, sliders, the US / China map shapes and all type are drawn in code.

## Look

- **Vox grey-paper stage** (`pro_vox_stage` preset look): warm grey paper `#E7E3DA` with fibre noise and a halftone dot layer, orange edge bars `#F26A1B`, orange progress bar on the bottom edge. Bright every frame; no dark slides (the jail beat darkens only the bars, not the frame).
- **Cut-outs**: rembg, thick white sticker edge + orange offset outline + soft drop shadow (same filter as `VoxStage.tsx stickerFilter`). Each sits on its own parallax layer (paper 0.3x, text 0.6x, subject 1x, doodles 1.3x) with a slow drift and a slight 3D tilt.
- **Text behind subject** on shots 1, 9, 10 (huge Anton word, subject cut-out over its lower half).
- Type: Anton (headlines), Inter (labels), Permanent Marker (hand notes). Colours: ink `#151515`, marker yellow `#FFD400`, DNA teal `#14B8A6`, danger red `#E5383B`, money gold `#F2B705`, orange `#F26A1B`.
- Captions: keywords mode, 92 px, 2-3 words, key word yellow, at y ≈ 1480 (clear of faces).

## Shot list (preview times; final times follow the voice via `anchorText`)

| # | Time | Voice (anchor) | Visual | On screen | Skill / technique |
|---|---|---|---|---|---|
| 1 | 0.0-2.6 | డిజైనర్ శారీస్ లాగా... | **Frame 1 complete and bright.** Baby cut-out on a turning boutique podium, "DESIGNER BABIES" huge behind the baby (text behind subject); a saree-print price tag swings in from top-left ("like DESIGNER SAREES"). Speed-ramp punch-in 1.18 → 1.0 in 10 frames, then slow push. **Beat** (soft boom). | DESIGNER / BABIES | `vox-explainer` cut-out + `pro_vox_stage` paper, text-behind-subject, speed ramp |
| 2 | 2.6-6.0 | హైట్, కళ్ల రంగు, తెలివి… సెలెక్ట్ | Baby "configurator": baby centre, three glass option cards fly in on a stagger (HEIGHT slider fills to 6'1", EYES swatches with a ring hopping blue → green → brown, IQ meter climbing). A cursor taps SELECT; the card flashes yellow. | PICK: HEIGHT · EYES · IQ | `motion-effects` #07 spring stack + #11 glass focus, kinetic type |
| 3 | 6.0-8.6 | ఇదేదో సినిమా కాదు, అమెరికాలో… | A film strip ("SCI-FI MOVIE?") gets ripped off by a red strike; behind it a US map in halftone navy with a pulsing pin, and a young couple cut-out rises in front of the map (the parents who choose); stamp "ALREADY STARTED". | NOT A MOVIE / USA | `pro_vox_strike` look + map shape drawn in code |
| 4 | 8.6-11.2 | ల్యాబ్లో తయారు చేసిన పిండాల DNA… | Embryologist cut-out slides in big on the left with parallax; a round lens on the right shows the real ICSI micrograph (I1); a camera zoom-through into the lens. | LAB EMBRYOS · DNA CHECK | zoom-through transition, parallax layers |
| 5 | 11.2-14.6 | జబ్బులు రావు, హైట్, తెలివి… మార్కులు | Five real embryo crops (E1) in sticker circles form a score board; three bars per embryo race (NO DISEASE, HEIGHT, IQ) and score numbers count up. | EMBRYO SCORECARD | `pro_vox_rank` / `animated-chart` racing bars, counters |
| 6 | 14.6-17.0 | టాప్ స్కోర్ ఉన్న బేబీనే… | The board sorts; #1 (score 94) pops forward with a gold crown and a "SELECTED" stamp, the rest drop to grey and slide away. Embryo morphs into the baby cut-out from shot 1 (match cut). **Beat** (stamp hit). | TOP SCORE = SELECTED | match cut, stamp with shake |
| 7 | 17.0-20.6 | ఇంకా షాకింగ్… DNA నే కట్ చేసి… ఎడిట్ | Big 3D DNA helix (code, rotating, teal / orange rungs) fills the frame; scissors snap through it while an embryologist cut-out watches from the bottom left; a red segment pops out and a new yellow segment slides in and locks. Flash frame + chromatic split. **Beat** (snip + sub drop). | CUT. EDIT. DNA | 3D helix (`title-sequence-3d` style depth), impact moment kit |
| 8 | 20.6-23.6 | 2018 లోనే చైనాలో… | Year counter rolls 2015 → 2018 like an odometer; China shape in red halftone; a taped photo print of He Jiankui at the Hong Kong summit (J3, real) flies in; newspaper clipping slides in: "Gene-edited TWINS born". | 2018 · CHINA | `pro_newspaper` (typed headline + marker) |
| 9 | 23.6-27.0 | ఒక సైంటిస్ట్… ట్విన్స్… జైలుకెళ్లాడు | He Jiankui B&W cut-out (J1) rises in, "HE JIANKUI" huge behind him; two baby icons pop at his side ("TWINS"); then jail bars slam down from the top over him with a shake and a stamp "3 YEARS JAIL". **Beat** (bars slam: the intense hit). | HE JIANKUI / 3 YEARS JAIL | text-behind-subject, slam + shake |
| 10 | 27.0-31.0 | అసలు భయం… కోట్లు ఖర్చవుతాయి | Paper tint shifts slightly warmer; a giant gold price tag swings in on a string; "₹ CRORES" counts up; the couple cut-out (callback to shot 3) stands under it while rupee coins drop into four towers with spring physics. | NOT FREE / ₹ CRORES | `motion-effects` #07 spring stack, counter |
| 11 | 31.0-35.6 | డబ్బున్నవాళ్ల పిల్లలు… సూపర్ స్మార్ట్ | Rich kid cut-out rises with a gold halo; three badges orbit him (NO DISEASE shield, IQ ↑, TALL); "BORN RICH" huge behind him. | RICH KIDS = SUPER SMART? | text-behind-subject, orbiting badges, parallax |
| 12 | 35.6-40.0 | మిడిల్ క్లాస్ పిల్లలు… పోటీ పడగలరా? | Split stage: middle-class kid (grey paper, left, bottom of a drawn ladder) vs rich kid (gold, right, already at the top). The middle-class kid climbs two rungs, the rich kid's bar is still far ahead; a red "?" drops. **Beat** (tension riser hits). | CAN THEY COMPETE? | `SplitWipeSlider`-style split, kinetic "?" |
| 13 | 40.0-44.0 | డబ్బు ఉంటే… నేచర్కి వదిలేస్తారా? | Poll: left "EDIT DNA" (helix, teal) vs right "NATURE" (leaf + baby, green); halves take turns lighting up; "COMMENT cheyyandi". Last 0.6 s collapses back into frame 1 (same baby, same framing) for a seamless loop. **Beat** (soft chime on the loop). | EDIT or NATURE? | `pro_poll_ender` look, loop to frame 1 |

## Sound

Palette `intense` for shots 7-12, pleasant hits elsewhere. `cutSfx: "beats"`: sounds only on shots 1, 6, 7, 9, 12, 13 (6 beats). Every other cut is silent. **No alarm** in this video (the jail slam carries the danger). Music bed at -15 dB, ducked under the voice, master -14 LUFS.

## How it is built

The preview is one HTML timeline (`tools/designer_babies/build.mjs` → preview.html, `window.seek(t)` like the `motion-effects` skill), captured frame by frame with Playwright and encoded with ffmpeg. Cut-outs come from `rembg` (`tools/designer_babies/cutout.py`; finished PNGs in `assets/designer_babies/`). For the final:

1. After "go": one-take Charon TTS of the approved script (`tools/tts_segments.py` / `voice-segments.yml`), `tools/voice_prep.py` with single-line refs.
2. Re-time the shot table to the voice line starts, render at 30 fps, mix voice + beats-only SFX + music, master -14 LUFS.
3. `scripts/qa_video.py` must show no `hook` error (frame 1 bright) and no `sound` error. Check frame 0 at full size.
4. Deliver `final.mp4` + `title_and_description.txt` (credits for J1, J3, E1, I1 in the description).
