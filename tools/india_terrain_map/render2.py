"""India terrain map v2. Steady sub-pixel labels + pin, two camera options.
  python3 render2.py A|B --stills 0,3,6 out.jpg     python3 render2.py A|B --video out.mp4
A: spinning globe dives into India, then the zoom to the Hyderabad pin.
B: zoom to Hyderabad, then the camera tilts and orbits around the pin.
"""
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
WORK = os.environ.get('INDIA_MAP_WORK', os.path.join(ROOT, 'out', 'india_terrain_map'))
os.makedirs(WORK, exist_ok=True)

import math, json, sys, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REPO = ROOT
B = os.path.join(WORK,'base')
W, H, FPS, DUR = 540, 960, 30, 12.0
SS = 2

def wx(lon): return (np.asarray(lon) + 180) / 360 * 256
def wy(lat):
    r = np.radians(lat); return (1 - np.log(np.tan(r) + 1 / np.cos(r)) / np.pi) / 2 * 256
def W2(lon, lat): return np.array([float(wx(lon)), float(wy(lat))])
def smooth(a, b, x): return float(np.clip((x - a) / (b - a), 0, 1))
def sstep(u): u = min(max(u, 0), 1); return u * u * (3 - 2 * u)
def eio(u): u = min(max(u, 0), 1); return (1 - math.cos(math.pi * u)) / 2

# ---------------- base imagery ----------------
LEVELS = {3: (0, 0), 5: (20, 10), 7: (87, 50), 8: (179, 109), 9: (364, 227)}
IMG = {z: Image.open(f'{B}/z{z}.jpg') for z in LEVELS}
ARR = {3: np.asarray(IMG[3]), 5: np.asarray(IMG[5])}

def _box(L, C, z, box):
    x0, y0 = LEVELS[L]; s = 2 ** (L - z); k = 2 ** L
    cx, cy = C[0] * k - x0 * 256, C[1] * k - y0 * 256
    return (cx + box[0] * s, cy + box[1] * s, cx + box[2] * s, cy + box[3] * s)
def covers(L, C, z, box):
    l, t, r, b = _box(L, C, z, box); return l >= 0 and t >= 0 and r <= IMG[L].width and b <= IMG[L].height
def sample(L, C, z, box, size):
    bx = _box(L, C, z, box); s = 2 ** (L - z)
    return IMG[L].resize(size, Image.BICUBIC if s < 1 else Image.BILINEAR, box=bx)
def ground_base(C, z, box, size):
    cands = [L for L in (5, 7, 8, 9) if covers(L, C, z, box)]
    hi = [L for L in cands if L >= z - 0.35]; lo = [L for L in cands if L < z - 0.35]
    if not hi: return sample(max(cands), C, z, box, size)
    Lh = min(hi)
    if not lo: return sample(Lh, C, z, box, size)
    Ll = max(lo); w = smooth(Ll + 0.1, Ll + 0.45, z)
    if w <= 0: return sample(Ll, C, z, box, size)
    if w >= 1: return sample(Lh, C, z, box, size)
    return Image.blend(sample(Ll, C, z, box, size), sample(Lh, C, z, box, size), w)

# ---------------- geometry ----------------
def load(path):
    d = json.load(open(path)); out = {}
    for f in d['features']:
        g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        out[f['properties']['name']] = [np.array(r, float) for p in polys for r in p]
    return out
LL_INDIA = load(f'{REPO}/assets/maps/india_official.json')['India']
LL_NEIGH = load(f'{REPO}/assets/maps/neighbours_trimmed.json')
LL_STATES = load(f'{REPO}/assets/maps/india_states.json')
def merc(rings): return [np.stack([wx(r[:, 0]), wy(r[:, 1])], 1) for r in rings]
INDIA = merc(LL_INDIA); NEIGH = {k: merc(v) for k, v in LL_NEIGH.items()}; STATES = {k: merc(v) for k, v in LL_STATES.items()}

def pip(pt, rings):
    x, y = pt; inside = False
    for r in rings:
        xs, ys = r[:, 0], r[:, 1]; xj, yj = np.roll(xs, 1), np.roll(ys, 1)
        c = ((ys > y) != (yj > y)) & (x < (xj - xs) * (y - ys) / (yj - ys + 1e-12) + xs)
        inside ^= bool(c.sum() % 2)
    return inside

# ---------------- labels (all checked) ----------------
FB = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
FS = '/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf'
FI = '/usr/share/fonts/opentype/inter/InterDisplay-SemiBoldItalic.otf'
LABELS = [  # text, lon, lat, size, font, (in_a, in_b, out_a, out_b) in zoom, tracking
    ('INDIA', 79.2, 23.6, 46, FB, (0, 0, 5.9, 6.5), 10),
    ('PAKISTAN', 70.2, 28.6, 14, FS, (0, 0, 5.4, 5.9), 4),
    ('CHINA', 88.5, 33.5, 20, FS, (0, 0, 5.4, 5.9), 5),
    ('NEPAL', 84.0, 28.3, 12, FS, (0, 0, 5.4, 5.9), 3),
    ('BANGLADESH', 90.3, 23.9, 11, FS, (0, 0, 5.4, 5.9), 2),
    ('MYANMAR', 95.8, 21.0, 14, FS, (0, 0, 5.4, 5.9), 3),
    ('SRI LANKA', 80.7, 7.6, 12, FS, (0, 0, 5.4, 5.9), 3),
    ('Arabian Sea', 70.6, 15.2, 15, FI, (0, 0, 5.4, 5.9), 2),
    ('Bay of Bengal', 88.0, 15.0, 15, FI, (0, 0, 5.4, 5.9), 2),
    ('MAHARASHTRA', 76.3, 19.8, 15, FS, (6.4, 6.9, 7.9, 8.3), 3),
    ('KARNATAKA', 75.9, 14.9, 15, FS, (6.4, 6.9, 7.9, 8.3), 3),
    ('ANDHRA PRADESH', 79.4, 15.3, 15, FS, (6.4, 6.9, 7.9, 8.3), 3),
    ('CHHATTISGARH', 82.0, 21.4, 15, FS, (6.4, 6.9, 7.9, 8.3), 3),
    ('TELANGANA', 79.25, 18.55, 24, FB, (6.4, 6.9, 7.9, 8.2), 6),
]
CITIES = [('WARANGAL', 79.5941, 17.9689), ('KARIMNAGAR', 79.1288, 18.4386), ('NIZAMABAD', 78.0941, 18.6725),
          ('MAHBUBNAGAR', 78.0035, 16.7488), ('NALGONDA', 79.2684, 17.0575), ('KHAMMAM', 80.1514, 17.2473)]
STATE_OF = {'MAHARASHTRA': 'Maharashtra', 'KARNATAKA': 'Karnataka', 'ANDHRA PRADESH': 'Andhra Pradesh',
            'CHHATTISGARH': 'Chhattisgarh', 'TELANGANA': 'Telangana'}
for txt, lon, lat, *_ in LABELS:
    assert not (72.5 <= lon <= 80.4 and 32.4 <= lat <= 37.1), txt
    p = W2(lon, lat)
    if txt == 'INDIA': assert pip(p, INDIA)
    if txt in STATE_OF: assert pip(p, STATES[STATE_OF[txt]]), txt
    if txt in ('PAKISTAN', 'CHINA'): assert pip(p, NEIGH[txt.title()]) and not pip(p, INDIA), txt
    if txt in ('NEPAL', 'BANGLADESH', 'MYANMAR', 'SRI LANKA', 'Arabian Sea', 'Bay of Bengal'): assert not pip(p, INDIA), txt
for n, lon, lat in CITIES: assert pip(W2(lon, lat), STATES['Telangana']), n
HYD_LL = (78.4867, 17.3850); HYD = W2(*HYD_LL); assert pip(HYD, STATES['Telangana'])

_fc = {}
def font(p, s):
    if (p, s) not in _fc: _fc[(p, s)] = ImageFont.truetype(p, s)
    return _fc[(p, s)]
_sc = {}
def label_sprite(txt, fp, size, tr, dot=False):
    k = (txt, fp, size, tr, dot)
    if k in _sc: return _sc[k]
    f = font(fp, size); ws = [f.getlength(c) for c in txt]; tw = sum(ws) + tr * (len(txt) - 1)
    asc, desc = f.getmetrics(); pad = 14
    sw, sh = int(tw + 2 * pad + 2), int(asc + desc + 2 * pad)
    txtm = Image.new('L', (sw, sh), 0); d = ImageDraw.Draw(txtm); x = pad
    for c, w_ in zip(txt, ws): d.text((x, pad), c, font=f, fill=255); x += w_ + tr
    shadow = txtm.filter(ImageFilter.GaussianBlur(4)).point(lambda v: min(255, int(v * 1.6)))
    rgb = Image.new('RGB', (sw, sh), (10, 20, 30)); rgb.paste((255, 255, 255), (0, 0), txtm)
    a = Image.fromarray(np.maximum(np.asarray(txtm), (np.asarray(shadow) * 0.75).astype(np.uint8)))
    spr = Image.merge('RGBA', (*rgb.split(), a)); _sc[k] = spr; return spr

def paste_sub(fr, spr, x, y, alpha=1.0, anchor=(0.5, 0.5), edge_fade=False):
    """Place a sprite at a float position: the sub-pixel part is resampled, so it never snaps or shakes."""
    if edge_fade:  # labels fade out before they touch the frame edge instead of being cut
        l = x - spr.width * anchor[0]; r = l + spr.width
        alpha *= smooth(-8, 14, l) * smooth(-8, 14, fr.width - r)
    if alpha <= 0.004: return
    tx, ty = x - spr.width * anchor[0], y - spr.height * anchor[1]
    ix, iy = math.floor(tx), math.floor(ty); fx, fy = tx - ix, ty - iy
    s = Image.new('RGBA', (spr.width + 2, spr.height + 2), (0, 0, 0, 0)); s.paste(spr, (1, 1))
    s = s.transform(s.size, Image.AFFINE, (1, 0, -fx, 0, 1, -fy), Image.BICUBIC)
    a = s.getchannel('A')
    if alpha < 1: a = a.point(lambda v: int(v * alpha))
    fr.paste(s.convert('RGB'), (ix - 1, iy - 1), a)

def pin_sprite(t, scale, pa):
    K = 4; S = 140 * K; c = S / 2
    glow = Image.new('L', (S // K, S // K), 0)
    ImageDraw.Draw(glow).ellipse([c / K - 16, c / K - 16, c / K + 16, c / K + 16], fill=int(190 * pa))
    glow = glow.filter(ImageFilter.GaussianBlur(9)).resize((S, S), Image.BILINEAR)
    im = Image.new('RGBA', (S, S), (255, 70, 60, 0)); im.putalpha(glow)
    d = ImageDraw.Draw(im)
    for k in range(2):
        ph = (t * 0.8 + k * 0.5) % 1.0; rr = (10 + 46 * ph) * K; al = int(220 * (1 - ph) ** 1.5 * pa)
        d.ellipse([c - rr, c - rr, c + rr, c + rr], outline=(255, 120, 100, al), width=3 * K)
    r0 = 9 * scale * K
    d.ellipse([c - r0 - 3 * K, c - r0 - 3 * K, c + r0 + 3 * K, c + r0 + 3 * K], fill=(255, 255, 255, int(255 * pa)))
    d.ellipse([c - r0, c - r0, c + r0, c + r0], fill=(255, 59, 48, int(255 * pa)))
    return im.resize((S // K, S // K), Image.LANCZOS)

_tag = None
def tag_sprite():
    global _tag
    if _tag: return _tag
    f = font(FB, 26); txt = 'HYDERABAD'; tr = 4
    tw = sum(f.getlength(c) for c in txt) + tr * (len(txt) - 1)
    K = 3; w, h = int(tw + 36 + 24), 50 + 12 + 24
    im = Image.new('RGBA', (w * K, h * K), (0, 0, 0, 0)); sh = Image.new('L', (w * K, h * K), 0)
    bx0, by0, bx1, by1 = 12 * K, 8 * K, (w - 12) * K, (8 + 50) * K
    ImageDraw.Draw(sh).rounded_rectangle([bx0, by0 + 5 * K, bx1, by1 + 5 * K], 25 * K, fill=110)
    sh = sh.filter(ImageFilter.GaussianBlur(6 * K)); im.putalpha(sh)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([bx0, by0, bx1, by1], 25 * K, fill=(255, 255, 255, 248))
    cx = w * K / 2; d.polygon([(cx - 10 * K, by1 - K), (cx + 10 * K, by1 - K), (cx, by1 + 12 * K)], fill=(255, 255, 255, 248))
    fK = font(FB, 26 * K); x = cx - tw * K / 2
    for ch in txt: d.text((x, (by0 + by1) / 2 - 16 * K), ch, font=fK, fill=(20, 24, 33, 255)); x += fK.getlength(ch) + tr * K
    _tag = im.resize((w, h), Image.LANCZOS); return _tag  # anchor: tip at (w/2, 8+50+12)

# ---------------- clouds ----------------
def noise(h, w, octaves=7, seed=0):
    r = np.random.default_rng(seed); acc = np.zeros((h, w), np.float32); amp = 1; tot = 0
    for o in range(octaves):
        g = Image.fromarray((r.random((3 * 2 ** o, 4 * 2 ** o)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        acc += amp * np.asarray(g, np.float32) / 255; tot += amp; amp *= 0.55
    return acc / tot
def make_cloud(seed, w=640, h=426):
    n = noise(h, w, seed=seed); yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    blobs = np.zeros((h, w), np.float32); r = np.random.default_rng(seed + 100)
    for _ in range(9):
        cx, cy = r.uniform(.25, .75) * w, r.uniform(.4, .65) * h; rx, ry = r.uniform(.12, .26) * w, r.uniform(.14, .28) * h
        blobs = np.maximum(blobs, np.clip(1 - ((xx - cx) / rx) ** 2 - ((yy - cy) / ry) ** 2, 0, 1))
    a = np.clip((blobs ** .7 * 0.9 + (n - .5) * 1.6 - .18) * 1.6, 0, .95) ** 1.6
    a *= np.clip(1 - (((xx / w - .5) / .5) ** 2 + ((yy / h - .52) / .48) ** 2), 0, 1) ** .8
    shade = np.clip(1.02 - 0.28 * (yy / h) + 0.18 * (n - .5), .7, 1)
    rgb = np.stack([shade * 250, shade * 252, shade * 255], -1).clip(0, 255).astype(np.uint8)
    return Image.fromarray(np.dstack([rgb, (a * 255).astype(np.uint8)]), 'RGBA')
SPR = [make_cloud(s) for s in range(6)]
rng = np.random.default_rng(7); CLOUDS = []
for i in range(9):
    s = rng.uniform(0, 1); side = 1 if i % 2 else -1
    lon = 82.3 + (78.49 - 82.3) * s + side * rng.uniform(3, 9) * (1 - s * .85); lat = 21.6 + (17.39 - 21.6) * s + rng.uniform(-12, 12) * (1 - s * .85)
    CLOUDS.append(dict(P=W2(lon, lat), A=rng.uniform(0.003, 0.014), size=rng.uniform(5.0, 9.0), spr=i % 6, wind=rng.uniform(.5, 1.2)))
for lon, lat in [(77.55, 17.95), (79.45, 16.85), (77.7, 16.75), (79.3, 18.0), (78.95, 16.55)]:
    CLOUDS.append(dict(P=W2(lon, lat), A=rng.uniform(0.0004, 0.0011), size=rng.uniform(0.35, 0.55), spr=int(rng.integers(6)), wind=1.0))

def draw_clouds(fr, C, z, t, box, low_only_alpha=1.0, high=True):
    """Clouds over a ground image covering `box` (px relative to the camera centre at zoom z)."""
    D = 2 ** -z; size = fr.size; ox, oy = -box[0], -box[1]
    shadow = Image.new('L', size, 0); layer = Image.new('RGBA', size, (0, 0, 0, 0))
    for c in sorted(CLOUDS, key=lambda c: -c['A']):
        lowc = c['A'] < .002
        if (not lowc and not high) or c['A'] >= D * 0.995: continue
        f = D / (D - c['A']); sz = c['size'] * 2 ** z * f
        alpha = 0.92 * (1 - smooth(1.6, 3.2, f)) * (smooth(7.6, 8.3, z) * low_only_alpha if lowc else 1)
        if alpha <= 0.01 or sz < 8 or sz > 4000: continue
        drift = np.array([(4 if lowc else 8) * c['wind'] * t, 0])
        pos = (c['P'] - C) * 2 ** z * f + np.array([ox, oy]) + drift
        sw, sh_ = int(sz), int(sz * 2 / 3)
        if pos[0] + sw / 2 < -50 or pos[0] - sw / 2 > size[0] + 50 or pos[1] + sh_ / 2 < -50 or pos[1] - sh_ / 2 > size[1] + 50: continue
        spr = SPR[c['spr']].resize((max(sw, 2), max(sh_, 2)), Image.BILINEAR)
        a = spr.getchannel('A').point(lambda v: int(v * alpha))
        gpos = (c['P'] - C) * 2 ** z + np.array([ox, oy]) + np.array([.10, .14]) * sz / f + drift / f
        gw, gh = int(sw / f), int(sh_ / f)
        if gw > 4:
            ga = a.resize((gw, gh), Image.BILINEAR).point(lambda v: int(v * .45))
            shadow.paste(ga, (int(gpos[0] - gw / 2), int(gpos[1] - gh / 2)), ga)
        layer.alpha_composite(Image.merge('RGBA', (*spr.split()[:3], a)), (int(pos[0] - sw / 2), int(pos[1] - sh_ / 2)))
    shadow = shadow.resize((size[0] // 4, size[1] // 4)).filter(ImageFilter.GaussianBlur(3)).resize(size, Image.BILINEAR)
    fr = Image.composite(Image.new('RGB', size, (20, 35, 60)), fr, shadow)
    out = fr.convert('RGBA'); out.alpha_composite(layer); return out.convert('RGB')

# ---------------- ground layer (map + lines + clouds), for any box ----------------
def ground(C, z, t, box):
    size = (int(round(box[2] - box[0])), int(round(box[3] - box[1])))
    fr = ground_base(C, z, box, size)
    def scr(r, k): return ((r - C) * 2 ** z - np.array([box[0], box[1]])) * k
    dimw = 1 - smooth(6.0, 6.8, z)
    if dimw > 0:
        m = Image.new('L', (size[0] // 2, size[1] // 2), 0); md = ImageDraw.Draw(m)
        for r in INDIA: md.polygon([tuple(p) for p in scr(r, .5)], fill=255)
        m = m.filter(ImageFilter.GaussianBlur(2)).resize(size, Image.BILINEAR)
        fr = Image.composite(fr, Image.eval(fr, lambda v: int(v * (1 - .28 * dimw))), m)
    big = (size[0] * SS, size[1] * SS)
    def lines(rings, fill, width):
        im = Image.new('L', big, 0); d = ImageDraw.Draw(im)
        for r in rings:
            p = scr(r, SS)
            if p[:, 0].max() < -50 or p[:, 0].min() > big[0] + 50 or p[:, 1].max() < -50 or p[:, 1].min() > big[1] + 50: continue
            d.line([tuple(q) for q in p] + [tuple(p[0])], fill=fill, width=width, joint='curve')
        return im.resize(size, Image.LANCZOS)
    L = lines(INDIA, 255, 3 * SS)
    Ln = lines(NEIGH['Pakistan'] + NEIGH['China'], 150, 2 * SS) if z < 7.5 else None
    st = smooth(6.0, 6.6, z)
    Ls = lines([r for n, rr in STATES.items() if n != 'Telangana' for r in rr], int(150 * st), 2 * SS) if st > 0 else None
    tg = smooth(6.5, 7.1, z)
    Lt = lines(STATES['Telangana'], int(255 * tg), 4 * SS) if tg > 0 else None
    q = (max(size[0] // 4, 1), max(size[1] // 4, 1))
    glow = L.resize(q, Image.BILINEAR).filter(ImageFilter.GaussianBlur(2.5)).resize(size, Image.BILINEAR)
    fr = Image.composite(Image.new('RGB', size, (255, 214, 120)), fr, glow.point(lambda v: min(255, v * 2)))
    if Lt is not None:
        gt = Lt.resize(q, Image.BILINEAR).filter(ImageFilter.GaussianBlur(3)).resize(size, Image.BILINEAR)
        fr = Image.composite(Image.new('RGB', size, (255, 190, 60)), fr, gt.point(lambda v: min(255, int(v * 2.2))))
    for lay, col in ((Ls, (255, 255, 255)), (Ln, (255, 255, 255)), (L, (255, 250, 235)), (Lt, (255, 236, 170))):
        if lay is not None: fr = Image.composite(Image.new('RGB', size, col), fr, lay)
    return draw_clouds(fr, C, z, t, box)

def map_labels(fr, C, z, xform):
    for txt, lon, lat, size, fp, bd, tr in LABELS:
        a = (smooth(bd[0], bd[1], z) if bd[1] > 0 else 1) * (1 - smooth(bd[2], bd[3], z))
        if a <= 0.01: continue
        p = xform((W2(lon, lat) - C) * 2 ** z)
        if -200 < p[0] < W + 200 and -100 < p[1] < H + 100:
            paste_sub(fr, label_sprite(txt, fp, size, tr), p[0], p[1], a, edge_fade=True)

def pin_and_tag(fr, p, t, t_pin):
    if t < t_pin: return
    u = (t - t_pin) / 0.45
    pa = sstep(u * 2.2)
    sc = 1 + 2.70158 * (min(u, 1) - 1) ** 3 + 1.70158 * (min(u, 1) - 1) ** 2 if u < 1 else 1.0  # ease-out-back pop
    spr = pin_sprite(t, max(sc, 0.01), pa); paste_sub(fr, spr, p[0], p[1], 1.0)
    ua = (t - t_pin - 0.35) / 0.35
    if ua > 0:
        tg = tag_sprite(); a = sstep(ua); dy = 10 * (1 - eio(ua))
        paste_sub(fr, tg, p[0], p[1] - 14 + dy, a, anchor=(0.5, 70 / tg.height))

# ---------------- globe (option A) ----------------
LON_I = np.concatenate([r[:, 0] for r in LL_INDIA]); LAT_I = np.concatenate([r[:, 1] for r in LL_INDIA])
def bilinear(arr, X, Y):
    h, w = arr.shape[:2]; X = np.clip(X, 0, w - 1.001); Y = np.clip(Y, 0, h - 1.001)
    x0 = X.astype(np.int32); y0 = Y.astype(np.int32); fx = (X - x0)[..., None]; fy = (Y - y0)[..., None]
    a = arr[y0, x0].astype(np.float32); b = arr[y0, x0 + 1]; c = arr[y0 + 1, x0]; d = arr[y0 + 1, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
BG = None
def background():
    global BG
    if BG is None:
        g = (YY / H)[..., None]
        top, bot = np.array([46, 120, 205]), np.array([150, 205, 245])
        BG = (top * (1 - g) + bot * g).astype(np.float32)
    return BG
def ortho_fwd(lon, lat, lon0, lat0, R, cx, cy):
    l, p = np.radians(lon), np.radians(lat); l0, p0 = math.radians(lon0), math.radians(lat0)
    cosc = math.sin(p0) * np.sin(p) + math.cos(p0) * np.cos(p) * np.cos(l - l0)
    x = R * np.cos(p) * np.sin(l - l0); y = R * (math.cos(p0) * np.sin(p) - math.sin(p0) * np.cos(p) * np.cos(l - l0))
    return cx + x, cy - y, cosc
def globe(t, lon0, lat0, R, cx, cy):
    x = (XX - cx) / R; y = -(YY - cy) / R; rho = np.sqrt(x * x + y * y)
    inside = rho < 1.0; rr = np.minimum(rho, 0.999999); c = np.arcsin(rr)
    p0, l0 = math.radians(lat0), math.radians(lon0); sc, cc = np.sin(c), np.cos(c)
    with np.errstate(invalid='ignore', divide='ignore'):
        lat = np.degrees(np.arcsin(np.clip(cc * math.sin(p0) + np.where(rr > 0, y * sc * math.cos(p0) / np.maximum(rr, 1e-9), 0), -1, 1)))
    lon = np.degrees(l0 + np.arctan2(x * sc, rr * cc * math.cos(p0) - y * sc * math.sin(p0)))
    lon = (lon + 180) % 360 - 180; lat = np.clip(lat, -84.9, 84.9)
    mx, my = wx(lon), wy(lat)
    col = bilinear(ARR[3], mx * 8, my * 8)
    w5 = smooth(500, 800, R)
    if w5 > 0:
        X5, Y5 = mx * 32 - 20 * 256, my * 32 - 10 * 256
        ok = ((X5 > 2) & (Y5 > 2) & (X5 < ARR[5].shape[1] - 3) & (Y5 < ARR[5].shape[0] - 3))[..., None]
        col = np.where(ok, col * (1 - w5) + bilinear(ARR[5], X5, Y5) * w5, col)
    light = (0.80 + 0.20 * cc)[..., None]  # gentle limb shading, never dark
    col = col * light
    edge = np.clip((1.0 - rho) * R + 0.5, 0, 1)[..., None]
    bg = background().copy()
    halo = np.clip(1 - (rho - 1) * R / 38, 0, 1) * (rho >= 1)
    bg = bg * (1 - 0.65 * halo[..., None]) + np.array([200, 235, 255]) * 0.65 * halo[..., None]
    rim = np.clip((rho - 0.93) / 0.07, 0, 1) * inside
    col = col * (1 - 0.35 * rim[..., None]) + np.array([190, 230, 255]) * 0.35 * rim[..., None]
    out = Image.fromarray(np.clip(col * edge + bg * (1 - edge), 0, 255).astype(np.uint8))
    # India border on the globe, glowing
    L = Image.new('L', (W * SS, H * SS), 0); d = ImageDraw.Draw(L)
    for r in LL_INDIA:
        X, Y, cs = ortho_fwd(r[:, 0], r[:, 1], lon0, lat0, R, cx, cy)
        if cs.min() <= 0.05: continue
        pts = [(a * SS, b * SS) for a, b in zip(X, Y)]; d.line(pts + [pts[0]], fill=255, width=3 * SS, joint='curve')
    L = L.resize((W, H), Image.LANCZOS)
    glow = L.resize((W // 4, H // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(2.5)).resize((W, H), Image.BILINEAR)
    out = Image.composite(Image.new('RGB', (W, H), (255, 214, 120)), out, glow.point(lambda v: min(255, v * 2)))
    out = Image.composite(Image.new('RGB', (W, H), (255, 250, 235)), out, L)
    X, Y, cs = ortho_fwd(79.2, 23.6, lon0, lat0, R, cx, cy)
    paste_sub(out, label_sprite('INDIA', FB, 46, 10), float(X), float(Y), smooth(0.25, 0.5, float(cs)))
    return out

# ---------------- cameras ----------------
C0 = W2(82.3, 21.6); ZH = 4.55
def flyto(z, Z1):
    zz = min(z, Z1); s = (1 - 2 ** -(zz - ZH)) / (1 - 2 ** -(Z1 - ZH)); return C0 + (HYD - C0) * s

def frame_A(t):
    # z runs 2.35 -> 8.8 over the whole clip; globe until z 4.55 (+ 0.25 crossfade), then the flat map
    Z1 = 8.8; T1 = 11.3
    u = min(t / T1, 1); z = 2.35 + (Z1 - 2.35) * (0.8 * eio(u) + 0.2 * u) + (0.2 * (Z1 - 2.35) / T1 * (t - T1) if t > T1 else 0)
    R = 1026.0 * 2 ** (z - ZH)
    out = None
    if z < ZH + 0.25:
        g = min(max((z - 2.35) / (ZH - 2.35), 0), 1)
        lon0 = 82.3 - 58 * (1 - g) ** 2.2; lat0 = 21.6 - 14 * (1 - g) ** 2.2
        out = globe(t, lon0, lat0, R, W / 2, H / 2 + 60 * (1 - g) ** 2)
        if z < ZH: return out
    C = flyto(max(z, ZH), Z1)
    fr = ground(C, max(z, ZH), t, (-W / 2, -H / 2, W / 2, H / 2))
    map_labels(fr, C, z, lambda g: g + np.array([W / 2, H / 2]))
    pin_and_tag(fr, (HYD - C) * 2 ** z + np.array([W / 2, H / 2]), t, T_PIN['A'])
    if out is not None: fr = Image.blend(out, fr, sstep((z - ZH) / 0.25))
    return fr

def zB(t):
    Z1 = 8.45; T1 = 7.6
    u = min(t / T1, 1); z = ZH + (Z1 - ZH) * (0.8 * eio(u) + 0.2 * u)
    if t > T1: z = Z1 + 0.2 * (Z1 - ZH) / T1 * (t - T1)  # keep the same gentle push
    return z, Z1
def camB(t):
    z, Z1 = zB(t); k = eio((t - 7.2) / 4.6)
    return z, flyto(z, Z1), math.radians(48) * k, math.radians(-70) * eio((t - 7.0) / 5.0), H / 2 + 0.09 * H * k

def homog(src, dst):
    A = []; bb = []
    for (x, y), (u, v) in zip(src, dst):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; bb += [u, v]
    return np.linalg.solve(np.array(A, float), np.array(bb, float))
def frame_B(t):
    z, C, th, ph, py = camB(t)
    if th < 1e-4 and abs(ph) < 1e-4:
        fr = ground(C, z, t, (-W / 2, -H / 2, W / 2, H / 2))
        xf = lambda g: g + np.array([W / 2, H / 2])
    else:
        f = 1.55 * H; cs, sn = math.cos(ph), math.sin(ph)
        def fwd(g):
            gx = cs * g[0] - sn * g[1]; gy = sn * g[0] + cs * g[1]
            Zd = f - gy * math.sin(th)
            return np.array([W / 2 + f * gx / Zd, py + f * gy * math.cos(th) / Zd])
        sq = [(-400, -400), (400, -400), (400, 400), (-400, 400)]
        h_inv = homog([tuple(fwd(np.array(p))) for p in sq], sq)  # screen -> ground
        def inv(x, y):
            a = h_inv; den = a[6] * x + a[7] * y + 1; return ((a[0] * x + a[1] * y + a[2]) / den, (a[3] * x + a[4] * y + a[5]) / den)
        cor = [inv(x, y) for x, y in ((-20, -20), (W + 20, -20), (W + 20, H + 20), (-20, H + 20))]
        xs, ys = [c[0] for c in cor], [c[1] for c in cor]
        box = (math.floor(min(xs)), math.floor(min(ys)), math.ceil(max(xs)), math.ceil(max(ys)))
        g = ground(C, z, t, box)
        a = h_inv  # PIL wants output(screen) -> input(canvas px): shift ground by -box origin
        co = (a[0] - box[0] * a[6], a[1] - box[0] * a[7], a[2] - box[0], a[3] - box[1] * a[6], a[4] - box[1] * a[7], a[5] - box[1], a[6], a[7])
        fr = g.transform((W, H), Image.PERSPECTIVE, co, Image.BICUBIC)
        # bright atmospheric haze towards the far edge (grows with the tilt)
        k = th / math.radians(48)
        hz = np.clip(1 - YY[:, :1] / (H * 0.42), 0, 1) ** 1.6 * 0.55 * k
        hz = Image.fromarray((np.repeat(hz, W, 1) * 255).astype(np.uint8))
        fr = Image.composite(Image.new('RGB', (W, H), (214, 232, 248)), fr, hz)
        xf = fwd
    map_labels(fr, C, z, xf)
    ca = smooth(8.0, 8.6, t)
    if ca > 0:
        for n, lon, lat in CITIES:
            p = xf((W2(lon, lat) - C) * 2 ** z)
            if -100 < p[0] < W + 100 and 40 < p[1] < H + 50:
                sp = city_sprite(n); paste_sub(fr, sp, p[0], p[1], ca, anchor=(0.5, (sp.height - 24) / sp.height), edge_fade=True)
    pin_and_tag(fr, xf((HYD - C) * 2 ** z), t, T_PIN['B'])
    return fr

_cs = {}
def city_sprite(n):
    if n in _cs: return _cs[n]
    lab = label_sprite(n, FS, 15, 2); w, h = lab.width, lab.height
    im = Image.new('RGBA', (w, h + 40), (0, 0, 0, 0)); im.alpha_composite(lab, (0, 0))
    K = 4; dot = Image.new('RGBA', (24 * K, 24 * K), (0, 0, 0, 0)); d = ImageDraw.Draw(dot)
    d.ellipse([6 * K, 6 * K, 18 * K, 18 * K], fill=(255, 255, 255, 255)); d.ellipse([9 * K, 9 * K, 15 * K, 15 * K], fill=(255, 196, 64, 255))
    im.alpha_composite(dot.resize((24, 24), Image.LANCZOS), (w // 2 - 12, h + 4))
    _cs[n] = im; return im  # anchor centre ~ label above, dot below; place dot near the point
T_PIN = {}
def find_tpin(zf):
    for i in range(int(DUR * FPS)):
        if zf(i / FPS) >= 7.0: return i / FPS
    return DUR
T_PIN['B'] = find_tpin(lambda t: zB(t)[0])
T_PIN['A'] = find_tpin(lambda t: 2.35 + (8.8 - 2.35) * (0.8 * eio(min(t / 11.3, 1)) + 0.2 * min(t / 11.3, 1)))

if __name__ == '__main__':
    fn = frame_A if sys.argv[1] == 'A' else frame_B
    if sys.argv[2] == '--stills':
        ts = [float(x) for x in sys.argv[3].split(',')]
        ims = [fn(t) for t in ts]
        sheet = Image.new('RGB', (W * len(ims) // 2, H // 2), 'white')
        for i, im in enumerate(ims): sheet.paste(im.resize((W // 2, H // 2)), (i * W // 2, 0))
        sheet.save(sys.argv[4], quality=88)
    else:
        p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                              '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', sys.argv[3]], stdin=subprocess.PIPE)
        for i in range(int(DUR * FPS)): p.stdin.write(fn(i / FPS).tobytes())
        p.stdin.close(); p.wait()

# ---------------- option C: A's globe opening + B's close orbit in one clip ----------------
TG = 4.5
def frame_C(t):
    global T_PIN
    if t < TG:
        u = t / TG; z = 2.35 + (ZH - 2.35) * (0.5 * eio(u) + 0.5 * u)
        g = (z - 2.35) / (ZH - 2.35)
        lon0 = 82.3 - 58 * (1 - g) ** 2.2; lat0 = 21.6 - 14 * (1 - g) ** 2.2
        return globe(t, lon0, lat0, 1026.0 * 2 ** (z - ZH), W / 2, H / 2 + 60 * (1 - g) ** 2)
    tb = t - TG
    fr = frame_B(tb)
    if tb < 0.5:
        gl = globe(t, 82.3, 21.6, 1026.0 * 2 ** (0.1 * tb), W / 2, H / 2)
        fr = Image.blend(gl, fr, sstep(tb / 0.5))
    return fr
