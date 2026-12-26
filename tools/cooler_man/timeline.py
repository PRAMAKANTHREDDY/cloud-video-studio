"""Voice timeline for the Cooler Short. timeline.py vp_dir align.json work_dir -> work_dir/voice.wav, work_dir/lines.json, build/lines.js
align.json = one list per line of [word, romanised, start, end, score]. BEAT = one planned silence inside a line (after "silent")."""
import sys, json, os
import numpy as np, scipy.io.wavfile as wf
VP, AL, W = sys.argv[1:4]; H = os.path.dirname(os.path.abspath(__file__)); SR = 24000; os.makedirs(W, exist_ok=True)
S = json.load(open(f'{VP}/segments.json')); A = json.load(open(AL))
GAP = {0: .22, 1: .2, 2: .16, 3: .95, 4: .22, 5: .13}; BEAT = {}; t = .06; L = []; parts = []; beats = []
for s, a in zip(S, A):
    x = wf.read(f"{VP}/{s['file']}")[1].astype(np.float32) / 32768; at, ex = BEAT.get(s['i'], (9e9, 0))
    if ex: k = int(at * SR); assert np.abs(x[k-200:k+200]).max() < .02; x = np.concatenate([x[:k], np.zeros(int(ex * SR), np.float32), x[k:]]); beats.append([round(t + at - .2, 2), round(t + at + ex + .2, 2)])
    d = len(x) / SR; sh = lambda p: t + p + (ex if p > at else 0)
    L.append({'i': s['i'], 't0': round(t, 3), 't1': round(t + d, 3), 'w': [[w, round(sh(p), 2), round(sh(q), 2)] for w, _, p, q, *_ in a]}); parts.append((t, x)); t += d + GAP.get(s['i'], 0)
T = round((L[-1]['t1'] + .2) * 30) / 30; o = np.zeros(int(T * SR) + 1, np.float32)
for a, x in parts: i = int(a * SR); o[i:i+len(x)] += x
wf.write(f'{W}/voice.wav', SR, (np.clip(o, -1, 1) * 32767).astype(np.int16)); J = {'L': L, 'T': T, 'beats': [[round(L[3]['t1'] - .25, 2), round(L[4]['t0'] + .25, 2)]]}
json.dump(J, open(f'{W}/lines.json', 'w')); open(f'{H}/build/lines.js', 'w').write('window.TL=' + json.dumps(J) + ';window.CLIPS=' + open(f'{H}/build/clips.json').read()); print('T', T, beats)
for l in L: print(l['i'], ' '.join(f'{w}@{a}' for w, a, _ in l['w']))
