"""Cut-outs -> stickers for scene.html. prep_images.py cut_dir photo_dir : cut_dir/<key>_full.png (rembg output on the photo canvas) -> build/img/<key>.png,
build/imgs.js (picture list + screen corners) and the repo copies assets/cutouts/peq_<key>.png + _full.png that the gate checks."""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); C, F = sys.argv[1:3]; B = f'{H}/build/img'; A = f'{H}/../../assets/cutouts'; os.makedirs(B, exist_ok=True)
P = json.load(open(f'{H}/pictures.json')); only = sys.argv[3:]; EDGE = 12
SCR = json.load(open(f'{H}/build/scr.json')) if os.path.exists(f'{H}/build/scr.json') else {}
for k, o in P['stickers'].items():
    src = f'{C}/{k}_full.png'
    if not os.path.exists(src) or (only and k not in only): continue
    m = Image.open(src).convert('RGBA'); a = np.asarray(m)[..., 3].copy()
    if o.get('trim'):                                           # keep only one side of a line (x1,y1,x2,y2 as 0..1); a list of lines trims more than once
        yy, xx = np.mgrid[0:m.height, 0:m.width]
        for q in ([o['trim']] if not isinstance(o['trim'][0], list) else o['trim']):
            x1, y1, x2, y2 = [v * s for v, s in zip(q, (m.width, m.height) * 2)]; a[(x2 - x1) * (yy - y1) - (y2 - y1) * (xx - x1) > 0] = 0
    a[a < o.get('cut', 90)] = 0; s = a > 0; l, n = nd.label(s); sz = nd.sum(s, l, range(1, n + 1)); s = np.isin(l, 1 + np.nonzero(sz >= sz.max() * o.get('keep', .5))[0])
    if o.get('solid', 1): fill = nd.binary_fill_holes(s); a[fill & ~s] = 255; a[fill & (a > 40)] = 255
    else: fill = s
    a[~fill] = 0; a = np.minimum(a, np.asarray(Image.fromarray((nd.binary_erosion(fill, iterations=1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8))))
    m.putalpha(Image.fromarray(a)); m.save(f'{C}/{k}_ready.png', compress_level=3)
    if o.get('gate', 1): m.save(f'{A}/peq_{k}_full.png', compress_level=6)
    ys, xs = np.nonzero(a > 60); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    subprocess.run([sys.executable, f'{H}/sticker.py', f'{C}/{k}_ready.png', f'{B}/{k}.png', str(o['h']), str(EDGE)], check=True)
    if o.get('gate', 1): m.crop((x0, y0, x1, y1)).save(f'{A}/peq_{k}.png', compress_level=6)
    if 'screen' in o:
        z = o['h'] / (y1 - y0); w, h = Image.open(f'{B}/{k}.png').size; pad = EDGE + 60; SCR[k] = [[round(((x - x0) * z + pad) / w, 4), round(((y - y0) * z + pad) / h, 4)] for x, y in o['screen']] + [o.get('r', 10)]
for k, w in P['prints'].items():
    f = f'{F}/{k}.jpg'
    if os.path.exists(f): m = Image.open(f).convert('RGB'); m.thumbnail((w, w)); m.save(f'{B}/{k}.jpg', quality=92)
json.dump(SCR, open(f'{H}/build/scr.json', 'w')); open(f'{H}/build/imgs.js', 'w').write('window.IMGS=' + json.dumps(sorted(os.listdir(B))) + ';window.SCRN=' + json.dumps(SCR) + ';\n')
