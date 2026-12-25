# Vikarabad Navy VLF station Short: editing guide

Status (25 Dec 2026): script v7 approved by Ramakanth with "make johnny harries style short on this, should use map like him
and everything like him". **Never upload to YouTube.**

Format: 1080x1920, 30 fps, exactly 55.0 s. Voice: Gemini `Charon`, one take (`scripts_in/vikarabad_vlf_onetake.json`), cut by
`tools/voice_prep.py --speed 1.15`; the last few tenths are fitted with line gaps, never with pitch.

## Look: one map, one unbroken investigation

The film is a single journey over one real map. The camera starts on Telangana, dives to the forest, runs to the sea, goes
under it, and comes back to the forest. Nothing is a template slide. New one-off scene page `tools/vikarabad_vlf/scene.html`
(`window.renderFrame(t)`, like `tools/border_maps`), stepped frame by frame in Chrome.

- **Map:** real terrain relief (Terrarium DEM) under a printed-paper grade: bright cream land, deep teal sea, India from
  `assets/maps/india_official.json`, Telangana from `india_states.json` in marker orange. For close-ups the paper map melts into
  real satellite imagery (Sentinel-2 cloudless 2016).
- **Johnny Harris toolkit:** eased map fly-ins, a glowing hand-drawn line that draws itself, pinned labels, marker circles
  and arrows, documents dropped on the map with a push-in, true-to-scale overlays, a depth cross-section, fine paper grain.
- **Vox layer:** real cut-out photos with a white die-cut edge and soft shadow, giant word or number between map and subject.
- **Type:** Anton for numbers and keywords, Instrument Serif italic for the questions, Permanent Marker for hand notes, Inter for
  map labels. English only on screen. 6 % margins at all times.
- Palette: paper #EFE6D2, ink #14202B, sea #0F4C5C, orange #FF6A1A, signal yellow #FFD23F.
- A new element or camera move at least every 2 s. Hard rule: first frame bright and complete, no black or fade frames.

Skills used: `border-maps` (relief, drawn line, pins), `map-backgrounds` (map, number, cut-out layering), `vox-explainer`
(paper, marker, type behind subject), `motion-effects` (count up, flowing paths), `cut-styles` (match cut on the wave and on
the map for the loop), `shorts-qa-checklist`.

## Shot by shot

| # | Voice | Picture | Big text | Sound |
|---|---|---|---|---|
| 1 | Telangana has no sea | Bright relief map of south India, Telangana raised in orange, camera already pushing in. Marker line runs to the nearest coast | NO SEA, then 310 KM | Soft hit |
| 2 | In a Vikarabad forest, 2,900 acres | Dive to the forest, paper map melts into satellite, plot outline draws itself to true scale | 2,900 ACRES | - |
| 3 | Navy station. Why? | Real naval photo cut-out rises out of the plot | NAVY? behind the subject | Hit |
| 4 | Secret orders for hidden submarines | Camera races along the line over the coast into the Bay of Bengal, through the surface to a submarine | SECRET ORDERS | Splash / whoosh |
| 5 | Rs 3,200 crore | Government release drops on the map, marker highlights the figure | 3,200 CRORE | Paper |
| 6 | Phone, WiFi, GPS can't get in | Cross-section of the sea: phone cut-out sinks, signal rings die at the surface | NO SIGNAL | - |
| 7 | Coming up means being found | Submarine rises to the surface, radar sweep on the map locks on | FOUND | The one alert |
| 8 | VLF, 30 metres | One long slow wave passes through the surface, depth ruler counts to 30 | VLF, 30 M | Low pulse |
| 9 | WiFi = palm, VLF = 16 km | Hand cut-out with a 12 cm wave, whip pull-out to satellite Hyderabad with one 16 km wave laid over it to scale | 12 CM, WAVELENGTH = 16 KM | Hit |
| 10 | Giant antenna, 301 m, Eiffel Tower | Mast and Eiffel Tower cut-out side by side, heights drawn to scale on a ruler | 301 M | - |
| 11 | 1,400 acres for antennas | Back to the plot, the antenna share fills, masts rise | 1,400 ACRES | - |
| 12 | Thousands of km, no coast needed | Rings leave Vikarabad over the Indian Ocean map | NO COAST NEEDED | Low pulse |
| 13 | It can listen, not answer | Submarine under the map, arrow down lights up, arrow up is crossed out | HEARS / CAN'T REPLY | - |
| 14 | The most important order may leave Telangana | One wave leaves the forest, follows the line, sinks to one small light; camera returns to the framing of shot 1 | FROM A PLACE WITH NO SEA | Near silence, one deep hit |

## Accuracy on screen

- The plot is drawn to scale (2,900 acres = 11.7 sq km) with the note **APPROX. LOCATION**. The real boundary is not public.
- 16 km is computed from 18.2 kHz, used by INS Kattabomman. Vikarabad's own frequency and mast heights are not public, so masts
  on the plot are tagged **ILLUSTRATION**.
- 301 m is the INS Kattabomman central mast, not a Vikarabad mast. Eiffel Tower is 330 m today.
- No exact submarine position is shown or implied. A submarine photo that is not Indian is never labelled as Indian.
- No pins or lines inside J&K / Ladakh.

## Media, sound, gates

Wikimedia Commons (PD, CC0, CC BY, CC BY-SA), Sentinel-2 cloudless 2016 by EOX (CC BY 4.0), Terrarium DEM, Natural Earth. Credits
in `videos/vikarabad_vlf/credits.txt`. Quiet, curious bed 10 to 22 dB under the voice, 3 to 6 key sounds, one alert. Then
`final_gate.py --preview` and every cut checked on a contact sheet (`docs/MISTAKES_LOG.md`) before Ramakanth sees it.

## As built (25 Dec 2026)
- 24 shots instead of 14, one map canvas (`tools/vikarabad_vlf/scene.html`, `renderFrame(t)`), rendered frame by frame.
- Submarine: own 3D model (`sub3d.html`, `sub3d.mjs`, `subs.py`), a different camera angle in each of its 9 shots. Palm, Eiffel Tower and phone are original drawings, because no usable free photos could be fetched.
- Voice 1.235x (not 1.15x) so the approved script lands on exactly 55.0 s. Music and the 6 key sounds are original (`mix.py`).
- Rebuild (needs `playwright-core` and `three` in `tools/vikarabad_vlf/node_modules`, and Anton, InstrumentSerif, PermanentMarker .ttf in `build/fonts/`): `prep_maps.py` > `sub3d.mjs` > `subs.py` > `illus.mjs` + `sticker.py` (palm 1200 12, eiffel 1300 9) > `mix.py` > `render.mjs --out frames` > ffmpeg.
