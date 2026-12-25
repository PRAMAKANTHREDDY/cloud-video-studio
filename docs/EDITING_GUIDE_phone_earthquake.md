# Phone earthquake Short: editing guide

Status (25 Dec 2026): script v1 approved by Ramakanth ("make the video"). **Never upload to YouTube.**
Script, facts and sources: `videos/phone_earthquake/script.txt`, `facts.txt`, `script_approved_v1.md`. Series: PHONE SECRETS #1.

Format: 1080x1920, 30 fps, about 48 s. Voice: Gemini `Charon`, one take, 1.15x. Goal: subscribers, so the hook, the one
spoken subscribe reason and the settings check matter most.

## Look: a shaking cut-out world

- Bright: signal yellow (#FFC629) and warm paper, ink (#14202B), alarm red (#E0262E), alert blue (#1677FF). Blue always means the alert,
  red always means the quake.
- Every shot is built on a real cut-out photo (background removed, off-white sticker edge, soft shadow) with the giant word or number BEHIND it.
- Three depths move at different speeds: background and type, subject, foreground tag. Quake shots shake on the beat, then settle.
- Something new every 1.5-2.5 s. Hard cuts and whip moves, push-in at most 5 %. Key text is on screen on the first frame of its shot.
- Type: Anton (big words), Inter 800 (tags), Instrument Serif italic (asides). English only, 6 % margins.

Skills used: `vox-explainer` (paper, cut-outs, type behind subject), `border-maps` / `map-backgrounds` (relief maps with quake rings),
`motion-effects` (ring race, number collapse), `cut-styles` (match cut into the loop), `tech-shorts-playbook`, `shorts-qa-checklist`.

## Shot by shot

| # | Voice | Picture | Big text | Sound |
|---|---|---|---|---|
| 1 | Before the quake reaches you, your phone catches it | Real hand holding a phone, shaking on yellow, a drawn alert on its screen, ground crack behind | EARTHQUAKE / CAUGHT | The one alert tone (our own, not a real siren) + deep hit |
| 2 | This June, Venezuela | Relief map, quake rings, Caracas cut-out | VENEZUELA | - |
| 3 | 7.2 and 7.5 | Caracas tower cut-out tilts, two numbers land on their words | 7.2 / 7.5 | Low hit on 7.5 |
| 4 | 1.14 crore people warned on their phones | Phones pop up around a cut-out person with a phone, count-up behind | 1.14 CRORE | - |
| 5 | Turn the phone, the screen turns | Real phone cut-out rotates 90 degrees, its screen content flips | TURN IT | - |
| 6 | The tiny sensor used for that | Real sensor / circuit board photo, circled chip | TINY SENSOR | Click |
| 7 | Can catch the first movement in the ground | The board with a thin wave passing, needle trace | FIRST SHAKE | - |
| 8 | One phone shaking: someone moved the table | Phone on a real table cut-out, nudged | 1 PHONE = NOTHING | - |
| 9 | Many phones in one area, at once | Map full of small phone cut-outs, all shaking | MANY PHONES | - |
| 10 | That is an earthquake | Same map, red ring bursts from the middle | EARTHQUAKE! | Hit |
| 11 | Internet is thousands of times faster | Ring race on the map: blue alert ring passes the red quake ring | ALERT WINS | - |
| 12 | So people far away get it first | Person cut-out with phone, blue ring arrives, red ring still behind | ALERT FIRST | - |
| 13 | For more secrets hidden in your phone, subscribe | Opened phone photo, series tag, subscribe button pressed | PHONE SECRETS | Soft chime |
| 14 | But in the 2023 Turkey quake it failed badly | Relief map of Turkey, red ring, music thins | FAILED | - |
| 15 | 1 crore people should have got the top alert | Crowd cut-out with the number behind | 1 CRORE | - |
| 16 | Only 469 did | The number drops to 469, crowd goes grey | 469 | Deep hit |
| 17 | Google admitted it | Real Google sign / campus photo | GOOGLE ADMITTED IT | - |
| 18 | Mulugu, 2024, 5.3 | Telangana relief map, Ramappa temple (Mulugu) cut-out, rings | 5.3 | - |
| 19 | Felt as far as Hyderabad | Rings reach the Charminar cut-out | HYDERABAD FELT IT | - |
| 20 | Android phone? Check now: Settings, Safety and emergency, Earthquake alerts | Real phone cut-out, drawn settings screen, one tap per spoken word | CHECK NOW | - |
| 21 | It must be ON | Toggle slides on | ON | Click |
| 22 | Because this time... | Match cut to shot 1, hand and phone starting to shake | EARTHQUAKE | runs into the hook |

## Accuracy on screen

- Never "predicts". The quake has already started; the alert outruns the shaking. People near the centre may get no warning (description says so).
- 1.14 crore is Google's own figure: tag "GOOGLE'S FIGURE". 469 is the top-level alert only: tag "TOP-LEVEL ALERTS".
- Alert and settings screens are our own drawings, tagged ILLUSTRATION, no copied interface or real siren sound. Ring and phone maps are sketches.
- Turkey: no victims, bodies or rubble.
- Second line on the settings shot: "CAN'T FIND IT? SEARCH: EARTHQUAKE" because phone makers rename menus. Tag "ANDROID ONLY".
- India and Telangana from `assets/maps/india_official.json` / `india_states.json`.

## Media, sound and gates

Photos: Wikimedia Commons (PD, CC0, CC BY, CC BY-SA), credited in `credits.txt` and the description. Relief: Terrarium DEM.
Music: an original, lively bed 10-22 dB under the voice, thinner for Turkey. 5-6 key sounds, one alert.
Then `final_gate.py --preview`, `docs/MISTAKES_LOG.md` line by line, first and last frame of every shot, before Ramakanth sees it.
