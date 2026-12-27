"""Voice timeline for the AI wedding Short. timeline.py vp_dir align.json work_dir -> work_dir/voice.wav, work_dir/lines.json, build/lines.js
align.json = one list per line of [word, romanised, start, end, score]. BEAT = one planned silence inside a line (after "silent")."""
import sys, json, os
import numpy as np, scipy.io.wavfile as wf
VP, AL, W = sys.argv[1:4]; H = os.path.dirname(os.path.abspath(__file__)); SR = 24000; os.makedirs(W, exist_ok=True)
S = json.load(open(f'{VP}/segments.json')); A = json.load(open(AL))
GAP = {0: .24, 1: .26, 2: .24, 3: .24, 4: .26, 5: .26, 6: .2, 7: .26}; BEAT = {}; CUT = {5: (2.62, .24)}  # CUT: line -> (second, length) of room tone removed from a pause that ran long
t = .06; L = []; parts = []; beats = []
for s, a in zip(S, A):
    x = wf.read(f"{VP}/{s['file']}")[1].astype(np.float32) / 32768; at, ex = BEAT.get(s['i'], (9e9, 0))
    if ex: k = int(at * SR); assert np.abs(x[k-200:k+200]).max() < .02; x = np.concatenate([x[:k], np.zeros(int(ex * SR), np.float32), x[k:]]); beats.append([round(t + at - .2, 2), round(t + at + ex + .2, 2)])
    if s['i'] in CUT:
        c, n = CUT[s['i']]; k, m, f = int(c * SR), int((c + n) * SR), int(.02 * SR); u = np.linspace(0, 1, f, dtype=np.float32); assert np.abs(x[k:m]).max() < .05
        x = np.concatenate([x[:k], x[k:k+f] * (1 - u) + x[m:m+f] * u, x[m+f:]]); a = [[q[0], q[1], *(v - n if v > c else v for v in q[2:4]), *q[4:]] for q in a]
    d = len(x) / SR; sh = lambda p: t + p + (ex if p > at else 0)
    L.append({'i': s['i'], 't0': round(t, 3), 't1': round(t + d, 3), 'w': [[w, round(sh(p), 2), round(sh(q), 2)] for w, _, p, q, *_ in a]}); parts.append((t, x)); t += d + GAP.get(s['i'], 0)
T = round((L[-1]['t1'] + .2) * 30) / 30; o = np.zeros(int(T * SR) + 1, np.float32)
for a, x in parts: i = int(a * SR); o[i:i+len(x)] += x
wf.write(f'{W}/voice.wav', SR, (np.clip(o, -1, 1) * 32767).astype(np.int16)); J = {'L': L, 'T': T, 'beats': []}
json.dump(J, open(f'{W}/lines.json', 'w')); open(f'{H}/build/lines.js', 'w').write('window.TL=' + json.dumps(J)); print('T', T, beats)
for l in L: print(l['i'], ' '.join(f'{w}@{a}' for w, a, _ in l['w']))
