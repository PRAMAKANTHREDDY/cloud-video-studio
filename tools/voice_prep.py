#!/usr/bin/env python3
"""Voice prep for Shorts: one Charon take -> clean per-line clips + QA report.

Why (SpaceX Short, Dec 2026): lines generated as separate TTS calls sounded like different voices
(pitch 120-186 Hz, loudness spread 4.7 dB), every clip carried 0.1-0.9 s of silence at its edges
(audible gaps between shots), and "…", "—" and commas left 0.2-0.6 s holes between words.

Rules this tool enforces:
  1. Generate the WHOLE script as ONE take (one TTS call, one key, fixed temperature), lines joined by newlines.
     Split it here at the pauses, so every line has the same voice.
  2. Trim every clip to its speech (leading <= 0.03 s, trailing <= 0.05 s).
  3. Squeeze internal pauses longer than --max-pause (default 0.18 s) down to --max-pause.
  4. Match every clip to the same speech loudness (-16 dB RMS on voiced frames).
  5. Write qa_voice.json and FAIL (exit 1) if any rule is broken: an edge silence over 0.06/0.08 s, an internal pause
     over max-pause + 0.03 s, or loudness spread over 1.5 dB. A large pitch spread is printed as a warning (listen).

Usage: python3 tools/voice_prep.py take.wav lines.json OUTDIR [--max-pause 0.18] [--speed 1.12] [--prior old_segments.json]
  --prior: segments.json from single-line takes of the same script; their lengths guide the split.
  lines.json: {"segments": ["line 1", "line 2", ...]} (same file used for TTS)
  Several takes: pass a .json list of [wav, first_line_index, n_lines] instead of take.wav.
Output: OUTDIR/seg_XX.wav + OUTDIR/segments.json (same format as tts_segments.py) + OUTDIR/qa_voice.json
"""
import json, subprocess, sys, warnings
import numpy as np
import scipy.io.wavfile as wf
warnings.filterwarnings("ignore")
HOP = 0.01


def load(p):
    sr, x = wf.read(p); x = x.astype(np.float32)
    if x.ndim > 1: x = x.mean(1)
    if np.abs(x).max() > 2: x = x / 32768.0
    return sr, x


def db_frames(x, sr):
    h = int(sr * HOP); n = len(x) // h
    f = x[: n * h].reshape(n, h)
    return 20 * np.log10(np.sqrt((f ** 2).mean(1)) + 1e-9)


def voiced(dbs, thr):
    return dbs > thr


def pauses(v):
    """list of (start_frame, end_frame) silent runs strictly inside speech"""
    out = []; i = 0; n = len(v)
    on = np.where(v)[0]
    if len(on) == 0: return out
    a0, a1 = on[0], on[-1]
    i = a0
    while i <= a1:
        if not v[i]:
            j = i
            while j <= a1 and not v[j]: j += 1
            out.append((i, j)); i = j
        else: i += 1
    return out


def split_take(x, sr, lines, thr, prior=None):
    """Pick len(lines)-1 cuts among the take's pauses (>= 0.2 s) by DP: each line's length should match its
    character share of the speech, and long pauses are preferred (a newline in the TTS text makes a long pause)."""
    if len(lines) == 1: return [0, len(x)]
    dbs = db_frames(x, sr); v = voiced(dbs, thr)
    on = np.where(v)[0]; s0, s1 = on[0] * HOP, on[-1] * HOP
    cand = [((a + b) / 2 * HOP, (b - a) * HOP) for a, b in pauses(v) if b - a >= 20]
    # soft cuts: energy dips between words, for lines that are one sentence with no pause between them
    sm = np.convolve(dbs, np.ones(5) / 5, 'same'); hard = [c for c, _ in cand]
    for f in range(on[0] + 30, on[-1] - 30, 3):
        if sm[f] == sm[max(0, f - 12):f + 13].min() and min(abs(f * HOP - h) for h in hard) > 0.4: cand.append((f * HOP, -0.25))
    cand.sort()
    K = len(lines) - 1; M = len(cand)
    if M < K: raise SystemExit(f"take has {M} pauses but needs {K} cuts: regenerate with one line per row")
    w = np.array([max(1, len(l.replace(' ', ''))) for l in lines], float)
    # punctuation inside a line ("…", "—", "?", ",") makes the voice pause there too: budget 0.35 s each
    inner = np.array([sum(l.rstrip(' .!?…,').count(c) for c in '…—?,') for l in lines], float)
    rate = (s1 - s0 - 0.35 * inner.sum() - 0.6 * K) / w.sum()  # speech seconds per char
    exp = w * rate + 0.35 * inner
    if prior is not None:  # per-line lengths from earlier single-line takes: far better than char share
        pr = np.array(prior, float); exp = pr * (s1 - s0 - 0.6 * K) / pr.sum()
    pts = [(s0, 0.0)] + cand + [(s1, 0.0)]
    INF = 1e18; P = len(pts)
    dp = np.full((K + 2, P), INF); bk = np.zeros((K + 2, P), int); dp[0, 0] = 0
    for k in range(1, K + 2):
        for m in range(k, P):
            if k == K + 1 and m != P - 1: continue
            if k <= K and m == P - 1: continue
            best, arg = INF, -1
            for q in range(k - 1, m):
                if dp[k - 1, q] >= INF: continue
                dur = pts[m][0] - pts[q][0] - max(pts[q][1], 0) / 2 - max(pts[m][1], 0) / 2
                c = dp[k - 1, q] + ((dur - exp[k - 1]) / max(exp[k - 1], 0.6)) ** 2 - 0.6 * pts[m][1]
                if c < best: best, arg = c, q
            dp[k, m], bk[k, m] = best, arg
    cuts = []; m = P - 1
    for k in range(K + 1, 0, -1):
        m = bk[k, m]
        if k > 1: cuts.append(pts[m][0])
    cuts = sorted(cuts)
    return [0] + [int(c * sr) for c in cuts] + [len(x)]


def clean(x, sr, thr, max_pause):
    dbs = db_frames(x, sr); v = voiced(dbs, thr); h = int(sr * HOP)
    on = np.where(v)[0]
    if len(on) == 0: return x[:0]
    a = max(0, on[0] - 3) * h; b = min(len(x), (on[-1] + 5) * h)
    y = x[a:b]; dbs = db_frames(y, sr); v = voiced(dbs, thr)
    keep = np.ones(len(y), bool); mp = int(max_pause / HOP)
    for s, e in pauses(v):
        if e - s > mp:
            cut0 = (s + mp // 2) * h; cut1 = (e - (mp - mp // 2)) * h
            keep[cut0:cut1] = False
    y = y[keep]
    # 5 ms fades at every splice are implicit: splices sit in silence
    return y


def rms_voiced(y, sr, thr):
    dbs = db_frames(y, sr); v = voiced(dbs, thr); h = int(sr * HOP)
    if not v.any(): return -99
    f = y[: len(dbs) * h].reshape(len(dbs), h)[v]
    return 20 * np.log10(np.sqrt((f ** 2).mean()) + 1e-9)


def pitch(y, sr):
    w = int(sr * 0.04); out = []
    for i in range(0, len(y) - w, w):
        s = y[i:i + w]
        if np.sqrt((s ** 2).mean()) < 0.01: continue
        s = s - s.mean(); c = np.correlate(s, s, "full")[w - 1:]; lo, hi = int(sr / 300), int(sr / 70)
        k = lo + int(np.argmax(c[lo:hi]))
        if c[k] > 0.3 * c[0]: out.append(sr / k)
    return float(np.median(out)) if out else 0.0


def main():
    a = sys.argv[1:]; take, lines_p, outd = a[0], a[1], a[2]
    max_pause = float(a[a.index("--max-pause") + 1]) if "--max-pause" in a else 0.18
    speed = float(a[a.index("--speed") + 1]) if "--speed" in a else 1.0
    prior = [d["dur"] for d in sorted(json.load(open(a[a.index("--prior") + 1])), key=lambda d: d["i"])] if "--prior" in a else None
    lines = json.load(open(lines_p, encoding="utf-8"))["segments"]
    import os; os.makedirs(outd, exist_ok=True)
    takes = json.load(open(take)) if take.endswith(".json") else [[take, 0, len(lines)]]
    clips = {}
    for wav, first, n in takes:
        src = wav
        if speed != 1.0:
            src = os.path.join(outd, "_tempo.wav")
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af", f"atempo={speed}", src], check=True)
        sr, x = load(src); thr = db_frames(x, sr).max() - 38  # silence = 38 dB under the loudest frame
        b = split_take(x, sr, lines[first:first + n], thr, prior[first:first + n] if prior else None)
        for k in range(n): clips[first + k] = (sr, x[b[k]:b[k + 1]], thr)
    res = []; qa = []
    for i in sorted(clips):
        sr, x, thr = clips[i]; y = clean(x, sr, thr, max_pause)
        g = 10 ** ((-16 - rms_voiced(y, sr, thr)) / 20); y = np.clip(y * g, -1, 1)
        f = f"seg_{i:02d}.wav"; wf.write(os.path.join(outd, f), sr, (y * 32767).astype(np.int16))
        d = db_frames(y, sr); v = voiced(d, thr + 20 * np.log10(g)); on = np.where(v)[0]
        ps = [(e - s) * HOP for s, e in pauses(v)]
        qa.append({"i": i, "dur": round(len(y) / sr, 3), "lead": round(float(on[0] * HOP), 3), "tail": round(float((len(v) - 1 - on[-1]) * HOP), 3),
                   "max_pause": round(float(max(ps)) if ps else 0.0, 3), "loud": round(float(rms_voiced(y, sr, thr + 20 * np.log10(g))), 2), "pitch": round(pitch(y, sr), 1)})
        res.append({"i": i, "text": lines[i], "file": f, "dur": round(len(y) / sr, 3)})
    json.dump(res, open(os.path.join(outd, "segments.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    louds = [q["loud"] for q in qa]; ps = [q["pitch"] for q in qa if q["pitch"] > 0]
    fails = [f"line {q['i']}: edge silence {q['lead']}/{q['tail']} s" for q in qa if q["lead"] > 0.06 or q["tail"] > 0.08]
    fails += [f"line {q['i']}: pause {q['max_pause']} s inside the line" for q in qa if q["max_pause"] > max_pause + 0.03]
    if max(louds) - min(louds) > 1.5: fails.append(f"loudness spread {max(louds) - min(louds):.1f} dB")
    warn = [f"pitch spread {min(ps):.0f}-{max(ps):.0f} Hz"] if ps and (max(ps) - min(ps)) / np.median(ps) > 0.6 else []
    print("WARN (listen for a voice change):", *warn) if warn else None
    json.dump({"lines": qa, "fails": fails}, open(os.path.join(outd, "qa_voice.json"), "w"), indent=1)
    for q in qa: print(q)
    print("FAILS:" if fails else "voice QA passed", *fails, sep="\n  ")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
