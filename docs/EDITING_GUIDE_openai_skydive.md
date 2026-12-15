# OpenAI Skydive v5: "The end of sitting at a computer?" (editing guide)

Status (15 Dec 2026): script v5 was approved by Ramakanth ("This is better use it and make video, use good quality
footage and real one with no effect on the channel"). This guide is the build plan. **Never upload to YouTube.**
The v2 plan ("the cursor nobody is touching", preview v1) is in git history; it was stopped after feedback.

Format: 1080x1920, 30 fps, about 50 s. Series tag `AI DID WHAT?` top-left (lime box) on every scene.
Voice: Gemini TTS `Charon`, temperature 0.7, **one take** (`scripts_in/openai_skydive_v5_onetake.json`) cut into
13 lines by `tools/voice_prep.py --speed 1.15` (per-line takes in `scripts_in/openai_skydive_v5_segments.json` are only
alignment references). Style: a sharp 28-year-old Hyderabadi tech creator telling a friend something amazing.
Rules: `docs/TECH_SHORTS_PLAYBOOK.md`, skills `tech-shorts-playbook`, `shorts-qa-checklist`, `studio-styles`.

## What changed after the v1 preview (Ramakanth, 15 Dec)

1. **Real footage, no channel risk.** Only OpenAI's **own official** Skydive video (the livestream replay embedded on
   openai.com/index/meet-skydive, OpenAI's YouTube channel, plus the Skydive hero film from openai.com). No creator
   clips from X, no re-uploads. Each clip 2-4 s, **muted** (our voice on top), news commentary, credit
   `Footage: OpenAI` bottom-right (`footCredit`) and in the description. Footage files stay **local only**
   (`assets/footage/openai_skydive/`, gitignored, public repo).
2. **Richer colour.** The pale sky look is gone. Three saturated gradients: ELECTRIC `#2A4BFF -> #8A5CFF`,
   SUNSET `#FF5A36 -> #FFB547`, NIGHT `#0E1536 -> #3A2C8F`; text white / lime `#C6FF3D` / coral `#FF5A36`, ink `#0B1020`.
3. **No white edge on the laptops.** The MacBook cut-outs are re-keyed: no sticker stroke, alpha eroded 4 px, the
   bright table fringe keyed out. Prop photos that are rectangles (recipe, keyboard, dollar bills) are **cards**
   with a deliberate rounded white frame, not fake cut-outs.
4. No StarCraft line ("no one knows that game") and no Twitter/X line.

## Script (13 lines)

Approved text: `/mnt/project-files/openai_skydive/script_v5.md`. Phonetic TTS lines: `scripts_in/openai_skydive_v5_segments.json`.
`meta.hook.payoff`: "The days of sitting at a computer to work may be ending". Payoff keywords: కంప్యూటర్, అయిపోవచ్చు.

## Shot by shot

`foot()` = `pro_footage_story` full-bleed OpenAI clip (grade none, push 0.06, two-voice caption, credit).
`stage()` = `pro_cutout_stage` (cut-out layers with keys / float / glow, giant text **behind** the subject).
Every footage shot has a cut-out fallback, so the storyboard always builds; the clip wins when the file exists.

| # | id | Line (gist) | Footage clip (if present) | Cut-out stage (fallback / always) | Big text | Beat / SFX |
|---|----|-------------|---------------------------|-----------------------------------|----------|------------|
| 1 | s01_hook | Days of sitting at a computer may end | `hook_mac` (Mac acting on its own) | ELECTRIC, MacBook desk + mouse, lime-ringed cursor moving from frame 0 | NO HANDS / "NO DESK?" | beat, pleasant hit |
| 2 | s02_launch | OpenAI launched Skydive yesterday | `talk_demo` (presenter talks, Mac acts) | SUNSET, studio mic rises | SKYDIVE + "BY OPENAI", "LAUNCHED YESTERDAY" | - |
| 3 | s03_what | Sees the screen, hears you, drives mouse + keys | `apps_demo` | ELECTRIC, MacBook (listening screen) slides in, cursor | YOU TALK. / IT CLICKS. + 3 tags | - |
| 4 | s04_before | Starts before you finish the sentence | - | NIGHT, keyboard card with lime glow | BEFORE / "YOU EVEN FINISH" | - |
| 5 | s05_recipe | Recipe photo -> grocery order | `recipe` | SUNSET, handwritten recipe card drops in | RECIPE -> "GROCERY ORDER" | beat |
| 6 | s06_meeting | One sentence moved the meeting | `meeting` | ELECTRIC, pocket watch | MOVED / "TO TOMORROW" | - |
| 7 | s07_danny | Danny Kurtzman: "a gift" | `danny_edit` | SUNSET, MacBook (video editor screen) | "A GIFT" + name / condition tags | - |
| 8 | s08_26x | 26x faster (OpenAI figure) | `fast_clicks` blurred + darkened behind | warm paper, stopwatch | 26X, subscribe pop at 2.4 s | beat, the only riser |
| 9 | s09_notperfect | Matt Shumer: Jarvis, but silly mistakes | - | NIGHT, mouse tilts, cursor jitters | NOT PERFECT + two quote tags | - |
| 10 | s10_limits | Locked Mac = no; Mac only; $100 Pro | - | SUNSET, dollar-bills card | $100+ + 3 tags | - |
| 11 | s11_means | We learned computers; now they learn us | - | ELECTRIC, iPhone (touch era), flash on cut | FLIPPED + two tags | beat |
| 12 | s12_next | Next interface after mouse + keyboard | - | NIGHT, iPhone back with lime glow | NEXT? + MOUSE -> TOUCH -> VOICE | - |
| 13 | s13_cta | What would you ask it first? | `hook_loop` | loop back to the hook MacBook + cursor | YOUR FIRST / COMMAND? | - |

Each photo is used in one shot only, plus the hook MacBook looping back in the CTA (gate rule).
First frame: bright ELECTRIC gradient (or the bright footage frame), big text already on screen (`at: -1`), no fade.

## Footage plan (OpenAI official only)

Source: the Skydive livestream replay on OpenAI's YouTube channel (embedded on openai.com/index/meet-skydive) and the
hero film on cdn.openai.com. The channel must read `OpenAI` before anything is cut (`tools/official_footage.py`
refuses otherwise). Cut muted 1080p clips, 2-4 s each, into `assets/footage/openai_skydive/`:
`hook_mac`, `talk_demo`, `apps_demo`, `recipe`, `meeting`, `danny_edit`, `fast_clicks`, `hook_loop`.
Never commit them, never upload the full video anywhere.

## Sound

`music: auto` synth bed at musicDb -2 (the stitcher's sidechain duck takes it to about 20 dB under the voice).
Cut SFX only on the 4 beats (`cutSfx: beats`, palette pleasant). No alarm in this video.

## Build and gates

```bash
python3 tools/openai_skydive/make_storyboard.py          # writes videos/openai_skydive/*
python3 scripts/preflight.py videos/openai_skydive/storyboard.json
node scripts/validate_storyboard.mjs videos/openai_skydive/storyboard.json
bash tools/openai_skydive/preview.sh                     # half-size preview + preview gate + contact sheet
```
Show the preview only after `final_gate.py --preview` passes and one contact sheet is checked frame by frame.
Full-size render only after Ramakanth says go. Then `final_gate.py` writes `QA_PASS.json` and `yt_studio_checklist.md`.
Altered content: No (no realistic AI people, real voice is a TTS narrator, not a clone). Self-certification: None of the above.
