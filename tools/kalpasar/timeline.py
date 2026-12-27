"""Voice timeline for the Kalpasar Short. timeline.py vp_dir align.json work_dir -> work_dir/voice.wav (24 kHz), work_dir/lines.json, build/lines.js.
align.json = per line [[start, end, word, score], ...] from a forced word alignment of each line clip (seconds inside the clip).
Phrases split after , . ! ? so TL.L[i].ph[j] is when phrase j starts; TL.L[i].w[k] is when word k starts."""
import sys, json, os
import numpy as np, scipy.io.wavfile as wf
H = os.path.dirname(os.path.abspath(__file__)); VP, AL, W = sys.argv[1:4]; SR = 24000; GAP = .10; CUT = {0: [(2.56, 2.65)], 4: [(4.59, 4.68)]}
S = json.load(open(f'{VP}/segments.json')); A = json.load(open(AL)); t = .08; L = []; parts = []
for s, al in zip(S, A):
    x = wf.read(f"{VP}/{s['file']}")[1].astype(np.float32) / 32768
    for a, b in CUT.get(s['i'], []):                                       # shorten a pause that reads longer than 0.35 s
        x = np.concatenate([x[:int(a * SR)], x[int(b * SR):]]); al = [[q[0] - (b - a) * (q[0] >= b), q[1] - (b - a) * (q[1] >= b), *q[2:]] for q in al]
    parts.append((t, x)); w = [round(t + q[0], 2) for q in al]; e = t + len(x) / SR
    st = [0] + [k + 1 for k, q in enumerate(al[:-1]) if q[2][-1] in ',.!?']
    L.append({'i': s['i'], 't0': round(t, 3), 't1': round(e, 3), 'ph': [[w[a], w[st[n + 1]] if n + 1 < len(st) else round(e, 2)] for n, a in enumerate(st)], 'w': w}); t = e + GAP
end = t - GAP; T = np.ceil((end + .10) * 30) / 30; o = np.zeros(int(T * SR) + 1, np.float32)
for a, x in parts: a = int(a * SR); o[a:a + len(x)] += x
wf.write(f'{W}/voice.wav', SR, (np.clip(o, -1, 1) * 32767).astype(np.int16)); J = {'L': L, 'T': round(float(T), 3)}
json.dump(J, open(f'{W}/lines.json', 'w')); open(f'{H}/build/lines.js', 'w').write('window.TL=' + json.dumps(J)); print('T', T)
for l in L: print(l['i'], l['t0'], l['t1'], [p[0] for p in l['ph']])
