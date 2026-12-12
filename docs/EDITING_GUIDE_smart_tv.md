# Smart TV is watching you (Hidden Cost #1): editing guide

Status (12 Dec 2026): script written by Ramakanth and approved. This guide is the build plan. **No voice or render until Ramakanth says go. Never upload to YouTube.**

Format 1080x1920, 30 fps, about 38-40 s. Series tag `HIDDEN COST #1`, small, top-left, on every scene.
Voice: Gemini TTS `Charon`, one take (`TELUGU_VOICE_GUIDE.md`). **`meta.voiceSpeed: 1.0`.** This is the channel's first voice test: natural speed against the old 1.12-1.15x delivery (growth plan, test 1). Style prompt: a warm, sharp 28-year-old Hyderabadi tech creator telling a friend something creepy he just found out. Quietly amused, not dramatic.
Rules: `docs/TECH_SHORTS_PLAYBOOK.md` and skill `tech-shorts-playbook`, plus the 12 Dec quality audit (below).

## What this video does differently (from the 12 Dec audit against 5 top Shorts)

The AI Singularity Short (50.7% stayed, 0:14 average view) lost to Shorts that show **the real thing moving**. The rules for this build:

1. **Footage first.** At least 60% of runtime is real moving footage: a real TV in a room, real TV menus, real news pages. Motion graphics only where footage can't explain (the ACR data path).
2. **One subject and one caption lane per frame.** Keyword captions sit in one fixed lower-third lane. No headline, meters and stickers stacked together.
3. **Frame 1 = the shock, already moving.** No title card.
4. **No sound on every cut.** Hits only on the 4 beats marked below.
5. **Target motion score >= 15** (mean frame difference at 5 fps, 36x64; AI Singularity was 10.0, the hits were 18-19). Check it with the snippet in "QA" before sending a preview.

## Script (as approved; TTS version is phonetic)

On-screen and approved text: `/mnt/project-files/hidden_cost_01_smart_tv/script_final.md` (project files).
`meta.tts.script` (phonetic: no ASCII digits or English words, per AGENTS.md section 4):

```
మీరు టీవీ చూస్తుంటే, మీ టీవీ మిమ్మల్ని చూస్తుంది — ప్రతి అర సెకనుకు ఒక స్క్రీన్‌షాట్ తీస్తుంది!
ఇది పుకారు కాదు. అమెరికాలో శాంసంగ్, ఎల్‌జీ, సోనీ సహా ఐదు టీవీ కంపెనీల మీద ఆల్రెడీ కోర్టు కేసే కూడా పడింది.
దీనికి కారణం టీవీలోని ఏసీఆర్ టెక్నాలజీ. మీరు సినిమా చూసినా, మ్యాచ్ చూసినా, హెచ్‌డీఎంఐ కనెక్ట్ చేసి ఏం చూసినా… టీవీ ఆ స్క్రీన్‌ని స్కాన్ చేసి సర్వర్‌కు పంపుతుంది. అందుకే అవే యాడ్స్ మీ ఫోన్‌లో వస్తాయి.
అంతేకాదు — ఎల్‌జీ టీవీలు స్టాండ్‌బైలో ఉన్నా మైక్ ద్వారా ఆడియో రికార్డ్ చేసే రిస్క్ ఉందని రీసెర్చర్లు చూపించారు; అయితే ఎల్‌జీ దీన్ని ఖండించింది.
ఇప్పుడు శాంసంగ్, ఎల్‌జీ కేసు సెటిల్ చేసుకుని, ఇకపై పర్మిషన్ అడుగుతామని చెప్పాయి. కానీ అది టెక్సాస్ వాళ్లకు మాత్రమే! మనం టీవీ కొన్న రోజే చదవకుండా అగ్రీ నొక్కేశాం కాబట్టి, ఆ పర్మిషన్ మనమే ఇచ్చేశాం.
దీన్ని మీరు ఆపడానికి ముప్ఫై సెకన్లు చాలు. టీవీ సెట్టింగ్స్ లో ప్రైవసీ కి వెళ్లి, ఏసీఆర్, లైవ్ ప్లస్ లేదా వ్యూయింగ్ ఇన్ఫర్మేషన్ ఆఫ్ చేయండి.
ఇప్పుడే ఆపకపోతే, ఇవాళ రాత్రి కూడా…
```

`meta.hook.payoff`: "Your smart TV screenshots what you watch every 0.5 seconds".
`meta.publish.keywords`: `["Smart TV ACR", "Samsung", "LG", "Sony", "Smart TV privacy"]`.

## Shot list

Times are approximate. Re-time to the voice with `anchorText` on the first Telugu word of each line. Templates are in `docs/PRO_TEMPLATES.md` and `docs/STUDIO_STYLES.md`.

| # | Time | Line (anchor) | Template / engine | What's on screen | Media | Sound |
|---|---|---|---|---|---|---|
| 1 | 0.0-2.8 | మీరు టీవీ చూస్తుంటే | `raw_clip` (ffmpeg) + `pro_callout` overlay | A bright living room with a TV playing, slow push-in from frame 1. A white shutter flash on the TV screen at 0.5 s, 1.0 s, 1.5 s... and a small "0.5s" timer chip. Caption lane: `EVERY 0.5 SEC` | `video_search` "family watching smart tv living room" (Pexels/Pixabay), 4 s, landscape → `fit: blur_pad` is NOT allowed here: use a vertical clip or crop to fill | **beat**: camera-shutter click on each flash (soft) |
| 2 | 2.8-4.6 | ఇది పుకారు కాదు | `pro_newspaper` | Real lawsuit headline typed and marker-highlighted: "Texas sues 5 TV makers" | `web_screenshot` of the Texas suit article (TechRadar / Yahoo), `highlightText` | none |
| 3 | 4.6-7.6 | అమెరికాలో శాంసంగ్ | `pro_vox_stack` or `pro_cutout_stage` | 5 real TV product photos (Samsung, LG, Sony, TCL, Hisense) dropping into a row; brand name under each, small | `image_search` Wikimedia "Samsung television", "LG OLED TV" etc. Product photos, not logos as hero | none |
| 4 | 7.6-9.4 | ఏసీఆర్ టెక్నాలజీ | `pro_keynote_glow` | "ACR" big, with "Automatic Content Recognition" underneath, glowing over a dimmed TV frame | from shot 1 clip, darkened 40% | **beat**: low hit |
| 5 | 9.4-13.5 | సినిమా చూసినా, మ్యాచ్ చూసినా, హెచ్‌డీఎంఐ | `pro_montage` (3 x 1.2 s) | Real footage on a TV screen: a film scene, a cricket match, a set-top box / HDMI cable plugging in. Each with a small scan line sweeping the screen | `video_search` "cricket match on tv", "hdmi cable plug tv", "watching movie tv". Footage on a TV, not broadcast clips | none |
| 6 | 13.5-17.0 | స్కాన్ చేసి సర్వర్‌కు పంపుతుంది… యాడ్స్ మీ ఫోన్‌లో | `pro_node_flow` | TV → tiny frame thumbnails flying out → server → phone. The phone lights up with an ad for the same thing that was on TV. One path, 3 nodes, expo-out | built in code | none |
| 7 | 17.0-22.0 | అంతేకాదు — ఎల్‌జీ టీవీలు స్టాండ్‌బైలో | `raw_clip` + `pro_callout` | A TV in standby (black screen, red standby LED) in a dark room, slow push to the TV's mic area. A small audio waveform pulses. Label chip, always visible: `RESEARCH DEMO · HACKED TV · LG DENIES` | `video_search` "tv standby light dark room". Label is required for accuracy (see the fact sheet) | none |
| 8 | 22.0-25.0 | శాంసంగ్, ఎల్‌జీ కేసు సెటిల్ | `pro_newspaper` | Real settlement headlines (Fox 4 LG, Samsung). Marker on "Texas" | `web_screenshot` of both articles | none |
| 9 | 25.0-27.0 | టెక్సాస్ వాళ్లకు మాత్రమే | `pro_map` / `pro_atlas_zoom` | Texas outline glows, then the camera pulls out and across to India (official boundary) | map engine | **beat**: whoosh on the pull-out |
| 10 | 27.0-31.0 | అగ్రీ నొక్కేశాం | `pro_app_flow` (TV UI) | A TV setup "Terms & Privacy" screen with a long scroll of text and a big highlighted `AGREE`. A cursor clicks it without reading | built in code as a TV-style UI (generic, no brand UI copied) | soft click |
| 11 | 31.0-37.0 | సెట్టింగ్స్ లో ప్రైవసీ | `raw_clip` (best) or `pro_app_flow` | Real TV menu: Settings → Privacy → the toggle goes OFF. On-screen names: `Samsung: Viewing Information Services` / `LG: Live Plus` / `Sony: Samba Interactive TV`, one per 1.5 s | **Ramakanth's own phone video of his TV menu (20 s)** if available; otherwise a code-built menu in `pro_app_flow` | **beat**: toggle "click" on OFF |
| 12 | 37.0-39.0 | ఇవాళ రాత్రి కూడా… | `raw_clip` | Same living-room shot as #1, at night, TV glowing, one shutter flash, cut on the last word so it loops into frame 1 | shot 1 clip, colour-graded blue/dark (frame stays readable) | none |

Captions (`mode: "keywords"`, fixed lower-third lane, 2-3 words): `EVERY 0.5 SEC`, `5 TV BRANDS`, `ACR`, `MOVIE · MATCH · HDMI`, `ADS ON YOUR PHONE`, `MIC IN STANDBY?`, `SETTLED`, `ONLY TEXAS`, `YOU CLICKED AGREE`, `30 SECONDS`, `TURN IT OFF`.

## Sound

- Music: `palette: "intense"`, quiet bed at -18 dB under the voice, a low pulse from shot 7 to shot 9, lifting slightly at shot 11 (the fix).
- Beats (4): shots 1, 4, 9, 11. No other cut SFX. No alarm in this video.

## Media and credits

- Footage: Pexels / Pixabay (free licence) through `video_search`; credit in the description.
- News pages: `web_screenshot` of public article pages (TechRadar or Yahoo for the suit, Fox 4 for LG, stateofsurveillance.org or Malwarebytes for Samsung). Show the page, not a full article reproduction.
- TV product photos: Wikimedia Commons (credited). No brand logos as the main subject.
- No copied TV-maker UI. Menus are either Ramakanth's own phone recording or a generic code-built menu.

## Fact sheet (keep on-screen labels accurate)

| Claim | Status | Source |
|---|---|---|
| Texas sued Sony, Samsung, LG, Hisense, TCL on 15 Dec 2025. ACR "can capture screenshots every 500 ms" | Allegation in the suit | https://www.yahoo.com/news/articles/texas-just-put-smart-tv-121018611.html |
| Samsung settled 26 Feb 2026, consent screens for Texans | Fact | https://stateofsurveillance.org/news/smart-tv-acr-lawsuits-samsung-settlement-roundup-2026/ |
| LG settled with Texas, alerts users about data collection | Fact | https://www.fox4news.com/news/lg-smart-tv-acr-data-collection-texas-settlement |
| LG mic in standby | Researchers showed a **compromised** TV could capture audio in standby. LG denies routine recording. Shot 7 label must say so | https://www.malwarebytes.com/blog/privacy/2026/09/lg-tv-flaws-could-let-attackers-listen-in-even-in-standby-mode |
| Menu names | Vary by model and year | https://www.malwarebytes.com/blog/news/2026/03/samsung-tvs-stop-spying-on-viewers-in-texas-heres-how-to-disable-acr-anywhere |

## QA before any preview

1. `node scripts/validate_storyboard.mjs` (no R17 / R18 / R19 / R20 errors) and `cd engines/remotion && npx tsc --noEmit`.
2. After render: `scripts/qa_video.py` with no `hook`, `glitch` or `sound` error. Look at frame 0 at full size.
3. Motion score >= 15:
   ```bash
   ffmpeg -v error -i final.mp4 -vf fps=5,scale=36:64 -f rawvideo -pix_fmt rgb24 - | python3 -c "import sys;d=sys.stdin.buffer.read();n=36*64*3;f=[d[i:i+n] for i in range(0,len(d)-n+1,n)];m=[sum(abs(a-b) for a,b in zip(f[i],f[i-1]))/n for i in range(1,len(f))];print(round(sum(m)/len(m),1))"
   ```
4. Contact sheet at the same timestamps as `quality_audit/top_shorts_compare/ours_vs_top5.jpg` (0, 0.5, 1, 1.5, 2, 3 s, then every 2-3 s), shown next to the Zack D. Films row.
5. `title_and_description.txt`: one title, one description, `scripts/check_publish_text.py` passes.
