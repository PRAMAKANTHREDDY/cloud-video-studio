# Documentary, news and paper

Torn paper, dossiers, gazettes, newspapers, footage cards.

Pick by number (`"style": "S027"` in a shot list) or by type name. Stills are real renders of the style with sample content.

### S002 `pro_footage_story`

![pro_footage_story](img/S002_pro_footage_story.jpg)

- **What it is:** Real footage full-frame, warm filmic grade, serif + sans captions, light-leak on beats
- **Use when:** story
- **Code:** pro/FootageStory.tsx (Jeep look, docs/EDITING_GUIDE_jeep_ai.md)

### S004 `pro_fullbleed`

![pro_fullbleed](img/S004_pro_fullbleed.jpg)

- **What it is:** One picture / clip filling the screen + kinetic sticker
- **Use when:** cta, election, timeline
- **Code:** pro/BrainHooks.tsx

### S007 `pro_broll`

![pro_broll](img/S007_pro_broll.jpg)

- **What it is:** Moving photo / clip with label
- **Use when:** story
- **Code:** pro/index.tsx

### S012 `pro_archive_collage`

![pro_archive_collage](img/S012_pro_archive_collage.jpg)

- **What it is:** 2-3 archive photos as a collage
- **Use when:** timeline, list, history
- **Code:** pro/CreatorStyles.tsx

### S032 `pro_news`

![pro_news](img/S032_pro_news.jpg)

- **What it is:** Article screenshot zoomed to the focus region with a marker
- **Use when:** news
- **Code:** pro/index.tsx

### S040 `pro_post_stack`

![pro_post_stack](img/S040_pro_post_stack.jpg)

- **What it is:** Stack of social posts / tweets about the topic
- **Use when:** repeated_word, news
- **Code:** pro/PostStack.tsx

### S068 `cinematic_board`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** One camera glides over a board of photos, cards, maps, big numbers; hits on the word
- **Use when:** story
- **Code:** .claude/skills/cinematic-film

### S070 `kaz_photo`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** B&W still with one accent colour, push-in / frame pull
- **Use when:** history, story
- **Code:** .claude/skills/kaz-documentary-2

### S071 `kaz_cutout`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Real person cut-out with shadow + white outline
- **Use when:** quote, person, story
- **Code:** .claude/skills/kaz-documentary-2

### S072 `kaz_article`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Torn-paper article: serif paragraph inks in, highlighter, photo strip
- **Use when:** news, story
- **Code:** .claude/skills/kaz-documentary-2

### S073 `kaz_year_stamp`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Big year with red underline
- **Use when:** timeline
- **Code:** .claude/skills/kaz-documentary-2

### S074 `kaz_title`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Title card over faded photo
- **Use when:** chapter
- **Code:** .claude/skills/kaz-documentary-2

### S079 `pro_vox`

![pro_vox](img/S079_pro_vox.jpg)

- **What it is:** Vox layer stack over real footage: torn-paper strips, masked type, marker circle, threads, counter, stamp
- **Use when:** brain, reveal, story
- **Code:** pro/VoxSkill.tsx

### S088 `ffmpeg_photo_pan`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Ken Burns pan over a photo (+ source credit)
- **Use when:** story
- **Code:** engines/ffmpeg photo_pan

### S089 `ffmpeg_raw_clip`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Real clip trimmed, blur-pad for wide news footage
- **Use when:** story
- **Code:** engines/ffmpeg raw_clip

### S109 `vx_paper_cards`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Torn-edge cards (logos, products, quotes) drop in
- **Use when:** quote, list
- **Code:** .claude/skills/vox-explainer

### S110 `vx_before_after`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Same card, date chip flips (change over time)
- **Use when:** then_now
- **Code:** .claude/skills/vox-explainer

### S111 `vx_label_callout`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Marker circle draws, then a label
- **Use when:** look_at_this, question
- **Code:** .claude/skills/vox-explainer

### S112 `vx_counter`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Counter that grows, built in code
- **Use when:** number
- **Code:** .claude/skills/vox-explainer

### S113 `vx_grid`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Many identical tiles, then one breaks the pattern
- **Use when:** pattern_break
- **Code:** .claude/skills/vox-explainer

### S116 `cinematic_wall`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Evidence wall: prints, torn clippings, stamps, red string
- **Use when:** secret, investigation, story
- **Code:** .claude/skills/cinematic-film look=wall

### S117 `cinematic_studio`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Clean studio board: product / founder cards, big numbers
- **Use when:** story
- **Code:** .claude/skills/cinematic-film look=studio

### S118 `cinematic_blueprint`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Blueprint board: diagrams, pen marks, counters
- **Use when:** engineering
- **Code:** .claude/skills/cinematic-film look=blueprint

### S119 `cinematic_night`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Night board: screenshots, big type, routes (not for the hook: dark)
- **Use when:** space
- **Code:** .claude/skills/cinematic-film look=night

### S120 `cinematic_ledger`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Ledger or document slams down, one entry marked, verdict stamp
- **Use when:** money
- **Code:** .claude/skills/cinematic-film Ledger / PaperDoc / Stamp

### S121 `kaz_card`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Paper / grid / dark pivot card
- **Use when:** takeaway
- **Code:** .claude/skills/kaz-documentary-2

### S122 `kaz_question`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Centred question card on graph paper
- **Use when:** question
- **Code:** .claude/skills/kaz-documentary-2 center=true

### S123 `fs_deep_dive_3d`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** 3D 'what happens if' body / science explainer
- **Use when:** what_if
- **Code:** skill faceless-shorts: Deep Dive 3D

### S124 `fs_night_file_3d`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** 3D unsolved mystery / true crime look
- **Use when:** investigation
- **Code:** skill faceless-shorts: Night File 3D

### S125 `fs_inside_out`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Flat 2D x-ray explainer (what's inside)
- **Use when:** dna, health, engineering
- **Code:** skill faceless-shorts: Inside Out

### S126 `fs_stick_story`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Stick-figure 'what would you do' survival steps
- **Use when:** what_to_do
- **Code:** skill faceless-shorts: Stick Story

### S127 `fs_paper_atlas`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Cut-paper history with maps
- **Use when:** place, history
- **Code:** skill faceless-shorts: Paper Atlas

### S128 `fs_tall_tale_3d`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Funny true story, flat cartoon people in a sunny 3D world
- **Use when:** comedy
- **Code:** skill faceless-shorts: Tall Tale 3D

### S132 `parallax_showcase`

![parallax_showcase](img/S132_parallax_showcase.jpg)

- **What it is:** Layered parallax photo showcase
- **Use when:** story
- **Code:** templates/ParallaxShowcase.tsx

### S135 `spotlight_evidence`

![spotlight_evidence](img/S135_spotlight_evidence.jpg)

- **What it is:** Forensic Spotlight Evidence template
- **Use when:** investigation
- **Code:** templates/SpotlightEvidence.tsx

### S136 `vox_collage`

![vox_collage](img/S136_vox_collage.jpg)

- **What it is:** True Vox / Johnny Harris Editorial Paper-Collage Cutout
- **Use when:** story
- **Code:** templates/VoxPaperCollage.tsx

### S137 `vox_lung_autopsy`

![vox_lung_autopsy](img/S137_vox_lung_autopsy.jpg)

- **What it is:** Full-Screen Vox Medical-Journal SVG Anatomical Cross-Section (9:16 native)
- **Use when:** health
- **Code:** templates/VoxLungAutopsy.tsx

### S138 `vox_detective_board`

![vox_detective_board](img/S138_vox_detective_board.jpg)

- **What it is:** Johnny Harris / Vox Corkboard Red-String Evidence Web
- **Use when:** investigation
- **Code:** templates/VoxDetectiveBoard.tsx

### S143 `vox_red_circle_news`

![vox_red_circle_news](img/S143_vox_red_circle_news.jpg)

- **What it is:** Salk Polio Vaccine Editorial Layout
- **Use when:** news
- **Code:** templates/VoxRedCircleNewspaper.tsx

### S145 `vox_timeline_scroll`

![vox_timeline_scroll](img/S145_vox_timeline_scroll.jpg)

- **What it is:** Ref 05 & Ref 09 — Chronological Archival Ink Timeline with Popping Polaroid Cutouts
- **Use when:** timeline, history
- **Code:** templates/VoxTimelineScroll.tsx

### S155 `vox_parchment_explainer`

![vox_parchment_explainer](img/S155_vox_parchment_explainer.jpg)

- **What it is:** Illustrated Vintage Parchment Visual-Explainer Board
- **Use when:** history
- **Code:** templates/VoxParchmentExplainer.tsx

### S156 `doc_classified_dossier`

![doc_classified_dossier](img/S156_doc_classified_dossier.jpg)

- **What it is:** Classified Redacted Dossier & Highlighter Reveal (LEMMiNO / NYT style)
- **Use when:** secret
- **Code:** templates/DocClassifiedDossier.tsx

### S170 `chalkboard_sketch`

![chalkboard_sketch](img/S170_chalkboard_sketch.jpg)

- **What it is:** Dark Slate Chalkboard Sketch-Note Explainer (Veritasium / Education)
- **Use when:** science
- **Code:** templates/ChalkboardSketchNote.tsx

### S171 `vhs_crt_broadcast`

![vhs_crt_broadcast](img/S171_vhs_crt_broadcast.jpg)

- **What it is:** Vintage CRT / VHS Archival Broadcast Monitor (1980s–90s History)
- **Use when:** history
- **Code:** templates/VhsCrtBroadcast.tsx

### S175 `editorial_magazine_cover`

![editorial_magazine_cover](img/S175_editorial_magazine_cover.jpg)

- **What it is:** Bold Editorial Magazine Cover Profile (TIME / Wired Style)
- **Use when:** person, cinema
- **Code:** templates/EditorialMagazineCover.tsx

### S187 `pol_policy_gazette`

![pol_policy_gazette](img/S187_pol_policy_gazette.jpg)

- **What it is:** Official Gazette / G.O. Bill Amendment Clause
- **Use when:** law
- **Code:** templates/PolPolicyGazette.tsx

### S189 `pol_diplomatic_summit`

![pol_diplomatic_summit](img/S189_pol_diplomatic_summit.jpg)

- **What it is:** Bilateral Diplomatic Summit & Treaty Seal Card
- **Use when:** deal_summit
- **Code:** templates/PolDiplomaticSummit.tsx

### S191 `pol_breaking_newsroom`

![pol_breaking_newsroom](img/S191_pol_breaking_newsroom.jpg)

- **What it is:** Live Political Crisis Breaking Newsroom Chyron
- **Use when:** news
- **Code:** templates/PolBreakingNewsroom.tsx

### S205 `doc_constitution_dark_article`

![doc_constitution_dark_article](img/S205_doc_constitution_dark_article.jpg)

- **What it is:** Dark Archival Constitution / Legal Statute Page with Neon-Yellow Highlighter Sweep
- **Use when:** law
- **Code:** templates/DocConstitutionArticle.tsx

### S208 `doc_gazette_popout_clauses`

![doc_gazette_popout_clauses](img/S208_doc_gazette_popout_clauses.jpg)

- **What it is:** Ref 87 & Ref 88 — Blurred Gazette Backdrop with Pop-Out Dual Framed Legal Clauses & Highlighter Sweep
- **Use when:** law
- **Code:** templates/DocGazettePopoutClauses.tsx

### S209 `doc_dark_news_quote_inset`

![doc_dark_news_quote_inset](img/S209_doc_dark_news_quote_inset.jpg)

- **What it is:** Dark Newspaper Editorial Headline + Highlighted Quote Card + Large Framed Photo
- **Use when:** quote, news
- **Code:** templates/DocDarkNewsQuoteInset.tsx

### S211 `doc_torn_paper_scroll_reveal`

![doc_torn_paper_scroll_reveal](img/S211_doc_torn_paper_scroll_reveal.jpg)

- **What it is:** Top B&W Institutional Photo + Rising Torn-Paper Body Copy with Amber Word Highlighter
- **Use when:** news, story
- **Code:** templates/DocTornPaperScrollReveal.tsx

### S215 `vox_cream_state_figures`

![vox_cream_state_figures](img/S215_vox_cream_state_figures.jpg)

- **What it is:** Warm Cream Explainer Canvas with Numbered Step Badges
- **Use when:** roadmap, what_to_do
- **Code:** templates/VoxCreamStateFigures.tsx

### S216 `doc_web_footage_card`

![doc_web_footage_card](img/S216_doc_web_footage_card.jpg)

- **What it is:** Framed Web / News Broadcast Footage & Uncropped Website Capture Card
- **Use when:** news
- **Code:** templates/DocWebFootageCard.tsx

### S217 `pro_vox_article`

![pro_vox_article](img/S217_pro_vox_article.jpg)

- **What it is:** Exact Vox news article: warm crumpled tan parchment, crimson date badge, direct-on-paper serif headline + yellow marker sweep + outlined photo (9:16 & 16:9)
- **Use when:** news
- **Code:** pro/ViralStyles.tsx (W7G_ZIZEdio)

### S232 `pro_case_file`

![pro_case_file](img/S232_pro_case_file.jpg)

- **What it is:** AI CASE FILE: bright paper + halftone, sticker cut-out photos, giant Anton keyword behind, US map arc, stamps, tags, bet slips, typing bubbles (one shot per scene, Grok lawsuit Short)
- **Use when:** reveal
- **Code:** pro/CaseFile.tsx
