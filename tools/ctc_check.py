#!/usr/bin/env python3
"""What sounds are really in the take? Acoustic check with no language model, so it cannot "autocorrect".

Gemini transcribed a misread కనిపించే ("kanikichche") as correct even when it was not shown the script
(23 Dec 2026). facebook/mms-1b-all with greedy CTC writes the sounds it hears.

    python3 tools/ctc_check.py --expect spec.json --out ctc.json take.wav [more.wav]
Each script word gets the characters heard at its place and an error rate; compare takes, listen to the worst.
"""
import argparse, difflib, json, re, sys, unicodedata
import librosa, numpy as np, torch
from transformers import AutoProcessor, Wav2Vec2ForCTC

SR = 16000
ap = argparse.ArgumentParser(); ap.add_argument("files", nargs="+"); ap.add_argument("--expect", required=True); ap.add_argument("--out", default="ctc.json")
a = ap.parse_args()
SEG = json.load(open(a.expect, encoding="utf-8"))["segments"]
clean = lambda t: re.sub(r"[^\u0C00-\u0C7F ]", "", re.sub(r"[\s,.!?…\-]+", " ", unicodedata.normalize("NFC", t).replace("\u200c", "")))
def script_of(f):      # with several script pieces, seg_03*.wav is checked against piece 3
    m = re.search(r"seg_(\d+)", f)
    return clean(SEG[int(m[1])] if m and len(SEG) > 1 else SEG[0]).split()
proc = AutoProcessor.from_pretrained("facebook/mms-1b-all", target_lang="tel")
model = Wav2Vec2ForCTC.from_pretrained("facebook/mms-1b-all", target_lang="tel", ignore_mismatched_sizes=True).eval()
torch.set_num_threads(4)


def chunks(x):
    """cut at pauses, up to 9 s (long pieces make the model drop phrases)"""
    iv = librosa.effects.split(x, top_db=35, frame_length=1024, hop_length=256)
    out, s, e = [], None, None
    for b, c in iv:
        if s is None: s, e = b, c
        elif c - s > 9 * SR: out.append((s, e)); s, e = b, c
        else: e = c
    out.append((s, e)); pad = int(.12 * SR)
    return [(max(0, s - pad), min(len(x), e + pad)) for s, e in out]


rep = []
for f in a.files:
    words = script_of(f)
    x, _ = librosa.load(f, sr=SR, mono=True)
    chars, times = [], []
    for s, e in chunks(x):
        with torch.no_grad():
            lg = model(**proc(x[s:e], sampling_rate=SR, return_tensors="pt")).logits[0]
        ids = lg.argmax(-1).tolist(); prev = None; blank = proc.tokenizer.pad_token_id; sep = proc.tokenizer.word_delimiter_token_id
        for i, k in enumerate(ids):
            if k != prev and k != blank:
                ch = " " if k == sep else proc.tokenizer.convert_ids_to_tokens(k)
                for c in ch if len(ch) < 4 else "": chars.append(c); times.append(s / SR + i * 0.02)
            prev = k
        chars.append(" "); times.append(e / SR)
    pairs = [(c, t) for c, t in zip(chars, times) if "\u0C00" <= c <= "\u0C7F"]
    H = "".join(c for c, _ in pairs); T = [t for _, t in pairs]; E = "".join(words)
    m = {}
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, E, H, autojunk=False).get_opcodes():
        for k in range(i1, i2): m[k] = (j1 + round((k - i1) * (j2 - j1) / max(1, i2 - i1)), op)
    pos, rows = 0, []
    for w in words:
        js = [m[k][0] for k in range(pos, pos + len(w))]
        j1 = js[0]; j2 = m[pos + len(w)][0] if pos + len(w) in m else len(H)
        heard = H[j1:max(j2, j1)]
        err = 1 - difflib.SequenceMatcher(None, w, heard, autojunk=False).ratio()
        rows.append({"w": w, "heard": heard, "err": round(err, 2), "t": round(T[min(j1, len(T) - 1)], 2)}); pos += len(w)
    rep.append({"file": f, "dur": round(len(x) / SR, 2), "mean_err": round(float(np.mean([r["err"] for r in rows])), 3), "words": rows, "raw": "".join(chars)})
    print(f, rep[-1]["mean_err"], "\n", rep[-1]["raw"], flush=True)
    json.dump(rep, open(a.out, "w"), ensure_ascii=False)
