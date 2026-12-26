# The Yacht and the Giant Wave (English channel, real footage #1): editing guide

Status (26 Dec 2026): story and script picked by Ramakanth on a decision card. Line 4 was corrected afterwards from the Coast Guard's own article.
**Never upload to YouTube.** English, US / UK / CA / AU. 1080x1920, 30 fps, about 40 s. Voice: Gemini `Charon`, one take, 1.15x.

**Question it answers:** how did one swimmer save a man from a yacht that a wave rolled over?
**Look:** full-screen real footage, slightly graded; white Anton words with a dark edge, one red accent; white hand-drawn circles and arrows.
**Recurring object:** the yacht.

Footage, all public domain: DVIDS 909520 (vertical, from the helicopter), DVIDS 872430 (lifeboat view, hoist, landing), 3 Feb 2023.
Skills: `cinematic-film` (real footage, labels on the word), `map-backgrounds` (satellite zoom), `motion-effects` (word slams, stamps),
`shorts-qa-checklist`. Engine: one canvas, `tools/yacht_wave/` (from `tools/santa_one_word`), footage as frames.

| Shot | Voice | Picture | Edit |
|---|---|---|---|
| 1 | Watch this yacht. That wave is about to roll it completely over, with a man still on board. | Vertical footage: wave comes at the yacht | Circle on the yacht, arrow to the wave; cut just as it hits |
| 2 | This is the mouth of the Columbia River. | Satellite picture zooming to the river mouth, Oregon / Washington | Pin drops |
| 3 | Sailors call it the Graveyard of the Pacific. | Lifeboat crew looking at the swell | Name lands on the words |
| 4 | The seas are too rough for a rescue by boat, | Lifeboat view of the yacht | "20-FOOT SEAS" with a height bar |
| 5 | so the Coast Guard lowers a swimmer from a helicopter. | Hoist camera, swimmer going down | "SWIMMER" label |
| 6 | He got this job by winning a game of rock, paper, scissors. | Three hands over the crew photo | One hand per word |
| 7 | He reaches the yacht just as the wave hits. It throws the man into the sea. | He swims to the yacht, then the whole hit, uncut | Arrow on him; no text over the hit; real water sound |
| 8 | But the swimmer gets to him, and they both make it out. | Hoist, cabin, landing | Fast cuts |
| 9 | Then it gets strange. The yacht is reported stolen. | Yacht cut-out | STOLEN stamp |
| 10 | And police say they were already looking for this man, for leaving a dead fish at the Goonies house. | Oregon police car, then a house in Astoria (labelled as a different house, number blurred) | Blue lights flash; fish lands on the steps |
| 11 | By the time they worked out who he was, the hospital had already let him go. | Landing photo, his face blurred, then the wide view | "WHO IS HE?", then "HOSPITAL LET HIM GO" |

Sound: original tense pulse, 14 dB or more under the voice. Real sound of the footage under the hit. Key sounds: circle tick, sub hit on the wave, stamp,
wet fish slap. No alarm, no whoosh.

Accuracy: 3 Feb 2023. Swimmer details (rock, paper, scissors) from
https://www.dvidshub.net/news/438651/meet-rescue-swimmer-who-saved-man-after-massive-wave-capsized-yacht . Stolen report, fish and hospital from CBS
and AP, as police statements. We do not name the man. He was arrested that same evening; the description says so.

Build: `prep_media.py FOOTAGE`, `prep_photos.py PHOTOS`, `prep_images.py CUTS`, `timeline.py`, `mix.py WORK SOUND.wav`, `film.sh WORK OUT.mp4`. Script line 1 is written with a comma after "yacht" because it is one spoken hook.

## Version 2 (26 Dec 2026)
Ramakanth: "we cannot understand which one is sailor and which one is thief when you are mentioning he" and "the video looks quick ... keep it at a normal pace".
- The voice says "the swimmer" or "the man from the yacht" where it used to say "he". We never say "thief": the theft is a police report.
- Colour code on screen: the swimmer is always the yellow label, the man from the yacht is always the red label.
- Voice at 1.0x (not 1.15x) and no footage runs faster than real speed; the opening wave and the lifeboat view stay a little slow.
- Words follow the new `scripts_in/yacht_wave_segments.json`.
