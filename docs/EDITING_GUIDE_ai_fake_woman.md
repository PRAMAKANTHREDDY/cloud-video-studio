# The woman who does not exist. Editing guide

Status (27 Dec 2026): script v2 approved by Ramakanth ("go"). **Never upload to YouTube.**
Script, facts, sources: `videos/ai_fake_woman/`. 1080x1920, 30 fps, 42 to 46 s. Voice: Gemini `Charon`, regular model, one take, 1.15x.

**The one question:** AI people now look real, so how do you avoid being cheated by one?

## Look: a phone in daylight

- **Split screen, like the Short he linked:** the clip on top, the explanation below. Cut-outs and motion graphics take the presenter's place.
- **Recurring object:** a white phone frame. Every "person" lives inside one, until the frame is shown to be empty.
- **Colour:** warm daylight white, ink, one warning red `#D7141A`. Red only ever means "not real" or "danger".
- **Type:** Inter only, English keywords, no Telugu script on screen. Big word behind the subject on lines 1, 4 and 6.
- **Honest labels:** every AI person is tagged "AI-GENERATED" and drawn scenes "ILLUSTRATION". Evidence is only real pages, with the outlet named.
- **Camera:** hard cuts, slow push of 5 % at most. Something new every 2 to 3 s.

Skills: `cut-styles` (page plus marker), `kaz-documentary-2` (photo documentary), `motion-effects` (image reveal, chart build), `tech-shorts-playbook`, `shorts-qa-checklist`.
Engine: canvas scene in `tools/ai_fake_woman/`, taken from `tools/robots_400`.

## Shot by shot

| Line | Voice | Picture | Edit |
|---|---|---|---|
| 1a | This woman you are watching is not a real person | AI woman talking, full frame, bright, huge "NOT REAL" on the wall behind her | First frame, already moving |
| 1b | This is an AI-made video | Same clip shrinks into the phone frame, scan line passes, "AI-GENERATED" stamp beside it | Image reveal |
| 2a | In 2023, AI videos looked like this | The real 2023 clip on top, credited, big "2023" below | Hard cut, on screen before second 8 |
| 2b | You could tell it was fake at once | Same clip, closer. "FAKE" stamp beside it | Punch-in |
| 3a | Now it is very hard to tell | Four AI people in phone frames, "WHICH ONE IS REAL?", then "ALL AI" | Frames arrive one by one |
| 3b | An AI company showed 1,000 people some videos | Runway's own study page, the number marked. Tag "Runway's own study" | Page plus marker |
| 3c | 90 of 100 could not say correctly | Crowd turns grey, a tenth stay in colour, "90 of 100" counts up. Small tag "Fewer than 15 of 20 right" | Chart build |
| 4a | People use this kind of AI to cheat | Real report headline, "Rs 27 lakh" marked | Page plus marker |
| 4b | A Chennai software engineer met a woman on a dating app | Cut-out engineer, dating profile card, chat bubbles | Card gains parts. "ILLUSTRATION" |
| 4c | He sent 27 lakh | "27 LAKH" behind him, notes fly into the card | The one deep hit |
| 5a | Police say a man ran the profile | Card peels back, man seen from behind | The twist |
| 5b | He changed the photos with AI. Vaammo! | Real report, "AI-altered" marked, then the card face glitches | Soft glitch |
| 6 | If someone you met online asks for money, send nothing until you meet | Hand and phone with "PAY", thumb stops, "MEET FIRST" behind | Steady scene, two steps |
| 7 | The person talking to you may not be real either | AI woman again, breaks into pixels, forms again | Loop to frame 1 |

## Accuracy on screen

- "90 of 100" = 9.5 % of 1,043 people reached 15 of 20 in Runway's January 2026 study. Runway sells AI video, so the tag names it as its own study.
- The Chennai photos were AI-altered; it was not an AI video. The voice says "photos". The accused are not named or shown.
- The AI woman looks like no real person. The linked creator's clip is not used. No new clip of Will Smith is made.
- YouTube Studio: Altered content = **YES**.

## Sound and gates

Light curious pulse, serious from line 4. Two or three sounds: deep hit on "27 LAKH", soft glitch at 5b, nothing on ordinary cuts. No alarm.
Then `docs/MISTAKES_LOG.md` line by line, first and last frame of every shot, `final_gate.py --preview`, before Ramakanth sees it.
