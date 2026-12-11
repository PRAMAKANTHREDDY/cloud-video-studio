# Telangana / Hyderabadi Telugu Creator Voice Recipe

This guide documents the exact 5-step workflow baked into **Cloud Video Studio** for generating natural, human **Telangana / Hyderabadi Telugu** creator narration with **Gemini 3.8 Flash TTS**.

---

## Voice for Shorts: one take, no gaps (mandatory, learned on the SpaceX Short, Dec 2026)

What went wrong: each line was a separate TTS call (different runs, two API keys), so the voice changed between lines (pitch 120-186 Hz, loudness spread 4.7 dB). Every clip also kept 0.1-0.9 s of TTS silence at its edges, which stacked into audible gaps between shots. And "…", "—" and commas left 0.2-0.6 s holes between words.

Rules:
1. Generate the **whole script as ONE take**: one TTS call, one key, temperature 0.7, one line per row (`scripts_in/<video>_onetake.json`, `"timeoutSec": 300`). Never stitch lines from different calls, runs or keys.
2. Split, trim and level with `python3 tools/voice_prep.py take.wav scripts_in/<video>_segments.json OUT --speed 1.12` (add `--prior old/segments.json` if single-line takes exist). It cuts at the pauses, trims every clip to speech, squeezes pauses inside a line to at most 0.18 s, and matches every line to -16 dB.
3. The gap between lines in the mix is 0.06 s (twist beat 0.30 s). Never add fixed padding on top of the TTS silence.
4. `voice_prep.py` writes `qa_voice.json` and exits 1 on edge silence, long pauses or a loudness spread over 1.5 dB. Do not render until it passes, and listen to the lines at every shot cut once.

## Step 1: Google AI Studio (Manual) or GitHub Actions (`GEMINI_API_KEY`)

### Option A — Manual in Google AI Studio (Free Interactive Control)
1. Go to [Google AI Studio — Generate Speech](https://aistudio.google.com/generate-speech).
2. Configure:
   - **Model:** `Gemini 3.8 Flash TTS` (`gemini-3.8-flash-tts`)
   - **Mode:** Single-speaker audio
   - **Voice:** **`Charon`**
   - **Temperature:**
     - **`1.1 – 1.2`** for single-part / short videos (maximum human pitch variation & expressive storytelling).
     - **`0.8 – 0.9`** for 10+ min multi-part videos so Part 1, Part 2, and Part 3 keep consistent vocal pitch.
3. Download each `24 kHz PCM` `.wav` into `assets/voice_parts/` (e.g. `part1.wav`, `part2.wav`, `part3.wav`) and list them in `storyboard.json` (`meta.voiceParts`) or leave `meta.voicePartsDir: "assets/voice_parts"`. CI will automatically trim dead air (`>0.4s`) and RMS-match parts to `-16 dB` without ever touching pitch.

### Option B — Fully Automated in GitHub Actions
1. In GitHub repo **Settings → Secrets and variables → Actions**, add **`GEMINI_API_KEY`**.
2. Set `meta.tts.provider: "gemini"` in `storyboard.json`.
3. `scripts/generate_voice_and_captions.py` automatically splits scripts >500 words into ~450-word chunks, calls `gemini-3.8-flash-tts` (`Charon`, `temperature=1.1` for 1 chunk or `0.85` for multi-chunk), applies Step 5 silence trim + `-16 dB` RMS matching, and extracts Telugu word-level captions (`language="te"`).

---

## Step 2: Exact "Anti-Robot" Style Instructions

**For Long-Form Documentaries (8–15 min):**
```text
Speak casually, warmly, and naturally like a sharp 28-year-old Telangana / Hyderabadi YouTube creator telling a jaw-dropping real-life story to a friend — expressive human pitch variation, conversational rhythm, genuine curiosity and shock on plot twists, ZERO stiff news-anchor or robotic narrator tone:
```

**For Fast-Paced YouTube Shorts (brisk natural delivery WITHOUT artificial `atempo` speedup):**
```text
Speak briskly, energetically, and naturally like a sharp 28-year-old Telangana / Hyderabadi YouTube Shorts creator telling a shocking true-crime mystery to a friend — crisp fast-paced conversational rhythm, tight transitions between sentences, expressive human pitch variation, genuine shock on plot twists, ZERO slow dragging pauses and ZERO stiff news-anchor or robotic narrator tone:
```

**Critical Rule:** Never use `"narrator"`, `"documentary voiceover"`, `"news anchor"`, or `"dramatic pauses"` as positive style directions—they trigger stiff news-reader cadence. Never speed up recorded audio with FFmpeg `atempo` in post!

---

## Step 3: Spoken Telangana Telugu Script Rules

1. **Use authentic Telangana verb endings & connectors** (not textbook Telugu):
   - Use **`వస్తది` / `అవుతది` / `నడుస్తున్నది` / `అయినయ్` / `వచ్చిండ్రు` / `అనుకుండ్రు` / `చూడండ్రి` / `చేసుకోండ్రి`** instead of `వస్తుంది / అవుతుంది / వచ్చారు / చేసుకోండి`.
   - Use natural starters: **`కానీ, అక్కడే...`**, **`హమ్మయ్య,`**, **`సరే,`**, **`నిజానికి,`**, **`ఇక్కడే ఒక ట్విస్ట్...`**.
2. **Spell ALL numbers, acronyms, and English words phonetically in Telugu script:**
   - Write **`నూట యాభై ఏసీ బస్సులు`**, **`జీఓ నంబర్ నలభై ఆరు`**, **`ఇరవై ఐదు వేలు`**, **`హెచ్‌ఎంఆర్‌ఎల్`**, **`ఎయిర్‌బస్`**, **`ఓపెన్ ఏఐ`** instead of `150 AC buses`, `G.O. 46`, `₹25,000`, `HMRL`.
3. **Keep sentences punchy (10–18 words)** with commas `,` for natural breaths and `!` / `?` for genuine excitement or rhetorical questions.

---

## Step 4: Chunking Long Scripts
- Split long scripts at natural Act breaks into **~450–550 Telugu words (~3,500 chars / ~3.5–4 minutes)** per part.

---

## Step 5: Voice-Preserving Post-Processing (Strictly Enforced in CI)
- **ONLY** trim overly long dead-air silences (`>0.4s`) gently and match RMS volume between parts (`~ -16 dB`).
- Mix subtle BGM at **`-23 dB`** under voice (with gentle sidechain ducking) + SFX, then normalize the final mix to **`-14.0 LUFS` (`-1.0 dBTP`)** via FFmpeg `loudnorm`.
- **NEVER apply pitch-shifting** (`rubberband` / `asetrate`). If a manual AI Studio part differs in pitch from Part 1, re-run that part in AI Studio until its tone matches naturally.
