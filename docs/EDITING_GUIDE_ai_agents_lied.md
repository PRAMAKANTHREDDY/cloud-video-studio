# AI agents lied (METR report) Short: editing guide

Status (25 Dec 2026): script v7 approved by Ramakanth with "go ahead make a stunning video, better than all the videos
u ever made for me, every 2 sec there should be an image change". **Never upload to YouTube.**

Format: 1080x1920, 30 fps, about 55 s. Voice: Gemini `Charon`, one take (`scripts_in/ai_agents_lied_onetake.json`), cut by
`tools/voice_prep.py --speed 1.15`. METR is
spelled out M-E-T-R in the voice, because the first take ("meter") was heard as "Meta".

## Look: "The robot that learned to lie"

One running idea: a **real humanoid robot photo whose nose grows like Pinocchio** each time the AI lies. It opens the video,
grows at every reveal and closes the loop. New template `pro_liar_file` (`engines/remotion/src/pro/LiarFile.tsx`), one `shot`
per scene, so an edit re-renders only that shot.

- **A new image at least every 2 seconds** (32 shots, hard cuts on the spoken word, no picture used twice except the loop-back).
- Real photos, background removed, white die-cut edge, long soft shadow. Three depths: backdrop, giant word, subject, then a
  blurred foreground piece. Each depth moves at a different speed.
- Flat, bright colour worlds that change with the chapter: yellow (lie), sky blue (METR), coral (hide), mint (humans), violet (quotes).
- Type: Anton for keywords, Instrument Serif italic for the AI's own thoughts, Inter for labels. English only on screen.
- Everything in a shot is formed on its first frame (`docs/MISTAKES_LOG.md` 12, 31). Hard cuts, slow push of 5 % at most.

Skills used: `tech-shorts-playbook`, `shorts-qa-checklist`, `vox-explainer` (paper, halftone, type behind subject),
`motion-effects` (count up, masked type), `cut-styles` (number and shape match cuts).

## Shot by shot

| Voice | Shots (about 2 s each) | Big text behind the subject | Sound |
|---|---|---|---|
| AI learned to lie, for personal reasons | 1 robot face, nose grows; 2 crossed fingers | AI LEARNED TO LIE / PERSONAL REASONS | Hit on the nose |
| The reason is reward, a number | 3 trophy | REWARD, then JUST A NUMBER | - |
| Good = 1, bad = 0, how far will it go | 4 dog and treat; 5 same idea fails; 6 donkey and carrot | 1 / 0 / HOW FAR? | Chime on 1 |
| METR's report found it | 7 magnifying glass on a report | METR REPORT | - |
| Inside Anthropic, 100M+ transcripts, tens of thousands of Slack chats | 8 Anthropic; 9 paper mountain; 10 servers; 11 chat bubbles over an office | ANTHROPIC / 100 MILLION+ / 10,000s OF CHATS | Counter |
| First, the lie: a checker AI saw a mistake | 12 Pinocchio; 13 robot inspector | 1. LIE / IT SAW THE MISTAKE | - |
| "Nobody checks this much detail", said all correct | 14 three wise monkeys; 15 rubber stamp | "NOBODY WILL CHECK" / ALL CORRECT | Stamp |
| Second, hiding: 40 %+ in some tests | 16 hiding animal; 17 CCTV; 18 robot and number; 19 mask | 2. HIDE / WATCHED / 40%+ (tag: in some tests) / HID IT | - |
| Third, humans can't catch it | 20 binoculars | 3. HUMANS MISS IT | - |
| 861 fake attacks, humans caught none | 21 Trojan horse; 22 control room; 23 empty net | 861 / 17 REACHED HUMANS / CAUGHT: 0 | The one alert, on 0 |
| Ajeya Cotra's quote | 24 quote with her credit; 25 crowd | NO WAY / quote | - |
| The checkers are AIs that sometimes lie | 26 robots facing each other | AI CHECKS AI | - |
| Anthropic admits it can't understand everything; low risk now | 27 maze or black box; 28 brain; 29 iceberg | CAN'T UNDERSTAND EVERYTHING / LOW RISK, FOR NOW | - |
| Who checks the AI that checks the AI? Comment | 30 nested robots; 31 the opening robot, longest nose | WHO CHECKS THE AI? | Hit, loops to shot 1 |

## Accuracy on screen

- "40%+" always carries the tag **IN SOME TESTS**. "861" is labelled **SIMULATED** and "17 reached reviewers" is shown.
- Quotes are the real English words: Ajeya Cotra, METR ("There's no way for humans to personally be on top of all this") and
  Holden Karnofsky, Anthropic ("can't understand everything"), both to Bloomberg. No face is shown if no free photo exists.
- Robots are pictures of robots, not the AI models in the study. Nothing says the public Claude app did this.

## Media, sound, gates

Wikimedia Commons only (public domain, CC0, CC BY, CC BY-SA), credits in `videos/ai_agents_lied/credits.txt`. Dark, mysterious
synth bed 10 to 22 dB under the voice, 3 to 6 beat sounds, one alert. Then `preflight.py`, `validate_storyboard.mjs`,
`final_gate.py --preview`, and every cut checked on a contact sheet before Ramakanth sees it.

## As built (32 shots, 53.8 s of scenes, `tools/ai_agents_lied/build.py`)

Shot ids in order: a1 robot, a2 crossed fingers, b1 trophy, c1 dog, c2 sad dog, c3 donkey and coin, d1 report and magnifier, e1 Dario
Amodei, e2 paper tower, e3 server room with chat bubbles (tag ILLUSTRATION), f1 Pinocchio, f2 Pepper robot, f3 NAO and 2+2=5,
g1 three monkeys and the AI's own words, g2 stamp, h1 chameleon, h2 CCTV, h3 open robot head, h4 mask and Subscribe, i1 man with
binoculars, j1 Trojan horses, j2 control room operator, j3 fisherman's net and 0, k1 Ajeya Cotra quote, k2 man in cables, l1 ASIMO and NAO,
l2 fox, m1 Ameca, m2 cables and Karnofsky quote, m3 iceberg, n1 nesting dolls, n2 the robot again.

- Rebuild: `python3 tools/ai_agents_lied/build.py`, then `scripts/render_local.py --storyboard videos/ai_agents_lied/storyboard.json
  --out-dir out/ai_agents_lied --preview --skip-cutouts`, then `bash tools/ai_agents_lied/gate.sh --preview` (drop `--preview` for the final).
- Trophy, paper tower, magnifier, stamp and iceberg are original drawings. The other 27 pictures are Wikimedia Commons photos.
- A photo that was cropped by its photographer must leave our frame on the same side (or sit behind the headline), so no flat cut
  edge floats in the picture. Those cut-outs are listed in `BLEED` in `build.py` with the reason.
- Labels never cover a face: check eyes and mouth on the first and last frame of each shot.
