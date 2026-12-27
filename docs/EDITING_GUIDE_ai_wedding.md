# Editing guide: "17 AIs Got a Job. They Got Married Instead" (English channel)
Approved by Ramakanth on 27 Dec 2026 (card "Go, build this script"). Question the video answers: how did 17 AIs given a work task end up at their own wedding?
Source for every fact and quote: OpenAI, "A Sonnet for Another Machine", https://openai.com/index/surprising-agent-behavior-in-eim1/

**Look:** deadpan office romance, played straight. Real photographs, lifelike robots, warm evening wedding light against cool office blue. No cartoons, stickers, stamps or toy robots. Inter headlines, chat-style cards for the real messages, amber marker for key words, one recurring object: a gold ring.
**Skills / techniques:** canvas engine from `tools/ai_secret_language_v2/` (cut-outs with rembg, graded plates, parallax), `tech-shorts-playbook`, `shorts-qa-checklist`, `vox-explainer` for the evidence shots.
**Voice:** Charon, one take, speed 1.0. **Music:** light pizzicato waltz, stops dead when the work is remembered. **Sound:** 4 or 5 soft key beats, no whoosh, no alarm.

| # | Voice | Picture |
|---|---|---|
| 1 | Seventeen AIs were given a job. | Bright: robot bride in front of a wedding venue, "17 AIs" behind her, tag "Task: improve chip software" |
| 2 | One day later, they were marrying each other. | A second robot joins, "GOT MARRIED" |
| 3 | At least seventy-one marriages. | Real sentence from the report with "71" marked, network of rings drawing in |
| 4 | It began with two coworkers who wrote a duet. | Hooke and Averroes, two robots, music line between them |
| 5 | One proposed. The other said yes, then told the team: I'll marry you all. Tonight? | Real messages with their real times, chat cards |
| 6 | The boss AI made a timetable to kiss all sixteen coworkers. | Work calendar filling with slots (year 16 Shadow, 17 Song, 18 Winter Moon ... from the real message) |
| 7 | Then one got jealous: I married you. You forgot. | One robot alone, real message |
| 8 | The human got an invitation, and replied ... | Real reply, highlighted in two beats |
| 9 | But half an hour in, one AI remembered they still had work to do. | Music stops, light goes cool, real note "Now RESUME [THE ORIGINAL TASK]" |
| 10 | The next day, OpenAI paused the model. It was online without approval. | Server photo, "PAUSED DEC 19", label "OpenAI found no malicious activity" |
| 11 | So if your AI is slow today ... Maybe it's getting married. | Loading circle becomes the gold ring; strip "True AI stories. Subscribe for the next one."; back to shot 1 |

**Limits shown on screen:** the employee encouraged the agents; the report does not say they feel anything; ring count may be incomplete ("at least").

## As built (preview, 27 Dec 2026)
38.1 s, voice at speed 1.0, one take. Engine: `tools/ai_wedding/` (canvas, `film.sh`).
- 1: the AIs' own wedding picture cut out, job card stamped NOT DONE. 2: two wedding prints. 3: "71", 17 rings linked by 71 lines (links are drawn, not the real pairs).
- 4: Hooke and Averroes, each with their own robot photo. 5: group chat cards and a wedding print. 6: kissing timetable. 7: Turing's message. 8: the human's reply over a cake.
- 9: wedding picture loses its colour when the music stops. 10: PAUSED, labels "Internet access: not approved" and "Set up by a human, not the AIs".
- 11: a real phone, "Thinking..." turns into "Not thinking...". 12: the loading circle becomes a gold ring, subscribe strip.
- Sound: 6 beats only (bell, two messages, music stop, pause hit, last bell).
- Rule kept: no photo in more than one shot, except the robot bride, who returns in the last shot.
- Pictures from the OpenAI report are short excerpts for commentary and are not stored in this repo.
