# Why 2027 will be a crazy year: editing guide

Status (26 Dec 2026): script v1 approved by Ramakanth ("make it"). **Never upload to YouTube.**
Script, facts, sources: `videos/crazy_2027/script.txt`, `facts.txt`, `script_approved_v1.md`.

Format: 1080x1920, 30 fps, about 55-60 s. Voice: Gemini `Charon` on the regular model only, one take, 1.15x.

## Look: a calendar that gets stranger

- One device joins every chapter: a torn calendar tag (JAN-MAR, MID-2027, 2 AUG, ALL YEAR, NOVEMBER). A page tear starts each chapter.
- Each chapter has its own bright field: yellow (AI), saffron paper (ISRO), blue (NASA), gold turning to night (eclipse), green (money), red (the shock).
- Every shot is a real cut-out photo (rembg, off-white sticker edge, soft shadow) with the giant word or number BEHIND it. Three depths, different speeds.
- Hard cuts, push-in at most 5 %. Key text is there on the first frame of its shot. New element every 1.5-2.5 s.
- Type: Anton for big words, Inter 800 for tags. English only, 6 % margins including the push.

Skills: `vox-explainer` (cut-outs, type behind subject), `motion-effects` (counter, docking path, date flip), `cut-styles` (match cut into the loop),
`tech-shorts-playbook`, `shorts-qa-checklist`. Engine: one canvas scene, `tools/crazy_2027/` (from the phone earthquake build).

## Shot by shot

| # | Voice | Picture | Big text | Sound |
|---|---|---|---|---|
| 1 | In 2027, humans may not be needed to make AI | Real robot cut-out, second robot rises beside it, bright yellow | 2027 / AI BUILDS AI? | Deep hit |
| 2 | But that is not all that happens that year | Rocket, Sun, phone and robot cut-outs land on calendar pages | NOT JUST AI | - |
| 3 | In the first three months ISRO plans to send a robot to space | ISRO rocket cut-out rising | ISRO / JAN-MAR | Low rumble |
| 4 | Her name is Vyommitra | Vyommitra cut-out | VYOMMITRA | - |
| 5 | She tests it before our people go | Crew module cut-out | ROBOT FIRST | - |
| 6 | Then NASA | NASA rocket cut-out | NASA / MID-2027 | - |
| 7 | Two Moon landers from Musk's and Bezos's companies | Musk and Bezos cut-outs, names behind heads | MUSK / BEZOS | - |
| 8 | A spaceship with four astronauts | Orion photo cut-out, four crew | 4 ASTRONAUTS | - |
| 9 | Will connect in space | Orion glides to the landers over the real Earth and docks | DOCKED | Soft click |
| 10 | On August 2, darkness in daytime in Egypt | Luxor temple cut-out, Moon slides over the Sun, sky goes gold to night | 2 AUGUST | - |
| 11 | 6 min 23 s | Real corona photo, timer counts | 6:23 | Deep swell |
| 12 | Next one this long on land: 2114 | Eclipse watcher cut-outs, year counter | 2114 | - |
| 13 | In Hyderabad the Sun looks slightly bitten | Charminar cut-out, 38 % bitten Sun | HYDERABAD / PARTIAL. Subscribe button, no voice | - |
| 14 | A hit to your pocket | Phone cut-out with a price tag | YOUR POCKET | - |
| 15 | AI data centres are pulling in the memory chips | Server cut-out, RAM modules fly into it | AI EATS MEMORY | - |
| 16 | Phone prices up another 16 % | Phone cut-out, climbing number behind | +16% | Rising tone |
| 17 | But the real shock is this: the "AI 2027" report | Report pages, robot eye | AI 2027 | The one alert |
| 18 | In January they said our estimate was off, more time needed | Date board moves to the 2030s | 2030s | - |
| 19 | In November they changed again: 2027 | The board slams back | 2027 | Deep hit |
| 20 | AI that does AI research like top scientists | Scientist cut-out beside the robot | TOP SCIENTIST LEVEL | - |
| 21 | AI makes an AI smarter than itself | Row of robots, each bigger | SMARTER. SMARTER. | - |
| 22 | Real or hype? Comment | Robot between two signs | REAL / HYPE? | - |
| 23 | Because... | Match cut to shot 1 | 2027 | runs into the hook |

## Accuracy on screen

- Launch dates are targets, so they carry TARGET. Prices and AI carry FORECAST. Shot 1 keeps the question mark; the voice says "may".
- Artemis III docks in Earth orbit; it does not land on the Moon. The docking picture is tagged ILLUSTRATION.
- 2114 is for totality on land (2009 was longer, over the ocean): tag LONGEST ON LAND. Hyderabad is partial: tag USE ECLIPSE GLASSES.
- 16 % is IDC's world average. "2030s" is the January 2026 update as reported by Quartz.
- Musk and Bezos stand for their companies; no invented quotes.

## Media, sound and gates

Photos: Wikimedia Commons and NASA (PD, CC0, CC BY, CC BY-SA), credited in `credits.txt` and the description.
Music: original bed, 10-22 dB under the voice, darker from shot 17. 5-6 key sounds, one alert.
Then `final_gate.py --preview`, `docs/MISTAKES_LOG.md` line by line, first and last frame of every shot, before Ramakanth sees it.
