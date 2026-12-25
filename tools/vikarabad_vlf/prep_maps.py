"""Map textures for scene.html: paper relief (Terrarium DEM) and Sentinel-2 satellite mosaics, all Web Mercator.
Writes build/<name>.jpg plus build/maps.js (bounds in mercator world units 0..1, simplified vectors). Free data, no key."""
import concurrent.futures as cf, io, json, math, os, urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(H, 'build'); C = os.path.join(B, 'tiles'); os.makedirs(C, exist_ok=True)
ROOT = os.path.join(H, '../..')
UA = {'User-Agent': 'Mozilla/5.0 (compatible; map-render/1.0)'}
mx = lambda lon: (lon + 180) / 360
my = lambda lat: (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2
DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
SAT = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'
def tile(a):
    u, k, z, x, y = a; p = f'{C}/{k}_{z}_{x}_{y}'
    if not os.path.exists(p):
        for i in range(4):
            try:
                d = urllib.request.urlopen(urllib.request.Request(u.format(z=z, x=x, y=y), headers=UA), timeout=40).read(); open(p, 'wb').write(d); break
            except Exception as e:
                if i == 3: raise
    return p
def mosaic(u, k, z, w, s, e, n):
    N = 2 ** z; xs = range(int(mx(w) * N), int(mx(e) * N) + 1); ys = range(int(my(n) * N), int(my(s) * N) + 1)
    jobs = [(u, k, z, x, y) for y in ys for x in xs]
    with cf.ThreadPoolExecutor(12) as ex: ps = list(ex.map(tile, jobs))
    M = Image.new('RGB', (256 * len(xs), 256 * len(ys)))
    for (_, _, _, x, y), p in zip(jobs, ps): M.paste(Image.open(p).convert('RGB'), (256 * (x - xs[0]), 256 * (y - ys[0])))
    return M, [xs[0] / N, ys[0] / N, (xs[-1] + 1) / N, (ys[-1] + 1) / N]
def ne(f):
    p = f'{C}/{f}.json'
    if not os.path.exists(p): urllib.request.urlretrieve(f'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/{f}.geojson', p)
    return json.load(open(p))
def polys(g): return [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates'] if g['type'] == 'MultiPolygon' else []
def mask(geo, b, size):
    im = Image.new('L', size, 0); d = ImageDraw.Draw(im); sx = size[0] / (b[2] - b[0]); sy = size[1] / (b[3] - b[1])
    for f in geo['features']:
        for poly in polys(f['geometry']):
            for i, r in enumerate(poly):
                pts = [((mx(p[0]) - b[0]) * sx, (my(max(-84, min(84, p[1]))) - b[1]) * sy) for p in r]
                if max(p[0] for p in pts) > -50 and min(p[0] for p in pts) < size[0] + 50: d.polygon(pts, fill=0 if i else 255)
    return im
def paper(name, z, box, exag, land):
    M, b = mosaic(DEM, 'dem', z, *box); a = np.asarray(M, np.float32)
    h = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768; del a
    res = 156543 * math.cos(math.radians((box[1] + box[3]) / 2)) / 2 ** z
    lm = np.asarray(mask(land, b, M.size).filter(ImageFilter.GaussianBlur(.7)), np.float32) / 255
    def shade(q, ex):
        dy, dx = np.gradient(q * ex, res); s = np.arctan(np.hypot(dx, dy)); asp = np.arctan2(-dx, dy)
        al, az = math.radians(42), math.radians(315)
        return np.sin(al) * np.cos(s) + np.cos(al) * np.sin(s) * np.cos(az - asp) - math.sin(al)
    hl = shade(np.maximum(h, 0), exag); hs = shade(np.minimum(h, 0), exag * .55)
    ramp = lambda v, xs, cs: np.stack([np.interp(v, xs, [c[i] for c in cs]) for i in range(3)], -1)
    L = ramp(h, [0, 250, 700, 1500, 4000], [(236, 226, 198), (240, 230, 206), (232, 213, 178), (214, 186, 146), (246, 243, 236)])
    S = ramp(h, [-5000, -3000, -1200, -150, 0], [(12, 66, 84), (17, 84, 101), (28, 112, 124), (58, 150, 154), (104, 184, 180)])
    L *= (1 + np.clip(hl, -.75, .5) * .95)[..., None]; S *= (1 + np.clip(hs, -.5, .5) * .7)[..., None]
    o = L * lm[..., None] + S * (1 - lm[..., None])
    Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).save(f'{B}/{name}.jpg', quality=92); return b
def sat(name, z, box):
    M, b = mosaic(SAT, 'sat', z, *box); a = np.asarray(M, np.float32) / 255
    a = np.clip(a * 1.18, 0, 1) ** .86; g = a.mean(-1, keepdims=True); h, w = g.shape[:2]; m = np.median(g[h//4:h*3//4:6, w//4:w*3//4:6])  # lift, then more contrast and colour around the scene's own middle
    a = np.clip(.47 + (g - m) * 1.75 + (a - g) * 1.7 + np.array([-.012, .012, -.012]), 0, 1); a = a ** 1.02
    Image.fromarray((a * 255).astype(np.uint8)).save(f'{B}/{name}.jpg', quality=92); return b
land = ne('ne_10m_land'); out = {}
out['p5'] = paper('p5', 5, (20, -38, 125, 66), 9, land)
out['p7'] = paper('p7', 7, (66, 3, 97, 37), 7, land)
out['p9'] = paper('p9', 9, (75.4, 13.2, 82.6, 20.6), 5, land)
out['s10'] = sat('s10', 10, (76.0, 15.2, 80.4, 21.4))
out['s12'] = sat('s12', 12, (77.5, 16.7, 79.0, 18.1))
out['s14'] = sat('s14', 14, (77.80, 17.08, 78.09, 17.46))
rnd = lambda r: [[round(mx(p[0]), 7), round(my(p[1]), 7)] for p in r]
def simp(r, tol):
    k = [r[0]]
    for p in r[1:-1]:
        if abs(p[0] - k[-1][0]) + abs(p[1] - k[-1][1]) > tol: k.append(p)
    return k + [r[-1]]
ind = json.load(open(f'{ROOT}/assets/maps/india_official.json')); st = json.load(open(f'{ROOT}/assets/maps/india_states.json'))
V = {'india': [rnd(simp(p[0], .015)) for f in ind['features'] for p in polys(f['geometry']) if len(p[0]) > 25]}
def named(n): return [f for f in st['features'] if n in json.dumps(f['properties']).lower()]
for k in ('telangana', 'andhra', 'tamil'): V[k] = [rnd(p[0]) for f in named(k) for p in polys(f['geometry']) if len(p[0]) > 25]
print({k: [len(r) for r in v][:6] for k, v in V.items()}, st['features'][0]['properties'])
# nearest coast to the plot
P = (77.94, 17.27); best = (1e9,)
for f in land['features']:
    for poly in polys(f['geometry']):
        for lo, la in poly[0]:
            if 72 < lo < 84 and 12 < la < 21:
                a = math.sin(math.radians(P[1])) * math.sin(math.radians(la)) + math.cos(math.radians(P[1])) * math.cos(math.radians(la)) * math.cos(math.radians(lo - P[0]))
                best = min(best, (6371 * math.acos(min(1, a)), lo, la))
print('nearest coast', best)
json.dump({'b': out, 'v': V, 'coast': best}, open(f'{B}/maps.json', 'w')); open(f'{B}/maps.js', 'w').write('window.MAPS=' + json.dumps({'b': out, 'v': V, 'coast': best}))
