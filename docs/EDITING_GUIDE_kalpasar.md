# Kalpasar Short (the dam across the sea): editing guide

Status (27 Dec 2026): script v2 approved by Ramakanth ("Go."). **Never upload to YouTube.**
Script, facts and sources: `videos/kalpasar/script.txt`, `facts.txt`, `script_approved_v2.md`.

His brief: start with the place and what is being built, then benefit, cost, plan and sanction dates, why it stalled, challenges, why now, how
long. Use real pictures of Modi and the BJP. About 75 s (he asked for the full details, so longer than the usual 32-42 s).

Format: 1080x1920, 30 fps. Voice: Gemini `Charon` on `gemini-3.8-flash-tts`, one take, 1.15x.

## Look: one map, one wall

- **Recurring object:** the dam wall, a raised 3D strip on the real map of the Gulf of Khambhat. It gains the lake, the road, the trains, the price;
  then turns to a dotted outline when the voice says it is not approved.
- Real satellite and relief ground, tilted camera, slow push (max 5 %). Palette: sea blue, cream paper, saffron #F28C28 as the accent, ink. Red only for "stopped".
- Real people as die-cut photos with an off-white edge, big Anton type behind them. English on screen, 6 % margins.
- Something new every 2-3 s. Hard cuts on the word. Bright first frame, complete at t = 0.

Skills used: `border-maps` / `map-backgrounds` (real terrain, pins, route), `vox-explainer` (cut-outs, type behind subject), `cut-styles`
(document highlight, loop match cut), `motion-effects` (number roll, line draw), `shorts-qa-checklist`. Engine: canvas scene from `tools/saudi_circles`.

## Shot by shot

| # | Voice | Picture | Big text |
|---|---|---|---|
| 1 | Sea between Bhavnagar and Bharuch | Bright map of the gulf, two pins, Modi die-cut in front | DAM IN THE SEA? |
| 2 | A 60 km dam across it | The wall rises across the water from pin to pin | 60 KM |
| 3 | Its name is Kalpasar | News report on the application, highlighted (retyped, tagged RECREATION, source named) | KALPASAR |
| 4 | Rivers stopped, a freshwater lake inside | Same map: rivers draw in blue, the lake fills behind the wall | FRESH / SALT |
| 5 | Saurashtra, 25 lakh acres | Dry field photo turns to a green one; farmer cut-out | 25 LAKH ACRES |
| 6 | Road and railway on top | Wall close up, cars and a train running on it | 16 LANES / 4 TRACKS |
| 7 | 240 becomes 60 km | Map: long route round the gulf, then the short line | 240 KM -> 60 KM |
| 8 | Hyderabad to Sangareddy | Telangana map with the same length, Charminar cut-out | SAME AS THIS |
| 9 | Cost | Rupee notes cut-out, number rolls up | 1.33 LAKH CRORE |
| 10 | 1998, Gujarat BJP government | Keshubhai Patel die-cut, BJP flag | 1998 |
| 11 | 2004, survey under CM Modi | Modi die-cut (another photo), survey boat on the gulf | 2004 |
| 12 | Why did it stop? 25 of 43 studies | 43 files on the desk, 25 get ticks | 25 / 43 |
| 13 | 2017 redesign, 2022 more studies | Plan sheet, two dated cards | NEW DESIGN / MORE STUDIES |
| 14 | The tide, three floors | Real building cut-out, water climbs it | 10 METRES |
| 15 | Silt, fish, fishermen | Three real photo prints, one per word | SILT / FISH / FISHERMEN |
| 16 | Modi at the Dutch dam | Real aerial photo of the Afsluitdijk, Modi die-cut from an ordinary portrait kept apart as a print | 17 MAY 2026 |
| 17 | Agreement, then the application | Two typed sheets slide in | TECHNICAL HELP / APPLIED |
| 18 | Final clearance not here yet | Map: the wall turns to a dotted outline | NOT APPROVED YET |
| 19 | 2028 start, 2035 target | Timeline along the dotted wall | 2028 -> 2035 |
| 20 | 28 years on paper, this time? | Frame 1 again (loop) | DAM IN THE SEA? |

## Accuracy on screen

- Plan and target, never "is being built". The wall is tagged ILLUSTRATION. 60 km is the whole wall, 26.7 km of it in the sea.
- 1998 is "OK IN PRINCIPLE". The Netherlands paper is "LETTER OF INTENT". The project is never credited to Modi as his invention.
- No leader is retouched, moved into a scene they were not in, or given words. If no free photo of Modi at the Afsluitdijk is found, he stays a separate
  portrait print beside the dam photo, with his own label, so it never looks like one picture.
- India from the official boundary. No party slogan, no request to vote or support.

## Media, sound and gates

Maps: Sentinel-2 cloudless (EOX), Terrarium DEM, `assets/maps/india_official.json`. Photos: Wikimedia Commons (PD, CC0, CC BY, CC BY-SA, GODL), credited in
`videos/kalpasar/credits.txt`. Original score 10-22 dB under the voice, out for "why did it stop?"; 4-6 sounds on key beats, no alarm.
Then `final_gate.py --preview`, `docs/MISTAKES_LOG.md` line by line, first and last frame of every shot, before Ramakanth sees it.
