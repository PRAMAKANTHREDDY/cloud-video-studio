# Claude skills for this studio

Vetted open-source skills, copied in as plain files (no install scripts, no hooks, nothing that runs on its own).
Claude Code picks them up automatically from `.claude/skills/` when you open this repo.

| Skill | Source | License | Why |
|---|---|---|---|
| remotion-best-practices | [remotion-dev/skills](https://github.com/remotion-dev/skills) @ 95b307d (v4.0.549, official, by the Remotion team) | Remotion License (free for individuals and companies of 3 or fewer) | Correct Remotion patterns for our engine (4.0.548): animation, timing, sequencing, transitions, captions, audio, fonts, maps, rendering. Router skill that loads the right sub-guide. |
| vox-explainer | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills) @ 229022e | MIT | Vox-style documentary explainer recipe: torn paper, halftone, stepped motion, sourced facts. |
| motion-effects | same | MIT | 16 premium motion-effect recipes (chart morph, masked type, image reveal, particle logo...). |
| animated-chart | same | MIT | Bars to line, counters, before/after with exact numbers. |
| title-sequence-3d | same | MIT | Three.js cinematic opener / hook shot. |
| reel-export | same | MIT | Safe 1080x1920 H.264 export with ffprobe checks before upload. |
| tech-shorts-playbook | this repo | — | Channel rules for tech Shorts: payoff-first hook, bright first frame, no black/fade in 0-3 s, English/Tenglish keyword captions, sound on key beats only with pleasant/intense palettes, one alarm max, premium motion craft bar (docs/TECH_SHORTS_PLAYBOOK.md). |
| cut-styles | this repo | — | Supercut hook (`pro_supercut`), text match cut (`pro_text_match_cut`, incl. the locked-phrase `pages` trend) and newspaper transition (`pro_newspaper`) recipes and checks (docs/CUT_STYLES.md). |
| studio-styles | this repo | — | 12 studio styles from the "remotion styles" YouTube trend (benchmark race, neon terminal, app flow, AI chat, node flow, number stack, keynote glow, particle network, paper diorama, pixel, studio white, editorial serif) for 9:16 and 16:9 (docs/STUDIO_STYLES.md). |
| cinematic-film | [Moh4696/cinematic-skill](https://github.com/Moh4696/cinematic-skill) @ bf43556 | MIT (`LICENSE-cinematic-skill.txt`) | Cinematic narrated film from code (Skia + ffmpeg): one continuous camera over one designed board of cut-out photos, cards, maps and big numbers, every hit timed to the spoken word, synthesized SFX, ducked music, film finish (grain, glow, colour grade, vignette), burned captions. Use for the premium cinematic look. |

Notes
- The motion-graphics skills build each scene as one HTML file with `window.seek()`. They suggest HyperFrames for export; that is optional and they say to ask before installing anything. Our own Remotion/ffmpeg pipeline works too.
- They mention `brand.md` / `MOTION.md`; if absent, they ask for colours and a font. Point them at `VOX_MOTION_BIBLE.md` instead.
- cinematic-film (added 13 Dec 2026): copied from `skills/cinematic-film` only, no `install.sh`. Its scripts need `pip install skia-python numpy pillow` + ffmpeg and render on the CPU, so run them in CI or the cloud container, never on the 8 GB laptop (AGENTS.md rule 1). Channel rules still win over its defaults: bright first frame with no black/fade in 0-3 s (skip its `bw`/`sepia` grades and dark `night`/`slate` openings for the hook), English/Tenglish keyword captions only, the Charon voice instead of its scratch TTS (`build_narration.py` takes our voice lines), sound only on key beats (thin its auto cue list), cut-out photos rather than stock. Its network calls are fonts (Google Fonts on GitHub), Wikimedia Commons and public map data only.
- To update: re-copy from the source repos at a newer commit after reviewing the diff.
