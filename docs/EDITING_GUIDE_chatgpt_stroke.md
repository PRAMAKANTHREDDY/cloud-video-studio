# Editing guide: AI DID WHAT? #2, ChatGPT caught his stroke (9:16 Short, ~45 s)

Script: approved v2 with hook A (`/mnt/project-files/chatgpt_stroke/script_v2.md`). Voice: Gemini Charon, ONE take,
`tools/voice_prep.py --speed 1.15 --max-pause 0.18` (a guard line "బై బై." is appended to the TTS text and dropped,
because Gemini clips the last word of a take).

## Look (the Jeep formula that worked: `docs/EDITING_GUIDE_jeep_ai.md`)
- Real material first: the four real photos of A.'s ChatGPT chat released by Shaare Zedek carry the story (s00b-s04),
  full-frame 9:16, darkened so the serif + Inter caption reads, slow push.
- Cut-out stages (`pro_cutout_stage`) for the hook, the warning, the "first" beat and the loop-back ending:
  big word BEHIND the subject (STROKE behind the laptop, FIRST behind the brain), white sticker edge, glow.
- Every shot uses a different picture; only the ending repeats the hook (loop).
- Styles follow `scripts/style_map.py` (checked with `--shots`): ai_chat lines use pro_cutout_stage / pro_footage_story
  fallbacks, quote lines pro_cutout_stage, story lines pro_footage_story.
- Sound: music bed under the voice (sidechain duck), cut sounds only on beats (hook, noticed, warning = the one alert,
  TIA, 1 in 3, ending).
- Subscribe pill animation in s05 (no voice).

## Shot list
| start | shot | template | picture | on screen | beat |
|---|---|---|---|---|---|
| 0.0s | `s00_hook` | pro_cutout_stage | J2.jpg | STROKE / CHATGPT CAUGHT HIS STROKE / before he knew | yes (intense) |
| 2.8s | `s00b_realchat` | pro_footage_story | C1.jpg | a real chat / about his computer |  |
| 5.3s | `s01_chat` | pro_cutout_stage | K3.jpg | 60 yrs · Jerusalem / my PC keeps freezing, help? / Sure! Let's fix it. |  |
| 8.8s | `s02_scramble` | pro_footage_story | C2.jpg | his messages / started scrambling |  |
| 12.6s | `s03_noticed` | pro_footage_story | C3.jpg | but ChatGPT / noticed instantly | yes (pleasant) |
| 15.2s | `s04_warning` | pro_cutout_stage | C4.jpg | “I'm concerned that / what you're saying / isn't coherent” / CALL EMER | yes (alarm) |
| 19.9s | `s05_speech` | pro_footage_story | P1.jpg | then his speech / failed too |  |
| 23.3s | `s06_hospital` | pro_footage_story | H1.jpg | straight to / the hospital |  |
| 25.0s | `s07_tia` | pro_footage_story | M3.jpg | diagnosis / transient ischemic attack | yes (intense) |
| 27.4s | `s08_first` | pro_cutout_stage | G5.jpg | FIRST / first known case / say Shaare Zedek doctors |  |
| 30.4s | `s08b_unrelated` | pro_footage_story | E3.jpg | caught on its own / in a chat about a PC |  |
| 33.5s | `s09_onein3` | pro_footage_story | A4.jpg | untreated? / major stroke within a year | yes (intense) |
| 37.7s | `s10_notdoctor` | pro_footage_story | E2.jpg | but remember / AI is not a doctor |  |
| 40.9s | `s11_question` | pro_footage_story | B1.jpg | could AI / save your life? |  |
| 43.5s | `s12_comment` | pro_cutout_stage | J2.jpg | STROKE / LIFESAVER or RISK? / comment below | yes (pleasant) |

## Build
```
python3 tools/chatgpt_stroke/make_storyboard.py segments13.json storyboard.json assets/voice/chatgpt_stroke_charon.wav
python3 scripts/render_local.py --storyboard storyboard.json --out-dir out/chatgpt_stroke --skip-cutouts
python3 scripts/final_gate.py videos/chatgpt_stroke/delivery.json
```
Third-party photos, voice and music stay local (git-ignored): `assets/images/chatgpt_stroke/`, `assets/voice/chatgpt_stroke_*`.

## Credits
Chat photos: Shaare Zedek (via JFeed, news use). Wikimedia Commons: Mustang Joe (CC0), Raimond Spekking (CC BY-SA 4.0),
Peter Placzek (CC0), Nizzan Cohen (CC BY 4.0), Lizadeborah03 (CC BY-SA 4.0), Wellcome Collection (CC BY 4.0), PikiWiki Israel (PD),
Wikimedia user (CC BY-SA 3.0, Hadassah ER sign), Ilan Ossendryver (CC BY 4.0), Hanay (CC BY-SA 3.0), Edeh Sophia (CC0), Dennis Cortés (CC0).

## v2 changes (after user feedback)

- Subscribe pill now reads "Uncovered Telugu" (FootageStory `subscribe.channel`, default "Uncovered Telugu").
- Hook laptop cut-out: `holo`, orange circuits (10) and a `lightSweep`.
- s07_tia: `pro_text_portal` ("TIA" portal into the MRI photo M3).
- s09_onein3: `pro_cutout_stage` over the A4 ambulance photo, big "1 in 3" slam, CDC source.
- FxPack per shot (`inTransition` / `filter` / `lightSweep`): see `FX` in `tools/chatgpt_stroke/make_storyboard.py`.
- Do not use `slice_wipe`, `card_flip_3d` or `paper_rip` on full-frame shots: each left a one-frame black flash at the cut. Use whips / zoom cuts / film_flash.
- Frame check: `signalstats` YAVG scan of every frame; nothing under 45 in v2.
