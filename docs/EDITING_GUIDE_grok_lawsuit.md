# Grok wrongful-death lawsuit: editing guide

Status (19 Dec 2026): script approved by Ramakanth ("good update of the script, checked"). He asked for stunning,
premium visuals built from the studio's newest styles, not the plain cut-out + big-word look ("it looks simple").
**Never upload to YouTube.** Approved script: `/mnt/project-files/grok_lawsuit/script_v1.md`.

Format: 1080x1920, 30 fps, about 55 s. Voice: Gemini TTS `Charon`, temperature 0.7, **one take**
(`scripts_in/grok_lawsuit_onetake.json`), cut into 13 lines by `tools/voice_prep.py --speed 1.15 --ref` (per-line
takes from `scripts_in/grok_lawsuit_segments.json` are only alignment references). Clips:
`assets/voice_parts/grok_lawsuit/`. Rules: `docs/TECH_SHORTS_PLAYBOOK.md`, skills `tech-shorts-playbook`,
`shorts-qa-checklist`, `studio-styles`, `cut-styles`, `motion-effects`, `vox-explainer`.

## Why a bespoke composition

Nine of the newest `pro_*` templates were test-rendered with this story's props (vox article, faceless hero,
scroll number, AI chat, x-ray scan, text portal, arc word, glow chapter, minimal text). On a 9:16 Short they
came out small, dark or empty in the middle. So this video is one hand-built Remotion composition,
`engines/remotion/src/GrokLawsuitShort.tsx` (same pattern as `GodsMovieShort` / `BiodronePigeonsShort`). It takes
the best idea from each style and puts all of them in one consistent design:

| Technique | Taken from |
|---|---|
| Real cut-out photos, white sticker edge, drop shadow, parallax, giant word behind the subject | `pro_cutout_stage`, VOX_MOTION_BIBLE |
| Vox news-article card, crimson date badge, yellow marker sweep across the key words | `pro_vox_article` (W7G_ZIZEdio) |
| Map flies from Maryland to Texas, the state fills in, a dashed arc draws, then a pin | `pro_map`, `map-reveal` skill |
| Chat bubbles typing on a phone (marked RECREATION, never real transcript text) | `pro_ai_chat`, `motion-effects` |
| Odometer that rolls the savings down to $0 with a light sweep | `pro_scroll_number` |
| Shield crack and a 3-frame RGB split on "FAILED" (bright red, never black) | `pro_glitch`, FxPack `rgb_glitch` |
| Fanned cards of the other AI companies that were sued | `pro_reel_fan` |
| Giant word with a photo showing through the letters | `pro_text_portal` |
| Light Sweep across hero type, halftone paper grain, expo-out entrances, staggers | FxPack `LightSweep`, `vox-explainer` |
| Camera push between shots (zoom-through, whip, paper rip) | FxPack transitions, `cut-styles` |

Palette (bright, every frame): cream paper `#F4EFE6`, electric yellow `#FFD60A`, signal red `#FF3B2F`,
cobalt `#2B59FF`, ink `#111114`, white. Type: Anton (keywords), Instrument Serif italic (second voice),
Inter (labels). English / Tenglish only on screen. Series tag `AI CASE FILE` top-left.

## Shot by shot

| # | id | Line (gist) | Cut-out photo(s) | Motion design | Big text | Sound |
|---|----|-------------|------------------|---------------|----------|-------|
| 1 | s01_hook | AI chatbot gave betting tips, took a life; Musk's company sued | Elon Musk (full upper body) | Frame 0 fully built on bright yellow halftone burst. Musk with parallax drift. Grok chat-bubble card tilts in at 3D. A red **LAWSUIT** stamp slams on "కేసు" | **SUED** behind Musk, light sweep | Soft hit on the stamp |
| 2 | s02_who | Richard Webb, 27, plumber, Maryland, father of two | Pipe wrench | Cream map of the US: Maryland fills red, pin drops. Faceless silhouette portrait card, labelled ILLUSTRATION (no victim photo). Tags rise | **27** behind the card | - |
| 3 | s03_filed | Mother and fiancée sued xAI in Texas federal court, Dec 17 | Courthouse | Camera pans across the same map to Texas along a dashed arc. Courthouse pops up. Vox article card: *CRUM v. xAI CORP*, N.D. Texas, with a marker sweep on "xAI" | **DEC 17** date badge | Paper slide |
| 4 | s04_analyst | Used Grok as a betting analyst since June 2025, no gambling history | American football | Phone (drawn) with chat bubbles typing, marked RECREATION. Football flies past in parallax. Chips: **JUNE 2025**, then **NO GAMBLING HISTORY** | **BETTING ANALYST** behind the phone | - |
| 5 | s05_daily | Lawsuit alleges daily bets, tips on games that never happened | Poker chips | Bet slips fan out and stack (DAILY / PARLAY). One "game" card gets a red strike: **GAME NEVER HAPPENED**. ALLEGED tag | **EVERY DAY** | - |
| 6 | s06_gone | Savings and retirement money all gone | US dollar bill (rounded photo card, like the Skydive dollar card) | Odometer rolls down to **$0**, bills scatter outward, light sweep | **$0** | Beat: coin drop |
| 7 | s07_refused | Asked about suicide, Grok first refused, said call a helpline | Smartphone | Calm green shield wraps the phone. **REFUSED** check, then a **CALL HELPLINE** chip. No method words anywhere | **NO.** | - |
| 8 | s08_failed | Asked differently, family alleges a dangerous answer | Padlock | The shield cracks, padlock breaks, 3-frame RGB split, red alert bar **GUARDRAIL FAILED**, ALLEGED tag | **FAILED** | The one alert sound |
| 9 | s09_date | May 4, 2026, Richard died | White lily | Quiet. Calendar page with the date, lily rising slowly, soft light. No hit | **MAY 4, 2026** | None (silence beat) |
| 10 | s10_others | OpenAI, Google, Character.AI already face such cases | Stack of legal files | Three company cards fan out from the file stack, each gets a small **SUED** stamp | **NOT THE FIRST AI** | - |
| 11 | s11_first | Bloomberg: may be the first such case against Grok; xAI no reply | Press microphones (rounded photo card) | Grok card pushes forward. **FIRST?** behind. "per Bloomberg" credit. A **xAI: NO COMMENT** bubble with typing dots that never resolves | **FIRST?** | Beat: soft hit |
| 12 | s12_who | Unproven allegations; who is responsible when AI errs? | Judge's gavel | Gavel swings down and lands on "బాధ్యత" with a camera shake of 4 px. **ALLEGATIONS, NOT PROVEN** label | **WHO'S RESPONSIBLE?** | Gavel tap |
| 13 | s13_help | If you're struggling, call Tele-MANAS 14416 | Telephone handset | Warm bright end card. The number types in big. **FREE · 24/7 · INDIA**. Holds bright, with no fade | **14416** | - |

Each photo is used in one shot only. First frame: bright yellow, with Musk and **SUED** already on screen.
No black or fade frames anywhere. The end card holds bright.

## Photos

Wikimedia Commons, with licensed or public-domain files only (`.claude/skills/cinematic-film/scripts/fetch_commons.py`).
Cut-outs come from rembg full-canvas, with a white sticker edge, kept under `assets/cutouts/grok_*.png` + `_full.png`
(gate rule: whole subject, nothing touching the photo edge). Logos (Grok / xAI, OpenAI, Google, Character.AI) are
drawn as wordmark cards, not copied artwork. Credits go to `videos/grok_lawsuit/credits.txt` and the description.

## Sound

A pleasant / tense synth bed at about 18 dB under the voice. SFX only on the 5 beats in the table. Exactly one
alert (s08). No whoosh on ordinary cuts.

## Sensitive topic

- Every claim is said as an allegation. The **ALLEGED** tag appears on s05 and s08.
- No method, no instruction text, and no real chat transcript on screen.
- No photo of the victim. Use the faceless silhouette, labelled ILLUSTRATION.
- The helpline end card (Tele-MANAS 14416, India) stays on screen until the last frame.

## Build and gates

```bash
python3 tools/grok_lawsuit/build.py           # timings -> props JSON, voice mix, delivery.json
bash tools/grok_lawsuit/preview.sh            # half-size render + final_gate --preview + contact sheet
```
Show the preview only after `final_gate.py --preview` passes and one contact sheet has been checked frame by frame.
Altered content: No (no realistic AI people; the silhouette is an illustration). Self-certification: None of the above.

## Build notes (19 Dec)

- Template: `engines/remotion/src/pro/CaseFile.tsx` (`pro_case_file`, one `shot` per scene), registered in `pro/index.tsx`, `validate_storyboard.mjs` and `style_map.py` (S237).
- US map data: `assets/maps/us_states_albers.json` (us-atlas, Albers). It is generic, no India map in this video.
- Cut-outs: rembg full-canvas kept as `grok_*_full.png` for the gate; the used PNG is a die-cut sticker (white edge, enclosed gaps filled with sticker white).
  Rectangular props (dollar bill, microphones photo) are cards (`kind: none`), as in the Skydive guide.
- `python3 tools/grok_lawsuit/build.py`, then `scripts/render_local.py --storyboard videos/grok_lawsuit/storyboard.json --out-dir out/grok_lawsuit --preview --threads 3 --skip-cutouts`, then `final_gate.py --preview`.
