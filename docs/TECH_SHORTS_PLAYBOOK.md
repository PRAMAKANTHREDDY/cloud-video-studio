# Tech Shorts playbook (channel rules from Dec 2026)

> **Telugu Shorts: `docs/GROWTH_RULES.md` (27 Dec 2026) wins** on topic, opening, length, text size, captions, visuals and the ending.

The channel now makes **tech and interesting tech facts** for viewers who like tech: AI, chips, space tech, gadgets, the internet, big engineering. The voice stays spoken Telangana Telugu (Ramakanth's own recording, `docs/ORIGINALITY_RULES.md`; Charon only when he allows it, `TELUGU_VOICE_GUIDE.md`). **What is on screen is English or Tenglish.**

These rules come from the SpaceX space data centre Short: 1.2K views, because **55% of viewers swiped away in the first 3 s**. Average viewed was 70%, so the body was fine. The opening lost them:

| What went wrong | Rule now | Enforced by |
|---|---|---|
| The script opened on the problem ("power and water on Earth aren't enough...") | The **payoff or shock is the first line** and the first frame | `meta.hook.payoff` (R17 warns when missing); script review |
| A dark space frame opened the video | **Bright first frame** (mean luma >= 70/255, aim for >= 95) | `qa_video.py` hook check (ERROR), validator R17 on dark `bg` |
| A black frame at 2.9 s | **No black, dark or fade frame in the first 3 s**, checked on every frame | `qa_video.py` hook check (ERROR), validator R17 on fade transitions |
| Telugu script on screen | **No Telugu script on screen.** Big English / Tenglish keywords | validator R17 (ERROR), `script_captions.py` refuses |
| A whoosh on every slide change | **Sound only on key beats** (`"beat": true`) | `sound_design.py`, `stitch_final.py`, validator R18, QA `sound` |
| The alarm played 3 times | **One alarm per video at most** | `sound_design.py` drops extras, validator R18 (ERROR), QA `sound` |
| The power-grid city animation was "good, not great" | **The craft bar below** | review + `shorts-qa-checklist` |

---

> **Since 26 Dec 2026, `docs/STORY_RULES.md` wins on story, length, pacing and the ending.** Read it first.

## 1. Topic and script

- **Topics:** tech that makes someone say "wait, what?". Each Short is one surprising fact, a number, a product, or a "how does this work". Science and space are in when the angle is the tech.
- **Line 1 is the payoff.** Open on the result or the shock, then explain. Bad: "Earth doesn't have enough power for AI..." Good: "Musk is putting 10 lakh AI satellites in space!"
- Put the payoff in `meta.hook.payoff` (one English line). The first spoken line and the first frame both say it.
- Problem → why → twist → question comes **after** the payoff, never before it.
- End on a closing thought that loops back to the first frame. The comment question goes in the description and pinned comment.

## 2. Hook (first 3 s)

1. **Frame 1 is complete:** the payoff (number, product, claim) is already on screen, full size. No build-up, no fade-in, no empty box waiting for text. The first caption page has no pop-in.
2. **Bright:** light paper, electric blue, white, yellow, or a well-lit product. No dark space, no night city, no black bg. Mean luma >= 70/255 (QA ERROR below), aim for >= 95.
3. **No black or fade frames in 0-3 s:** hard cuts, whips or match cuts only. No `fade`, `fadeblack`, `iris` or dip. `qa_video.py` checks every frame, so a single black frame (SpaceX at 2.9 s) fails.
4. **It moves on frame 1:** a push-in, counter or element already in motion.
5. Dark looks (space, night) can come later in the video, after 3 s.

## 3. Captions: big English / Tenglish keywords

`meta.captions`:
```json
"captions": { "enabled": true, "mode": "keywords", "fontPx": 92, "burn": true,
  "keywords": [
    { "text": "10 LAKH satellites", "key": "10 LAKH", "anchor": "పది" },
    { "text": "SPACE lo DATA CENTRE", "key": "SPACE", "anchor": "స్పేస్" },
    { "text": "ZERO water", "key": "ZERO", "atSec": 21.4 }
  ] }
```
- Latin letters only: English, or Tenglish ("SPACE lo DATA CENTRE", "chala FAST"). No Telugu script.
- **2 or 3 words** a page, upper-case, bold (Noto Sans Black in CI), **80-100 px** at 1080 wide, 8 px black outline, soft shadow.
- **Key word in yellow** `#FFD60A`, the rest white. Without `key` the first word is yellow.
- Timed on the voice: `anchor` = the Telugu word in `meta.tts.script` when the keyword should appear (searched forward from the previous one), or a fixed `atSec`. A page stays until the next one (0.8-1.6 s).
- Sits in the lower-middle band (above the Shorts UI); never over the subject's face or a stat.
- Text inside the templates (strips, labels, stamps) follows the same rule: English or Tenglish keywords, never Telugu script. The validator (R17) fails Telugu anywhere in `props` (except `anchorText` and notes).

## 4. Sound

**Default:** plain slide changes are **silent**. The music bed and the voice carry the edit.

- Mark the **3-6 key beats** of a 45 s Short with `"beat": true` on the scene: the hook, the big number, the twist, the payoff/question. Only those cuts get a sound. (Template sounds inside a shot, like a counter tick or a stamp, still play.)
- **Palettes**, chosen by topic mood (`meta.sound.palette`, default `"auto"`; per scene `"sfxPalette"`):

| Palette | When | Sounds |
|---|---|---|
| `pleasant` | explainers, wow facts, products, the future, calm or reveal moods | `swell` (soft airy swell that peaks on the cut), `softriser` (clean glide), `click` (subtle UI click), `chime` (glass chime when a number lands), `softhit` (round thump), `airwhoosh` |
| `intense` | danger, collapse, scams, war, the twist; tension or heartbeat moods | `slam`, `subdrop`, `tensionriser`, plus `whoosh`, `glitch` |
| `auto` | default | per scene: `tension` / `heartbeat` mood → intense, otherwise pleasant |

- **Alarm / alert: at most once per video**, on the single biggest danger beat, under -10 dB. `sound_design.py` keeps the first and drops the rest; the validator (R18) fails a storyboard that asks for two.
- No sound on every word pop. Kinetic text gets at most one accent per line.
- `meta.sound.cutSfx: "all"` brings back a sound on every cut. Don't use it (R18 warns).
- After a render, `out/_sound/sound_cues.json` lists every cue; `qa_video.py` fails on more than one alarm and warns when over half the cuts have a sound.

## 5. Animation craft bar (premium, stylish, clean)

The power-grid city shot was "good, not great": too many small elements doing similar things, mixed styles, and easing that started and stopped together. The bar:

1. **One idea per shot, one focal point.** At most 3 moving element groups on screen. If you need a 4th, it is a new shot.
2. **Fewer, bigger elements.** The main element fills 50-70% of the free area. No rows of tiny icons or busy city grids; show 3 big buildings, not 30 small ones.
3. **Easing:** entrances use expo-out / `EASE_OUT` (`core/motion.ts`, cubic-bezier 0.16, 1, 0.3, 1), 0.35-0.7 s. Moves between states use `EASE_IN_OUT`. Never linear, never bouncy springs on serious topics, overshoot only on kinetic words (<= 6%).
4. **Stagger, don't sync:** groups enter 60-120 ms apart, in reading order. Nothing pops in all at once.
5. **Always alive:** one slow camera drift (`cameraMove`, 3-8% over the shot) under everything. No shake, no wobble, no flashing.
6. **One palette per video:** paper `#F6F7FB`, ink `#0B1020`, electric blue `#2F6BFF`, key yellow `#FFD60A`, alert red `#FF3B30` (the twist only). Add one topic colour at most.
7. **One type family:** Noto Sans Black / ExtraBold for keywords and numbers, Bold for labels. No mixed fonts, no outline + shadow + gradient on the same text.
8. **Clean lines:** 5-8 px ink outlines on shapes at 1080 wide, rounded corners 10-24 px, flat fills with one soft shadow. No glow on everything; glow only on the one thing that matters.
9. **Designed transitions on beats only:** match cut, mask wipe, zoom-through or whip, on the 3-6 key beats. Everything else is a clean hard cut.
10. **Numbers count up, bars race, lines draw on**, and finish at least 1 s before the cut, then hold.
11. **Check it like a pro:** put 3 of our frames next to 3 frames from a top tech Short (Vox, Kurzgesagt, Johnny Harris style). If ours looks busier or flatter, simplify first, then add depth.

`tools/demos/tech_hook_sound_demo.py` is an 11-second reference for these rules: payoff and a bright first frame, keyword captions, sound only on beats, one alarm, expo-out easing, and the 4-colour palette. It also renders a "before" version with the SpaceX mistakes, which fails `qa_video.py`.

## 6. Checklist before a render

- [ ] Line 1 of the script is the payoff; `meta.hook.payoff` is set.
- [ ] Scene 0 shows the payoff in big words on a bright background and has no fade.
- [ ] No `fade` / `fadeblack` / `iris` transition in the first 3 s.
- [ ] `captions.mode` is `"keywords"`, 2-3 words a page, key word set, no Telugu script anywhere on screen.
- [ ] 3-6 scenes have `"beat": true`; `meta.sound.palette` fits the topic.
- [ ] At most one `alarm` in the whole storyboard.
- [ ] Every shot passes the craft bar (one idea, <= 3 moving groups, palette, type, easing).
- [ ] `node scripts/validate_storyboard.mjs` has no R17 / R18 errors, and after the render `qa_video.py` has no `hook` or `sound` error.

---

## 7. Visual richness and clean frames (from the AI singularity Short, 12 Dec 2026)

Ramakanth's review of v1/v2: "low effort, no understanding of the framework", "plain, no images, boring", and a visible glitch in the first seconds. These are now hard rules:

| What went wrong | Rule now | Enforced by |
|---|---|---|
| Scenes were text on a flat or dark background (node flow, terminal, keynote, strike, curve) | **Every scene shows a real picture, cut-out or footage.** Text-only scenes only as punctuation (<= 1.2 s), never two in a row, and at least 80% of scenes have images | validator **R19** (ERROR); `meta.allowTextSlides: true` only for template demos |
| Clip-art illustrations instead of real subjects | **Real background-removed cut-outs** (rembg + white sticker edge) of the actual subjects: people, animals, objects, the named public figures. Licensed sources only (Wikimedia Commons PD / CC0 / CC BY / CC BY-SA, credited), never NC / ND | review; credits file next to the cut-outs |
| Templates used as slides | Build the beat in **`pro_cutout_stage`**: layered cut-outs with keyframed moves, depth blur, glow / rings / circuits / hologram looks, text behind the subject, meters. One story action per shot (the brain flies from the man to the dog), not a caption on a background | review + `shorts-qa-checklist` |
| A number / claim shown as plain text ("100 YEARS") | **Vox collage:** the giant number sits *behind* cut-outs of the people or things it is about (inventors and engineers behind "100 YEARS", a hologram AI brain over "100 SECONDS") | review |
| A broken tiled frame at 1.6 s (huge animated `repeating-conic-gradient` rays) | **No full-screen animated CSS conic / repeating gradients.** Draw rays as SVG wedges in one rotating group. **Every frame is checked** for single broken frames | `CutoutStage` uses SVG rays; `qa_video.py` **glitch** check (ERROR) |
| 42 tiled / broken frames when rendering with desktop Google Chrome in new-headless mode | Render with Remotion's **chrome-headless-shell** (default download, or Chrome for Testing `chrome-headless-shell` via `REMOTION_BROWSER`), never the desktop Chrome binary | `qa_video.py` glitch check |
| Cut-outs with part of the person missing (Musk / Altman shoulder cut by the photo edge, ENIAC and JPL people with detached arms and holes) | **Every person cut-out shows the FULL upper body:** head and hair, both shoulders, chest, and any arms / hands in the photo, with nothing cut by the photo edge, no dropped pieces, no holes. Pick photos with room around the person; `src` can list candidate photos and the first that passes is used. A deliberate face close-up needs `"allowPartial": true` | `prepare_cutouts.py` quality gate (rejects, exit 1) |
| Messy ghost copies on a moving cut-out | Motion trails are few (<= 4), blurred and faint, never full-opacity copies | `pro_cutout_stage` `trail` |

**Before sending any preview:** run `node scripts/validate_storyboard.mjs` (no R17 / R18 / R19 errors), run `qa_video.py` (no hook, glitch or sound errors), and look at a contact sheet of one frame every 0.5 s. If a frame looks like a slide, rebuild it with images first.

---

## 8. One title, one description, keywords first (from the AI singularity Short, 12 Dec 2026)

The AI singularity Short was delivered with three title options led by a Telugu teaser (`100 ఏళ్ల పని 100 సెకండ్లలో? | AI Singularity in Telugu`) and a Telugu description with almost no English tech keywords and only a few hashtags at the end. YouTube search then matched it to non-tech searches ("sheru bhai photos", "charizard"). Ramakanth: "next time I need only one refined title and one refined description".

| What went wrong | Rule now | Enforced by |
|---|---|---|
| 3 title options, user had to pick | **Exactly ONE refined title and ONE refined description** in `title_and_description.txt`: a `TITLE` section (one line) and a `DESCRIPTION` section, nothing else | `scripts/check_publish_text.py` (P1, exit 1) |
| Title started with a Telugu teaser | **Title = English tech keyword first** (`meta.publish.keywords[0]`), then a short Telugu / Tenglish hook. Under ~70 characters, no emoji | P2; validator **R20** needs `meta.publish.keywords` |
| Description had no searchable English words | **Line 1 is English keywords and names** (every `meta.publish.keywords` entry), then a 2-3 line Telugu / Tenglish summary, real sources and dated quotes, credits, `Send this to a friend in tech` (once), the closing question | P3 |
| Few, mixed hashtags | **Last line: 5-7 hashtags**, always `#TeluguTech #Tech #Shorts` plus topic tags (`#AI #ElonMusk`), at least one for a keyword, none elsewhere | P4 |
| Emoji and a teaser at the top | No emoji in the title or the first 3 description lines | P2 / P3 |

Shape of the file (full example: `examples/title_and_description_ai_singularity.txt`):

```
TITLE
AI Singularity వచ్చేసిందా? Musk, Altman ఏమన్నారు

DESCRIPTION
AI Singularity explained in Telugu: Elon Musk, Sam Altman, Super AI, AGI, Artificial Intelligence
<2-3 lines Telugu / Tenglish summary>
- Elon Musk (X, 4 Jan 2026): "We have entered the Singularity."
Sources: <real URLs>
Photo credits: <...>
Send this to a friend in tech
<closing question?>
#AISingularity #AI #ElonMusk #SamAltman #TeluguTech #Tech #Shorts
```

Check: `python scripts/check_publish_text.py videos/<name>/title_and_description.txt --storyboard <storyboard.json>` must print `passed` before delivery.

## 9. Subscribers and likes (Ramakanth, 12 Dec 2026: "from next video's lets focus more on getting more subs and getting more likes")

Views come from the feed; subs and likes come from giving the viewer a reason to act. Every new Short does all of these. Each costs no extra render time.

1. **Series promise = the subscribe reason.** Every video belongs to a numbered series (`HIDDEN COST #2`, `SCAM ALERT #1`, `AI vs US #1`) shown as the small top-left tag on every scene. No spoken subscribe or follow line (`docs/STORY_RULES.md`).
2. **Where the ask goes:** on screen only and silent, mid-video, never in the first 15 s and never on the last line (the last line stays the loop into frame 1).
3. **Like = useful takeaway.** When the video gives a fix or a tip (like "turn ACR off"), add the cue on screen with the fix: caption `SAVE THIS` or `DONE? LIKE` for <= 1.2 s. Never spoken.
4. **Comment question that is easy to answer.** End the description and the pinned comment with a yes/no or one-word question about the viewer ("మీ TV లో ACR off చేశారా? Yes / No"). Ramakanth pins it after upload. Replies in the first hour count most.
5. **Tease the next episode.** The pinned comment names the next episode in the series ("Next: Hidden Cost #2, your phone keyboard"). When the next one is out, link it with the Shorts "related video" field.
6. **Measure after 48 hours** in YouTube Studio: subscribers gained per 1,000 views and likes per 100 views (plus stayed-to-watch). Write them in the growth plan scorecard. Keep the version of the ask that wins; change one thing at a time.
