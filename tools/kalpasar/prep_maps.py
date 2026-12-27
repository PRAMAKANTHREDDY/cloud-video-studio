"""Real map textures for scene.html (Kalpasar Short). prep_maps.py work_dir -> build/<name>.jpg, build/lake.png, build/maps.js
Sentinel-2 cloudless (EOX) lit by the Terrarium DEM. Sea is tinted to one clean blue (the Gulf of Khambhat is brown with silt); land colours are the real ones."""
import concurrent.futures as cf, json, math, os, sys, urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
Wk = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); B = f'{H}/build'; C = f'{Wk}/tiles'; ROOT = f'{H}/../..'; os.makedirs(C, exist_ok=True)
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
def ne(f):
    p = f'{C}/{f}.json'
    if not os.path.exists(p): urllib.request.urlretrieve(f'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/{f}.geojson', p)
    return json.load(open(p))
polys = lambda g: [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates'] if g['type'] == 'MultiPolygon' else []
def mask(geo, b, size):
    im = Image.new('L', size, 0); d = ImageDraw.Draw(im); sx = size[0] / (b[2] - b[0]); sy = size[1] / (b[3] - b[1])
    for f in geo['features']:
        for poly in polys(f['geometry']):
            for i, r in enumerate(poly):
                pts = [((mx(p[0]) - b[0]) * sx, (my(max(-84, min(84, p[1]))) - b[1]) * sy) for p in r]
                if max(p[0] for p in pts) > -50 and min(p[0] for p in pts) < size[0] + 50: d.polygon(pts, fill=0 if i else 255)
    return np.asarray(im) > 0
land = ne('ne_10m_land'); ind = json.load(open(f'{ROOT}/assets/maps/india_official.json')); st = json.load(open(f'{ROOT}/assets/maps/india_states.json'))
def real(name, z, box, ex, gain=1.25, gam=.86, sat=1.35, fine=False, paper=0.):
    s, b = mosaic(SAT, 'sat', z, *box); d, _ = mosaic(DEM, 'dem', z, *box); a = np.asarray(d, np.float32)
    h = np.maximum(a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768, 0); del a
    res = 156543 * math.cos(math.radians((box[1] + box[3]) / 2)) / 2 ** z
    h = nd.gaussian_filter(h, 1.2) if fine else h
    dy, dx = np.gradient(h * ex, res); sl = np.arctan(np.hypot(dx, dy)); asp = np.arctan2(-dx, dy); al, az = math.radians(42), math.radians(315)
    hs = np.sin(al) * np.cos(sl) + np.cos(al) * np.sin(sl) * np.cos(az - asp) - math.sin(al)
    o = np.asarray(s, np.float32) / 255; g = o.mean(-1, keepdims=True); o = np.clip(g + (o - g) * sat, 0, 1) ** gam * gain * (1 + np.clip(hs, -.6, .5) * .7)[..., None]
    if paper:                                                 # cream relief: one even colour across satellite scene edges
        hy = np.stack([np.interp(h, [0, 200, 600, 1500, 3500, 5500], c) for c in ([.97, .95, .90, .82, .80, .97], [.92, .87, .78, .68, .68, .96], [.76, .69, .58, .50, .56, .95])], -1) * (1 + np.clip(hs, -.6, .5) * .9)[..., None]
        o = np.clip(o, 0, 1) * (1 - paper) + np.clip(hy, 0, 1) * paper
    lm = mask(land, b, s.size)
    w = nd.gaussian_filter((~lm).astype(np.float32), 1.6 if fine else .8)[..., None]
    lum = nd.gaussian_filter(np.asarray(s, np.float32).mean(-1), 1) / 255; dist = nd.distance_transform_edt(~lm[::4, ::4]); dist = np.asarray(Image.fromarray(dist.astype(np.float32)).resize(s.size, Image.BILINEAR)) * 4 * res / 1000
    p = np.clip(dist / 38, 0, 1)[..., None]; sea = (np.array([.36, .76, .84]) * (1 - p) + np.array([.07, .44, .68]) * p) * (1 + .35 * (lum - (np.median(lum[~lm]) if (~lm).any() else .3)))[..., None]
    o = np.clip(o, 0, 1) * (1 - w) + sea * w
    Image.fromarray((np.clip(o, 0, 1) * 255).astype(np.uint8)).save(f'{B}/{name}.jpg', quality=92); print(name, s.size, flush=True); return b
out = {'ind': real('ind', 6, (60, 3, 100, 40), 9, paper=1), 'guj': real('guj', 8, (67.5, 18.6, 76.5, 25.2), 6, paper=1), 'gulf': real('gulf', 10, (71.2, 20.9, 73.4, 23.0), 5, 1.36, .78, 1.75, True, .28),
       'gz': real('gz', 12, (71.95, 21.45, 72.85, 22.2), 5, 1.36, .78, 1.75, True, .28), 'hyd': real('hyd', 10, (77.4, 16.9, 79.2, 18.1), 5, 1.36, .78, 1.75, True, .28)}
rnd = lambda r: [[round(mx(p[0]), 7), round(my(p[1]), 7)] for p in r]
def simp(r, tol):
    k = [r[0]]
    for p in r[1:-1]:
        if abs(p[0] - k[-1][0]) + abs(p[1] - k[-1][1]) > tol: k.append(p)
    return k + [r[-1]]
named = lambda n: [f for f in st['features'] if n in json.dumps(f['properties']).lower()]
V = {'india': [rnd(simp(p[0], .02)) for f in ind['features'] for p in polys(f['geometry']) if len(p[0]) > 25], 'guj': [rnd(simp(p[0], .006)) for f in named('gujarat') for p in polys(f['geometry']) if len(p[0]) > 40]}
# the lake: sea north of the wall
b = out['gulf']; im = Image.open(f'{B}/gulf.jpg'); w = ~mask(land, b, im.size); DAM = [(72.05, 21.69), (72.25, 21.79), (72.52, 21.83), (72.65, 21.85)]
px = lambda q: ((mx(q[0]) - b[0]) / (b[2] - b[0]) * im.width, (my(q[1]) - b[1]) / (b[3] - b[1]) * im.height)
n = Image.new('L', im.size); ImageDraw.Draw(n).polygon([px(q) for q in DAM] + [px((73.3, 21.85)), px((73.3, 22.9)), px((71.3, 22.9)), px((71.3, 21.69))], fill=255)
l, k = nd.label(w & (np.asarray(n) > 0)); m = l == 1 + np.argmax(nd.sum_labels(np.ones_like(l), l, range(1, k + 1)))
km = (156.543 * math.cos(math.radians(22)) / 2 ** 10) ** 2; print('lake km2', m.sum() * km)
a = np.zeros((*m.shape, 4), np.uint8); a[..., :3] = (22, 138, 255); a[..., 3] = (nd.gaussian_filter(m.astype(np.float32), 1.5) * 255).astype(np.uint8); Image.fromarray(a).save(f'{B}/lake.png', compress_level=3)
rv = ne('ne_10m_rivers_lake_centerlines'); R = {}
for f in rv['features']:
    n = (f['properties'].get('name') or '') + '|' + (f['properties'].get('name_en') or '')
    for k in ('Sabarmati', 'Mahi', 'Narmada', 'Tapi', 'Tapti'):
        if k in n and f['geometry']:
            for l in ([f['geometry']['coordinates']] if f['geometry']['type'] == 'LineString' else f['geometry']['coordinates']):
                if any(71 < p[0] < 74.5 and 20.8 < p[1] < 24.5 for p in l): R.setdefault(k, []).append(rnd(l))
V['riv'] = R; print({k: [(len(l)) for l in v] for k, v in R.items()}); out['lake'] = out['gulf']
json.dump({'b': out, 'v': V}, open(f'{B}/maps.json', 'w')); open(f'{B}/maps.js', 'w').write('window.MAPS=' + json.dumps({'b': out, 'v': V}))
