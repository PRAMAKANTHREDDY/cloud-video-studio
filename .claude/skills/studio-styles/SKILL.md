---
name: studio-styles
description: Build any of the 12 studio styles from the "remotion styles" YouTube trend (pro_studio_white, pro_benchmark, pro_terminal, pro_app_flow, pro_paper_diorama, pro_pixel, pro_node_flow, pro_editorial_serif, pro_number_stack, pro_keynote_glow, pro_particle_network, pro_ai_chat) and the Vox data desk (pro_vox_isotype, pro_vox_stack, pro_vox_line, pro_vox_receipt, pro_vox_rank, pro_vox_strike) for 9:16 Shorts or 16:9 videos. Use when a tech script needs an A vs B speed test, code or terminal, app walkthrough, AI chat, AI pipeline, big-number stack, keynote line, network or data shot, pixel-art gaming fact, or a paper-collage scale fact.
---

# Studio styles

Reference: `docs/STUDIO_STYLES.md` (looks, props, source videos). Code: `engines/remotion/src/pro/StudioStyles*.tsx`.
Example storyboard: `examples/studio_styles_demo.json`.

## Pick by what the line says

- "X is N times faster / cheaper than Y" → `pro_benchmark` (put the real measured numbers in `a.time` / `b.time`).
- A command, code, hack, or "one line of code" → `pro_terminal`.
- "How does this app / service work" → `pro_app_flow` (generic brand colour and logo text, never a real logo).
- "How the AI makes this" / pipeline / steps that merge → `pro_node_flow`.
- "I asked an AI" / an answer to a question → `pro_ai_chat`.
- 2-4 numbers in a row → `pro_number_stack`. One huge statement or the twist → `pro_keynote_glow`.
- Internet, servers, model size, users online → `pro_particle_network`.
- Physical scale (cables, rockets, satellites, ships) → `pro_paper_diorama`.
- Gaming or old-tech history → `pro_pixel`. Feature list with a device → `pro_studio_white`.
- Per-person number → `pro_vox_isotype`. Money / chips / servers piling up → `pro_vox_stack`. A trend that is "speeding up" → `pro_vox_line`. Cost breakdown → `pro_vox_receipt`. Biggest of several → `pro_vox_rank`. Myth vs truth word swap → `pro_vox_strike`. Add `corner` for a live ticking counter.
- Calm A/B comparison or chapter opener (long videos) → `pro_editorial_serif`.

## Checks before pushing

1. Text on screen is English / Tenglish, 3-5 words per item; numbers match the script.
2. Scene 1 using a studio style sets `skipIntroSec` (0.5-0.8) so frame 1 is complete and bright.
3. Mark the payoff scenes `"beat": true` (benchmark stamp, keynote line, diorama tag); others stay silent.
4. `node scripts/validate_storyboard.mjs <storyboard>` and `cd engines/remotion && npx tsc --noEmit`.
5. Renders happen in GitHub Actions, never on the laptop.
