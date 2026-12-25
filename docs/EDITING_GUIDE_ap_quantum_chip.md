# AP quantum chip Short: editing guide

Status (25 Dec 2026): script v6 approved by Ramakanth ("go, make a stunning video"). **Never upload to YouTube.**
Script, facts and sources: `videos/ap_quantum_chip/script.txt`, `facts.txt`.

Format: 1080x1920, 30 fps, about 80-90 s. Voice: Gemini `Charon`, one take, natural speed (1.0-1.05x) with two planned silences.
The slower voice is deliberate: Ramakanth said the submarine Short lacked Johnny Harris's seriousness, and script v6 (approved) sets natural speed.

## Look: an investigator's desk, one question followed to a verdict

- Paper, ink and ONE red accent (#D7263D). Bright first frame. No cartoon props, sun rays or rainbow colours.
- Real footage and photos first: printed photos with white borders, die-cut subjects, a real relief map and satellite imagery.
- Slow push-ins (max 5 %), hard cuts, soft film grain. A shot may breathe for 3-4 s, but something new enters every ~2 s.
- Big text only on key moments (chip, 6,000 crore, 1 year, 10 / 105, not yet, first step). Small typed captions elsewhere.
- Type: Anton (key words), Instrument Serif italic (questions, quotes), Special Elite / mono (typed notes), Inter (labels). English only.

Skills used: `vox-explainer` (paper, print, type behind subject), `border-maps` + `map-backgrounds` (relief map, drawn line, pins),
`cut-styles` (match cut for the loop), `cinematic-film` (evidence desk, one continuous investigation), `shorts-qa-checklist`.

## Shot by shot

| # | Voice | Picture | Big text | Sound |
|---|---|---|---|---|
| 1 | Andhra Pradesh launched a quantum chip | Bright relief map of Andhra lifted out of India, die-cut Naidu (launch photo) in front | ANDHRA'S QUANTUM CHIP, behind him | Deep hit |
| 2 | Hear why, in his own words | Push in on the launch photo as a print | - | Music thins |
| 3 | REAL CLIP, his voice (~8 s): "Are we not capable of preparing quantum computer itself?" | Speech footage full width, typed English caption, on-screen credit | - | Clip audio only, then silence |
| 4 | Not like your phone's chip | Real processor photo beside the quantum chip drawing | NOT YOUR PHONE'S CHIP | - |
| 5 | Medicines, batteries | Real photo cut-outs, one at a time | MEDICINE / BATTERIES | - |
| 6 | The codes guarding bank data | Bank vault photo, red crack | BANK CODES | Low hit |
| 7 | India set aside Rs 6,000 crore | Typed National Quantum Mission sheet, marker on the figure | 6,000 CRORE | Paper |
| 8 | India mostly depended on others | Map: slow pull from Amaravati out to the world, lines come IN to India | IMPORTED | - |
| 9 | Up to a year to arrive; 6-7 months abroad for tests | Calendar strip, then a line leaving India and coming back | 1 YEAR / 6-7 MONTHS | - |
| 10 | Andhra startup Srsti Quantum with SRM, six months | Chip drawing on a real fingertip scale, launch print | 6 MONTHS | Soft hit |
| 11 | Machilipatnam; Amaravati, Gannavaram | Relief + satellite coastal Andhra, three places light up on their words | place names | - |
| 12 | The catch: 10 qubits, Google 105 | Real Google chip photo; 10 dots, slow pull back to 105 | 10 / 105 | Music drops out, SILENCE |
| 13 | Your phone can do its maths | Real phone cut-out | YOUR PHONE CAN DO THIS | - |
| 14 | Is the dependence over? Not yet | Naidu speech print, typed question | NOT YET | Deep hit |
| 15 | Some parts are still imported, he said so too | Real quantum fridge photo, IMPORTED tag | STILL IMPORTED | - |
| 16 | The first step is taken | One lit point on Andhra | FIRST STEP | - |
| 17 | Make our own, or keep buying? | Chip on the Andhra map; subscribe animation; match cut to shot 1 | MAKE or BUY? | Soft resolve |

## Accuracy on screen

- The chip is an original drawing tagged **ILLUSTRATION**: no clear free photo of the real chip was found.
- Never write "Made in Andhra" for the chip or "India's first quantum chip". Machilipatnam is only the metal enclosure.
- The Google and IBM hardware photos are labelled as what they are, never as the AP chip.
- Medicines, batteries, codes: "future, large machines". 6,000 crore = National Quantum Mission outlay (Rs 6,003.65 crore).
- Naidu's footage and photo: not retouched, not re-ordered, credited. The clip's words must be checked by ear / ASR first.

## Media and rights

- Speech: I&PR AP (state government) livestream if it has the moment, else SumanTV Digital News
  `watch?v=taUN-ARv4iU` 11:28. One clip, under 10 s, with credit. YouTube refuses cloud downloads, so it is saved through Ramakanth's laptop.
  If it can't be saved, shot 3 uses the launch photo with the words typed on screen.
- Launch photo: Deccan Chronicle / by arrangement. Other photos: Wikimedia Commons (PD, CC0, CC BY, CC BY-SA). Maps: Sentinel-2 cloudless 2016 (EOX),
  Terrarium DEM, `assets/maps/india_official.json`. All credits in `videos/ap_quantum_chip/credits.txt`.

## Sound and gates

Sparse, low, serious bed 10-22 dB under the voice, 3-6 key sounds, no alarm. Then `final_gate.py --preview`, `docs/MISTAKES_LOG.md` line by line,
first and last frame of every shot, before Ramakanth sees it.
