#!/usr/bin/env python3
"""Ask Gemini what a voice take actually says (pronunciation check before a line goes into a film).

Why: Charon read అనుకుంటున్న as "anukintunna" in the Musk UHI intro (Ramakanth, 20 Dec 2026). We cannot
listen in the container, so every retake is transcribed here, letter by letter, and compared to the
expected text.

    python3 tools/asr_check.py qa_audio/a.mp3,qa_audio/b.mp3 --expect "..." --word అనుకుంటున్న
Env: GEMINI_API_KEY. Writes the report to $GITHUB_STEP_SUMMARY when set.
"""
import argparse
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from media_guard import gemini_client, gemini_generate  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("files")
ap.add_argument("--expect", default="")
ap.add_argument("--word", default="")
a = ap.parse_args()

from google.genai import types  # noqa: E402

client = gemini_client()
out = []
for f in [x.strip() for x in a.files.split(",") if x.strip()]:
    data = Path(f).read_bytes()
    mime = "audio/mpeg" if f.endswith(".mp3") else "audio/wav"
    prompt = ("Transcribe this Telugu speech EXACTLY as pronounced, in Telugu script, syllable by syllable. "
              "Do not correct mispronunciations: if the speaker says a wrong vowel, write the wrong vowel.\n")
    if a.word:
        prompt += (f"Then on a new line write WORD: followed by exactly how the speaker pronounced the word that should be "
                   f"'{a.word}' (Telugu script and a Latin transliteration), and VERDICT: OK if it was pronounced as "
                   f"'{a.word}', else WRONG.")
    r = gemini_generate(client, "pro", contents=[types.Part.from_bytes(data=data, mime_type=mime), prompt])
    out.append(f"### {f}\n\n{(r.text or '').strip()}\n")
    print(out[-1], flush=True)
if os.environ.get("GITHUB_STEP_SUMMARY"):
    Path(os.environ["GITHUB_STEP_SUMMARY"]).write_text("\n".join(out), encoding="utf-8")
