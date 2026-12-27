"""Draft timing before the voice is ready: character share of the script. Phrases split at , . ! ?"""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); S = json.load(open(f'{H}/../../scripts_in/kalpasar_segments.json'))['segments']
t = .1; L = []
for i, s in enumerate(S):
    ph = []
    for p in [q for q in re.split(r'(?<=[,.!?])\s*', s) if q.strip()]:
        d = len(p) / 15.5; ph.append([round(t, 2), round(t + d, 2)]); t += d
    L.append({'i': i, 't0': ph[0][0], 't1': ph[-1][1], 'ph': ph}); t += .1
open(f'{H}/build/lines.js', 'w').write('window.TL=' + json.dumps({'L': L, 'T': round(t + .1, 2)})); print(t)
for l in L: print(l['i'], [p[0] for p in l['ph']])
