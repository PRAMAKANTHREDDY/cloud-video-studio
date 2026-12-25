# Style map: the best style for every script line (Dec 2026)

Ramakanth, 13 Dec 2026: *"find all the styles we have, map them: if it is part of the script then that style is
the best, so it should be used."*

The studio has **216 styles**, every one numbered **S001-S216** (table at the bottom): the `pro_*` templates,
the 88 imported "Ref" templates (`engines/remotion/src/templates`), the Manim / FFmpeg / MapLibre engines, the
Three.js globe from the SpaceX build, and the styles inside the skills (motion-effects 16 recipes, vox-explainer
shot types, animated-chart, cinematic-film looks, kaz-documentary-2 cards, title-sequence-3d) plus Ramakanth's
account skill faceless-shorts (6 looks; it renders on his computer). Numbers are fixed: new styles are appended,
nothing is renumbered, and a shot list may name a style by number (`"style": "S027"`). Plans kept landing on the
same few looks (full-bleed photo + sticker). `scripts/style_map.py` is now the single source of truth for **which style
serves which kind of line**, and it is enforced in code, not only written down:

| Where | What happens |
|---|---|
| `scripts/make_video.py` (one-command pipeline) | After Gemini plans the edit, every scene's line is classified and its style is set to the **best style make_video can build** for that beat (number -> `stat`, place -> `map` with outlines filled in from the gazetteer, A vs B -> `versus`, ranking -> `rank`, twist -> `popout`, ending -> `share` ...). A plain story line keeps the planner's choice. Styles pinned by hand in a media list (`edit.style`) are kept. Report: `videos/<name>/style_map.json`. It then writes `videos/<name>/shots.json` and **stops before rendering** if a shot breaks the map, so nobody waits 40 minutes for a render the gate will refuse. |
| `scripts/final_gate.py` (every build: storyboard, cinematic-film, kaz-documentary-2, one-off scripts) | `delivery.json` must list `"shots"` (`[{id, line, style, durationSec}]` or a path to `shots.json`). Check `style_map`: each shot's style must be its beat's best style or a listed fallback (strict beats = ERROR), shot 1 must be a style that can open a Short, illustrated / text styles stay at or under 20 % of shots and are never two in a row, text-only punctuation (`pro_keynote_glow`, `pro_kinetic`) at most 1.2 s. A line that does two things (a number in a city) may use either beat's styles. `"pinned"` (chosen by hand) and `"continues"` (second picture of a long shot) are reported, not blocked. Override only with Ramakanth's words: `"overrides": {"style_map": "Ramakanth: '...'"}`. |
| `tests/test_style_map.py` + `tests/test_final_gate.py` | Each check fails a known-bad input (place line without a map, number line in a plain window, text-only opening, unknown style, two text slides in a row ...). CI `gates.yml` runs them on every push, and checks that the tables below match the code. |

Check any script or shot list by hand:

```
python3 scripts/style_map.py --script scripts_in/x.txt         # beat + best style per sentence
python3 scripts/style_map.py --shots videos/x/shots.json       # same check as the final gate
python3 scripts/style_map.py --catalogue                       # the tables below
```

## How a line is classified

Plain keyword rules on the spoken line (Telugu script, Tenglish and English), checked in the order of the table
below; the first beat that matches wins, the others are kept as "also" (their styles are accepted too).
English words match whole words only; Telugu words must start a word ("టాప్" is not found in "ల్యాప్‌టాప్"),
except suffixes marked `~` ("~కంటే" in "శాటిలైట్లకంటే"). Line 1 is always the hook: its styles are filtered to
ones that can open a Short (number hooks put `pro_cutout_stage` with the number behind the subject first).
The ending (last 2 lines) is the only place a CTA is detected; a last line that asks a question is a CTA.
A place already shown on a map earlier in the video is not a new place beat (no map on every "ఇండియాలో").

Channel rules still on top of the map: bright first frame, real cut-out photos with the big number or word
behind the subject, no plain text slides, sound only on key beats.

## Beat -> style (best first)

"make_video picks" is what the one-command pipeline can build, in order, when the plan has the data
(`stat` needs a value, `map` a place, `versus` / `slider` 2 media, `montage` 3, `rank` a rank, `ticker` a total).
Strict "warn" beats (story and topic beats such as space, cinema, health) accept any photo-based style, because
their best style is a skill or imported template that make_video can't build; hand-built videos should use it.
Imported Ref templates are fallbacks only (validator R4 warns on them); a `pro_*` style always ranks first.

<!-- beat-table (python3 scripts/style_map.py --write-doc) -->
| Beat | How it is spotted | Best style | Fallbacks (in order) | make_video picks | Strict |
|---|---|---|---|---|---|
| `cta` | Ending: comment question, share, subscribe. కామెంట్, comment, సబ్స్క్రైబ్, సబ్‌స్క్రైబ్, subscribe, షేర్ | **S037** `pro_poll_ender` | S038 `pro_cta`, S036 `pro_share`, S001 `pro_cutout_stage`, S004 `pro_fullbleed`, S002 `pro_footage_story`, S107 `me_16_particle_logo` | share, fullbleed | yes |
| `repeated_word` | Same word said again and again / everyone is saying X. అందరూ అంటున్న, everyone is saying, ఎక్కడ చూసినా, everywhere | **S039** `pro_supercut` | S064 `pro_text_match_cut`, S010 `pro_montage`, S040 `pro_post_stack`, S164 `kinetic_text_wall_cutout`, S139 `vox_fast_flash` | montage | yes |
| `security` | Passwords, locks, encryption, privacy. password, పాస్‌వర్డ్, పాస్వర్డ్, encryption, ఎన్‌క్రిప్ష, privacy | **S247** `pro_zha_signal_lock` | S082 `pro_codeword`, S195 `sci_cyberpunk_glitch`, S001 `pro_cutout_stage`, S047 `pro_terminal`, S026 `pro_typed` | typed | yes |
| `ai_chat` | Asking an AI / what the AI answered. chatgpt, చాట్జీపీటీ, చాట్‌జీపీటీ, చాట్ జీపీటీ, claude, క్లాడ్ | **S046** `pro_ai_chat` | S026 `pro_typed`, S001 `pro_cutout_stage`, S093 `me_02_search_results` | typed | yes |
| `code` | Code, hacking, terminal, one command. code, కోడ్, hack, హ్యాక్, terminal, command | **S047** `pro_terminal` | S026 `pro_typed`, S001 `pro_cutout_stage`, S002 `pro_footage_story`, S195 `sci_cyberpunk_glitch`, S201 `sci_amber_mainframe`, S008 `pro_window` | typed, window | yes |
| `quote` | A person says something (quote / according to). అన్నాడు, అన్నారు, అన్నది, అనిండు, అన్నడు, అంటున్నాడు + regex | **S015** `pro_quote` | S016 `pro_vox_stage`, S001 `pro_cutout_stage`, S014 `pro_freeze_intro`, S071 `kaz_cutout`, S026 `pro_typed`, S133 `quote_card`, S209 `doc_dark_news_quote_inset`, S109 `vx_paper_cards`, S003 `pro_popout`, S008 `pro_window` | typed, popout, window | yes |
| `news` | News, report, headline, official announcement, court (proof). news, న్యూస్, వార్త, report, రిపోర్ట్, headline | **S217** `pro_vox_article` | S242 `pro_zh_torn_clipping`, S237 `pro_ab_split_pill`, S030 `pro_newspaper`, S031 `pro_proof_headline`, S032 `pro_news`, S072 `kaz_article`, S008 `pro_window`, S040 `pro_post_stack`, S130 `editorial_headline`, S102 `me_11_text_layout`, S209 `doc_dark_news_quote_inset`, S143 `vox_red_circle_news`, S216 `doc_web_footage_card`, S191 `pol_breaking_newsroom`, S211 `doc_torn_paper_scroll_reveal`, S026 `pro_typed` | article, split_pill, window, typed | yes |
| `law` | A law, rule, G.O., ban by government, court order. చట్టం, చట్ట, law, act, జీఓ, g.o | **S205** `doc_constitution_dark_article` | S187 `pol_policy_gazette`, S208 `doc_gazette_popout_clauses`, S030 `pro_newspaper`, S031 `pro_proof_headline`, S008 `pro_window`, S026 `pro_typed` | window, typed | yes |
| `election` | Election, votes, seats, parliament. ఎన్నిక, election, ఓట్లు, ఓటు, votes, parliament | **S185** `pol_election_swing` | S184 `pol_parliament_hemicycle`, S210 `pol_state_constituency_map`, S188 `pol_approval_tracker`, S001 `pro_cutout_stage`, S192 `pol_ideology_compass`, S018 `pro_stat_card`, S004 `pro_fullbleed` | stat, fullbleed | yes |
| `budget` | Government budget / allocation. union budget, బడ్జెట్ కేటాయ, కేటాయింపు, allocation, allocated, కేటాయించ | **S190** `pol_budget_treemap` | S060 `pro_vox_receipt`, S058 `pro_vox_stack`, S001 `pro_cutout_stage`, S018 `pro_stat_card` | stat | yes |
| `sanctions_ban` | Ban, sanctions, embargo, blocked trade. ban, banned, బ్యాన్, నిషేధ, sanction, ఆంక్షలు | **S186** `pol_sanctions_embargo` | S062 `pro_vox_strike`, S027 `pro_map`, S001 `pro_cutout_stage`, S026 `pro_typed` | map, typed | yes |
| `deal_summit` | Deal, treaty, partnership between countries or companies. deal, డీల్, ఒప్పందం, treaty, partnership, పార్ట్‌నర్‌షిప్ | **S189** `pol_diplomatic_summit` | S020 `pro_versus`, S001 `pro_cutout_stage`, S193 `pol_alliance_radar`, S009 `pro_cards` | versus, cards | yes |
| `speed_test` | A measured race: X is N times faster than Y.  + regex | **S048** `pro_benchmark` | S020 `pro_versus`, S021 `pro_slider`, S115 `chart_before_after` | versus, slider | yes |
| `then_now` | Then vs now, before vs after.  + regex | **S023** `pro_then_now` | S021 `pro_slider`, S042 `pro_timeline_scrub`, S020 `pro_versus`, S110 `vx_before_after`, S172 `split_wipe_slider`, S171 `vhs_crt_broadcast` | slider, versus | yes |
| `pros_cons` | Pros and cons, good vs bad, do / don't. pros, cons, లాభాలు, నష్టాలు, advantages, disadvantages | **S150** `iman_icon_vs_grid` | S148 `vox_comparison_matrix`, S054 `pro_editorial_serif`, S020 `pro_versus`, S009 `pro_cards` | versus, cards | yes |
| `compare` | A vs B comparison. vs, versus, వర్సెస్, ~కంటే, than, compared | **S244** `pro_zh_two_careers` | S020 `pro_versus`, S021 `pro_slider`, S022 `pro_compare`, S001 `pro_cutout_stage`, S054 `pro_editorial_serif`, S207 `vox_split_lock_vs_bars`, S134 `split_compare`, S150 `iman_icon_vs_grid`, S148 `vox_comparison_matrix`, S206 `vox_clay_platform_ratio`, S095 `me_04_tabs_panels` | versus, slider | yes |
| `market_crash` | Stock market, crash, boom, market cap. stock, స్టాక్, షేర్ మార్కెట్, share market, crash, క్రాష్ | **S157** `fin_crash_terminal` | S059 `pro_vox_line`, S096 `me_05_chart_morph`, S019 `pro_ticker`, S001 `pro_cutout_stage`, S018 `pro_stat_card` | ticker, stat | yes |
| `rank` | Biggest / top / number one / ranking. biggest, అతిపెద్ద, అతి పెద్ద, largest, top, టాప్ | **S227** `pro_reel_fan` | S061 `pro_vox_rank`, S024 `pro_rank`, S001 `pro_cutout_stage`, S052 `pro_number_stack`, S009 `pro_cards`, S018 `pro_stat_card` | rank, cards, stat | yes |
| `growth` | Something rising / falling over time. పెరిగింది, పెరుగుతున్న, పెరిగిన, పెరుగుతుంది, పెరిగినయ్, డబుల్ | **S241** `pro_zh_dual_chart` | S244 `pro_zh_two_careers`, S238 `pro_ab_matrix`, S059 `pro_vox_line`, S075 `animated_chart`, S019 `pro_ticker`, S001 `pro_cutout_stage`, S097 `me_06_dashboard_zoom`, S096 `me_05_chart_morph`, S142 `vox_data_chart`, S083 `manim_bar_chart`, S114 `chart_counter`, S018 `pro_stat_card` | ticker, stat | yes |
| `per_person` | A number per person / out of N people.  + regex | **S057** `pro_vox_isotype` | S146 `vox_population_grid`, S001 `pro_cutout_stage`, S018 `pro_stat_card`, S003 `pro_popout` | stat, popout | yes |
| `distribution` | Average, spread, most vs few. average, సగటు, bell curve, distribution, median | **S238** `pro_ab_matrix` | S213 `vox_dark_glow_curve`, S057 `pro_vox_isotype`, S052 `pro_number_stack`, S018 `pro_stat_card` | stat | yes |
| `money` | Money, cost, price, salary, funding. ₹, $, రూపాయ, డాలర్, dollar, rupee | **S218** `pro_scroll_number` | S239 `pro_zh_desk_collage`, S001 `pro_cutout_stage`, S060 `pro_vox_receipt`, S058 `pro_vox_stack`, S018 `pro_stat_card`, S019 `pro_ticker`, S017 `pro_stat_slam`, S162 `iso_money_flow`, S212 `doc_redhead_money_collage`, S120 `cinematic_ledger` | odometer, stat, ticker | yes |
| `timeline` | A year or date, 'N years ago'. సంవత్సరం, సంవత్సరాల, ఏళ్ల క్రితం, ఏండ్ల క్రితం, ఏళ్ళ క్రితం, years ago + regex | **S042** `pro_timeline_scrub` | S043 `pro_timeline`, S073 `kaz_year_stamp`, S012 `pro_archive_collage`, S001 `pro_cutout_stage`, S145 `vox_timeline_scroll`, S085 `manim_timeline`, S171 `vhs_crt_broadcast`, S009 `pro_cards`, S004 `pro_fullbleed` | cards, fullbleed | yes |
| `number` | A number / stat said in the line.  + regex | **S218** `pro_scroll_number` | S001 `pro_cutout_stage`, S017 `pro_stat_slam`, S018 `pro_stat_card`, S052 `pro_number_stack`, S057 `pro_vox_isotype`, S019 `pro_ticker`, S078 `pro_stat`, S164 `kinetic_text_wall_cutout`, S112 `vx_counter`, S114 `chart_counter`, S131 `metric_counter`, S003 `pro_popout` | stat, odometer, popout | yes |
| `place` | A country, state, city, distance or route. india, ఇండియా, భారత, china, చైనా, america | **S027** `pro_map` | S245 `pro_zha_split_flag_map`, S246 `pro_zha_night_outline`, S248 `pro_zha_dot_atlas`, S249 `pro_zha_night_route`, S250 `pro_zha_island_hop`, S251 `pro_zha_indigo_relief`, S252 `pro_zha_synoptic_weather`, S253 `pro_zha_relief_diorama`, S254 `pro_zha_gold_peninsula`, S028 `pro_atlas_zoom`, S029 `pro_vox_flagmap`, S069 `cinematic_map`, S090 `map_flyover_3d`, S091 `tool_threejs_globe`, S204 `doc_territory_glow_map`, S154 `vox_geo_battle_map`, S210 `pol_state_constituency_map`, S127 `fs_paper_atlas` | map | yes |
| `supply_chain` | Imports, exports, where things are made, money flow between players. supply chain, సప్లై చైన్, ఎగుమతి, దిగుమతి, export, import | **S162** `iso_money_flow` | S027 `pro_map`, S050 `pro_node_flow`, S106 `me_15_flowing_paths`, S001 `pro_cutout_stage`, S009 `pro_cards` | map, cards | yes |
| `person` | Introduces a person / company founder. ceo, సీఈఓ, founder, ఫౌండర్, scientist, శాస్త్రవేత్త | **S219** `pro_faceless_hero` | S225 `pro_minimal_char`, S240 `pro_zh_split_portrait`, S014 `pro_freeze_intro`, S001 `pro_cutout_stage`, S003 `pro_popout`, S071 `kaz_cutout`, S016 `pro_vox_stage`, S077 `pro_cutout`, S175 `editorial_magazine_cover`, S141 `vox_grid_portrait`, S140 `vox_color_band`, S144 `vox_sticker_collage`, S152 `iman_3d_stage`, S009 `pro_cards`, S004 `pro_fullbleed` | character, hero, popout, cards, fullbleed | yes |
| `infra` | Big physical scale: cables, rockets, satellites, data centres, ships. cable, కేబుల్, satellite, శాటిలైట్, ఉపగ్రహ, rocket | **S041** `pro_paper_diorama` | S016 `pro_vox_stage`, S001 `pro_cutout_stage`, S002 `pro_footage_story`, S159 `tech_blueprint_cutaway`, S091 `tool_threejs_globe`, S003 `pro_popout`, S004 `pro_fullbleed` | popout, fullbleed | yes |
| `space` | Space, orbits, planets, black holes, NASA / ISRO. space, స్పేస్, అంతరిక్ష, orbit, ఆర్బిట్, కక్ష్య | **S234** `pro_ab_protocol` | S235 `pro_ab_orbital`, S091 `tool_threejs_globe`, S196 `sci_starship_orbit`, S200 `sci_spacetime_well`, S041 `pro_paper_diorama`, S001 `pro_cutout_stage`, S090 `map_flyover_3d`, S163 `flat_vector_orbital`, S119 `cinematic_night`, S003 `pro_popout`, S004 `pro_fullbleed` | protocol, popout, fullbleed | warn |
| `dna` | DNA, genes, embryos, gene editing. dna, డీఎన్ఏ, gene, జీన్, crispr, క్రిస్పర్ | **S199** `sci_dna_crispr` | S001 `pro_cutout_stage`, S125 `fs_inside_out`, S003 `pro_popout`, S004 `pro_fullbleed` | popout, fullbleed | warn |
| `brain` | Brain, neurons, brain chips. brain, బ్రెయిన్, మెదడు, neuron, న్యూరాన్, neuralink | **S235** `pro_ab_orbital` | S001 `pro_cutout_stage`, S197 `sci_neural_synapse`, S079 `pro_vox`, S003 `pro_popout`, S004 `pro_fullbleed` | orbital, popout, fullbleed | warn |
| `quantum` | Quantum computers, qubits. quantum, క్వాంటమ్, క్వాంటం, qubit, క్యూబిట్ | **S235** `pro_ab_orbital` | S198 `sci_quantum_bloch`, S001 `pro_cutout_stage`, S003 `pro_popout`, S004 `pro_fullbleed` | orbital, popout, fullbleed | warn |
| `health` | Body, organs, disease, hospital. lungs, ఊపిరితిత్త, heart, గుండె, cancer, క్యాన్సర్ | **S137** `vox_lung_autopsy` | S087 `manim_lung_soot`, S125 `fs_inside_out`, S123 `fs_deep_dive_3d`, S001 `pro_cutout_stage`, S003 `pro_popout`, S004 `pro_fullbleed` | popout, fullbleed | warn |
| `robot` | Robots, humanoids, exoskeletons, holograms, AR. robot, రోబో, humanoid, హ్యూమనాయిడ్, exoskeleton, hologram | **S001** `pro_cutout_stage` | S194 `sci_hologram_hud`, S203 `sci_mecha_visor`, S003 `pro_popout`, S004 `pro_fullbleed` | popout, fullbleed | warn |
| `gaming` | Games, retro tech, consoles. game, గేమ్, gaming, గేమింగ్, retro, 8-bit | **S056** `pro_pixel` | S001 `pro_cutout_stage`, S002 `pro_footage_story`, S179 `arcade_gaming_hud`, S003 `pro_popout`, S004 `pro_fullbleed` | popout, fullbleed | yes |
| `secret` | Secret, classified, leaked, hidden. secret, రహస్య, సీక్రెట్, classified, hidden, దాచిపెట్ట | **S063** `pro_redacted` | S025 `pro_mystery`, S001 `pro_cutout_stage`, S030 `pro_newspaper`, S156 `doc_classified_dossier`, S116 `cinematic_wall`, S004 `pro_fullbleed` | mystery, fullbleed | yes |
| `investigation` | Investigation, evidence, police, crime. investigation, దర్యాప్తు, evidence, సాక్ష్య, ఆధారాలు, police | **S138** `vox_detective_board` | S116 `cinematic_wall`, S174 `card_deck_3d`, S135 `spotlight_evidence`, S063 `pro_redacted`, S124 `fs_night_file_3d`, S009 `pro_cards`, S008 `pro_window` | cards, window | warn |
| `myth` | Correcting a belief: not X, it's Y. అనుకుంటే పొరపాటే, myth, మిత్, it's not, it is not, నిజం కాదు + regex | **S062** `pro_vox_strike` | S064 `pro_text_match_cut`, S001 `pro_cutout_stage`, S108 `vx_kinetic_statement`, S026 `pro_typed` | typed | yes |
| `scam_call` | A phone call / OTP / voice scam. ఫోన్ కాల్, phone call, కాల్ వస్తది, కాల్ చేసి, otp, ఓటీపీ | **S033** `pro_phone` | S035 `pro_voiceclone`, S001 `pro_cutout_stage`, S173 `wiretap_audio_wave`, S158 `ui_kinetic_phone` | phone | yes |
| `recording` | Recording, listening in, voice data. recording, రికార్డ్ చే, రికార్డింగ్, వింటున్న, listening, eavesdrop | **S173** `wiretap_audio_wave` | S035 `pro_voiceclone`, S001 `pro_cutout_stage`, S033 `pro_phone`, S004 `pro_fullbleed` | phone, fullbleed | yes |
| `scam_payment` | Money transfer / UPI scam. upi, యూపీఐ, పేమెంట్, payment, transfer చే, ట్రాన్స్‌ఫర్ | **S034** `pro_payment` | S001 `pro_cutout_stage` | payment | yes |
| `accused` | Accused, arrested, fraud, someone pulling the strings. accused, నిందితు, arrest, అరెస్ట్, fraud, ఫ్రాడ్ | **S168** `text_behind_subject_accused` | S001 `pro_cutout_stage`, S167 `crimson_puppeteer_noir`, S164 `kinetic_text_wall_cutout`, S003 `pro_popout` | popout | yes |
| `surveillance` | CCTV, tracking, face recognition. cctv, సీసీటీవీ, surveillance, నిఘా, face recognition, ఫేస్ రికగ్నిషన్ | **S169** `cctv_target_hud` | S001 `pro_cutout_stage`, S158 `ui_kinetic_phone`, S008 `pro_window`, S004 `pro_fullbleed` | window, fullbleed | yes |
| `ai_pipeline` | How an AI / system works, step by step. ఎలా పని చేస్త, ఎలా పనిచేస్త, how it works, how does, step by step, స్టెప్ | **S234** `pro_ab_protocol` | S243 `pro_zh_sliced_diagram`, S222 `pro_xray_scan`, S221 `pro_bento_grid`, S230 `pro_iman_grid_card`, S050 `pro_node_flow`, S049 `pro_app_flow`, S001 `pro_cutout_stage`, S084 `manim_network_flow`, S106 `me_15_flowing_paths`, S104 `me_13_perspective_shift`, S166 `blue_hub_verified_nodes`, S151 `iman_glass_network`, S008 `pro_window`, S009 `pro_cards` | protocol, window, cards | yes |
| `roadmap` | Phases, roadmap, numbered steps of a plan. phase, ఫేజ్, దశలో, roadmap, రోడ్‌మ్యాప్, step 1 | **S214** `ui_dark_phase_roadmap` | S215 `vox_cream_state_figures`, S050 `pro_node_flow`, S098 `me_07_spring_stack`, S009 `pro_cards` | cards | yes |
| `hierarchy` | Who owns or controls whom. parent company, subsidiary, owns, సొంతం, ఆధీనంలో, hierarchy | **S153** `vox_org_tree` | S147 `vox_concentric_hierarchy`, S050 `pro_node_flow`, S009 `pro_cards` | cards | yes |
| `engineering` | What's inside, how it's built. inside it, లోపల ఏముంది, cutaway, blueprint, బ్లూప్రింట్, ఇంజిన్ | **S159** `tech_blueprint_cutaway` | S125 `fs_inside_out`, S104 `me_13_perspective_shift`, S001 `pro_cutout_stage`, S118 `cinematic_blueprint`, S003 `pro_popout`, S004 `pro_fullbleed` | popout, fullbleed | yes |
| `network` | Internet, networks, data moving. internet, ఇంటర్నెట్, network, నెట్‌వర్క్, నెట్వర్క్, connected | **S234** `pro_ab_protocol` | S051 `pro_particle_network`, S050 `pro_node_flow`, S001 `pro_cutout_stage`, S166 `blue_hub_verified_nodes`, S084 `manim_network_flow`, S197 `sci_neural_synapse`, S004 `pro_fullbleed` | protocol, fullbleed | yes |
| `app_flow` | An app or service in use. app, యాప్, ఆర్డర్ చే, delivery, డెలివరీ, download | **S049** `pro_app_flow` | S055 `pro_studio_white`, S001 `pro_cutout_stage`, S094 `me_03_card_workspace`, S093 `me_02_search_results`, S180 `pastel_bento_showcase`, S158 `ui_kinetic_phone`, S008 `pro_window`, S009 `pro_cards` | window, cards | yes |
| `launch` | A product launch / new feature / release. launch, లాంచ్, release, రిలీజ్, unveil, new feature | **S055** `pro_studio_white` | S103 `me_12_image_reveal`, S094 `me_03_card_workspace`, S180 `pastel_bento_showcase`, S001 `pro_cutout_stage`, S092 `me_01_button_player`, S003 `pro_popout`, S008 `pro_window` | popout, window | warn |
| `tools` | A set of tools / integrations. tools, టూల్స్, integration, ఇంటిగ్రేషన్, plugins, ప్లగిన్ | **S099** `me_08_magnetic_dock` | S049 `pro_app_flow`, S009 `pro_cards` | cards | warn |
| `look_at_this` | Look at this detail in the picture. look at, ఇక్కడ చూడండి, ఇది చూడండి, చూడండి ఇక్కడ, గమనించండి, notice | **S080** `pro_callout` | S013 `pro_marker_spotlight`, S111 `vx_label_callout`, S105 `me_14_glass_focus`, S001 `pro_cutout_stage`, S008 `pro_window`, S004 `pro_fullbleed` | window, fullbleed | yes |
| `pattern_break` | They all look the same, except one. అన్నీ ఒకేలా, all look the same, ఒకే లాగా, except one, ఒక్కటి మాత్రం, one of them | **S113** `vx_grid` | S011 `pro_grid_pick`, S057 `pro_vox_isotype`, S009 `pro_cards`, S010 `pro_montage` | cards, montage | yes |
| `what_to_do` | Steps to survive / what would you do. what would you do, ఏం చేయాలి, ఏం చేయాలంటే, survive, బతకాలంటే, బయటపడాలంటే | **S126** `fs_stick_story` | S215 `vox_cream_state_figures`, S067 `pro_list`, S001 `pro_cutout_stage`, S009 `pro_cards`, S004 `pro_fullbleed` | cards, fullbleed | warn |
| `science` | Explaining a science / maths idea. formula, ఫార్ములా, equation, physics, ఫిజిక్స్, భౌతిక | **S170** `chalkboard_sketch` | S123 `fs_deep_dive_3d`, S163 `flat_vector_orbital`, S001 `pro_cutout_stage`, S003 `pro_popout`, S004 `pro_fullbleed` | popout, fullbleed | warn |
| `what_if` | What if / alternate future. what if, ఒకవేళ, what happens if, ఏం జరుగుతుంది, ఏమవుతుంది | **S123** `fs_deep_dive_3d` | S202 `sci_multiverse_nexus`, S001 `pro_cutout_stage`, S025 `pro_mystery`, S004 `pro_fullbleed`, S003 `pro_popout` | fullbleed, popout | warn |
| `question` | Open question / open loop.  + regex | **S025** `pro_mystery` | S013 `pro_marker_spotlight`, S001 `pro_cutout_stage`, S002 `pro_footage_story`, S080 `pro_callout`, S111 `vx_label_callout`, S122 `kaz_question`, S004 `pro_fullbleed` | fullbleed | warn |
| `reveal` | Twist / reveal / 'but actually'. ట్విస్ట్, twist, అసలు, నిజానికి, actually, షాక్ | **S220** `pro_minimal_reel` | S226 `pro_minimal_text`, S231 `pro_iman_arc_word`, S223 `pro_text_portal`, S003 `pro_popout`, S001 `pro_cutout_stage`, S233 `pro_case_file`, S232 `pro_liar_file`, S044 `pro_split_reveal`, S064 `pro_text_match_cut`, S053 `pro_keynote_glow`, S002 `pro_footage_story`, S065 `pro_kinetic`, S100 `me_09_masked_type`, S081 `pro_glitch`, S079 `pro_vox`, S165 `macro_portal_match_cut`, S103 `me_12_image_reveal`, S160 `swiss_kinetic_stamp`, S164 `kinetic_text_wall_cutout`, S004 `pro_fullbleed` | popout, fullbleed | yes |
| `takeaway` | The one-line summary / remember this. simple గా చెప్పాలంటే, సింపుల్‌గా చెప్పాలంటే, ఒక్క మాటలో, in short, bottom line, గుర్తుంచుకోండి | **S086** `manim_key_takeaway` | S001 `pro_cutout_stage`, S108 `vx_kinetic_statement`, S121 `kaz_card`, S053 `pro_keynote_glow`, S004 `pro_fullbleed`, S003 `pro_popout` | fullbleed, popout | warn |
| `list` | Several examples / a list. మొదటిది, రెండోది, మూడోది, first,, second,, ఉదాహరణ | **S236** `pro_ab_carousel` | S228 `pro_minimal_bullets`, S229 `pro_glow_chapter`, S224 `pro_match_cut`, S010 `pro_montage`, S009 `pro_cards`, S011 `pro_grid_pick`, S012 `pro_archive_collage`, S067 `pro_list`, S109 `vx_paper_cards`, S098 `me_07_spring_stack`, S174 `card_deck_3d`, S149 `iman_orbit_pills` | montage, cards | yes |
| `cinema` | Movies, box office, heroes. movie, సినిమా, box office, బాక్సాఫీస్, collection, కలెక్షన్ | **S176** `cinema_boxoffice_marquee` | S001 `pro_cutout_stage`, S175 `editorial_magazine_cover`, S002 `pro_footage_story`, S003 `pro_popout`, S004 `pro_fullbleed` | popout, fullbleed | warn |
| `music` | Songs, music, singers. song, పాట, music, మ్యూజిక్, సంగీత, singer | **S178** `music_vinyl_player` | S001 `pro_cutout_stage`, S003 `pro_popout`, S004 `pro_fullbleed` | popout, fullbleed | warn |
| `sports` | Cricket, matches, athletes. cricket, క్రికెట్, match, మ్యాచ్, ipl, football | **S181** `sports_versus_clash` | S001 `pro_cutout_stage`, S020 `pro_versus`, S003 `pro_popout`, S004 `pro_fullbleed` | versus, popout, fullbleed | warn |
| `travel` | Flights, airports, visas, trips. flight, ఫ్లైట్, విమాన, airport, ఎయిర్‌పోర్ట్, visa | **S182** `travel_boarding_postcard` | S027 `pro_map`, S090 `map_flyover_3d`, S001 `pro_cutout_stage`, S004 `pro_fullbleed` | map, fullbleed | warn |
| `comedy` | A funny moment, a meme. funny, ఫన్నీ, నవ్వు, comedy, కామెడీ, meme | **S183** `comedy_reaction_burst` | S128 `fs_tall_tale_3d`, S001 `pro_cutout_stage`, S003 `pro_popout`, S004 `pro_fullbleed` | popout, fullbleed | warn |
| `war` | War, attacks, missiles, armies. war, యుద్ధ, attack, దాడి, missile, మిస్సైల్ | **S154** `vox_geo_battle_map` | S001 `pro_cutout_stage`, S002 `pro_footage_story`, S177 `comic_action_panels`, S027 `pro_map`, S003 `pro_popout`, S004 `pro_fullbleed` | map, popout, fullbleed | warn |
| `history` | Old days, decades ago, history. ఆ రోజుల్లో, ఆ కాలంలో, ఎనభైల, తొంభైల, nineties, eighties | **S171** `vhs_crt_broadcast` | S145 `vox_timeline_scroll`, S070 `kaz_photo`, S012 `pro_archive_collage`, S161 `riso_halftone_collage`, S127 `fs_paper_atlas`, S155 `vox_parchment_explainer`, S009 `pro_cards`, S004 `pro_fullbleed` | cards, fullbleed | warn |
| `chapter` | Chapter / part break (long videos). chapter, అధ్యాయం, part 2, part 3, పార్ట్ 2, పార్ట్ 3 | **S066** `pro_chapter` | S074 `kaz_title`, S101 `me_10_elastic_type`, S076 `title_sequence_3d`, S054 `pro_editorial_serif`, S004 `pro_fullbleed` | fullbleed | warn |
| `story` | Narration of real events (default). anything else | **S002** `pro_footage_story` | S237 `pro_ab_split_pill`, S236 `pro_ab_carousel`, S001 `pro_cutout_stage`, S004 `pro_fullbleed`, S007 `pro_broll`, S008 `pro_window`, S003 `pro_popout`, S009 `pro_cards`, S045 `pro_zoom_through`, S068 `cinematic_board`, S070 `kaz_photo`, S071 `kaz_cutout`, S072 `kaz_article`, S079 `pro_vox`, S088 `ffmpeg_photo_pan`, S089 `ffmpeg_raw_clip`, S116 `cinematic_wall`, S117 `cinematic_studio`, S136 `vox_collage`, S161 `riso_halftone_collage`, S132 `parallax_showcase`, S211 `doc_torn_paper_scroll_reveal` | fullbleed, split_pill, window, popout, cards | warn |
<!-- /beat-table -->

## Every style in the studio

"Real photos: no" = illustrated UI or type: at most 20 % of a Short's shots, never two in a row.
Legacy SceneRouter templates (`vox_collage`, `doc_*`, `sci_*`, `pol_*` ...) are not in the map: new videos use the `pro_*` set.

<!-- style-table -->
| No. | Style | Look | Code / skill | Real photos | Can open | Used for (bold = best) |
|---|---|---|---|---|---|---|
| S001 | `pro_cutout_stage` | Cut-out photos (rembg + white sticker edge) on rays / spot bg, big number or word BEHIND the subject, parallax, meters | pro/CutoutStage.tsx | yes | yes | cta, security, ai_chat, code, quote, election, budget, sanctions_ban, deal_summit, compare, market_crash, rank, growth, per_person, money, timeline, number, supply_chain, person, infra, space, dna, brain, quantum, health, **robot**, gaming, secret, myth, scam_call, recording, scam_payment, accused, surveillance, ai_pipeline, engineering, network, app_flow, launch, look_at_this, what_to_do, science, what_if, question, reveal, takeaway, cinema, music, sports, travel, comedy, war, story |
| S002 | `pro_footage_story` | Real footage full-frame, warm filmic grade, serif + sans captions, light-leak on beats | pro/FootageStory.tsx (Jeep look, docs/EDITING_GUIDE_jeep_ai.md) | yes | yes | cta, code, infra, gaming, question, reveal, cinema, war, **story** |
| S003 | `pro_popout` | Subject pops out of its photo with a glow | pro/BrainHooks.tsx | yes | yes | quote, per_person, number, person, infra, space, dna, brain, quantum, health, robot, gaming, accused, engineering, launch, science, what_if, reveal, takeaway, cinema, music, sports, comedy, war, story |
| S004 | `pro_fullbleed` | One picture / clip filling the screen + kinetic sticker | pro/BrainHooks.tsx | yes | yes | cta, election, timeline, person, infra, space, dna, brain, quantum, health, robot, gaming, secret, recording, surveillance, engineering, network, look_at_this, what_to_do, science, what_if, question, reveal, takeaway, cinema, music, sports, travel, comedy, war, history, chapter, story |
| S005 | `pro_cold_open` | MrBeast-style first frame: full photo, huge two-line title | pro/CreatorStyles.tsx | yes | yes | hook only |
| S006 | `pro_hook` | Photo / clip with kicker, big title and optional stat | pro/index.tsx | yes | yes | hook only |
| S007 | `pro_broll` | Moving photo / clip with label | pro/index.tsx | yes |  | story |
| S008 | `pro_window` | Framed footage window, kicker + lower third (news footage) | pro/BrainHooks.tsx | yes |  | code, quote, news, law, investigation, surveillance, ai_pipeline, app_flow, launch, look_at_this, story |
| S009 | `pro_cards` | 1-3 photo cards slide in with labels | pro/BrainHooks.tsx | yes |  | deal_summit, pros_cons, rank, timeline, supply_chain, person, investigation, ai_pipeline, roadmap, hierarchy, app_flow, tools, pattern_break, what_to_do, list, history, story |
| S010 | `pro_montage` | 3-5 fast cuts that speed up into the climax | pro/BrainHooks.tsx | yes | yes | repeated_word, pattern_break, list |
| S011 | `pro_grid_pick` | 9-photo grid, one gets picked | pro/CreatorStyles.tsx | yes |  | pattern_break, list |
| S012 | `pro_archive_collage` | 2-3 archive photos as a collage | pro/CreatorStyles.tsx | yes |  | timeline, list, history |
| S013 | `pro_marker_spotlight` | Photo with a marker circle: 'look at this' | pro/CreatorStyles.tsx | yes |  | look_at_this, question |
| S014 | `pro_freeze_intro` | Freeze frame + name / role tag introducing a person | pro/CreatorStyles.tsx | yes |  | quote, person |
| S015 | `pro_quote` | Person photo + their quote + name / role | pro/index.tsx | yes |  | **quote** |
| S016 | `pro_vox_stage` | Grey paper, landmark, people cut-outs rise with orange sticker edge + speech bubbles, or sea + ship + tag | pro/VoxStage.tsx | yes |  | quote, person, infra |
| S017 | `pro_stat_slam` | Photo + one huge number slammed in | pro/CreatorStyles.tsx | yes | yes | money, number |
| S018 | `pro_stat_card` | Number counts up on a glass card over a photo | pro/BrainHooks.tsx | yes | yes | election, budget, market_crash, rank, growth, per_person, distribution, money, number |
| S019 | `pro_ticker` | Live counter that keeps climbing over a photo | pro/BrainHooks.tsx | yes |  | market_crash, growth, money, number |
| S020 | `pro_versus` | Two photos A vs B with VS badge | pro/BrainHooks.tsx | yes |  | deal_summit, speed_test, then_now, pros_cons, compare, sports |
| S021 | `pro_slider` | Before / after divider sweeps across | pro/BrainHooks.tsx | yes |  | speed_test, then_now, compare |
| S022 | `pro_compare` | Left / right photos with values | pro/index.tsx | yes |  | compare |
| S023 | `pro_then_now` | Then vs now photos | pro/CreatorStyles.tsx | yes |  | **then_now** |
| S024 | `pro_rank` | #3 #2 #1 countdown item with photo | pro/BrainHooks.tsx | yes |  | rank |
| S025 | `pro_mystery` | Open loop: picture hidden behind blur + big '?', paid off later (sameAs) | pro/BrainHooks.tsx | yes |  | secret, what_if, **question** |
| S026 | `pro_typed` | A line types itself in a message / search card over a photo | pro/BrainHooks.tsx | yes |  | security, ai_chat, code, quote, news, law, sanctions_ban, myth |
| S027 | `pro_map` | Paper globe flies in, real outline (official India) draws + glows, pins, routes, rings | pro/MapStyles.tsx | yes |  | sanctions_ban, **place**, supply_chain, travel, war |
| S028 | `pro_atlas_zoom` | Johnny Harris map zoom: states shaded, pin + label | pro/CreatorStyles.tsx | yes |  | place |
| S029 | `pro_vox_flagmap` | 3D extruded country map in flag stripes + headline stat | pro/VoxStage.tsx | yes |  | place |
| S030 | `pro_newspaper` | Vox newspaper: headline types, marker follows, focus pull, rack-focus to next clipping | pro/NewspaperStyles.tsx (docs/CUT_STYLES.md) | yes |  | news, law, secret |
| S031 | `pro_proof_headline` | Real headline over photo, yellow marker sweep + red circle | pro/CreatorStyles.tsx | yes |  | news, law |
| S032 | `pro_news` | Article screenshot zoomed to the focus region with a marker | pro/index.tsx | yes |  | news |
| S033 | `pro_phone` | Phone ringing / in a call | pro/BrainHooks.tsx | yes |  | **scam_call**, recording |
| S034 | `pro_payment` | Payment screen + SCAM stamp | pro/BrainHooks.tsx | yes |  | **scam_payment** |
| S035 | `pro_voiceclone` | Voice-clone call waveform | pro/PhoneStyles.tsx | yes |  | scam_call, recording |
| S036 | `pro_share` | Family chat sharing the video | pro/BrainHooks.tsx | yes |  | cta |
| S037 | `pro_poll_ender` | Yes / no photo poll ending with comment prompt | pro/CreatorStyles.tsx | yes |  | **cta** |
| S038 | `pro_cta` | Comment question ending over a photo | pro/index.tsx | yes |  | cta |
| S039 | `pro_supercut` | 0.12-0.5 s clips of many people saying the same word | pro/CutStyles.tsx (docs/CUT_STYLES.md) | yes | yes | **repeated_word** |
| S040 | `pro_post_stack` | Stack of social posts / tweets about the topic | pro/PostStack.tsx | yes |  | repeated_word, news |
| S041 | `pro_paper_diorama` | Layered paper waves / hills, hero between layers, price tag (scale facts) | pro/StudioStyles.tsx | yes |  | **infra**, space |
| S042 | `pro_timeline_scrub` | Photo with a scrubbing year bar and marks | pro/CreatorStyles.tsx | yes |  | then_now, **timeline** |
| S043 | `pro_timeline` | One dated event at a time with photos | pro/index.tsx | yes |  | timeline |
| S044 | `pro_split_reveal` | Frame splits open to reveal the subject | pro/SharpStyles.tsx | yes |  | reveal |
| S045 | `pro_zoom_through` | Camera zooms through one photo into the next | pro/SharpStyles.tsx | yes |  | story |
| S046 | `pro_ai_chat` | Chat window: prompt types, 'Thinking...', answer streams | pro/StudioStyles2.tsx | no (<=20 %) | yes | **ai_chat** |
| S047 | `pro_terminal` | Black dot grid, code types itself, lime boxes | pro/StudioStyles.tsx | no (<=20 %) |  | security, **code** |
| S048 | `pro_benchmark` | Two terminal cards race, timers, winner stamp | pro/StudioStyles.tsx | no (<=20 %) | yes | **speed_test** |
| S049 | `pro_app_flow` | Search bar types, result cards pop, progress, logo card | pro/StudioStyles.tsx | no (<=20 %) |  | ai_pipeline, **app_flow**, tools |
| S050 | `pro_node_flow` | Prompt pill, glowing connectors to node cards, merged output | pro/StudioStyles2.tsx | no (<=20 %) |  | supply_chain, ai_pipeline, roadmap, hierarchy, network |
| S051 | `pro_particle_network` | Particles link into a network + glass stat card | pro/StudioStyles2.tsx | no (<=20 %) |  | network |
| S052 | `pro_number_stack` | 2-4 huge slot-counter numbers | pro/StudioStyles2.tsx | no (<=20 %) | yes | rank, distribution, number |
| S053 | `pro_keynote_glow` | Big statement letters with a light sweep | pro/StudioStyles2.tsx | no (<=20 %) |  | reveal, takeaway |
| S054 | `pro_editorial_serif` | Cream paper, italic serif headline, two outlined cards | pro/StudioStyles2.tsx | no (<=20 %) |  | pros_cons, compare, chapter |
| S055 | `pro_studio_white` | Keynote white page, floating phone / laptop, checklist | pro/StudioStyles.tsx | no (<=20 %) | yes | app_flow, **launch** |
| S056 | `pro_pixel` | 8-bit pixel scene, sprite, score counter | pro/StudioStyles.tsx | no (<=20 %) |  | **gaming** |
| S057 | `pro_vox_isotype` | Rows of icons, one turns red, per-person number | pro/VoxDesk.tsx | no (<=20 %) |  | **per_person**, distribution, number, pattern_break |
| S058 | `pro_vox_stack` | Bricks of cash / chips pile up as the number climbs | pro/VoxDesk.tsx | no (<=20 %) |  | budget, money |
| S059 | `pro_vox_line` | Red line chart draws, end tag, marker note | pro/VoxDesk.tsx | no (<=20 %) |  | market_crash, growth |
| S060 | `pro_vox_receipt` | Bill prints line by line, one row highlighted, red bar | pro/VoxDesk.tsx | no (<=20 %) |  | budget, money |
| S061 | `pro_vox_rank` | Redaction bars grow, biggest turns red + stamp | pro/VoxDesk.tsx | no (<=20 %) |  | rank |
| S062 | `pro_vox_strike` | A word is crossed out, the real word types in | pro/VoxDesk.tsx | no (<=20 %) |  | sanctions_ban, **myth** |
| S063 | `pro_redacted` | Classified file: rows unblack one by one, stamp | pro/CreatorStyles.tsx | no (<=20 %) |  | **secret**, investigation |
| S064 | `pro_text_match_cut` | Locked highlighted phrase while pages flash behind / word morphs | pro/CutStyles.tsx + PagesMatchCut.tsx | no (<=20 %) |  | repeated_word, myth, reveal |
| S065 | `pro_kinetic` | Kinetic type lines | pro/index.tsx | no (<=20 %) |  | reveal |
| S066 | `pro_chapter` | Chapter card (long videos) | pro/index.tsx | no (<=20 %) |  | **chapter** |
| S067 | `pro_list` | '3 reasons' list | pro/index.tsx | no (<=20 %) |  | what_to_do, list |
| S068 | `cinematic_board` | One camera glides over a board of photos, cards, maps, big numbers; hits on the word | .claude/skills/cinematic-film | yes | yes | story |
| S069 | `cinematic_map` | Board map with routes drawn on the word (official India via make_map.py) | .claude/skills/cinematic-film | yes |  | place |
| S070 | `kaz_photo` | B&W still with one accent colour, push-in / frame pull | .claude/skills/kaz-documentary-2 | yes | yes | history, story |
| S071 | `kaz_cutout` | Real person cut-out with shadow + white outline | .claude/skills/kaz-documentary-2 | yes |  | quote, person, story |
| S072 | `kaz_article` | Torn-paper article: serif paragraph inks in, highlighter, photo strip | .claude/skills/kaz-documentary-2 | yes |  | news, story |
| S073 | `kaz_year_stamp` | Big year with red underline | .claude/skills/kaz-documentary-2 | no (<=20 %) |  | timeline |
| S074 | `kaz_title` | Title card over faded photo | .claude/skills/kaz-documentary-2 | yes |  | chapter |
| S075 | `animated_chart` | Bars that become a line, exact values | .claude/skills/animated-chart | no (<=20 %) |  | growth |
| S076 | `title_sequence_3d` | Three.js 3D opener | .claude/skills/title-sequence-3d | no (<=20 %) | yes | chapter |
| S077 | `pro_cutout` | Cut-out subject with big text behind it over a background photo | pro/index.tsx | yes | yes | person |
| S078 | `pro_stat` | Big number count-up with context line and progress bar over a photo | pro/index.tsx | yes |  | number |
| S079 | `pro_vox` | Vox layer stack over real footage: torn-paper strips, masked type, marker circle, threads, counter, stamp | pro/VoxSkill.tsx | yes | yes | brain, reveal, story |
| S080 | `pro_callout` | Shot freezes, red circle draws round the target, arrow + label ('look at THIS') | pro/SharpStyles.tsx | yes |  | **look_at_this**, question |
| S081 | `pro_glitch` | RGB-split glitch slices over the picture, text slams in (0.8-1.8 s twist) | pro/SharpStyles.tsx | yes |  | reveal |
| S082 | `pro_codeword` | Padlock pops in and locks, key phrase lands under it, steps slide in | pro/PhoneStyles.tsx | no (<=20 %) |  | security |
| S083 | `manim_bar_chart` | Manim bars grow with values | engines/manim/scenes.py DataBarChartScene | no (<=20 %) |  | growth |
| S084 | `manim_network_flow` | Manim nodes + flowing edges | engines/manim/scenes.py NetworkFlowScene | no (<=20 %) |  | ai_pipeline, network |
| S085 | `manim_timeline` | Manim timeline reveals events | engines/manim/scenes.py TimelineRevealScene | no (<=20 %) |  | timeline |
| S086 | `manim_key_takeaway` | Manim key-takeaway card | engines/manim/scenes.py KeyTakeawayScene | no (<=20 %) |  | **takeaway** |
| S087 | `manim_lung_soot` | Manim lungs filling with soot (health) | engines/manim/scenes.py ForensicLungSootScene | no (<=20 %) |  | health |
| S088 | `ffmpeg_photo_pan` | Ken Burns pan over a photo (+ source credit) | engines/ffmpeg photo_pan | yes |  | story |
| S089 | `ffmpeg_raw_clip` | Real clip trimmed, blur-pad for wide news footage | engines/ffmpeg raw_clip | yes |  | story |
| S090 | `map_flyover_3d` | MapLibre 3D flyover with markers and route (dark / voyager / positron) | engines/map/render_map.mjs | yes | yes | place, space, travel |
| S091 | `tool_threejs_globe` | Real-texture 3D Earth, satellites / orbits, DOM overlays | tools/spacex_space_dc (Three.js) | yes | yes | place, infra, space |
| S092 | `me_01_button_player` | Button turns into a video player | .claude/skills/motion-effects #01 | no (<=20 %) |  | launch |
| S093 | `me_02_search_results` | Search bar types, results cascade | .claude/skills/motion-effects #02 | no (<=20 %) |  | ai_chat, app_flow |
| S094 | `me_03_card_workspace` | Small card expands into the whole app | .claude/skills/motion-effects #03 | no (<=20 %) |  | app_flow, launch |
| S095 | `me_04_tabs_panels` | Tabs switch panels: compare plans / options | .claude/skills/motion-effects #04 | no (<=20 %) |  | compare |
| S096 | `me_05_chart_morph` | Bar chart morphs into a line | .claude/skills/motion-effects #05 | no (<=20 %) |  | market_crash, growth |
| S097 | `me_06_dashboard_zoom` | Dashboard, camera zooms into the one KPI | .claude/skills/motion-effects #06 | no (<=20 %) |  | growth |
| S098 | `me_07_spring_stack` | Cards spring in one after another | .claude/skills/motion-effects #07 | no (<=20 %) |  | roadmap, list |
| S099 | `me_08_magnetic_dock` | Dock of tool icons magnifying | .claude/skills/motion-effects #08 | no (<=20 %) |  | **tools** |
| S100 | `me_09_masked_type` | Word rises out of a mask | .claude/skills/motion-effects #09 | no (<=20 %) |  | reveal |
| S101 | `me_10_elastic_type` | Elastic title card | .claude/skills/motion-effects #10 | no (<=20 %) |  | chapter |
| S102 | `me_11_text_layout` | Headline flows into a layout | .claude/skills/motion-effects #11 | no (<=20 %) |  | news |
| S103 | `me_12_image_reveal` | Photo revealed through a shape / wipe | .claude/skills/motion-effects #12 | yes | yes | launch, reveal |
| S104 | `me_13_perspective_shift` | Layers of a stack fan out in 3D | .claude/skills/motion-effects #13 | no (<=20 %) |  | ai_pipeline, engineering |
| S105 | `me_14_glass_focus` | Glass panel isolates the one line that matters | .claude/skills/motion-effects #14 | yes |  | look_at_this |
| S106 | `me_15_flowing_paths` | Paths flow from one source to many outputs | .claude/skills/motion-effects #15 | no (<=20 %) |  | supply_chain, ai_pipeline |
| S107 | `me_16_particle_logo` | Particles form a mark (end card) | .claude/skills/motion-effects #16 | no (<=20 %) |  | cta |
| S108 | `vx_kinetic_statement` | Torn-paper strip with 3 lines of bold condensed type | .claude/skills/vox-explainer | no (<=20 %) |  | myth, takeaway |
| S109 | `vx_paper_cards` | Torn-edge cards (logos, products, quotes) drop in | .claude/skills/vox-explainer | yes |  | quote, list |
| S110 | `vx_before_after` | Same card, date chip flips (change over time) | .claude/skills/vox-explainer | yes |  | then_now |
| S111 | `vx_label_callout` | Marker circle draws, then a label | .claude/skills/vox-explainer | yes |  | look_at_this, question |
| S112 | `vx_counter` | Counter that grows, built in code | .claude/skills/vox-explainer | no (<=20 %) |  | number |
| S113 | `vx_grid` | Many identical tiles, then one breaks the pattern | .claude/skills/vox-explainer | no (<=20 %) |  | **pattern_break** |
| S114 | `chart_counter` | Number counts up, exact value | .claude/skills/animated-chart | no (<=20 %) |  | growth, number |
| S115 | `chart_before_after` | Before / after bars | .claude/skills/animated-chart | no (<=20 %) |  | speed_test |
| S116 | `cinematic_wall` | Evidence wall: prints, torn clippings, stamps, red string | .claude/skills/cinematic-film look=wall | yes | yes | secret, investigation, story |
| S117 | `cinematic_studio` | Clean studio board: product / founder cards, big numbers | .claude/skills/cinematic-film look=studio | yes | yes | story |
| S118 | `cinematic_blueprint` | Blueprint board: diagrams, pen marks, counters | .claude/skills/cinematic-film look=blueprint | yes |  | engineering |
| S119 | `cinematic_night` | Night board: screenshots, big type, routes (not for the hook: dark) | .claude/skills/cinematic-film look=night | yes |  | space |
| S120 | `cinematic_ledger` | Ledger or document slams down, one entry marked, verdict stamp | .claude/skills/cinematic-film Ledger / PaperDoc / Stamp | yes |  | money |
| S121 | `kaz_card` | Paper / grid / dark pivot card | .claude/skills/kaz-documentary-2 | no (<=20 %) |  | takeaway |
| S122 | `kaz_question` | Centred question card on graph paper | .claude/skills/kaz-documentary-2 center=true | no (<=20 %) |  | question |
| S123 | `fs_deep_dive_3d` | 3D 'what happens if' body / science explainer | skill faceless-shorts: Deep Dive 3D | no (<=20 %) | yes | health, science, **what_if** |
| S124 | `fs_night_file_3d` | 3D unsolved mystery / true crime look | skill faceless-shorts: Night File 3D | no (<=20 %) | yes | investigation |
| S125 | `fs_inside_out` | Flat 2D x-ray explainer (what's inside) | skill faceless-shorts: Inside Out | no (<=20 %) |  | dna, health, engineering |
| S126 | `fs_stick_story` | Stick-figure 'what would you do' survival steps | skill faceless-shorts: Stick Story | no (<=20 %) |  | **what_to_do** |
| S127 | `fs_paper_atlas` | Cut-paper history with maps | skill faceless-shorts: Paper Atlas | yes |  | place, history |
| S128 | `fs_tall_tale_3d` | Funny true story, flat cartoon people in a sunny 3D world | skill faceless-shorts: Tall Tale 3D | no (<=20 %) |  | comedy |
| S129 | `hook_title` (imported, fallback only) | Big hook title over a photo / clip | templates/HookTitle.tsx | yes | yes | hook only |
| S130 | `editorial_headline` (imported, fallback only) | Editorial headline over a photo | templates/EditorialHeadline.tsx | yes |  | news |
| S131 | `metric_counter` (imported, fallback only) | Animated metric counter | templates/MetricCounter.tsx | no (<=20 %) |  | number |
| S132 | `parallax_showcase` (imported, fallback only) | Layered parallax photo showcase | templates/ParallaxShowcase.tsx | yes |  | story |
| S133 | `quote_card` (imported, fallback only) | Quote card with portrait | templates/QuoteCard.tsx | yes |  | quote |
| S134 | `split_compare` (imported, fallback only) | Split-screen photo comparison | templates/SplitCompare.tsx | yes |  | compare |
| S135 | `spotlight_evidence` (imported, fallback only) | Forensic Spotlight Evidence template | templates/SpotlightEvidence.tsx | yes |  | investigation |
| S136 | `vox_collage` (imported, fallback only) | True Vox / Johnny Harris Editorial Paper-Collage Cutout | templates/VoxPaperCollage.tsx | yes |  | story |
| S137 | `vox_lung_autopsy` (imported, fallback only) | Full-Screen Vox Medical-Journal SVG Anatomical Cross-Section (9:16 native) | templates/VoxLungAutopsy.tsx | no (<=20 %) |  | **health** |
| S138 | `vox_detective_board` (imported, fallback only) | Johnny Harris / Vox Corkboard Red-String Evidence Web | templates/VoxDetectiveBoard.tsx | yes |  | **investigation** |
| S139 | `vox_fast_flash` (imported, fallback only) | Rapid-Fire High-Retention Visual Cut (2-3s beat) | templates/VoxFastCutFlash.tsx | yes | yes | repeated_word |
| S140 | `vox_color_band` (imported, fallback only) | Ref 01 & Ref 02 — Monochrome Archival Cutouts + Bold Solid Color Band Diorama | templates/VoxColorBandDiorama.tsx | yes | yes | person |
| S141 | `vox_grid_portrait` (imported, fallback only) | Lincoln Assassination Editorial Style | templates/VoxGridPortraitReveal.tsx | yes |  | person |
| S142 | `vox_data_chart` (imported, fallback only) | Tactile Paper Area Chart + Floating Dark Metric Callout Cards + Hand-Drawn Red Circle | templates/VoxDataChartReveal.tsx | yes |  | growth |
| S143 | `vox_red_circle_news` (imported, fallback only) | Salk Polio Vaccine Editorial Layout | templates/VoxRedCircleNewspaper.tsx | yes |  | news |
| S144 | `vox_sticker_collage` (imported, fallback only) | Bold Color-Blocked Mixed-Media White-Sticker Diorama | templates/VoxStickerCollageStack.tsx | yes | yes | person |
| S145 | `vox_timeline_scroll` (imported, fallback only) | Ref 05 & Ref 09 — Chronological Archival Ink Timeline with Popping Polaroid Cutouts | templates/VoxTimelineScroll.tsx | yes |  | timeline, history |
| S146 | `vox_population_grid` (imported, fallback only) | Vox Population / Scale Pictogram Matrix | templates/VoxPopulationGrid.tsx | no (<=20 %) |  | per_person |
| S147 | `vox_concentric_hierarchy` (imported, fallback only) | Vox Concentric Power / Hierarchy Network | templates/VoxConcentricHierarchy.tsx | no (<=20 %) |  | hierarchy |
| S148 | `vox_comparison_matrix` (imported, fallback only) | Vox Hand-Drawn Red-Ruled Comparison Matrix Grid (3 rows x 2 columns) | templates/VoxComparisonMatrix.tsx | no (<=20 %) |  | pros_cons, compare |
| S149 | `iman_orbit_pills` (imported, fallback only) | Ref 20 & Ref 21 — Iman Gadzhi Dark Glow + Rotating Dashed Orbit Ring + Neon Callout Pills | templates/ImanOrbitPills.tsx | no (<=20 %) |  | list |
| S150 | `iman_icon_vs_grid` (imported, fallback only) | Iman Gadzhi Red Cross (✕) vs Green Check (✓) Floating Tile Comparison | templates/ImanIconVsGrid.tsx | no (<=20 %) |  | **pros_cons**, compare |
| S151 | `iman_glass_network` (imported, fallback only) | Frosted Glass Floating UI Network + Horizontal Light Beam + Spinning Vector Gears | templates/ImanGlassNetwork.tsx | no (<=20 %) |  | ai_pipeline |
| S152 | `iman_3d_stage` (imported, fallback only) | Ref 22 & Ref 23 — Iman Gadzhi 3D Perspective Stage (2 Modes) | templates/Iman3DPerspectiveStage.tsx | yes |  | person |
| S153 | `vox_org_tree` (imported, fallback only) | Johnny Harris Curved Dashed-Line Org Chart & Diamond Medallion Hierarchy | templates/VoxOrgTree.tsx | no (<=20 %) |  | **hierarchy** |
| S154 | `vox_geo_battle_map` (imported, fallback only) | Johnny Harris Historical Geopolitical Territory & Octagon Medallion Map | templates/VoxGeoOctagonMap.tsx | no (<=20 %) |  | place, **war** |
| S155 | `vox_parchment_explainer` (imported, fallback only) | Illustrated Vintage Parchment Visual-Explainer Board | templates/VoxParchmentExplainer.tsx | no (<=20 %) |  | history |
| S156 | `doc_classified_dossier` (imported, fallback only) | Classified Redacted Dossier & Highlighter Reveal (LEMMiNO / NYT style) | templates/DocClassifiedDossier.tsx | no (<=20 %) |  | secret |
| S157 | `fin_crash_terminal` (imported, fallback only) | Dark Financial Terminal & Crash/Boom Graph (MagnatesMedia / Bloomberg style) | templates/FinCrashTerminal.tsx | no (<=20 %) |  | **market_crash** |
| S158 | `ui_kinetic_phone` (imported, fallback only) | 3D Floating Smartphone with Live Photo/EXIF Evidence Screen & Kinetic Alert Cards | templates/UiKineticPhone.tsx | yes |  | scam_call, surveillance, app_flow |
| S159 | `tech_blueprint_cutaway` (imported, fallback only) | Architectural Blueprint & X-Ray Technical Cutaway (Neo / Real Engineering style) | templates/TechBlueprintCutaway.tsx | no (<=20 %) |  | infra, **engineering** |
| S160 | `swiss_kinetic_stamp` (imported, fallback only) | Bold Swiss Kinetic Typography & High-Contrast Editorial Stamp (Vox Fast Hook / Keynote) | templates/SwissKineticStamp.tsx | no (<=20 %) | yes | reveal |
| S161 | `riso_halftone_collage` (imported, fallback only) | Risograph Halftone Zine & Torn-Paper Collage (Vox Darkroom / Editorial Print) | templates/RisoHalftoneCollage.tsx | yes |  | history, story |
| S162 | `iso_money_flow` (imported, fallback only) | 3D Isometric Money-Flow & Supply-Chain Network (Fern / ColdFusion / Wendover style) | templates/IsoMoneyFlow.tsx | no (<=20 %) |  | money, **supply_chain** |
| S163 | `flat_vector_orbital` (imported, fallback only) | Kurzgesagt-Inspired Atmospheric Flat Vector Explainer | templates/FlatVectorOrbital.tsx | no (<=20 %) |  | space, science |
| S164 | `kinetic_text_wall_cutout` (imported, fallback only) | Repeating Kinetic Text Wall Behind Bottom-Anchored Cutout Portrait | templates/KineticTextWallCutout.tsx | yes | yes | repeated_word, number, accused, reveal |
| S165 | `macro_portal_match_cut` (imported, fallback only) | Macro Iris / Portal Match-Cut & Hollow Outlined Script Title | templates/MacroPortalMatchCut.tsx | yes | yes | reveal |
| S166 | `blue_hub_verified_nodes` (imported, fallback only) | Electric-Blue Minimalist Hub-and-Spoke Verified Node Card | templates/BlueHubVerifiedNodes.tsx | no (<=20 %) |  | ai_pipeline, network |
| S167 | `crimson_puppeteer_noir` (imported, fallback only) | Crimson Noir Puppeteer / Shadow-Control Documentary Title | templates/CrimsonPuppeteerNoir.tsx | yes |  | accused |
| S168 | `text_behind_subject_accused` (imported, fallback only) | Text-Behind-Subject Depth Sandwich + Red Censor Tape + Pointing Cutout Hands | templates/TextBehindSubjectAccused.tsx | yes | yes | **accused** |
| S169 | `cctv_target_hud` (imported, fallback only) | Surveillance CCTV & Target-Lock HUD | templates/CctvTargetHud.tsx | yes |  | **surveillance** |
| S170 | `chalkboard_sketch` (imported, fallback only) | Dark Slate Chalkboard Sketch-Note Explainer (Veritasium / Education) | templates/ChalkboardSketchNote.tsx | no (<=20 %) |  | **science** |
| S171 | `vhs_crt_broadcast` (imported, fallback only) | Vintage CRT / VHS Archival Broadcast Monitor (1980s–90s History) | templates/VhsCrtBroadcast.tsx | yes |  | then_now, timeline, **history** |
| S172 | `split_wipe_slider` (imported, fallback only) | Split-Screen Before/After Wipe Slider | templates/SplitWipeSlider.tsx | yes |  | then_now |
| S173 | `wiretap_audio_wave` (imported, fallback only) | Forensic Wiretap Audio Waveform & Call Intercept Visualizer | templates/WiretapAudioWave.tsx | no (<=20 %) |  | scam_call, **recording** |
| S174 | `card_deck_3d` (imported, fallback only) | 3D Floating Evidence / Case-Study Card Deck | templates/CardDeck3D.tsx | yes |  | investigation, list |
| S175 | `editorial_magazine_cover` (imported, fallback only) | Bold Editorial Magazine Cover Profile (TIME / Wired Style) | templates/EditorialMagazineCover.tsx | yes | yes | person, cinema |
| S176 | `cinema_boxoffice_marquee` (imported, fallback only) | Cinema / Tollywood Box-Office Marquee & Gold Award Spotlight | templates/CinemaBoxOfficeMarquee.tsx | yes |  | **cinema** |
| S177 | `comic_action_panels` (imported, fallback only) | Pop-Art Comic Book / Manga Multi-Panel Action Split | templates/ComicActionPanels.tsx | yes |  | war |
| S178 | `music_vinyl_player` (imported, fallback only) | Music Track Vinyl Spin & Synced Lyric Visualizer | templates/MusicVinylPlayer.tsx | no (<=20 %) |  | **music** |
| S179 | `arcade_gaming_hud` (imported, fallback only) | Retro Arcade / Synthwave Gaming HUD & Boss Health Bar | templates/ArcadeGamingHud.tsx | no (<=20 %) |  | gaming |
| S180 | `pastel_bento_showcase` (imported, fallback only) | Playful Pastel Bento Grid & Tactile App-Launch UI | templates/PastelBentoShowcase.tsx | no (<=20 %) |  | app_flow, launch |
| S181 | `sports_versus_clash` (imported, fallback only) | Live Sports Stadium Versus Clash & Stat Bars | templates/SportsVersusClash.tsx | yes |  | **sports** |
| S182 | `travel_boarding_postcard` (imported, fallback only) | Sun-Drenched Travel Boarding Pass & Scrapbook Postcard | templates/TravelBoardingPostcard.tsx | yes |  | **travel** |
| S183 | `comedy_reaction_burst` (imported, fallback only) | Viral Comedy / Commentary Reaction Pop-Up & Sunburst Sticker Burst | templates/ComedyReactionBurst.tsx | no (<=20 %) |  | **comedy** |
| S184 | `pol_parliament_hemicycle` (imported, fallback only) | Parliament Seat Hemicycle & Majority Threshold Arc | templates/PolParliamentHemicycle.tsx | no (<=20 %) |  | election |
| S185 | `pol_election_swing` (imported, fallback only) | Election Night Vote-Share Swingometer | templates/PolElectionSwing.tsx | no (<=20 %) |  | **election** |
| S186 | `pol_sanctions_embargo` (imported, fallback only) | Geopolitical Sanctions & Chokepoint Embargo Board | templates/PolSanctionsEmbargo.tsx | no (<=20 %) |  | **sanctions_ban** |
| S187 | `pol_policy_gazette` (imported, fallback only) | Official Gazette / G.O. Bill Amendment Clause | templates/PolPolicyGazette.tsx | no (<=20 %) |  | law |
| S188 | `pol_approval_tracker` (imported, fallback only) | Leader Approval Rating & Polling Trend Chart | templates/PolApprovalTracker.tsx | no (<=20 %) |  | election |
| S189 | `pol_diplomatic_summit` (imported, fallback only) | Bilateral Diplomatic Summit & Treaty Seal Card | templates/PolDiplomaticSummit.tsx | yes |  | **deal_summit** |
| S190 | `pol_budget_treemap` (imported, fallback only) | National Budget & Treasury Allocation Treemap | templates/PolBudgetTreemap.tsx | no (<=20 %) |  | **budget** |
| S191 | `pol_breaking_newsroom` (imported, fallback only) | Live Political Crisis Breaking Newsroom Chyron | templates/PolBreakingNewsroom.tsx | yes |  | news |
| S192 | `pol_ideology_compass` (imported, fallback only) | 2D Political Compass & Ideological Shift Plot | templates/PolIdeologyCompass.tsx | no (<=20 %) |  | election |
| S193 | `pol_alliance_radar` (imported, fallback only) | Global Alliance Bloc Sonar Radar | templates/PolAllianceRadar.tsx | no (<=20 %) |  | deal_summit |
| S194 | `sci_hologram_hud` (imported, fallback only) | Cyan 3D Hologram Wireframe & JARVIS Telemetry HUD | templates/SciHologramHud.tsx | no (<=20 %) |  | robot |
| S195 | `sci_cyberpunk_glitch` (imported, fallback only) | Cyberpunk Acid-Yellow & Magenta Glitch Terminal | templates/SciCyberpunkGlitch.tsx | no (<=20 %) |  | security, code |
| S196 | `sci_starship_orbit` (imported, fallback only) | Deep Space Starship Orbital Transfer HUD | templates/SciStarshipOrbit.tsx | no (<=20 %) |  | space |
| S197 | `sci_neural_synapse` (imported, fallback only) | AI Neural Network & Synaptic Layer Pulse Visualizer | templates/SciNeuralSynapse.tsx | no (<=20 %) |  | brain, network |
| S198 | `sci_quantum_bloch` (imported, fallback only) | Quantum Qubit Bloch Sphere & Superposition Wave | templates/SciQuantumBloch.tsx | no (<=20 %) |  | quantum |
| S199 | `sci_dna_crispr` (imported, fallback only) | Biotech DNA Double-Helix & CRISPR Gene-Edit Scanner | templates/SciDnaCrispr.tsx | no (<=20 %) |  | **dna** |
| S200 | `sci_spacetime_well` (imported, fallback only) | Relativistic Spacetime Gravity Well & Black Hole Horizon | templates/SciSpacetimeWell.tsx | no (<=20 %) |  | space |
| S201 | `sci_amber_mainframe` (imported, fallback only) | Retro-Futuristic Alien/Blade-Runner Amber Phosphor Console | templates/SciAmberMainframe.tsx | no (<=20 %) |  | code |
| S202 | `sci_multiverse_nexus` (imported, fallback only) | Multiverse Sacred Timeline & Nexus Branching Monitor | templates/SciMultiverseNexus.tsx | no (<=20 %) |  | what_if |
| S203 | `sci_mecha_visor` (imported, fallback only) | Mecha / Exo-Suit Helmet Visor & Power-Core HUD | templates/SciMechaVisor.tsx | no (<=20 %) |  | robot |
| S204 | `doc_territory_glow_map` (imported, fallback only) | Ref 83 & Ref 96 — Glowing Regional Territory Map + Optional Circular Portrait Medallion | templates/DocTerritoryGlowMap.tsx | yes |  | place |
| S205 | `doc_constitution_dark_article` (imported, fallback only) | Dark Archival Constitution / Legal Statute Page with Neon-Yellow Highlighter Sweep | templates/DocConstitutionArticle.tsx | no (<=20 %) |  | **law** |
| S206 | `vox_clay_platform_ratio` (imported, fallback only) | Warm Matte-Cream 3D Clay Pedestals Comparing Crowd Size vs Seat Blocks | templates/VoxClayPlatformRatio.tsx | no (<=20 %) |  | compare |
| S207 | `vox_split_lock_vs_bars` (imported, fallback only) | Warm Graph-Paper Split: Locked Dot-Hemicycle + Padlock vs Two-Bar Growth Chart | templates/VoxSplitLockVsBars.tsx | no (<=20 %) |  | compare |
| S208 | `doc_gazette_popout_clauses` (imported, fallback only) | Ref 87 & Ref 88 — Blurred Gazette Backdrop with Pop-Out Dual Framed Legal Clauses & Highlighter Sweep | templates/DocGazettePopoutClauses.tsx | yes |  | law |
| S209 | `doc_dark_news_quote_inset` (imported, fallback only) | Dark Newspaper Editorial Headline + Highlighted Quote Card + Large Framed Photo | templates/DocDarkNewsQuoteInset.tsx | yes |  | quote, news |
| S210 | `pol_state_constituency_map` (imported, fallback only) | Dark Atmospheric State Constituency Map | templates/PolStateConstituencyMap.tsx | no (<=20 %) |  | election, place |
| S211 | `doc_torn_paper_scroll_reveal` (imported, fallback only) | Top B&W Institutional Photo + Rising Torn-Paper Body Copy with Amber Word Highlighter | templates/DocTornPaperScrollReveal.tsx | yes |  | news, story |
| S212 | `doc_redhead_money_collage` (imported, fallback only) | Dark Horizontal-Scanline Noir Collage | templates/DocRedheadMoneyCollage.tsx | yes |  | money |
| S213 | `vox_dark_glow_curve` (imported, fallback only) | Pitch-Dark Luminous Gradient Bell Curve with Peak & Tail Threshold Callouts | templates/VoxDarkGlowCurve.tsx | no (<=20 %) |  | distribution |
| S214 | `ui_dark_phase_roadmap` (imported, fallback only) | Sleek Obsidian Frosted-Glass Phase Roadmap Cards with Glowing Emerald LIVE Pills | templates/UiDarkPhaseRoadmap.tsx | no (<=20 %) |  | **roadmap** |
| S215 | `vox_cream_state_figures` (imported, fallback only) | Warm Cream Explainer Canvas with Numbered Step Badges | templates/VoxCreamStateFigures.tsx | no (<=20 %) |  | roadmap, what_to_do |
| S216 | `doc_web_footage_card` (imported, fallback only) | Framed Web / News Broadcast Footage & Uncropped Website Capture Card | templates/DocWebFootageCard.tsx | yes |  | news |
| S217 | `pro_vox_article` | Exact Vox news article: warm crumpled tan parchment, crimson date badge, direct-on-paper serif headline + yellow marker sweep + outlined photo (9:16 & 16:9) | pro/ViralStyles.tsx (W7G_ZIZEdio) | yes | yes | **news** |
| S218 | `pro_scroll_number` | Vertical odometer scrolling digits with expo-out inertia and specular Light Sweep | pro/ViralStyles.tsx | yes | yes | **money**, **number** |
| S219 | `pro_faceless_hero` | Faceless steady character on dark studio backlight, unobstructed top word + crimson cross, floating stat badges + Light Sweep | pro/ViralStyles.tsx (Dd_eEa_snT4) | yes | yes | **person** |
| S220 | `pro_minimal_reel` | Viral minimal reel: clean white/dark studio + sunlit window shadow, monochrome hero in bold circle with concentric orbital ring + Light Sweep | pro/ViralStyles.tsx (MJHpo7pOaLg) | yes | yes | **reveal** |
| S221 | `pro_bento_grid` | Glassmorphism 2x2 spec dashboard + hero tile with sequential spotlight focus | pro/TechStyles.tsx | yes | yes | ai_pipeline |
| S222 | `pro_xray_scan` | Glowing laser scan bar wiping across a photo to reveal a blueprint cutaway + callout pins | pro/TechStyles.tsx | yes | yes | ai_pipeline |
| S223 | `pro_text_portal` | Live footage playing inside a giant bold keyword that zooms through into full-bleed video | pro/TechStyles.tsx | yes | yes | reveal |
| S224 | `pro_match_cut` | Focal-point locked visual/iris/split match-cut with accelerating rhythm | pro/MatchCut.tsx | yes | yes | list |
| S225 | `pro_minimal_char` | Character pop-out minimal: light grid studio + diagonal light beams + solid rounded box with cutout person breaking out the top | pro/ViralStyles.tsx (MJHpo7pOaLg #2) | yes | yes | person |
| S226 | `pro_minimal_text` | Text-centered minimal reel: white studio + sunlit window shadow + giant italic outlined watermark + mixed-weight highlight | pro/ViralStyles.tsx (MJHpo7pOaLg #3) | no (<=20 %) | yes | reveal |
| S227 | `pro_reel_fan` | 3 fanned vertical viral cards springing out under a glowing top counter | pro/ViralStyles.tsx (MJHpo7pOaLg) | yes | yes | **rank** |
| S228 | `pro_minimal_bullets` | White studio + window shadow + framed hero card + staggered diamond-bullet breakdown | pro/ViralStyles.tsx (MJHpo7pOaLg) | yes |  | list |
| S229 | `pro_glow_chapter` | Dark vignette + giant metallic #1/#2/#3 behind + neon-glowing section title | pro/ViralStyles.tsx (MJHpo7pOaLg) | no (<=20 %) |  | list |
| S230 | `pro_iman_grid_card` | Iman Gadzhi pure black fine-grid studio + floating 3D-tilted card/artifact + Light Sweep | pro/ViralStyles.tsx (Dd_eEa_snT4) | yes | yes | ai_pipeline |
| S231 | `pro_iman_arc_word` | Iman Gadzhi moody dark scene + giant editorial serif word + animated hand-drawn white swoosh arc | pro/ViralStyles.tsx (Dd_eEa_snT4) | yes | yes | reveal |
| S232 | `pro_liar_file` | Liar file: flat colour worlds with rays, die-cut photos, extruded Anton word behind the subject, growing Pinocchio nose, 2 s shots (AI agents lied Short) | pro/LiarFile.tsx | yes | yes | reveal |
| S233 | `pro_case_file` | AI CASE FILE: bright paper + halftone, sticker cut-out photos, giant Anton keyword behind, US map arc, stamps, tags, bet slips, typing bubbles (one shot per scene, Grok lawsuit Short) | pro/CaseFile.tsx | yes | yes | reveal |
| S234 | `pro_ab_protocol` | Arthur Brooks 3D wireframe gravity-well funnel + pearlescent sphere + 6-node glowing ray arc + progress stepper + glowing inline serif caption | pro/ArthurBrooksStyles.tsx (@arthurcbrooks) | yes | yes | **space**, **ai_pipeline**, **network** |
| S235 | `pro_ab_orbital` | Arthur Brooks cosmic 3D tilted orbital ellipses + translucent glass sphere revealing 3 nested glowing sub-spheres + glowing serif caption | pro/ArthurBrooksStyles.tsx (@arthurcbrooks) | yes | yes | space, **brain**, **quantum** |
| S236 | `pro_ab_carousel` | Arthur Brooks warm off-white gallery canvas + mixed sans/italic-serif header + horizontal 4:5 photo-card carousel | pro/ArthurBrooksStyles.tsx (@arthurcbrooks) | yes | yes | **list**, story |
| S237 | `pro_ab_split_pill` | Arthur Brooks uncropped 16:9 cinema frame on midnight canvas + white pill-box hook banner + glowing inline serif lower-third | pro/ArthurBrooksStyles.tsx (@arthurcbrooks) | yes | yes | news, story |
| S238 | `pro_ab_matrix` | Arthur Brooks trim-path scientific dual-curve crossover chart with sweeping pearl orb + progress stepper + serif takeaway | pro/ArthurBrooksStyles.tsx (@arthurcbrooks) | yes | yes | growth, **distribution** |
| S239 | `pro_zh_desk_collage` | Overhead ivory graph-paper desk collage: scuffed mounted engraving, angled ledger, 4 dropping gold coins, brush title + yellow tape strips | pro/ZaneHoyerStyles.tsx (zanehoyer #/banking/1) | yes | yes | money |
| S240 | `pro_zh_split_portrait` | Ivory portrait sliced on diagonal white seam revealing double-exposure sky/biplane + hairline dial + dotted year timeline | pro/ZaneHoyerStyles.tsx (zanehoyer #/banking/2) | yes | yes | person |
| S241 | `pro_zh_dual_chart` | Editorial ivory dual-line chart (navy vs terracotta) with apricot inspection band, dashed ruler & navy delta pill badge | pro/ZaneHoyerStyles.tsx (zanehoyer #/banking/3) | yes | yes | **growth** |
| S242 | `pro_zh_torn_clipping` | Jagged torn newsprint clipping on grey backing with dotted crosshair grid, heavy masthead & dry-brush yellow marker sweep | pro/ZaneHoyerStyles.tsx (zanehoyer #/banking/4) | yes | yes | news |
| S243 | `pro_zh_sliced_diagram` | Eggshell museum anatomy diagram: 5 monochrome slices separating to reveal persimmon-orange cross-sections + alternating vertical leaders | pro/ZaneHoyerStyles.tsx (zanehoyer #/banking/5) | yes | yes | ai_pipeline |
| S244 | `pro_zh_two_careers` | Bone-paper Cartesian grid (2015-2025), dual coral/teal curves with sharp endpoint tickets + 2 monochrome commuter cutouts with coral/teal face masks | pro/ZaneHoyerStyles.tsx (zanehoyer #/banking/10) | yes | yes | **compare**, growth |
| S245 | `pro_zha_split_flag_map` | Oblique 3D navy/turquoise relief map, extruded country with gold border, red hollow pin + split flag badge & yacht wake | pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/1) | yes | yes | place |
| S246 | `pro_zha_night_outline` | Label-free dark-navy bathymetry ocean, volcanic island with moonlit ice caps & dual luminous electric-cyan coastline traces | pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/2) | yes | yes | place |
| S247 | `pro_zha_signal_lock` | Oblique dark monitor frame, petrol-teal aerial harbour map, tightening amber hexagon reticle, SIGNAL/ACQUIRED tab & CAM 04 | pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/3) | yes | yes | **security** |
| S248 | `pro_zha_dot_atlas` | Deep navy coordinate grid, magenta dot-matrix continent + hot-pink rim, interior node & bent leader line callout | pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/4) | yes | yes | place |
| S249 | `pro_zha_night_route` | Dark charcoal urban street grid & waterway, glowing amber street-snapped route, white arrow, hollow pin & TIME/DISTANCE cards | pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/5) | yes | yes | place |
| S250 | `pro_zha_island_hop` | Matte dark tilted grid, pale sage-mint extruded island chain, ivory rings & S-curved itinerary with 4 waypoint dots | pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/6) | yes | yes | place |
| S251 | `pro_zha_indigo_relief` | Gallery-white plinth with deep indigo/violet sculpted 3D relief islands & ultra-thin wide-tracked title | pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/7) | yes | yes | place |
| S252 | `pro_zha_synoptic_weather` | Monochrome dark slate synoptic weather chart, pale landmasses, spiraling isobar contours & glowing white L center disc | pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/8) | yes | yes | place |
| S253 | `pro_zha_relief_diorama` | Elevated 3/4 isometric travel-book diorama emerging from sage/powder-blue regional map with Seine, bridges & Eiffel Tower | pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/9) | yes | yes | place |
| S254 | `pro_zha_gold_peninsula` | Espresso-umber recessed sea base map, raised brushed-gold 3D relief peninsula + islands & champagne-gold serif labels | pro/ZaneHoyerAtlas.tsx (zanehoyer #/atlas/10) | yes | yes | place |
<!-- /style-table -->
