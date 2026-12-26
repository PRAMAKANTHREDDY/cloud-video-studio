# Where is India in AI? Editing guide

Status (27 Dec 2026): script v3 approved by Ramakanth ("Make the video"). **Never upload to YouTube.**
Script, facts, sources: `videos/india_ai_race/`. 1080x1920, 30 fps. Voice: Gemini `Charon`, regular model, one take, 1.15x.

**The one question:** India uses ChatGPT more than any other country, so why is India's own AI so far behind?

## Look: a printed news file

- Black and white real photos, off-white paper, black ink, one saffron accent `#E2570B`. Saffron only ever means India. No comic backgrounds, no spinning circles.
- **Evidence:** real pages where we can capture them. Where a site cannot be captured, the true headline is typeset on a clipping with the outlet's name and date and tagged "Headline, retyped". It is never passed off as a screenshot.
- **Recurring object:** the phone in a hand. It opens the video, returns at the end.
- **Depth:** big number behind the cut-out. **Camera:** hard cuts, slow push of 5 % at most. **Type:** Inter; English keywords, no Telugu script on screen. No India map.

Skills: `kaz-documentary-2` (photo documentary), `cut-styles` (clipping plus marker), `vox-explainer` (columns that gain parts), `tech-shorts-playbook`, `shorts-qa-checklist`.
Engine: canvas scene in `tools/india_ai_race/`, taken from `tools/robots_400`.

## Shot by shot

| Line | Voice | Picture | Edit |
|---|---|---|---|
| 1a | Most ChatGPT users are not in America but in India | Hand and phone cut-out, huge "INDIA #1" behind it | First frame, bright |
| 1b | (same) | Clipping: "India Emerges As ChatGPT's Largest Market", key words marked | By second 3 |
| 1c | Where is the AI we made ourselves? | Phone again, screen empty, "OUR OWN AI?" | Hard cut |
| 2a | OpenAI made ChatGPT | Sam Altman photo, lower third | Hold |
| 2b | Eight people at Google invented the Transformer before that | The 2017 paper: title marked, "GOOGLE, 2017" | Hard cut |
| 2c | Two of the eight studied in India | Eight author names; Vaswani and Parmar turn saffron, "BIT MESRA", "PICT PUNE" | Steady, gains parts |
| 3a | America: ChatGPT, Claude. China: DeepSeek, Qwen, Kimi | Three-column desk; one logo lands on each name | Fast |
| 3b | 15 people in Bengaluru made Sarvam | Bengaluru photo, "15 PEOPLE", then SARVAM fills the India column | Hard cut |
| 4 | One test: 57, 50, 18 | **Steady scene:** three columns rise, one per number. Tag "April 2026, each country's best model" | Deep hit on 18 |
| 5a | One big reason: chips | Real chip photo, "CHIPS" | Cut |
| 5b | Sarvam got 4 thousand | Small field of dots, "4,096" | Steady |
| 5c | One OpenAI data centre: equal to 2.5 lakh | The camera pulls back, the field becomes one small saffron square in a wall of dots, "250,000" to scale | Second hit |
| 6a | They are not stopping | Clipping about the trillion-parameter model, marked | Cut |
| 6b | About 10x bigger, February | One block, then ten; "TARGET: FEB 2027" | Gains parts |
| 7a | Will it catch America? | The columns again, with an empty "FEB 2027: ?" column | Loop back |
| 7b | I will tell you here on the day | Silent subscribe strip | No sound |
| 7c | Whose AI is in your phone? | The first frame's phone, "WHICH COUNTRY?" | Loop to frame 1 |

## Accuracy on screen

- 57, 50 and 18 are from April 2026 and must not be mixed with today's scores; the tag stays up for the whole shot.
- 250,000 is computing power in H100 equivalents (Epoch AI estimate), not a count of chips. The tag says so.
- February 2027 is Sarvam's target, not a promise. The word TARGET stays on screen.
- Vaswani and Parmar co-invented the Transformer, not ChatGPT.
- This was written by Claude, made by Anthropic. Claude's logo is the same size as every other one, with no ranking.

## Sound and gates

Low, steady score, 10 to 22 dB under the voice. Two sounds: a deep hit on 18 and on 250,000. No whooshes, no alarm, nothing on the subscribe strip.
Then `docs/MISTAKES_LOG.md` line by line, first and last frame of every shot, `final_gate.py --preview`, before Ramakanth sees it.
