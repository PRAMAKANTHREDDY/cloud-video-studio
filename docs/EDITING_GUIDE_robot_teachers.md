# She is paid Rs 250 an hour to do housework. Editing guide

Status (27 Dec 2026): script v1 approved by Ramakanth ("go"). **Never upload to YouTube.**
Script, facts, sources: `videos/robot_teachers/`. 1080x1920, 30 fps. Voice: Gemini `Charon`, regular model, one take, 1.15x.
For the voice, short sentences are joined into longer ones (the script gate asks for it). The meaning is unchanged.

**The one question:** why would an AI company pay someone to film their own housework?

## Look: a daylight documentary file

- **Real evidence:** the AFP report and the NPR report as captured pages with the outlet named, key words marked as they are spoken. News photos appear only inside those pages.
- **People and robot:** our own photographic AI illustrations of fictional people, tagged "AI illustration". They stand for the story, not for the real workers.
- **Colour:** real kitchen daylight, white, ink. Blue `#1463FF` only for what the robot learns. Red once, for "nobody told me". No comic yellow or blue backgrounds, no spinning circles.
- **Recurring object:** the mango.
- **Depth:** the number sits on the wall, behind the woman or robot. Cut-outs have a sticker edge and their own drift.
- **Camera:** hard cuts, slow push of 5 % at most. **Type:** Inter only. English keywords, no Telugu script on screen.

Skills: `kaz-documentary-2` (photo documentary), `cut-styles` (page plus marker), `motion-effects` (15 flowing paths, for the signal), `tech-shorts-playbook`, `shorts-qa-checklist`.
Engine: canvas scene in `tools/robot_teachers/`, taken from `tools/robots_400` (branch `claude/robots-400`).

## Shot by shot

| Line | Voice | Picture | Edit |
|---|---|---|---|
| 1a | Slicing a mango at home | Woman in her kitchen, phone on forehead. Huge "Rs 250" on the wall behind her | First frame, bright and complete |
| 1b | 250 rupees an hour | Her own view: hands and mango. "PER HOUR" | Hard cut |
| 2a | A Chennai homemaker | AFP report page, headline and "250 rupees an hour" marked | Evidence by second 6 |
| 2b | Phone on her head, films housework | Same kitchen, closer. A frame draws round the phone, then a REC view opens | Gains a part |
| 3 | Videos go to an AI company, robots are taught | Steady: her view in a frame at the top, blue signal down, robot bust at the bottom | Gains a part on each phrase |
| 4a | ChatGPT-like AI learned by reading | Robot bust, pages of text flowing in. "READ" | Cut |
| 4b | Hand work can't be read, only watched | Human hands fold a towel, dots land on the fingers; then robot hands with the same fold. "WATCH" | Two halves, second half arrives on "watch" |
| 5a | This has reached Andhra | Paper map from the official India boundary, Andhra Pradesh lights up | Nothing drawn over the north |
| 5b | 2,000 people give data | Cut-out buses fill the frame, "2,000 PEOPLE", "= 40 FULL BUSES" | One low hit on "2,000" |
| 6a | Tamil Nadu factory worker, camera put on her | Worker in the workshop, "WHY?" on the wall behind | Music stops |
| 6b | Nobody said why. Ayyo | NPR page, "Nobody told me anything about it" marked in red | Quiet |
| 7a | Will robots take our work tomorrow? | Robot and worker cut-outs side by side, "TOMORROW?" | Cut |
| 7b | Hard for now, a person costs less | NPR page, "Humans are cheaper to run than robots" marked; tag "For now, in India" | Cut |
| 8 | If a robot cuts this mango, who gets the 250? | Robot in the same kitchen, same place, "Rs 250" on the wall with "WHO GETS IT?" | Ends on the hook layout, so it loops |

## Accuracy on screen

- Rs 250 is per hour of video recorded, for all chores.
- The 2,000 is the Andhra company's own count, and the report does not say where they all live.
- The Karur quote is one worker's account.
- "Read" against "watch" is a simple version. The description says so.

## Sound and gates

Light, curious keys, 10 to 22 dB under the voice, stopping at line 6. Two sounds only: a soft knife tap at the start and one low hit on "2,000". No whooshes, no alarm.
Then `docs/MISTAKES_LOG.md` line by line, first and last frame of every shot, `final_gate.py --preview`, before Ramakanth sees it.
