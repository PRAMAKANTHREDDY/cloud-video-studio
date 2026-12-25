"""hook_fields.py work_dir : true-colour Sentinel-2 views of round farms in three Saudi regions for the fast cut in shot 1.
Reads the 10 m bands (B04 B03 B02 B08) around the densest fields, grades them like prep_maps, crops 9:16 and writes
build/img/hk<i>.jpg plus hkv<i>.png (only the living fields, so the big word can sit on the sand under them).
Contains modified Copernicus Sentinel data 2026."""
import os, sys; os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR')
import numpy as np, rasterio, json, concurrent.futures as cf
from rasterio.windows import Window
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
H = os.path.dirname(os.path.abspath(__file__)); W = sys.argv[1] + '/hk'; os.makedirs(W, exist_ok=True); B = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/'
TAB, DAW, QAS = '37/R/DP/2026/3/S2C_37RDP_20260309_0_L2A/', '38/Q/MH/2026/3/S2B_38QMH_20260325_0_L2A/', '38/R/LQ/2026/3/S2B_38RLQ_20260328_0_L2A/'
S = {'tab0': (TAB, 2824, 6624), 'tab1': (TAB, 2328, 4856), 'daw0': (DAW, 6920, 4152), 'daw1': (DAW, 5152, 5424), 'qas1': (QAS, 1552, 232)}
CUTS = [('tab1', 890, 70, 520), ('daw0', 1290, 480, 480), ('tab0', 800, 110, 520), ('daw1', 380, 330, 540), ('tab0', 190, 1060, 520), ('qas1', 800, 900, 560)]
def band(a): (k, x, y), b = a; return rasterio.open(B + k + b + '.tif').read(1, window=Window(x, y, 2000, 2000), boundless=True)
for n, s in S.items():
    if not os.path.exists(f'{W}/{n}.npy'):
        with cf.ThreadPoolExecutor(4) as ex: np.save(f'{W}/{n}.npy', np.stack(list(ex.map(band, [(s, b) for b in ('B04', 'B03', 'B02', 'B08')])), -1))
def grade(n):
    a = np.load(f'{W}/{n}.npy').astype(np.float32); nd = (a[..., 3] - a[..., 0]) / (a[..., 3] + a[..., 0] + 1); v = np.clip((nd - .16) / .4, 0, 1)[..., None]
    p = np.median(a[(nd < .13) & (a[..., 0] > 800)][:, :3], 0); c = np.clip(a[..., :3] / p * np.array([.86, .67, .47]), 0, 1.25); c = np.where(c > .72, .72 + (1 - np.exp(-(c - .72) * 1.7)) * .24, c) ** 1.05; g = c.mean(-1, keepdims=True); c = g + (c - g) * 1.12
    c = c * (1 - v) + (c * np.array([.62, 1.3, .6]) + np.array([.01, .085, .015])) * v; m = ndi.binary_opening(nd > .3, iterations=3); l, k = ndi.label(m); z = ndi.sum_labels(m, l, range(1, k + 1)); m = ndi.binary_fill_holes(np.isin(l, 1 + np.nonzero(z > 260)[0]))
    return Image.fromarray((np.clip(c / (1 + np.maximum(c - .85, 0)), 0, 1) * 255).astype(np.uint8)), Image.fromarray((ndi.gaussian_filter(m.astype(np.float32), .7) * 255).astype(np.uint8))
G = {n: grade(n) for n in S}
for i, (n, x, y, w) in enumerate(CUTS):
    h = round(w * 16 / 9); q = [t.crop((x, y, x + w, y + h)).resize((1188, 2112), Image.LANCZOS) for t in G[n]]; m = q[0].filter(ImageFilter.UnsharpMask(2.4, 90, 1)); m.save(f'{H}/build/img/hk{i}.jpg', quality=93)
    a = np.clip((np.asarray(q[1], np.float32) - 90) / 75, 0, 1); m = m.convert('RGBA'); m.putalpha(Image.fromarray((a * 255).astype(np.uint8))); m.save(f'{H}/build/img/hkv{i}.png', compress_level=3)
open(f'{H}/build/imgs.js', 'w').write('window.IMGS=' + json.dumps(sorted(os.listdir(f'{H}/build/img'))))
