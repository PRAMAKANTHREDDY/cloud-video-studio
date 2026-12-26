"""Cut-outs -> stickers for scene.html. prep_images.py cut_dir : pictures.json says where each picture comes from ("from": a repo cut-out, else cut_dir/<key>_full.png,
the rembg output on the photo canvas). Writes build/img/<key>.png, build/imgs.js and the repo copies assets/cutouts/c27_<key>.png + _full.png that the gate checks."""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); C = sys.argv[1]; B = f'{H}/build/img'; A = f'{H}/../../assets/cutouts'; os.makedirs(B, exist_ok=True); only = sys.argv[2:]
for k, o in json.load(open(f'{H}/pictures.json')).items():
    if only and k not in only: continue
    src = f"{A}/{o['from']}_full.png" if 'from' in o else f'{C}/{k}_full.png'
    if not os.path.exists(src): print('missing', k); continue
    m = Image.open(src).convert('RGBA'); a = np.asarray(m)[..., 3].copy()
    for q in o.get('trim', []):                                  # keep only one side of a line (x1,y1,x2,y2 as 0..1)
        yy, xx = np.mgrid[0:m.height, 0:m.width]; x1, y1, x2, y2 = [v * s for v, s in zip(q, (m.width, m.height) * 2)]; a[(x2 - x1) * (yy - y1) - (y2 - y1) * (xx - x1) > 0] = 0
    a[a < o.get('cut', 90)] = 0; s = a > 0; l, n = nd.label(s); sz = nd.sum(s, l, range(1, n + 1)); s = np.isin(l, 1 + np.nonzero(sz >= sz.max() * o.get('keep', .5))[0])
    if o.get('solid', 1): fill = nd.binary_fill_holes(s); a[fill & ~s] = 255; a[fill & (a > 40)] = 255
    else: fill = s
    a[~fill] = 0; a = np.minimum(a, np.asarray(Image.fromarray((nd.binary_erosion(fill, iterations=1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)))); m.putalpha(Image.fromarray(a))
    r = f'{C}/{k}_ready.png'; m.save(r, compress_level=3)
    if 'from' not in o:
        ys, xs = np.nonzero(a > 60); m.save(f'{A}/c27_{k}_full.png', compress_level=6); m.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)).save(f'{A}/c27_{k}.png', compress_level=6)
    subprocess.run([sys.executable, f'{H}/sticker.py', r, f'{B}/{k}.png', str(o['h']), '12'], check=True)
open(f'{H}/build/imgs.js', 'w').write('window.IMGS=' + json.dumps(sorted(os.listdir(B))) + ';\n')
