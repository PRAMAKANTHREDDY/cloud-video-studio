"""Submarine renders -> trimmed cut-outs (assets/cutouts/vlf_sub_*.png) + die-cut stickers for the scene, and the antenna tip of each as a fraction of the sticker."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
H = Path(__file__).parent; B = H/'build'; A = H.parents[1]/'assets/cutouts'; T = json.loads((B/'sub_tips.json').read_text()); out = {}
for v, (tx, ty) in T.items():
    m = Image.open(B/f'sub_{v}_raw.png'); ys, xs = np.nonzero(np.asarray(m)[..., 3] > 60); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max()+1, ys.max()+1
    m.save(A/f'vlf_sub_{v}_full.png'); m.crop((x0, y0, x1, y1)).save(A/f'vlf_sub_{v}.png')
    h = round(1800*(y1-y0)/(x1-x0)); subprocess.run([sys.executable, H/'sticker.py', B/f'sub_{v}_raw.png', B/f'img/sub_{v}.png', str(h), '9'], check=True, stdout=subprocess.DEVNULL)
    k = h/(y1-y0); W, Hh = Image.open(B/f'img/sub_{v}.png').size; out[v] = [round(((tx-x0)*k+69)/W-.5, 4), round(((ty-y0)*k+69)/Hh-.5, 4), W, Hh]
(B/'tips.js').write_text('window.TIP='+json.dumps(out)); print(out)
