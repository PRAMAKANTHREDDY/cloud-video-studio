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

  6. Every line must start where its own words start (SpaceX v3 bug, 0:56): the take had no pause between
     "...maaroccani / scientists warning istunnaru!", so the old pause-and-length guess cut one line late, used the
     "..." pause INSIDE the next line as a line cut, and the "SCIENTISTS WARN" shot played over "mari Musk plan".
     Now: with --ref the cuts come from a DTW alignment of the take against single-line reference takes of the same
     script (any voice), snapped to the nearest pause or word gap. Without --ref, every cut must be a real pause
     (>= 0.2 s), so each line must END with . ! ? or ... in the TTS text, else the tool FAILS and tells you why.
     Either way, a line whose length is off its expected length by more than 30% (ref) / 45% (char share) FAILS.

Usage: python3 tools/voice_prep.py take.wav lines.json OUTDIR [--max-pause 0.18] [--speed 1.15] [--ref refdir]
  --ref: folder with segments.json + seg_XX.wav from single-line takes of the same lines (old per-line TTS runs
         are fine, voice changes do not matter). Strongly recommended whenever a line does not end a sentence.
  --prior: (old) segments.json whose lengths guide the pause-based split; --ref supersedes it.
  lines.json: {"segments": ["line 1", "line 2", ...]} (same file used for TTS)
  Several takes: pass a .json list of [wav, first_line_index, n_lines] instead of take.wav.
Output: OUTDIR/seg_XX.wav + OUTDIR/segments.json (same format as tts_segments.py) + OUTDIR/qa_voice.json
"""
import json, subprocess, sys, warnings
import numpy as np
import scipy.io.wavfile as wf
warnings.filterwarnings("ignore")
HOP = 0.01
REF_TOL, CHAR_TOL = 0.30, 0.35  # allowed relative error of a line's length vs reference / char-share estimate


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


def feats(x, sr, hop=0.02):
    """13 MFCCs every `hop` s (numpy only), mean/var normalised; silent frames kept (they align too)."""
    import scipy.fft as sf, scipy.signal as ss
    if sr != 16000: x = ss.resample_poly(x, 16000, sr).astype(np.float32); sr = 16000
    h, w = int(sr * hop), int(sr * 0.025); n = max(1, 1 + (len(x) - w) // h)
    x = np.pad(x, (0, max(0, w + n * h - len(x))))
    fr = np.lib.stride_tricks.as_strided(x, (n, w), (x.strides[0] * h, x.strides[0])) * np.hanning(w)
    P = np.abs(np.fft.rfft(fr, 512)) ** 2
    mel = lambda f: 2595 * np.log10(1 + f / 700); imel = lambda m: 700 * (10 ** (m / 2595) - 1)
    bins = np.floor(513 * imel(np.linspace(mel(60), mel(7600), 42)) / sr).astype(int); fb = np.zeros((40, 257))
    for i in range(40):
        a, b, c = bins[i], bins[i + 1], bins[i + 2]
        fb[i, a:b] = (np.arange(a, b) - a) / max(b - a, 1); fb[i, b:c] = (c - np.arange(b, c)) / max(c - b, 1)
    C = sf.dct(np.log(P @ fb.T + 1e-8), norm="ortho", axis=1)[:, 1:14]
    return ((C - C.mean(0)) / (C.std(0) + 1e-6)).astype(np.float32)


def dtw_map(A, B):
    """DTW of take A against reference B (frames x feats). Returns f(j) = mean A-frame aligned to B-frame j."""
    n, m = len(A), len(B); R = np.empty((n, m), np.float32)
    an = (A ** 2).sum(1)[:, None]; bn = (B ** 2).sum(1)[None]
    for i0 in range(0, n, 512):  # distance matrix in blocks
        R[i0:i0 + 512] = np.sqrt(np.maximum(an[i0:i0 + 512] + bn - 2 * A[i0:i0 + 512] @ B.T, 0))
    D = R.copy()
    R[0] = np.cumsum(D[0])
    for i in range(1, n):  # row recursion, the left-move done as a prefix-min scan
        prev = R[i - 1]; c = D[i] + np.minimum(np.concatenate(([np.inf], prev[:-1])), prev)
        c[0] = D[i, 0] + prev[0]; P = np.cumsum(D[i]); R[i] = P + np.minimum.accumulate(c - P)
    i, j = n - 1, m - 1; hit = [[] for _ in range(m)]; hit[j].append(i)
    while i > 0 or j > 0:
        if i == 0: j -= 1
        elif j == 0: i -= 1
        else:
            k = int(np.argmin((R[i - 1, j - 1], R[i - 1, j], R[i, j - 1])))
            i, j = (i - 1, j - 1) if k == 0 else (i - 1, j) if k == 1 else (i, j - 1)
        hit[j].append(i)
    return np.array([np.mean(h) for h in hit])


def split_by_ref(x, sr, thr, refs):
    """Cuts from aligning the take to the concatenated single-line reference clips, snapped to the nearest pause
    (>= 0.2 s, within 0.6 s of its edge) or, inside a sentence, to the quietest 10 ms within 0.12 s (a word gap)."""
    hop = 0.02; bounds = np.cumsum([0] + [len(r) / rs for rs, r in refs])[1:-1]
    A = feats(x, sr, hop); B = feats(np.concatenate([r if rs == sr else __import__("scipy.signal", fromlist=["x"]).resample_poly(r, sr, rs) for rs, r in refs]), sr, hop)
    f = dtw_map(A, B)
    dbs = db_frames(x, sr); v = voiced(dbs, thr); ps = [((a + b) / 2 * HOP, (b - a) * HOP) for a, b in pauses(v) if b - a >= 8]
    cuts, kinds = [], []
    for bt in bounds:
        t = f[min(int(round(bt / hop)), len(f) - 1)] * hop
        gap = lambda p: max(0.0, abs(p[0] - t) - p[1] / 2)  # distance from t to the pause (0 if t is inside it)
        near = [p for p in ps if p[1] >= 0.2 and gap(p) <= 0.6]  # a real pause near the aligned point wins
        if near: c = max(near, key=lambda p: min(p[1], 0.5) - gap(p))[0]; kinds.append("pause")
        else:
            a, b = int((t - 0.12) / HOP), int((t + 0.12) / HOP); c = (a + int(np.argmin(dbs[a:b]))) * HOP; kinds.append("word gap")
        cuts.append(c)
    return [0] + [int(c * sr) for c in cuts] + [len(x)], kinds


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
    SIL_DB = float(a[a.index("--silence-db") + 1]) if "--silence-db" in a else 38.0
    speed = float(a[a.index("--speed") + 1]) if "--speed" in a else 1.15  # channel default; the user asked for 1.15x three times
    # --line-tempo 14:0.87,13:0.93 slows single lines that the take rushed (Musk UHI ch2, 20 Dec 2026: "at 1.39 text is
    # read too fast"); the line is still cut from the same take, so provenance holds
    lt = {int(k): float(v) for k, v in (kv.split(":") for kv in a[a.index("--line-tempo") + 1].split(","))} if "--line-tempo" in a else {}
    prior = [d["dur"] for d in sorted(json.load(open(a[a.index("--prior") + 1])), key=lambda d: d["i"])] if "--prior" in a else None
    ref = None
    if "--ref" in a:
        rd = a[a.index("--ref") + 1]; ref = {}
        for d in json.load(open(f"{rd}/segments.json", encoding="utf-8")):  # refs get the same trim + pause squeeze
            rs, r = load(f"{rd}/{d['file']}"); ref[d["i"]] = (rs, clean(r, rs, db_frames(r, rs).max() - SIL_DB, max_pause))
    lines = json.load(open(lines_p, encoding="utf-8"))["segments"]
    import os; os.makedirs(outd, exist_ok=True)
    takes = json.load(open(take)) if take.endswith(".json") else [[take, 0, len(lines)]]
    clips = {}; split_fails = []; split_check = []; cut_log = []
    for wav, first, n in takes:
        src = wav
        if speed != 1.0:
            src = os.path.join(outd, "_tempo.wav")
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af", f"atempo={speed}", src], check=True)
        sr, x = load(src); thr = db_frames(x, sr).max() - SIL_DB  # silence = SIL_DB dB under the loudest frame (default 38; --silence-db 30 also squeezes soft breaths / thinking holds)
        ids = range(first, first + n)
        if ref is not None and all(i in ref for i in ids):
            b, kinds = split_by_ref(x, sr, thr, [ref[i] for i in ids])
            exp = np.array([len(ref[i][1]) / ref[i][0] for i in ids]); tol = REF_TOL; how = "the reference take"
        else:
            if ref is not None: print("WARN: --ref is missing some lines of this take; using pause split")
            b = split_take(x, sr, lines[first:first + n], thr, prior[first:first + n] if prior else None)
            dbs = db_frames(x, sr); v = voiced(dbs, thr); ps = [(s_ * HOP, e_ * HOP) for s_, e_ in pauses(v) if e_ - s_ >= 20]
            kinds = ["pause" if any(p0 - 0.02 <= c / sr <= p1 + 0.02 for p0, p1 in ps) else "NO PAUSE" for c in b[1:-1]]
            exp = None; tol = CHAR_TOL; how = "char share"
        cut_log += [{"between": [first + k, first + k + 1], "t": round(c / sr, 3), "kind": kd} for k, (c, kd) in enumerate(zip(b[1:-1], kinds))]
        for k, kd in enumerate(kinds):
            if kd == "NO PAUSE": split_fails.append(f"cut {first + k}/{first + k + 1} at {b[k + 1] / sr:.2f} s is not in a pause (a guess inside a sentence); pass --ref single-line takes, or end line {first + k} with . ! ? or ...")
        for k in range(n): clips[first + k] = (sr, x[b[k]:b[k + 1]], thr)
        wc = np.array([max(1, len(lines[i].replace(" ", ""))) for i in ids], float) * 0.075 \
            + np.array([sum(lines[i].rstrip(" .!?…,").count(c) for c in "…—?,") for i in ids]) * 0.35  # + inner pauses
        split_check.append((list(ids), wc if exp is None else exp, tol, how, wc))
    res = []; qa = []
    for i in sorted(clips):
        sr, x, thr = clips[i]; y = clean(x, sr, thr, max_pause)
        if i in lt:
            tmp = os.path.join(outd, "_lt.wav"); wf.write(tmp, sr, (np.clip(y, -1, 1) * 32767).astype(np.int16))
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af", f"atempo={lt[i]}", tmp + ".o.wav"], check=True)
            _, y = load(tmp + ".o.wav"); y = clean(y, sr, thr, max_pause)   # stretched pauses squeezed again
        g = 10 ** ((-16 - rms_voiced(y, sr, thr)) / 20); y = np.clip(y * g, -1, 1)
        f = f"seg_{i:02d}.wav"; wf.write(os.path.join(outd, f), sr, (y * 32767).astype(np.int16))
        d = db_frames(y, sr); v = voiced(d, thr + 20 * np.log10(g)); on = np.where(v)[0]
        ps = [(e - s) * HOP for s, e in pauses(v)]
        qa.append({"i": i, "dur": round(len(y) / sr, 3), "lead": round(float(on[0] * HOP), 3), "tail": round(float((len(v) - 1 - on[-1]) * HOP), 3),
                   "max_pause": round(float(max(ps)) if ps else 0.0, 3), "loud": round(float(rms_voiced(y, sr, thr + 20 * np.log10(g))), 2), "pitch": round(pitch(y, sr), 1)})
        res.append({"i": i, "text": lines[i], "file": f, "dur": round(len(y) / sr, 3)})
    json.dump(res, open(os.path.join(outd, "segments.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    louds = [q["loud"] for q in qa]; ps = [q["pitch"] for q in qa if q["pitch"] > 0]
    fails = list(split_fails); dq = {q["i"]: q["dur"] for q in qa}
    warn = []
    for ids, exp, tol, how, wc in split_check:  # a line much longer/shorter than expected = a cut in the wrong place
        got = np.array([dq[i] for i in ids]); e = exp * got.sum() / exp.sum(); ec = wc * got.sum() / wc.sum()
        for i, g_, e_, c_ in zip(ids, got, e, ec):
            off_e, off_c = abs(g_ - e_) > max(tol * e_, 0.35), abs(g_ - c_) > max(CHAR_TOL * c_, 0.35)
            msg = f"line {i}: {g_:.2f} s, {how} expects {e_:.2f} s" + (f", char share {c_:.2f} s" if how != "char share" else "")
            # with a reference, fail only when both estimates disagree (a reference take can itself be bad)
            if off_e and (off_c or how == "char share"): fails.append(msg + " -> cut in the wrong place?")
            elif off_e or off_c: warn.append(msg + " (listen to this cut)")
    fails += [f"line {q['i']}: edge silence {q['lead']}/{q['tail']} s" for q in qa if q["lead"] > 0.06 or q["tail"] > 0.08]
    fails += [f"line {q['i']}: pause {q['max_pause']} s inside the line" for q in qa if q["max_pause"] > max_pause + 0.03]
    if max(louds) - min(louds) > 1.5: fails.append(f"loudness spread {max(louds) - min(louds):.1f} dB")
    warn += [f"pitch spread {min(ps):.0f}-{max(ps):.0f} Hz (listen for a voice change)"] if ps and (max(ps) - min(ps)) / np.median(ps) > 0.6 else []
    print("WARN:", *warn, sep="\n  ") if warn else None
    # provenance (Musk UHI intro, 20 Dec 2026): a separately generated retake was spliced into a one-take voice
    # and the voice changed at 0:53. Every line records the hash of its file and of the take it was cut from, and
    # scripts/final_gate.py refuses lines that are not all from ONE take listed here.
    import hashlib
    sha = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest()
    for q in qa: q["sha256"] = sha(os.path.join(outd, f"seg_{q['i']:02d}.wav"))
    take_info = [{"file": os.path.basename(w), "sha256": sha(w), "first": fi, "n": n_} for w, fi, n_ in takes]
    json.dump({"lines": qa, "takes": take_info, "cuts": cut_log, "fails": fails, "warnings": warn},
              open(os.path.join(outd, "qa_voice.json"), "w"), indent=1)
    for q in qa: print(q)
    print("FAILS:" if fails else "voice QA passed", *fails, sep="\n  ")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
