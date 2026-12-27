# She is paid Rs 250 an hour to do housework. Editing guide

Status (27 Dec 2026): script v1 approved by Ramakanth ("go"). **Never upload to YouTube.**
Script, facts, sources: `videos/robot_teachers/`. 1080x1920, 30 fps. Voice: Gemini `Charon`, regular model, one take, 1.15x.
For the voice, short sentences are joined into longer ones (the script gate asks for it). The meaning is unchanged.

**The one question:** why would an AI company pay someone to film their own housework?

## Look: a daylight documentary file

- **Real evidence:** the AFP report (on ETV Bharat) and the NPR report as captured pages, outlet named, key words marked as they are spoken.
- **Real photos only.** The AI illustrations first planned here were poor, so they were dropped. The woman is cut out of the AFP photo. Her name is not shown or spoken.
- **Robot:** a public photo of Tesla Optimus, tagged on screen. It is not linked to this story, and the description says so.
- **Colour:** real kitchen daylight, white, ink. Blue `#1463FF` only for what the robot learns. Red once, for "nobody told me". No comic yellow or blue backgrounds, no spinning circles.
- **Recurring object:** the mango.
- **Depth:** the number sits on the wall, behind the woman or robot. Cut-outs have a sticker edge and their own drift.
- **Camera:** hard cuts, slow push of 5 % at most. **Type:** Inter only. English keywords, no Telugu script on screen.

Skills: `kaz-documentary-2` (photo documentary), `cut-styles` (page plus marker), `motion-effects` (15 flowing paths, for the signal), `tech-shorts-playbook`, `shorts-qa-checklist`.
Engine: canvas scene in `tools/robot_teachers/`, taken from `tools/robots_400` (branch `claude/robots-400`).

## Shot by shot

| Line | Voice | Picture | Edit |
|---|---|---|---|
| 1a | Slicing a mango at home | Cut-out of the woman with the phone on her head and the mango. "Rs 250" behind her | First frame, bright and complete |
| 1b | 250 rupees an hour | AFP photo with the quote under it, "250 rupees an hour" marked. "PER HOUR OF VIDEO" | Evidence by second 3 |
| 2a | A Chennai homemaker | AFP headline marked, her cut-out in front, name tag "Chennai, Tamil Nadu" | Cut |
| 2b | Phone on her head | "PHONE" behind the AFP photo, a ring draws round the phone | Cut |
| 2c | Films her housework | AFP dishwashing photo with a REC frame | Cut |
| 3 | Videos go to an AI company, robots are taught | Steady: her view at the top, "AI COMPANY", robot below, blue signal running down | Gains a part on each phrase |
| 4a | ChatGPT-like AI learned by reading | "READ" behind a stack of old books | Cut |
| 4b | Hand work can't be read, only watched | Man ironing, movement marks land on his arms, then a robot hand. "IT HAS TO WATCH" | Second half on "watch" |
| 5a | This has reached Andhra | Official India boundary, Andhra Pradesh lights up | Nothing drawn over the north |
| 5b | 2,000 people | "2,000" behind the AFP text, number marked | One low hit on "2,000" |
| 5c | give this data | 40 cut-out buses, "= 40 FULL BUSES" | They arrive in rows |
| 6a | Tamil Nadu factory worker, camera put on | "FACTORY" behind the AFP Karur photo and caption | Music stops |
| 6b | Nobody said why. Ayyo | "WHY?" behind the NPR page, "Nobody told me anything about it" marked in red | Quiet |
| 7a | Will robots take our work tomorrow? | Robot in front of "TOMORROW?", then "NOT SOON" | Gains a part |
| 7b | A person costs less, for now | NPR text, "Humans are cheaper to run than robots" marked | Cut |
| 8 | If a robot cuts this mango, who gets the 250? | Robot where the woman sat, mangoes on the table, "Rs 250" behind. "WHO GETS IT?" | Ends on the hook layout, so it loops |

## Accuracy on screen

- Rs 250 is per hour of video recorded, for all chores.
- The 2,000 is the Andhra company's own count, and the report does not say where they all live.
- The Karur quote is one worker's account.
- "Read" against "watch" is a simple version. The description says so.

## Sound and gates

Light, curious keys, 10 to 22 dB under the voice, stopping at line 6. Two sounds only: a soft knife tap at the start and one low hit on "2,000". No whooshes, no alarm.
Then `docs/MISTAKES_LOG.md` line by line, first and last frame of every shot, `final_gate.py --preview`, before Ramakanth sees it.
