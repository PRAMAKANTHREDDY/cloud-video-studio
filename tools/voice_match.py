#!/usr/bin/env python3
"""Does a take still sound like the approved voice, and is it free of breaks?

    python3 tools/voice_match.py REF.wav take1.wav [take2.wav ...] [--json out.json]

Compares every ~12 s window with the approved reference: median pitch, timbre (mean MFCC distance) and level.
Limits come from the reference's own windows, so normal expression passes and a different voice does not.
Breaks: dropouts to digital silence inside speech, clicks (single-sample jumps), pauses over 1.3 s.
Exit 1 when a take fails.
"""
import argparse, json, sys
import librosa
import numpy as np

SR = 24000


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
            if d > 1.3 and i > 0 and j < len(quiet):
                out.append({"t": round(i * .01, 2), "kind": f"pause {d:.2f}s"})
            i = j
        i += 1
    d2 = np.abs(np.diff(x, 2))
    loc = np.sqrt(np.convolve(d2 ** 2, np.ones(480) / 480, "same")) + 1e-4
    for k in np.where((d2 > 14 * loc) & (d2 > 0.12))[0]:
        if not out or abs(out[-1]["t"] - k / SR) > 0.05:
            out.append({"t": round(k / SR, 2), "kind": "click"})
    z = np.abs(x) < 1e-5
    c = np.convolve(z, np.ones(720), "valid") >= 720
    edges = np.where(np.diff(c.astype(int)) == 1)[0]
    for k in edges:
        before = x[max(0, k - 240):k]
        if len(before) and np.sqrt(np.mean(before ** 2)) > 0.02:
            out.append({"t": round(k / SR, 2), "kind": "dropout"})
    return out


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("ref"); ap.add_argument("takes", nargs="+"); ap.add_argument("--json")
    a = ap.parse_args()
    load = lambda p: librosa.load(p, sr=SR, mono=True)[0]
    R = [feat(w) for _, w in windows(load(a.ref))]
    p0, m0, l0 = np.median([r[0] for r in R]), np.mean([r[1] for r in R], 0), np.median([r[2] for r in R])
    lim_m = max(1.6 * max(np.linalg.norm(r[1] - m0) for r in R), 25.0)
    lim_p = max(2.5, 0.5 + max(abs(12 * np.log2(r[0] / p0)) for r in R))
    rep, bad = [], False
    for t in a.takes:
        x = load(t); ws = []
        for s, w in windows(x):
            p, m, l = feat(w)
            st, dm, dl = 12 * np.log2(p / p0), float(np.linalg.norm(m - m0)), l - l0
            ok = abs(st) <= lim_p and dm <= lim_m
            ws.append({"t": round(s, 1), "pitch_st": round(float(st), 2), "timbre": round(dm, 1), "level_db": round(float(dl), 1), "ok": bool(ok)})
        b = breaks(x)
        mid = float(np.median([w["pitch_st"] for w in ws]))
        ok = all(w["ok"] for w in ws) and abs(mid) <= 2.0 and not b
        bad |= not ok
        rep.append({"take": t, "dur": round(len(x) / SR, 1), "ok": ok, "windows": ws, "breaks": b})
        print(("PASS " if ok else "FAIL ") + t, f"{len(x)/SR:.1f}s ref={p0:.0f}Hz timbre_limit={lim_m:.0f}")
        print("  pitch st:", [w["pitch_st"] for w in ws], "\n  timbre:", [w["timbre"] for w in ws], "\n  level:", [w["level_db"] for w in ws], "\n  breaks:", b)
    if a.json:
        json.dump(rep, open(a.json, "w"), indent=1)
    return int(bad)


if __name__ == "__main__":
    sys.exit(main())
