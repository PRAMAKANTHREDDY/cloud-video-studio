# The Idea They Killed (12-minute AI documentary): editing guide

Status (13 Dec 2026): Claude wrote and researched the script (Ramakanth asked for a surprise AI topic and said "start it"). Building has started with the cold open and chapter 1, and each chapter is reviewed before the next one. **Never upload to YouTube.**

- **Script:** `storyboards_archive/idea_they_killed_script.json` (one take per chapter). A readable copy with every fact source is in the project files at `ai_documentary/script_v1_the_idea_they_killed.md`.
- **Format:** 16:9, 1920x1080 (4K master optional), 30 fps, about 12 minutes, 8 chapters plus a cold open.
- **Voice:** Gemini 3.8 Flash TTS `Charon`, temperature 0.85 (multi-part rule in `TELUGU_VOICE_GUIDE.md`), with the long-form documentary style prompt. **One take per chapter**, generated through `voice-segments.yml`; never stitch lines from different calls inside one chapter. Split each take with `tools/voice_prep.py`, using `--ref` single-line takes.
- **Rules:** see `docs/TECH_SHORTS_PLAYBOOK.md`. They apply to long-form too:
  - The first frame is bright, and nothing is black or faded in the first 3 s.
  - On-screen text is big English keywords only, never Telugu script.
  - Sound plays only on key beats, with at most one alarm.
  - Every scene is built around real cut-out photos.

## Engines and skills

| Need | Skill / tool | Notes |
|---|---|---|
| The main film: one camera gliding over one board per chapter, photos, clippings, string, counters, stamps, word-timed hits | `.claude/skills/cinematic-film` (`engine.py`, `render.py`) | One project per chapter under `videos/idea_they_killed/chNN/`; `Film(look=...)` per chapter (table below) |
| Real people as cut-outs (background removed, white sticker outline, soft shadow, B&W with one accent) | `.claude/skills/kaz-documentary-2/scripts/cutout.py` + a new `Cutout` item in `engine.py` | `Cutout(key, x, y, w, outline=14, shadow=True, parallax=0.06, grade="bw_accent")`. The parallax factor moves the cut-out against the board when the camera moves, so big type BEHIND the person (`BigText`, z below the cut-out) reads Vox-style |
| Torn newspaper / article pages with yellow highlighter | `kaz-documentary-2` article look (`article.py`, `textfx.py`), rendered as stills and placed with `Print(..., border=0)` | Text is only real headline words, labelled "RECREATION" in small type |
| Chapter transitions | `.claude/skills/cut-styles` (`pro_newspaper`, `pro_text_match_cut`) | Used only between chapters, where the camera leaves one board for the next |
| Bar race and the user counter | `.claude/skills/animated-chart` or `Counter` from the engine | Values exactly as in the fact notes |
| Final 1080p export and checks | `.claude/skills/reel-export` (bt709, yuv420p), `.claude/skills/shorts-qa-checklist` | QA every chapter preview before showing it |

Accent colour for the whole film: **signal orange `#FF6A1A`**. It marks the "learning machine" idea every time it appears (the 1958 "LEARNS", the error signal in backprop, the GPU, the ChatGPT window). Red `#C0261C` is only for danger: the DEAD END stamp, 10-20%.

Board look per chapter (all start bright except where the story turns dark, and never in the first 3 s):

| Chapter | Look | Why |
|---|---|---|
| Cold open, 1, 3, 4, 6, 7 | `paper` (light desk) | bright, archival, readable |
| 2 (the rival, the death) | `paper` grading down to `slate` over the last 3 lines | the AI winter |
| 5 (room 731) | `night` | hotel room, emails, money |
| 8 + close | `charcoal`, then a lift back to `paper` for the final pull-back | the warning, then the full board |

## Images (no stock, no AI images of real people)

Download with `cinematic-film/scripts/fetch_commons.py` (it refuses non-free files and writes `credits.md`). Cut out with `cutout.py`.

| id | Subject | Source to look for | Use |
|---|---|---|---|
| P_ROSENBLATT | Frank Rosenblatt | Commons (Cornell / Navy photos) | cut-out, ch 0, 1, 2, close |
| P_MARK1 | Mark I Perceptron | Commons "Mark I perceptron" (Cornell Aeronautical Lab) | cut-out machine, ch 1 |
| P_IBM704 | IBM 704 | Commons (NASA / LLNL, public domain) | print, ch 1 |
| P_MINSKY | Marvin Minsky | Commons (CC BY) | cut-out, ch 2 |
| P_HINTON_YOUNG / P_HINTON | Geoffrey Hinton, older and recent | Commons (CC, conference photos) | cut-out, ch 3, 5, 8 |
| P_SUTSKEVER | Ilya Sutskever | Commons (CC) | cut-out, ch 4, 6 |
| P_FEIFEI | Fei-Fei Li | Commons (CC) | cut-out, ch 4 |
| P_GTX580 | GTX 580 card | Commons | cut-out object, ch 4, 7 |
| P_NOBEL | Nobel medal | Commons | cut-out object, ch 8 |
| Recreations | 1958 NYT headline, "Perceptrons" 1969 cover, hotel door 731, "Attention Is All You Need" title page, "quits Google" headline | drawn in code, real words only, tagged RECREATION | ch 1, 2, 5, 6, 8 |

If no free photo exists for someone (Krizhevsky is likely), use a name card with a silhouette, never a generated face.

## Shot list

Times are approximate. The final times follow the Charon voice through `doc.L` and `doc.W`. A **Beat** mark means a sound plays on that shot; every other cut is silent.

### Cold open (0:00-0:55), look `paper`

| # | Voice (anchor word) | Visual | On screen | Technique |
|---|---|---|---|---|
| 0.1 | ఈ రోజు మీ phone లో ఉన్న ChatGPT… | **Frame 1, already complete:** the orange ChatGPT-style chat window cut-out (generic, no logo) in the foreground, with the yellowed 1958 clipping huge behind it. Bright paper. Slow push-in. **Beat** (soft hit). | CHATGPT = 1958? | `Cutout` + `PaperDoc` recreation + `BigText` behind, camera zoom 0.55 to 0.7 |
| 0.2 | ప్రపంచం నవ్వింది | Camera slides to a Rosenblatt cut-out; the word LAUGHED stamps behind him. | LAUGHED AT | `Stamp`, `film.shot` whip 0.9 s |
| 0.3 | ఓడించాడు / Funding ఆగిపోయింది | Minsky cut-out enters from the right; red string snaps between them; "FUNDING" is struck through. | FUNDING ✕ | `StringLine`, `PenMark("strike")` |
| 0.4 | పుట్టినరోజు నాడే | Calendar card JULY 11 with a candle line drawing; quiet, no sound. | JULY 11 | `Card`, `PenMark("circle")` |
| 0.5 | ఒక్కడు మాత్రం… | Hinton cut-out; "40 YEARS" ticks up behind him. | 40 YEARS | `Counter` behind `Cutout` |
| 0.6 | 44 million dollars | Hotel door 731 recreation; the counter rolls to $44,000,000. **Beat** (cash-register tick, pleasant). | $44M | `Counter`, `Print` |
| 0.7 | Nobel Prize… హెచ్చరిస్తున్నాడు | Nobel medal cut-out; behind it, WARNING in red type. | NOBEL. WARNING. | `Cutout`, `BigText` |
| 0.8 | ఒక machine నేర్చుకోగలదా | Pull back to the whole board as a teaser, then the title lands. **Beat** (deep boom). | THE IDEA THEY KILLED | camera zoom 0.18, `BigText` title |

### Chapter 1: The machine that learns (0:55-2:15), `paper`

| # | Voice | Visual | On screen | Technique |
|---|---|---|---|---|
| 1.1 | July 1958. Washington. | Date set big; a map pin on Washington DC (US map, K=24000). | JULY 1958 · WASHINGTON | `GeoMap`, `MapPin`, `BigText` |
| 1.2 | Frank Rosenblatt… psychologist | Rosenblatt cut-out with a name bar; "30" behind him. | FRANK ROSENBLATT, 30 | `Cutout`, `draw_label` |
| 1.3 | మెదడులోని neurons లాగా | A neuron line drawing grows into a small network. | LIKE A BRAIN | `PenMark` lines, `DotField` |
| 1.4 | Perceptron | The name slams in across the frame. **Beat.** | PERCEPTRON | `BigText`, rules=True |
| 1.5 | punch cards | IBM 704 print; punch cards fan out with L and R marks. | LEFT / RIGHT | `Print` + `Card` x6 |
| 1.6 | యాభై ప్రయత్నాల తర్వాత | A tally of 50 chalk marks fills in, then a tick. | 50 TRIES | `Chalk(times=...)` |
| 1.7 | New York Times రాసింది | The torn clipping drops in; an orange highlighter wipes over "LEARNS". **Beat** (paper slap). | LEARNS BY DOING | kaz `article.py` still as `Print`, `PaperDoc.phrase_spans` |
| 1.8 | original idea | Quote card with Rosenblatt's real words. | "ORIGINAL IDEA" | `Card` |
| 1.9 | Mark I Perceptron… నాలుగు వందల కళ్ళు | Mark I cut-out; "400" huge behind it; a 20x20 dot grid lights up. | 400 EYES | `Cutout`, `Counter`, `DotField` |
| 1.10 | Smithsonian | A small museum tag label. | SMITHSONIAN | `draw_label` |
| 1.11 | ఒక మనిషికి మాత్రం నచ్చలేదు | The camera leaves Rosenblatt along a red string into darkness at the right edge (the hand-off). | | `StringLine` + whip |

### Chapter 2: The rival (2:15-3:45), `paper` grading to `slate`

| # | Voice | Visual | On screen | Technique |
|---|---|---|---|---|
| 2.1 | Marvin Minsky | Minsky cut-out lands opposite Rosenblatt. | MARVIN MINSKY | `Cutout`, name bar |
| 2.2 | ఒకే school | A school pennant card between the two; string joins them. | SAME SCHOOL · BRONX SCIENCE | `Card`, `StringLine` |
| 2.3 | Logic, rules, symbols | Three cards stack beside Minsky. | LOGIC · RULES · SYMBOLS | `Card` x3 |
| 2.4 | బహిరంగంగా వాదించుకున్నారు | Split framing, both faces, a "VS" between them. | VS | camera at the midpoint, `BigText` |
| 2.5 | Perceptrons, 1969 | Book cover recreation drops; **Beat** (heavy thud). | PERCEPTRONS · 1969 | `Print` recreation |
| 2.6 | ఒక్క layer | A one-layer diagram; a red X over the simple problem. | 1 LAYER = LIMITED | `PenMark`, `XMarker` |
| 2.7 | "Neural networks పని చేయవు." | The stamp DEAD END slams in. **Beat** (stamp). | DEAD END | `Stamp` |
| 2.8 | Funding ఆగిపోయింది | Money arrows fade out; student silhouettes walk off. | FUNDING ✕ | `Route` fading, dim |
| 2.9 | July 11, 1971 | Grade starts to cool. The calendar card returns from the cold open, circled. | JULY 11, 1971 | `Card`, `PenMark` |
| 2.10 | Chesapeake Bay | A map pin on the bay; a thin water line drawing. No sound; voice only. | CHESAPEAKE BAY | `MapPin` |
| 2.11 | AI Winter | Snow grain over the board, all prints dim; type cold white. **Beat** (low wind). | AI WINTER | look shift to `slate`, `BigText` |

### Chapter 3: The stubborn one (3:45-5:25), `paper`

| # | Voice | Visual | On screen | Technique |
|---|---|---|---|---|
| 3.1 | Geoffrey Hinton | Young Hinton cut-out; snow clears around him only. | GEOFFREY HINTON | `Cutout`, spotlight |
| 3.2 | PhD | Edinburgh pin, PhD card. | PhD · EDINBURGH | `MapPin`, `Card` |
| 3.3 | dead end, time waste | The DEAD END stamp from ch 2 slides in; Hinton walks past it (parallax). | "WASTE OF TIME" | `Stamp` reuse, cut-out parallax |
| 3.4 | చాలా layers | The one-layer diagram grows into three layers. | MANY LAYERS | `PenMark` network |
| 3.5 | 1986… backpropagation | Nature paper card; an orange error pulse flows backwards through the layers. **Beat.** | BACKPROPAGATION · 1986 | `Route` reversed, accent colour |
| 3.6 | తప్పుని వెనక్కి | Each connection dims and brightens as the pulse passes. | ERROR → BACK → FIX | `Card` arrows |
| 3.7 | ChatGPT తో సహా | Small ChatGPT window cut-out ties to the network with orange string. | SAME METHOD TODAY | `StringLine` |
| 3.8 | Toronto | Map route USA → Toronto. | TORONTO, 1987 | `Route`, `MapPin` |
| 3.9 | military నుంచి | A military-funding card struck through. | NO MILITARY MONEY | `PenMark("strike")` |
| 3.10 | data, computing power | Two empty slots labelled DATA and POWER, both "?". | DATA? POWER? | `Card` x2 |
| 3.11 | ఇరవై ఐదు సంవత్సరాలు | Counter 1986 → 2011 rolls behind Hinton. | 25 YEARS | `Counter` |
| 3.12 | Video games నుంచి | The POWER slot fills with a game-controller line drawing (hand-off). **Beat** (game blip, pleasant). | VIDEO GAMES?! | `Card` |

### Chapter 4: The gaming card (5:25-7:00), `paper`

| # | Voice | Visual | On screen | Technique |
|---|---|---|---|---|
| 4.1 | లక్షల pixels | Macro pixel grid fills the frame and flickers. | MILLIONS OF PIXELS | `DotField` |
| 4.2 | GPU | GTX 580 cut-out; GPU huge behind it in orange. **Beat.** | GPU | `Cutout`, `BigText` |
| 4.3 | ఒకేసారి | One lane (CPU) vs thousands of lanes (GPU), animated. | 1 vs 1000s | `Route` lanes |
| 4.4 | ImageNet… Fei-Fei Li | Fei-Fei Li cut-out; photo grid tiles (original drawings: dog, car, mushroom). | IMAGENET · 1.2 MILLION | `Cutout`, `Counter` |
| 4.5 | ఒక పోటీ | A trophy line drawing. | THE CONTEST | `Card` |
| 4.6 | Alex Krizhevsky, Ilya Sutskever | Sutskever cut-out, Krizhevsky name card (silhouette if no free photo). | ALEX · ILYA | `Cutout`, `Card` |
| 4.7 | రెండు gaming graphics cards… bedroom | Two GTX 580 cut-outs in a drawn bedroom outline. | 2 GAMING CARDS · 1 BEDROOM | `Cutout` x2 |
| 4.8 | ఆరు రోజులు | Day counter 1-6 with a fan-spin line. | 6 DAYS | `Counter` |
| 4.9 | ఇరవై ఆరు పాయింట్ రెండు | The bar race: 26.2% (grey) vs 15.3% (orange); the gap brackets "10+ POINTS". **Beat** (rising hit). | 26.2% vs 15.3% | `animated-chart` still sequence or `Card` bars |
| 4.10 | AlexNet | Name slams in. | ALEXNET | `BigText` |
| 4.11 | యాభై నాలుగు సంవత్సరాలు | The 1958 clipping ties to AlexNet with a long string; camera rides it. | 54 YEARS | `StringLine` ride |
| 4.12 | ఈ ముగ్గురు మనుషులు | Three cut-outs side by side (Hinton, Ilya, Alex card). | THESE 3 | camera pull back |

### Chapter 5: Room 731 (7:00-8:20), `night`

| # | Voice | Visual | On screen | Technique |
|---|---|---|---|---|
| 5.1 | Lake Tahoe | Night map pin; snow light. | LAKE TAHOE · DEC 2012 | `MapPin`, `night` look |
| 5.2 | DNNresearch… ముగ్గురే | Company card with "EMPLOYEES: 3". | DNNRESEARCH · 3 PEOPLE | `Card` |
| 5.3 | Auction | Gavel line drawing. **Beat** (gavel). | AUCTION | `Card` |
| 5.4 | room 731 | Hotel door recreation, number glows. | ROOM 731 | `Print` |
| 5.5 | email ద్వారా | Envelopes fly in from four directions. | BIDS BY EMAIL | `Card` x4 with `drop_anim` |
| 5.6 | Google, Baidu, Microsoft, DeepMind | Four plain name cards, no logos. | GOOGLE · BAIDU · MICROSOFT · DEEPMIND | `Card` x4 |
| 5.7 | పది. ఇరవై. ముప్పై. నలభై. | Counter jumps on each spoken number (`doc.W`). Soft ticks only, no alarm. | $10M → $40M | `Counter`, word-timed |
| 5.8 | నలభై నాలుగు million | $44,000,000 huge behind the standing Hinton cut-out. **Beat** (big hit). | $44,000,000 | `BigText` behind `Cutout` |
| 5.9 | Google ని ఎంచుకున్నాడు | The Google card lifts and the others dim. | CHOSE GOOGLE | spotlight |
| 5.10 | యుద్ధం | Four cards pull apart with red strings, a "talent war" frame. | THE AI WAR BEGINS | `StringLine` |
| 5.11 | DeepMind ని కూడా | DeepMind card slides into the Google card. | 2014: GOOGLE BUYS DEEPMIND | `Card` move |

### Chapter 6: Attention (8:20-9:30), `paper`

| # | Voice | Visual | On screen | Technique |
|---|---|---|---|---|
| 6.1 | Photos, మాటలు, translate | Three small icon cards pop in sequence. | SEE · HEAR · TRANSLATE | `Card` x3 |
| 6.2 | "Attention Is All You Need." | Torn title page recreation; yellow highlighter on the title. **Beat** (paper slap). | ATTENTION IS ALL YOU NEED · 2017 | kaz article still |
| 6.3 | Transformer | Every word of a sentence draws lines to every other word at once (attention web). | TRANSFORMER | `StringLine` web |
| 6.4 | ChatGPT లో T | Text match cut: "GPT" locked, the T glows orange and expands to TRANSFORMER. | GP**T** = TRANSFORMER | `cut-styles` `pro_text_match_cut` morph (rendered insert) |
| 6.5 | ఒక్కరు కూడా Google లో మిగలలేదు | Eight silhouettes walk off the Google card; counter 8 → 0. | 8 → 0 | `Counter`, item exits |
| 6.6 | Ilya Sutskever… OpenAI | Sutskever cut-out returns; an orange string runs from AlexNet to an OPENAI card. **Beat.** | OPENAI · 2015 | `StringLine`, `Card` |

### Chapter 7: The explosion (9:30-10:30), `paper`

| # | Voice | Visual | On screen | Technique |
|---|---|---|---|---|
| 7.1 | November 30, 2022 | Date stamp; the chat window cut-out from frame 1 returns, glowing. | NOV 30, 2022 | `Stamp`, `Cutout` |
| 7.2 | ఐదు రోజుల్లో పది లక్షల | Counter 0 → 1,000,000 with "5 DAYS". **Beat** (rising whoosh, the film's single big riser). | 1 MILLION · 5 DAYS | `Counter` |
| 7.3 | రెండు నెలల్లో పది కోట్ల | Counter to 100,000,000. | 100 MILLION · 2 MONTHS | `Counter` |
| 7.4 | Code, Exams | Three cards: CODE, EXAMS, CHAT. | | `Card` x3 |
| 7.5 | అరవై నాలుగు సంవత్సరాల | The 1958 clipping and the chat window side by side, string between. | 1958 → 2022 | `StringLine` |
| 7.6 | Nvidia… ఐదు trillion | GTX 580 cut-out from ch 4 returns; "$5 TRILLION" stacks behind it. **Beat.** | $5 TRILLION · OCT 2025 | `BigText`, `Cutout` reuse |
| 7.7 | bedroom లో రెండు gaming cards | A quick re-visit of the bedroom frame, then pull back. | FROM A BEDROOM | camera whip back |
| 7.8 | కానీ ముగియలేదు | All colour drains to B&W except the orange accent (hand-off). | | grade shift |

### Chapter 8: The warning (10:30-11:35), `charcoal`

| # | Voice | Visual | On screen | Technique |
|---|---|---|---|---|
| 8.1 | May 2023… Google ని వదిలేశాడు | Recent Hinton cut-out; the headline recreation "GODFATHER OF AI QUITS GOOGLE". **Beat** (low hit). | QUITS GOOGLE · MAY 2023 | `Cutout`, kaz article still |
| 8.2 | స్వేచ్ఛగా మాట్లాడాలంటే | Quote card. | "TO SPEAK FREELY" | `Card` |
| 8.3 | పశ్చాత్తాపం | Highlighter wipes "REGRETS" on the headline. | REGRET | `PaperDoc.phrase_spans` |
| 8.4 | "ఇంకెవరైనా చేసేవాళ్ళు" | Quote in his real English words, small, under the Telugu voice. | "IF I HADN'T DONE IT, SOMEBODY ELSE WOULD HAVE" | `Card` |
| 8.5 | Nobel Prize | Nobel medal cut-out turns slowly (parallax); date stamp. **Beat** (bright chime, pleasant). | NOBEL PRIZE · OCT 2024 | `Cutout`, `Stamp` |
| 8.6 | అతిపెద్ద గౌరవం | The DEAD END stamp from ch 2 fades under the medal. | DEAD END → NOBEL | match placement, cross-fade |
| 8.7 | పది నుంచి ఇరవై శాతం | "10-20%" huge in red behind Hinton. **The film's one alarm** (low, short, not shrill). | 10-20% | `BigText` behind `Cutout` |
| 8.8 | భయపడుతున్నాడు | Slow push to Hinton's eyes; silence under the voice. | | camera zoom 1.4 |

### Close (11:35-12:15), `charcoal` lifting to `paper`

| # | Voice | Visual | On screen | Technique |
|---|---|---|---|---|
| 9.1 | యాభై punch cards | Back to the punch cards from 1.5. | 50 CARDS | camera whip |
| 9.2 | దాదాపు ప్రతి పదాన్ని | Punch cards multiply into a wall of text. | ALMOST EVERY WORD | `DotField` |
| 9.3 | ప్రపంచం చంపేయొచ్చు | Final pull-back over the full board, every chapter visible and joined by red string. **Beat** (warm swell). | | camera zoom 0.12, composed board |
| 9.4 | మనకంటే ముందుకు | Return to frame-1 framing: the clipping and the chat window. | WILL IT GO BEYOND US? | match frame-1 composition |
| 9.5 | end card | Title holds 2 s. | THE IDEA THEY KILLED | `BigText` |

## Captions

Burn the captions with `cinematic-film/scripts/burn_captions.py` in English keyword mode only. These are the same keywords as the On screen column, placed lower-third, never over a face. Telugu speech is not transcribed on screen.

## Sound

- Use `cinematic-film/references/sound.md`, `build_sfx.py` (synthesised, nothing to license) and `mix_soundtrack.py`, with voice at -16 dB.
- Sounds play only on the shots marked **Beat** above, about 30 over 12 minutes, and every other cut is silent.
- The palette is pleasant (paper slaps, chimes, soft hits), with intense low hits in chapters 2, 5 and 8.
- There is exactly one alarm, at 8.7.
- Ask Ramakanth whether they will add their own music. Until they answer, mix with a quiet score bed at -22 dB that ducks under the voice, and keep a no-music stem as well.

## Build order and QA

1. `script.json` → `make_beats.py`. Fix every lint warning.
2. Voice per chapter (Actions `voice-segments.yml`, one take per chapter) → `voice_prep.py` (QA must pass) → `build_narration.py`.
3. `fetch_commons.py` for every image, then `cutout.py`, then `prep_assets.py` (grade `bw` with the orange accent kept).
4. Scenes per chapter (`chNN/scene.py`) → `render.py --probe` (one still per line) → `--strip` on every whip → QA with `shorts-qa-checklist`:
   - no text over faces
   - no dark-ink-on-dark text
   - no empty spotlight frames
   - the India map rule doesn't apply here (no India map is used)
5. Silent preview of the cold open plus chapter 1 → show Ramakanth → then the next chapters.
6. Full render (`references/performance.md` for memory), `reel-export` checks for 16:9 1080p, credits in the description from `credits.md`.
