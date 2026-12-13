# Final gate: why the same mistakes kept coming back, and what stops them now

`python3 scripts/final_gate.py videos/<name>/delivery.json` runs on the **finished files** (MP4, voice and
music stems, script, facts, cut-out PNGs, map data, title file). Exit 0 writes `QA_PASS.json` with the
video's sha256. **No video is shown to Ramakanth as a final without a `QA_PASS.json` that matches the MP4.**
`scripts/make_video.py` runs it automatically; one-off builds (cinematic-film, kaz-documentary-2, ffmpeg or
Blender scripts) write `delivery.json` by hand and run it. CI (`.github/workflows/gates.yml`) runs the unit
tests (every check must fail a known-bad input) and a repo-wide India map scan on every push.

## The two root causes

1. **Rules were text, checks lived inside one pipeline.** AGENTS.md and the `shorts-qa-checklist` skill
   already said "India must include J&K and Ladakh", "full upper body", "one alarm max". But the checks
   (`validate_storyboard.mjs`, `qa_video.py`, `prepare_cutouts.py`) only ran inside the Remotion storyboard
   pipeline. Most recent videos (AI UBI, SpaceX space DC, Designer Babies, Idea They Killed, Jeep, awareness
   intro) were built by one-off scripts that never ran them. So the rule existed and nothing enforced it.
2. **Fixes were stranded on side branches.** The Jeep style ("this format is stunning"), the TTS model
   rotation and the footage .gitignore lived only on `video/jeep-ai`. The next video started from `main`
   without them. They are merged into `main` now; framework fixes go to `main` directly.

## Issue by issue

| Issue Ramakanth reported more than once | Why it repeated | What enforces it now |
|---|---|---|
| India map wrong: J&K / Ladakh incomplete or covered (3+ times) | world-atlas / Natural Earth India leaves out Gilgit-Baltistan, Aksai Chin, Siachen; Pakistan and China polygons cover them. One-off builds (cinematic-film `make_map.py`, awareness intro) loaded world-atlas directly. Labels / routes were drawn over Ladakh; a flat projection squashed the north | `gate/india_map.py`: point-in-polygon probes (Gilgit, Skardu, Aksai Chin, Muzaffarabad, Leh, Siachen) must be inside India and inside nothing else; overlays banned in the Ladakh box; projected India height/width >= 0.95. `make_map.py` swaps in `india_official` + `neighbours_trimmed` and refuses squashed projections. `pro_vox_flagmap` uses trimmed Pakistan / China. CI `repo_scan.py` fails any India map file or any code that loads world-atlas without `india_official` |
| Incomplete cut-outs (no right shoulder, half a car) and the same picture repeated | `prepare_cutouts.py` checked only the cropped PNG, and only in the storyboard pipeline; nothing compared images across shots | `gate/images.py`: needs the full-canvas rembg output; subject touching the photo edge (head / sides / any edge for objects), extra crop, holes, head-only = ERROR. Perceptual hash: the same picture in more than one shot = ERROR (one loop-back allowed) |
| Background music missing, too quiet (Jeep: 29 dB under) or drowning the voice | Music level was set by ear per build; nothing measured it | `gate/audio.music_findings`: music stem required (or a quoted reason from Ramakanth); 10-22 dB under the voice measured while he speaks; silent > 25% = ERROR |
| Gaps between lines; speed should be 1.15x (asked 3 times) | Defaults said 1.12 (`generate_voice_and_captions.py`, AGENTS.md, voice guide) and `voice_prep.py` defaulted to 1.0; the Smart TV and Jeep guides set 1.0 | Defaults are 1.15 everywhere. `gate/audio.voice_findings`: speed < 1.15 or not actually applied (speech-ratio vs raw take) = ERROR; leading silence > 0.25 s or a gap > 0.35 s between lines = ERROR |
| Voice pitch jumping between lines | Lines were stitched from several TTS takes | Shorts must be one TTS take (`takes: 1`), else ERROR. Pitch drift is a warning (a pitch meter can't tell expressive delivery from a stitch) |
| Gemini TTS hanging for hours; "green tick, no audio" | SDK call had no timeout (SIGALRM can't interrupt a blocked socket); `tts_segments.py` exited 0 after skipping failed segments; Edge-TTS was the fallback | `scripts/tts_robust.py`: each call in a child process killed after 150 s; rotates `GEMINI_API_KEY`, `_2` ... `_9` and models 3.8 / 3.7 / 3.5-flash-tts, 2.5-flash / pro-preview-tts; then fails loudly with the AI Studio steps. Edge-TTS removed. `tts_segments.py` exits 1 when any segment is missing. Tested with a fake hanging backend |
| Baby-talk short sentences, made-up claims, needless details (clock times), weak hooks | Scripts were reviewed by eye only | `gate/script_lint.py`: median sentence < 7 words or > 40% under 5 words = ERROR; any clock time = ERROR; line 1 must contain the payoff keywords; every number must appear in `facts.txt` lines that carry a URL |
| Plain / template visuals (Smart TV clip-art), "plain, no images, boring" | R19 lived in the storyboard validator only | `gate/frames.py`: frames that are mostly 1-2 flat colours > 15% of the video or > 1.5 s in a row = ERROR. Default reference style is now the Jeep look (`pro_footage_story`, `docs/EDITING_GUIDE_jeep_ai.md`) in the playbook skill |
| Dark first frame, glitch frames, sound on every cut, more than one alarm | `qa_video.py` hook / glitch / sound checks only ran after storyboard renders | The gate imports the same checks and runs them on every final MP4; `sfx_findings`: > 1 alarm, sound on > 50% of cuts, > 6 whooshes = ERROR |
| Same few looks every video (full-bleed + sticker) while the studio has ~90 styles; maps, quotes, numbers and comparisons shown as plain photos | The planner picked styles freely and nothing tied a line to the style that serves it | `scripts/style_map.py` (`docs/STYLE_MAP.md`): beat -> best style + fallbacks. `make_video.py` enforces it after planning; the gate's `style_map` check needs `delivery.json` `"shots"` and fails any shot whose style is not its beat's best or a listed fallback, a non-hook opening, or > 20 % illustrated shots |
| Titles / descriptions / tags missing tech keywords ("tags?") | `check_publish_text.py` had no TAGS section | Rule P5: a `TAGS` section is required: >= 10 tags, <= 500 chars, every keyword is a tag, one Telugu tag, no '#' |

## Overrides

`"overrides": {"music": "Ramakanth: 'just remove the BG music, I will find it myself'"}` turns that check's
errors into warnings. It must quote Ramakanth's own words; anything else is rejected.

## What the gate cannot do

A hand-made video can still be shown without running the gate. The difference now: it then has no
`QA_PASS.json`, and the rule in AGENTS.md section 000 says it is not a final.
