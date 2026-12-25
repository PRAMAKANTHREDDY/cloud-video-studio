"""Voice timeline for the AP quantum chip Short: lines + planned silences + the speech clip slot.
timeline.py vp_dir work_dir [clip_seconds]   -> work_dir/voice.wav (24 kHz) and build/lines.js (line and phrase times)"""
import sys, json, os, re
import numpy as np, scipy.io.wavfile as wf
VP, W = sys.argv[1:3]; CLIP = float(sys.argv[3]) if len(sys.argv) > 3 else 8.0
S = json.load(open(f'{VP}/segments.json')); SR = 24000
GAP = {0: .15, 8: .22, 9: .2, 11: .25, 12: .22}   # short breaths only: Ramakanth, 25 Dec, "there is a weird silence at 1.02"
AFTER_CLIP = .2; t = .12; L = []; parts = []
for s in S:
    x = wf.read(f"{VP}/{s['file']}")[1].astype(np.float32) / 32768; i = s['i']; d = len(x) / SR
    h = 240; n = len(x) // h; db = 20 * np.log10(np.sqrt((x[:n*h].reshape(n, h) ** 2).mean(1)) + 1e-9); v = db > -40
    ph = []; k = 0; a = None                       # phrases = stretches between pauses of 0.2 s or more
    while k < n:
        if v[k]:
            if a is None: a = k
            j = k
            while j < n and v[j]: j += 1
            m = j
            while m < n and not v[m]: m += 1
            if m - j >= 17 or m >= n: ph.append([round(t + a / 100, 2), round(t + j / 100, 2)]); a = None
            k = m
        else: k += 1
    L.append({'i': i, 't0': round(t, 3), 't1': round(t + d, 3), 'ph': ph}); parts.append((t, x)); t += d + GAP.get(i, .14)
    if i == 0: C = [round(t, 3), round(t + CLIP, 3)]; t += CLIP + AFTER_CLIP
T = round(L[-1]['t1'] + 1.6, 2); T = round(T * 30) / 30
o = np.zeros(int(T * SR) + 1, np.float32)
for a, x in parts: i = int(a * SR); o[i:i+len(x)] += x
wf.write(f'{W}/voice.wav', SR, (np.clip(o, -1, 1) * 32767).astype(np.int16))
J = {'L': L, 'clip': C, 'T': T}; json.dump(J, open(f'{W}/lines.json', 'w'))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build/lines.js'), 'w').write('window.TL=' + json.dumps(J))
print('T', T, 'clip', C)
for l in L: print(l['i'], l['t0'], l['t1'], l['ph'])
