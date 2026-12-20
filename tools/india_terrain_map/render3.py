"""India v3: ONE continuous 3D camera over a sunlit Earth in dark space (no globe/flat join, no layer switching).
  python3 render3.py --stills 0,3,6 out.jpg      python3 render3.py --video out.mp4
"""
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
WORK = os.environ.get('INDIA_MAP_WORK', os.path.join(ROOT, 'out', 'india_terrain_map'))
os.makedirs(WORK, exist_ok=True)

import math, sys, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.argv_backup = sys.argv; sys.argv = ['x']
import render2 as R2          # labels, sprites, clouds, geometry, checks (import runs the label sanity asserts)
sys.argv = sys.argv_backup
from render2 import (W, H, FPS, label_sprite, paste_sub, pin_sprite, tag_sprite, city_sprite, LABELS, CITIES, FB, FS,
                     LL_INDIA, LL_NEIGH, LL_STATES, HYD_LL, CLOUDS, SPR, smooth, sstep, eio, wx, wy)

DUR = 14.0
F = 1.55 * H                       # focal length in px
COSLAT = math.cos(math.radians(17.4))
def zE(D): return math.log2(F * 2 * math.pi * COSLAT / (256 * D))   # "zoom" equivalent of distance D (earth radii)
D0, D1, D2 = 4.6, 0.0993, 0.082

# ---------------- textures ----------------
LV = {3: (0, 0), 5: (20, 10), 7: (87, 50), 8: (179, 109), 9: (364, 227)}
TEX = {z: np.asarray(Image.open(os.path.join(WORK,'base',f'z{z}.jpg'))) for z in LV}

def bil(arr, X, Y):
    h, w = arr.shape[:2]; X = np.clip(X, 0, w - 1.001); Y = np.clip(Y, 0, h - 1.001)
    x0 = X.astype(np.int32); y0 = Y.astype(np.int32); fx = (X - x0)[:, None]; fy = (Y - y0)[:, None]
    a = arr[y0, x0].astype(np.float32); b = arr[y0, x0 + 1]; c = arr[y0 + 1, x0]; d = arr[y0 + 1, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy

def sample_ground(lon, lat, Lneed):
    mx, my = wx(lon), wy(np.clip(lat, -84.9, 84.9))
    col = bil(TEX[3], mx * 8, my * 8)
    for l in (5, 7, 8, 9):
        w = np.clip((Lneed - (l - 0.7)) / 1.0, 0, 1); sel = np.nonzero(w > 0.004)[0]
        if sel.size == 0: continue
        x0, y0 = LV[l]; k = 2 ** l; h, wd = TEX[l].shape[:2]
        X = mx[sel] * k - x0 * 256; Y = my[sel] * k - y0 * 256
        ok = np.clip(np.minimum(np.minimum(X, wd - X), np.minimum(Y, h - Y)) / 64, 0, 1)
        ww = w[sel] * ok; s2 = np.nonzero(ww > 0.004)[0]
        if s2.size == 0: continue
        idx = sel[s2]; tex = bil(TEX[l], X[s2], Y[s2]); a = ww[s2][:, None]
        col[idx] = col[idx] * (1 - a) + tex * a
    return col

# ---------------- camera ----------------
def unit(lon, lat):
    lo, la = np.radians(lon), np.radians(lat); return np.stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)], -1)
P0, PI_, PH = (55.0, 14.0), (82.3, 21.6), HYD_LL
def params(t):
    T1 = 9.6
    u = min(t / T1, 1); e = 0.8 * eio(u) + 0.2 * u
    logD = math.log(D0) + (math.log(D1) - math.log(D0)) * e
    if t > T1: logD = math.log(D1) + (math.log(D2) - math.log(D1)) * (t - T1) / (DUR - T1) * 0.9
    D = math.exp(logD); g = min(1.0, (math.log(D0) - logD) / (math.log(D0) - math.log(D1)))
    a = sstep(g / 0.6); b = sstep((g - 0.45) / 0.55)
    lon = (P0[0] * (1 - a) + PI_[0] * a) * (1 - b) + PH[0] * b; lat = (P0[1] * (1 - a) + PI_[1] * a) * (1 - b) + PH[1] * b
    th = math.radians(56) * eio((t - 7.4) / 5.2); psi = math.radians(-85) * eio((t - 7.8) / 6.2)
    return D, lon, lat, th, psi

class Cam: pass
def make_cam(t):
    D, lon, lat, th, psi = params(t); c = Cam(); c.t = t; c.D = D; c.z = zE(D); c.th = th
    T = unit(lon, lat); east = np.array([-math.sin(math.radians(lon)), math.cos(math.radians(lon)), 0.0])
    north = np.cross(T, east)
    uh = -(math.cos(psi) * north + math.sin(psi) * east)         # horizontal offset direction (camera sits opposite to "up")
    c.pos = T + D * (math.cos(th) * T + math.sin(th) * uh)
    c.fwd = (T - c.pos); c.fwd /= np.linalg.norm(c.fwd)
    up_ref = -uh; c.right = np.cross(c.fwd, up_ref); c.right /= np.linalg.norm(c.right)
    c.up = np.cross(c.right, c.fwd); return c

def project(c, P):
    v = P - c.pos; zc = v @ c.fwd; xc = v @ c.right; yc = v @ c.up
    zs = np.maximum(zc, 1e-6)
    u = P / np.linalg.norm(P, axis=-1, keepdims=True)
    vis = (zc > 1e-4) & ((u @ c.pos) > 1.0 / np.linalg.norm(P, axis=-1) * 0.995) if P.ndim == 2 else None
    return W / 2 + F * xc / zs, H / 2 - F * yc / zs, zc, vis

# ---------------- sun + sky ----------------
SUN = unit(112.0, 12.0)
STARS = None
def stars():
    global STARS
    if STARS is None:
        r = np.random.default_rng(3); v = r.normal(size=(500, 3)); v /= np.linalg.norm(v, axis=1, keepdims=True)
        STARS = (v, r.uniform(0.35, 1.0, 500) ** 2)
    return STARS
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)

def render_sphere(c):
    dirv = c.fwd[None, None, :] * F + c.right[None, None, :] * (XX - W / 2)[..., None] + c.up[None, None, :] * (H / 2 - YY)[..., None]
    dirv = dirv / np.linalg.norm(dirv, axis=-1, keepdims=True)
    dflat = dirv.reshape(-1, 3)
    b = dflat @ c.pos; cc = float(c.pos @ c.pos) - 1.0; disc = b * b - cc
    hit = disc > 0
    s = -b - np.sqrt(np.maximum(disc, 0))
    # ---- sky (stars + atmosphere glow on the limb) ----
    sky = np.zeros((H * W, 3), np.float32); sky += np.array([5, 7, 14], np.float32)
    sv, sb = stars()
    zc = sv @ c.fwd; ok = zc > 0.05
    sx = W / 2 + F * (sv @ c.right) / np.maximum(zc, 1e-6); sy = H / 2 - F * (sv @ c.up) / np.maximum(zc, 1e-6)
    skyimg = sky.reshape(H, W, 3)
    for x, y, br in zip(sx[ok], sy[ok], sb[ok]):
        xi, yi = int(x), int(y)
        if 0 <= xi < W - 1 and 0 <= yi < H - 1:
            skyimg[yi:yi + 2, xi:xi + 2] += 150 * br
    sky = skyimg.reshape(-1, 3)
    rmin = np.sqrt(np.maximum(float(c.pos @ c.pos) - b * b, 0))
    q = c.pos[None, :] - b[:, None] * dflat; qn = q / np.maximum(np.linalg.norm(q, axis=1, keepdims=True), 1e-6)
    litq = np.clip(qn @ SUN * 0.75 + 0.45, 0.12, 1.0)
    glow = np.exp(-np.maximum(rmin - 1, 0) / 0.014) * litq * (~hit) * (rmin < 1.25)
    sky += glow[:, None] * np.array([85, 150, 255], np.float32) * 1.15
    out = sky.copy()
    # ---- ground ----
    hi = np.nonzero(hit)[0]
    if hi.size:
        sh = s[hi]; n = c.pos[None, :] + sh[:, None] * dflat[hi]
        lat = np.degrees(np.arcsin(np.clip(n[:, 2], -1, 1))); lon = np.degrees(np.arctan2(n[:, 1], n[:, 0]))
        cosinc = np.clip(-(n * dflat[hi]).sum(1), 0.12, 1)
        fw = (sh / F / cosinc) * 256 / (2 * math.pi * np.maximum(np.cos(np.radians(lat)), 0.05))
        Lneed = -np.log2(np.maximum(fw, 1e-9))
        col = sample_ground(lon, lat, Lneed) / 255.0
        nd = n @ SUN
        Lk = np.clip((nd + 0.08) / 0.8, 0, 1)
        bright = 0.07 + 1.0 * Lk ** 0.75
        tint_w = np.clip((nd - 0.30) / 0.45, 0, 1)[:, None]           # low sun -> orange, high sun -> warm white
        tint = np.array([1.12, 0.90, 0.72]) * (1 - tint_w) + np.array([1.06, 1.0, 0.90]) * tint_w
        night = np.clip(1 - (nd + 0.08) / 0.2, 0, 1)[:, None]
        tint = tint * (1 - night) + np.array([0.45, 0.6, 1.0]) * night
        col = col * bright[:, None] * tint
        lit = np.clip(nd * 0.8 + 0.4, 0.1, 1)
        fres = (1 - cosinc) ** 2.2
        col = col + fres[:, None] * lit[:, None] * np.array([0.22, 0.42, 0.85]) * 0.95
        out[hi] = np.clip(col, 0, 1.2) * 255
        # soft edge of the disc
        edge = np.clip((np.sqrt(np.maximum(disc[hi], 0))) / 0.02, 0, 1)
        out[hi] = out[hi] * edge[:, None] + sky[hi] * (1 - edge[:, None])
    return Image.fromarray(np.clip(out, 0, 255).reshape(H, W, 3).astype(np.uint8))

# ---------------- overlays ----------------
def ring_pts(c, ring_ll):
    P = unit(ring_ll[:, 0], ring_ll[:, 1]); x, y, zc, vis = project(c, P); return x, y, vis
def lines_layer(c, rings, fill, width):
    im = Image.new('L', (W * 2, H * 2), 0); d = ImageDraw.Draw(im)
    for r in rings:
        x, y, vis = ring_pts(c, r); x = np.append(x, x[0]); y = np.append(y, y[0]); vis = np.append(vis, vis[0])
        if not vis.any() or max(x[vis].max(), 0) < -30 or x[vis].min() > W + 30 or y[vis].max() < -30 or y[vis].min() > H + 30: continue
        seg = []
        for xi, yi, vi in zip(x, y, vis):
            if vi: seg.append((xi * 2, yi * 2))
            else:
                if len(seg) > 1: d.line(seg, fill=fill, width=width, joint='curve')
                seg = []
        if len(seg) > 1: d.line(seg, fill=fill, width=width, joint='curve')
    return im.resize((W, H), Image.LANCZOS)

def overlay_lines(fr, c):
    z = c.z
    L = lines_layer(c, LL_INDIA, 255, 6)
    glow = L.resize((W // 4, H // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(2.5)).resize((W, H), Image.BILINEAR)
    fr = Image.composite(Image.new('RGB', (W, H), (255, 214, 120)), fr, glow.point(lambda v: min(255, v * 2)))
    na = 150 * (1 - smooth(6.5, 7.5, z))
    if na > 4:
        Ln = lines_layer(c, LL_NEIGH['Pakistan'] + LL_NEIGH['China'], int(na), 4)
        fr = Image.composite(Image.new('RGB', (W, H), (255, 255, 255)), fr, Ln)
    st = smooth(5.8, 6.8, z)
    if st > 0:
        Ls = lines_layer(c, [r for n, rr in LL_STATES.items() if n != 'Telangana' for r in rr], int(140 * st), 4)
        fr = Image.composite(Image.new('RGB', (W, H), (255, 255, 255)), fr, Ls)
    tg = smooth(6.5, 7.3, z)
    if tg > 0:
        Lt = lines_layer(c, LL_STATES['Telangana'], int(255 * tg), 8)
        gt = Lt.resize((W // 4, H // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(3)).resize((W, H), Image.BILINEAR)
        fr = Image.composite(Image.new('RGB', (W, H), (255, 190, 60)), fr, gt.point(lambda v: min(255, int(v * 2.2))))
        fr = Image.composite(Image.new('RGB', (W, H), (255, 236, 170)), fr, Lt)
    fr = Image.composite(Image.new('RGB', (W, H), (255, 250, 235)), fr, L)
    return fr

def overlay_clouds(fr, c):
    t = c.t; D = c.D; k = 2 * math.pi * COSLAT / 256
    if D > 1.3: return fr
    shadow = Image.new('L', (W, H), 0); layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for cl in sorted(CLOUDS, key=lambda q: -q['A']):
        lowc = cl['A'] < .002; h = cl['A'] * F * k; cs = cl['size'] * k
        if h >= D * 0.995: continue
        f = D / (D - h)
        alpha = 0.92 * (1 - smooth(1.6, 3.2, f)) * (smooth(7.6, 8.3, c.z) if lowc else 1) * (1 - smooth(0.9, 1.3, D))
        if alpha <= 0.01: continue
        lon = math.degrees(cl['P'][0] / 256 * 2 * math.pi) - 180; lat = math.degrees(2 * math.atan(math.exp(math.pi * (1 - 2 * cl['P'][1] / 256))) - math.pi / 2)
        u = unit(lon, lat)
        x, y, zc, vis = project(c, ((1 + h) * u)[None, :]); gx, gy, gzc, gvis = project(c, u[None, :])
        if not vis[0]: continue
        drift = (4 if lowc else 8) * cl['wind'] * t
        sw = int(F * cs / zc[0]); sh_ = int(sw * 2 / 3)
        if sw < 8 or sw > 4000: continue
        px, py = x[0] + drift, y[0]
        if px + sw / 2 < -50 or px - sw / 2 > W + 50 or py + sh_ / 2 < -50 or py - sh_ / 2 > H + 50: continue
        spr = SPR[cl['spr']].resize((max(sw, 2), max(sh_, 2)), Image.BILINEAR)
        a = spr.getchannel('A').point(lambda v: int(v * alpha))
        gw = int(F * cs / gzc[0]); gh = int(gw * 2 / 3)
        if gw > 4:
            ga = a.resize((gw, gh), Image.BILINEAR).point(lambda v: int(v * .45))
            sx_, sy_ = gx[0] + .10 * gw + drift / f, gy[0] + .14 * gw
            shadow.paste(ga, (int(sx_ - gw / 2), int(sy_ - gh / 2)), ga)
        layer.alpha_composite(Image.merge('RGBA', (*spr.split()[:3], a)), (int(px - sw / 2), int(py - sh_ / 2)))
    shadow = shadow.resize((W // 4, H // 4)).filter(ImageFilter.GaussianBlur(3)).resize((W, H), Image.BILINEAR)
    fr = Image.composite(Image.new('RGB', (W, H), (20, 25, 45)), fr, shadow)
    out = fr.convert('RGBA'); out.alpha_composite(layer); return out.convert('RGB')

def at(c, lon, lat):
    x, y, zc, vis = project(c, unit(lon, lat)[None, :]); return float(x[0]), float(y[0]), bool(vis[0])

def T_PIN():
    for i in range(int(DUR * FPS)):
        if zE(params(i / FPS)[0]) >= 7.0: return i / FPS
    return DUR
TP = T_PIN()

def frame(t):
    c = make_cam(t); z = c.z
    fr = render_sphere(c)
    fr = overlay_lines(fr, c)
    fr = overlay_clouds(fr, c)
    for txt, lon, lat, size, fp, bd, tr in LABELS:
        a = (smooth(bd[0], bd[1], z) if bd[1] > 0 else (1 if txt == 'INDIA' else smooth(3.6, 4.4, z))) * (1 - smooth(bd[2], bd[3], z))
        if a <= 0.01: continue
        x, y, v = at(c, lon, lat)
        if v and -200 < x < W + 200 and -100 < y < H + 100:
            paste_sub(fr, label_sprite(txt, fp, size, tr), x, y, a * smooth(0.2, 0.5, math.cos(math.radians(0))), edge_fade=True)
    ca = smooth(8.6, 9.4, t)
    if ca > 0:
        for n, lon, lat in CITIES:
            x, y, v = at(c, lon, lat)
            if v and -100 < x < W + 100 and 40 < y < H + 50:
                sp = city_sprite(n); paste_sub(fr, sp, x, y, ca, anchor=(0.5, (sp.height - 24) / sp.height), edge_fade=True)
    x, y, v = at(c, *HYD_LL)
    if v: R2.pin_and_tag(fr, (x, y), t, TP)
    return fr

def _f(i): return frame(i / FPS).tobytes()
if __name__ == '__main__':
    if sys.argv[1] == '--stills':
        ts = [float(x) for x in sys.argv[2].split(',')]
        ims = [frame(t) for t in ts]
        sheet = Image.new('RGB', (W // 2 * len(ims), H // 2))
        for i, im in enumerate(ims): sheet.paste(im.resize((W // 2, H // 2)), (i * W // 2, 0))
        sheet.save(sys.argv[3], quality=88)
    else:
        import multiprocessing as mp
        p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                              '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', sys.argv[2]], stdin=subprocess.PIPE)
        with mp.Pool(4) as pool:
            for b in pool.imap(_f, range(int(DUR * FPS)), chunksize=2): p.stdin.write(b)
        p.stdin.close(); p.wait()
