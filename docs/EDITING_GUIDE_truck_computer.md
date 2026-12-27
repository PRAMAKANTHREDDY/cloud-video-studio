# The AI that fooled a truck. Editing guide

Status (27 Dec 2026): script v3 approved by Ramakanth ("Go."). **Never upload to YouTube.**
Script, facts, sources: `videos/truck_computer/`. 1080x1920, 30 fps. Voice: Gemini `Charon`, regular model, one take, 1.15x.
Channel name on the subscribe animation: **Uncovered Telugu**.

**The one question:** how can an AI make a truck accept a computer that is not its own?

## Look: a serious garage documentary

- **Colour:** garage white, silver, dark graphite, one amber signal colour `#F5A300`. Amber only ever means "the truck's own data".
- **Texture:** clean photo grain. No comic backgrounds, no cartoon people, no spinning circles.
- **Recurring object:** the metal engine computer, as a cut-out with a sticker edge.
- **Depth:** big words sit behind the truck or the box; cut-outs drift on their own layer.
- **Camera:** hard cuts, slow push of 5 % at most. **Type:** Inter only. English keywords, no Telugu script on screen.
- **Clips:** 2 to 4 s each, about 15 s in all, always muted, tagged "Video: Gearshift Garage / YouTube".
  Ramakanth said yes to the download (27 Dec), but YouTube blocked it with a bot check, so every shot is built from photos tagged "Illustration". If the video file arrives, clips go into 1, 4a, 6a and 7b.

Skills: `kaz-documentary-2` (photo documentary), `motion-effects` (15 flowing paths, for the data line), `tech-shorts-playbook`,
`shorts-qa-checklist`. Engine: canvas scene in `tools/truck_computer/`, taken from `tools/robots_400`.

## Shot by shot

| Line | Voice | Picture | Edit |
|---|---|---|---|
| 1 | An AI fooled this truck. See how | Silver truck cut-out in a bright garage, "AI FOOLED THIS TRUCK" huge behind it, real clip behind | First frame, bright, no fade |
| 2a | Like our cars, this truck has a small computer | Metal box lifts out of the truck, "ENGINE COMPUTER" | Steady, gains a label |
| 2b | It runs the engine | Same box over an ordinary Indian hatchback | Hard cut |
| 3 | Fit another truck's computer and the security lock may stop it starting | A different box slides in, a lock closes, "NOT MY COMPUTER" | Steady, gains the lock |
| 4 | In America | Map of the US behind-text "AMERICA" | Hard cut |
| 4a | Trevan tested this | Trevan's video card. Lower third "TREVAN / Gearshift Garage" | Hard cut |
| 4b | Old computer from eBay, asked the AI to make it like the truck's | Two boxes, "ORIGINAL" and "eBay, ABOUT $100", laptop between | Steady scene starts |
| 5a | Claude stopped halfway | Same scene: the Claude line stops at the middle | Part added |
| 5b | Codex copied the data across | Codex line reaches the second box, which fills amber. Tag "921,966,132 TOKENS" | Part added |
| Sub | (silent) | Subscribe strip, about 2.6 s, low in the frame, **no sound of any kind** | Over the start of line 6 |
| 6a | Put it in the truck, turned the key | Clip: the swap, then the driver's seat | 2 cuts |
| 6b | Ayyo! Forgot the battery | Battery cable circled, "OOPS" | Music stops |
| 7a | Battery on, key again | Clip or photo: key turning | Hard cut |
| 7b | It started. It thought it was its own | Clip: rev needle; the lock opens, "IT STARTED" | The one big hit |
| 8a | Can thieves do this? The video does not prove that | "THIEVES?" then "NOT PROVEN" behind the truck | 1 cut |
| 8b | Trevan had the key and the original | Key and original computer side by side, "HIS OWN TRUCK" | Parts added |
| 9 | What will it fool tomorrow? | Pull back to the first frame, caption gone | Loop |

## Accuracy on screen

- The copying method is **never** explained, and the VIN is blurred wherever a clip shows it.
- The boxes, data lines and lock are drawings, tagged "Illustration". The proof is Trevan's own video; nobody else checked it. The description says so.
- "May not start" is the wording for the lock. Not every car behaves the same.
- 921,966,132 is the token count Trevan shows on screen. $100 is his own estimate, so it reads "ABOUT $100".
- A photo of another truck of the same kind is tagged "Same model, file photo", never passed off as his.

## Sound and gates

Low tense pulse, 10 to 22 dB under the voice, silent at "ayyo". Sounds only for the key, the failed turn and the engine start. No whooshes, no alarm.
Then `docs/MISTAKES_LOG.md` line by line, first and last frame of every shot, `final_gate.py --preview`, before Ramakanth sees it.
