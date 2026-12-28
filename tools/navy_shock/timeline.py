"""Voice timeline for the Navy shock test Short. timeline.py vp_dir align.json work_dir -> work_dir/voice.wav, work_dir/lines.json, build/lines.js
align.json = one list per line of [word, romanised, start, end, score]. BEAT = one planned silence inside a line ."""
import sys, json, os
import numpy as np, scipy.io.wavfile as wf
VP, AL, W = sys.argv[1:4]; H = os.path.dirname(os.path.abspath(__file__)); SR = 24000; os.makedirs(W, exist_ok=True)
S = json.load(open(f'{VP}/segments.json')); A = json.load(open(AL))
GAP = {0: .3, 1: .3, 2: .32, 3: .3, 4: .3, 5: .3, 6: .3, 7: .32}; BEAT = {}; t = .06; L = []; parts = []; beats = []
for s, a in zip(S, A):
    x = wf.read(f"{VP}/{s['file']}")[1].astype(np.float32) / 32768; at, ex = BEAT.get(s['i'], (9e9, 0))
    if ex: k = int(at * SR); assert np.abs(x[k-200:k+200]).max() < .02; x = np.concatenate([x[:k], np.zeros(int(ex * SR), np.float32), x[k:]]); beats.append([round(t + at - .2, 2), round(t + at + ex + .2, 2)])
    d = len(x) / SR; sh = lambda p: t + p + (ex if p > at else 0)
    L.append({'i': s['i'], 't0': round(t, 3), 't1': round(t + d, 3), 'w': [[w, round(sh(p), 2), round(sh(q), 2)] for w, _, p, q, *_ in a]}); parts.append((t, x)); t += d + GAP.get(s['i'], 0)
o = np.zeros(int((L[-1]['t1'] + .5) * SR) + 1, np.float32)
for a, x in parts: i = int(a * SR); o[i:i+len(x)] += x
# no pause longer than MAX: cut the middle out of longer ones and move the word times with it
MAX = .30; h = SR // 100; r = np.sqrt((o[:len(o)//h*h].reshape(-1, h) ** 2).mean(1)); q = r < 10 ** (-34 / 20) * r.max() ; cuts = []; k = 0
while k < len(q):
    e = k
    while e < len(q) and q[e]: e += 1
    if k > 0 and e < len(q) and (e - k) * .01 > MAX: ex = e - k - round(MAX * 100); m = (k + e - ex) // 2; cuts.append((m * .01, ex * .01))
    k = max(e, k + 1)
sq = lambda t: t - sum(n for c, n in cuts if t > c + n / 2)
for c, n in reversed(cuts): i, j = int(c * SR), int((c + n) * SR); f = 240; u = np.linspace(0, 1, f, dtype=np.float32); o = np.concatenate([o[:i], o[i:i+f] * (1 - u) + o[j:j+f] * u, o[j+f:]])
for l in L: l['t0'], l['t1'] = round(sq(l['t0']), 3), round(sq(l['t1']), 3); l['w'] = [[x, round(sq(p), 2), round(sq(z), 2)] for x, p, z in l['w']]
T = round((L[-1]['t1'] + .45) * 30) / 30; o = np.pad(o, (0, SR))[:int(T * SR) + 1]; print('shortened', [(round(c, 2), round(n, 2)) for c, n in cuts])
wf.write(f'{W}/voice.wav', SR, (np.clip(o, -1, 1) * 32767).astype(np.int16)); J = {'L': L, 'T': T, 'beats': beats}
json.dump(J, open(f'{W}/lines.json', 'w')); open(f'{H}/build/lines.js', 'w').write('window.TL=' + json.dumps(J) + ';window.CLIPS=' + open(f'{H}/build/clips.json').read()); print('T', T, beats)
for l in L: print(l['i'], ' '.join(f'{w}@{a}' for w, a, _ in l['w']))
