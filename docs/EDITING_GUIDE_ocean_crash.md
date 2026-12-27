# 11 People Survived a Plane Crash in the Ocean (English channel, real footage): editing guide

Status (27 Dec 2026): Ramakanth chose "Go, build the plane crash Short" on a decision card. **Never upload to YouTube.**
Direction for this channel from the same day: original real footage with our own commentary, monetizable, no risk to the channel.

English, US / UK / CA / AU. 1080x1920, 30 fps, about 40 s. Voice: Gemini `Charon`, one take, speed 1.0.
**Question it answers:** how did eleven people survive a plane crash in the ocean?
**Look:** full-screen real footage at real speed, light grading, white Anton words with a dark edge, one yellow accent. **Recurring object:** the orange raft.

Footage: DVIDS 1006722 (920th Rescue Wing, 12 May 2026, public domain). No clips from other creators, no news channel footage.
Skills: `cinematic-film`, `map-backgrounds`, `motion-effects`, `shorts-qa-checklist`. Engine: `tools/ocean_crash/` (from `tools/yacht_wave`).

| # | Voice | Picture | Edit |
|---|---|---|---|
| 1 | Look at this raft. | Raft on the rescue plane's own screen (28.2 s) | First frame: THEY SURVIVED A PLANE CRASH |
| 2 | Everyone on it just survived a plane crash in the ocean. | Raft from above in colour (50.2 s) | Slow push in, circle, 11 PEOPLE |
| 3 | Engine failure, over the Atlantic. | Satellite map, plane cut-out on the route Marsh Harbour to Freeport | Route stops, ENGINE FAILURE |
| 4 | So the pilot put the plane down on the water. | Map closes in, plane goes down, ripple | Labelled as map animation |
| 5 | All eleven people got out. | Raft from above | ALL 11 GOT OUT |
| 6 | Then they waited five hours, with no idea if anyone was coming, | The raft tiny in the whole sea | 5 HOURS clock |
| 7 | and a storm moving closer. | Real grey sky from the hoist clip | STORM CLOSING IN |
| 8 | But the plane's emergency beacon was calling for help. | Map, pulses from the raft up to a satellite cut-out | EMERGENCY BEACON |
| 9 | An Air Force helicopter was already in the air, on a training flight. | Helicopter low over the sea (36.3 s) | Circle, TRAINING FLIGHT |
| 10 | They went looking. | Plane's screen, raft slides into view (23.4 s) | FOUND THEM |
| 11 | A rescue plane dropped them more rafts, food, and water. | Crew pushes the kit out (8 s) | Words land one by one |
| 12 | Then a rescue swimmer went in, | Swimmer holds the rescue basket (70.5 s) | RESCUE SWIMMER |
| 13 | and the helicopter lifted them up. | Basket leaves the water (75 s) | LIFTED OUT |
| 14 | When the last one came up, the helicopter was five minutes from having to leave. | Helicopter and raft (60 s) | 5 MINUTES LEFT |
| 15 | The rescue plane's commander had never known anyone to survive a landing like that. | Crew on the ramp (14 s) | Real quote, highlighted |
| 16 | That day, eleven people did. | Thumbs up in the basket (71.5 s) | 11 OF 11, then back to shot 1 |

**Sound:** quiet tense pulse, stops for "five hours", hope from the beacon on, open chord at the end. 5 or 6 sounds only (beacon ping is the one alert). No whoosh.

**Changes from the script on the card, for accuracy:** "their engine failed" is now "engine failure" (the pilot says both engines stopped, officials say engine failure);
"minutes before it had to refuel" is now "five minutes from having to leave" (Capt. Whipple: "We had five minutes left"); the commander is not called he or she.

**Monetization:** the narration carries the whole story and every clip is explained, which is what YouTube asks for when footage is reused. The footage is used as the Air Force released it, and no survivor is named.

Sources: https://www.dvidshub.net/video/1006722/920th-rescue-wing-assists-rescue-11-survivors-off-florida-coast ,
https://www.dvidshub.net/news/printable/565880 , https://www.cbsnews.com/news/florida-plane-crash-rescue-bahamas-military-vero-beach/ ,
https://www.nbcmiami.com/news/survivors-of-plane-crash-off-florida-were-on-life-raft-for-hours-with-no-idea-if-help-was-coming/3809221/ ,
https://maritime-executive.com/article/us-coast-guard-and-air-force-team-up-to-rescue-plane-crash-survivors

## As built (preview, 27 Dec 2026)
38.3 s, 15 shots, one take slowed to 0.94x for a relaxed pace, pauses at most 0.3 s. Engine: `tools/ocean_crash/` (canvas).
- Opens on the raft from above in colour, because it is much clearer than the plane's screen. The screen view follows for "11 people, all alive". Engine failure and the landing are one map scene.
- Plane cut-out: a C-12W (same King Air family) from DVIDS 425690, markings painted out, labelled "Illustration, not the real plane". Satellite: U.S. Air Force picture, public domain.
- Only 5 sounds: engine thud, water landing, beacon ping, raft found, five minutes. The Air Force video itself has no sound.
- Build: `prep_media.py FOOTAGE`, `track.py`, `prep_images.py CUTS`, `timeline.py`, `mix.py WORK`, `film.sh WORK OUT.mp4`.
