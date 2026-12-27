# 400 robots, one brain. Editing guide

Status (27 Dec 2026): script v2 approved by Ramakanth ("Go make a video and sub animation with no sound effect in the middle").
**Never upload to YouTube.** Script, facts, sources: `videos/robots_400/`. 1080x1920, 30 fps. Voice: Gemini `Charon`, regular model, one take, 1.15x.
Channel name on the subscribe animation: **Uncovered Telugu** (his pick, 27 Dec).

**The one question:** why would a company make 400 robots wash dishes all day?

## Look: a white lab file

- **Real evidence first.** Stills of Figure's own lab film and pages as they appear on figure.ai, each tagged "Source: Figure". Nothing redrawn to look like evidence. Everything we add (lines, AI box, falling plate) is tagged "Illustration" or "Example".
- **Colour:** white lab, steel grey, black, one signal blue `#1463FF`. Blue only ever means "the lesson moving between robots". Red once, for the limit.
- **Texture:** clean photo grain. No comic yellow or blue backgrounds, no spinning circles.
- **Recurring object:** a white dinner plate (cut-out photo).
- **Depth:** big number sits on the lab wall, behind the robots; cut-outs move on their own layer.
- **Camera:** hard cuts, slow push of 5 % at most. **Type:** Inter only. English keywords, no Telugu script on screen.

Skills: `kaz-documentary-2` (photo documentary), `cut-styles` (page plus marker), `motion-effects` (15 flowing paths, for the signal lines),
`tech-shorts-playbook`, `shorts-qa-checklist`. Engine: canvas scene in `tools/robots_400/`, taken from `tools/bank_money_safe`.

## Shot by shot

| Line | Voice | Picture | Edit |
|---|---|---|---|
| 1a | 400 robots wash dishes day and night | Moving lab clip (film 158.65 s, muted), robots washing, huge "400" on the wall behind them | First frame, bright |
| 1b | But that is not the real story | Moving lab clip (film 105.8 s, muted): robot turning a white bowl. "NOT THE REAL STORY" | Hard cut |
| 2a | America, a robot company called Figure | Wide lab still with the FIGURE wall, lower third | Hold, slow push |
| 2b | Shown to everyone on 22 December | Figure's page with its date, then "400 robots run continuously" marked | 2 cuts |
| 3 | They make mistakes. Every 5 minutes the mistakes go to one AI | **Steady scene** on the wide lab: red dots appear on a few robots, "EVERY 5 MIN", blue lines rise into one AI box on the wall | Gains a part on each phrase |
| 4a | The AI learns and sends an update to all 400 | Page line "send updated policies straight back to the fleet" marked, then the same steady scene with lines going down | 1 cut, then growth |
| 4b | One drops a plate, the other 399 learn | Bending robot, cut-out plate falls (tag "Example"); then the rows: one robot red, all the others turn blue, "1 MISTAKE" / "399 LEARN" | Plate clink, the first of 2 sounds |
| Sub | (silent) | Subscribe strip, about 2.6 s, low in the frame, **no sound of any kind** | Over line 4a, the middle |
| 5 | One day of work is one day of practice, 400 robots do 400 days in one | Top: person at a kitchen sink, "1 DAY". Bottom: robot rows, "400 DAYS" | One deep hit on "400 DAYS" |
| 6a | Will they come to our homes tomorrow? No! | Still of the robot in a living room, "TOMORROW?" then "NO" | Music thins out |
| 6b | In new homes they finished 56 out of 100 | Helix 2.5 page, "succeeded on 56%" marked; then 100 squares, 56 filled. Tag "Other chores: tidying, towels, beds" | 2 cuts |
| 7 | No figure published for the dishes | Tech Times headline, "No Success Rate" marked | Hold |
| 8a | The real plan: millions of robots | Page "And eventually, millions" marked, then the endless rows | 2 cuts |
| 8b | Today dishes. Tomorrow, what will they learn? | Robot with the bowl, then back to the first frame without the caption | Loop |

## Accuracy on screen

- The mistakes shown (red dots, falling plate) are examples, tagged so. Figure says successes **and** failures are uploaded; the marked page line shows both.
- 56 % is Helix 2.5 (Sept 2026), on tidying, towels and beds in 30 homes. It is not a dishwashing score. The tag stays up for the whole shot.
- 400 days = 400 robots x 1 day, our arithmetic.

## Sound and gates

Low steady pulse with soft keys, 10 to 22 dB under the voice, thinner on lines 6 and 7. Two sounds only: plate clink, deep hit. No whooshes, no alarm, nothing on the subscribe strip.
Then `docs/MISTAKES_LOG.md` line by line, first and last frame of every shot, `final_gate.py --preview`, before Ramakanth sees it.

Opening clips: `python3 -I tools/robots_400/clip.py <The Loop film.mp4 from figure.ai> out/robots_400/lines.json` writes the frames (kept out of git); run it after prep.py and before film.sh.
