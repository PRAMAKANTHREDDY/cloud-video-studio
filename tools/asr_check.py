#!/usr/bin/env python3
"""Ask Gemini what a voice take actually says, word by word, and compare it to the script.

Why: Charon read అనుకుంటున్న as "anukintunna" in the Musk UHI intro (Ramakanth, 20 Dec 2026: "why this error
resurface again and again"). We cannot listen in the container, so every take is transcribed here and
compared with the text it should say. A take with a wrong word is not used; scripts/final_gate.py refuses a
voice without a clean report for the exact take it was cut from.

    python3 tools/asr_check.py take1.mp3,take2.mp3 --expect-file lines.json [--out qa_audio/report.json]
A take sent as mp3 carries `take1.mp3.sha256` (sha256 of the .wav it came from) so the gate can match it.
Env: GEMINI_API_KEY[_2.._9] (tried in order). Report: {"takes": [{"file", "sha256", "transcript", "mismatches": [...]}]}.
Exit 1 when no take is clean. Also writes the report to $GITHUB_STEP_SUMMARY.
"""
import argparse
import difflib
import hashlib
import json
import os
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

PUNCT = re.compile(r"[\s\.,!?\u2026\u2014\-–:;\"'“”‘’()]+")


def norm(t: str) -> str:
    """Spelling variants that sound the same are not errors: zero-width joiners (నవంబర్‌లో / నవంబర్లో),
    ళ్ళ / ళ్ల, and మ్ before a consonant written as anusvara (టైమ్‌లో / టైంలో)."""
    t = t.replace("\u200c", "").replace("\u200d", "").replace("ళ్ళ", "ళ్ల")
    return re.sub("మ్(?=[క-హ])", "ం", t)


def words(t: str) -> list[str]:
    return [w for w in PUNCT.split(norm(t)) if w]


def diff(expect: str, got: str) -> list[dict]:
    """Word blocks that differ after normalising; a block that only differs in spacing (షేర్‌హోల్డర్లు /
    షేర్ హోల్డర్లు) or that the transcriber wrote as digits (పది / 10) is not a mismatch."""
    a, b = words(expect), words(got)
    out = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(a=a, b=b, autojunk=False).get_opcodes():
        if op == "equal":
            continue
        e, h = "".join(a[i1:i2]), "".join(b[j1:j2])
        if e == h or re.search(r"\d", h):
            continue
        out.append({"op": op, "expected": " ".join(a[i1:i2]), "heard": " ".join(b[j1:j2])})
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("files")
    ap.add_argument("--expect", default="")
    ap.add_argument("--expect-file", default="", help="JSON with segments[0] = the full take text, or a .txt")
    ap.add_argument("--word", default="")
    ap.add_argument("--out", default="asr_report.json")
    ap.add_argument("--rediff", default="", help="recompute mismatches of an existing report (no new transcription)")
    a = ap.parse_args()
    if a.rediff:
        rep = json.loads(Path(a.rediff).read_text(encoding="utf-8"))
        for t in rep["takes"]:
            t["mismatches"] = diff(rep["expect"], t["transcript"])
            print(t["file"], json.dumps(t["mismatches"], ensure_ascii=False))
        Path(a.out).write_text(json.dumps(rep, ensure_ascii=False, indent=1), encoding="utf-8")
        return 0
    expect = a.expect
    if a.expect_file:
        p = Path(a.expect_file)
        expect = json.loads(p.read_text(encoding="utf-8"))["segments"][0] if p.suffix == ".json" else p.read_text(encoding="utf-8")
    from google.genai import types
    from media_guard import gemini_client, gemini_generate
    keys = [k for k in (os.environ.get(n, "").strip() for n in ["GEMINI_API_KEY"] + [f"GEMINI_API_KEY_{i}" for i in range(2, 10)]) if k]
    rep, md = {"expect": expect, "takes": []}, []
    for f in [x.strip() for x in a.files.split(",") if x.strip()]:
        data = Path(f).read_bytes()
        mime = "audio/mpeg" if f.endswith(".mp3") else "audio/wav"
        prompt = ("Transcribe this Telugu speech EXACTLY as pronounced, in Telugu script. Do not correct mistakes: "
                  "if a vowel or consonant is said wrong, write it the way it was said. Output only the transcript.")
        if expect:
            prompt += ("\nFor reference this is the text the speaker was given (it may have been misread; transcribe what you "
                       f"HEAR, not this text):\n{expect}")
        for n, key in enumerate(keys or [""], 1):  # a key whose daily free limit is used up hands over to the next one
            os.environ["GEMINI_API_KEY"] = key
            try:
                r = gemini_generate(gemini_client(), "pro", contents=[types.Part.from_bytes(data=data, mime_type=mime), prompt])
                break
            except RuntimeError as exc:
                if n >= len(keys):
                    raise
                print(f"key#{n} failed, trying key#{n + 1}: {str(exc)[:120]}", flush=True)
        got = (r.text or "").strip()
        mm = diff(expect, got) if expect else []
        side = Path(f + ".sha256")  # sha256 of the original .wav take this mp3 was encoded from (voice_prep hashes the wav)
        src = side.read_text().split()[0] if side.exists() else None
        rep["takes"].append({"file": f, "sha256": hashlib.sha256(data).hexdigest(), "source_sha256": src,
                             "transcript": got, "mismatches": mm})
        md.append(f"### {f}\n\n{got}\n\nMISMATCHES: {json.dumps(mm, ensure_ascii=False) if mm else 'none'}\n")
        print(md[-1], flush=True)
    Path(a.out).write_text(json.dumps(rep, ensure_ascii=False, indent=1), encoding="utf-8")
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        Path(os.environ["GITHUB_STEP_SUMMARY"]).write_text("\n".join(md), encoding="utf-8")
    return 0 if any(not t["mismatches"] for t in rep["takes"]) else 1


if __name__ == "__main__":
    sys.exit(main())
