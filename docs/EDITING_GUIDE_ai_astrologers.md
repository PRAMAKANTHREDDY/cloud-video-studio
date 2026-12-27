# The people who build AI ask the stars: editing guide

Status (27 Dec 2026): script v2 (Ramakanth's own rewrite, with accuracy fixes) approved ("go"). **Never upload to YouTube.**
Script, facts, sources: `videos/ai_astrologers/`. 1080x1920, 30 fps. Voice: Gemini `Charon`, `gemini-3.8-flash-tts`, one take, 1.15x.
Length about 64 s. He was told it is over the usual 32-42 s and approved the full version.

**The one question:** why are the people who build the most logical machines asking the stars what to do?

## Look: an old star atlas on a modern desk

- **Recurring object:** an antique zodiac chart and real 1824 star cards (public domain engravings). They are paper and stay still under a slow camera push. No cartoon wheel, no spinning circles, no comic yellow or blue backgrounds.
- **Palette:** ivory paper, deep indigo `#1E2350`, antique gold `#C9973B`, one flame orange `#F0641E`. Red only for the snapped belt.
- **Depth:** real cut-outs with a sticker edge, big Anton type behind them, separate drift on each layer. Slow push of 5 % at most, hard cuts on the word.
- English on screen, 6 % margins, something new every 2-3 s, first frame bright and complete.

Skills used: `vox-explainer` (cut-outs, type behind the subject), `cut-styles` (article page with marker highlight, loop match cut), `motion-effects` (number roll, bars), `kaz-documentary-2` (photo pacing), `tech-shorts-playbook`, `shorts-qa-checklist`. Engine: canvas scene from `tools/kalpasar`.

## Shot by shot

| # | Voice | Picture | Big text |
|---|---|---|---|
| 1 | The people who make AI ask astrology | Zodiac chart filling the frame, laptop cut-out in front | AI MAKERS ASK THE STARS |
| 2 | A team at OpenAI, which makes ChatGPT | OpenAI's office building, cut out over the chart | OPENAI |
| 3 | had its signs read | Star cards slide on to the desk one by one | ONE TEAM |
| 4 | Business Insider report | Article page, key words marked as spoken | REPORTED 22 DEC 2026 |
| 5 | 26 employees' signs | 26 star cards dealt in rows, counter runs up | 26 PEOPLE |
| 6 | The advice? Raise the fire energy | Candle cut-out, the flame lights the chart | MORE FIRE ENERGY |
| 7 | 2027 planning meeting | Real meeting room | 2027 PLAN |
| 8 | 20 minutes on this | Clock cut-out, a 20 minute slice fills | 20 MIN |
| 9 | Not only one team; a witch who visits Silicon Valley | Palo Alto photo, sage bundle cut-out with smoke | NOT JUST ONE TEAM |
| 10 | When to hold a meeting | Calendar with a moon marked on one day | WHEN TO MEET |
| 11 | Whom to give a job | Resume sheet with a tarot card laid beside it | WHO TO HIRE |
| 12 | One coach, 3 months, at least 10,000 dollars | Crystal ball and dollar notes, number rolls | $10,000+ |
| 13 | About 9 lakh rupees | Rupee notes cut-out | RS 9 LAKH |
| 14 | Is it OpenAI's official decision? Not established | Music stops. The building again as a grey print with a question mark | OFFICIAL? then NOT CONFIRMED |
| 15 | Sam Altman's answer | Altman cut-out from an ordinary portrait, his quote beside him | "is this fake news?" |
| 16 | Why does this happen? | Steady scene: CAUSE gear, EFFECT gear, a belt between them | WHY? |
| 17 | The employee's words | The same scene: the belt snaps, the quote is marked, a star card drops into the gap | "never been lower" |
| 18 | Don't laugh; India this year | Phone in a hand | INDIA |
| 19 | Dating apps against astrology apps | Two bars grow | 17.1 CR / 19 CR+ |
| 20 | The people who make the future don't know theirs | Frame 1 again (loop) | AI MAKERS ASK THE STARS |

## Accuracy on screen

- One OpenAI creative team, never "OpenAI hired". Shot 14 says NOT CONFIRMED: no approval or denial from the company was found.
- Only one witch is named in the reports, who does not name tech clients. No likeness is shown. The fee belongs to one coach, not to the witch.
- Altman: unaltered portrait, his own words, tagged as a text reply to Business Insider. He is not placed in any scene.
- The employee's quote is one person's view. Downloads (Sensor Tower, January to November 2026) are not users.
- Business Insider's own page could not be opened, so the page on screen is another outlet's report, with that outlet named.
- Candle, cards, gears, resume and calendar are illustrations of the words, tagged where they could be taken as real.

## Sound and gates

Original light, mysterious score, 10-22 dB under the voice, out for shot 14. Four sounds: a match strike (6), a low hit (12), a belt snap (17), a soft chime (19). No whoosh, no alarm.
Then `docs/MISTAKES_LOG.md` line by line, first and last frame of every shot, `final_gate.py --preview`, before Ramakanth sees it.
