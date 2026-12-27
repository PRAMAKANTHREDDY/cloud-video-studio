"""lines.py seg_dir work_dir : joins the voice_prep lines with short gaps into work/voice.wav and work/lines.json.
L = start of each line, W = start of each word, T = length. Words are placed by length between the real pauses: the pauses
in a line are matched to its commas and full stops, so a word is never far from where it is spoken."""
import itertools, json, re, sys, numpy as np, soundfile as sf
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'scripts'))
from gate.audio import HOP, frame_db, load, silences, speech_mask
S, W = sys.argv[1:3]; GAP, TAIL = .16, .28
SEG = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else json.load(open(f'{S}/segments.json')); SEG = SEG.get('segments', SEG) if isinstance(SEG, dict) else SEG
size = lambda w: len(re.sub(r'[^\u0C00-\u0C7F]', '', re.sub(r'[\u0C3E-\u0C4D\u0C55\u0C56]', '', w))) + .35
def pauses(x, sr):
    h = int(sr * .01); n = len(x) // h; d = 20 * np.log10(np.sqrt((x[:n*h].reshape(n, h) ** 2).mean(1)) + 1e-9); q = d < d.max() - 30; out = []; i = 0
    while i < n:
        j = i
        while j < n and q[j]: j += 1
        if j - i >= 5 and i > 5 and j < n - 5: out.append((i * .01, j * .01))
        i = max(j, i + 1)
    return out
def words(text, x, sr):
    ws = text.split(); z = [size(w) for w in ws]; D = len(x) / sr; brk = [i for i, w in enumerate(ws[:-1]) if w[-1] in ',.!?']; P = pauses(x, sr); cum = np.cumsum([0] + z) / sum(z)
    best, cost = (), 1e9                                   # which pause belongs to which punctuation mark
    for r in range(min(len(brk), len(P)) + 1):
        for bs in itertools.combinations(brk, r):
            for ps in itertools.combinations(P, r):
                c = sum(abs(cum[b+1] * D - (p[0] + p[1]) / 2) for b, p in zip(bs, ps)) + .28 * (len(brk) - r)
                if c < cost: best, cost = list(zip(bs, ps)), c
    st = [0.] * len(ws); a, t0 = 0, 0.
    for b, p in best + [(len(ws) - 1, (D, D))]:
        q = sum(z[a:b+1]); t = t0
        for i in range(a, b + 1): st[i] = round(t, 3); t += z[i] / q * (p[0] - t0)
        a, t0 = b + 1, p[1]
    return st, len(best), len(brk)
def tighten(v, sr, L, WW, f, most=.32):
    """Pauses as the final gate hears them: any over `most` loses its quietest part (30 ms blend), and the times after it move up."""
    sf.write(f, v, sr); m = speech_mask(frame_db(load(Path(f)))); n = int(.03 * sr); a0 = int(np.argmax(m)) * HOP; z0 = (len(m) - int(np.argmax(m[::-1]))) * HOP
    for a, b in reversed(silences(m, most)):
        if a <= a0 or b >= z0: continue
        c = int((b - a - most + .02) * sr); q = np.arange(int(a * sr), int(b * sr) - c - n, 48); e = np.cumsum(np.r_[0, v ** 2]); k = int(q[np.argmin(e[q + c] - e[q])]); r = np.linspace(0, 1, n)
        v = np.concatenate([v[:k], v[k:k+n] * (1 - r) + v[k+c:k+c+n] * r, v[k+c+n:]]); mv = lambda t: round(t - min(c, max(0, t * sr - k)) / sr, 3)
        L[:] = map(mv, L); WW[:] = [list(map(mv, w)) for w in WW]; print('pause at', round(a, 2), 'shortened by', round(c / sr, 2))
    return v
L, WW, out, t = [], [], [], 0
for i, s in enumerate(SEG):
    s = s if isinstance(s, str) else s['text']; x, sr = sf.read(f'{S}/seg_{i:02d}.wav'); st, m, n = words(s, x, sr); L.append(round(t, 3)); WW.append([round(t + v, 3) for v in st]); print(i, round(t, 2), 'pauses matched', m, 'of', n)
    g = np.zeros(int(GAP * sr)); out += [x, g]; t += (len(x) + len(g)) / sr
out[-1] = np.zeros(int(TAIL * sr)); v = tighten(np.concatenate(out), sr, L, WW, f'{W}/voice.wav'); T = int(len(v) / sr * 30) / 30; sf.write(f'{W}/voice.wav', v, sr); json.dump({'L': L, 'W': WW, 'T': T}, open(f'{W}/lines.json', 'w')); print('T', T)
