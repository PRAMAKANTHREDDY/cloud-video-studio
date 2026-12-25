"""Real map textures for scene.html (Saudi circles Short). fetch_site.py first (Sentinel-2 bands and Landsat WELD of the fields -> work_dir/b).
prep_maps.py work_dir : EOX Sentinel-2 cloudless + Terrarium relief -> build/{ksa,world,hail}.jpg, graded field views -> build/{s26,s17,w84,w99}.jpg, build/maps.js."""
import concurrent.futures as cf, json, math, os, sys, urllib.request
import numpy as np
from PIL import Image, ImageFilter
Wk = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); B = f'{H}/build'; C = f'{Wk}/tiles'; os.makedirs(C, exist_ok=True)
UA = {'User-Agent': 'Mozilla/5.0 (compatible; map-render/1.0)'}
mx = lambda lon: (lon + 180) / 360
my = lambda lat: (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2
DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
SAT = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'
def tile(a):
    u, k, z, x, y = a; p = f'{C}/{k}_{z}_{x}_{y}'
    if not os.path.exists(p):
        for i in range(4):
            try: d = urllib.request.urlopen(urllib.request.Request(u.format(z=z, x=x, y=y), headers=UA), timeout=40).read(); open(p, 'wb').write(d); break
            except Exception:
                if i == 3: raise
    return p
def mosaic(u, k, z, w, s, e, n):
    N = 2 ** z; xs = range(int(mx(w) * N), int(mx(e) * N) + 1); ys = range(int(my(n) * N), int(my(s) * N) + 1)
    jobs = [(u, k, z, x, y) for y in ys for x in xs]
    with cf.ThreadPoolExecutor(12) as ex: ps = list(ex.map(tile, jobs))
    M = Image.new('RGB', (256 * len(xs), 256 * len(ys)))
    for (_, _, _, x, y), p in zip(jobs, ps): M.paste(Image.open(p).convert('RGB'), (256 * (x - xs[0]), 256 * (y - ys[0])))
    return M, [xs[0] / N, ys[0] / N, (xs[-1] + 1) / N, (ys[-1] + 1) / N]
def real(name, z, box, ex, gain=1.0, gam=1.0, sat=1.18):          # satellite colour, lit by the real terrain
    s, b = mosaic(SAT, 'sat', z, *box); d, _ = mosaic(DEM, 'dem', z, *box); a = np.asarray(d, np.float32)
    h = np.maximum(a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768, 0); del a
    res = 156543 * math.cos(math.radians((box[1] + box[3]) / 2)) / 2 ** z
    dy, dx = np.gradient(h * ex, res); sl = np.arctan(np.hypot(dx, dy)); asp = np.arctan2(-dx, dy); al, az = math.radians(42), math.radians(315)
    hs = np.sin(al) * np.cos(sl) + np.cos(al) * np.sin(sl) * np.cos(az - asp) - math.sin(al)
    o = np.asarray(s, np.float32) / 255; g = o.mean(-1, keepdims=True); o = np.clip(g + (o - g) * sat, 0, 1) ** gam * gain * (1 + np.clip(hs, -.7, .5) * .85)[..., None]
    m = o.max(-1, keepdims=True); o = o * np.where(m > .66, (.66 + (1 - np.exp(-(m - .66) * 1.5)) * .27) / np.maximum(m, 1e-3), 1)   # soft shoulder: bright sand keeps its texture and colour
    Image.fromarray((np.clip(o, 0, 1) * 255).astype(np.uint8)).save(f'{B}/{name}.jpg', quality=92); print(name, s.size); return b
out = {'ksa': real('ksa', 6, (8, -12, 84, 54), 11, .97, 1.12, .78), 'world': real('world', 5, (-150, -50, 88, 76), 16, 1.12, .9), 'hail': real('hail', 9, (39.2, 25.2, 44.4, 30.4), 5, .92, 1.2, .7)}
site = json.load(open(f'{Wk}/b/site.json')); out['site'] = site
def s2(n):
    a = np.load(f'{Wk}/b/s{n}.npy').astype(np.float32); nd = (a[..., 3] - a[..., 0]) / (a[..., 3] + a[..., 0] + 1); v = np.clip((nd - .16) / .4, 0, 1)[..., None]
    p = np.percentile(a[::9, ::9, :3].reshape(-1, 3), [50], axis=0)[0]; c = a[..., :3] / p * np.array([.80, .655, .485]); c = np.clip(c, 0, 1.25)
    c = np.where(c > .72, .72 + (1 - np.exp(-(c - .72) * 1.7)) * .24, c) ** 1.05; g = c.mean(-1, keepdims=True); c = g + (c - g) * 1.12
    c = c * (1 - v) + (c * np.array([.62, 1.12, .62]) + np.array([0, .035, .01])) * v       # real vegetation (NDVI) read as green, not black
    im = Image.fromarray((np.clip(c / (1 + np.maximum(c - .85, 0)), 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.6, 70, 2)); im.save(f'{B}/s{n}.jpg', quality=94); return im
r26 = s2("26"); s2("17")
ref = np.asarray(r26.resize((400, 400)), np.float32).reshape(-1, 3)
for y in ('1984', '1999'):                       # Landsat, matched to the desert colour of today's view
    a = np.asarray(Image.open(f'{Wk}/b/w{y}.png').resize((2400, 2400), Image.LANCZOS), np.float32); q = a[::6, ::6].reshape(-1, 3)
    o = (a - np.median(q, 0)) / (q.std(0) + 1e-3) * ref.std(0) * .8 + np.median(ref, 0)
    Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).save(f'{B}/w{y[2:]}.jpg', quality=93)
ne = json.load(urllib.request.urlopen('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson'))
V = [[[round(mx(p[0]), 6), round(my(p[1]), 6)] for p in g[0]] for f in ne['features'] if f['properties']['ADMIN'] == 'Saudi Arabia' for g in f['geometry']['coordinates'] if len(g[0]) > 120]
open(f'{B}/maps.js', 'w').write('window.MAPS=' + json.dumps({'b': out, 'v': {'ksa': V}}))
# the living fields on their own (NDVI), so type can sit under them and they can lift, pop in or die one by one
from scipy import ndimage as nd
a = np.load(f'{Wk}/b/s26.npy').astype(np.float32); v = (a[..., 3] - a[..., 0]) / (a[..., 3] + a[..., 0] + 1); m = v > .27
m = nd.binary_opening(m, iterations=2); l, n = nd.label(nd.binary_closing(m, iterations=3)); C = []; keep = np.zeros(m.shape, bool); yy, xx = np.ogrid[:4000, :4000]
for i, sl in enumerate(nd.find_objects(l), 1):
    h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start; k = (l[sl] == i).sum(); r = max(h, w) / 2
    if r < 9 or r > 60 or k < .42 * 3.14 * r * r: continue
    cy, cx = (sl[0].start + sl[0].stop) / 2, (sl[1].start + sl[1].stop) / 2; C.append([round(cx / 4000, 5), round(cy / 4000, 5), round((r + 1.5) / 4000, 5)])
    s2_ = (slice(max(0, sl[0].start - 3), sl[0].stop + 3), slice(max(0, sl[1].start - 3), sl[1].stop + 3)); keep[s2_] |= nd.binary_fill_holes(nd.binary_dilation(l[s2_] == i, iterations=1))
im = r26.convert('RGBA'); im.putalpha(Image.fromarray((nd.gaussian_filter(keep.astype(np.float32), .8) * 255).astype(np.uint8))); im.save(f'{B}/veg.png', compress_level=3)
print('fields', len(C)); open(f'{B}/fields.js', 'w').write('window.FIELDS=' + json.dumps(C) + ';')
