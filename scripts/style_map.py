#!/usr/bin/env python3
"""STYLE MAP: every script beat gets the studio's best style for it, enforced in code.

    python3 scripts/style_map.py --script scripts_in/x.txt          # print the beat + best style per line
    python3 scripts/style_map.py --shots videos/x/shots.json        # check a hand-built shot list
    python3 scripts/style_map.py --catalogue                        # list every style and the beat map
    python3 scripts/style_map.py --write-doc                        # refresh the tables in docs/STYLE_MAP.md

Why (Ramakanth, 13 Dec 2026): "find all the styles we have, map them: if it is part of the script then
that style is the best, so it should be used". The studio has ~90 Remotion templates, 12 skills and 3
cut styles, but the planner (Gemini) and one-off builds kept falling back to the same few looks
(full-bleed photo + sticker). This module is the single source of truth for "which style for which
line" (docs/STYLE_MAP.md is generated from the same tables):

  classify(line, index, n)   -> Beat (hook, number, place, quote, news, compare, ...)
  candidates(beat, ...)      -> ranked styles: best first, then fallbacks
  pick_make_video_styles()   -> used by scripts/make_video.py after planning: every scene gets the best
                                style that make_video can build with the data it has
  shot_findings()            -> used by scripts/final_gate.py on EVERY build (storyboard, cinematic-film,
                                kaz-documentary-2, one-off scripts): the style of each shot must be one
                                of its beat's styles, shot 1 must be a hook style, photo-less styles stay
                                under 20 % and never two in a row (channel rule: real cut-out photos)

Matching is plain keyword rules on the spoken line (Telugu script, Tenglish and English), so it is
deterministic, testable and needs no API key.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gate import Finding, err, info, warn  # noqa: E402

# ---------------------------------------------------------------------------------------------
# 1. Catalogue: every style the studio can build.
#    photo   = built around real photos / footage / cut-outs (channel rule). False = illustrated UI
#              or type; allowed for <= 20 % of shots, never two in a row.
#    hook    = may open a video (bright, complete first frame; studio styles with skipIntroSec)
#    mv      = the make_video.py style key that builds it (None = storyboard / skill build only)
# ---------------------------------------------------------------------------------------------


@dataclass
class Style:
    id: str
    where: str
    looks: str
    photo: bool = True
    hook: bool = False
    mv: str | None = None
    max_sec: float | None = None  # text-only punctuation
    legacy: bool = False  # imported "Ref NN" SceneRouter template (validator R4 warns): fallback only


S = Style
CATALOGUE: dict[str, Style] = {s.id: s for s in [
    # --- photo / cut-out first (default looks) ---
    S("pro_cutout_stage", "pro/CutoutStage.tsx", "Cut-out photos (rembg + white sticker edge) on rays / spot bg, big number or word BEHIND the subject, parallax, meters", hook=True),
    S("pro_footage_story", "pro/FootageStory.tsx (Jeep look, docs/EDITING_GUIDE_jeep_ai.md)", "Real footage full-frame, warm filmic grade, serif + sans captions, light-leak on beats", hook=True),
    S("pro_popout", "pro/BrainHooks.tsx", "Subject pops out of its photo with a glow", hook=True, mv="popout"),
    S("pro_fullbleed", "pro/BrainHooks.tsx", "One picture / clip filling the screen + kinetic sticker", hook=True, mv="fullbleed"),
    S("pro_cold_open", "pro/CreatorStyles.tsx", "MrBeast-style first frame: full photo, huge two-line title", hook=True),
    S("pro_hook", "pro/index.tsx", "Photo / clip with kicker, big title and optional stat", hook=True),
    S("pro_broll", "pro/index.tsx", "Moving photo / clip with label"),
    S("pro_window", "pro/BrainHooks.tsx", "Framed footage window, kicker + lower third (news footage)", mv="window"),
    S("pro_cards", "pro/BrainHooks.tsx", "1-3 photo cards slide in with labels", mv="cards"),
    S("pro_montage", "pro/BrainHooks.tsx", "3-5 fast cuts that speed up into the climax", hook=True, mv="montage"),
    S("pro_grid_pick", "pro/CreatorStyles.tsx", "9-photo grid, one gets picked"),
    S("pro_archive_collage", "pro/CreatorStyles.tsx", "2-3 archive photos as a collage"),
    S("pro_marker_spotlight", "pro/CreatorStyles.tsx", "Photo with a marker circle: 'look at this'"),
    S("pro_freeze_intro", "pro/CreatorStyles.tsx", "Freeze frame + name / role tag introducing a person"),
    S("pro_quote", "pro/index.tsx", "Person photo + their quote + name / role"),
    S("pro_vox_stage", "pro/VoxStage.tsx", "Grey paper, landmark, people cut-outs rise with orange sticker edge + speech bubbles, or sea + ship + tag"),
    S("pro_stat_slam", "pro/CreatorStyles.tsx", "Photo + one huge number slammed in", hook=True),
    S("pro_stat_card", "pro/BrainHooks.tsx", "Number counts up on a glass card over a photo", hook=True, mv="stat"),
    S("pro_ticker", "pro/BrainHooks.tsx", "Live counter that keeps climbing over a photo", mv="ticker"),
    S("pro_versus", "pro/BrainHooks.tsx", "Two photos A vs B with VS badge", mv="versus"),
    S("pro_slider", "pro/BrainHooks.tsx", "Before / after divider sweeps across", mv="slider"),
    S("pro_compare", "pro/index.tsx", "Left / right photos with values"),
    S("pro_then_now", "pro/CreatorStyles.tsx", "Then vs now photos"),
    S("pro_rank", "pro/BrainHooks.tsx", "#3 #2 #1 countdown item with photo", mv="rank"),
    S("pro_mystery", "pro/BrainHooks.tsx", "Open loop: picture hidden behind blur + big '?', paid off later (sameAs)", mv="mystery"),
    S("pro_typed", "pro/BrainHooks.tsx", "A line types itself in a message / search card over a photo", mv="typed"),
    S("pro_map", "pro/MapStyles.tsx", "Paper globe flies in, real outline (official India) draws + glows, pins, routes, rings", mv="map"),
    S("pro_atlas_zoom", "pro/CreatorStyles.tsx", "Johnny Harris map zoom: states shaded, pin + label"),
    S("pro_vox_flagmap", "pro/VoxStage.tsx", "3D extruded country map in flag stripes + headline stat"),
    S("pro_newspaper", "pro/NewspaperStyles.tsx (docs/CUT_STYLES.md)", "Vox newspaper: headline types, marker follows, focus pull, rack-focus to next clipping"),
    S("pro_proof_headline", "pro/CreatorStyles.tsx", "Real headline over photo, yellow marker sweep + red circle"),
    S("pro_news", "pro/index.tsx", "Article screenshot zoomed to the focus region with a marker"),
    S("pro_phone", "pro/BrainHooks.tsx", "Phone ringing / in a call", mv="phone"),
    S("pro_payment", "pro/BrainHooks.tsx", "Payment screen + SCAM stamp", mv="payment"),
    S("pro_voiceclone", "pro/PhoneStyles.tsx", "Voice-clone call waveform"),
    S("pro_share", "pro/BrainHooks.tsx", "Family chat sharing the video", mv="share"),
    S("pro_poll_ender", "pro/CreatorStyles.tsx", "Yes / no photo poll ending with comment prompt"),
    S("pro_cta", "pro/index.tsx", "Comment question ending over a photo"),
    S("pro_supercut", "pro/CutStyles.tsx (docs/CUT_STYLES.md)", "0.12-0.5 s clips of many people saying the same word", hook=True),
    S("pro_post_stack", "pro/PostStack.tsx", "Stack of social posts / tweets about the topic"),
    S("pro_paper_diorama", "pro/StudioStyles.tsx", "Layered paper waves / hills, hero between layers, price tag (scale facts)"),
    S("pro_timeline_scrub", "pro/CreatorStyles.tsx", "Photo with a scrubbing year bar and marks"),
    S("pro_timeline", "pro/index.tsx", "One dated event at a time with photos"),
    S("pro_split_reveal", "pro/SharpStyles.tsx", "Frame splits open to reveal the subject"),
    S("pro_zoom_through", "pro/SharpStyles.tsx", "Camera zooms through one photo into the next"),
    # --- illustrated / UI / type (photo=False): <= 20 % of shots ---
    S("pro_ai_chat", "pro/StudioStyles2.tsx", "Chat window: prompt types, 'Thinking...', answer streams", photo=False, hook=True),
    S("pro_terminal", "pro/StudioStyles.tsx", "Black dot grid, code types itself, lime boxes", photo=False),
    S("pro_benchmark", "pro/StudioStyles.tsx", "Two terminal cards race, timers, winner stamp", photo=False, hook=True),
    S("pro_app_flow", "pro/StudioStyles.tsx", "Search bar types, result cards pop, progress, logo card", photo=False),
    S("pro_node_flow", "pro/StudioStyles2.tsx", "Prompt pill, glowing connectors to node cards, merged output", photo=False),
    S("pro_particle_network", "pro/StudioStyles2.tsx", "Particles link into a network + glass stat card", photo=False),
    S("pro_number_stack", "pro/StudioStyles2.tsx", "2-4 huge slot-counter numbers", photo=False, hook=True),
    S("pro_keynote_glow", "pro/StudioStyles2.tsx", "Big statement letters with a light sweep", photo=False, max_sec=1.2),
    S("pro_editorial_serif", "pro/StudioStyles2.tsx", "Cream paper, italic serif headline, two outlined cards", photo=False),
    S("pro_studio_white", "pro/StudioStyles.tsx", "Keynote white page, floating phone / laptop, checklist", photo=False, hook=True),
    S("pro_pixel", "pro/StudioStyles.tsx", "8-bit pixel scene, sprite, score counter", photo=False),
    S("pro_vox_isotype", "pro/VoxDesk.tsx", "Rows of icons, one turns red, per-person number", photo=False),
    S("pro_vox_stack", "pro/VoxDesk.tsx", "Bricks of cash / chips pile up as the number climbs", photo=False),
    S("pro_vox_line", "pro/VoxDesk.tsx", "Red line chart draws, end tag, marker note", photo=False),
    S("pro_vox_receipt", "pro/VoxDesk.tsx", "Bill prints line by line, one row highlighted, red bar", photo=False),
    S("pro_vox_rank", "pro/VoxDesk.tsx", "Redaction bars grow, biggest turns red + stamp", photo=False),
    S("pro_vox_strike", "pro/VoxDesk.tsx", "A word is crossed out, the real word types in", photo=False, max_sec=2.5),
    S("pro_redacted", "pro/CreatorStyles.tsx", "Classified file: rows unblack one by one, stamp", photo=False),
    S("pro_text_match_cut", "pro/CutStyles.tsx + PagesMatchCut.tsx", "Locked highlighted phrase while pages flash behind / word morphs", photo=False),
    S("pro_kinetic", "pro/index.tsx", "Kinetic type lines", photo=False, max_sec=1.2),
    S("pro_chapter", "pro/index.tsx", "Chapter card (long videos)", photo=False),
    S("pro_list", "pro/index.tsx", "'3 reasons' list", photo=False),
    # --- skills (one-off builds; checked by the final gate through delivery.json "shots") ---
    S("cinematic_board", ".claude/skills/cinematic-film", "One camera glides over a board of photos, cards, maps, big numbers; hits on the word", hook=True),
    S("cinematic_map", ".claude/skills/cinematic-film", "Board map with routes drawn on the word (official India via make_map.py)"),
    S("kaz_photo", ".claude/skills/kaz-documentary-2", "B&W still with one accent colour, push-in / frame pull", hook=True),
    S("kaz_cutout", ".claude/skills/kaz-documentary-2", "Real person cut-out with shadow + white outline"),
    S("kaz_article", ".claude/skills/kaz-documentary-2", "Torn-paper article: serif paragraph inks in, highlighter, photo strip"),
    S("kaz_year_stamp", ".claude/skills/kaz-documentary-2", "Big year with red underline", photo=False),
    S("kaz_title", ".claude/skills/kaz-documentary-2", "Title card over faded photo"),
    S("animated_chart", ".claude/skills/animated-chart", "Bars that become a line, exact values", photo=False),
    S("title_sequence_3d", ".claude/skills/title-sequence-3d", "Three.js 3D opener", photo=False, hook=True),
    # ===== added 13 Dec 2026 (second sweep). APPEND ONLY: a style's number (S001 ...) is its position here =====
    # --- more pro_* templates ---
    S("pro_cutout", "pro/index.tsx", "Cut-out subject with big text behind it over a background photo", hook=True),
    S("pro_stat", "pro/index.tsx", "Big number count-up with context line and progress bar over a photo"),
    S("pro_vox", "pro/VoxSkill.tsx", "Vox layer stack over real footage: torn-paper strips, masked type, marker circle, threads, counter, stamp", hook=True),
    S("pro_callout", "pro/SharpStyles.tsx", "Shot freezes, red circle draws round the target, arrow + label ('look at THIS')"),
    S("pro_glitch", "pro/SharpStyles.tsx", "RGB-split glitch slices over the picture, text slams in (0.8-1.8 s twist)", max_sec=1.8),
    S("pro_codeword", "pro/PhoneStyles.tsx", "Padlock pops in and locks, key phrase lands under it, steps slide in", photo=False),
    # --- engines outside Remotion ---
    S("manim_bar_chart", "engines/manim/scenes.py DataBarChartScene", "Manim bars grow with values", photo=False),
    S("manim_network_flow", "engines/manim/scenes.py NetworkFlowScene", "Manim nodes + flowing edges", photo=False),
    S("manim_timeline", "engines/manim/scenes.py TimelineRevealScene", "Manim timeline reveals events", photo=False),
    S("manim_key_takeaway", "engines/manim/scenes.py KeyTakeawayScene", "Manim key-takeaway card", photo=False, max_sec=1.5),
    S("manim_lung_soot", "engines/manim/scenes.py ForensicLungSootScene", "Manim lungs filling with soot (health)", photo=False),
    S("ffmpeg_photo_pan", "engines/ffmpeg photo_pan", "Ken Burns pan over a photo (+ source credit)"),
    S("ffmpeg_raw_clip", "engines/ffmpeg raw_clip", "Real clip trimmed, blur-pad for wide news footage"),
    S("map_flyover_3d", "engines/map/render_map.mjs", "MapLibre 3D flyover with markers and route (dark / voyager / positron)", hook=True),
    S("tool_threejs_globe", "tools/spacex_space_dc (Three.js)", "Real-texture 3D Earth, satellites / orbits, DOM overlays", hook=True),
    # --- skills: motion-effects (16 recipes, HTML + window.seek) ---
    S("me_01_button_player", ".claude/skills/motion-effects #01", "Button turns into a video player", photo=False),
    S("me_02_search_results", ".claude/skills/motion-effects #02", "Search bar types, results cascade", photo=False),
    S("me_03_card_workspace", ".claude/skills/motion-effects #03", "Small card expands into the whole app", photo=False),
    S("me_04_tabs_panels", ".claude/skills/motion-effects #04", "Tabs switch panels: compare plans / options", photo=False),
    S("me_05_chart_morph", ".claude/skills/motion-effects #05", "Bar chart morphs into a line", photo=False),
    S("me_06_dashboard_zoom", ".claude/skills/motion-effects #06", "Dashboard, camera zooms into the one KPI", photo=False),
    S("me_07_spring_stack", ".claude/skills/motion-effects #07", "Cards spring in one after another", photo=False),
    S("me_08_magnetic_dock", ".claude/skills/motion-effects #08", "Dock of tool icons magnifying", photo=False),
    S("me_09_masked_type", ".claude/skills/motion-effects #09", "Word rises out of a mask", photo=False, max_sec=1.5),
    S("me_10_elastic_type", ".claude/skills/motion-effects #10", "Elastic title card", photo=False, max_sec=1.5),
    S("me_11_text_layout", ".claude/skills/motion-effects #11", "Headline flows into a layout", photo=False),
    S("me_12_image_reveal", ".claude/skills/motion-effects #12", "Photo revealed through a shape / wipe", hook=True),
    S("me_13_perspective_shift", ".claude/skills/motion-effects #13", "Layers of a stack fan out in 3D", photo=False),
    S("me_14_glass_focus", ".claude/skills/motion-effects #14", "Glass panel isolates the one line that matters"),
    S("me_15_flowing_paths", ".claude/skills/motion-effects #15", "Paths flow from one source to many outputs", photo=False),
    S("me_16_particle_logo", ".claude/skills/motion-effects #16", "Particles form a mark (end card)", photo=False),
    # --- skills: vox-explainer shot types ---
    S("vx_kinetic_statement", ".claude/skills/vox-explainer", "Torn-paper strip with 3 lines of bold condensed type", photo=False, max_sec=1.5),
    S("vx_paper_cards", ".claude/skills/vox-explainer", "Torn-edge cards (logos, products, quotes) drop in"),
    S("vx_before_after", ".claude/skills/vox-explainer", "Same card, date chip flips (change over time)"),
    S("vx_label_callout", ".claude/skills/vox-explainer", "Marker circle draws, then a label"),
    S("vx_counter", ".claude/skills/vox-explainer", "Counter that grows, built in code", photo=False),
    S("vx_grid", ".claude/skills/vox-explainer", "Many identical tiles, then one breaks the pattern", photo=False),
    # --- skills: animated-chart variants ---
    S("chart_counter", ".claude/skills/animated-chart", "Number counts up, exact value", photo=False),
    S("chart_before_after", ".claude/skills/animated-chart", "Before / after bars", photo=False),
    # --- skills: cinematic-film looks (one camera over a board) ---
    S("cinematic_wall", ".claude/skills/cinematic-film look=wall", "Evidence wall: prints, torn clippings, stamps, red string", hook=True),
    S("cinematic_studio", ".claude/skills/cinematic-film look=studio", "Clean studio board: product / founder cards, big numbers", hook=True),
    S("cinematic_blueprint", ".claude/skills/cinematic-film look=blueprint", "Blueprint board: diagrams, pen marks, counters"),
    S("cinematic_night", ".claude/skills/cinematic-film look=night", "Night board: screenshots, big type, routes (not for the hook: dark)"),
    S("cinematic_ledger", ".claude/skills/cinematic-film Ledger / PaperDoc / Stamp", "Ledger or document slams down, one entry marked, verdict stamp"),
    # --- skills: kaz-documentary-2 cards ---
    S("kaz_card", ".claude/skills/kaz-documentary-2", "Paper / grid / dark pivot card", photo=False, max_sec=2.0),
    S("kaz_question", ".claude/skills/kaz-documentary-2 center=true", "Centred question card on graph paper", photo=False, max_sec=2.0),
    # --- your account skill: faceless-shorts (renders on your computer) ---
    S("fs_deep_dive_3d", "skill faceless-shorts: Deep Dive 3D", "3D 'what happens if' body / science explainer", photo=False, hook=True),
    S("fs_night_file_3d", "skill faceless-shorts: Night File 3D", "3D unsolved mystery / true crime look", photo=False, hook=True),
    S("fs_inside_out", "skill faceless-shorts: Inside Out", "Flat 2D x-ray explainer (what's inside)", photo=False),
    S("fs_stick_story", "skill faceless-shorts: Stick Story", "Stick-figure 'what would you do' survival steps", photo=False),
    S("fs_paper_atlas", "skill faceless-shorts: Paper Atlas", "Cut-paper history with maps"),
    S("fs_tall_tale_3d", "skill faceless-shorts: Tall Tale 3D", "Funny true story, flat cartoon people in a sunny 3D world", photo=False),
    # --- imported Ref templates (engines/remotion/src/templates, SceneRouter). Legacy: validator R4 warns; fallback only ---
    S("hook_title", "templates/HookTitle.tsx", "Big hook title over a photo / clip", photo=True, hook=True, legacy=True),
    S("editorial_headline", "templates/EditorialHeadline.tsx", "Editorial headline over a photo", photo=True, hook=False, legacy=True),
    S("metric_counter", "templates/MetricCounter.tsx", "Animated metric counter", photo=False, hook=False, legacy=True),
    S("parallax_showcase", "templates/ParallaxShowcase.tsx", "Layered parallax photo showcase", photo=True, hook=False, legacy=True),
    S("quote_card", "templates/QuoteCard.tsx", "Quote card with portrait", photo=True, hook=False, legacy=True),
    S("split_compare", "templates/SplitCompare.tsx", "Split-screen photo comparison", photo=True, hook=False, legacy=True),
    S("spotlight_evidence", "templates/SpotlightEvidence.tsx", "Forensic Spotlight Evidence template", photo=True, hook=False, legacy=True),
    S("vox_collage", "templates/VoxPaperCollage.tsx", "True Vox / Johnny Harris Editorial Paper-Collage Cutout", photo=True, hook=False, legacy=True),
    S("vox_lung_autopsy", "templates/VoxLungAutopsy.tsx", "Full-Screen Vox Medical-Journal SVG Anatomical Cross-Section (9:16 native)", photo=False, hook=False, legacy=True),
    S("vox_detective_board", "templates/VoxDetectiveBoard.tsx", "Johnny Harris / Vox Corkboard Red-String Evidence Web", photo=True, hook=False, legacy=True),
    S("vox_fast_flash", "templates/VoxFastCutFlash.tsx", "Rapid-Fire High-Retention Visual Cut (2-3s beat)", photo=True, hook=True, legacy=True),
    S("vox_color_band", "templates/VoxColorBandDiorama.tsx", "Ref 01 & Ref 02 — Monochrome Archival Cutouts + Bold Solid Color Band Diorama", photo=True, hook=True, legacy=True),
    S("vox_grid_portrait", "templates/VoxGridPortraitReveal.tsx", "Lincoln Assassination Editorial Style", photo=True, hook=False, legacy=True),
    S("vox_data_chart", "templates/VoxDataChartReveal.tsx", "Tactile Paper Area Chart + Floating Dark Metric Callout Cards + Hand-Drawn Red Circle", photo=True, hook=False, legacy=True),
    S("vox_red_circle_news", "templates/VoxRedCircleNewspaper.tsx", "Salk Polio Vaccine Editorial Layout", photo=True, hook=False, legacy=True),
    S("vox_sticker_collage", "templates/VoxStickerCollageStack.tsx", "Bold Color-Blocked Mixed-Media White-Sticker Diorama", photo=True, hook=True, legacy=True),
    S("vox_timeline_scroll", "templates/VoxTimelineScroll.tsx", "Ref 05 & Ref 09 — Chronological Archival Ink Timeline with Popping Polaroid Cutouts", photo=True, hook=False, legacy=True),
    S("vox_population_grid", "templates/VoxPopulationGrid.tsx", "Vox Population / Scale Pictogram Matrix", photo=False, hook=False, legacy=True),
    S("vox_concentric_hierarchy", "templates/VoxConcentricHierarchy.tsx", "Vox Concentric Power / Hierarchy Network", photo=False, hook=False, legacy=True),
    S("vox_comparison_matrix", "templates/VoxComparisonMatrix.tsx", "Vox Hand-Drawn Red-Ruled Comparison Matrix Grid (3 rows x 2 columns)", photo=False, hook=False, legacy=True),
    S("iman_orbit_pills", "templates/ImanOrbitPills.tsx", "Ref 20 & Ref 21 — Iman Gadzhi Dark Glow + Rotating Dashed Orbit Ring + Neon Callout Pills", photo=False, hook=False, legacy=True),
    S("iman_icon_vs_grid", "templates/ImanIconVsGrid.tsx", "Iman Gadzhi Red Cross (✕) vs Green Check (✓) Floating Tile Comparison", photo=False, hook=False, legacy=True),
    S("iman_glass_network", "templates/ImanGlassNetwork.tsx", "Frosted Glass Floating UI Network + Horizontal Light Beam + Spinning Vector Gears", photo=False, hook=False, legacy=True),
    S("iman_3d_stage", "templates/Iman3DPerspectiveStage.tsx", "Ref 22 & Ref 23 — Iman Gadzhi 3D Perspective Stage (2 Modes)", photo=True, hook=False, legacy=True),
    S("vox_org_tree", "templates/VoxOrgTree.tsx", "Johnny Harris Curved Dashed-Line Org Chart & Diamond Medallion Hierarchy", photo=False, hook=False, legacy=True),
    S("vox_geo_battle_map", "templates/VoxGeoOctagonMap.tsx", "Johnny Harris Historical Geopolitical Territory & Octagon Medallion Map", photo=False, hook=False, legacy=True),
    S("vox_parchment_explainer", "templates/VoxParchmentExplainer.tsx", "Illustrated Vintage Parchment Visual-Explainer Board", photo=False, hook=False, legacy=True),
    S("doc_classified_dossier", "templates/DocClassifiedDossier.tsx", "Classified Redacted Dossier & Highlighter Reveal (LEMMiNO / NYT style)", photo=False, hook=False, legacy=True),
    S("fin_crash_terminal", "templates/FinCrashTerminal.tsx", "Dark Financial Terminal & Crash/Boom Graph (MagnatesMedia / Bloomberg style)", photo=False, hook=False, legacy=True),
    S("ui_kinetic_phone", "templates/UiKineticPhone.tsx", "3D Floating Smartphone with Live Photo/EXIF Evidence Screen & Kinetic Alert Cards", photo=True, hook=False, legacy=True),
    S("tech_blueprint_cutaway", "templates/TechBlueprintCutaway.tsx", "Architectural Blueprint & X-Ray Technical Cutaway (Neo / Real Engineering style)", photo=False, hook=False, legacy=True),
    S("swiss_kinetic_stamp", "templates/SwissKineticStamp.tsx", "Bold Swiss Kinetic Typography & High-Contrast Editorial Stamp (Vox Fast Hook / Keynote)", photo=False, hook=True, legacy=True),
    S("riso_halftone_collage", "templates/RisoHalftoneCollage.tsx", "Risograph Halftone Zine & Torn-Paper Collage (Vox Darkroom / Editorial Print)", photo=True, hook=False, legacy=True),
    S("iso_money_flow", "templates/IsoMoneyFlow.tsx", "3D Isometric Money-Flow & Supply-Chain Network (Fern / ColdFusion / Wendover style)", photo=False, hook=False, legacy=True),
    S("flat_vector_orbital", "templates/FlatVectorOrbital.tsx", "Kurzgesagt-Inspired Atmospheric Flat Vector Explainer", photo=False, hook=False, legacy=True),
    S("kinetic_text_wall_cutout", "templates/KineticTextWallCutout.tsx", "Repeating Kinetic Text Wall Behind Bottom-Anchored Cutout Portrait", photo=True, hook=True, legacy=True),
    S("macro_portal_match_cut", "templates/MacroPortalMatchCut.tsx", "Macro Iris / Portal Match-Cut & Hollow Outlined Script Title", photo=True, hook=True, legacy=True),
    S("blue_hub_verified_nodes", "templates/BlueHubVerifiedNodes.tsx", "Electric-Blue Minimalist Hub-and-Spoke Verified Node Card", photo=False, hook=False, legacy=True),
    S("crimson_puppeteer_noir", "templates/CrimsonPuppeteerNoir.tsx", "Crimson Noir Puppeteer / Shadow-Control Documentary Title", photo=True, hook=False, legacy=True),
    S("text_behind_subject_accused", "templates/TextBehindSubjectAccused.tsx", "Text-Behind-Subject Depth Sandwich + Red Censor Tape + Pointing Cutout Hands", photo=True, hook=True, legacy=True),
    S("cctv_target_hud", "templates/CctvTargetHud.tsx", "Surveillance CCTV & Target-Lock HUD", photo=True, hook=False, legacy=True),
    S("chalkboard_sketch", "templates/ChalkboardSketchNote.tsx", "Dark Slate Chalkboard Sketch-Note Explainer (Veritasium / Education)", photo=False, hook=False, legacy=True),
    S("vhs_crt_broadcast", "templates/VhsCrtBroadcast.tsx", "Vintage CRT / VHS Archival Broadcast Monitor (1980s–90s History)", photo=True, hook=False, legacy=True),
    S("split_wipe_slider", "templates/SplitWipeSlider.tsx", "Split-Screen Before/After Wipe Slider", photo=True, hook=False, legacy=True),
    S("wiretap_audio_wave", "templates/WiretapAudioWave.tsx", "Forensic Wiretap Audio Waveform & Call Intercept Visualizer", photo=False, hook=False, legacy=True),
    S("card_deck_3d", "templates/CardDeck3D.tsx", "3D Floating Evidence / Case-Study Card Deck", photo=True, hook=False, legacy=True),
    S("editorial_magazine_cover", "templates/EditorialMagazineCover.tsx", "Bold Editorial Magazine Cover Profile (TIME / Wired Style)", photo=True, hook=True, legacy=True),
    S("cinema_boxoffice_marquee", "templates/CinemaBoxOfficeMarquee.tsx", "Cinema / Tollywood Box-Office Marquee & Gold Award Spotlight", photo=True, hook=False, legacy=True),
    S("comic_action_panels", "templates/ComicActionPanels.tsx", "Pop-Art Comic Book / Manga Multi-Panel Action Split", photo=True, hook=False, legacy=True),
    S("music_vinyl_player", "templates/MusicVinylPlayer.tsx", "Music Track Vinyl Spin & Synced Lyric Visualizer", photo=False, hook=False, legacy=True),
    S("arcade_gaming_hud", "templates/ArcadeGamingHud.tsx", "Retro Arcade / Synthwave Gaming HUD & Boss Health Bar", photo=False, hook=False, legacy=True),
    S("pastel_bento_showcase", "templates/PastelBentoShowcase.tsx", "Playful Pastel Bento Grid & Tactile App-Launch UI", photo=False, hook=False, legacy=True),
    S("sports_versus_clash", "templates/SportsVersusClash.tsx", "Live Sports Stadium Versus Clash & Stat Bars", photo=True, hook=False, legacy=True),
    S("travel_boarding_postcard", "templates/TravelBoardingPostcard.tsx", "Sun-Drenched Travel Boarding Pass & Scrapbook Postcard", photo=True, hook=False, legacy=True),
    S("comedy_reaction_burst", "templates/ComedyReactionBurst.tsx", "Viral Comedy / Commentary Reaction Pop-Up & Sunburst Sticker Burst", photo=False, hook=False, legacy=True),
    S("pol_parliament_hemicycle", "templates/PolParliamentHemicycle.tsx", "Parliament Seat Hemicycle & Majority Threshold Arc", photo=False, hook=False, legacy=True),
    S("pol_election_swing", "templates/PolElectionSwing.tsx", "Election Night Vote-Share Swingometer", photo=False, hook=False, legacy=True),
    S("pol_sanctions_embargo", "templates/PolSanctionsEmbargo.tsx", "Geopolitical Sanctions & Chokepoint Embargo Board", photo=False, hook=False, legacy=True),
    S("pol_policy_gazette", "templates/PolPolicyGazette.tsx", "Official Gazette / G.O. Bill Amendment Clause", photo=False, hook=False, legacy=True),
    S("pol_approval_tracker", "templates/PolApprovalTracker.tsx", "Leader Approval Rating & Polling Trend Chart", photo=False, hook=False, legacy=True),
    S("pol_diplomatic_summit", "templates/PolDiplomaticSummit.tsx", "Bilateral Diplomatic Summit & Treaty Seal Card", photo=True, hook=False, legacy=True),
    S("pol_budget_treemap", "templates/PolBudgetTreemap.tsx", "National Budget & Treasury Allocation Treemap", photo=False, hook=False, legacy=True),
    S("pol_breaking_newsroom", "templates/PolBreakingNewsroom.tsx", "Live Political Crisis Breaking Newsroom Chyron", photo=True, hook=False, legacy=True),
    S("pol_ideology_compass", "templates/PolIdeologyCompass.tsx", "2D Political Compass & Ideological Shift Plot", photo=False, hook=False, legacy=True),
    S("pol_alliance_radar", "templates/PolAllianceRadar.tsx", "Global Alliance Bloc Sonar Radar", photo=False, hook=False, legacy=True),
    S("sci_hologram_hud", "templates/SciHologramHud.tsx", "Cyan 3D Hologram Wireframe & JARVIS Telemetry HUD", photo=False, hook=False, legacy=True),
    S("sci_cyberpunk_glitch", "templates/SciCyberpunkGlitch.tsx", "Cyberpunk Acid-Yellow & Magenta Glitch Terminal", photo=False, hook=False, legacy=True),
    S("sci_starship_orbit", "templates/SciStarshipOrbit.tsx", "Deep Space Starship Orbital Transfer HUD", photo=False, hook=False, legacy=True),
    S("sci_neural_synapse", "templates/SciNeuralSynapse.tsx", "AI Neural Network & Synaptic Layer Pulse Visualizer", photo=False, hook=False, legacy=True),
    S("sci_quantum_bloch", "templates/SciQuantumBloch.tsx", "Quantum Qubit Bloch Sphere & Superposition Wave", photo=False, hook=False, legacy=True),
    S("sci_dna_crispr", "templates/SciDnaCrispr.tsx", "Biotech DNA Double-Helix & CRISPR Gene-Edit Scanner", photo=False, hook=False, legacy=True),
    S("sci_spacetime_well", "templates/SciSpacetimeWell.tsx", "Relativistic Spacetime Gravity Well & Black Hole Horizon", photo=False, hook=False, legacy=True),
    S("sci_amber_mainframe", "templates/SciAmberMainframe.tsx", "Retro-Futuristic Alien/Blade-Runner Amber Phosphor Console", photo=False, hook=False, legacy=True),
    S("sci_multiverse_nexus", "templates/SciMultiverseNexus.tsx", "Multiverse Sacred Timeline & Nexus Branching Monitor", photo=False, hook=False, legacy=True),
    S("sci_mecha_visor", "templates/SciMechaVisor.tsx", "Mecha / Exo-Suit Helmet Visor & Power-Core HUD", photo=False, hook=False, legacy=True),
    S("doc_territory_glow_map", "templates/DocTerritoryGlowMap.tsx", "Ref 83 & Ref 96 — Glowing Regional Territory Map + Optional Circular Portrait Medallion", photo=True, hook=False, legacy=True),
    S("doc_constitution_dark_article", "templates/DocConstitutionArticle.tsx", "Dark Archival Constitution / Legal Statute Page with Neon-Yellow Highlighter Sweep", photo=False, hook=False, legacy=True),
    S("vox_clay_platform_ratio", "templates/VoxClayPlatformRatio.tsx", "Warm Matte-Cream 3D Clay Pedestals Comparing Crowd Size vs Seat Blocks", photo=False, hook=False, legacy=True),
    S("vox_split_lock_vs_bars", "templates/VoxSplitLockVsBars.tsx", "Warm Graph-Paper Split: Locked Dot-Hemicycle + Padlock vs Two-Bar Growth Chart", photo=False, hook=False, legacy=True),
    S("doc_gazette_popout_clauses", "templates/DocGazettePopoutClauses.tsx", "Ref 87 & Ref 88 — Blurred Gazette Backdrop with Pop-Out Dual Framed Legal Clauses & Highlighter Sweep", photo=True, hook=False, legacy=True),
    S("doc_dark_news_quote_inset", "templates/DocDarkNewsQuoteInset.tsx", "Dark Newspaper Editorial Headline + Highlighted Quote Card + Large Framed Photo", photo=True, hook=False, legacy=True),
    S("pol_state_constituency_map", "templates/PolStateConstituencyMap.tsx", "Dark Atmospheric State Constituency Map", photo=False, hook=False, legacy=True),
    S("doc_torn_paper_scroll_reveal", "templates/DocTornPaperScrollReveal.tsx", "Top B&W Institutional Photo + Rising Torn-Paper Body Copy with Amber Word Highlighter", photo=True, hook=False, legacy=True),
    S("doc_redhead_money_collage", "templates/DocRedheadMoneyCollage.tsx", "Dark Horizontal-Scanline Noir Collage", photo=True, hook=False, legacy=True),
    S("vox_dark_glow_curve", "templates/VoxDarkGlowCurve.tsx", "Pitch-Dark Luminous Gradient Bell Curve with Peak & Tail Threshold Callouts", photo=False, hook=False, legacy=True),
    S("ui_dark_phase_roadmap", "templates/UiDarkPhaseRoadmap.tsx", "Sleek Obsidian Frosted-Glass Phase Roadmap Cards with Glowing Emerald LIVE Pills", photo=False, hook=False, legacy=True),
    S("vox_cream_state_figures", "templates/VoxCreamStateFigures.tsx", "Warm Cream Explainer Canvas with Numbered Step Badges", photo=False, hook=False, legacy=True),
    S("doc_web_footage_card", "templates/DocWebFootageCard.tsx", "Framed Web / News Broadcast Footage & Uncropped Website Capture Card", photo=True, hook=False, legacy=True),
    # ===== added Round 6/7 (TechStyles, MatchCut, ViralStyles + LightSweep). APPEND ONLY =====
    S("pro_vox_article", "pro/ViralStyles.tsx (W7G_ZIZEdio)", "Exact Vox news article: warm crumpled tan parchment, crimson date badge, direct-on-paper serif headline + yellow marker sweep + outlined photo (9:16 & 16:9)", hook=True, mv="article"),
    S("pro_scroll_number", "pro/ViralStyles.tsx", "Vertical odometer scrolling digits with expo-out inertia and specular Light Sweep", hook=True, mv="odometer"),
    S("pro_faceless_hero", "pro/ViralStyles.tsx (Dd_eEa_snT4)", "Faceless steady character on dark studio backlight, unobstructed top word + crimson cross, floating stat badges + Light Sweep", hook=True, mv="hero"),
    S("pro_minimal_reel", "pro/ViralStyles.tsx (MJHpo7pOaLg)", "Viral minimal reel: clean white/dark studio + sunlit window shadow, monochrome hero in bold circle with concentric orbital ring + Light Sweep", hook=True),
    S("pro_bento_grid", "pro/TechStyles.tsx", "Glassmorphism 2x2 spec dashboard + hero tile with sequential spotlight focus", hook=True),
    S("pro_xray_scan", "pro/TechStyles.tsx", "Glowing laser scan bar wiping across a photo to reveal a blueprint cutaway + callout pins", hook=True),
    S("pro_text_portal", "pro/TechStyles.tsx", "Live footage playing inside a giant bold keyword that zooms through into full-bleed video", hook=True),
    S("pro_match_cut", "pro/MatchCut.tsx", "Focal-point locked visual/iris/split match-cut with accelerating rhythm", hook=True),
    S("pro_minimal_char", "pro/ViralStyles.tsx (MJHpo7pOaLg #2)", "Character pop-out minimal: light grid studio + diagonal light beams + solid rounded box with cutout person breaking out the top", hook=True, mv="character"),
    S("pro_minimal_text", "pro/ViralStyles.tsx (MJHpo7pOaLg #3)", "Text-centered minimal reel: white studio + sunlit window shadow + giant italic outlined watermark + mixed-weight highlight", photo=False, hook=True),
    S("pro_reel_fan", "pro/ViralStyles.tsx (MJHpo7pOaLg)", "3 fanned vertical viral cards springing out under a glowing top counter", hook=True),
    S("pro_minimal_bullets", "pro/ViralStyles.tsx (MJHpo7pOaLg)", "White studio + window shadow + framed hero card + staggered diamond-bullet breakdown"),
    S("pro_glow_chapter", "pro/ViralStyles.tsx (MJHpo7pOaLg)", "Dark vignette + giant metallic #1/#2/#3 behind + neon-glowing section title", photo=False),
    S("pro_iman_grid_card", "pro/ViralStyles.tsx (Dd_eEa_snT4)", "Iman Gadzhi pure black fine-grid studio + floating 3D-tilted card/artifact + Light Sweep", hook=True),
    S("pro_iman_arc_word", "pro/ViralStyles.tsx (Dd_eEa_snT4)", "Iman Gadzhi moody dark scene + giant editorial serif word + animated hand-drawn white swoosh arc", hook=True),
    S("pro_liar_file", "pro/LiarFile.tsx", "Liar file: flat colour worlds with rays, die-cut photos, extruded Anton word behind the subject, growing Pinocchio nose, 2 s shots (AI agents lied Short)", hook=True),
    S("pro_case_file", "pro/CaseFile.tsx", "AI CASE FILE: bright paper + halftone, sticker cut-out photos, giant Anton keyword behind, US map arc, stamps, tags, bet slips, typing bubbles (one shot per scene, Grok lawsuit Short)", hook=True),
    # ===== added Round 8 (Arthur Brooks @arthurcbrooks Instagram Reels). APPEND ONLY =====
    S("pro_ab_protocol", "pro/ArthurBrooksStyles.tsx (@arthurcbrooks)", "Arthur Brooks 3D wireframe gravity-well funnel + pearlescent sphere + 6-node glowing ray arc + progress stepper + glowing inline serif caption", hook=True, mv="protocol"),
    S("pro_ab_orbital", "pro/ArthurBrooksStyles.tsx (@arthurcbrooks)", "Arthur Brooks cosmic 3D tilted orbital ellipses + translucent glass sphere revealing 3 nested glowing sub-spheres + glowing serif caption", hook=True, mv="orbital"),
    S("pro_ab_carousel", "pro/ArthurBrooksStyles.tsx (@arthurcbrooks)", "Arthur Brooks warm off-white gallery canvas + mixed sans/italic-serif header + horizontal 4:5 photo-card carousel", hook=True),
    S("pro_ab_split_pill", "pro/ArthurBrooksStyles.tsx (@arthurcbrooks)", "Arthur Brooks uncropped 16:9 cinema frame on midnight canvas + white pill-box hook banner + glowing inline serif lower-third", hook=True, mv="split_pill"),
    S("pro_ab_matrix", "pro/ArthurBrooksStyles.tsx (@arthurcbrooks)", "Arthur Brooks trim-path scientific dual-curve crossover chart with sweeping pearl orb + progress stepper + serif takeaway", hook=True),
    # ===== added Round 9 (Zane Hoyer Vox Documentary — zanehoyer.com/#/banking/1..5, #10). APPEND ONLY =====
    S("pro_zh_desk_collage", "pro/ZaneHoyerStyles.tsx (zanehoyer #/banking/1)", "Overhead ivory graph-paper desk collage: scuffed mounted engraving, angled ledger, 4 dropping gold coins, brush title + yellow tape strips", hook=True),
    S("pro_zh_split_portrait", "pro/ZaneHoyerStyles.tsx (zanehoyer #/banking/2)", "Ivory portrait sliced on diagonal white seam revealing double-exposure sky/biplane + hairline dial + dotted year timeline", hook=True),
    S("pro_zh_dual_chart", "pro/ZaneHoyerStyles.tsx (zanehoyer #/banking/3)", "Editorial ivory dual-line chart (navy vs terracotta) with apricot inspection band, dashed ruler & navy delta pill badge", hook=True),
    S("pro_zh_torn_clipping", "pro/ZaneHoyerStyles.tsx (zanehoyer #/banking/4)", "Jagged torn newsprint clipping on grey backing with dotted crosshair grid, heavy masthead & dry-brush yellow marker sweep", hook=True),
    S("pro_zh_sliced_diagram", "pro/ZaneHoyerStyles.tsx (zanehoyer #/banking/5)", "Eggshell museum anatomy diagram: 5 monochrome slices separating to reveal persimmon-orange cross-sections + alternating vertical leaders", hook=True),
    S("pro_zh_two_careers", "pro/ZaneHoyerStyles.tsx (zanehoyer #/banking/10)", "Bone-paper Cartesian grid (2015-2025), dual coral/teal curves with sharp endpoint tickets + 2 monochrome commuter cutouts with coral/teal face masks", hook=True),
    # ===== added Round 10 (Zane Hoyer Maps/Atlas — zanehoyer.com/#/atlas/1..10). APPEND ONLY =====
    S("pro_zha_split_flag_map", "pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/1)", "Oblique 3D navy/turquoise relief map, extruded country with gold border, red hollow pin + split flag badge & yacht wake", hook=True),
    S("pro_zha_night_outline", "pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/2)", "Label-free dark-navy bathymetry ocean, volcanic island with moonlit ice caps & dual luminous electric-cyan coastline traces", hook=True),
    S("pro_zha_signal_lock", "pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/3)", "Oblique dark monitor frame, petrol-teal aerial harbour map, tightening amber hexagon reticle, SIGNAL/ACQUIRED tab & CAM 04", hook=True),
    S("pro_zha_dot_atlas", "pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/4)", "Deep navy coordinate grid, magenta dot-matrix continent + hot-pink rim, interior node & bent leader line callout", hook=True),
    S("pro_zha_night_route", "pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/5)", "Dark charcoal urban street grid & waterway, glowing amber street-snapped route, white arrow, hollow pin & TIME/DISTANCE cards", hook=True),
    S("pro_zha_island_hop", "pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/6)", "Matte dark tilted grid, pale sage-mint extruded island chain, ivory rings & S-curved itinerary with 4 waypoint dots", hook=True),
    S("pro_zha_indigo_relief", "pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/7)", "Gallery-white plinth with deep indigo/violet sculpted 3D relief islands & ultra-thin wide-tracked title", hook=True),
    S("pro_zha_synoptic_weather", "pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/8)", "Monochrome dark slate synoptic weather chart, pale landmasses, spiraling isobar contours & glowing white L center disc", hook=True),
    S("pro_zha_relief_diorama", "pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/9)", "Elevated 3/4 isometric travel-book diorama emerging from sage/powder-blue regional map with Seine, bridges & Eiffel Tower", hook=True),
    S("pro_zha_gold_peninsula", "pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/10)", "Espresso-umber recessed sea base map, raised brushed-gold 3D relief peninsula + islands & champagne-gold serif labels", hook=True),
]}

# ---------------------------------------------------------------------------------------------
# 2. Beats: what a line is doing, how to spot it, and the styles that serve it (best first).
#    strict = the gate fails a shot of this beat whose style is not in `styles`.
#    mv     = ranked make_video.py style keys (what the one-command pipeline can build).
# ---------------------------------------------------------------------------------------------


@dataclass
class Beat:
    id: str
    label: str
    styles: list[str]
    mv: list[str]
    strict: bool = True
    words: list[str] = field(default_factory=list)
    regex: str = ""


NUM_WORDS = ["కోట్ల", "కోటి", "లక్ష", "వేల", "వేలు", "వంద", "శాతం", "పర్సెంట్", "మిలియన్", "బిలియన్", "ట్రిలియన్",
             "million", "billion", "trillion", "percent", "రెట్లు", "times",
             # "one in every N" (ప్రతి ముగ్గురిలో ఒకరికి = 1 in 3)
             "ఇద్దరిలో", "ముగ్గురిలో", "నలుగురిలో", "ఐదుగురిలో", "పది మందిలో"]
YEAR_RE = (r"\b(1[89]\d\d|20\d\d)\b|రెండు వేల\s+\S+\s*(లో|నాటి|నుంచి)|నైన్టీన్|నైంటీన్|పంతొమ్మిది వందల"
           r"|ట్వంటీ\s?\S+\s*(లో|నాటి)")
NUM_RE = r"\d|%|" + "|".join(rf"\b{w}\b" if w.isascii() else w for w in NUM_WORDS)

# place word -> (outline name, kind, lon, lat). kind country / state outlines are bundled (pro_map draws them offline);
# a city becomes a pin inside its country / state outline. India always uses its official boundary (pro_map).
GAZETTEER: dict[str, tuple[str, str, float, float]] = {}
for _words, _place in [
    (("india", "ఇండియా", "భారత"), ("India", "country", 78.9, 22.5)),
    (("china", "చైనా"), ("China", "country", 104.2, 35.9)),
    (("america", "అమెరికా", "usa", "యూఎస్"), ("United States of America", "country", -98.6, 39.8)),
    (("japan", "జపాన్"), ("Japan", "country", 138.3, 36.2)),
    (("russia", "రష్యా"), ("Russia", "country", 95.0, 61.5)),
    (("pakistan", "పాకిస్తాన్"), ("Pakistan", "country", 69.3, 30.4)),
    (("germany", "జర్మనీ"), ("Germany", "country", 10.4, 51.2)),
    (("korea", "కొరియా"), ("South Korea", "country", 127.8, 36.5)),
    (("taiwan", "తైవాన్"), ("Taiwan", "country", 121.0, 23.7)),
    (("israel", "ఇజ్రాయెల్"), ("Israel", "country", 34.9, 31.0)),
    (("ukraine", "ఉక్రెయిన్"), ("Ukraine", "country", 31.2, 48.4)),
    (("uk", "britain", "బ్రిటన్", "england", "ఇంగ్లాండ్"), ("United Kingdom", "country", -2.0, 54.0)),
    (("canada", "కెనడా"), ("Canada", "country", -106.3, 56.1)),
    (("australia", "ఆస్ట్రేలియా"), ("Australia", "country", 133.8, -25.3)),
    (("france", "ఫ్రాన్స్"), ("France", "country", 2.2, 46.2)),
    (("singapore", "సింగపూర్"), ("Singapore", "country", 103.8, 1.35)),
    (("uae", "యూఏఈ"), ("United Arab Emirates", "country", 54.0, 24.0)),
    (("telangana", "తెలంగాణ"), ("Telangana", "state", 79.0, 17.9)),
    (("andhra", "ఆంధ్ర"), ("Andhra Pradesh", "state", 79.7, 15.9)),
    (("karnataka", "కర్ణాటక"), ("Karnataka", "state", 75.7, 15.3)),
    (("kerala", "కేరళ"), ("Kerala", "state", 76.3, 10.4)),
    (("gujarat", "గుజరాత్"), ("Gujarat", "state", 71.2, 22.3)),
    (("tamil nadu", "తమిళనాడు"), ("Tamil Nadu", "state", 78.7, 11.1)),
    (("maharashtra", "మహారాష్ట్ర"), ("Maharashtra", "state", 75.7, 19.8)),
    (("california", "కాలిఫోర్నియా"), ("California", "city", -119.4, 36.8)),
    (("texas", "టెక్సాస్"), ("Texas", "city", -99.9, 31.0)),
    (("silicon valley", "సిలికాన్ వ్యాలీ"), ("Silicon Valley", "city", -122.0, 37.4)),
    (("hyderabad", "హైదరాబాద్"), ("Hyderabad", "city", 78.47, 17.38)),
    (("warangal", "వరంగల్"), ("Warangal", "city", 79.59, 17.97)),
    (("vizag", "visakhapatnam", "విశాఖ", "వైజాగ్"), ("Visakhapatnam", "city", 83.22, 17.69)),
    (("bengaluru", "bangalore", "బెంగళూరు"), ("Bengaluru", "city", 77.59, 12.97)),
    (("mumbai", "ముంబై"), ("Mumbai", "city", 72.88, 19.08)),
    (("delhi", "ఢిల్లీ"), ("Delhi", "city", 77.21, 28.61)),
    (("chennai", "చెన్నై"), ("Chennai", "city", 80.27, 13.08)),
    (("pune", "పూణే"), ("Pune", "city", 73.86, 18.52)),
    (("dubai", "దుబాయ్"), ("Dubai", "city", 55.27, 25.2)),
    (("london", "లండన్"), ("London", "city", -0.13, 51.51)),
    (("beijing", "బీజింగ్"), ("Beijing", "city", 116.4, 39.9)),
    (("shenzhen", "షెన్‌జెన్"), ("Shenzhen", "city", 114.06, 22.54)),
    (("tokyo", "టోక్యో"), ("Tokyo", "city", 139.69, 35.69)),
]:
    for _w in _words:
        GAZETTEER[_w] = _place
DISTANCE = ["km", "కిలోమీటర్", "కి.మీ", "miles", "మైళ్ల", "border", "బార్డర్", "సరిహద్దు", "route", "రూట్"]
PLACES = list(GAZETTEER) + DISTANCE


def places_in(line: str) -> list[tuple[str, str, float, float]]:
    """Known places named in a line, in order, without repeats."""
    low = " " + line.lower() + " "
    found = []
    for w, p in GAZETTEER.items():
        if _has(w, low) and p not in found:
            found.append(p)
    return found


def map_props(line: str) -> dict[str, Any]:
    """pro_map data for a place line: country / state outlines (big to small) + city pins."""
    pl = places_in(line)
    big = [x for x in pl if x[1] != "city"]
    if any(x[1] == "state" for x in big) and not any(x[0] == "India" for x in big):
        big.insert(0, GAZETTEER["india"])  # big to small: India -> state
    big.sort(key=lambda x: x[1] != "country")
    outlines = [{"name": p[0], "kind": p[1], "atSec": round(0.6 + 1.6 * k, 1)} for k, p in enumerate(big)]
    pins = [{"lon": p[2], "lat": p[3], "label": p[0], "atSec": round(0.8 + 1.6 * len(outlines), 1)} for p in pl if p[1] == "city"]
    if pins and not outlines:
        outlines = [{"name": "India" if 68 < pins[0]["lon"] < 98 and 6 < pins[0]["lat"] < 37 else "", "kind": "country", "atSec": 0.6}]
        outlines = [o for o in outlines if o["name"]]
        if not outlines:
            return {"camera": [{"lon": pins[0]["lon"], "lat": pins[0]["lat"], "zoom": 1, "atSec": 0},
                               {"lon": pins[0]["lon"], "lat": pins[0]["lat"], "zoom": 12, "atSec": 1.8}], "pins": pins}
    return {k: v for k, v in (("outlines", outlines), ("pins", pins)) if v}


BEATS: list[Beat] = [
    Beat("cta", "Ending: comment question, share, subscribe",
         ["pro_poll_ender", "pro_cta", "pro_share", "pro_cutout_stage", "pro_fullbleed", "pro_footage_story"],
         ["share", "fullbleed"],
         words=["కామెంట్", "comment", "సబ్స్క్రైబ్", "సబ్‌స్క్రైబ్", "subscribe", "షేర్", "share", "లైక్ చే", "like",
                "ఫాలో", "follow", "మీరేమంటారు", "మీ అభిప్రాయం", "కింద చెప్పండ", "మీరైతే", "మీకేమన"]),
    Beat("repeated_word", "Same word said again and again / everyone is saying X",
         ["pro_supercut", "pro_text_match_cut", "pro_montage", "pro_post_stack"], ["montage"],
         words=["అందరూ అంటున్న", "everyone is saying", "ఎక్కడ చూసినా", "everywhere"]),
    Beat("ai_chat", "Asking an AI / what the AI answered",
         ["pro_ai_chat", "pro_typed", "pro_cutout_stage"], ["typed"],
         words=["chatgpt", "చాట్జీపీటీ", "చాట్‌జీపీటీ", "చాట్ జీపీటీ", "claude", "క్లాడ్", "gemini", "జెమినీ", "జెమిని", "prompt",
                "ప్రాంప్ట్", "అడిగితే", "అడిగిండు", "అడిగాడు", "అడిగిన", "asked the ai", "ai said", "జవాబిచ్చ"]),
    Beat("code", "Code, hacking, terminal, one command",
         ["pro_terminal", "pro_typed", "pro_cutout_stage", "pro_footage_story"], ["typed", "window"],
         words=["code", "కోడ్", "hack", "హ్యాక్", "terminal", "command", "కమాండ్", "program", "ప్రోగ్రామ్", "github",
                "గిట్‌హబ్", "bug", "బగ్", "reverse engineer", "రివర్స్ ఇంజనీర్"]),
    Beat("quote", "A person says something (quote / according to)",
         ["pro_quote", "pro_vox_stage", "pro_cutout_stage", "pro_freeze_intro", "kaz_cutout", "pro_typed"],
         ["typed", "popout", "window"],
         words=["అన్నాడు", "అన్నారు", "అన్నది", "అనిండు", "అన్నడు", "అంటున్నాడు", "అంటున్నారు", "అంటుండు", "చెప్పాడు",
                "చెప్పిండు", "చెప్పారు", "చెప్పింది", "ప్రకారం", "said", "says", "according to", "warned", "హెచ్చరించ"],
         regex=r"[\"“”]"),
    Beat("news", "News, report, headline, official announcement, court (proof)",
         ["pro_vox_article", "pro_zh_torn_clipping", "pro_ab_split_pill", "pro_newspaper", "pro_proof_headline", "pro_news", "kaz_article", "pro_window", "pro_post_stack"],
         ["article", "split_pill", "window", "typed"],
         words=["news", "న్యూస్", "వార్త", "report", "రిపోర్ట్", "headline", "హెడ్‌లైన్", "announced", "ప్రకటించ",
                "article", "ఆర్టికల్", "published", "పబ్లిష్", "కోర్టు", "court", "lawsuit", "కేసు వేసి", "paper లో", "పేపర్"]),
    Beat("speed_test", "A measured race: X is N times faster than Y",
         ["pro_benchmark", "pro_versus", "pro_slider"], ["versus", "slider"],
         regex=r"(faster|slower|ఫాస్ట్|స్పీడ్|speed|వేగం|వేగంగా).*(కంటే|than|రెట్లు|times|సెకన్)|(కంటే|than|రెట్లు|times).*(faster|slower|ఫాస్ట్|స్పీడ్|వేగం)"),
    Beat("then_now", "Then vs now, before vs after",
         ["pro_then_now", "pro_slider", "pro_timeline_scrub", "pro_versus"], ["slider", "versus"],
         regex=r"(ఒకప్పుడు|అప్పట్లో|అప్పుడు|then|before|ముందు).*(ఇప్పుడు|now|today|ఈరోజు)"),
    Beat("compare", "A vs B comparison",
         ["pro_zh_two_careers", "pro_versus", "pro_slider", "pro_compare", "pro_cutout_stage", "pro_editorial_serif"], ["versus", "slider"],
         words=[" vs ", "versus", "వర్సెస్", "~కంటే", " than ", "compared", "పోలిస్తే", "పోల్చి", "బదులు"]),
    Beat("rank", "Biggest / top / number one / ranking",
         ["pro_reel_fan", "pro_vox_rank", "pro_rank", "pro_cutout_stage", "pro_number_stack"], ["rank", "cards", "stat"],
         words=["biggest", "అతిపెద్ద", "అతి పెద్ద", "largest", "top ", "టాప్", "number one", "నంబర్ వన్", "నంబర్ 1",
                "మొదటి స్థానం", "రెండో స్థానం", "ranking", "ర్యాంక్", "ప్రపంచంలోనే", "world's"]),
    Beat("growth", "Something rising / falling over time",
         ["pro_zh_dual_chart", "pro_zh_two_careers", "pro_ab_matrix", "pro_vox_line", "animated_chart", "pro_ticker", "pro_cutout_stage"], ["ticker", "stat"],
         words=["పెరిగింది", "పెరుగుతున్న", "పెరిగిన", "పెరుగుతుంది", "పెరిగినయ్", "డబుల్", "double", "growth", "grew",
                "rising", "తగ్గింది", "తగ్గుతున్న", "dropped", "falling", "speeding up"]),
    Beat("money", "Money, cost, price, salary, funding",
         ["pro_scroll_number", "pro_zh_desk_collage", "pro_cutout_stage", "pro_vox_receipt", "pro_vox_stack", "pro_stat_card", "pro_ticker", "pro_stat_slam"],
         ["odometer", "stat", "ticker"],
         words=["₹", "$", "రూపాయ", "డాలర్", "dollar", "rupee", "ఖర్చు", "cost", "price", "ధర", "జీతం", "salary", "బిల్లు",
                "funding", "ఫండింగ్", "పెట్టుబడి", "investment", "valuation", "వాల్యుయేషన్", "లాభం", "profit", "నష్టం"]),
    Beat("timeline", "A year or date, 'N years ago'",
         ["pro_timeline_scrub", "pro_timeline", "kaz_year_stamp", "pro_archive_collage", "pro_cutout_stage"],
         ["cards", "fullbleed"],
         words=["సంవత్సరం", "సంవత్సరాల", "ఏళ్ల క్రితం", "ఏండ్ల క్రితం", "ఏళ్ళ క్రితం", "years ago", "దశాబ్ద", "decade", "century",
                "శతాబ్ద"], regex=YEAR_RE),
    Beat("number", "A number / stat said in the line",
         ["pro_scroll_number", "pro_cutout_stage", "pro_stat_slam", "pro_stat_card", "pro_number_stack", "pro_vox_isotype", "pro_ticker"],
         ["stat", "odometer", "popout"], regex=NUM_RE),
    Beat("place", "A country, state, city, distance or route",
         ["pro_map", "pro_zha_split_flag_map", "pro_zha_night_outline", "pro_zha_dot_atlas", "pro_zha_night_route", "pro_zha_island_hop", "pro_zha_indigo_relief", "pro_zha_synoptic_weather", "pro_zha_relief_diorama", "pro_zha_gold_peninsula", "pro_atlas_zoom", "pro_vox_flagmap", "cinematic_map"], ["map"], words=PLACES),
    Beat("person", "Introduces a person / company founder",
         ["pro_faceless_hero", "pro_minimal_char", "pro_zh_split_portrait", "pro_freeze_intro", "pro_cutout_stage", "pro_popout", "kaz_cutout", "pro_vox_stage"], ["character", "hero", "popout", "cards", "fullbleed"],
         words=["ceo", "సీఈఓ", "founder", "ఫౌండర్", "scientist", "శాస్త్రవేత్త", "engineer", "ఇంజనీర్", "musk", "మస్క్",
                "altman", "ఆల్ట్‌మన్", "ఆల్ట్మన్", "zuckerberg", "జుకర్", "pichai", "పిచాయ్", "nadella", "నాదెళ్ల", "jensen",
                "జెన్సన్", "bezos", "బెజోస్", "gates", "గేట్స్", "jobs", "జాబ్స్", "modi", "మోదీ", "trump", "ట్రంప్", "అనే వ్యక్తి",
                "అనే అతను", "అనే ఆయన"]),
    Beat("infra", "Big physical scale: cables, rockets, satellites, data centres, ships",
         ["pro_paper_diorama", "pro_vox_stage", "pro_cutout_stage", "pro_footage_story"], ["popout", "fullbleed"],
         words=["cable", "కేబుల్", "satellite", "శాటిలైట్", "ఉపగ్రహ", "rocket", "రాకెట్", "data center", "data centre",
                "డేటా సెంటర్", "ship", "షిప్", "ఓడ", "undersea", "సముద్రం అడుగు", "tower", "టవర్", "factory", "ఫ్యాక్టరీ"]),
    Beat("gaming", "Games, retro tech, consoles",
         ["pro_pixel", "pro_cutout_stage", "pro_footage_story"], ["popout", "fullbleed"],
         words=["game", "గేమ్", "gaming", "గేమింగ్", "retro", "8-bit", "arcade", "console", "కన్సోల్"]),
    Beat("secret", "Secret, classified, leaked, hidden",
         ["pro_redacted", "pro_mystery", "pro_cutout_stage", "pro_newspaper"], ["mystery", "fullbleed"],
         words=["secret", "రహస్య", "సీక్రెట్", "classified", "hidden", "దాచిపెట్ట", "దాచిన", "leaked", "లీక్"]),
    Beat("myth", "Correcting a belief: not X, it's Y",
         ["pro_vox_strike", "pro_text_match_cut", "pro_cutout_stage"], ["typed"],
         words=["అనుకుంటే పొరపాటే", "myth", "మిత్", "it's not", "it is not", "నిజం కాదు"],
         regex=r"కాదు\s*[,،.!–—-]"),
    Beat("scam_call", "A phone call / OTP / voice scam",
         ["pro_phone", "pro_voiceclone", "pro_cutout_stage"], ["phone"],
         words=["ఫోన్ కాల్", "phone call", "కాల్ వస్తది", "కాల్ చేసి", "otp", "ఓటీపీ", "voice clone", "వాయిస్ క్లోన్"]),
    Beat("scam_payment", "Money transfer / UPI scam",
         ["pro_payment", "pro_cutout_stage"], ["payment"], words=["upi", "యూపీఐ", "పేమెంట్", "payment", "transfer చే", "ట్రాన్స్‌ఫర్"]),
    Beat("ai_pipeline", "How an AI / system works, step by step",
         ["pro_ab_protocol", "pro_zh_sliced_diagram", "pro_xray_scan", "pro_bento_grid", "pro_iman_grid_card", "pro_node_flow", "pro_app_flow", "pro_cutout_stage"], ["protocol", "window", "cards"],
         words=["ఎలా పని చేస్త", "ఎలా పనిచేస్త", "how it works", "how does", "step by step", "స్టెప్", "pipeline", "training",
                "ట్రైనింగ్", "ట్రెయిన్"]),
    Beat("network", "Internet, networks, data moving",
         ["pro_ab_protocol", "pro_particle_network", "pro_node_flow", "pro_cutout_stage"], ["protocol", "fullbleed"],
         words=["internet", "ఇంటర్నెట్", "network", "నెట్‌వర్క్", "నెట్వర్క్", "connected", "కనెక్ట్", "server", "సర్వర్"]),
    Beat("app_flow", "An app or service in use",
         ["pro_app_flow", "pro_studio_white", "pro_cutout_stage"], ["window", "cards"],
         words=[" app", "యాప్", "ఆర్డర్ చే", "delivery", "డెలివరీ", "download", "డౌన్‌లోడ్", "సెర్చ్ చే"]),
    Beat("question", "Open question / open loop",
         ["pro_mystery", "pro_marker_spotlight", "pro_cutout_stage", "pro_footage_story"], ["fullbleed"],
         strict=False, regex=r"\?"),
    Beat("reveal", "Twist / reveal / 'but actually'",
         ["pro_minimal_reel", "pro_minimal_text", "pro_iman_arc_word", "pro_text_portal", "pro_popout", "pro_cutout_stage", "pro_case_file", "pro_liar_file", "pro_split_reveal", "pro_text_match_cut", "pro_keynote_glow", "pro_footage_story"],
         ["popout", "fullbleed"],
         words=["ట్విస్ట్", "twist", "అసలు", "నిజానికి", "actually", "షాక్", "shock", "ఊహించని", "కానీ", " but ", "తేలింది", "turned out"]),
    Beat("list", "Several examples / a list",
         ["pro_ab_carousel", "pro_minimal_bullets", "pro_glow_chapter", "pro_match_cut", "pro_montage", "pro_cards", "pro_grid_pick", "pro_archive_collage"], ["montage", "cards"],
         words=["మొదటిది", "రెండోది", "మూడోది", "first,", "second,", "ఉదాహరణ", "for example"]),
    Beat("story", "Narration of real events (default)",
         ["pro_footage_story", "pro_ab_split_pill", "pro_ab_carousel", "pro_cutout_stage", "pro_fullbleed", "pro_broll", "pro_window", "pro_popout", "pro_cards",
          "pro_zoom_through", "cinematic_board", "kaz_photo", "kaz_cutout", "kaz_article"],
         ["fullbleed", "split_pill", "window", "popout", "cards"], strict=False),
]
# ---- beats added in the second sweep (13 Dec 2026). strict=False = topic beats: the best style is suggested
# ---- (and used by hand-built videos), but any photo-based style passes, because make_video can't build them.
NEW_BEATS: list[Beat] = [
    Beat("security", "Passwords, locks, encryption, privacy",
         ["pro_zha_signal_lock", "pro_codeword", "sci_cyberpunk_glitch", "pro_cutout_stage", "pro_terminal"], ["typed"],
         words=["password", "పాస్‌వర్డ్", "పాస్వర్డ్", "encryption", "ఎన్‌క్రిప్ష", "privacy", "ప్రైవసీ", "locked", "లాక్ చే",
                "లాక్ అయ", "hacker", "హ్యాకర్"]),
    Beat("law", "A law, rule, G.O., ban by government, court order",
         ["doc_constitution_dark_article", "pol_policy_gazette", "doc_gazette_popout_clauses", "pro_newspaper", "pro_proof_headline"],
         ["window", "typed"],
         words=["చట్టం", "చట్ట", "law", "act ", "జీఓ", "g.o", "రూల్స్", "నిబంధన", "regulation", "ఆర్డినెన్స్", "తీర్పు", "verdict"]),
    Beat("election", "Election, votes, seats, parliament",
         ["pol_election_swing", "pol_parliament_hemicycle", "pol_state_constituency_map", "pol_approval_tracker", "pro_cutout_stage"],
         ["stat", "fullbleed"],
         words=["ఎన్నిక", "election", "ఓట్లు", "ఓటు", "votes", "parliament", "పార్లమెంట్", "అసెంబ్లీ", "assembly", "సీట్లు",
                "seats", "approval rating", "పోల్స్"]),
    Beat("budget", "Government budget / allocation",
         ["pol_budget_treemap", "pro_vox_receipt", "pro_vox_stack", "pro_cutout_stage"], ["stat"],
         words=["union budget", "బడ్జెట్ కేటాయ", "కేటాయింపు", "allocation", "allocated", "కేటాయించ"]),
    Beat("sanctions_ban", "Ban, sanctions, embargo, blocked trade",
         ["pol_sanctions_embargo", "pro_vox_strike", "pro_map", "pro_cutout_stage"], ["map", "typed"],
         words=["ban ", "banned", "బ్యాన్", "నిషేధ", "sanction", "ఆంక్షలు", "embargo", "tariff", "టారిఫ్", "సుంకం"]),
    Beat("deal_summit", "Deal, treaty, partnership between countries or companies",
         ["pol_diplomatic_summit", "pro_versus", "pro_cutout_stage", "pol_alliance_radar"], ["versus", "cards"],
         words=["deal", "డీల్", "ఒప్పందం", "treaty", "partnership", "పార్ట్‌నర్‌షిప్", "summit", "సమ్మిట్", "alliance", "కూటమి",
                "acquire", "acquisition", "కొనేసి", "కొనుగోలు"]),
    Beat("pros_cons", "Pros and cons, good vs bad, do / don't",
         ["iman_icon_vs_grid", "vox_comparison_matrix", "pro_editorial_serif", "pro_versus"], ["versus", "cards"],
         words=["pros", "cons", "లాభాలు", "నష్టాలు", "advantages", "disadvantages", "మంచి చెడు", "do's", "don'ts"]),
    Beat("market_crash", "Stock market, crash, boom, market cap",
         ["fin_crash_terminal", "pro_vox_line", "me_05_chart_morph", "pro_ticker", "pro_cutout_stage"], ["ticker", "stat"],
         words=["stock", "స్టాక్", "షేర్ మార్కెట్", "share market", "crash", "క్రాష్", "sensex", "సెన్సెక్స్", "nasdaq", "నాస్‌డాక్",
                "market cap", "మార్కెట్ క్యాప్", "కుప్పకూల", "investors", "ఇన్వెస్టర్"]),
    Beat("per_person", "A number per person / out of N people",
         ["pro_vox_isotype", "vox_population_grid", "pro_cutout_stage", "pro_stat_card"], ["stat", "popout"],
         regex=r"(ప్రతి|every|out of|మందిలో|ఒక్కొక్కరి|per person|in every).*(\d|వంద|వేల|లక్ష|కోట్ల|మంది)"),
    Beat("distribution", "Average, spread, most vs few",
         ["pro_ab_matrix", "vox_dark_glow_curve", "pro_vox_isotype", "pro_number_stack"], ["stat"],
         words=["average", "సగటు", "bell curve", "distribution", "median"]),
    Beat("supply_chain", "Imports, exports, where things are made, money flow between players",
         ["iso_money_flow", "pro_map", "pro_node_flow", "me_15_flowing_paths", "pro_cutout_stage"], ["map", "cards"],
         words=["supply chain", "సప్లై చైన్", "ఎగుమతి", "దిగుమతి", "export", "import", "manufactur", "తయారీ", "factory నుంచి"]),
    Beat("space", "Space, orbits, planets, black holes, NASA / ISRO",
         ["pro_ab_protocol", "pro_ab_orbital", "tool_threejs_globe", "sci_starship_orbit", "sci_spacetime_well", "pro_paper_diorama", "pro_cutout_stage", "map_flyover_3d"],
         ["protocol", "popout", "fullbleed"], strict=False,
         words=["space", "స్పేస్", "అంతరిక్ష", "orbit", "ఆర్బిట్", "కక్ష్య", "black hole", "బ్లాక్ హోల్", "galaxy", "గెలాక్సీ",
                "planet", "గ్రహ", "nasa", "నాసా", "isro", "ఇస్రో", "gravity", "గ్రావిటీ", "starship", "astronaut", "వ్యోమగామ"]),
    Beat("dna", "DNA, genes, embryos, gene editing",
         ["sci_dna_crispr", "pro_cutout_stage", "fs_inside_out"], ["popout", "fullbleed"], strict=False,
         words=["dna", "డీఎన్ఏ", "gene", "జీన్", "crispr", "క్రిస్పర్", "జన్యు", "embryo", "పిండ"]),
    Beat("brain", "Brain, neurons, brain chips",
         ["pro_ab_orbital", "pro_cutout_stage", "sci_neural_synapse", "pro_vox"], ["orbital", "popout", "fullbleed"], strict=False,
         words=["brain", "బ్రెయిన్", "మెదడు", "neuron", "న్యూరాన్", "neuralink", "న్యూరాలింక్", "synapse"]),
    Beat("quantum", "Quantum computers, qubits",
         ["pro_ab_orbital", "sci_quantum_bloch", "pro_cutout_stage"], ["orbital", "popout", "fullbleed"], strict=False,
         words=["quantum", "క్వాంటమ్", "క్వాంటం", "qubit", "క్యూబిట్"]),
    Beat("health", "Body, organs, disease, hospital",
         ["vox_lung_autopsy", "manim_lung_soot", "fs_inside_out", "fs_deep_dive_3d", "pro_cutout_stage"], ["popout", "fullbleed"],
         strict=False, words=["lungs", "ఊపిరితిత్త", "heart", "గుండె", "cancer", "క్యాన్సర్", "blood", "రక్త", "hospital",
                              "హాస్పిటల్", "ఆసుపత్రి", "doctor", "డాక్టర్", "disease", "వ్యాధి", "రోగ"]),
    Beat("robot", "Robots, humanoids, exoskeletons, holograms, AR",
         ["pro_cutout_stage", "sci_hologram_hud", "sci_mecha_visor", "pro_popout"], ["popout", "fullbleed"], strict=False,
         words=["robot", "రోబో", "humanoid", "హ్యూమనాయిడ్", "exoskeleton", "hologram", "హోలోగ్రామ్", "jarvis", "ar glasses", "vr"]),
    Beat("investigation", "Investigation, evidence, police, crime",
         ["vox_detective_board", "cinematic_wall", "card_deck_3d", "spotlight_evidence", "pro_redacted", "fs_night_file_3d"],
         ["cards", "window"], strict=False,
         words=["investigation", "దర్యాప్తు", "evidence", "సాక్ష్య", "ఆధారాలు", "police", "పోలీస్", "crime", "క్రైమ్", "నేరం", "clue"]),
    Beat("recording", "Recording, listening in, voice data",
         ["wiretap_audio_wave", "pro_voiceclone", "pro_cutout_stage"], ["phone", "fullbleed"],
         words=["recording", "రికార్డ్ చే", "రికార్డింగ్", "వింటున్న", "listening", "eavesdrop", "మైక్రోఫోన్", "microphone"]),
    Beat("accused", "Accused, arrested, fraud, someone pulling the strings",
         ["text_behind_subject_accused", "pro_cutout_stage", "crimson_puppeteer_noir", "kinetic_text_wall_cutout"], ["popout"],
         words=["accused", "నిందితు", "arrest", "అరెస్ట్", "fraud", "ఫ్రాడ్", "మోసం", "scam", "స్కామ్", "కంట్రోల్ చేస్త", "manipulat"]),
    Beat("surveillance", "CCTV, tracking, face recognition",
         ["cctv_target_hud", "pro_cutout_stage", "ui_kinetic_phone"], ["window", "fullbleed"],
         words=["cctv", "సీసీటీవీ", "surveillance", "నిఘా", "face recognition", "ఫేస్ రికగ్నిషన్", "tracking", "ట్రాక్ చేస్త",
                "spy", "గూఢచార"]),
    Beat("roadmap", "Phases, roadmap, numbered steps of a plan",
         ["ui_dark_phase_roadmap", "vox_cream_state_figures", "pro_node_flow", "me_07_spring_stack"], ["cards"],
         words=["phase", "ఫేజ్", "దశలో", "roadmap", "రోడ్‌మ్యాప్", "step 1", "first step", "మొదటి అడుగు", "next step"]),
    Beat("hierarchy", "Who owns or controls whom",
         ["vox_org_tree", "vox_concentric_hierarchy", "pro_node_flow"], ["cards"],
         words=["parent company", "subsidiary", "owns", "సొంతం", "ఆధీనంలో", "hierarchy", "who controls", "under its control"]),
    Beat("engineering", "What's inside, how it's built",
         ["tech_blueprint_cutaway", "fs_inside_out", "me_13_perspective_shift", "pro_cutout_stage"], ["popout", "fullbleed"],
         words=["inside it", "లోపల ఏముంది", "cutaway", "blueprint", "బ్లూప్రింట్", "ఇంజిన్", "engine", "how it's built",
                "ఎలా తయారు", "components", "పార్ట్స్"]),
    Beat("launch", "A product launch / new feature / release",
         ["pro_studio_white", "me_12_image_reveal", "me_03_card_workspace", "pastel_bento_showcase", "pro_cutout_stage"],
         ["popout", "window"], strict=False,
         words=["launch", "లాంచ్", "release", "రిలీజ్", "unveil", "new feature", "కొత్త ఫీచర్", "ఫీచర్", "కొత్త ఫోన్", "new phone"]),
    Beat("tools", "A set of tools / integrations",
         ["me_08_magnetic_dock", "pro_app_flow", "pro_cards"], ["cards"], strict=False,
         words=["tools", "టూల్స్", "integration", "ఇంటిగ్రేషన్", "plugins", "ప్లగిన్"]),
    Beat("look_at_this", "Look at this detail in the picture",
         ["pro_callout", "pro_marker_spotlight", "vx_label_callout", "me_14_glass_focus", "pro_cutout_stage"], ["window", "fullbleed"],
         words=["look at", "ఇక్కడ చూడండి", "ఇది చూడండి", "చూడండి ఇక్కడ", "గమనించండి", "notice", "zoom in"]),
    Beat("cinema", "Movies, box office, heroes",
         ["cinema_boxoffice_marquee", "pro_cutout_stage", "editorial_magazine_cover", "pro_footage_story"], ["popout", "fullbleed"],
         strict=False, words=["movie", "సినిమా", "box office", "బాక్సాఫీస్", "collection", "కలెక్షన్", "tollywood", "టాలీవుడ్",
                              "హాలీవుడ్", "hollywood", "director", "డైరెక్టర్", "హీరో"]),
    Beat("music", "Songs, music, singers",
         ["music_vinyl_player", "pro_cutout_stage"], ["popout", "fullbleed"], strict=False,
         words=["song", "పాట", "music", "మ్యూజిక్", "సంగీత", "singer", "సింగర్", "spotify", "album"]),
    Beat("sports", "Cricket, matches, athletes",
         ["sports_versus_clash", "pro_cutout_stage", "pro_versus"], ["versus", "popout", "fullbleed"], strict=False,
         words=["cricket", "క్రికెట్", "match", "మ్యాచ్", "ipl", "football", "ఫుట్‌బాల్", "olympic", "ఒలింపిక్", "athlete"]),
    Beat("travel", "Flights, airports, visas, trips",
         ["travel_boarding_postcard", "pro_map", "map_flyover_3d", "pro_cutout_stage"], ["map", "fullbleed"], strict=False,
         words=["flight", "ఫ్లైట్", "విమాన", "airport", "ఎయిర్‌పోర్ట్", "visa", "వీసా", "travel", "ట్రావెల్", "trip", "ట్రిప్"]),
    Beat("comedy", "A funny moment, a meme",
         ["comedy_reaction_burst", "fs_tall_tale_3d", "pro_cutout_stage"], ["popout", "fullbleed"], strict=False,
         words=["funny", "ఫన్నీ", "నవ్వు", "comedy", "కామెడీ", "meme", "మీమ్", "lol"]),
    Beat("war", "War, attacks, missiles, armies",
         ["vox_geo_battle_map", "pro_cutout_stage", "pro_footage_story", "comic_action_panels", "pro_map"], ["map", "popout", "fullbleed"],
         strict=False, words=["war", "యుద్ధ", "attack", "దాడి", "missile", "మిస్సైల్", "క్షిపణి", "army", "సైన్య", "ఆర్మీ", "drone strike"]),
    Beat("history", "Old days, decades ago, history",
         ["vhs_crt_broadcast", "vox_timeline_scroll", "kaz_photo", "pro_archive_collage", "riso_halftone_collage", "fs_paper_atlas"],
         ["cards", "fullbleed"], strict=False,
         words=["ఆ రోజుల్లో", "ఆ కాలంలో", "ఎనభైల", "తొంభైల", "nineties", "eighties", "vintage", "పాత కాలం", "history", "చరిత్ర"]),
    Beat("chapter", "Chapter / part break (long videos)",
         ["pro_chapter", "kaz_title", "me_10_elastic_type", "title_sequence_3d", "pro_editorial_serif"], ["fullbleed"], strict=False,
         words=["chapter", "అధ్యాయం", "part 2", "part 3", "పార్ట్ 2", "పార్ట్ 3"]),
    Beat("takeaway", "The one-line summary / remember this",
         ["manim_key_takeaway", "pro_cutout_stage", "vx_kinetic_statement", "kaz_card", "pro_keynote_glow"], ["fullbleed", "popout"],
         strict=False, words=["simple గా చెప్పాలంటే", "సింపుల్‌గా చెప్పాలంటే", "ఒక్క మాటలో", "in short", "bottom line",
                              "గుర్తుంచుకోండి", "remember this", "అసలు పాయింట్"]),
    Beat("pattern_break", "They all look the same, except one",
         ["vx_grid", "pro_grid_pick", "pro_vox_isotype"], ["cards", "montage"],
         words=["అన్నీ ఒకేలా", "all look the same", "ఒకే లాగా", "except one", "ఒక్కటి మాత్రం", "one of them"]),
    Beat("what_to_do", "Steps to survive / what would you do",
         ["fs_stick_story", "vox_cream_state_figures", "pro_list", "pro_cutout_stage"], ["cards", "fullbleed"], strict=False,
         words=["what would you do", "ఏం చేయాలి", "ఏం చేయాలంటే", "survive", "బతకాలంటే", "బయటపడాలంటే", "జాగ్రత్తలు", "precautions"]),
    Beat("science", "Explaining a science / maths idea",
         ["chalkboard_sketch", "fs_deep_dive_3d", "flat_vector_orbital", "pro_cutout_stage"], ["popout", "fullbleed"], strict=False,
         words=["formula", "ఫార్ములా", "equation", "physics", "ఫిజిక్స్", "భౌతిక", "maths", "గణిత", "science", "సైన్స్", "theory", "థియరీ"]),
    Beat("what_if", "What if / alternate future",
         ["fs_deep_dive_3d", "sci_multiverse_nexus", "pro_cutout_stage", "pro_mystery"], ["fullbleed", "popout"], strict=False,
         words=["what if", "ఒకవేళ", "what happens if", "ఏం జరుగుతుంది", "ఏమవుతుంది"]),
]
BEAT_ORDER = ["cta", "repeated_word", "security", "ai_chat", "code", "quote", "news", "law", "election", "budget",
              "sanctions_ban", "deal_summit", "speed_test", "then_now", "pros_cons", "compare", "market_crash", "rank",
              "growth", "per_person", "distribution", "money", "timeline", "number", "place", "supply_chain", "person",
              "infra", "space", "dna", "brain", "quantum", "health", "robot", "gaming", "secret", "investigation", "myth",
              "scam_call", "recording", "scam_payment", "accused", "surveillance", "ai_pipeline", "roadmap", "hierarchy",
              "engineering", "network", "app_flow", "launch", "tools", "look_at_this", "pattern_break", "what_to_do",
              "science", "what_if", "question", "reveal", "takeaway", "list",
              "cinema", "music", "sports", "travel", "comedy", "war", "history", "chapter", "story"]

EXTRA_FALLBACKS = {'cta': ['me_16_particle_logo'], 'launch': ['me_01_button_player'], 'engineering': ['cinematic_blueprint'], 'space': ['flat_vector_orbital', 'cinematic_night'], 'history': ['vox_parchment_explainer'], 'election': ['pol_ideology_compass'], 'repeated_word': ['kinetic_text_wall_cutout', 'vox_fast_flash'], 'ai_chat': ['me_02_search_results'], 'code': ['sci_cyberpunk_glitch', 'sci_amber_mainframe'], 'quote': ['quote_card', 'doc_dark_news_quote_inset', 'vx_paper_cards'], 'news': ['editorial_headline', 'me_11_text_layout', 'doc_dark_news_quote_inset', 'vox_red_circle_news', 'doc_web_footage_card', 'pol_breaking_newsroom', 'doc_torn_paper_scroll_reveal'], 'speed_test': ['chart_before_after'], 'then_now': ['vx_before_after', 'split_wipe_slider', 'vhs_crt_broadcast'], 'compare': ['vox_split_lock_vs_bars', 'split_compare', 'iman_icon_vs_grid', 'vox_comparison_matrix', 'vox_clay_platform_ratio', 'me_04_tabs_panels'], 'growth': ['me_06_dashboard_zoom', 'me_05_chart_morph', 'vox_data_chart', 'manim_bar_chart', 'chart_counter'], 'money': ['iso_money_flow', 'doc_redhead_money_collage', 'cinematic_ledger'], 'number': ['pro_stat', 'kinetic_text_wall_cutout', 'vx_counter', 'chart_counter', 'metric_counter'], 'place': ['map_flyover_3d', 'tool_threejs_globe', 'doc_territory_glow_map', 'vox_geo_battle_map', 'pol_state_constituency_map', 'fs_paper_atlas'], 'timeline': ['vox_timeline_scroll', 'manim_timeline', 'vhs_crt_broadcast'], 'person': ['pro_cutout', 'editorial_magazine_cover', 'vox_grid_portrait', 'vox_color_band', 'vox_sticker_collage', 'iman_3d_stage'], 'infra': ['tech_blueprint_cutaway', 'tool_threejs_globe'], 'gaming': ['arcade_gaming_hud'], 'secret': ['doc_classified_dossier', 'cinematic_wall'], 'myth': ['vx_kinetic_statement'], 'scam_call': ['wiretap_audio_wave', 'ui_kinetic_phone'], 'ai_pipeline': ['manim_network_flow', 'me_15_flowing_paths', 'me_13_perspective_shift', 'blue_hub_verified_nodes', 'iman_glass_network'], 'network': ['blue_hub_verified_nodes', 'manim_network_flow', 'sci_neural_synapse'], 'app_flow': ['me_03_card_workspace', 'me_02_search_results', 'pastel_bento_showcase', 'ui_kinetic_phone'], 'question': ['pro_callout', 'vx_label_callout', 'kaz_question'], 'reveal': ['pro_kinetic', 'me_09_masked_type', 'pro_glitch', 'pro_vox', 'macro_portal_match_cut', 'me_12_image_reveal', 'swiss_kinetic_stamp', 'kinetic_text_wall_cutout'], 'list': ['pro_list', 'vx_paper_cards', 'me_07_spring_stack', 'card_deck_3d', 'iman_orbit_pills'], 'story': ['pro_vox', 'ffmpeg_photo_pan', 'ffmpeg_raw_clip', 'cinematic_wall', 'cinematic_studio', 'vox_collage', 'riso_halftone_collage', 'parallax_showcase', 'doc_torn_paper_scroll_reveal']}
_by_id = {b.id: b for b in BEATS + NEW_BEATS}
assert set(BEAT_ORDER) == set(_by_id), set(_by_id) ^ set(BEAT_ORDER)
BEATS = [_by_id[i] for i in BEAT_ORDER]  # the order is the priority: first matching beat wins
for _b in BEATS:
    _b.styles += [x for x in EXTRA_FALLBACKS.get(_b.id, []) if x not in _b.styles]
# Every style has a fixed number: S001 ... in CATALOGUE order (append only, never reorder or remove)
NUM: dict[str, str] = {sid: f"S{k + 1:03d}" for k, sid in enumerate(CATALOGUE)}
BY_NUM: dict[str, str] = {v: k for k, v in NUM.items()}


def label(style_id: str) -> str:
    """'S027 pro_map'"""
    return f"{NUM.get(style_id, 'S???')} {style_id}"


MV_STYLE = {s.mv: s.id for s in CATALOGUE.values() if s.mv}
CATALOGUE_MV_KEYS = set(MV_STYLE)
for _b in BEATS:  # what make_video builds for a beat is always an accepted fallback of that beat
    _b.styles += [MV_STYLE[k] for k in _b.mv if MV_STYLE[k] not in _b.styles]
BEAT_BY_ID = {b.id: b for b in BEATS}

MAP_STYLES = {"pro_map", "pro_atlas_zoom", "pro_vox_flagmap", "cinematic_map"}
HOOK_NUMBER = ["pro_cutout_stage", "pro_stat_slam", "pro_stat_card", "pro_number_stack", "pro_cold_open", "pro_hook"]
HOOK_FALLBACKS = ["pro_hook", "pro_vox", "me_12_image_reveal", "hook_title", "kinetic_text_wall_cutout", "cinematic_studio",
                  "cinematic_wall", "kaz_photo"]
HOOK_ANY = [s.id for s in CATALOGUE.values() if s.hook]

# make_video data each style needs from the plan (or the line) before it can be picked automatically
MV_NEEDS = {"versus": "2 media", "slider": "2 media", "montage": "3 media", "stat": "stat.value", "odometer": "stat.value",
            "ticker": "ticker.to", "map": "map", "rank": "rank", "payment": "amount", "mystery": "a later sameAs payoff"}


def _has(w: str, low: str) -> bool:
    if w.strip().isascii() and w.strip().isalnum():  # English word: whole word only ("uk" is not in "duke")
        return re.search(r"(?<![a-z0-9])" + re.escape(w.strip()) + r"(?![a-z0-9])", low) is not None
    if w.startswith("~"):  # Telugu suffix that sticks to the word before it ("శాటిలైట్లకంటే")
        return w[1:] in low
    # Telugu word: must start a word ("టాప్" is not in "ల్యాప్‌టాప్"); endings like "అమెరికాలో" still match
    return re.search(r"(?<![\u0C00-\u0C7F\u200c\u200d])" + re.escape(w), low) is not None


def _hit(beat: Beat, low: str) -> list[str]:
    hits = [w.strip() for w in beat.words if _has(w, low)]
    m = re.search(beat.regex, low, re.I) if beat.regex else None
    if m:
        hits.append(f"'{m.group(0).strip()}'")
    return hits


def _repeated(low: str) -> str:
    toks = [t for t in re.findall(r"[\wఀ-౿]+", low) if len(t) >= 2]
    for t in set(toks):
        if toks.count(t) >= 3 and t not in ("ఒక", "ఈ", "ఆ", "the", "and", "a", "is", "కూడా", "అని"):
            return t
    return ""


@dataclass
class Classified:
    beat: str
    signals: list[str]
    also: list[str]
    hook: bool
    styles: list[str]
    mv: list[str]


def classify(line: str, index: int = 1, n: int = 3, seen_places: set[str] | None = None) -> Classified:
    """Beat of one spoken line. index/n = its position (0 = hook, n-1 = ending).
    seen_places = places already shown on a map earlier in the video: naming them again is not a new place beat."""
    low = " " + re.sub(r"\s+", " ", line.lower()) + " "
    matches: list[tuple[str, list[str]]] = []
    for b in BEATS:
        if b.id == "story":
            continue
        if b.id == "cta" and index < max(1, n - 2):
            continue  # endings only
        if b.id == "cta" and index == n - 1 and "?" in low:
            matches.append(("cta", ["last line asks"]))
            continue
        if b.id == "repeated_word":
            rep = _repeated(low)
            hits = _hit(b, low) + ([f"x3 '{rep}'"] if rep else [])
        else:
            hits = _hit(b, low)
        if b.id == "place" and hits:  # "ninety miles an hour" is a speed, not a place
            speed = re.sub(r"\b(?:miles|km)\s*(?:an|per|/)\s*h(?:our)?\b", " ", low)
            hits = hits if speed == low else _hit(b, speed)
        if b.id == "place" and hits and seen_places is not None:
            new = [p[0] for p in places_in(line) if p[0] not in seen_places]
            hits = new + [h for h in hits if h in DISTANCE]
        if b.id == "number" and len(re.findall(r"\d+(?:[.,]\d+)?|" + NUM_RE[5:], low)) >= 2:
            hits.append("2+ numbers")
        if hits:
            matches.append((b.id, hits))
    # a money / speed / growth line is also a number line; keep the specific one first (BEATS order)
    beat, signals = matches[0] if matches else ("story", [])
    also = [m[0] for m in matches[1:]]
    b = BEAT_BY_ID[beat]
    styles, mv = list(b.styles), list(b.mv)
    if beat == "number" and "2+ numbers" in signals:
        styles = ["pro_number_stack", "pro_vox_isotype"] + [s for s in styles if s not in ("pro_number_stack", "pro_vox_isotype")]
    hook = index == 0
    if hook:
        first = HOOK_NUMBER if (beat in ("number", "money", "rank", "growth") or "number" in also) else []
        own_hook = b.strict and CATALOGUE[b.styles[0]].hook  # e.g. a supercut or AI-chat opening keeps its style
        lead = first or ([] if own_hook else ["pro_cutout_stage", "pro_cold_open", "pro_footage_story"])
        styles = [s for s in dict.fromkeys(lead + styles + HOOK_FALLBACKS)
                  if CATALOGUE.get(s) and CATALOGUE[s].hook]
        mv = [m for m in dict.fromkeys((["stat"] if first else []) + mv + ["popout", "fullbleed"])
              if m in ("stat", "popout", "fullbleed", "montage", "window")]
    return Classified(beat, signals, also, hook, styles, mv)


# ---------------------------------------------------------------------------------------------
# 3. make_video.py: enforce the best buildable style per scene
# ---------------------------------------------------------------------------------------------


def _norm(s: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^\wఀ-౿ ]+", " ", s.lower())).strip()


def scene_lines(script: str, scenes: list[dict[str, Any]]) -> list[str]:
    """The spoken text of each plan scene: from its anchorText to the next scene's."""
    flat = re.sub(r"\s+", " ", script)
    nf = _norm(flat)
    starts = []
    pos = 0
    for sc in scenes:
        a = _norm(str(sc.get("anchorText", "")))
        k = nf.find(a, pos) if a else -1
        starts.append(k if k >= 0 else None)
        if k >= 0:
            pos = k + 1
    out = []
    for i, k in enumerate(starts):
        if k is None:
            out.append(str(scenes[i].get("anchorText", "")))
            continue
        nxt = next((s for s in starts[i + 1:] if s is not None), len(nf))
        out.append(nf[k:nxt])
    return out


def _number_in(line: str) -> float | None:
    m = re.search(r"(\d+(?:[.,]\d+)?)", line)
    if not m:
        return None
    try:
        return float(m.group(1).replace(",", ""))
    except ValueError:
        return None


def _feasible(mv: str, sc: dict[str, Any], line: str, later_same: set[int], idx: int) -> bool:
    media = [m for m in (sc.get("media") or []) if isinstance(m, dict)]
    if mv in ("versus", "slider"):
        return len(media) >= 2
    if mv == "montage":
        return len(media) >= 3
    if mv in ("stat", "odometer"):
        st = sc.get("stat") or {}
        return isinstance(st, dict) and st.get("value") not in (None, "") or _number_in(line) is not None
    if mv == "ticker":
        tk = sc.get("ticker") or {}
        return isinstance(tk, dict) and bool(tk.get("to"))
    if mv == "map":
        return isinstance(sc.get("map"), dict) and bool(sc["map"])
    if mv == "rank":
        return bool(sc.get("rank"))
    if mv == "payment":
        return bool(sc.get("amount"))
    if mv == "mystery":
        return (idx + 1) in later_same
    if mv in ("popout", "fullbleed", "window", "cards", "typed", "article", "character", "hero", "split_pill"):
        return bool(media) or bool(sc.get("sameAs"))
    return True  # phone, share, protocol, orbital


def pick_make_video_styles(script: str, plan: dict[str, Any], pinned: set[int] | None = None) -> list[dict[str, Any]]:
    """Sets every plan scene's "style" to the best one for its beat that make_video can build.

    Order of preference: the best style of each beat the line matches (most specific beat first), then
    their fallbacks. A line with no beat (plain story) keeps the planner's style. Place lines get their
    map data filled in from the gazetteer when the planner left it out.
    pinned = 0-based scene indexes whose style Ramakanth set by hand (media list edit.style); kept.
    Returns one report row per scene (written to videos/<name>/style_map.json).
    """
    scenes = [s for s in (plan.get("scenes") or []) if isinstance(s, dict)]
    lines = scene_lines(script, scenes)
    later_same = {int(s["sameAs"]) for s in scenes if str(s.get("sameAs", "")).isdigit()}
    report: list[dict[str, Any]] = []
    run: list[str] = []
    seen: set[str] = set()
    n = len(scenes)
    for i, (sc, line) in enumerate(zip(scenes, lines)):
        c = classify(line, i, n, seen)
        planned = str(sc.get("style", "fullbleed")).lower()
        row: dict[str, Any] = {"scene": i + 1, "line": line[:90], "beat": c.beat, "also": c.also, "signals": c.signals[:4],
                               "best": c.styles[0] if c.styles else "", "planned": planned}
        beats = [c.beat] + c.also
        if "place" in beats and not (isinstance(sc.get("map"), dict) and sc["map"]) and places_in(line):
            sc["_autoMap"] = map_props(line)  # used only if the map wins
        if pinned and i in pinned:
            row.update(chosen=planned, why="pinned by hand (media list)")
            chosen = planned
        else:
            def ok(m: str) -> bool:
                if m == "map" and sc.get("_autoMap"):
                    return True
                return _feasible(m, sc, line, later_same, i)
            ranked: list[str] = []
            for bid in beats:  # every matched beat's best first ...
                mv = c.mv if bid == c.beat else BEAT_BY_ID[bid].mv
                if mv:
                    ranked.append(mv[0])
            for bid in beats:  # ... then their fallbacks
                ranked += c.mv if bid == c.beat else BEAT_BY_ID[bid].mv
            options = [m for m in dict.fromkeys(ranked) if ok(m)]
            missing = [f"{m} needs {MV_NEEDS[m]}" for m in dict.fromkeys(ranked) if not ok(m) and m in MV_NEEDS]
            if run.count("popout") >= 2 and [m for m in options if m != "popout"]:  # pop-outs: 2 strongest moments,
                options = [m for m in options if m != "popout"]                      # unless nothing else fits the beat
            # Smart sibling rotation so repeated beats (numbers, people, news) stay visually fresh instead of repeating one preset
            for sibs in ({"stat", "odometer"}, {"character", "hero"}, {"article", "split_pill", "window"}, {"protocol", "orbital"}):
                if len(options) >= 2 and options[0] in sibs and options[0] in run:
                    alt = [m for m in options if m not in run] or [m for m in options if m != run[-1]]
                    if alt:
                        options = alt + [m for m in options if m not in alt]
            if len(run) >= 3 and len(set(run[-3:])) == 1:  # never the same style 4 times in a row
                options = [m for m in options if m != run[-1]] or options
            topic = not BEAT_BY_ID[c.beat].strict  # story and topic beats: make_video can't build their best style
            if (topic and not c.hook and planned in CATALOGUE_MV_KEYS) or (planned == "mystery" and (i + 1) in later_same):
                chosen, why = planned, ("no beat" if c.beat == "story" else f"{c.beat} is a topic beat") + ": planner's choice kept"
                if planned == "mystery":
                    why = "open loop with a payoff later"
            elif options:
                chosen, why = options[0], "best for the beat" if options[0] == ranked[0] else "best buildable"
            else:
                chosen, why = "fullbleed", "nothing better buildable"
            if chosen == "map" and sc.get("_autoMap"):
                sc["map"] = sc["_autoMap"]
                why += " (map data from the gazetteer)"
            if chosen in ("stat", "odometer") and not (isinstance(sc.get("stat"), dict) and sc["stat"].get("value") not in (None, "")):
                sc["stat"] = {"value": _number_in(line), "prefix": "", "suffix": "", "label": str(sc.get("label", ""))}
            row.update(chosen=chosen, why=why, missing=missing)
            sc["style"] = chosen
        sc.pop("_autoMap", None)
        if chosen == "map":
            seen.update(p[0] for p in places_in(line))
            for o in (sc.get("map") or {}).get("outlines", []) if isinstance(sc.get("map"), dict) else []:
                if isinstance(o, dict) and o.get("name"):
                    seen.add(str(o["name"]))
        sc["_beat"] = c.beat
        run.append(chosen)
        report.append(row)
    return report


# ---------------------------------------------------------------------------------------------
# 4. Final gate: check any build's shot list
# ---------------------------------------------------------------------------------------------


def shot_findings(shots: list[dict[str, Any]], long_form: bool = False) -> list[Finding]:
    """shots = [{"id", "line", "style", "durationSec"?}] in order. See docs/STYLE_MAP.md."""
    F: list[Finding] = []
    if not shots:
        return [err("style_map", "shots missing: list every shot as {id, line, style} in delivery.json "
                                 "(see docs/STYLE_MAP.md) so the best style per line can be checked")]
    n = len(shots)
    no_photo_run = 0
    no_photo = 0
    seen: set[str] = set()
    for i, sh in enumerate(shots):
        sid, style, line = str(sh.get("id", i + 1)), str(sh.get("style", "")), str(sh.get("line", ""))
        style = BY_NUM.get(style.split()[0].upper(), style) if style[:1] in "Ss" and style[1:4].isdigit() else style  # "S027" works too
        st = CATALOGUE.get(style)
        c = classify(line, i, n, seen)
        if style in MAP_STYLES:
            seen.update(p[0] for p in places_in(line))
        if sh.get("pinned") or sh.get("continues"):  # hand-picked, or the 2nd picture of a long shot: reported, not blocked
            if sh.get("continues") and st is not None:
                if not st.photo:
                    no_photo += 1
                continue  # chosen by hand in a media list (make_video); reported, not blocked
            if st is None or style not in c.styles + [x for bid in c.also for x in BEAT_BY_ID[bid].styles]:
                F.append(warn("style_map", f"{sid}: pinned style {style} ({sh['pinned']}); best for this {c.beat} line: {c.styles[0]}"))
            if st is not None and not st.photo:
                no_photo += 1
            continue
        if st is None:
            F.append(err("style_map", f"{sid}: style '{style}' is not in the style map (scripts/style_map.py CATALOGUE). "
                                      f"Best for this {c.beat} line: {label(c.styles[0])}"))
            continue
        if i == 0 and not long_form and not st.hook:
            F.append(err("style_map", f"{sid}: '{style}' cannot open a Short (frame 1 must be a bright, complete hook). "
                                      f"Use {', '.join(c.styles[:3])}"))
        b = BEAT_BY_ID[c.beat]
        allowed = list(c.styles) + [x for bid in c.also for x in BEAT_BY_ID[bid].styles]  # a line can do two things
        if style not in allowed:
            why = f" ({', '.join(c.signals[:3])})" if c.signals else ""
            msg = (f"{sid}: '{line[:50]}' is a {c.beat} line{why}; best style {label(c.styles[0])}, "
                   f"fallbacks {', '.join(label(x) for x in c.styles[1:4])}; got {label(style)}")
            if b.strict or i == 0:
                F.append(err("style_map", msg))
            elif st.photo:  # plain story line: any photo / cut-out style is fine
                F.append(info("style_map", f"{sid}: story line uses {style} (best {c.styles[0]})"))
            else:
                F.append(warn("style_map", msg))
        elif style != c.styles[0]:
            F.append(info("style_map", f"{sid}: {c.beat} line uses fallback {style} (best {c.styles[0]})"))
        if not st.photo:
            no_photo += 1
            no_photo_run += 1
            if no_photo_run >= 2:
                F.append(err("style_map", f"{sid}: two illustrated / text styles in a row; every other shot needs real "
                                          f"photos or cut-outs (channel rule)"))
            dur = sh.get("durationSec")
            if st.max_sec and isinstance(dur, (int, float)) and dur > st.max_sec:
                F.append(err("style_map", f"{sid}: {style} is text-only punctuation, max {st.max_sec} s (got {dur} s)"))
        else:
            no_photo_run = 0
    if not long_form and n >= 5 and no_photo / n > 0.2:
        F.append(err("style_map", f"{no_photo}/{n} shots use illustrated / text styles; at most 20 % may "
                                  f"(>= 80 % real photos, footage or cut-outs)"))
    return F


# ---------------------------------------------------------------------------------------------
# 5. Docs + CLI
# ---------------------------------------------------------------------------------------------


def markdown_tables() -> str:
    rows = ["| Beat | How it is spotted | Best style | Fallbacks (in order) | make_video picks | Strict |",
            "|---|---|---|---|---|---|"]
    for b in BEATS:
        spot = ", ".join(w.strip() for w in b.words[:6]) + (" + regex" if b.regex else "")
        rows.append(f"| `{b.id}` | {b.label}. {spot or 'anything else'} | **{NUM[b.styles[0]]}** `{b.styles[0]}` | "
                    f"{', '.join(f'{NUM[s]} `{s}`' for s in b.styles[1:])} | {', '.join(b.mv)} | {'yes' if b.strict else 'warn'} |")
    used: dict[str, list[str]] = {}
    for b in BEATS:
        for k, sid in enumerate(b.styles):
            used.setdefault(sid, []).append(b.id if k else f"**{b.id}**")
    cat = ["| No. | Style | Look | Code / skill | Real photos | Can open | Used for (bold = best) |", "|---|---|---|---|---|---|---|"]
    for s in CATALOGUE.values():
        kind = "no (<=20 %)" if not s.photo else "yes"
        cat.append(f"| {NUM[s.id]} | `{s.id}`{' (imported, fallback only)' if s.legacy else ''} | {s.looks} | {s.where} | {kind} | "
                   f"{'yes' if s.hook else ''} | {', '.join(used.get(s.id, [])) or 'hook only'} |")
    return "\n".join(rows) + "\n\n" + "\n".join(cat) + "\n"


def write_doc(path: Path) -> None:
    """Refreshes the two tables in docs/STYLE_MAP.md from the code (CI checks they match)."""
    beat, cat = markdown_tables().split("\n\n", 1)
    doc = path.read_text(encoding="utf-8")
    doc = re.sub(r"(<!-- beat-table[^>]*-->\n).*?(<!-- /beat-table -->)", lambda m: m.group(1) + beat + "\n" + m.group(2), doc, flags=re.S)
    doc = re.sub(r"(<!-- style-table -->\n).*?(<!-- /style-table -->)", lambda m: m.group(1) + cat + m.group(2), doc, flags=re.S)
    path.write_text(doc, encoding="utf-8")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--script", help="text file: prints beat + best style per line (one line per sentence)")
    ap.add_argument("--shots", help="shots.json ([{id, line, style}]) to check like the final gate does")
    ap.add_argument("--catalogue", action="store_true", help="print the markdown tables")
    ap.add_argument("--long", action="store_true")
    ap.add_argument("--write-doc", action="store_true", help="refresh the tables in docs/STYLE_MAP.md")
    a = ap.parse_args()
    if a.write_doc:
        write_doc(Path(__file__).resolve().parent.parent / "docs" / "STYLE_MAP.md")
        return 0
    if a.catalogue:
        print(markdown_tables())
        return 0
    if a.script:
        text = Path(a.script).read_text(encoding="utf-8-sig")
        lines = [s.strip() for s in re.split(r"(?<=[.!?।])\s+|\n+", text) if s.strip()]
        for i, ln in enumerate(lines):
            c = classify(ln, i, len(lines))
            print(f"{i + 1:>2}. [{c.beat:<13}] best {label(c.styles[0]):<26} then {', '.join(label(x) for x in c.styles[1:3]):<52} | {ln[:60]}")
        return 0
    if a.shots:
        shots = json.loads(Path(a.shots).read_text(encoding="utf-8"))
        F = shot_findings(shots.get("shots", shots) if isinstance(shots, dict) else shots, long_form=a.long)
        for f in F:
            print(f)
        return 1 if any(f.level == "ERROR" for f in F) else 0
    ap.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
