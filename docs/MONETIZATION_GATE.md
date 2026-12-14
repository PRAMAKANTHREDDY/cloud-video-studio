# YouTube Monetization & Green-`$` Gate

Every video in `cloud-video-studio` is automatically checked against the **7 causes of YouTube demonetization, Yellow-`$` (Limited Ads), Content ID claims, Shorts suppression, and YPP Reused / Inauthentic Content rejection**.

## Where It Runs Automatically

1. **Before spending tokens (`scripts/make_video.py`)** — scans the raw script in `<50 ms` and aborts immediately if any hard demonetization or dangerous-tech trigger is present.
2. **Storyboard validation (`scripts/validate_storyboard.mjs`, rule `[R21 monetization]`)** — validates all media URLs, third-party clip durations/ratios, audio muting, BGM paths, watermarks, placeholder ratios, on-screen text, and synthetic AI disclosure in `<10 ms`.
3. **Publish metadata check (`scripts/check_publish_text.py`, rule `[P6 monetization]`)** — checks `TITLE`, `DESCRIPTION`, and `TAGS` for advertiser-blocked terms, dangerous-tech/piracy keywords, competitor repost tags (`#TikTok`, `#TeluguReels`, `#CapCut`), `sub4sub` / scam bait, and YouTube's 15-hashtag spam limit.
4. **Final delivery gate (`scripts/final_gate.py` -> `scripts/gate/monetization.py`)** — verifies the finished `delivery.json` + scans the rendered `.mp4` corners for persistent static third-party watermarks.
5. **Standalone CLI (`scripts/monetization_check.py`)** — run directly on any file at any time:
   ```bash
   python scripts/monetization_check.py scripts_in/my_script.txt
   python scripts/monetization_check.py videos/my_short/storyboard.json
   python scripts/monetization_check.py videos/my_short/title_and_description.txt
   python scripts/monetization_check.py videos/my_short/delivery.json
   python scripts/monetization_check.py out/final_video_vertical.mp4
   ```

## The 7 Checks Enforced

| Check ID | What It Stops | Severity |
|---|---|---|
| `monetization_ad_words` | Profanity, self-harm instructions, gore/extremism, adult/sexual terms, illegal gambling/betting promos (`1xbet`, `rummy earning app`, `బెట్టింగ్ యాప్`) anywhere; shock words (`హత్య`, `ఆత్మహత్య`, `suicide`, `murder`, `terrorist`) in Title / Tags / first 15 seconds | **ERROR** (hard bans) / **WARN** (opening-15s shock words) |
| `monetization_tech_policy` | Instructional hacking (`how to hack wifi/password`, `వైఫై హ్యాక్ చేయడం ఎలా`), cracked software, `mod apk`, `keygen`, `ibomma`/`movierulz` piracy, carding — while allowing legitimate tech news (*"AI hacked a 1994 Jeep"*) | **ERROR** |
| `monetization_reused` | Re-downloaded TikTok/Reels/YouTube Shorts URLs, single third-party clip > `5s` (Shorts) / `8s` (long-form), third-party footage > `45%` of total runtime, unmuted raw third-party clip audio, missing `fairUse: {purpose, credit}`, or `#TikTok` / `#TeluguReels` hashtags | **ERROR** |
| `monetization_watermark` | Assets/URLs from watermarked stock previews or competitor editors (`tiktok`, `capcut`, `inshot`, `kinemaster`, `shutterstock`, `gettyimages`, `istock`, `pond5`) + persistent static corner-logo detection on the rendered `.mp4` | **ERROR** (asset/URL) / **WARN** (MP4 corner scan) |
| `monetization_music` | Commercial / movie / ripped audio paths (`spotify`, `ytmp3`, `bollywood`, `tollywood`, `movie_bgm`, `ost_track`) without `meta.musicLicense` or `music.license` | **ERROR** |
| `monetization_inauthentic` | `> 15` hashtags in description, `sub4sub` / fake-engagement / crypto scam phrases, or `> 50%` empty `bg_dark.png` placeholder runtime | **ERROR** |
| `monetization_synthetic` | Realistic AI media (`flow_`, `veo`, `kling`, `runway`, `midjourney`, `_nb_`, `nanobanana`) without `meta.syntheticDisclosure: true` / `"synthetic_disclosure": true` (reminds you to tick **Altered content: Yes** in YouTube Studio) | **WARN** |

## Mandatory Per-Video YouTube Studio Checklist

`final_gate.py`, `make_video.py`, and `monetization_check.py --checklist` automatically generate `yt_studio_checklist.md` for each video, and **both Claude (`CLAUDE.md`) and Antigravity (`AGENTS.md`)** are required to include this tailored checklist whenever delivering a video or providing YouTube title/description/tags:

1. **Visibility:** Upload **Unlisted / Scheduled** first -> confirm **Copyright: No issues** & **Ad suitability: Green `$`** before switching to **Public**.
2. **Made for Kids:** **No, it's not made for kids** (Age restriction = **No**).
3. **Altered / Synthetic Content (`Show more`):** Dynamically set to **`YES (REQUIRED)`** if realistic AI assets (`flow_`, `veo`, `kling`, `runway`, `midjourney`, `_nb_`, `nanobanana`) are present, else **`No`**.
4. **Monetization & Self-Certification:** **ON** -> **`None of the above`** (or light news context if an opening-15s warning was raised); **Mid-rolls ON** for `>= 8 min` videos.
5. **Paid Promotion:** **Unchecked** (unless sponsored).
6. **Category:** **Science & Technology**.
7. **Language (`Show more`):** Video language = **Telugu**; Title & description language = **Telugu**.
8. **Tags (`Show more`):** Paste the comma-separated `TAGS` line from `title_and_description.txt`.
9. **Shorts Remixing & License:** Standard YouTube License; **Allow video and audio remixing**.
10. **Comments & Pinned Comment:** Comments **On** -> post & **PIN** the closing Telugu question immediately.
