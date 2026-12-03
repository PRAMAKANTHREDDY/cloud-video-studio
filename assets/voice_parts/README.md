# Manual Google AI Studio Voice Parts (`24 kHz PCM .wav`)

Drop your downloaded Google AI Studio `.wav` parts here (`part1.wav`, `part2.wav`, `part3.wav`, etc.) and push to GitHub.

When `.wav` files are present in this folder (or listed in `meta.voiceParts`), the CI pipeline automatically:
1. Sorts parts naturally (`part1`, `part2`, `part3`, ...).
2. Gently trims overly long dead-air silences (`>0.4s`) without clipping breaths.
3. Matches each part's RMS volume to **`-16 dB`** using pure gain (**zero pitch-shifting**).
4. Concatenates them into `out/voiceover.wav` and extracts Telugu word-level captions (`language="te"`).
