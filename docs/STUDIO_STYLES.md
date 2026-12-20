# Studio styles (Dec 2026)

Twelve `pro_*` templates rebuilt from the motion-graphics styles trending in the YouTube results for
**"remotion styles"** (Claude Code + Remotion creators). They are original and brand-free: no stock images, no
real logos, English / Tenglish text only. Every one works in **9:16 Shorts and 16:9 long videos** (sizes from
`useLayout()`; the layout switches between stacked and side-by-side) and keeps moving on every frame.

Code: `engines/remotion/src/pro/StudioStyles.tsx` (1-6), `StudioStyles2.tsx` (7-12), registry `StudioIndex.tsx`.
Demo: `examples/studio_styles_demo.json` (set `meta.width/height` to 1920x1080 for the 16:9 version).
Skill: `.claude/skills/studio-styles`.

| # | type | Looks like | Use it for | Seen in (YouTube search "remotion styles") |
|---|---|---|---|---|
| 1 | `pro_studio_white` | Off-white keynote page, floating phone / laptop with soft shadow, keyword in a coloured pill, checklist slides in | Product or feature explainers, "no X, no Y, no Z" | "One skill and Claude Code becomes a full motion design studio" |
| 2 | `pro_benchmark` | Two dark terminal cards (A vs B), commands type, race bars + live timers, winner stamp | "X is 2x faster than Y", any measured comparison | "I Timed Remotion vs HyperFrames" |
| 3 | `pro_terminal` | Black dot grid, acid-lime accents, code types itself, keywords boxed in lime, result pill | Dev / AI / hacking facts, "one command does this" | "I Made 3 Animation Styles Using Only Claude and Remotion" |
| 4 | `pro_app_flow` | Flat brand colour, search bar types, result cards pop, vehicle crosses a skyline with a progress bar, logo card | How an app or service works, step by step | "I Created a Blinkit Ad with Claude Code + Remotion" (rebuilt generic, no brand) |
| 5 | `pro_paper_diorama` | Layered paper waves or hills in parallax, hero tucked between layers (sandwich trick), price-tag sticker, motion on twos | Infrastructure / scale facts (undersea cables, rockets, satellites) | "Claude Fable 5 + Remotion Built This $1,000 Collage Animation" |
| 6 | `pro_pixel` | 8-bit pixel scene, in-house 5x7 pixel font, hopping sprite, score counter | Gaming and tech-history facts | "I Made 3 Animation Styles..." (8-bit chapter) |
| 7 | `pro_node_flow` | Navy screen with soft light blobs, prompt pill, glowing connectors draw to node cards, merge into a lit output | How an AI or a pipeline works | "Motion Graphics like a Pro Editor" |
| 8 | `pro_editorial_serif` | Cream paper, italic serif headline with an underlined accent word, two outlined cards whose points tick in | Calm comparisons, chapter openers in long videos | "Everything Claude Code + Remotion Can Do in 2026" |
| 9 | `pro_number_stack` | 2-4 huge numbers rolling up like slot counters, labels, divider lines, last number in accent | "3 numbers you didn't know" | "Everything Claude Code + Remotion Can Do in 2026" |
| 10 | `pro_keynote_glow` | Near-black, big statement letters blur in, light sweep across the type, last line in a warm gradient | Launch moments, the twist / payoff line | "Everything Claude Code + Remotion Can Do in 2026" |
| 11 | `pro_particle_network` | Particles assemble and link into a network, key nodes light up with rings, glass stat card | Internet, AI model and data facts | "Motion Graphics like a Pro Editor" |
| 12 | `pro_ai_chat` | Clean chat window: prompt types and sends, "Thinking..." shimmer, answer streams with highlighted words, result card | "I asked an AI...", explaining an answer | prompt-bar demos across the results |

## Props

Common to all: `motion` (camera move, see PRO_TEMPLATES), `accent` (main colour), **`skipIntroSec`** (start the
scene that many seconds into its own animation so frame 1 is already complete; use it when a studio style is the
**first scene**, because of the bright, complete first-frame hook rule).

| type | Props |
|---|---|
| `pro_studio_white` | `kicker`, `title`, `highlight[]`, `items[]`, `itemsAtSec` (1.1), `itemGap` (0.45), `device` (`phone` \| `laptop`; default phone on 9:16, laptop on 16:9), `screen{label, value, prefix, suffix, decimals, caption, bars[]}`, `image` (picture on the screen instead) |
| `pro_benchmark` | `kicker`, `title`, `highlight[]`, `a{name, time, cmd, color}`, `b{...}`, `unit` ("s"), `lowerIsBetter` (true), `raceAtSec` (0.8), `raceSec` (2.4), `stamp` (auto "B 2.0× FASTER") |
| `pro_terminal` | `title`, `highlight[]` (boxed in title and code), `lines[]`, `cps` (38), `typeAtSec` (0.5), `prompt` ("$"), `result{text, atSec}`, `file` |
| `pro_app_flow` | `brand` (#FFD60A), `ink`, `title`, `query`, `results[]{label, sub, color}`, `status{label, done}`, `logo{text, tagline}`, `vehicle` (`drone` \| `scooter`), `at{type, results, progress, logo}` (seconds) |
| `pro_paper_diorama` | `world` (`sea` \| `hills`), `hero` (`ship` \| `rocket` \| `satellite`), `image` (transparent PNG hero instead), `title`, `tag{text, sub, atSec}`, `sky`, `palette[]` (back to front), `onTwos` (true) |
| `pro_pixel` | `title`, `sub`, `stat{value, label, prefix, suffix, atSec}`, `sprite` (`robot` \| `chip` \| `rocket`), `palette{sky, ground, ink, accent}`. Font covers A-Z 0-9 . , ! ? : % $ + - / ' |
| `pro_node_flow` | `kicker`, `prompt`, `nodes[]{label, sub}` (2-4), `output{label, sub}`, `nodesAtSec` (0.8), `outputAtSec` |
| `pro_editorial_serif` | `kicker`, `title`, `highlight[]`, `cards[]{tag, title, points[], color}` (1-2), `footer` |
| `pro_number_stack` | `title`, `highlight[]`, `items[]{value, label, prefix, suffix, decimals}` (2-4), `dark` (false) |
| `pro_keynote_glow` | `lines[]` (1-3; on 9:16 long lines break one word per line), `kicker`, `sub`, `accent`, `accent2` |
| `pro_particle_network` | `title`, `stat{value, prefix, suffix, label}`, `count` (70-80), `lights` (5) |
| `pro_ai_chat` | `prompt`, `answer`, `highlight[]`, `result{value, label}`, `name` ("Assistant"), `sendAtSec`, `thinkSec` (0.8), `wps` (11) |

## Rules that still apply

- Hook rule: if a studio style is scene 1, set `skipIntroSec: 0.5-0.8` so the first frame is complete. The light
  styles (studio white, benchmark, app flow, paper diorama, editorial serif, number stack, AI chat) are already bright.
- Sound: these scenes are silent on the cut unless the scene has `"beat": true` (benchmark winner, keynote line and
  diorama tag are good beats). Moods are set in `scripts/sound_design.py`.
- One idea per shot: keep `items`, `nodes`, `cards` and `lines` short (3-5 words each).
- Facts on screen must match the script; the demo numbers are placeholders.

## Vox data desk (round 3)

Six data layouts on cream newsprint (dot texture, italic serif headlines with yellow marker words, footnote, motion
on twos), rebuilt from the demo in "Claude Opus 5.5 Is INSANE at Vox-Style Motion Graphics". The grey-paper option
with orange edge bars comes from "I Made Vox-Style Motion Graphics Using Only Claude Code & Remotion" (its other
looks, ship on sea / price tag / cut-outs / map, are already covered by `pro_paper_diorama`, `pro_cutout` and `pro_map`).
Code: `engines/remotion/src/pro/VoxDesk.tsx`. Demo: `examples/vox_desk_demo.json`. These scenes skip the mood vignette.

| type | Looks like | Props |
|---|---|---|
| `pro_vox_isotype` | Rows of icons (person / phone / chip), big red per-person number counts up, one icon turns red with a marker circle | `value`, `prefix`, `suffix`, `decimals`, `caption`, `icon`, `rows`, `cols`, `highlightIndex`, `valueAtSec` |
| `pro_vox_stack` | Illustrated bricks (cash / chip / server) pile up layer by layer while the number climbs | `value`, `prefix`, `suffix`, `label`, `item`, `stacks` (5), `layers` (7), `fillSec` (2.2) |
| `pro_vox_line` | Red line chart draws, pulsing end dot, end label + black year tag, note with marker ("And it's speeding up.") | `data[]`, `startLabel`, `endLabel`, `endTag`, `axisLabel`, `note{text, highlight[], atSec}`, `drawSec` |
| `pro_vox_receipt` | Paper bill prints line by line, one row highlighted yellow, tall red bar rises with a big red word | `header`, `items[]{label, value}`, `highlightIndex`, `total{label, value}`, `bar{label, height}`, `printSec` |
| `pro_vox_rank` | Redaction-style black bars grow, the biggest turns red, "BIGGEST" stamp | `items[]{label, value, display}`, `unit`, `stamp`, `growSec` |
| `pro_vox_strike` | Dark slide: a big word is crossed out in red, the real word types in, hourglass drains | `lead`, `word`, `replace`, `tail`, `strikeAtSec`, `hourglass` (true) |

Shared desk props: `title`, `highlight[]`, `source` (footnote), `paper` (`cream` \| `grey`), and
`corner{label, from, perSec, prefix, suffix}`: a live counter box in the top corner that keeps ticking (debt-clock look).

## Vox stage presets (round 4, grey paper)

From the second Vox demo ("I Made Vox-Style Motion Graphics Using Only Claude Code & Remotion"). Code:
`engines/remotion/src/pro/VoxStage.tsx`, demo `examples/vox_stage_demo.json`. Grey paper also adds an orange progress
bar that grows along the bottom edge over the scene. People default to illustrated stand-ins; pass your own
transparent PNG cut-outs (`meta.cutouts` / rembg) in `people[].image` to get the photo cut-out look.

| type | Looks like | Props |
|---|---|---|
| `pro_vox_stage` | Landmark low in frame; people rise from behind it one after another (left, then right) with an orange offset sticker outline; comic speech bubbles pop; or a halftone sea with a ship and a pop-in stat tag | `landmark` (`civic` \| `gate` \| `datacenter` \| `none`), `landmarkImage`, `people[]{image, kind (suit \| worker), side, atSec, bubble}`, `sea`, `hero` (`ship` or a PNG path), `tag{text, sub, icon, atSec}`, `title`, `paper`, `corner`, `source` |
| `pro_vox_flagmap` | Bold headline over a 3D extruded country map filled with flag stripes, sub-stat below, optional cut-outs at the sides | `country` (India uses the official boundary), `stripes[]`, `headline`, `sub`, `depth`, `people[]`, `paper`, `corner`, `source` |

## Cut-out stage (`pro_cutout_stage`, Dec 2026)

The default for Shorts beats since the R19 "no plain slides" rule. Code: `engines/remotion/src/pro/CutoutStage.tsx`. Example: `storyboards_archive/ai_singularity.json`.

- `bg{colors[2], rays, raysY, spot, spotY, grid, dots, image}`: rays are SVG wedges (never an animated conic gradient).
- `layers[]{image, x, y, h, z, in (pop|rise|drop|left|right|zoom|none), at, order, rotate, flip, float, shadow, glow, glowPulse, rings, trail, holo, holoHue, circuits, circuitCount, keys[{t,x,y,s,r,o}]}`: cut-outs (rembg + white sticker edge) or photo cards. `holo` + `circuits` turn a real brain / object into an "AI" hologram with scan beam and circuit pulses.
- `texts[]{text, x, y, size, color, stroke, box, font (anton|sans), order, at, in (slam|type|rise|none), rotate, keys}`: an `order` below a layer's puts the text BEHIND the subject.
- `meters[]{label, x, y, w, from, to, at, dur, color}`, `flashAt[]`, `shakeAt[]`.

## Viral documentary reel collage (round 5)

Rebuilt from *"I Made This Viral Reel Using ONLY Remotion & Claude Code"* (MoSidd). Code:
`engines/remotion/src/pro/ReelCollage.tsx`, demo `examples/reel_collage_demo.json`. Every template uses the shared
aged-film engine (`FilmLook`: 12 fps posterized time, gate weave, vertical scan lines, procedural grain, vignette,
warm/sombre grade). Any other `pro_*` scene can also opt into the same look with `props.filmLook: true` (or
`"base" | "sombre" | "warm"`).

| type | Looks like | Props |
|---|---|---|
| `pro_reel_portal` | Ornate gold picture frame on a crumpled paper wall; camera zooms through the frame portal into the background scene, with plaque & serif-italic captions | `image`, `bg`, `plaque`, `wall`, `zoomAtSec`, `zoomSec`, `captions[]`, `film`, `grade` |
| `pro_reel_offer` | Crimson sunburst, props slide in inside dashed wireframe diamonds, slot-machine number reel (`BILLION`/`MILLION`), B&W hero rises with optional screen-blend smoke & invert flicker | `left{image, label, atSec}`, `right{...}`, `word`, `counterAtSec`, `value`, `unit`, `reel[]`, `hero`, `smoke`, `smokeX`, `smokeY`, `caption`, `flickerAtSec`, `eyesY` |
| `pro_reel_clippings` | Vintage monochrome newspaper clippings slam onto a dark wood desk with 12 fps cutout boil and underlined serif caption | `clippings[]{headline, paper, date, image, sub, rotate, y}`, `atSec`, `gapSec`, `caption`, `highlight[]` |
| `pro_reel_ground_punch` | Optional glowing logo intro, then 2.5D grounded parallax punch (person scales faster around feet than background) + skewed self-cast shadow, left line stack, slide reveal with hand-drawn underline | `intro{image, text, color, sec}`, `bg`, `person`, `feetX`, `feetY`, `personHeight`, `punch`, `lines[]`, `icon`, `iconAfter`, `right`, `underline[]`, `underlineColor`, `slideAtSec` |
| `pro_reel_lamp` | Swinging pendulum overhead lamp lights a dark photo via screen-blend cone/pool, hold-keyframe chartreuse flicker box, and oval-circled serif headline | `image`, `lampX`, `lampY`, `swingHz`, `swingDeg`, `flicker{x, y, w, h, atSec}`, `lines[]`, `highlight[]`, `markAtSec`, `markColor` |
| `pro_match_cut` | Rapid visual/object match-cut: keeps each shot's focal anchor locked to the same screen point across cuts (with `anchor`, `iris`, or `split` wipe), accelerating momentum, cut-frame blur/flash, lock-ring/crosshair guide, and final hero title slam (pairs with `pro_text_match_cut` for text/pages match-cuts) | `shots[]{src, focusX, focusY, scale, rotate, label, monochrome, startSec}`, `mode` (`anchor` \| `iris` \| `split`), `cutSec`, `accelerate`, `beats[]`, `holdLastSec`, `anchorX`, `anchorY`, `guide` (`ring` \| `crosshair` \| `frame` \| `none`), `flash`, `title`, `highlight[]`, `kicker`, `counter`, `filmLook` |

## Tech Styles + Universal Filter & Transition Pack (round 6)

Code: `engines/remotion/src/pro/TechStyles.tsx` and `engines/remotion/src/pro/FxPack.tsx` (wired globally in `ProRouter`).

| type | Looks like | Props |
|---|---|---|
| `pro_bento_grid` | Glassmorphism 2x2 spec dashboard + hero tile where each metric lights up in sequence (Apple / Cleo Abram look) | `kicker`, `title`, `image`, `tiles[]{value, label, accent}`, `dark` |
| `pro_xray_scan` | Glowing horizontal laser scan bar wipes across a photo revealing a blueprint/X-ray cutaway layer + callout pins | `image`, `xrayImage`, `title`, `scanColor`, `pins[]{x, y, label}` |
| `pro_text_portal` | Live video/image plays inside a giant bold keyword on a bright matte card, then zooms through the word into full-bleed footage | `word`, `sub`, `video` \| `image`, `bg` |

### Universal Scene Props (works on ANY `pro_*` template)
- **`props.filter`**: `halation`, `chroma_edge`, `dof_focus`, `cctv_nvg`, `thermal_ir`, `riso_print`, `cinema_teal_orange`, `vhs_90s`, `keynote_clean`, `blueprint_cyan`.
- **`props.inTransition` / `props.outTransition`**: `whip_left`, `whip_right`, `whip_up`, `zoom_in_cut`, `zoom_out_cut`, `paper_rip`, `film_flash`, `rgb_glitch`, `card_flip_3d`, `slice_wipe`, `flare_wipe`.

## Viral Reference Styles + Light Sweep & Window Shadow (round 7)

Code: `engines/remotion/src/pro/ViralStyles.tsx`, `LightSweep` and `WindowShadowOverlay` in `FxPack.tsx` (universal via `props.lightSweep: true` or `props.filter: "light_sweep"`). Mapped automatically by beat in `scripts/style_map.py` and `scripts/make_video.py`.

| type | Looks like | Props |
|---|---|---|
| `pro_vox_article` | Exact `W7G_ZIZEdio` Vox news article (9:16 & 16:9): warm crumpled tan parchment, crimson date badge, direct-on-paper serif headline + animated yellow marker sweep + outlined photo | `source`, `date`, `headline`, `highlight`, `body`, `media`, `accent` |
| `pro_scroll_number` | Vertical odometer scrolling digits with expo-out inertia and specular Light Sweep | `eyebrow`, `prefix`, `value`, `suffix`, `subhead`, `media`, `accent`, `lightSweep` |
| `pro_faceless_hero` | `Dd_eEa_snT4` faceless steady character: unobstructed top word + crimson cross, framed portrait, floating glass stat badges + Light Sweep | `media`, `backdropWord`, `caption`, `badges[]`, `accent`, `lightSweep` |
| `pro_minimal_reel` | `MJHpo7pOaLg` #1 Object-Centered minimal: white/dark studio + sunlit `WindowShadowOverlay`, monochrome hero in bold circle + orbital ring + Light Sweep | `title`, `badge`, `media`, `dark`, `windowShadow`, `lightSweep` |
| `pro_minimal_char` | `MJHpo7pOaLg` #2 Character Pop-Out minimal: light studio grid + diagonal light beams + solid gradient rounded box with cutout person breaking out the top | `name`, `role`, `media`, `cutout`, `gradientFrom`, `gradientTo` |
| `pro_minimal_text` | `MJHpo7pOaLg` #3 Text-Centered minimal: sunlit blinds + giant italic outlined watermark + mixed-weight crimson highlight | `watermark`, `line1`, `highlight`, `line2`, `accent` |
| `pro_reel_fan` | `MJHpo7pOaLg` intro: glowing view counter + 3 readable fanned vertical cards springing out | `counter`, `label`, `cards[]{title, media}`, `accent` |
| `pro_minimal_bullets` | `MJHpo7pOaLg` breakdown: framed mini reel card + staggered diamond (`◆`) bullets | `title`, `media`, `bullets[]`, `accent` |
| `pro_glow_chapter` | `MJHpo7pOaLg` section pivot: giant metallic `#1` behind + neon-glowing title in front | `number`, `title`, `subtitle`, `accent` |
| `pro_iman_grid_card` | `Dd_eEa_snT4`: pure black fine-grid studio + floating 3D-tilted artifact card + Light Sweep | `media`, `label`, `caption`, `accent` |
| `pro_iman_arc_word` | `Dd_eEa_snT4`: moody dark scene + giant editorial serif word + animated hand-drawn white swoosh arc | `word`, `subtext`, `media` |

## Arthur Brooks Instagram Reels Motion System (round 8)

Code: `engines/remotion/src/pro/ArthurBrooksStyles.tsx` and `.claude/skills/arthur-brooks/SKILL.md` (inspected directly from `@arthurcbrooks` Instagram Reels `DgsSdPJNaAU`, `Dg2lyexMReS`, `Dc1F2ouMU8w`, `DgxblxLBtf_`). Mapped automatically in `scripts/style_map.py` and `scripts/make_video.py`.

| type | Looks like | Props |
|---|---|---|
| `pro_ab_protocol` | 3D wireframe gravity-well funnel + pearlescent hero sphere + 6 glowing rays to glass nodes + segmented progress stepper + glowing inline serif lower-third | `kicker`, `totalSteps`, `activeStep`, `stepTitle`, `nodes`, `coreLabel`, `heroLabel`, `caption`, `highlight`, `brand`, `media`, `accent` |
| `pro_ab_orbital` | Cosmic 3D tilted orbital ellipses + translucent coral/blue glass sphere revealing 3 nested glowing sub-spheres + top stepper + glowing serif caption | `kicker`, `subtitle`, `totalSteps`, `activeStep`, `pillars[]`, `coreLabel`, `caption`, `highlight`, `brand`, `media`, `accent` |
| `pro_ab_carousel` | Warm off-white gallery canvas + mixed sans/royal-blue italic serif header + horizontal 4:5 uncropped photo-card carousel | `lead`, `emphasis`, `cards[]{prefix, serif, media}`, `media`, `accent`, `brand` |
| `pro_ab_split_pill` | Uncropped 16:9 widescreen cinema frame on midnight cosmic canvas + rounded white pill-box hook banner + glowing inline serif lower-third | `pillText`, `media`, `caption`, `highlight`, `brand`, `accent` |
| `pro_ab_matrix` | Trim-path scientific dual-curve crossover chart with sweeping pearl orb + progress stepper + glowing serif takeaway | `kicker`, `stepTitle`, `xLabel`, `yLabel`, `curveALabel`, `curveBLabel`, `caption`, `highlight`, `brand`, `media`, `accent` |

## Zane Hoyer Vox Documentary Styles (round 9 — `#/banking/1..5`)

Code: `engines/remotion/src/pro/ZaneHoyerStyles.tsx` (16:9 native, responsive to 9:16). Preview composition: `ZaneHoyerShowcase`. Mapped automatically in `scripts/style_map.py`.

| type | Reference | Looks like | Props |
|---|---|---|---|
| `pro_zh_desk_collage` | `#/banking/1` (*The Birth of Banking*) | Overhead ivory graph-paper desk collage: scuffed mounted engraving/photo, peeking halftone portrait, angled vintage ledger, 4 dropping gold coins, brush title + yellow tape strips + opposing double underlines | `titlePrefix`, `stripTitle`, `bottomStrip`, `ledgerTitle`, `ledgerRows[]`, `media`, `portrait` |
| `pro_zh_split_portrait` | `#/banking/2` (*The Aviator*) | Ivory portrait sliced along crisp white diagonal seam revealing double-exposure sky/biplane + hairline dial + dotted year timeline (`1908` / `1972`) | `nameTop`, `nameBottom`, `yearStart`, `yearEnd`, `media`, `skyMedia` |
| `pro_zh_dual_chart` | `#/banking/3` (*After Sunset*) | Clean ivory editorial dual-line chart (`Jan`–`Dec`, navy vs terracotta) with sliding apricot highlight band, dashed ruler & navy delta pill badge | `titlePrefix`, `titleAccent`, `subtitle`, `note`, `seriesALabel`, `seriesBLabel`, `seriesA[]`, `seriesB[]`, `focusMonthIndex`, `deltaBadge`, `unitPrefix` |
| `pro_zh_torn_clipping` | `#/banking/4` (*Market Turmoil*) | Jagged torn off-white newsprint clipping on shaded grey backing with dotted crosshair grid, heavy masthead, condensed headline & dry-brush yellow marker sweep | `brand`, `section`, `headline`, `highlight`, `date`, `bodyText` |
| `pro_zh_sliced_diagram` | `#/banking/5` (*The Catch*) | Eggshell museum anatomy diagram: 5 monochrome slices separating to reveal persimmon-orange cross-sections + alternating vertical leader lines + wide-tracked footer | `title`, `footer`, `labels[]`, `accent` |
| `pro_zh_two_careers` | `#/banking/10` (*Two Careers*) | Bone-paper Cartesian grid (`2015–2025`, `1,100–2,100`), dual coral (`#D84B3A`) vs teal (`#0F7380`) curves, sharp endpoint tickets & 2 foreground monochrome commuters with oval face masks + swinging briefcases | `title`, `subtitle`, `years[]`, `seriesA[]`, `seriesB[]`, `colorA`, `colorB`, `leftCutout`, `rightCutout` |

## Zane Hoyer Maps / Atlas Styles (round 10 — `#/atlas/1..10`)

Code: `engines/remotion/src/pro/ZaneHoyerAtlas.tsx` (16:9 native). Preview composition: `ZaneHoyerAtlasShowcase`. Mapped automatically in `scripts/style_map.py`.

| type | Reference | Looks like |
|---|---|---|
| `pro_zha_split_flag_map` | `#/atlas/1` (*Eastern Mediterranean*) | Oblique 3D navy/turquoise relief map, extruded country with gold border, red hollow pin + split flag badge & yacht wake |
| `pro_zha_night_outline` | `#/atlas/2` (*Iceland After Dark*) | Label-free dark-navy bathymetry ocean, volcanic island with moonlit ice caps & dual luminous cyan coastline traces |
| `pro_zha_signal_lock` | `#/atlas/3` (*Signal Acquired*) | Oblique dark monitor frame, petrol-teal aerial harbour map, tightening amber hexagon reticle, `SIGNAL/ACQUIRED` tab & `CAM 04` |
| `pro_zha_dot_atlas` | `#/atlas/4` (*Australia*) | Deep navy coordinate grid, magenta dot-matrix continent + hot-pink rim, interior node & bent leader line callout |
| `pro_zha_night_route` | `#/atlas/5` (*The Night Route*) | Dark charcoal urban street grid & waterway, glowing amber route, white arrow, hollow pin & `TIME`/`DISTANCE` cards |
| `pro_zha_island_hop` | `#/atlas/6` (*Island Hop*) | Matte dark tilted grid, pale sage-mint extruded island chain, ivory rings & S-curved itinerary with 4 waypoint dots |
| `pro_zha_indigo_relief` | `#/atlas/7` (*New Zealand*) | Gallery-white plinth with deep indigo/violet sculpted 3D relief islands & ultra-thin wide-tracked title |
| `pro_zha_synoptic_weather` | `#/atlas/8` (*North Atlantic*) | Monochrome dark slate synoptic weather chart, pale landmasses, spiraling isobar contours & glowing white `L` center disc |
| `pro_zha_relief_diorama` | `#/atlas/9` (*Paris In Relief*) | Elevated 3/4 isometric travel-book diorama emerging from sage/powder-blue regional map with Seine, bridges & Eiffel Tower |
| `pro_zha_gold_peninsula` | `#/atlas/10` (*The Italian Peninsula*) | Espresso-umber recessed sea base map, raised brushed-gold 3D relief peninsula + islands & champagne-gold serif labels |
