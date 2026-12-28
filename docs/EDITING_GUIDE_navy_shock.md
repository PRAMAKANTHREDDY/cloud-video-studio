# Why the Navy Bombed Its Own $13 Billion Ship (English channel, real footage): editing guide

Status (28 Dec 2026): Ramakanth chose "Go, build this script" on a decision card. **Never upload to YouTube.**
Direction from the same day: content like Motor Vibe Talks (giant machines, impossible engineering) and Mr. Lizard ("why" questions about ships and oceans). We use the style only, never their clips.

English, US / UK / CA / AU. 1080x1920, 30 fps, about 40 s. Voice: Gemini `Charon`, one take, calm documentary, relaxed pace.
**Question it answers:** why did the US Navy set off bombs next to its own aircraft carrier?
**Look:** real footage at real speed, white Anton words with a dark edge, one yellow accent. **Recurring object:** the 1 / 2 / 3 exam counter.
**Sharpness:** the footage is 1920x1080 landscape. It is shown at its own pixels as a tall panel (1080 px high crop), never enlarged to fill the screen.

Footage: DVIDS 809308, 810005, 809581, 804247, 804233, 809395 (USS Gerald R. Ford shock trials, June to August 2021, public domain).
Skills: `cinematic-film`, `map-backgrounds`, `motion-effects`, `shorts-qa-checklist`. Engine: `tools/navy_shock/` (from `tools/gamer_sea_lion`).

| # | Voice | Picture | Edit |
|---|---|---|---|
| 1 | The US Navy set off 40,000 pounds of explosives near its own 13 billion dollar aircraft carrier. | Third blast beside the carrier | First frame: the blast at full height, THEY BOMBED THEIR OWN SHIP |
| 2 | With about 3,000 people on board. | Crew bracing inside | 3,000 PEOPLE INSIDE |
| 3 | This isn't an accident. It's an exam. | Carrier alone, calm | ACCIDENT struck out, EXAM |
| 4 | The Navy wants to know one thing ... does the ship still work? | Bridge during the shot, then the blast from the air | STILL WORKS? |
| 5 | So they did it three times. And each time, the bomb was closer. | Top-down diagram, three rings move in | 1, 2, 3 counter. Labelled: distances not public |
| 6 | The first blast registered as a magnitude 3.9 earthquake. | First blast, seismograph line | 3.9 |
| 7 | But one thing could stop the whole test. A whale. | Whale footage or picture | A WHALE |
| 8 | If one came within about four miles, they could call it off. | Zone ring around the ship | 4 MILES, TEST OFF |
| 9 | After the third blast, some things on board were broken. | Third blast, inside | SOME THINGS BROKE |
| 10 | But no fire. No flooding. No serious injuries. | Carrier after the blast | Three checks |
| 11 | So the most expensive warship ever built survived its toughest exam. Set by its own side. | Blast beside the carrier | SURVIVED, then loops into shot 1 |

**Sound:** low tense pulse, silence before the blast. 5 or 6 key sounds only: blast, rumble, whale beat, three soft checks. No whoosh, no alarm.
**Honesty:** the Navy did not publish the distances. Later Navy and Pentagon reports asked for fixes, so we say "survived", never "passed perfectly".
**Monetization:** a military test with nobody hurt, told as engineering. Our own narration and graphics carry the video.

Sources: https://www.navsea.navy.mil/Media/News/Article/2723472/ , https://www.defensenews.com/naval/2021/08/09/navy-conducts-final-blast-in-ford-full-ship-shock-trials/ ,
https://news.usni.org/2021/08/09/uss-gerald-r-ford-wraps-up-shock-trials-ahead-of-maintenance-period-deployment , https://www.military.com/daily-news/2021/07/04/meet-team-unusual-task-newest-carriers-shock-trials-preserving-marine-life.html ,
https://cbsnews.com/news/uss-gerald-ford-shock-trials-earthquake-florida/ , https://www.congress.gov/crs_external_products/RS/PDF/RS20643/RS20643.301.pdf

## As built (preview, 28 Dec 2026)
41.1 s, 17 shots, one Charon take at 1.0x with pauses of at most 0.28 s. Engine: `tools/navy_shock/` (canvas).
- Footage: DVIDS 809308, 809581, 804233, 809395, 805526 (all 2021) and 978417 (4K, 2025). Landscape clips are 1:1 panels, never enlarged. Only the 4K clip fills the screen.
- Whale: NOAA Gray's Reef photo (full screen) and a public domain right whale photo, cut out for the drawn map.
- The view from above and the earthquake trace are labelled as illustrations. The real blast distances are not public.
- The script says "survived", not "passed", because later reports listed fixes.
- Check every clip for a stray cut in its first frames: `calm` and `fire` each had 4 or 5 frames of another scene, so their start was moved by 0.2 s.
- Build: `prep_media.py FOOTAGE`, `timeline.py`, `mix.py WORK`, `film.sh WORK OUT.mp4`.
