# Editing guide: Musk's Universal High Income (15 min, Telugu, 16:9)

Status: **intro v3 built** (62.5 s preview, dark cinematic look, gate passed). Chapters 1-7 and the full BGM come next.
Script: `/mnt/project-files/musk_uhi/script_v1.md` (structure doc: "Musk's universal high income: 15-min Telugu video structure").
Intro text is Ramakanth's own rewrite (standard Telugu, long sentences), with his three fixes:
"గత ఏడాది నవంబర్‌లో", "చాలాసార్లు", "ఈ నెలలోనే" kept.

## Look and rules

- **Style (v3, chosen by Ramakanth 20 Dec: "A: Dark cinematic"):** Netflix-documentary board, NOT the Shorts templates.
  One camera glides over one charcoal board (`cinematic-film` skill, charcoal look with warm grade, glow 0.26, curve 0.34;
  `LOOK=dark` env in `scene.py`), warm/blue `Glow` key lights behind each cluster, glowing orange numbers. Every line has one hero; hits land on the spoken word.
- **No static 15 s photo with slow zoom.** Camera key every 1-3 s, whip between lines, items keep arriving.
- **Every frame has a real photo or cut-out** (rembg, white sticker outline, shadow, parallax) with big English text
  behind the subject. No Telugu script on screen.
- First frame bright (orange 2036 + Musk cut-out), no fade in, no black frames.
- SFX only on beats (6 in the intro: impact, stamp, ticks, impact, impact, boom). No alarm. **No BGM until the whole film is
  built**, then one score for the whole video (Ramakanth, 20 Dec).
- Voice: Gemini TTS Charon, one take per section via `voice-segments.yml`, `tools/voice_prep.py --speed 1.15`.

## Pipeline (per section)

1. `scripts_in/musk_uhi_<section>_onetake.json` -> dispatch `voice-segments.yml` -> `voice_prep.py --ref` the single lines.
2. `.claude/skills/cinematic-film/scripts/new_project.py videos/musk_uhi/<section>`; copy `audio/lines/segNN.wav`;
   `build_narration.py --lead 0.12 --tail 2.0`.
3. Photos via `media-candidates.yml` (Commons API is rate-limited from the container); cut-outs with
   `.claude/skills/kaz-documentary-2/scripts/cutout.py`, then bake the outline into `*_s.png`.
4. `prep_assets.py`, write `scene.py`, `render.py --probe` / `--strip` on every move, fix, full render.
5. `render.py --cues` -> `build_sfx.py` -> `mix_soundtrack.py` (no music yet).
6. `delivery.json` -> `scripts/final_gate.py ... --preview` before showing anything.

Custom items in `videos/musk_uhi/intro/scene.py` (reuse in later chapters): `Cutout` (parallax sticker with rise-in),
`Bill` ($100 note that blows away), `Army` (rows of Optimus pop in), `Chain` (5 steel links, one cracks red, chain sags).

## v3 rules learned from Ramakanth's review of v2 (20 Dec)

- "Images are not totally visible when moved": every camera hold uses `fit(cx, cy, w, h)` so the whole photo or
  cut-out is inside the frame; no hold may cut a photo at the edge. Clusters are far apart so nothing spills in.
- "Low intensity": photos and cut-outs fill most of the frame; text uses `Slam` (snaps in from 135 % in 0.12 s,
  glow on dark); key words get a `Flash` light burst; no slow 0.5 s fade-ins.
- Words behind people must stay readable: the subject covers only the lower third of the word (RICHEST above
  Musk's head, ROBOTS beside the robot).
- Labels and small type at least ~3.5 % of frame height.
- Every retake is pronunciation-checked with `asr-check.yml` (Gemini transcription, `--word`). Line 8 v1 said
  "anukintunna"; retake r0 verified "అనుకుంటున్న" and is used (atempo 1.08 to keep the pace).
- No dark dip at the first whip: the gate fails a frame darker than ~40 % of the median in 0-3 s; glows bridge it.

## v4 rules (Ramakanth's review of v3, 20 Dec: voice change at 0:53, poor image quality, 8 timestamped fixes)

- **Voice, permanently:** never splice a separately generated retake. Generate the WHOLE section as one take, 4 candidates
  (`scripts_in/musk_uhi_intro_onetake_v4.json`), word-check all of them with `asr-check.yml` (`tools/asr_check.py`:
  Gemini transcript vs script, spelling variants normalised), cut the clean one with `tools/voice_prep.py --ref`.
  `final_gate.py` now refuses lines whose hashes are not all from one take in `qa_voice.json`, and a take whose
  `asr_report.json` has a mismatch not listed in `voice.asr_allow`. Used: take 3 of 4 (`take2`); allowed spoken
  forms: ఒక్కళ్లకి, డబ్బులొస్తాయని, లింకు.
- **Cut-outs:** BiRefNet (`rembg birefnet-general`), then `tools/sticker.py` (largest body only, pin-holes filled,
  smooth edge, cream #F2EEE6 outline, contact + ambient shadow). Musk: Colorado 2022 original at 3840 px (bust) and
  Royal Society at 2500 px. Optimus: Tesla showroom Nov 2025 (CC BY-SA 4.0), stand pole erased, cut at mid-shin with
  a fade (no pedestal, no holes). Model 3: clean white Highland (Chanokchon, CC BY-SA 4.0).
- **Environments (master spec):** AI background plates, no people and no text, feathered into the board:
  Act 1 warm room (C0-C2), Act 2 desk / factory / blueprint wall with grid / red vault (C3-C5), Act 3 overhead
  beam stage (C6-C7). Watermark corner cropped off.
- **Zero occlusion:** no word behind a head. 2036 left of Musk, RICHEST and NOT ONE IDEA above his hair, 1,000,000
  ROBOTS left of the robot.
- **Props:** `PrintX` dual shadow, `StampX` (cream backing, thick border, glow), `StepCounter` (tabular digits,
  stepped, 1.00-1.06-1.00 lock punch, crimson underline), `Arrow` (curved dashed 40 px marker with head, draws on),
  `Grid` (rgba 255,255,255,0.06), chain focal isolation (others to 35 %) + `Sparks` on the crack.
- **Render 1920x1080** (previews too).

## Intro, shot by shot (61.4 s)

| # | Time | Line (spoken) | On screen | Hit on word | SFX |
| --- | --- | --- | --- | --- | --- |
| 1 | 0.1-2.6 | 2036 కల్లా డబ్బుకు విలువే ఉండదు | Huge orange **2036** behind Musk cut-out (MB); four $100 bills in the corners blow away and go grey | "MONEY WON'T MATTER" yellow bar on "విలువే" | impact |
| 2 | 2.9-9.0 | పని చెయ్యాలా వద్దా... యూనివర్సల్ ఎపిక్ ఇన్కమ్... ఐదు నుంచి పదేళ్లలోనే | Whip to cash-stack photo (DB1); **WORK?** + red **OPTIONAL** stamp; **UNIVERSAL EPIC INCOME** bar; ruler 2026-2031-2036 with **5-10 YEARS** | stamp on "ఇష్టం", ruler on "ఐదు" | stamp |
| 3 | 9.2-15.6 | ఇది ఎవరో యూట్యూబర్ కాదు... ఎలాన్ మస్క్ స్టేట్‌మెంట్ | Typeset interview card labelled RECREATION with the Fortune words highlighted; **RICHEST ON EARTH** behind Musk cut-out (MA); label "ELON MUSK · DEC 2026" | highlight on "నెలలోనే", Musk rises on "ఎలాన్" | none |
| 4 | 15.8-24.0 | రాకెట్లను ల్యాండ్... ఎలక్ట్రిక్ కార్లు... పిచ్చోడు... తప్పు అని నిరూపించాడు | Falcon Heavy boosters landing print, Tesla Model 3 print; two red **CRAZY** stamps; **PROVED THEM WRONG** | stamps on "పిచ్చోడు" | none |
| 5 | 24.2-33.1 | గత ఏడాది నవంబర్‌లో... ట్రిలియన్ డాలర్ల పే ప్యాకేజ్... పది లక్షల ఆప్టిమస్ | Gigafactory Texas print; counter rolls to **$1,000,000,000,000** ("TESLA PAY PACKAGE · NOV 2025"); **1,000,000 ROBOTS** behind Optimus cut-out, army of small robots pops in | counter on "ట్రిలియన్", army on "లక్షల" | ticks |
| 6 | 33.4-38.1 | ఉద్యోగాన్ని రీప్లేస్ చేసే రోబోట్లు చేసే మనిషే... ఫ్రీగా డబ్బులు | Musk cut-out (MC) - red string - Optimus - red string - $100 note; **SAME MAN** red bar | string draws on "రోబోట్లను", bar on "మనిషే" | impact |
| 7 | 38.3-44.4 | అతిపెద్ద మార్పు... లేదా అతిపెద్ద సేల్స్ పిచ్ | **BIGGEST CHANGE / IN HISTORY / OR / BIGGEST SALES PITCH**, Musk cut-out left, mirrored Optimus right | each phrase on its word | none |
| 8 | 44.7-52.6 | ఒక్క ఐడియా కాదు, ఐదు లింకుల గొలుసు... ఏ లింక్ తెగినా కూలిపోతుంది | **NOT ONE IDEA** behind Musk (MA); whip to the code-drawn chain, links light 1-5; **5 LINKS · 1 CHAIN**; link 4 flashes red and cracks, chain sags; **ONE BREAKS = IT ALL FALLS** | crack + camera shake on "తెగినా" | impact |
| 9 | 52.8-61.4 | రియల్ డేటాతో టెస్ట్ చేద్దాం... మీరు అనుకుంటున్న లింక్ కాదు | Chain relights; **TESTED WITH REAL DATA**; Optimus left, Musk right; **WHICH LINK BREAKS?**; pull back to title **MUSK'S FREE MONEY** | title types on after the last word | boom |

QA (20 Dec): contact sheet every 2 s + first 3 s checked. Fixed in v2: an empty frame during the whip into shot 7
(text now lands as the camera arrives, cut-outs pulled into frame), "5 LINKS" heading cropped at the top (camera pulled
back), "NOT ONE IDEA" leaking into the final frame (now exits), and the ending had no photo (Musk + Optimus added).
`final_gate.py --preview`: 0 errors, 0 black frames.

## Chapters still to build (same board, new clusters to the right)

| Ch | Link | Visual plan (photos + motion) |
| --- | --- | --- |
| 1 | The promise timeline | Dated Musk quotes as torn clippings on a timeline string, cut-out Musk at each date |
| 2 | Robots do the work | Optimus cut-outs, factory photos, counter of robots vs workers, the chain link 1 lights |
| 3 | Everything gets cheap | Price receipts (Vox receipt) for food, energy, housing; Our World in Data price chart drawn on |
| 4 | Checks without inflation | Kenya GiveDirectly / Finland / US guaranteed income study prints; inflation chart |
| 5 | Who owns the robots | Ownership pie of Tesla, AI labs; red string from robots to a few owners |
| 6 | Life without work | Keynes 1930 essay clipping (real), Finland study, people photos (no fake people) |
| 7 | The man behind the promise | Unfulfilled Tesla promises factbox as stamped cards, Musk cut-outs |
| End | Verdict scoreboard | The chain again, each link green/amber/red, the weak link breaks |

Credits: `videos/musk_uhi/intro/credits.md`. Never upload to YouTube; Ramakanth uploads.

---

## Chapter 1: how the promise grew (`videos/musk_uhi/ch1/`, about 1:14)

**Concept: THE RECEIPT.** A thermal receipt printer (drawn in code, `Printer` + `Receipt` in `ch1/scene.py`) prints
Musk's promise one year at a time. Paper feeds UP out of the slot, so the paper itself is the timeline and reads
top-down in order. The promise visibly grows on the paper, and the one line that never prints is who pays.

**Look (fix for the intro's "foggy 480p"):** glow 0.03, grain 0.010, vignette 0.38, curve 0.14 (intro was
0.24 / 0.035 / 0.6 / 0.32). `engine.Res.image` is patched in the scene to keep source resolution (no 2200 px cap).
Sources are 1900–3800 px originals. Render 2560x1440, CRF 17. No AI plates.

**Voice:** one Charon take (`audio/take_ch1.wav`, take 2 of 3), ASR word check 0 mismatches
(`qa_audio/musk_uhi_ch1_asr.json`), `voice_prep --speed 1.15`, provenance in `audio/qa_voice.json`.

**Sound:** two hits only: `impact` on EPIC (line 4) and `snip` on the tear (line 7). No whooshes.

| Line | Words (spoken) | Shot |
| --- | --- | --- |
| 0 | ముందుగా మస్క్ … పెద్దదవుతూ వచ్చింది | Printer already printing at frame 0; THE PROMISE (ochre) / GREW / EVERY YEAR stack on the right |
| 1 | 2016 … బేసిక్ ఇన్కమ్ … కనీస డబ్బు | Receipt: `2016 … UBI`, `UNIVERSAL BASIC INCOME`, `= ENOUGH TO SURVIVE`. Right: 2016 big, Musk 2016 cut-out (Y16), BASIC block, = SURVIVE |
| 2 | 2023 … హై ఇన్కమ్ | BASIC line struck in crimson on "కాదు". AI Safety Summit print (B23), NOT BASIC. / HIGH |
| 3 | జూలై … 2036 … ధరలు పడిపోవడమే | 2036 crimson, MONEY WON'T MATTER, three price tags swing in, old prices struck, new ones drop |
| 4 | ఎపిక్ ఇన్కమ్ … పదేళ్లలోనే | EPIC INCOME prints wider than the paper (crimson block), flash + impact + shake; MS cut-out; 5-10 YRS |
| 5 | ఎనర్జీ అండ్ మాస్ … గుర్తుపెట్టుకోండి | $100 bill eaten left to right into ~2600 particles that settle as ENERGY + MASS; REMEMBER THIS stamp |
| 6 | బేసిక్, హై, ఎపిక్ … ఖాళీగానే | BASIC/HIGH/EPIC staircase, 3 NAMES IN 10 YEARS, receipt total, `PAID BY: ____` with blinking crimson cursor, WHO PAYS?, camera pushes into the blank |
| 7 | ఐదు స్టెప్పులుగా | The receipt tears into 5 strips that fly into place as the 5 steel links (`Tear` → `Chain5`); printer drops away; snip |
| 8–12 | ఒకటి … ఐదు | One link lit ochre per line, others dim to 0.35; picture above: Optimus + Gigafactory / price tags / cheque (illustration) / Optimus + OWNER: ? / park photo; label row builds as a checklist |
| 13 | మొదటి లింక్ | Pull back to the whole chain, then dive into link 1 (LINK 1) |

---

## Look from Chapter 2 on (user: Ch1 colours "look old")

Blue night grade: `look = dict(LOOKS["night"], grade=(0.98,1.0,1.05), glow=0.04, vignette=0.32, curve=0.18,
dim=(3,5,12), grain=0.008)`, glows cool blue (90,150,255). One new visual device per beat (15+ styles per chapter),
never the same card twice in a row. Two sound hits per chapter, no whooshes.

## Chapter 2: link 1, robots and AI take the work (`videos/musk_uhi/ch2/`, about 1:49)

**Voice:** one Charon take (take 1 of 4 from the 4-take run), ASR spelling-only variants listed in `delivery.json`
`voice.asr_allow`. **Sound:** `impact` on the 10-20% unemployment beat, `stamp` on the verdict.

| Line | Shot (device, from `ch2/scene.py`) |
| --- | --- |
| 0 | Big steel LINK 1 (`LinkHero`) turns amber; ROBOTS + AI |
| 1-3 | Amodei cut-out (AM) beside a typed news card (`TypedCard`, marker highlights "half", "10-20%"); 50 desks go dark (`DeskGrid`); unemployment gauge into the red band (`Gauge`), impact |
| 4-5 | Office tower, lit floors go dark top-down, ID badges rain (`Tower`): TCS 12,000 / 4-5 LAKH AT RISK |
| 6 | Optimus cut-outs on a conveyor belt (`Conveyor`), Gigafactory print, 20,000 / WEEK |
| 7-9 | 300-year timeline: steam (Flying Scotsman), electricity (pylons), computer (ENIAC); jobs line keeps rising (`JobsLine`) |
| 10-11 | Translation price tag $0.20 → $0.02, MS cut-out, FSD clock spinning (`Clock`) "3 YEARS" since 2015 |
| 12 | EASY vs HARD: code panel vs rusty pipe + gripper (`CodePanel`, `Pipe`) |
| 13-15 | Verdict stamps (stamp sfx), link back to LinkHero, LINK 2 teaser |

## Chapter 3: link 2, everything gets cheap? (`videos/musk_uhi/ch3/`)

**Sound:** `impact` on TV −98% ("తొంభై"), `stamp` on the green/red verdict ("రెడ్").

| Line | Shot (device, from `ch3/scene.py`) |
| --- | --- |
| 0-1 | Drawn TV (`TV`) at frame 0, EVERYTHING GETS CHEAP? / PROOF: YOUR TV; ₹100 → ₹2 slam, impact |
| 2 | Khosla typed card, "deflationary" highlighted |
| 3-4 | Price-index chart 1997 = 100 (`Chart`, OWID): TVs fall, college ×3, childcare, medical rise; ONE SIMPLE RULE |
| 5 | Two-column ledger (`Ledger2`): CHEAPER (machine-made) vs PRICIER (land, people, permission) |
| 6 | Bricks rise by robot arm on a glowing Hyderabad plot (`Bricks`): ROBOTS CAN BUILD IT / LAND CAN'T BE MADE |
| 7-9 | Data-centre bars 415 → 945 TWh (IEA), > ALL OF JAPAN TODAY, Optimus cut-out, AI vs YOU: FOR POWER |
| 10-11 | ENERGY + MASS callback from Ch1 = POWER, = LAND, STILL SCARCE, MUSK HIMSELF |
| 12 | Verdict stamps GOODS: GREEN / LAND · HOME · POWER: RED (stamp sfx) |
| 13-14 | RENT EATS IT ALL, cheque (illustration); LINK 3: WHERE DOES THE MONEY COME FROM? |

## Chapters 4-8 (built overnight 20-21 Dec, same hard-cut style as chapters 2-3)

Shared code: `videos/musk_uhi/common/kit.py` (imports ch2/ch3 items; `setup()` gives CutFilm hard cuts, `living()` per-shot
items with 0.3 s pre-roll, `dark()` glow and `page()` S143 newspaper page; adds `LinkColor` red/amber→red links,
`Flow` company→salary→you money pipe that snaps to an OWNER node, `ChainRow` five-link verdict chain).
Every shot has a real photo or cut-out; big text sits beside the subject or behind it (z=20), never over a face.
Sound: about two cues per chapter; the single intense hit of the film is the `boom` on Link 4 RED (ch5).

| Ch | Folder | Shots (one per line, extra cuts on key words) | Real material |
| --- | --- | --- | --- |
| 4 Link 3 checks without inflation | `ch4/` | link hero → Musk + cheque → Gigafactory + Optimus → money/goods bars → Kenya 10,500 / 15% → Econometrica page → Fed + covid checks → FRBSF page (+3 points) → USA 4% vs 2.5% bars → Kenya WORKED / USA FAILED → timing → money chases land/homes/power → tax whom? → robots = owners → AMBER verdict → link 4 teaser | Kenya market (Amr F.Nagy), Fed Eccles building, $100 note, TCS Hyderabad, pylons, park |
| 5 Link 4 who owns the robots | `ch5/` | link hero → Flow pipe → pipe snaps to OWNER (impact) → Fortune Dec 2026 page (Musk) → "YOU JUST RENT THEM" behind Musk → rent = pay the owner → Altman + Amodei → Altman essay page → $13,500 behind Altman → 3% token tax behind Amodei → Alaska pipeline → $2,000, jobs no drop → ownership vs charity → Khosla page → federal = USA → India IT 56 lakh / 7% → jobs ours, profits theirs → RED verdict (boom) → suppose it's solved → Keynes teaser | Sam Altman (TechCrunch CC BY 2.0), Trans-Alaska pipeline (Luca Galuzzi), Keynes 1933 (PD) |
| 6 Link 5 life without work | `ch6/` | link hero → Nation & Athenaeum 1930 page (Keynes) → 15 behind Keynes → 4x-8x richer → 15 hours? → more than others → free-money tests → Finland (Helsinki) → OpenResearch page (+ health stamp) → competition moves to land/status/attention → machines right, us wrong → AMBER→RED verdict → can we trust him? | Helsinki (Ralf Roletschek), Tesla Model 3 |
| 7 The man behind the promise | `ch7/` | title + Musk → delivered (Falcon landing) vs late (FSD) → profitable since 2019 (Fremont factory) → quote behind Musk → $1 TRILLION behind Musk (impact) → Yahoo Finance pay-package page → Optimus: belief raises robot value → WHO BENEFITS? → scorecard | Falcon Heavy landing (SpaceX CC0), Tesla Fremont (Steve Jurvetson CC BY 2.0) |
| 8 Verdict | `ch8/` | ChainRow colours snap in on the words → engineering STRONG → power & human nature WEAK → ownership is the problem → tech possible / politics unsolved → 1930 behind Keynes → 2026 behind Musk → final chain with link 4 glowing, question to the comments (shimmer) | cut-outs only, same sources as earlier chapters |

Pipeline per chapter: `scripts_in/musk_uhi_chN_onetake.json` (4 one-takes, Charon) → `tools/voice_prep.py --speed 1.15
--max-pause 0.14` → lines with 0.06 s gaps → `build_narration.py --lead 0.12 --tail 1.0` → ASR check → scene strip review →
`--cues`, `build_sfx`, `mix --lufs -15` → 2560x1440 render → preview gate → 64-frame sheet checked against `docs/MISTAKES_LOG.md`.
Full film: intro v4 + ch1-ch8 joined at 2560x1440 (intro upscaled), checked again as one file.
