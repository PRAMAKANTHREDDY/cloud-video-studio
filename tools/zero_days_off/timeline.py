"""Voice timeline for the Zero Days Off Short. timeline.py vp_dir align.json work_dir -> work_dir/voice.wav, work_dir/lines.json, build/lines.js
align.json = one list per line of [word, romanised, start, end, score] (tools/align.py on the prepared clips)."""
import sys, json, os
import numpy as np, scipy.io.wavfile as wf
VP, AL, W = sys.argv[1:4]; H = os.path.dirname(os.path.abspath(__file__)); SR = 24000
S = json.load(open(f'{VP}/segments.json')); A = json.load(open(AL))
GAP = {0: .25, 1: .22, 2: .22, 3: .25, 4: .17, 5: .24}; t = .06; L = []; parts = []
for s, a in zip(S, A):
    x = wf.read(f"{VP}/{s['file']}")[1].astype(np.float32) / 32768; d = len(x) / SR
    L.append({'i': s['i'], 't0': round(t, 3), 't1': round(t + d, 3), 'w': [[w, round(t + p, 2), round(t + q, 2)] for w, _, p, q, *_ in a]}); parts.append((t, x)); t += d + GAP.get(s['i'], 0)
T = round((L[-1]['t1'] + .16) * 30) / 30; o = np.zeros(int(T * SR) + 1, np.float32)
for a, x in parts: i = int(a * SR); o[i:i+len(x)] += x
wf.write(f'{W}/voice.wav', SR, (np.clip(o, -1, 1) * 32767).astype(np.int16)); J = {'L': L, 'T': T}
json.dump(J, open(f'{W}/lines.json', 'w')); open(f'{H}/build/lines.js', 'w').write('window.TL=' + json.dumps(J)); print('T', T)
for l in L: print(l['i'], ' '.join(f'{w}@{a}' for w, a, _ in l['w']))
