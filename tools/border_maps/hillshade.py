"""Build the relief layers for flat_border.html from build/dem/ (run fetch_dem.py first).

Writes build/hs_6.png (wide shots) and build/hs_9.png (close-ups, feathered edges) as RGBA:
black shadows and white highlights with alpha, so the country colours show through.
"""
import json, math, os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, 'build'); D = os.path.join(B, 'dem')
REGIONS = {6: (62, 12, 108, 48), 9: (74.0, 29.0, 84.0, 39.0)}   # same as fetch_dem.py
def tx(lon, z): return int((lon + 180) / 360 * 2 ** z)
def ty(lat, z):
    r = math.radians(lat); return int((1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * 2 ** z)
bounds = {}
for z, (w, s, e, n) in REGIONS.items():
    xs = range(tx(w, z), tx(e, z) + 1); ys = range(ty(n, z), ty(s, z) + 1)
    M = np.zeros((256 * len(ys), 256 * len(xs)), np.float32)
    for i, y in enumerate(ys):
        for j, x in enumerate(xs):
            a = np.asarray(Image.open(os.path.join(D, f'{z}_{x}_{y}.png')).convert('RGB'), np.float32)
            M[i*256:(i+1)*256, j*256:(j+1)*256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    M = np.maximum(M, 0)
    lon = lambda x: x / 2 ** z * 360 - 180
    lat = lambda y: math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / 2 ** z))))
    b = [lon(xs[0]), lat(ys[-1] + 1), lon(xs[-1] + 1), lat(ys[0])]
    res = 156543.03 * math.cos(math.radians((b[1] + b[3]) / 2)) / 2 ** z
    dy, dx = np.gradient(M * (2.2 if z == 6 else 1.6), res)
    slope = np.arctan(np.hypot(dx, dy)); aspect = np.arctan2(-dx, dy)
    az, alt = math.radians(315), math.radians(38)
    hs = np.clip(np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(az - aspect), 0, 1)
    flat = math.sin(alt); d = hs - flat
    alpha = np.where(d < 0, np.clip(-d / flat, 0, 1) ** 0.9 * 0.78, np.clip(d / (1 - flat), 0, 1) ** 1.1 * 0.42)
    if z == 9:   # feather the edges so the close-up layer blends into the wide one
        h, w_ = M.shape; f = 96
        ry = np.minimum(np.arange(h), np.arange(h)[::-1]) / f; rx = np.minimum(np.arange(w_), np.arange(w_)[::-1]) / f
        alpha *= np.clip(np.minimum(ry[:, None], rx[None, :]), 0, 1)
    rgba = np.zeros(M.shape + (4,), np.uint8)
    rgba[..., :3] = np.where(d < 0, 0, 255)[..., None]
    rgba[..., 3] = (alpha * 255).astype(np.uint8)
    Image.fromarray(rgba).save(os.path.join(B, f'hs_{z}.png'))
    bounds[z] = b; print(f'hs_{z}.png', M.shape, [round(v, 3) for v in b])
json.dump(bounds, open(os.path.join(B, 'hs_bounds.js'.replace('.js', '.json')), 'w'))
open(os.path.join(B, 'hs_bounds.js'), 'w').write('window.HSB=' + json.dumps(bounds) + ';')
