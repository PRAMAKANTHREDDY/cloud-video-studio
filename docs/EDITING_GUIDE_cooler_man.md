# The Man on the Cooler (English channel, real footage #2): editing guide

Status (26 Dec 2026): script approved by Ramakanth on a decision card ("Go, build this script"). The same card leaves the tech hashtag and "friend in tech" line off.
**Never upload to YouTube.** English, US / UK / CA / AU. 1080x1920, 30 fps, 32 to 42 s. Voice: Gemini `Charon`, one take, **normal speed (1.0x)**; no clip faster than real life.

**Question it answers:** how did one man survive a hurricane in the open sea with only a cooler?
**Look:** as `yacht_wave`: full-screen real footage, white and yellow Anton words with a dark edge, red hand-drawn circles and arrows.
**Who is who:** the captain always has the red label, the Coast Guard always the yellow one. The voice says "the captain" whenever "he" could be unclear.
**Recurring object:** the white cooler.

Footage, public domain: DVIDS 939855 (the rescue), 939542 and 939739 (inside Hurricane Milton, 8 and 9 Oct 2024). Any stand-in picture is labelled as a file photo or file video.
Skills: `cinematic-film`, `map-backgrounds`, `motion-effects`, `shorts-qa-checklist`. Engine: `tools/cooler_man/` (from `tools/yacht_wave`).

| Shot | Voice | Picture | Edit |
|---|---|---|---|
| 1 | This man is floating on a cooler, | Rescue clip, close on the man | Red circle, "MAN ON A COOLER" |
| 2 | and he just survived a hurricane at sea. | Hurricane eye from the air, man cut-out drifting | "SURVIVED A HURRICANE" |
| 3 | Two days before the storm, his fishing boat breaks down off Florida, | Map zoom to Florida's west coast | Boat drops on the pin; "2 DAYS BEFORE" |
| 4 | and the Coast Guard rescues him. | Coast Guard helicopter | "RESCUE #1" |
| 5 | But the captain goes back to fix the boat. | Same map, arrow back out to sea | "HE GOES BACK" |
| 6 | A rope jams the rudder, | Rudder and rope | "RUDDER JAMMED" |
| 7 | and Hurricane Milton is closing in. | Map with the storm moving to the boat | Storm spins closer |
| 8 | By radio, the Coast Guard tells the captain to put on a life jacket and stay with his emergency beacon. | Radio, life jacket, beacon | One object per phrase |
| 9 | Then the radio goes silent. | Radio alone | Sound cuts out; "6:45 PM: NO SIGNAL" |
| 10 | That night, the Coast Guard thinks he faced winds of up to ninety miles an hour, | Storm footage, darkened | "90 MPH (145 KM/H)" counter, "ESTIMATE" |
| 11 | and waves as tall as a two-story house. | House cut-out beside a wave | 25 ft / 7.6 m ruler |
| 12 | The next day, a helicopter picks up his signal, about once a minute. | Rescue helicopter | Signal ring, one beep |
| 13 | The crew follows it, and sees his arms in the air. | Rescue clip, wide to close | Arrow to the captain |
| 14 | Thirty miles from land, the captain is still holding on to that cooler. | Rescue clip, swimmer lowered, close on the cooler | "30 MILES OUT"; matches shot 1, so it loops |

Sound: low tense pulse, real quiet after "silent", warm chord from "The next day". Key sounds: pen circle, radio cut-out, thunder, one beacon beep. No alarm, no whoosh.

Accuracy: Coast Guard statement as reported by CBS News and NPR (10 and 11 Oct 2024). 75 to 90 mph winds and 20 to 25 ft seas are the Coast Guard's estimate, so the voice says "thinks".
The captain is not named.

## As built (preview, 26 Dec 2026)

- 18 shots, 40.3 s, voice at 1.0x, no clip faster than real speed.
- "Fishing boat breaks down" is a full-screen file photo of a similar boat (name blurred); the captain is a red dot on the maps, so the boat cut-out is used once.
- "Hurricane Milton is closing in" uses NASA's real satellite picture of 9 October 2024 (`prep_media.py ... storm`).
- "A rope jams the rudder" is a drawn cutaway, labelled as a diagram.
- "Thirty miles from land" is a map with the distance drawn in, then back to the real rescue video.
- Sounds: pen circle, radio cut-out, thunder, one beacon beep. All sound stops after "silent" until "That night".
