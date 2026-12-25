"""Voice timeline for the Saudi circles Short (natural speed, 1.0x, no speed-up).
timeline.py vp_dir work_dir -> work_dir/voice.wav (24 kHz) and build/lines.js.
CUT = pieces taken out of the one take to stay under 60 s (Ramakanth: "strict 1 minute without increasing the speed"): the two years and "in return, you"
(shown on screen instead), "to them", and four long pauses. phrases.json = [seg, seconds] of every phrase start, from a forced word alignment of the take
(seg_03 also holds the first sentence of line 4, so a phrase names its own segment)."""
import sys, json, os
import numpy as np, scipy.io.wavfile as wf
H = os.path.dirname(os.path.abspath(__file__)); VP, W = sys.argv[1:3]; SR = 24000
S = json.load(open(f'{VP}/segments.json')); PH = json.load(open(f'{H}/phrases.json')); GAP = .10
CUT = {1: [(3.40, 4.69), (6.86, 7.60)], 2: [(1.96, 2.12), (3.40, 3.93), (7.18, 7.33)], 3: [(3.80, 5.49)], 5: [(5.24, 5.42)]}
t = .10; at = {}; parts = []
for s in S:
    i = s['i']; x = wf.read(f"{VP}/{s['file']}")[1].astype(np.float32) / 32768
    for a, b in reversed(CUT.get(i, [])):
        a, b = int(a * SR), int(b * SR); f = np.linspace(1, 0, 144, dtype=np.float32); y = x[:a].copy(); z = x[b:].copy(); y[-144:] *= f; z[:144] *= f[::-1]; x = np.concatenate([y, z])
    at[i] = lambda q, i=i, t=t: t + q - sum(max(0, min(b, q) - a) for a, b in CUT.get(i, [])); parts.append((t, x)); t += len(x) / SR + GAP
end = t - GAP; T = np.ceil((end + .04) * 30) / 30; o = np.zeros(int(T * SR) + 1, np.float32)
for a, x in parts: a = int(a * SR); o[a:a + len(x)] += x
st = [[at[i](q) for i, q in l] for l in PH]; L = []
for i, l in enumerate(st): e = st[i + 1][0] if i + 1 < len(st) else end; L.append({'i': i, 't0': round(l[0], 3), 't1': round(e, 3), 'ph': [[round(a, 2), round(l[k + 1] if k + 1 < len(l) else e, 2)] for k, a in enumerate(l)]})
wf.write(f'{W}/voice.wav', SR, (np.clip(o, -1, 1) * 32767).astype(np.int16)); J = {'L': L, 'T': round(float(T), 3)}
json.dump(J, open(f'{W}/lines.json', 'w')); open(f'{H}/build/lines.js', 'w').write('window.TL=' + json.dumps(J)); print('T', T)
for l in L: print(l['i'], l['t0'], l['t1'], [p[0] for p in l['ph']])
