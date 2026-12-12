# VOX_MOTION_BIBLE.md — Mixed-Media Vox / Paper-Cutout Animation System

This document permanently defines the visual language, animation choreography, typography rules, and Remotion template selection for **Cloud Video Studio** across BOTH **9:16 YouTube Shorts (`1080×1920`)** and **16:9 Long-Form Documentaries (`1920×1080`)**.

Visual references are archived in `docs/style_references/`.

> **Tech channel (Dec 2026):** for new Shorts, `docs/TECH_SHORTS_PLAYBOOK.md` wins where it differs from this bible: bright payoff-first hook, no black/fade in 0-3 s, English/Tenglish keywords only, sound on key beats only, and the premium craft bar (section 6 below).

---

## 1. Core Visual DNA (What Makes It True Vox / Mixed-Media Editorial)

1. **Monochrome / Halftone Cutout Subjects + Bold Color-Blocking:**
   - Never drop flat unstyled rectangular photos onto a plain black screen.
   - Extract transparent PNG subject cutouts in CI (`scripts/prepare_cutouts.py` using free `rembg`) and grade cutouts into crisp monochrome/high-contrast archival tone (`grayscale(100%) contrast(1.15)`), layered in **2.5D depth** against warm paper (`#E5DEC9` / `#DFDDD8`) and bold graphic color accents:
     - **Vox Signature Yellow:** `#F5C518`
     - **Editorial Burnt Orange:** `#E85002`
     - **Crimson Red:** `#C82822` / `#DC2626`
     - **Vintage Documentary Teal:** `#64B5AA`
     - **Ink Black:** `#111318`
2. **Tactile Paper & Stop-Motion Boil (8 fps):**
   - Animate subtle paper grain, halftone dot overlays, and `8 fps` micro-jitter (`posterizeTime` feel) so frames feel handcrafted like After Effects mixed-media motion graphics rather than sterile CSS slides.
3. **White Sticker Outlines & Solid Color Drop-Shadows:**
   - Cutout subjects either carry a **crisp white paper-sticker border** (multi-directional `drop-shadow` white ring) OR a **hard editorial color shadow** (e.g. `drop-shadow(-14px 10px 0 #E85002)`).
4. **Never Burn Hallucinated ASR Captions on Telugu, and no Telugu script on screen:**
   - `faster-whisper` (`small`/`base`) frequently hallucinates Devanagari Hindi or broken spellings on spoken Telugu.
   - **Rule:** Keep `meta.burnCaptions: false` (and `generate_captions: false`) by default for Telugu episodes. Since Dec 2026 all on-screen text is **English or Tenglish keywords** (`captions.mode: "keywords"`, 2-3 words, 80-100 px, key word yellow). See `docs/TECH_SHORTS_PLAYBOOK.md`.
5. **Telugu Typography & Ascender Clearance (Zero Touching Text):**
   - Telugu glyphs (`ఏ`, `ఓ`, `ౌ`, subscript `ొ` / `్త`) require taller vertical breathing room than Latin text.
   - **Mandatory rule:** Always use `lineHeight >= 1.24`, `gap >= 32px` between badges and headlines, and `paddingTop >= 10px` on oversized display numerals/stats so boxes and Telugu vowels **never collide**.
6. **Voice Pacing Rule:**
   - **Never** speed up a recorded `Charon` voiceover with `atempo` in FFmpeg—it introduces obvious robotic/chipmunk artifacts.
   - Instead, write tighter sentences and ask for brisk, energetic creator pacing directly in the Google AI Studio style prompt when recording.

---

## 2. Template Selection Matrix (Works in BOTH 16:9 Long-Form & 9:16 Shorts)

| Story Beat / Need | Remotion `type` | Reference Match | Visual Choreography |
| :--- | :--- | :--- | :--- |
| **Landmark / Vehicle / Character moving across scene** | `vox_color_band` | `ref_01`, `ref_02` | Warm paper + bold yellow/orange horizontal or diagonal band wiping across + B&W background landmark rising behind + B&W foreground cutout sliding smoothly across in front |
| **Historical Figure / Suspect / Key Year Reveal** | `vox_grid_portrait` | `ref_03` | Cream paper + localized graph-paper grid + B&W cutout with solid orange offset shadow + circular sepia portrait medallion + angled yellow trapezoid ribbon + orange-underlined year |
| **Evidence / Newspaper Headline + Person/Object** | `vox_red_circle_news` | `ref_11` | Light textured paper + top-left yellow banner + B&W subject cutout anchored over an expanding crimson circle + multi-column archival newspaper sheet with sweeping yellow highlighter |
| **Numbers, Trends, Financial Motive, Retention/Growth** | `vox_data_chart` | `ref_04` | Textured graph paper + animated red→green SVG area curve + dashed Bezier arrow + 2 floating matte-dark stat callout cards + animated hand-drawn red ink circle |
| **Rich Symbolic Collage / Climax / Place Montage** | `vox_sticker_collage` | `ref_06`, `ref_07`, `ref_08`, `ref_10` | Bold color-blocked backdrop (crimson/teal/split blue) + rising textured sunburst/moon disc + 3–4 white-bordered sticker cutouts animating in 8fps 2.5D parallax waves |
| **Chronological History / Multi-Year Case Progression** | `vox_timeline_scroll` | `ref_05`, `ref_09` | Smooth scrolling ink timeline track across warm paper connecting 3–5 dated milestones with popping white-bordered polaroids and bold year markers |
| **Demographics / "1 in 100" / Population Share** | `vox_population_grid` | `ref_16` | Warm paper + 100 animated minimalist human icons popping in waves with a highlighted subset count + legend (20×5 in 16:9, 10×10 in 9:16) |
| **Power Structure / Ownership / Political Hierarchy** | `vox_concentric_hierarchy` | `ref_17` | Concentric people rings zooming into the central leader node → navy leader-line → circular portrait + authority pills |
| **Multi-Factor Side-by-Side Institutional Comparison** | `vox_comparison_matrix` | `ref_19` | Hand-drawn crimson-ruled 3×2 comparison matrix on warm paper with navy pill headers and highlighted verdict cells |
| **Psychology / Dopamine / Mindset / Character Traits** | `iman_orbit_pills` | `ref_20`, `ref_21` | Dark glow void + rotating dashed orbit circle around subject cutout + glowing purple/green neon callout pills |
| **Tools / Myth vs Reality / Old vs New Choices** | `iman_icon_vs_grid` | `ref_13` | Rim-lit dark backdrop + floating white rounded tiles stamped with glowing red `✕` vs green `✓` badges |
| **Systems / AI Workflows / Global Networks** | `iman_glass_network` | `ref_14` | Floating frosted-glass UI node cards + glowing horizontal laser beam + spinning interlocking vector gears |
| **3 Core Pillars / Volume-vs-Quality Comparison** | `iman_3d_stage` | `ref_22`, `ref_23` | `mode: "pillars"` (3D receding crimson grid + glowing floor spotlight rings + glass cards) OR `mode: "stack_compare"` (3D floating page towers, e.g. *"15 pages of gold vs 300 pages of fluff"*) |
| **Government / Empire / Corporate Chain of Command** | `vox_org_tree` | `ref_25` | Warm map-paper backdrop + top apex silhouette + curved dashed ink paths + star/diamond-clipped portrait nodes |
| **Geopolitics / Wars / Historical Empire Borders** | `vox_geo_battle_map` | `ref_27`–`ref_30` | Vintage topographic map + cross-hatched territory zones + top era chapter pill + octagonal faction medallions + glowing dotted trade/influence arcs |
| **Ancient History / "How X Works" Visual Board** | `vox_parchment_explainer` | `ref_31`–`ref_34` | Aged parchment paper + hand-painted terracotta & slate-teal brush banners + illustrated hero + animated `1 → 2 → 3 → 4` step flow |
| **Classified Dossier / Leaked Memo / Declassified Reveal** | `doc_classified_dossier` | `ref_35` | Overhead walnut desk + aged ivory dossier + peeling black redaction strips + sweeping yellow highlighter + `CLASSIFIED` stamp + glass magnifying lens |
| **Stock Crash / Market Boom / Financial Reversal** | `fin_crash_terminal` | `ref_36` | Obsidian terminal grid + animated emerald candlesticks rising to vertical red crash threshold + crimson plunge + frosted glass KPI cards |
| **WhatsApp/DM Leaks / Push Alerts / Viral Messages** | `ui_kinetic_phone` | `ref_37` | 3D-tilted dark smartphone + layered Z-depth frosted chat bubbles + `BREAKING` push alert with pulsing red dot + popping quote card |
| **Engineering Cutaway / Forensic Architecture / CAD Spec** | `tech_blueprint_cutaway` | `ref_38` | Deep cobalt blueprint grid + self-drawing white X-ray cutaway strokes + expanding cyan dimension arrows + pulsing target callout rings |
| **Ultra-Fast Hook / Thesis Pivot / Bold Reveal Card** | `swiss_kinetic_stamp` | `ref_39` | Pure jet-black Swiss hairline grid + snapped crimson corner stamp + giant ivory headline + sweeping acid-yellow highlight block + red underline |
| **Vintage 1970s–90s Street Photo / Zine Highlight** | `riso_halftone_collage` | `ref_40` | Warm newsprint + jagged torn-paper frame with solid black offset shadow + duotone teal/vermilion halftone dot photo + hand-drawn red circle & arrow |
| **Shell Companies / Laundering / Supply-Chain Flow** | `iso_money_flow` | `ref_41` | Matte dark-slate isometric grid + frosted-glass 3D block nodes + glowing dotted gold & cyan directional flow ribbons + floating percentage pills |
| **Macro Global Scale / Space / Climate / Future Cities** | `flat_vector_orbital` | `ref_42` | Deep cosmic indigo-violet starry sky + curved planetary horizon & city skyline with warm rim light + rotating dual gold/coral orbital rings |
| **Dark-Side Creator / Repeating Kinetic Text Wall** | `kinetic_text_wall_cutout` | `ref_43` | Alternating scrolling typography wall behind `rembg` portrait cutout + single breakaway neon-yellow punchline row |
| **Fast Hook / Match-Cut Eye or Portal Zoom** | `macro_portal_match_cut` | `ref_44` | Zooming macro circular portal/iris + hollow outlined headline + glowing serif italic script subtitle + match-cut pill |
| **Creator Network / AI Hub-and-Spoke Ecosystem** | `blue_hub_verified_nodes` | `ref_45` | Midnight-blue glass card + rotating starburst central hub + 4 verified circular spoke nodes with traveling pulse dots |
| **Hidden Mastermind / Manipulation / Dark Act Opener** | `crimson_puppeteer_noir` | `ref_46` | Crimson-noir city skyline silhouettes + swaying overhead puppeteer cross with pulling strings + monumental glowing title |
| **Text-Behind-Subject Depth Sandwich / Whistleblower** | `text_behind_subject_accused` | `ref_47` | Giant headline layered behind `rembg` cutout + crimson censor tape + pointing cutout hands sliding in from both sides |
| **Night Sightings / Security Feed / Target Tracking** | `cctv_target_hud` | `ref_48` | Emerald night-vision scanlines + corner camera brackets + blinking `REC` dot + timestamp + locking amber target reticle |
| **Cause-and-Effect / Educational Mechanism Sketch** | `chalkboard_sketch` | `ref_49` | Matte dark slate chalkboard + hand-drawn chalk boxes + curved self-drawing chalk arrows + yellow underlined heading |
| **1970s–90s Retro Tape / Old TV News Flashback** | `vhs_crt_broadcast` | `ref_50` | Curved CRT TV monitor + RGB scanlines + drifting VHS tracking shimmer bar + green `PLAY` VCR OSD + bottom news ticker |
| **Then vs. Now / Before-After Visual Comparison** | `split_wipe_slider` | `ref_51` | Monochrome sepia archival scene vs vivid modern color divided by a glowing sliding wipe bar & circular `◀ ▶` handle |
| **Call Intercept / Voice Print / Verbatim Testimony** | `wiretap_audio_wave` | `ref_52` | Obsidian audio-lab grid + pulsing amber/crimson frequency spectrum & oscilloscope wave + `CALL INTERCEPTED` badge + quote card |
| **Ranked Lists / Exhibits / Case-Study Card Deck** | `card_deck_3d` | `ref_53` | Sleek 3D fanned frosted-glass vertical cards with center active rim-lit `01` hero card + animated metric progress bars |
| **Investigative Profile / Manhunt Cover Feature** | `editorial_magazine_cover` | `ref_54` | Crimson-bordered TIME/Wired magazine cover with giant serif masthead layered behind monochrome `rembg` portrait cutout |
| **Movie Box-Office / OTT Records / Awards** | `cinema_boxoffice_marquee` | `ref_55` | Royal purple velvet + chasing golden marquee bulbs + spotlight cones + gleaming gold box-office counter & stars |
| **Pop-Art Comic / Manga Twists / Easter Eggs** | `comic_action_panels` | `ref_56` | Canary-yellow Ben-Day dots + 3 slamming ink-bordered comic panels + manga speed-lines + rotated starburst callout |
| **Songs / Soundtracks / Viral Audio / Podcasts** | `music_vinyl_player` | `ref_57` | Iridescent gradient + spinning black vinyl record sliding out of album cover + bouncing equalizer + scrubber + lyrics |
| **Gaming / Esports / Skill Challenges / Boss Metaphors** | `arcade_gaming_hud` | `ref_58` | Scrolling synthwave perspective grid + segmented `P1` vs `BOSS` HP bars + `LEVEL UP!` banner + stat meters |
| **Creator Recaps / App Launches / Top-4 Highlights** | `pastel_bento_showcase` | `ref_59` | Bright warm cream + 4 rounded tactile pastel bento tiles (`mint`, `coral`, `yellow`, `lavender`) with chunky offset shadows |
| **IPL / Sports Matchups / Actor & Product Rivalries** | `sports_versus_clash` | `ref_60` | Diagonal cobalt-vs-orange split teams + slamming metallic `VS` center medallion + racing head-to-head stat bars |
| **Travel Stories / City Jumps / Destination Guides** | `travel_boarding_postcard` | `ref_61` | Turquoise-sand backdrop + perforated boarding pass + animated curved flight path (`HYD ✈ TKY`) + arrival stamp |
| **Comedy / Roasting / Memes / Jaw-Drop Moments** | `comedy_reaction_burst` | `ref_62` | Rotating orange/yellow sunburst rays + elastic comic-bordered reaction card + floating sticker pills |
| **Parliament / Assembly Seat Majority & Coalitions** | `pol_parliament_hemicycle` | `ref_63` | Semicircular party dot hemicycle + halfway threshold line + counting coalition seat readout + legend |
| **Election Night Vote-Share Swingometer** | `pol_election_swing` | `ref_64` | Semicircular two-party gauge + sweeping dial needle (`+8.4% SWING`) + party share cards |
| **Sanctions / Tariffs / Maritime Trade Blockades** | `pol_sanctions_embargo` | `ref_65` | Dark strategy corridor grid + slamming crimson `EMBARGO` X-blockade + cyan rerouted shipping route |
| **Government Orders (G.O.) / Bill Clauses / Policy** | `pol_policy_gazette` | `ref_66` | Gazette parchment sheet + crimson strikethrough across old clause + green amended highlight box + `ENACTED` |
| **Approval Ratings / Opinion Polls Over Time** | `pol_approval_tracker` | `ref_67` | Editorial white line chart + `APPROVE` vs `DISAPPROVE` curves crossing `50%` dashed midline + net badge |
| **Bilateral Summits / Treaties / Defense Pacts** | `pol_diplomatic_summit` | `ref_68` | Burgundy-indigo hall + sliding nation cards + golden `TREATY SIGNED` seal + signed agreement pills |
| **Union/State Budgets & Treasury Allocations** | `pol_budget_treemap` | `ref_69` | Proportional color-blocked budget rectangles + animated percentage counters |
| **Urgent Political Crises / Live Capital Chyrons** | `pol_breaking_newsroom` | `ref_70` | Blinking `LIVE` newsroom badge + snapping white breaking slab + scrolling yellow/navy ticker |
| **Ideological Shifts / Voter Bloc Quadrants** | `pol_ideology_compass` | `ref_71` | 4-quadrant color-tinted political compass + animated dashed shift trajectory between years |
| **Global Alliance Blocs (NATO / QUAD / BRICS+)** | `pol_alliance_radar` | `ref_72` | Maritime dark-slate sonar radar sweep + faction rings + dotted treaty connections |
| **3D Hologram Telemetry / Futuristic AI HUD** | `sci_hologram_hud` | `ref_73` | Counter-rotating cyan HUD rings around wireframe hologram sphere + `SYS ONLINE` telemetry |
| **Cyberattacks / Hacking / Glitch Breach** | `sci_cyberpunk_glitch` | `ref_74` | Acid-yellow chamfered terminal + RGB chromatic-split glitch title + drifting scan bars + override bar |
| **SpaceX / ISRO Missions / Orbital Transfers** | `sci_starship_orbit` | `ref_75` | Minimalist NASA/Interstellar trajectory arc (`EARTH → MARS`) + gliding spacecraft chevron + delta-v |
| **LLMs / Deep Learning / Neural Networks** | `sci_neural_synapse` | `ref_76` | Deep violet 4-layer neural graph with luminous electric-blue synaptic pulses across layer edges |
| **Quantum Qubits / Particle Physics Waves** | `sci_quantum_bloch` | `ref_77` | Translucent 3D Bloch sphere (`|0⟩`/`|1⟩`) + rotating golden state vector + dual superposition waves |
| **Genetics / CRISPR / Biotech DNA Editing** | `sci_dna_crispr` | `ref_78` | Rotating emerald-cyan DNA double helix + scanning yellow dashed CRISPR target-edit bracket |
| **Black Holes / Relativity / Gravity Wells** | `sci_spacetime_well` | `ref_79` | Shimmering amber-gold accretion rings around event horizon warping a cyan spacetime mesh |
| **Retro Sci-Fi Bunkers / Classic Mainframe Logs** | `sci_amber_mainframe` | `ref_80` | Monochrome amber phosphor CRT scanlines + character-typed command log + caution stripe |
| **Multiverse Timelines / Alternate History Forks** | `sci_multiverse_nexus` | `ref_81` | Golden sacred timeline rail splitting into glowing crimson & cyan `NEXUS EVENT` branches |
| **Robotics / Exo-Suits / VR-AR POV Visor** | `sci_mecha_visor` | `ref_82` | Curved futuristic visor frame + shifting cyan/amber pitch ladders + center targeting diamond |
| **Glowing Regional Territory + Portrait Circle** | `doc_territory_glow_map` | `ref_83`, `ref_96` | Dark satellite map + glowing scanline region polygon trace + optional circular white-bordered portrait medallion |
| **Constitutional Article / Legal Statute Highlight** | `doc_constitution_dark_article` | `ref_84` | Dark charcoal archival document page + centered serif header + sweeping neon-yellow marker highlights |
| **3D Clay Pedestals: Crowd Size vs Seat Blocks** | `vox_clay_platform_ratio` | `ref_85` | Warm cream floor + 2 circular clay discs with popping 3D white human figurines behind crimson seat blocks |
| **Locked Seat Hemicycle vs Population Growth Bars** | `vox_split_lock_vs_bars` | `ref_86` | Warm graph-paper split: locked black dot hemicycle + padlock vs 2-bar growth comparison with yellow pill |
| **Gazette Pop-Out Dual Legal Clauses + Highlight** | `doc_gazette_popout_clauses` | `ref_87`, `ref_88` | Softly blurred Gazette page + lifted framed clause cards + sweeping warm-yellow legal text highlighter |
| **Dark Newsroom Article Quote + Inset Photo** | `doc_dark_news_quote_inset` | `ref_89` | Charcoal textured editorial page + masthead & headline + highlighted serif quote + right framed photo |
| **State Map Result / Gerrymander Split / Spotlight** | `pol_state_constituency_map` | `ref_90`–`ref_92` | Smoky dark navy canvas + left vote/seat stats + multi-constituency polygon map (`result` / `cracking` / `spotlight`) |
| **B&W Institutional Photo + Rising Torn-Paper Text** | `doc_torn_paper_scroll_reveal` | `ref_93` | Crisp B&W top architectural photo + jagged torn-paper foreground sheet rising up with amber word highlight |
| **Crimson-Head Politician Noir + B&W Cards + Money** | `doc_redhead_money_collage` | `ref_94` | Dark scanline noir + tilted B&W archival cards behind crimson-head silhouette cutout + popping `₹` money sack |
| **Pitch-Dark Luminous Gradient Threshold Curve** | `vox_dark_glow_curve` | `ref_95` | Minimalist dark chart + glowing mint→amber→coral Bezier curve + peak & tail callout leader lines |
| **Dark Frosted-Glass Multi-Day Phase Roadmap** | `ui_dark_phase_roadmap` | `ref_97` | Obsidian stage + dual bracketed phase headers + cascading glass day cards with emerald `● LIVE` pills |
| **Cream State-Dot / Cabinet / Politician Parade** | `vox_cream_state_figures` | `ref_98`–`ref_101` | Think-School warm cream canvas + numbered step circles + state cards, `₹` pills, color-head figures (`4` modes) |
| **Medical / Scientific Mechanism (e.g., Lung Soot)** | `vox_lung_autopsy` | Custom SVG | Full-screen animated anatomical SVG cross-section with particle flow → whip-reveal forensic laser scan + impact stamp with micro-shake |
| **Investigation Web / Connections** | `vox_detective_board` | Detective Board | Dark corkboard + sequentially pinned polaroid cutouts connected by self-drawing crimson yarn strings |
| **Macro Evidence Spotlight** | `spotlight_evidence` | Forensic Lens | Darkened evidence photo + sweeping radial spotlight + pulsing crosshair reticle + verdict stamp |
| **Torn-Paper Photo Cutout** | `vox_collage` | Paper Cutout | Masking-taped ripped-edge photo cutout + optional 2nd layered cutout + hand-drawn crimson SVG arrow |
| **Snappy 2–3s B-Roll Flash Beat** | `vox_fast_flash` | Fast Beat | 3-frame shutter flash + camera punch-in/pan + clean Telugu kicker stamp (with generous ascender spacing) |

---

## 2.5 Smart Style Selection Rules (CRITICAL — ZERO Forceful Injection!)

Having **87 templates** (`ref_01`–`ref_101`) does **NOT** mean cramming every style into one video! Always choose templates **only when the narration beat genuinely calls for them**, keeping a cohesive visual tone per episode:

1. **Match Style Family to Episode Genre:**
   - **True-Crime / History / Geopolitics / Investigative Documentaries:** Lead with the **Vox / Johnny Harris Editorial Family** (`vox_color_band`, `vox_grid_portrait`, `vox_red_circle_news`, `vox_sticker_collage`, `vox_timeline_scroll`, `vox_population_grid`, `vox_concentric_hierarchy`, `vox_comparison_matrix`, `vox_detective_board`, `spotlight_evidence`, `doc_classified_dossier`, `riso_halftone_collage`, `cctv_target_hud`, `vhs_crt_broadcast`, `wiretap_audio_wave`, `editorial_magazine_cover`, `crimson_puppeteer_noir`, `doc_territory_glow_map`, `doc_torn_paper_scroll_reveal`, `doc_dark_news_quote_inset`, `map`).
   - **Indian Politics / Constitutional / Legal & Policy Explainers (Think-School / Soch style):** Pair `doc_constitution_dark_article`, `doc_gazette_popout_clauses`, `vox_clay_platform_ratio`, `vox_split_lock_vs_bars`, `pol_state_constituency_map`, `doc_redhead_money_collage`, `vox_dark_glow_curve`, and `vox_cream_state_figures` with `pol_parliament_hemicycle`, `pol_election_swing`, and `pol_policy_gazette`.
   - **Politics / Elections / Policy / Geopolitics / Economy:** Lead with the **Political & Policy Family** (`pol_parliament_hemicycle`, `pol_election_swing`, `pol_sanctions_embargo`, `pol_policy_gazette`, `pol_approval_tracker`, `pol_diplomatic_summit`, `pol_budget_treemap`, `pol_breaking_newsroom`, `pol_ideology_compass`, `pol_alliance_radar`, `pol_state_constituency_map`) paired cleanly with `vox_geo_battle_map`, `vox_comparison_matrix`, and `vox_org_tree`.
   - **Sci-Fi / Space / AI / Quantum / Biotech / Deep-Tech:** Lead with the **Sci-Fi & Futurism Family** (`sci_hologram_hud`, `sci_cyberpunk_glitch`, `sci_starship_orbit`, `sci_neural_synapse`, `sci_quantum_bloch`, `sci_dna_crispr`, `sci_spacetime_well`, `sci_amber_mainframe`, `sci_multiverse_nexus`, `sci_mecha_visor`, `ui_dark_phase_roadmap`) paired cleanly with `tech_blueprint_cutaway` and `flat_vector_orbital`. Never force neon cyberpunk glitches onto serene space orbits or policy docs!
   - **Psychology / Business / Finance / AI / Creator Growth / Self-Improvement:** Lead with the **Iman Gadzhi / Financial Terminal Dark-Glow Family** (`iman_orbit_pills`, `iman_icon_vs_grid`, `iman_glass_network`, `iman_3d_stage`, `fin_crash_terminal`, `iso_money_flow`, `blue_hub_verified_nodes`, `card_deck_3d`, `kinetic_text_wall_cutout`, `text_behind_subject_accused`, `ui_dark_phase_roadmap`, `vox_data_chart`, `vox_dark_glow_curve`) mixed cleanly with selective `vox_color_band` or `vox_comparison_matrix` beats for data clarity.
   - **Entertainment / Cinema / Music / Gaming / Sports / Travel / Comedy:** Lead with the **Vibrant Pop-Culture Family** (`cinema_boxoffice_marquee`, `comic_action_panels`, `music_vinyl_player`, `arcade_gaming_hud`, `pastel_bento_showcase`, `sports_versus_clash`, `travel_boarding_postcard`, `comedy_reaction_burst`) paired selectively with `macro_portal_match_cut` and `swiss_kinetic_stamp`.
   - **Hybrid / Tech / Education / Engineering / Macro Explainers:** Pair Vox paper infographics (`vox_data_chart`, `vox_population_grid`, `vox_comparison_matrix`, `vox_red_circle_news`) with `tech_blueprint_cutaway`, `chalkboard_sketch`, `split_wipe_slider`, `ui_kinetic_phone`, `flat_vector_orbital`, `macro_portal_match_cut`, and `swiss_kinetic_stamp`!
2. **Never Force a Chart, Grid, or Map Without Real Substance:**
   - Only use `pol_parliament_hemicycle`, `pol_election_swing`, `pol_approval_tracker`, `pol_budget_treemap`, or `pol_ideology_compass` when the narration cites real seats, swings, poll curves, budgets, or ideological shifts.
   - Only use `pol_policy_gazette`, `pol_sanctions_embargo`, `pol_diplomatic_summit`, `pol_breaking_newsroom`, or `pol_alliance_radar` for real bills/G.O.s, sanctions/tariffs, treaties, capital crises, or defense blocs.
   - Only use `sci_starship_orbit`, `sci_quantum_bloch`, `sci_dna_crispr`, `sci_spacetime_well`, or `sci_neural_synapse` when explaining space flight, qubits, genetics, astrophysics, or AI models.
   - Only use `sci_hologram_hud`, `sci_cyberpunk_glitch`, `sci_amber_mainframe`, `sci_multiverse_nexus`, or `sci_mecha_visor` for HUD telemetry, cyber breaches, retro bunker logs, timeline forks, or exo-visor POV beats.
   - Only use `cinema_boxoffice_marquee` for movie revenue milestones, awards, or blockbuster records.
   - Only use `comic_action_panels` or `comedy_reaction_burst` for pop-culture twists, anime/movie lore, or playful comedic punchlines.
   - Only use `music_vinyl_player` for tracks, soundtracks, viral songs, or audio highlights.
   - Only use `arcade_gaming_hud` for gaming videos, challenges, or boss/stat comparisons.
   - Only use `pastel_bento_showcase` for upbeat creator recaps, positive metrics, or app launches.
   - Only use `sports_versus_clash` for real team/player/brand head-to-head matchups.
   - Only use `travel_boarding_postcard` for travel routes, city jumps, or destination guides.
   - Only use `kinetic_text_wall_cutout`, `text_behind_subject_accused`, or `crimson_puppeteer_noir` for bold character hooks, dark exposes, or hidden-control thesis reveals.
   - Only use `macro_portal_match_cut` for zoom/match-cut transitions or fast series hooks (`01 / 08`).
   - Only use `blue_hub_verified_nodes` when mapping a central platform/AI tool to 4 verified users or components.
   - Only use `cctv_target_hud` or `wiretap_audio_wave` when citing nighttime surveillance sightings or verbatim recorded audio/calls.
   - Only use `vhs_crt_broadcast` or `split_wipe_slider` for retro 1970s–90s archive replays or clear Before/After visual contrasts.
   - Only use `chalkboard_sketch` or `card_deck_3d` for step-by-step mechanisms or numbered case-study breakdowns.
   - Only use `editorial_magazine_cover` when spotlighting an iconic person/manhunt cover story.
   - Only use `doc_classified_dossier` when citing official reports, police/government files, or hidden dates/clauses.
   - Only use `fin_crash_terminal` when showing a real boom-then-crash financial curve or percentage drop.
   - Only use `ui_kinetic_phone` when showing messages, leaks, social alerts, or digital communications.
   - Only use `tech_blueprint_cutaway` when breaking down physical architecture, hardware, or engineering cross-sections.
   - Only use `swiss_kinetic_stamp` sparingly for punchy 1.5–2.5s Short hooks or sharp Act breaks.
   - Only use `riso_halftone_collage` for gritty archival 1970s–90s street scenes or print-zine callouts.
   - Only use `iso_money_flow` when tracing multi-hop funds, shell networks, or supply chains.
   - Only use `flat_vector_orbital` for macro planet/city/climate/space/satellite scale beats.
   - Only use `vox_population_grid` when the script cites a real ratio/percentage or scale.
   - Only use `vox_concentric_hierarchy` when explaining power/control layers.
   - Only use `vox_comparison_matrix` or `iman_icon_vs_grid` when contrasting two concrete sides.
   - Only use `map` when geography or a route actually matters to the story.
   - When a beat is pure atmosphere or storytelling tension, let a strong `vox_fast_flash`, `vox_collage`, or `ffmpeg` `photo_pan` breathe cleanly!

---

## 3. Pacing Standards (Shorts vs. Long-Form)

- **YouTube Shorts (`1080×1920`, 45s–95s):**
  - Target **1 visual cut every 2.5–4.5 seconds** (14–22 scenes total).
  - Never stay on the same template twice in a row—alternate light paper (`vox_color_band`, `vox_grid_portrait`, `vox_red_circle_news`, `vox_data_chart`) with rich dark/color-blocked scenes (`vox_sticker_collage`, `spotlight_evidence`, `vox_detective_board`, `map`) for constant visual contrast!
- **Long-Form Documentaries (`1920×1080`, 8–15 min):**
  - Target **1 visual beat every 4.5–7.5 seconds** (80–140 scenes), grouped into Acts.
  - Use `vox_timeline_scroll` for historical transitions, `vox_data_chart` for money/statistics, `vox_red_circle_news` for real headlines/sources, `vox_color_band` for locations & characters, and `map` (3D MapLibre) for geography.
  - Remember: all scenes render in parallel across GitHub Actions matrix runners with SHA256 caching!

---

## 4. Using Automatic `rembg` Transparent Cutouts

Any image in `assets/images/<name>.jpg` listed in `meta.cutouts` (or referenced as `assets/cutouts/<name>.png` in any scene) is automatically converted into a crisp transparent PNG cutout by `scripts/prepare_cutouts.py` during `plan-clips` (cached via SHA256 so each image is cut out only once!).

---

## 5. Cloud Internet Media, News Footage & Website Screenshots (`meta.media`)

When a storyboard needs real internet photos, news/archival/web video footage, or live news-website captures, declare a `meta.media` array in `storyboard.json`. GitHub Actions (`plan-clips`) automatically fetches everything into `assets/fetched/` **before** `prepare_cutouts.py` runs (zero heavy downloads on the laptop):

```json
"media": [
  {
    "kind": "image_search",
    "query": "Charminar Hyderabad",
    "provider": "auto",
    "orientation": "landscape",
    "out": "assets/fetched/charminar.jpg"
  },
  {
    "kind": "video_url",
    "url": "https://www.youtube.com/watch?v=...",
    "startSec": 14,
    "durationSec": 6,
    "keepAudio": false,
    "out": "assets/fetched/news_clip.mp4"
  },
  {
    "kind": "web_screenshot",
    "url": "https://en.wikipedia.org/wiki/Telangana",
    "highlightText": "Telangana",
    "width": 1280,
    "height": 800,
    "out": "assets/fetched/wiki_article.png"
  }
]
```

- **Chaining fetched media → `rembg` cutouts:** Set `meta.cutouts[].src` to `"assets/fetched/portrait.jpg"` and `out` to `"assets/cutouts/portrait_cutout.png"`.
- **News footage in 9:16 Shorts:** Use `"engine": "ffmpeg", "type": "raw_clip", "input": "assets/fetched/news_clip.mp4", "props": { "fit": "blur_pad", "sourceCredit": "Source: News Archive" }` OR Remotion `"type": "doc_web_footage_card"` (`props.video` / `props.image`, `props.urlLabel`, `props.headline`, `props.badge`).
- **Optional faster stock B-roll:** Add GitHub repository secrets `PEXELS_API_KEY` or `PIXABAY_API_KEY`; otherwise `provider: "auto"` uses keyless Wikimedia Commons, Wikipedia, Openverse, Internet Archive, and `yt-dlp`. Never target paywalled, DRM, or CAPTCHA-gated URLs.


---

## 6. Premium Craft Bar (Dec 2026: "stylish and clean", not "good but not great")

The power-grid city shot in the SpaceX Short was "good, not great": many small buildings and lines all animating the same way, mixed styles, and moves that started and stopped together. Every new shot must pass this bar (full version in `docs/TECH_SHORTS_PLAYBOOK.md` section 5):

| Rule | Do | Don't |
|---|---|---|
| Focus | one idea, one focal point, <= 3 moving groups | a city grid of 30 buildings + lines + labels + particles |
| Scale | the main element fills 50-70% of the free area | rows of tiny icons |
| Easing | `EASE_OUT` (expo-out, 0.35-0.7 s) to enter, `EASE_IN_OUT` between states | linear moves, bouncy springs on serious beats |
| Rhythm | 60-120 ms staggers in reading order | everything popping in on the same frame |
| Life | one slow camera drift (3-8%) under the shot | shake, wobble, flashing, a frozen frame |
| Colour | paper `#F6F7FB`, ink `#0B1020`, blue `#2F6BFF`, yellow `#FFD60A`, red `#FF3B30` (twist only) | a new colour per shot, glow on everything |
| Type | one family (Noto Sans Black / ExtraBold / Bold) | mixed fonts, outline + shadow + gradient on one word |
| Lines | 5-8 px ink outlines, 10-24 px radii, flat fills, one soft shadow | hairlines, noisy textures under text |
| Transitions | designed (match cut, mask wipe, zoom-through) only on the 3-6 key beats | a designed transition on every cut |

Before calling a shot done, put 3 of its frames next to 3 frames from a top tech Short. If ours is busier or flatter, simplify first, then add depth.
