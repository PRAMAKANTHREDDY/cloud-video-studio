"""Voice timeline for the phone earthquake Short.
timeline.py vp_dir work_dir   -> work_dir/voice.wav (24 kHz) and build/lines.js (line and phrase times).
phrases.json = start of every phrase inside its line (seconds), so the shots keep their words when the take changes."""
import sys, json, os, re
import numpy as np, scipy.io.wavfile as wf
VP, W = sys.argv[1:3]
S = json.load(open(f'{VP}/segments.json')); SR = 24000
PH = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'phrases.json')))
GAP = {6: .2, 7: .2}   # short breaths only, around the turn to the Turkey failure
CUT = {}
t = .12; L = []; parts = []
for s in S:
    x = wf.read(f"{VP}/{s['file']}")[1].astype(np.float32) / 32768; i = s['i']
    for a, b in reversed(CUT.get(i, [])):
        a, b = int(a * SR), int(b * SR); f = np.linspace(1, 0, 144); y = x[:a].copy(); z = x[b:].copy(); y[-144:] *= f
        if len(z): z[:144] *= f[::-1]
        x = np.concatenate([y, z])
    d = len(x) / SR; h = 240; n = len(x) // h; db = 20 * np.log10(np.sqrt((x[:n*h].reshape(n, h) ** 2).mean(1)) + 1e-9); v = db > -40
    ph = []; k = 0; a = None                       # phrases = stretches between pauses of 0.2 s or more
    while k < n:
        if v[k]:
            if a is None: a = k
            j = k
            while j < n and v[j]: j += 1
            m = j
            while m < n and not v[m]: m += 1
            if m - j >= 13 or m >= n: ph.append([round(t + a / 100, 2), round(t + j / 100, 2)]); a = None
            k = m
        else: k += 1
    st = PH[i]; ph = [[round(t + a, 2), round(t + (st[k + 1] - .05 if k + 1 < len(st) else d), 2)] for k, a in enumerate(st)]
    L.append({'i': i, 't0': round(t, 3), 't1': round(t + d, 3), 'ph': ph}); parts.append((t, x)); t += d + GAP.get(i, .14)
T = round(L[-1]['t1'] + .1, 2); T = round(T * 30) / 30
o = np.zeros(int(T * SR) + 1, np.float32)
for a, x in parts: i = int(a * SR); o[i:i+len(x)] += x
wf.write(f'{W}/voice.wav', SR, (np.clip(o, -1, 1) * 32767).astype(np.int16))
J = {'L': L, 'T': T}; json.dump(J, open(f'{W}/lines.json', 'w'))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build/lines.js'), 'w').write('window.TL=' + json.dumps(J))
print('T', T)
for l in L: print(l['i'], l['t0'], l['t1'], l['ph'])
