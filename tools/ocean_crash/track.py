"""Finds the raft (orange) in the footage frames, so circles and camera follow it. track.py -> build/tracks.js"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); N = json.load(open(f'{H}/build/clips.json'))
def one(a):
    k, i = a; m = Image.open(f'{H}/build/clips/{k}_{i:03d}.jpg').convert('RGB'); m = np.asarray(m.resize((m.width // 8, 240)), int); r, g, b = m[..., 0], m[..., 1], m[..., 2]
    if k == 'scan': v = r - g; q = v > np.percentile(v[:, 60:360], 60) + 45; q[:, :60] = 0; q[:, 385:] = 0; q[200:] = 0
    else: q = (r - b > 60) & (r > 140)
    q = nd.binary_opening(q) if k == 'scan' else q; l, c = nd.label(nd.binary_dilation(q, iterations=4))
    if not c: return None
    s = nd.sum(q, l, range(1, c + 1)); y, x = np.nonzero(q & (l == 1 + int(np.argmax(s)))); return [float((x.min() + x.max()) * 4), float((y.min() + y.max()) * 4), float(np.ptp(x) * 8)]
if __name__ == '__main__':
    o = {}
    with ProcessPoolExecutor(4) as ex:
        for k in ('top', 'scan', 'both'):
            p = list(ex.map(one, [(k, i) for i in range(1, N[k] + 1)], chunksize=20)); ok = [i for i, v in enumerate(p) if v]; a = np.array([p[i] for i in ok]); f = np.array([np.interp(range(N[k]), ok, a[:, j]) for j in range(3)])
            f = nd.median_filter(f, (1, 7)); f = nd.gaussian_filter1d(f, 2, axis=1); o[k] = [[round(v) for v in q] for q in f.T.tolist()]; print(k, N[k], len(ok), o[k][::15])
    open(f'{H}/build/tracks.js', 'w').write('window.TRK=' + json.dumps(o))
