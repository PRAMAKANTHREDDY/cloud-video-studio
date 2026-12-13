# Style map: the best style for every script line (Dec 2026)

Ramakanth, 13 Dec 2026: *"find all the styles we have, map them: if it is part of the script then that style is
the best, so it should be used."*

The studio has about 90 Remotion templates, 12 skills and 3 cut styles, but plans kept landing on the same few
looks (full-bleed photo + sticker). `scripts/style_map.py` is now the single source of truth for **which style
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
Strict "warn" beats accept any photo-based style.

<!-- beat-table (python3 scripts/style_map.py --write-doc) -->
| Beat | How it is spotted | Best style | Fallbacks (in order) | make_video picks | Strict |
|---|---|---|---|---|---|
| `cta` | Ending: comment question, share, subscribe. కామెంట్, comment, సబ్స్క్రైబ్, సబ్‌స్క్రైబ్, subscribe, షేర్ | `pro_poll_ender` | `pro_cta`, `pro_share`, `pro_cutout_stage`, `pro_fullbleed`, `pro_footage_story` | share, fullbleed | yes |
| `repeated_word` | Same word said again and again / everyone is saying X. అందరూ అంటున్న, everyone is saying, ఎక్కడ చూసినా, everywhere | `pro_supercut` | `pro_text_match_cut`, `pro_montage`, `pro_post_stack` | montage | yes |
| `ai_chat` | Asking an AI / what the AI answered. chatgpt, చాట్జీపీటీ, చాట్‌జీపీటీ, చాట్ జీపీటీ, claude, క్లాడ్ | `pro_ai_chat` | `pro_typed`, `pro_cutout_stage` | typed | yes |
| `code` | Code, hacking, terminal, one command. code, కోడ్, hack, హ్యాక్, terminal, command | `pro_terminal` | `pro_typed`, `pro_cutout_stage`, `pro_footage_story`, `pro_window` | typed, window | yes |
| `quote` | A person says something (quote / according to). అన్నాడు, అన్నారు, అన్నది, అనిండు, అన్నడు, అంటున్నాడు + regex | `pro_quote` | `pro_vox_stage`, `pro_cutout_stage`, `pro_freeze_intro`, `kaz_cutout`, `pro_typed`, `pro_popout`, `pro_window` | typed, popout, window | yes |
| `news` | News, report, headline, official announcement, court (proof). news, న్యూస్, వార్త, report, రిపోర్ట్, headline | `pro_newspaper` | `pro_proof_headline`, `pro_news`, `kaz_article`, `pro_window`, `pro_post_stack`, `pro_typed` | window, typed | yes |
| `speed_test` | A measured race: X is N times faster than Y.  + regex | `pro_benchmark` | `pro_versus`, `pro_slider` | versus, slider | yes |
| `then_now` | Then vs now, before vs after.  + regex | `pro_then_now` | `pro_slider`, `pro_timeline_scrub`, `pro_versus` | slider, versus | yes |
| `compare` | A vs B comparison. vs, versus, వర్సెస్, ~కంటే, than, compared | `pro_versus` | `pro_slider`, `pro_compare`, `pro_cutout_stage`, `pro_editorial_serif` | versus, slider | yes |
| `rank` | Biggest / top / number one / ranking. biggest, అతిపెద్ద, అతి పెద్ద, largest, top, టాప్ | `pro_vox_rank` | `pro_rank`, `pro_cutout_stage`, `pro_number_stack`, `pro_cards`, `pro_stat_card` | rank, cards, stat | yes |
| `growth` | Something rising / falling over time. పెరిగింది, పెరుగుతున్న, పెరిగిన, పెరుగుతుంది, పెరిగినయ్, డబుల్ | `pro_vox_line` | `animated_chart`, `pro_ticker`, `pro_cutout_stage`, `pro_stat_card` | ticker, stat | yes |
| `money` | Money, cost, price, salary, funding. ₹, $, రూపాయ, డాలర్, dollar, rupee | `pro_cutout_stage` | `pro_vox_receipt`, `pro_vox_stack`, `pro_stat_card`, `pro_ticker`, `pro_stat_slam` | stat, ticker | yes |
| `timeline` | A year or date, 'N years ago'. సంవత్సరం, సంవత్సరాల, ఏళ్ల క్రితం, ఏండ్ల క్రితం, ఏళ్ళ క్రితం, years ago + regex | `pro_timeline_scrub` | `pro_timeline`, `kaz_year_stamp`, `pro_archive_collage`, `pro_cutout_stage`, `pro_cards`, `pro_fullbleed` | cards, fullbleed | yes |
| `number` | A number / stat said in the line.  + regex | `pro_cutout_stage` | `pro_stat_slam`, `pro_stat_card`, `pro_number_stack`, `pro_vox_isotype`, `pro_ticker`, `pro_popout` | stat, popout | yes |
| `place` | A country, state, city, distance or route. india, ఇండియా, భారత, china, చైనా, america | `pro_map` | `pro_atlas_zoom`, `pro_vox_flagmap`, `cinematic_map` | map | yes |
| `person` | Introduces a person / company founder. ceo, సీఈఓ, founder, ఫౌండర్, scientist, శాస్త్రవేత్త | `pro_freeze_intro` | `pro_cutout_stage`, `pro_popout`, `kaz_cutout`, `pro_vox_stage`, `pro_cards`, `pro_fullbleed` | popout, cards, fullbleed | yes |
| `infra` | Big physical scale: cables, rockets, satellites, data centres, ships. cable, కేబుల్, satellite, శాటిలైట్, ఉపగ్రహ, rocket | `pro_paper_diorama` | `pro_vox_stage`, `pro_cutout_stage`, `pro_footage_story`, `pro_popout`, `pro_fullbleed` | popout, fullbleed | yes |
| `gaming` | Games, retro tech, consoles. game, గేమ్, gaming, గేమింగ్, retro, 8-bit | `pro_pixel` | `pro_cutout_stage`, `pro_footage_story`, `pro_popout`, `pro_fullbleed` | popout, fullbleed | yes |
| `secret` | Secret, classified, leaked, hidden. secret, రహస్య, సీక్రెట్, classified, hidden, దాచిపెట్ట | `pro_redacted` | `pro_mystery`, `pro_cutout_stage`, `pro_newspaper`, `pro_fullbleed` | mystery, fullbleed | yes |
| `myth` | Correcting a belief: not X, it's Y. అనుకుంటే పొరపాటే, myth, మిత్, it's not, it is not, నిజం కాదు + regex | `pro_vox_strike` | `pro_text_match_cut`, `pro_cutout_stage`, `pro_typed` | typed | yes |
| `scam_call` | A phone call / OTP / voice scam. ఫోన్ కాల్, phone call, కాల్ వస్తది, కాల్ చేసి, otp, ఓటీపీ | `pro_phone` | `pro_voiceclone`, `pro_cutout_stage` | phone | yes |
| `scam_payment` | Money transfer / UPI scam. upi, యూపీఐ, పేమెంట్, payment, transfer చే, ట్రాన్స్‌ఫర్ | `pro_payment` | `pro_cutout_stage` | payment | yes |
| `ai_pipeline` | How an AI / system works, step by step. ఎలా పని చేస్త, ఎలా పనిచేస్త, how it works, how does, step by step, స్టెప్ | `pro_node_flow` | `pro_app_flow`, `pro_cutout_stage`, `pro_window`, `pro_cards` | window, cards | yes |
| `network` | Internet, networks, data moving. internet, ఇంటర్నెట్, network, నెట్‌వర్క్, నెట్వర్క్, connected | `pro_particle_network` | `pro_node_flow`, `pro_cutout_stage`, `pro_fullbleed` | fullbleed | yes |
| `app_flow` | An app or service in use. app, యాప్, ఆర్డర్ చే, delivery, డెలివరీ, download | `pro_app_flow` | `pro_studio_white`, `pro_cutout_stage`, `pro_window`, `pro_cards` | window, cards | yes |
| `question` | Open question / open loop.  + regex | `pro_mystery` | `pro_marker_spotlight`, `pro_cutout_stage`, `pro_footage_story`, `pro_fullbleed` | fullbleed | warn |
| `reveal` | Twist / reveal / 'but actually'. ట్విస్ట్, twist, అసలు, నిజానికి, actually, షాక్ | `pro_popout` | `pro_cutout_stage`, `pro_split_reveal`, `pro_text_match_cut`, `pro_keynote_glow`, `pro_footage_story`, `pro_fullbleed` | popout, fullbleed | yes |
| `list` | Several examples / a list. మొదటిది, రెండోది, మూడోది, first,, second,, ఉదాహరణ | `pro_montage` | `pro_cards`, `pro_grid_pick`, `pro_archive_collage` | montage, cards | yes |
| `story` | Narration of real events (default). anything else | `pro_footage_story` | `pro_cutout_stage`, `pro_fullbleed`, `pro_broll`, `pro_window`, `pro_popout`, `pro_cards`, `pro_zoom_through`, `cinematic_board`, `kaz_photo`, `kaz_cutout`, `kaz_article` | fullbleed, window, popout, cards | warn |
<!-- /beat-table -->

## Every style in the studio

"Real photos: no" = illustrated UI or type: at most 20 % of a Short's shots, never two in a row.
Legacy SceneRouter templates (`vox_collage`, `doc_*`, `sci_*`, `pol_*` ...) are not in the map: new videos use the `pro_*` set.

<!-- style-table -->
| Style | Look | Code / skill | Real photos | Can open | make_video key |
|---|---|---|---|---|---|
| `pro_cutout_stage` | Cut-out photos (rembg + white sticker edge) on rays / spot bg, big number or word BEHIND the subject, parallax, meters | pro/CutoutStage.tsx | yes | yes |  |
| `pro_footage_story` | Real footage full-frame, warm filmic grade, serif + sans captions, light-leak on beats | pro/FootageStory.tsx (Jeep look, docs/EDITING_GUIDE_jeep_ai.md) | yes | yes |  |
| `pro_popout` | Subject pops out of its photo with a glow | pro/BrainHooks.tsx | yes | yes | popout |
| `pro_fullbleed` | One picture / clip filling the screen + kinetic sticker | pro/BrainHooks.tsx | yes | yes | fullbleed |
| `pro_cold_open` | MrBeast-style first frame: full photo, huge two-line title | pro/CreatorStyles.tsx | yes | yes |  |
| `pro_hook` | Photo / clip with kicker, big title and optional stat | pro/index.tsx | yes | yes |  |
| `pro_broll` | Moving photo / clip with label | pro/index.tsx | yes |  |  |
| `pro_window` | Framed footage window, kicker + lower third (news footage) | pro/BrainHooks.tsx | yes |  | window |
| `pro_cards` | 1-3 photo cards slide in with labels | pro/BrainHooks.tsx | yes |  | cards |
| `pro_montage` | 3-5 fast cuts that speed up into the climax | pro/BrainHooks.tsx | yes | yes | montage |
| `pro_grid_pick` | 9-photo grid, one gets picked | pro/CreatorStyles.tsx | yes |  |  |
| `pro_archive_collage` | 2-3 archive photos as a collage | pro/CreatorStyles.tsx | yes |  |  |
| `pro_marker_spotlight` | Photo with a marker circle: 'look at this' | pro/CreatorStyles.tsx | yes |  |  |
| `pro_freeze_intro` | Freeze frame + name / role tag introducing a person | pro/CreatorStyles.tsx | yes |  |  |
| `pro_quote` | Person photo + their quote + name / role | pro/index.tsx | yes |  |  |
| `pro_vox_stage` | Grey paper, landmark, people cut-outs rise with orange sticker edge + speech bubbles, or sea + ship + tag | pro/VoxStage.tsx | yes |  |  |
| `pro_stat_slam` | Photo + one huge number slammed in | pro/CreatorStyles.tsx | yes | yes |  |
| `pro_stat_card` | Number counts up on a glass card over a photo | pro/BrainHooks.tsx | yes | yes | stat |
| `pro_ticker` | Live counter that keeps climbing over a photo | pro/BrainHooks.tsx | yes |  | ticker |
| `pro_versus` | Two photos A vs B with VS badge | pro/BrainHooks.tsx | yes |  | versus |
| `pro_slider` | Before / after divider sweeps across | pro/BrainHooks.tsx | yes |  | slider |
| `pro_compare` | Left / right photos with values | pro/index.tsx | yes |  |  |
| `pro_then_now` | Then vs now photos | pro/CreatorStyles.tsx | yes |  |  |
| `pro_rank` | #3 #2 #1 countdown item with photo | pro/BrainHooks.tsx | yes |  | rank |
| `pro_mystery` | Open loop: picture hidden behind blur + big '?', paid off later (sameAs) | pro/BrainHooks.tsx | yes |  | mystery |
| `pro_typed` | A line types itself in a message / search card over a photo | pro/BrainHooks.tsx | yes |  | typed |
| `pro_map` | Paper globe flies in, real outline (official India) draws + glows, pins, routes, rings | pro/MapStyles.tsx | yes |  | map |
| `pro_atlas_zoom` | Johnny Harris map zoom: states shaded, pin + label | pro/CreatorStyles.tsx | yes |  |  |
| `pro_vox_flagmap` | 3D extruded country map in flag stripes + headline stat | pro/VoxStage.tsx | yes |  |  |
| `pro_newspaper` | Vox newspaper: headline types, marker follows, focus pull, rack-focus to next clipping | pro/NewspaperStyles.tsx (docs/CUT_STYLES.md) | yes |  |  |
| `pro_proof_headline` | Real headline over photo, yellow marker sweep + red circle | pro/CreatorStyles.tsx | yes |  |  |
| `pro_news` | Article screenshot zoomed to the focus region with a marker | pro/index.tsx | yes |  |  |
| `pro_phone` | Phone ringing / in a call | pro/BrainHooks.tsx | yes |  | phone |
| `pro_payment` | Payment screen + SCAM stamp | pro/BrainHooks.tsx | yes |  | payment |
| `pro_voiceclone` | Voice-clone call waveform | pro/PhoneStyles.tsx | yes |  |  |
| `pro_share` | Family chat sharing the video | pro/BrainHooks.tsx | yes |  | share |
| `pro_poll_ender` | Yes / no photo poll ending with comment prompt | pro/CreatorStyles.tsx | yes |  |  |
| `pro_cta` | Comment question ending over a photo | pro/index.tsx | yes |  |  |
| `pro_supercut` | 0.12-0.5 s clips of many people saying the same word | pro/CutStyles.tsx (docs/CUT_STYLES.md) | yes | yes |  |
| `pro_post_stack` | Stack of social posts / tweets about the topic | pro/PostStack.tsx | yes |  |  |
| `pro_paper_diorama` | Layered paper waves / hills, hero between layers, price tag (scale facts) | pro/StudioStyles.tsx | yes |  |  |
| `pro_timeline_scrub` | Photo with a scrubbing year bar and marks | pro/CreatorStyles.tsx | yes |  |  |
| `pro_timeline` | One dated event at a time with photos | pro/index.tsx | yes |  |  |
| `pro_split_reveal` | Frame splits open to reveal the subject | pro/SharpStyles.tsx | yes |  |  |
| `pro_zoom_through` | Camera zooms through one photo into the next | pro/SharpStyles.tsx | yes |  |  |
| `pro_ai_chat` | Chat window: prompt types, 'Thinking...', answer streams | pro/StudioStyles2.tsx | no (<=20 %) | yes |  |
| `pro_terminal` | Black dot grid, code types itself, lime boxes | pro/StudioStyles.tsx | no (<=20 %) |  |  |
| `pro_benchmark` | Two terminal cards race, timers, winner stamp | pro/StudioStyles.tsx | no (<=20 %) | yes |  |
| `pro_app_flow` | Search bar types, result cards pop, progress, logo card | pro/StudioStyles.tsx | no (<=20 %) |  |  |
| `pro_node_flow` | Prompt pill, glowing connectors to node cards, merged output | pro/StudioStyles2.tsx | no (<=20 %) |  |  |
| `pro_particle_network` | Particles link into a network + glass stat card | pro/StudioStyles2.tsx | no (<=20 %) |  |  |
| `pro_number_stack` | 2-4 huge slot-counter numbers | pro/StudioStyles2.tsx | no (<=20 %) | yes |  |
| `pro_keynote_glow` | Big statement letters with a light sweep | pro/StudioStyles2.tsx | no (<=20 %) |  |  |
| `pro_editorial_serif` | Cream paper, italic serif headline, two outlined cards | pro/StudioStyles2.tsx | no (<=20 %) |  |  |
| `pro_studio_white` | Keynote white page, floating phone / laptop, checklist | pro/StudioStyles.tsx | no (<=20 %) | yes |  |
| `pro_pixel` | 8-bit pixel scene, sprite, score counter | pro/StudioStyles.tsx | no (<=20 %) |  |  |
| `pro_vox_isotype` | Rows of icons, one turns red, per-person number | pro/VoxDesk.tsx | no (<=20 %) |  |  |
| `pro_vox_stack` | Bricks of cash / chips pile up as the number climbs | pro/VoxDesk.tsx | no (<=20 %) |  |  |
| `pro_vox_line` | Red line chart draws, end tag, marker note | pro/VoxDesk.tsx | no (<=20 %) |  |  |
| `pro_vox_receipt` | Bill prints line by line, one row highlighted, red bar | pro/VoxDesk.tsx | no (<=20 %) |  |  |
| `pro_vox_rank` | Redaction bars grow, biggest turns red + stamp | pro/VoxDesk.tsx | no (<=20 %) |  |  |
| `pro_vox_strike` | A word is crossed out, the real word types in | pro/VoxDesk.tsx | no (<=20 %) |  |  |
| `pro_redacted` | Classified file: rows unblack one by one, stamp | pro/CreatorStyles.tsx | no (<=20 %) |  |  |
| `pro_text_match_cut` | Locked highlighted phrase while pages flash behind / word morphs | pro/CutStyles.tsx + PagesMatchCut.tsx | no (<=20 %) |  |  |
| `pro_kinetic` | Kinetic type lines | pro/index.tsx | no (<=20 %) |  |  |
| `pro_chapter` | Chapter card (long videos) | pro/index.tsx | no (<=20 %) |  |  |
| `pro_list` | '3 reasons' list | pro/index.tsx | no (<=20 %) |  |  |
| `cinematic_board` | One camera glides over a board of photos, cards, maps, big numbers; hits on the word | .claude/skills/cinematic-film | yes | yes |  |
| `cinematic_map` | Board map with routes drawn on the word (official India via make_map.py) | .claude/skills/cinematic-film | yes |  |  |
| `kaz_photo` | B&W still with one accent colour, push-in / frame pull | .claude/skills/kaz-documentary-2 | yes | yes |  |
| `kaz_cutout` | Real person cut-out with shadow + white outline | .claude/skills/kaz-documentary-2 | yes |  |  |
| `kaz_article` | Torn-paper article: serif paragraph inks in, highlighter, photo strip | .claude/skills/kaz-documentary-2 | yes |  |  |
| `kaz_year_stamp` | Big year with red underline | .claude/skills/kaz-documentary-2 | no (<=20 %) |  |  |
| `kaz_title` | Title card over faded photo | .claude/skills/kaz-documentary-2 | yes |  |  |
| `animated_chart` | Bars that become a line, exact values | .claude/skills/animated-chart | no (<=20 %) |  |  |
| `title_sequence_3d` | Three.js 3D opener | .claude/skills/title-sequence-3d | no (<=20 %) | yes |  |
<!-- /style-table -->
