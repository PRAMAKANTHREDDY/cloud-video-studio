#!/usr/bin/env python3
"""Join takes without audible breaks: python3 tools/voice_join.py OUT.wav take1.wav[@start-end] take2.wav ...

Pauses over --max-pause are shortened by cutting only in the MIDDLE of the silence (150 ms of room tone kept on
each side, 20 ms crossfade), so no word start or end is touched. ffmpeg silenceremove starts parts mid-sound.
One constant gain per take (no dynamic levelling), --gap seconds between takes. Prints where each take starts.
"""
import argparse, subprocess
import numpy as np
import soundfile as sf
import librosa

SR = 48000


def tidy(x, max_pause):
    hop = SR // 100
    r = librosa.feature.rms(y=x, frame_length=2 * hop, hop_length=hop)[0]
    db = 20 * np.log10(r + 1e-9)
    v = np.where(db > np.percentile(db, 95) - 38)[0]
    pad, xf = int(.15 * SR), int(.02 * SR)
    a, b = max(0, v[0] * hop - pad), min(len(x), (v[-1] + 1) * hop + pad)
    cuts = [(v[i] * hop, v[i + 1] * hop) for i in range(len(v) - 1) if (v[i + 1] - v[i]) * hop > max_pause * SR]
    out, s = None, a
    ramp = np.linspace(0, 1, xf)
    pieces = []
    for p, q in cuts:
        keep = int(max_pause * SR / 2)
        pieces.append(x[s:p + keep + xf // 2]); s = q - keep - xf // 2
    pieces.append(x[s:b])
    for p in pieces:
        p = p.copy()
        if out is None:
            p[:xf] *= ramp; out = p
        else:
            out[-xf:] = out[-xf:] * (1 - ramp) + p[:xf] * ramp
            out = np.concatenate([out, p[xf:]])
    out[-xf:] *= 1 - ramp
    return out


def lufs(p):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", p, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float([l for l in e.splitlines() if " I:" in l][-1].split()[1])


ap = argparse.ArgumentParser(); ap.add_argument("out"); ap.add_argument("takes", nargs="+")
ap.add_argument("--max-pause", type=float, default=.5); ap.add_argument("--gap", type=float, default=.45); ap.add_argument("--lufs", type=float, default=-16)
a = ap.parse_args()
res, t = [], 0.0
for i, spec in enumerate(a.takes):
    f, _, rng = spec.partition("@")
    x = librosa.load(f, sr=SR, mono=True)[0]
    if rng:
        s, e = map(float, rng.split("-")); x = x[int(s * SR):int(e * SR)]
    y = tidy(x, a.max_pause)
    tmp = f"{a.out}.{i}.wav"; sf.write(tmp, y, SR, subtype="FLOAT")
    y = y * 10 ** ((a.lufs - lufs(tmp)) / 20)
    pk = np.abs(y).max(); lim = 10 ** (-1.5 / 20)
    if pk > lim:  # soft-limit only the few peaks
        k = .7 * lim; m = np.abs(y) > k
        y[m] = np.sign(y[m]) * (k + (lim - k) * np.tanh((np.abs(y[m]) - k) / (lim - k)))
    sf.write(tmp, y, SR)
    print(f"{t:7.2f}  {len(y)/SR:6.2f}s  peak {pk:.2f}  {spec}")
    res += [y, np.zeros(int(a.gap * SR))]; t += len(y) / SR + a.gap
sf.write(a.out, np.concatenate(res[:-1]), SR)
