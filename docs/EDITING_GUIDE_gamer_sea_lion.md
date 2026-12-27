# The Navy Pays This Sea Lion to Play Video Games (English channel, real footage): editing guide

Status (27 Dec 2026): Ramakanth chose "Go, build this script" on a decision card. **Never upload to YouTube.**
Direction from the same day: voiceover on wholesome and funny real videos, sharp picture, no risk to the channel.

English, US / UK / CA / AU. 1080x1920, 30 fps, about 40 s. Voice: Gemini `Charon`, one take, deadpan nature narrator, relaxed pace.
**Question it answers:** why does a sea lion make a better gamer than you?
**Look:** full-screen vertical 4K footage at real speed, white Anton words with a dark edge, one yellow accent, small game-style labels (level, buttons, chat bubbles).
**Recurring object:** the four green buttons.

Footage: DVIDS 882523 (NIWC Pacific, 18 Jan 2023, public domain, 2160x3840). Zoom at most 2x, so every close-up stays full HD.
The clip does not name the animal, so Spike is only named as the star player, never as the animal on screen.
Skills: `cinematic-film`, `motion-effects`, `shorts-qa-checklist`. Engine: `tools/gamer_sea_lion/` (from `tools/ocean_crash`).

| # | Voice | Picture | Edit |
|---|---|---|---|
| 1 | The US Navy pays this sea lion in fish to play video games. | Whole scene, nose on the buttons | First frame: PAID IN FISH / TO PLAY VIDEO GAMES |
| 2 | He has no thumbs. | Flipper close-up | Circle, NO THUMBS |
| 3 | So he plays with his face. | Nose on the buttons, 2x | WITH HIS FACE |
| 4 | He steers the blue dot to the target. | Screen close-up | Rings on the dot and the target |
| 5 | Trained sea lions clear a level in about six seconds. | Whole scene | 6 SECOND stopwatch |
| 6 | You've been stuck on yours since March. | Eye close-up | YOU: SINCE MARCH |
| 7 | The star player is called Spike ... gamertag. | Head close-up | Game profile card |
| 8 | When Spike wins, he does a victory dance, and a human brings him a fish. | He rises up from the game | VICTORY / fish reward |
| 9 | But here's why he's better than every gamer you know. | Slow push to the eye | BETTER THAN YOU |
| 10 | Sea lions don't rage quit. | Nose on the buttons | 0 RAGE QUITS |
| 11 | The scientist says you don't really see one throw the controller. | Real quote card | Quote highlighted as spoken |
| 12 | When they get tired, they just go take a nap. | Resting sea lion or the empty controller | NAP |
| 13 | And the Navy's dolphins? They play at night, with a joystick in their mouth. | Navy dolphin | Night grade, labelled |
| 14 | So the dolphins are up late ... still getting paid in fish. | Back to the first scene | Loops into shot 1 |

**Sound:** light, playful plucked score made here. 5 or 6 key sounds only: button click, level clear, fish reward, zero rage quits, last fish. No alarm, no whoosh.
**Script change:** the last line says "still getting paid in fish", because we can't say that the dolphins get none.
**Monetization:** our own narration, jokes and graphics carry the video. DVIDS credit and the no-endorsement line go in the description.

Sources: https://www.dvidshub.net/video/882523 , https://www.dvidshub.net/news/444252/navys-sea-lions-love-video-games

## As built (preview, 27 Dec 2026)
41.3 s, 16 shots, one take at 0.95x with pauses of at most 0.3 s. Engine: `tools/gamer_sea_lion/` (canvas).
- The sentence "He steers the blue dot to the target" was cut to keep the voice relaxed and under 42 s. The picture shows it with a ring on the blue dot.
- Added two public domain Navy clips from Fleet Week San Diego (10 Nov 2026): DVIDS 1029469 (sea lion waves a flipper) and 1029467 (feeding, dolphins). They are labelled as different animals.
- Sharpness rule: 4K close-ups are shown at 1:1 pixels. Landscape 1080p clips are shown as a 1:1 square panel, never enlarged to fill the screen.
- Night color on the dolphin clips was added and is labelled. Never use canvas `filter` on footage: it dropped out on single frames.
- Build: `prep_media.py FOOTAGE`, `timeline.py`, `mix.py WORK`, `film.sh WORK OUT.mp4`.
