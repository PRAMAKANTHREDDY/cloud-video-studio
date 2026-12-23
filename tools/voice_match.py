#!/usr/bin/env python3
"""Does a take still sound like the approved voice, and is it free of breaks?

    python3 tools/voice_match.py REF.wav take1.wav [take2.wav ...] [--json out.json]

Compares every ~12 s window with the approved reference: median pitch, timbre (mean MFCC distance) (level is reported, not judged).
Limits are calibrated so that normal expression passes and a different voice does not.
Breaks: dropouts to digital silence inside speech, clicks (single-sample jumps), pauses over 1.5 s.
Exit 1 when a take fails.
"""
import argparse, json, sys
import librosa
import numpy as np

SR = 24000
# Calibrated 23 Dec 2026 on the Musk UHI film: the fallback model that the user heard as "a different voice"
# measured -5 st and timbre 37-43 against gemini-3.8-flash-tts takes, which stay within 2 st and about 28.
PITCH, TIMBRE = 2.4, 32.0


def windows(x, sec=12.0):
    n = int(sec * SR)
    if len(x) < 1.5 * n:
        return [(0.0, x)]
    return [(i / SR, x[i:i + n]) for i in range(0, len(x) - n // 2, n)]


def feat(w):
    f0, _, _ = librosa.pyin(w, fmin=60, fmax=350, sr=SR, frame_length=2048, hop_length=512)
    rms = librosa.feature.rms(y=w, frame_length=2048, hop_length=512)[0]
    db = 20 * np.log10(rms + 1e-9)
    on = db > np.percentile(db, 95) - 25
    m = librosa.feature.mfcc(y=w, sr=SR, n_mfcc=20, n_fft=2048, hop_length=512)[1:]
    n = min(len(on), m.shape[1])
    return float(np.nanmedian(f0)), m[:, :n][:, on[:n]].mean(1), float(10 * np.log10(np.mean(rms[on] ** 2)))


def breaks(x):
    out = []
    rms = librosa.feature.rms(y=x, frame_length=480, hop_length=240)[0]
    db = 20 * np.log10(rms + 1e-9)
    quiet = db < np.percentile(db, 95) - 35
    i = 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]:
                j += 1
            d = (j - i) * 0.01
            if d > 1.5 and i > 0 and j < len(quiet):
                out.append({"t": round(i * .01, 2), "kind": f"pause {d:.2f}s"})
            i = j
        i += 1
    d2 = np.abs(np.diff(x, 2))
    loc = np.sqrt(np.convolve(d2 ** 2, np.ones(480) / 480, "same")) + 1e-4
    for k in np.where((d2 > 8 * loc) & (d2 > 0.08))[0]:
        near = np.concatenate([d2[max(0, k - 120):max(0, k - 3)], d2[k + 4:k + 120]])
        if len(near) and d2[k] < 7 * near.max():  # a hissing consonant, not a lone jump
            continue
        if not out or abs(out[-1]["t"] - k / SR) > 0.05:
            out.append({"t": round(float(k) / SR, 2), "kind": "click"})
    z = np.abs(x) < 1e-5
    c = np.convolve(z, np.ones(720), "valid") >= 720
    edges = np.where(np.diff(c.astype(int)) == 1)[0]
    for k in edges:
        before = x[max(0, k - 240):k]
        if len(before) and np.sqrt(np.mean(before ** 2)) > 0.02:
            out.append({"t": round(float(k) / SR, 2), "kind": "dropout"})
    return out


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("ref"); ap.add_argument("takes", nargs="+"); ap.add_argument("--json")
    a = ap.parse_args()
    load = lambda p: librosa.load(p, sr=SR, mono=True)[0]
    R = [feat(w) for _, w in windows(load(a.ref))]
    p0, m0, l0 = np.median([r[0] for r in R]), np.mean([r[1] for r in R], 0), np.median([r[2] for r in R])
    med = lambda v: float(np.median(v))
    rep, bad = [], False
    for t in a.takes:
        x = load(t); ws = []
        for s, w in windows(x):
            p, m, l = feat(w)
            ws.append({"t": round(s, 1), "pitch_st": round(float(12 * np.log2(p / p0)), 2),
                       "timbre": round(float(np.linalg.norm(m - m0)), 1), "level_db": round(float(l - l0), 1)})
        P, M = [w["pitch_st"] for w in ws], [w["timbre"] for w in ws]
        roll = lambda v: [med(v[i:i + 3]) for i in range(max(1, len(v) - 2))]
        why = []
        if abs(med(P)) > PITCH or med(M) > TIMBRE:
            why.append("different voice")
        elif max(map(abs, roll(P))) > PITCH + .7 or max(roll(M)) > TIMBRE + 3:
            why.append("voice drifts inside the take")
        b = breaks(x)
        why += [f"{k['kind']} at {k['t']}" for k in b]
        bad |= bool(why)
        rep.append({"take": t, "dur": round(len(x) / SR, 1), "ok": not why, "why": why, "pitch": med(P), "timbre": med(M), "windows": ws, "breaks": b})
        print("PASS" if not why else "FAIL", t, f"{len(x)/SR:.1f}s pitch {med(P):+.1f} st, timbre {med(M):.0f}", why)
        print("   ", P, M)
    if a.json:
        json.dump(rep, open(a.json, "w"), indent=1)
    return int(bad)


if __name__ == "__main__":
    sys.exit(main())
