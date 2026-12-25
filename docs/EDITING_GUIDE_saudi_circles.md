# Saudi desert circles Short: editing guide

Status (26 Dec 2026): script v3 approved by Ramakanth ("Okay, make a video like Johnny Harris style"). **Never upload to YouTube.**
Script and facts: `videos/saudi_circles/script.txt`, `facts.txt`, `script_approved_v3.md`.

His brief: Johnny Harris style; retro black-and-white newspapers (real ones if found, else made); realistic maps; good animation;
**no background music and no sounds for now**; at most 60 seconds **without speeding the voice up** (1.0x, words get cut instead).

Format: 1080x1920, 30 fps, <= 60.0 s. Voice: Gemini `Charon` on `gemini-3.8-flash-tts`, one take, 1.0x.

## Look: satellite investigation on a paper desk

- Maps are real: Sentinel-2 satellite imagery of the actual fields (31.011 N, 37.7245 E), Landsat for "before", Terrarium relief for
  countries. Tilted camera, slow continuous moves, red hand-drawn circles, routes and arrows on top. No flat vector maps.
- Newspapers are black and white: rough newsprint, halftone photos, folded and torn edges, red marker over the key words.
- Black-and-white cut-outs on colour satellite ground; one red accent (#D7263D); crop green only for living fields. Bright first frame.
- Three depths (map or paper, big word, cut-out). Something new every 1.5-2.5 s. Hard cuts, whip and match cuts, push-in max 5 %.
- Type: Anton (key words), Instrument Serif italic (asides), typed mono (notes), Inter (labels). English only, 6 % margins.

Skills used: `cut-styles` (newspaper animation, match cut), `border-maps` / `map-backgrounds` (relief and satellite, routes),
`vox-explainer` (cut-outs, type behind subject), `motion-effects` (clock-hand reveal, number drop), `shorts-qa-checklist`.

## Shot by shot

| # | Voice | Picture | Big text |
|---|---|---|---|
| 1 | These circles in the Saudi desert are visible from space | Real satellite view, camera dropping onto the fields, red marker circles one | WHY? |
| 2 | They are farms! | One real field lifts off the map as a cut-out | FARMS |
| 3 | But their water never comes back | Real sprinkler photo cut-out over the fields | WATER: GONE FOREVER |
| 4 | Saudi bought much of its wheat from America | Relief / satellite world map, ship and wheat cut-outs ride a route from America to Saudi | WHEAT |
| 5 | 1973: Arab countries stop oil to America | Black-and-white front page, headline marked in red, focus pull | OIL CUT OFF |
| 6 | (same) | Real 1973 petrol-station photo, black and white, torn edge | 1973 |
| 7 | America threatens to stop food | Second front page slaps on top; bread or wheat cut-out torn away | FOOD NEXT? |
| 8 | So Saudi decides to grow its own | Wheat cut-out bursts out of the desert | GROW OUR OWN |
| 9 | Rivers and rain are scarce | Real relief map of Saudi Arabia, slow tilt | ALMOST NO RAIN |
| 10 | Under the sand, Ice Age water | The ground slices open, camera sinks past the layers | ICE AGE WATER |
| 11 | A long pipe turns like a clock hand, spraying water | Real field from above; clock hand becomes the arm and wipes sand to green | clock numbers |
| 12 | Crop grows only where water lands, so: circle | Landsat before, Sentinel-2 now, same frame, circles pop in | CIRCLE |
| 13 | Government paid farmers more than 5x the market | Wheat cut-out, two price tags | 5x |
| 14 | Early 1990s: sixth biggest wheat exporter | 1990s-look front page, then routes leaving Saudi on the map | #6 IN THE WORLD |
| 15 | The water is like a bank balance | Ledger page, only withdrawals, typed in | NO DEPOSITS |
| 16 | Hail: 71 metres in 11 years | Relief map to Hail, then a shaft with a falling water line | -71 M |
| 17 | Like a 20-floor building | Real tower cut-out lowered into the shaft | 20 FLOORS |
| 18 | So Saudi cut wheat back | 2008 front page, marker | CUT BACK |
| 19 | Grew 40 lakh tonnes, now buys almost as much | Map, routes flip direction | GREW 4M -> BUYS 4M |
| 20 | The day the water runs out? | The satellite fields die one by one, green to sand | THEN WHAT? |
| 21 | Oil can be bought elsewhere. Water? | Oil barrel cut-out, then the dry field alone, match cut to shot 1 | WATER? |

## Accuracy on screen

- Newspapers we make ourselves carry the tag **RECREATION**, a neutral masthead (no real paper's name) and only facts from `facts.txt`. Never a made-up quote.
  A real page is used only with its title, date and source shown.
- America only THREATENED a food cut-off; it never happened. Never write "FOOD STOPPED".
- "71 m" is tagged HAIL WELLS, 2002-2013. It is not a figure for the fields in shot 1.
- Prices tagged "1975-80, PER TON": world $100-180, Saudi government about $1,000.
- 4M: grew 4.1 million tonnes at the peak (1992-93); imports forecast 4 million (2026/27). Farming has not ended: wheat was "cut back".
- Underground slice and the shaft are tagged ILLUSTRATION, NOT TO SCALE.

## Media, sound and gates

Satellite: Copernicus Sentinel-2, USGS / NASA Landsat. Relief: Terrarium DEM. Photos: public domain, CC0, CC BY, CC BY-SA, credited.
No music, no effects (his words above); the gate gets that quote. Then `final_gate.py --preview`, `docs/MISTAKES_LOG.md` line by line,
first and last frame of every shot, before Ramakanth sees it.
