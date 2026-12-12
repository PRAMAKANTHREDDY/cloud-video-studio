# AI singularity ("who's the dog?"): editing guide

Status (v2, 12 Dec): rebuilt after Ramakanth's feedback ("too minimal"). The hook, the 'same story' beat, the Musk and Altman beats, SUPER AI, ants and the loop now use real background-removed cut-outs in the new `pro_cutout_stage`. Source photos: Wikimedia Commons, see `assets/cutouts/sing_credits.json` (CC BY / BY-SA / public domain: credit the authors in the description). Earlier status: script from Ramakanth with 4 agreed edits (hook on screen from frame 1, real dated posts only, "100 years → 100 seconds" framed as imagination, loop ending on the dog). Silent preview v1 built. **No voice or final render until Ramakanth says go. Never upload to YouTube.**

Format 1080x1920, 30 fps, about 50-52 s. Voice: Gemini TTS `Charon`, same style as earlier Shorts (`TELUGU_VOICE_GUIDE.md`). Storyboard: `storyboards_archive/ai_singularity.json`. Rules: `docs/TECH_SHORTS_PLAYBOOK.md` (bright frame 1, no black or fade frame in 0-3 s, English / Tenglish only on screen, sound on beats only, one alarm).

## Final script (as spoken; numbers phonetic in `meta.tts.script`)

1. మీ కుక్కకు మీకన్నా ఎక్కువ తెలివి, ఎక్కువ బలం ఉంటే... అది మీ మాట వింటుందా? మీ కంట్రోల్లో ఉంటుందా? సేమ్ ఇదే సిట్యుయేషన్ ఇప్పుడు ఏఐ డెవలప్మెంట్లో జరుగుతోంది. అదే 'ఏఐ సింగులారిటీ'!
2. ప్రస్తుతం X లో ఇదే హాట్ టాపిక్. కొంతమందైతే మనం ఆల్రెడీ సింగులారిటీలోకి ఎంటర్ అయిపోయాం అంటున్నారు.
3. సింపుల్గా చెప్పాలంటే, ఇప్పటివరకు మనం ఏఐకి డేటా ఇచ్చి ట్రైన్ చేస్తున్నాం. కానీ ఒక పాయింట్లో, ఏఐ మనకన్నా స్మార్ట్ అయిపోయి... మనుషుల హెల్ప్ లేకుండా, అదే తనని తాను అప్గ్రేడ్ చేసుకోవడం స్టార్ట్ చేస్తుంది. అదే సూపర్ ఏఐ!
4. **ఊహించండి...** అప్పుడు టెక్నాలజీ స్పీడ్ ఎలా ఉంటుందంటే... మనం ఒక కొత్త టెక్నాలజీ కనిపెట్టడానికి 100 ఏళ్లు పడితే, ఆ సూపర్ ఏఐ దాన్ని కేవలం 100 సెకండ్లలో ఫినిష్ **చేసేయొచ్చు!**
5. అంతా బాగానే ఉంది అనుకుంటున్నారా? ఇక్కడే పెద్ద ట్విస్ట్ ఉంది! మనకు నేలపై ఉండే చీమలు ఎలా కనిపిస్తాయో... ఆ సూపర్ ఏఐకి మనం అలా కనిపిస్తాం. మనం దాన్ని 'స్విచ్ ఆఫ్' చేయాలన్నా కూడా, అది మనకన్నా 10 స్టెప్స్ ముందు ఆలోచిస్తుంది.
6. సో మీ ఒపీనియన్ ఏంటి? ఏఐ మన లైఫ్ని హెవెన్ చేస్తుందా, లేక టెర్మినేటర్ సినిమాని లైవ్లో చూపిస్తుందా? కామెంట్లో చెప్పండి! **ఇంతకీ... ఆ కుక్క ఎవరు?**

Bold = changed from the original draft.

## Fact sheet (every post on screen is real, verbatim and dated)

| On screen | Where / when | Source |
|---|---|---|
| Elon Musk: "We have entered the Singularity." | X post, 4 Jan 2026 | [Yahoo Finance / Fortune](https://finance.yahoo.com/news/elon-musk-says-entered-singularity-185946780.html) |
| Elon Musk: "Welcome to the Singularity" | X post, 3 Dec 2026 | [Crowdfund Insider, Dec 2026 (embedded post)](https://www.crowdfundinsider.com/2026/12/327167-tesla-spacex-ceo-elon-musk-hails-technological-singularity-as-ai-sparks-explosive-growth-in-math-breakthroughs-and-cyber-threats/) |
| Sam Altman: "we are on the eve of the singularity." | a16z podcast, 6 Dec 2026 (spoken; card tagged PODCAST) | [Substack breakdown](https://samdheepak.substack.com/p/decoding-the-ai-singularity-comment), [Engatica](https://engatica.com/blog/the-singularity-is-here/) |
| Elon Musk: "Yeah, we're in the singularity, yeah." | Tim Pool Show, 7 Dec 2026 (spoken; card tagged INTERVIEW) | [Substack breakdown](https://samdheepak.substack.com/p/decoding-the-ai-singularity-comment), [Capital on X](https://x.com/Capitalnewsco/status/2129781809051217955) |
| "100 YEARS → 100 SECONDS" | Thought experiment, labelled "SUPER AI (imagine)" | — |

Before the final render, open each source once more; if any wording differs, fix the card text, never the meaning. No platform logos and no fake like/view counts on the cards.

## Shot list (preview times; final times follow the Charon voice via `anchorText`)

| # | Time | Voice (anchor) | Visual | On screen | Style / technique |
|---|---|---|---|---|---|
| 1 | 0.0-3.2 | మీ కుక్కకు… | Original illustration: bright sky-blue sunburst, a glowing white robot holding the leash of a small confused dog. Already complete on frame 1 (skipIntroSec 0.8), mean luma ≈ 150. **Beat** (boom + hit). | AI / SINGULARITY? | `pro_cold_open` (+ new `scale`, `skipIntroSec`), `assets/images/singularity_hook_dog_robot.svg` |
| 2 | 3.2-5.8 | అది మీ మాట… | Letters morph: "SIT!" on warm yellow (YOU:) becomes "SIT?" in yellow on ink (SMARTER DOG:). Silent cut. | SIT! → SIT? | `pro_text_match_cut` morph |
| 3 | 5.8-8.8 | సేమ్ ఇదే… | Keynote type blurs in with a cyan-blue gradient and light sweep. **Beat.** | SAME STORY. NOW WITH AI. / AI SINGULARITY | `pro_keynote_glow` |
| 4 | 8.8-11.2 | ప్రస్తుతం… | "Singularity" stays locked and marker-highlighted while 10 original typeset pages flash behind it, accelerating. | Singularity | `pro_text_match_cut` pages (Vox / Johnny Harris trend) |
| 5 | 11.2-16.4 | కొంతమందైతే… | 4 real posts stack up on a light dot-grid paper; each new card slides up, older ones dim and shrink back; "singularity" is marker-highlighted. Footnote with sources. | THEY SAID IT + the 4 posts | **new** `pro_post_stack` |
| 6 | 16.4-20.2 | సింపుల్గా… | Navy screen; "HUMANS train AI" prompt pill, connectors draw to DATA / TRAINING / UPGRADE, merge into "AI v1 made by humans". | TODAY | `pro_node_flow` |
| 7 | 20.2-24.8 | కానీ ఒక పాయింట్లో… | Terminal types `ai.train(self)`, `v1 -> v2 -> v5 -> v50`, `human_help = 0`, lime result pill. | AI upgrades ITSELF / NO HUMANS NEEDED | `pro_terminal` |
| 8 | 24.8-27.0 | అదే సూపర్… | Big warm-gradient letters. **Beat.** | SUPER AI | `pro_keynote_glow` |
| 9 | 27.0-30.2 | ఊహించండి… | Cream Vox desk: red curve draws flat then shoots up, "???" tag, note marker. | IMAGINE the speed / And it keeps speeding up. | `pro_vox_line` |
| 10 | 30.2-34.0 | మనం ఒక కొత్త… | "100 YEARS" (grey on paper, HUMANS) morphs letter by letter into "100 SECONDS" (yellow on electric blue, SUPER AI (imagine)). **Beat.** | 100 YEARS → 100 SECONDS | `pro_text_match_cut` morph |
| 11 | 34.0-35.8 | అంతా బాగానే… | RGB-split glitch, scanlines. **Beat** (glitch counts as one). | BUT... BIG TWIST | `pro_glitch` |
| 12 | 35.8-40.2 | మనకు నేలపై… | Original illustration in 3 sliding slices: a giant robot face looks down, cyan scan beams on tiny humans marching like ants, red target ring. | TO SUPER AI / WE = ANTS | `pro_split_reveal`, `assets/images/singularity_ants.svg` |
| 13 | 40.2-44.8 | మనం దాన్ని… | Dark Vox slide: "SWITCH OFF" is struck out in red, "10 STEPS AHEAD" types in. **Beat + the one alarm** (sfxCues at 1.4 s, gain 0.8). | We try to SWITCH OFF → 10 STEPS AHEAD / It already knows. | `pro_vox_strike` |
| 14 | 44.8-49.6 | సో మీ ఒపీనియన్… | Split poll: bright utopia city (left) vs red-eyed machine (right, grey), halves take turns lighting up. | HEAVEN or TERMINATOR? / BOOM vs DOOM / COMMENT cheyyandi | `pro_poll_ender`, `singularity_heaven.svg`, `singularity_doom.svg` |
| 15 | 49.6-52.2 | ఇంతకీ… | Back to the frame-1 picture (same image, same framing) so the replay runs straight on. **Beat.** | SO... WHO'S / THE DOG? | `pro_cold_open` |

Captions (`meta.captions`, keywords mode, 92 px, key word yellow): SMARTER DOG? · AI SINGULARITY · HOT on X · ALREADY inside? · WE train AI · NO human help · SELF upgrade · SUPER AI · IMAGINE... · 100 YEARS · 100 SECONDS · BIG TWIST · we = ANTS · SWITCH OFF? · 10 STEPS ahead · HEAVEN or TERMINATOR? · WHO's the DOG?

## Sound

Palette `intense`, music bed at -15 dB, `cutSfx: "beats"`. Sounds only on scenes 1, 3, 8, 10, 11, 13, 15 (hook, name drop, super AI, the number, twist, switch-off, loop). All other cuts are silent. Exactly one alarm (scene 13). Template detail sounds (terminal typing, the strike) stay quiet under the voice.

## Visual system

- No stock images. 4 original flat-vector illustrations (`assets/images/singularity_*.svg`, PNG renders next to them).
- Colour code: cyan `#22D3EE` = AI, yellow `#FACC15` = the punch word, red = danger / the switch-off, electric blue = the super-AI side of the 100 → 100 match cut.
- Bright looks open the video (sky blue, warm yellow); dark looks (keynote, terminal, glitch) only after 3 s.
- One focal point per shot; every shot is moving on its first frame.

## Code added for this video

- `engines/remotion/src/pro/PostStack.tsx`: `pro_post_stack` (real, dated posts as brand-free cards). Registered in `StudioIndex.tsx`, the validator and `sound_design.py`.
- `pro_cold_open` now takes `scale` (shrink long titles) and `skipIntroSec` (frame 1 already complete).

## Build

```
node scripts/validate_storyboard.mjs storyboards_archive/ai_singularity.json
# silent preview (what was shown to Ramakanth)
node scripts/render_clips_local.mjs --storyboard storyboards_archive/ai_singularity.json --out out/clips
# after "go": copy to storyboard.json and run the full pipeline (Charon voice, captions, sound, QA)
python scripts/render_local.py
python scripts/qa_video.py out/final_video_vertical.mp4
```

QA must show no `hook` error (frame 1 luma ≈ 150 in the preview) and no `sound` error (one alarm, sounds on beats only). Look at frame 0 at full size before sending.

## v2: cut-out scenes (`pro_cutout_stage`, `engines/remotion/src/pro/CutoutStage.tsx`)

Layered stage: real cut-outs (rembg isnet + white sticker outline, `assets/cutouts/sing_*.png`), per-layer keyframes `keys[{t,x,y,s,r,o}]` with eased moves, depth blur and parallax (`z`), glow + pulse rings, ghost trails, text placed BEHIND a subject by `order`, animated meters, flash and shake on beats.

| Scene | What happens |
|---|---|
| s01 hook (0-5.8 s) | Bright sky rays, "AI / SINGULARITY?" behind a real man and a golden retriever from frame 1. A glowing brain lifts off the man's head and flies to the dog with a ghost trail; the MAN TELIVI meter drops 92 → 31, DOG TELIVI climbs 18 → 99. On "ఎక్కువ బలం" the dog grows (flash + shake, STRONGER). Man: "SIT!", dog: "NO.", the man shrinks. |
| s03 same story | Navy grid, "AI SINGULARITY", the brain zooms in and swells with cyan rings over a small man. |
| s05a Musk | "SINGULARITY" behind Musk's cut-out; his two real posts pop in as quote cards with date labels. |
| s05b Altman | Same layout on blue with the a16z quote. |
| s08 SUPER AI | Purple rays, the brain glows gold and pulses between "SUPER" and "AI" (flash + shake). |
| s12 ants | Real weaver-ant macro cut-out under "WE = ANTS", a row of tiny people marching below. |
| s15 loop | Big happy golden retriever with the glowing brain on its head, the small man labelled "YOU?", "WHO'S THE DOG?". |

## v3 (12 Dec): every scene has images, every frame checked

All 16 scenes now carry real pictures (R19). New since v2: "HOT ON X" collage (Musk, Altman and the man under flying #Singularity chips), WE TRAIN AI (data pills fly from the man into a hologram brain, AI v1 meter), AI UPGRADES ITSELF (the brain clones v2 / v5 / v20 / v50 with circuit pulses, the man is pushed out, HUMAN HELP = 0), IMAGINE tech speed (the brain rockets past the man), **100 YEARS** Vox collage (Edison, Wright 1903, ENIAC, NASA Mission Control, JPL clean room, a coder, behind/around a giant 100 YEARS), **100 SECONDS** (cyan hologram brain with scan beam and circuits over a giant 100 SECONDS), BIG TWIST over a red-glowing brain, SWITCH OFF? → TOO LATE / 10 STEPS AHEAD with a red hologram brain (the one alarm), and a real-photo HEAVEN (happy dog + brain) vs DOOM (red brain + ant) poll.

QA: `qa_video.py` 0 errors, including the new every-frame **glitch** check. Render with Chrome **headless-shell** (`REMOTION_BROWSER=.../chrome-headless-shell`); the full desktop Chrome in new-headless mode produced 42 tiled/broken frames in this video.
