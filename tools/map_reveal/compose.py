#!/usr/bin/env python3
"""Map reveal, step 2 of 2: draw country colours, people, arcs, dots and labels on the frames from
render_map.mjs, using the exact projected positions it recorded, and write the MP4 with its sound bed.

    python3 tools/map_reveal/compose.py --config cfg.json --frames out/map_reveal/x/frames --out out/map_reveal/x/x.mp4

Every overlay is placed with sub-pixel precision on the point projected for that very frame, so people and
labels stay glued to the map while the globe spins. Config keys are documented in tools/map_reveal/README.md.
"""
import argparse
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from pins import PAD, make_pin  # noqa: E402
from sfx import make_sfx  # noqa: E402

FONT_BOLD = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
FONT_XBOLD = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
FALLBACK_FONT = HERE.parent.parent / '.claude/skills/kaz-documentary-2/scripts/fonts/Inter.ttf'
SS = 2
PALETTE = ['#00C8F0', '#FF9A1F', '#7CFF6B', '#FF5FA2', '#B48CFF', '#FFE14D']


def font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.truetype(str(FALLBACK_FONT), size)


def hex2rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(c, w, k):
    return tuple(int(a + (b - a) * k) for a, b in zip(c, w))


ease = lambda x: 1 - (1 - max(0.0, min(1.0, x))) ** 3  # noqa: E731


def ease_io(x):
    x = max(0.0, min(1.0, x))
    return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def back(x):
    x = max(0.0, min(1.0, x))
    c1 = 1.70158
    return 1 + (c1 + 1) * (x - 1) ** 3 + c1 * (x - 1) ** 2


def bounce(x):
    x = max(0.0, min(1.0, x))
    n, d = 7.5625, 2.75
    if x < 1 / d:
        return n * x * x
    if x < 2 / d:
        x -= 1.5 / d
        return n * x * x + 0.75
    if x < 2.5 / d:
        x -= 2.25 / d
        return n * x * x + 0.9375
    x -= 2.625 / d
    return n * x * x + 0.984375


# ------------------------------------------------------------------ config + timeline
def load(cfg_path, frames_dir):
    cfg = json.loads(Path(cfg_path).read_text())
    meta = json.loads((Path(frames_dir) / 'meta.json').read_text())
    fmt = cfg.get('format', '9:16')
    ow, oh = (1920, 1080) if fmt == '16:9' else (1080, 1920)
    dur = cfg.get('duration', 6)
    fps = meta['fps']
    # countries: colours + default staggered reveal
    t = cfg.get('reveal_start', 0.3)
    for i, c in enumerate(cfg.get('countries', [])):
        c.setdefault('color', PALETTE[i % len(PALETTE)])
        r = c.setdefault('reveal', {})
        r.setdefault('style', cfg.get('reveal_style', 'wave'))
        r.setdefault('at', t)
        r.setdefault('dur', cfg.get('reveal_dur', 0.8))
        t = r['at'] + cfg.get('reveal_stagger', 0.45)
    reveal_end = max([c['reveal']['at'] + c['reveal']['dur'] for c in cfg.get('countries', [])] or [0.3])
    ccol = {c['name']: c['color'] for c in cfg.get('countries', [])}
    first_col = cfg['countries'][0]['color'] if cfg.get('countries') else PALETTE[0]
    for p in cfg.get('places', []):
        p.setdefault('color', ccol.get(p.get('country'), first_col))
    t = reveal_end - 0.1
    for a in cfg.get('arcs', []):
        a.setdefault('at', t)
        a.setdefault('dur', 0.6)
        t = a['at'] + 0.25
    arcs_end = max([a['at'] + a['dur'] * 0.6 for a in cfg.get('arcs', [])] or [reveal_end - 0.1])
    t = arcs_end
    places = {p['name']: p for p in cfg.get('places', [])}
    for p in cfg.get('people', []):
        if not Path(p['photo']).is_absolute():
            p['photo'] = str(HERE.parent.parent / p['photo'])
        p.setdefault('at', t)
        p.setdefault('anim', cfg.get('people_anim', 'pop'))
        p.setdefault('style', cfg.get('pin_style', 'card'))
        pl = places.get(p.get('place'), {})
        p.setdefault('color', pl.get('color', first_col))
        t = p['at'] + cfg.get('people_stagger', 0.15)
    people_end = max([p['at'] for p in cfg.get('people', [])] or [arcs_end])
    lab = cfg.setdefault('labels', {})
    lab.setdefault('countries_at', people_end + 0.15)
    lab.setdefault('places_at', people_end + 0.15)
    if cfg.get('focus_dim'):
        cfg.setdefault('focus_at', reveal_end)
    return cfg, meta, ow, oh, dur, fps


# ------------------------------------------------------------------ drawing helpers
def put(frame, im, cx, cy, scale=1.0, alpha=1.0, angle=0.0):
    """Paste im centred on float (cx, cy) with sub-pixel accuracy (no integer snapping = no shake)."""
    if scale <= 0.01 or alpha <= 0.003:
        return
    if angle:
        im = im.rotate(angle, resample=Image.BICUBIC, expand=True)
    w, h = im.width * scale, im.height * scale
    x0, y0 = cx - w / 2, cy - h / 2
    bx, by = math.floor(x0), math.floor(y0)
    a = 1 / scale
    t = im.transform((int(w) + 3, int(h) + 3), Image.AFFINE, (a, 0, (bx - x0) * a, 0, a, (by - y0) * a), Image.BICUBIC)
    if alpha < 1:
        t.putalpha(t.getchannel('A').point(lambda v: int(v * alpha)))
    frame.alpha_composite(t, (bx, by))


def text_img(s, f, fill, sp, shadow=210):
    w = int(sum(f.getlength(c) for c in s) + sp * (len(s) - 1) + 60)
    h = int(f.size * 1.8)
    im, sh = Image.new('RGBA', (w, h)), Image.new('RGBA', (w, h))

    def spaced(d, xy, col):
        x = xy[0] - (w - 60) / 2
        for c in s:
            d.text((x, xy[1]), c, font=f, fill=col, anchor='lm')
            x += f.getlength(c) + sp
    spaced(ImageDraw.Draw(sh), (w / 2, h / 2 + 4), (0, 0, 0, shadow))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)))
    spaced(ImageDraw.Draw(im), (w / 2, h / 2), fill)
    return im.resize((w // SS, h // SS), Image.LANCZOS)


def caption_img(s, f, color):
    w = int(f.getlength(s) + 44 * SS)
    h = int(f.size * 1.7)
    im = Image.new('RGBA', (w, h))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=h // 2, fill=(12, 16, 22, 235), outline=color + (255,), width=2 * SS)
    d.text((w / 2, h / 2), s, font=f, fill=(255, 255, 255, 255), anchor='mm')
    return im.resize((w // SS, h // SS), Image.LANCZOS)


def dot_img(color):
    r, s = 9, 4
    z = int(r * 2 * 2.2 * s)
    im = Image.new('RGBA', (z, z))
    d = ImageDraw.Draw(im)
    c = z / 2
    d.ellipse([c - r * 1.9 * s, c - r * 1.9 * s, c + r * 1.9 * s, c + r * 1.9 * s], fill=color + (90,))
    d.ellipse([c - r * s, c - r * s, c + r * s, c + r * s], fill=(255, 255, 255, 255), outline=(20, 25, 30, 255), width=2 * s)
    return im.resize((z // s, z // s), Image.LANCZOS)


def bez(a, b, bulge, n=700):
    m = (a + b) / 2
    v = b - a
    nn = np.array([v[1], -v[0]]) / max(1e-6, np.linalg.norm(v))
    if nn[1] > 0:
        nn = -nn
    c = m + nn * np.linalg.norm(v) * bulge
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 2 * a + 2 * (1 - t) * t * c + t ** 2 * b


def arc_layer(pa, pb, p, bulge, dashed, color):
    pts = bez(pa * SS, pb * SS, bulge)
    lo = np.floor(pts.min(0) - 40 * SS)
    hi = np.ceil(pts.max(0) + 40 * SS)
    lay = Image.new('RGBA', tuple((hi - lo).astype(int)))
    d = ImageDraw.Draw(lay)
    pts = pts - lo
    seg = np.linalg.norm(np.diff(pts, axis=0), axis=1)
    cum = np.concatenate([[0], np.cumsum(seg)])
    L = cum[-1] * p
    on, off = (26 * SS, 16 * SS) if dashed else (1e9, 0)
    pos = 0.0
    while pos < L:
        sel = pts[(cum >= pos) & (cum <= min(pos + on, L))]
        if len(sel) > 1:
            d.line([tuple(q) for q in sel], fill=color + (255,), width=4 * SS, joint='curve')
        pos += on + off
    lay = lay.resize((lay.width // SS, lay.height // SS), Image.LANCZOS)
    g = lay.resize((max(1, lay.width // 4), max(1, lay.height // 4)), Image.BILINEAR).filter(ImageFilter.GaussianBlur(3)).resize(lay.size, Image.BILINEAR)
    g.alpha_composite(lay)
    return g, lo / SS


def country_parts(rings, color, anchor, K, ow, oh):
    """Fill / hatch / glow / outline layers of one country on its exact projected border (bbox crop)."""
    pts = [np.array(r, np.float32) * K for r in rings if len(r) > 2]
    if not pts:
        return None
    allp = np.concatenate(pts)
    x0, y0 = max(0, int(allp[:, 0].min()) - 30), max(0, int(allp[:, 1].min()) - 30)
    x1, y1 = min(ow, int(allp[:, 0].max()) + 30), min(oh, int(allp[:, 1].max()) + 30)
    if x1 <= x0 or y1 <= y0:
        return None
    w, h = x1 - x0, y1 - y0
    M, O = Image.new('L', (w * SS, h * SS)), Image.new('L', (w * SS, h * SS))
    dm, do = ImageDraw.Draw(M), ImageDraw.Draw(O)
    for p in pts:
        q = [((x - x0) * SS, (y - y0) * SS) for x, y in p]
        dm.polygon(q, fill=255)
        do.line(q + [q[0]], fill=255, width=int(2.2 * SS), joint='curve')
    M = np.asarray(M.resize((w, h), Image.BOX), np.float32) / 255
    Ob = O.resize((w, h), Image.BOX)
    O = np.asarray(Ob, np.float32) / 255
    G = np.asarray(Ob.resize((max(1, w // 4), max(1, h // 4)), Image.BILINEAR).filter(ImageFilter.GaussianBlur(3)).resize((w, h), Image.BILINEAR), np.float32) / 255
    G = np.clip(G * 2.2, 0, 1)
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    ph = ((xx - anchor[0]) + (yy - anchor[1])) % 18.0          # hatch travels with the country
    H = np.clip(1.4 - np.abs(ph - 9.0), 0, 1) * M
    fill = np.array(color, np.float32)
    line = np.array(mix(color, (255, 255, 255), 0.45), np.float32)
    hatch = np.array(mix(color, (255, 255, 255), 0.75), np.float32)
    return dict(bbox=(x0, y0, x1, y1), M=M, layers=[('fill', fill, M * 0.42), ('fill', hatch, H * 0.22),
                                                   ('line', line, G * 0.55 * (1 - M * 0.5)), ('line', line, O)])


# ------------------------------------------------------------------ card placement
SIDES = {'tl': (-1, -1), 'tr': (1, -1), 'bl': (-1, 1), 'br': (1, 1), 'above': (0, -1), 'below': (0, 1), 'left': (-1, 0), 'right': (1, 0)}


def card_center(dot, side, card, gap):
    sx, sy = SIDES[side]
    g = card / 2 + gap
    return dot + np.array([sx * g, sy * g])


def choose_side(dot, card, gap, ow, oh, boxes, dots, labels, prefer):
    best, best_pen = None, 1e18
    order = [prefer] if prefer in SIDES else []
    order += [s for s in ('tl', 'tr', 'bl', 'br', 'above', 'below', 'left', 'right') if s not in order]
    for rank, s in enumerate(order):
        c = card_center(dot, s, card, gap)
        b = (c[0] - card / 2, c[1] - card / 2, c[0] + card / 2, c[1] + card / 2)
        pen = rank * 1.0
        m = 24
        out = max(0, m - b[0]) + max(0, m - b[1]) + max(0, b[2] - (ow - m)) + max(0, b[3] - (oh - m))
        pen += out * 50
        for o in boxes:
            ix = max(0, min(b[2], o[2]) - max(b[0], o[0]) + 12)
            iy = max(0, min(b[3], o[3]) - max(b[1], o[1]) + 12)
            pen += ix * iy * 0.5
        for d in dots:
            if b[0] - 12 < d[0] < b[2] + 12 and b[1] - 12 < d[1] < b[3] + 12:
                pen += 400
        for lab in labels:
            if b[0] < lab[0] < b[2] and b[1] < lab[1] < b[3]:
                pen += 150
        if pen < best_pen:
            best, best_pen = s, pen
    return best


# ------------------------------------------------------------------ main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--config', required=True)
    ap.add_argument('--frames', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--preview', action='store_true')
    ap.add_argument('--stills', default='0,mid,last', help='frames to save as JPG next to the MP4')
    A = ap.parse_args()
    cfg, meta, ow, oh, dur, fps = load(A.config, A.frames)
    fdir = Path(A.frames)
    out = Path(A.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    N = min(len(meta['points']), int(round(dur * fps)))
    K = ow / meta['css']['width']
    vert = oh > ow
    CARD = cfg.get('pin_size', 300 if vert else 215)
    GAP = cfg.get('pin_gap', 16 if vert else 14)
    FS_C, FS_T, FS_N = (62, 38, 30) if vert else (44, 26, 22)
    s_lab = cfg['labels'].get('scale', 1.0)
    fC = font(FONT_XBOLD, int(FS_C * s_lab) * SS)
    fT = font(FONT_BOLD, int(FS_T * s_lab) * SS)
    fN = font(FONT_BOLD, FS_N * SS)
    countries = cfg.get('countries', [])
    places = {p['name']: p for p in cfg.get('places', [])}
    people = cfg.get('people', [])
    arcs = cfg.get('arcs', [])
    lab = cfg['labels']
    # sprites
    T_country = {c['name']: text_img(c.get('label', c['name'].upper()), fC, mix(hex2rgb(c['color']), (255, 255, 255), 0.55) + (255,), 8 * SS)
                 for c in countries if c.get('label', True) is not False}
    T_place = {p['name']: text_img(p.get('label') if isinstance(p.get('label'), str) else p['name'].upper(), fT, (255, 255, 255, 255), 4 * SS)
               for p in places.values() if p.get('label', True) is not False}
    DOTS = {n: dot_img(hex2rgb(p['color'])) for n, p in places.items() if p.get('dot', True)}
    PINS, CAPS = [], []
    for p in people:
        PINS.append(make_pin(p['photo'], p['style'], hex2rgb(p['color']), size=600, crop=p.get('crop'),
                             focus=tuple(p.get('focus', (0.5, 0.3))), bw=p.get('bw', True)))
        CAPS.append(caption_img(p['name'], fN, hex2rgb(p['color'])) if p.get('name') else None)
    # card sides: decided once, at each person's entrance frame, then kept
    boxes, sides = [], []
    for p in people:
        f = min(N - 1, int(p['at'] * fps) + 6)
        P = {k: np.array(v) * K for k, v in meta['points'][f].items()}
        dot = P[p['place']]
        others = [P[n] for n in places if n != p['place']]
        labs = [P['label:' + c['name']] for c in countries]
        s = choose_side(dot, CARD * p.get('size', 1.0), GAP, ow, oh, boxes, others, labs, p.get('side', 'auto'))
        c = card_center(dot, s, CARD * p.get('size', 1.0), GAP)
        half = CARD * p.get('size', 1.0) / 2
        boxes.append((c[0] - half, c[1] - half, c[0] + half, c[1] + half))
        sides.append(s)
    # place label side: below by default, away from cards
    place_side = {}
    for n, p in places.items():
        want = p.get('label_side', 'auto')
        if want != 'auto':
            place_side[n] = want
            continue
        mine = [sides[i] for i, q in enumerate(people) if q['place'] == n]
        if any(s in ('bl', 'br', 'below') for s in mine) and any(s in ('tl', 'tr', 'above') for s in mine):
            place_side[n] = 'right' if not any(s in ('br', 'tr', 'right') for s in mine) else 'left'
        elif any(s in ('bl', 'br', 'below') for s in mine):
            place_side[n] = 'right' if 'bl' in mine else 'left'
        else:
            place_side[n] = 'below'
    # keep every place name fully on screen: check the whole shot, flip once if needed
    M = 12
    def _clampx(cx, w, s):
        # names above/below a dot slide sideways to stay on screen (smooth, no jump)
        return min(max(cx, M + w / 2), ow - M - w / 2) if s in ('below', 'above') else cx
    def _fits(n, s):
        T = T_place[n]
        for f in range(min(N - 1, int(lab['places_at'] * fps)), N, 3):
            x, y = np.array(meta['points'][f][n]) * K
            off = {'below': (0, T.height * 0.5 + 8), 'above': (0, -T.height * 0.5 - 8),
                   'right': (T.width / 2 + 6, 0), 'left': (-T.width / 2 - 6, 0)}[s]
            cx, cy = _clampx(x + off[0], T.width, s), y + off[1]
            if cx - T.width / 2 < M or cx + T.width / 2 > ow - M or cy - T.height / 2 < M or cy + T.height / 2 > oh - M:
                return False
        # and clear of the portrait cards (with their name captions) and the country names
        f = min(N - 1, int(lab['places_at'] * fps))
        x, y = np.array(meta['points'][f][n]) * K
        off = {'below': (0, T.height * 0.5 + 8), 'above': (0, -T.height * 0.5 - 8),
               'right': (T.width / 2 + 6, 0), 'left': (-T.width / 2 - 6, 0)}[s]
        cx = _clampx(x + off[0], T.width, s)
        r = (cx - T.width / 2, y + off[1] - T.height / 2, cx + T.width / 2, y + off[1] + T.height / 2)
        busy = [(b[0], b[1], b[2], b[3] + 0.16 * (b[3] - b[1])) for b in boxes]
        for c in countries:
            if c['name'] in T_country:
                lx, ly = np.array(meta['points'][f]['label:' + c['name']]) * K
                Tc = T_country[c['name']]
                busy.append((lx - Tc.width / 2, ly - Tc.height / 2, lx + Tc.width / 2, ly + Tc.height / 2))
        return not any(r[0] < b[2] and r[2] > b[0] and r[1] < b[3] and r[3] > b[1] for b in busy)
    for n in places:
        if n not in T_place or places[n].get('label_side', 'auto') != 'auto' or _fits(n, place_side[n]):
            continue
        for alt in ('below', 'right', 'left', 'above'):
            if alt != place_side[n] and _fits(n, alt):
                place_side[n] = alt
                break
    # constants
    XX, YY = np.meshgrid(np.arange(ow, dtype=np.float32), np.arange(oh, dtype=np.float32))
    rr = np.sqrt(((XX - ow / 2) / (ow / 2)) ** 2 + ((YY - oh / 2) / (oh / 2)) ** 2)
    vig = (1 - cfg.get('vignette', 0.16) * np.clip((rr - 0.55) / 0.85, 0, 1)).astype(np.float32)[..., None]
    del rr
    globe = cfg.get('projection', 'globe') == 'globe'
    TOP, HOR = np.array([7, 13, 26], np.float32), np.array([18, 36, 64], np.float32)
    rng = np.random.default_rng(11)
    stars = np.zeros((oh, ow), np.float32)
    n = int(ow * oh / 2500)
    stars[rng.integers(0, oh, n), rng.integers(0, ow, n)] = rng.uniform(40, 170, n)
    stars = np.asarray(Image.fromarray(stars.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)), np.float32) * 2.2
    yy = np.arange(oh, dtype=np.float32)[:, None]
    # sound
    wav = out.with_suffix('.wav')
    snd = cfg.get('sound', {})
    thumps = [p['at'] + 0.2 for p in people] if snd.get('thumps', True) else []
    make_sfx(wav, dur, thumps=thumps, swell=snd.get('swell', True), hum=snd.get('hum', True))
    enc = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{ow}x{oh}', '-r', str(fps), '-i', '-']
    enc += ['-i', str(wav), '-c:a', 'aac', '-b:a', '192k', '-shortest'] if snd.get('enabled', True) else []
    enc += ['-c:v', 'libx264', '-crf', '22' if A.preview else '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', str(out)]
    ff = subprocess.Popen(enc, stdin=subprocess.PIPE)
    want = set()
    for s in A.stills.split(','):
        want.add({'mid': N // 2, 'last': N - 1}.get(s, None) if s in ('mid', 'last') else int(s))
    stills = []
    for f in range(N):
        t = f / fps
        B = np.asarray(Image.open(fdir / f'f{f:04d}.jpg').convert('RGB').resize((ow, oh), Image.LANCZOS), dtype=np.float32)
        P = {k: np.array(v) * K for k, v in meta['points'][f].items()}
        arr = B.copy()
        # space above the globe: deep navy with faint stars, never black
        if globe:
            dark = arr.max(2) < 14
            top = np.cumprod(dark, axis=0).astype(bool)
            if top.any():
                hrow = np.maximum(top.sum(0), 1).astype(np.float32)[None, :]
                tt = np.clip(yy / hrow, 0, 1)[..., None] ** 2
                sky = TOP * (1 - tt) + HOR * tt + (stars * (1 - tt[..., 0] * 0.8))[..., None]
                mk = np.asarray(Image.fromarray((top * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)), np.float32)[..., None] / 255
                arr = arr * (1 - mk) + sky * mk
        # countries
        parts = []
        for c in countries:
            r = c['reveal']
            u = (t - r['at']) / max(0.05, r['dur'])
            if u <= 0 or c['name'] not in meta['rings'][f]:
                continue
            src = r.get('from')
            anchor = P[src] if src in P else P['label:' + c['name']]
            cp = country_parts(meta['rings'][f][c['name']], hex2rgb(c['color']), anchor, K, ow, oh)
            if cp:
                parts.append((c, u, anchor, cp))
        dim = cfg.get('focus_dim', 0)
        if dim and parts:
            k = ease((t - cfg['focus_at']) / 0.5) * dim
            if k > 0:
                U = np.zeros((oh, ow), np.float32)
                for c, u, anchor, cp in parts:
                    x0, y0, x1, y1 = cp['bbox']
                    U[y0:y1, x0:x1] = np.maximum(U[y0:y1, x0:x1], cp['M'])
                arr *= (1 - k * (1 - U))[..., None]
        for c, u, anchor, cp in parts:
            x0, y0, x1, y1 = cp['bbox']
            sub = arr[y0:y1, x0:x1]
            style = c['reveal']['style']
            wipe, ring = 1.0, None
            wf = wl = 1.0
            if u < 1.25 and style == 'wave':
                dist = np.hypot(XX[y0:y1, x0:x1] - anchor[0], YY[y0:y1, x0:x1] - anchor[1])
                inside = cp['M'] > 0.3
                rmax = (dist[inside].max() if inside.any() else math.hypot(ow, oh)) + 30
                R = ease_io(min(u, 1)) * rmax
                wipe = np.clip((R - dist) / 30 + 0.5, 0, 1)
                ring = np.exp(-((dist - R) / 16) ** 2) * np.clip(cp['M'] * 2.5, 0, 1) * (1 - max(0, u - 0.9) / 0.35)
            elif style == 'fade':
                wf = wl = ease(u)
            elif style == 'outline':
                wl = ease(u / 0.5)
                wf = ease((u - 0.45) / 0.55)
            for kind, col, al in cp['layers']:
                a = al * wipe * (wf if kind == 'fill' else wl)
                sub = sub * (1 - a[..., None]) + col * a[..., None]
            if ring is not None:
                sub = sub + ring[..., None] * (np.array(hex2rgb(c['color']), np.float32) * 0.85 + 25)
            arr[y0:y1, x0:x1] = sub
        fr = Image.fromarray(arr.clip(0, 255).astype(np.uint8)).convert('RGBA')
        # country names (sit on the map, under people)
        la = ease((t - lab['countries_at']) / 0.27)
        for c in countries:
            if c['name'] in T_country and la > 0:
                ang = c.get('label_angle', 0)
                if ang == 'auto' and c['name'] in meta['rings'][f]:
                    big = max(meta['rings'][f][c['name']], key=len)
                    q = np.array(big, np.float32)
                    q = q - q.mean(0)
                    ev, evec = np.linalg.eigh(np.cov(q.T))
                    ang = 0.0
                    if ev[1] > 4.8 * max(ev[0], 1e-6):
                        v = evec[:, 1]
                        ang = -math.degrees(math.atan2(v[1], v[0]))
                        ang = (ang + 90) % 180 - 90
                put(fr, T_country[c['name']], *P['label:' + c['name']], alpha=la, angle=float(ang or 0))
        # arcs
        for a in arcs:
            p = ease((t - a['at']) / max(0.05, a['dur']))
            if p > 0:
                g, lo = arc_layer(P[a['from']], P[a['to']], p, a.get('bulge', 0.22), a.get('style', 'dashed') == 'dashed', hex2rgb(a.get('color', '#FFFFFF')))
                put(fr, g, lo[0] + g.width / 2, lo[1] + g.height / 2)
        # dots
        for n_, d in DOTS.items():
            da = ease((t - places[n_].get('dot_at', 0)) / 0.2)
            put(fr, d, *P[n_], alpha=da)
        # people
        for i, p in enumerate(people):
            g = (t - p['at']) / p.get('anim_dur', 0.35)
            if g <= 0:
                continue
            sz = CARD * p.get('size', 1.0)
            c = card_center(P[p['place']], sides[i], sz, GAP)
            scale = sz / (PINS[i].width * (1 - 2 * PAD))
            alpha, dx, dy, k = min(1, g * 3), 0.0, 0.0, 1.0
            anim = p['anim']
            if anim == 'pop':
                k = back(g)
            elif anim == 'drop':
                dy = -(1 - bounce(g)) * 140
                alpha = min(1, g * 4)
            elif anim == 'fade':
                alpha = ease(g)
                k = 0.96 + 0.04 * ease(g)
            elif anim == 'slide':
                sx = SIDES[sides[i]][0] or 1
                dx = sx * (1 - ease(g)) * 90
                alpha = ease(g)
            put(fr, PINS[i], c[0] + dx, c[1] + dy, scale=scale * k, alpha=alpha)
            if CAPS[i] is not None:
                put(fr, CAPS[i], c[0] + dx, c[1] + dy + sz * k / 2, alpha=alpha * ease((g - 0.4) / 0.6))
        # place names
        pa = ease((t - lab['places_at']) / 0.27)
        for n_, T in T_place.items():
            if pa <= 0:
                continue
            x, y = P[n_]
            s = place_side[n_]
            off = {'below': (0, T.height * 0.5 + 8), 'above': (0, -T.height * 0.5 - 8),
                   'right': (T.width / 2 + 6, 0), 'left': (-T.width / 2 - 6, 0)}[s]
            put(fr, T, _clampx(x + off[0], T.width, s), y + off[1], alpha=pa)
        o = (np.asarray(fr.convert('RGB'), np.float32) * vig).clip(0, 255).astype(np.uint8)
        ff.stdin.write(o.tobytes())
        if f in want:
            sp = out.with_name(f'{out.stem}_f{f:03d}.jpg')
            Image.fromarray(o).save(sp, quality=90)
            stills.append(str(sp))
    ff.stdin.close()
    ff.wait()
    (out.with_name(out.stem + '_credits.txt')).write_text(credits(cfg))
    print(json.dumps({'mp4': str(out), 'stills': stills, 'sides': dict(zip([p.get('name', p['place']) for p in people], sides))}))


def credits(cfg):
    lines = ['Satellite imagery: Sentinel-2 cloudless 2016 by EOX IT Services GmbH (https://s2maps.eu), CC BY 4.0,',
             'contains modified Copernicus Sentinel data 2016.',
             'Terrain: AWS Terrain Tiles (Mapzen; SRTM, GMTED, ETOPO1 and others).',
             'Borders: Natural Earth (public domain) via world-atlas.']
    for p in cfg.get('people', []):
        if p.get('credit'):
            lines.append(f"Photo ({p.get('name') or p['place']}): {p['credit']}")
    return '\n'.join(lines) + '\n'


if __name__ == '__main__':
    main()
