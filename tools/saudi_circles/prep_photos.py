"""prep_photos.py photos_dir cut_dir : photo graphics for the Saudi circles Short (credits in videos/saudi_circles/credits.txt).
cut_dir holds the isnet cut-outs <key>_full.png. Writes build/img stickers, build/news prints and assets/cutouts/sc_*.png (+ _full) for the gate."""
import sys, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps, ImageChops
from scipy import ndimage as ndi
H = os.path.dirname(os.path.abspath(__file__)); P, C = sys.argv[1:3]; IM, NW, A = f'{H}/build/img', f'{H}/build/news', f'{H}/../../assets/cutouts'; os.makedirs(NW, exist_ok=True)
F = lambda n, z: ImageFont.truetype(f'{H}/build/fonts/{n}.ttf', z)
def bw(m, lo=2, hi=98, g=.85): a = np.asarray(m.convert('L'), np.float32); l, h = np.percentile(a, [lo, hi]); return Image.fromarray((np.clip((a - l) / (h - l), 0, 1) ** g * 255).astype(np.uint8)).convert('RGB')
def full(k, lo=90, box=None, keep=1):
    """hard-edged alpha: soft shadows go, only the biggest part stays"""
    m = Image.open(f'{C}/{k}_full.png').convert('RGBA'); a = np.asarray(m)[..., 3].astype(np.float32); a = np.clip((a - lo) / (225 - lo), 0, 1)
    if box: b = np.zeros_like(a); b[box[1]:box[3], box[0]:box[2]] = 1; a *= b
    if keep: l, n = ndi.label(a > .1); a *= l == 1 + np.argmax(ndi.sum_labels(np.ones_like(a), l, range(1, n + 1)))
    a = np.where(ndi.binary_fill_holes(a > .5) & (a < .5) & (k in ('barrel', 'sack', 'tower')), 1, a); m.putalpha(Image.fromarray((a * 255).astype(np.uint8))); return m
def stick(k, m, h, e=9):
    m.save(f'{A}/sc_{k}_full.png', compress_level=3); subprocess.check_call([sys.executable, f'{H}/sticker.py', f'{A}/sc_{k}_full.png', f'{IM}/{k}.png', str(h), str(e)]); m.crop(m.getbbox()).save(f'{A}/sc_{k}.png', compress_level=3)
# 1. the real January 1974 press photo, black and white, and its hat layer so 1973 sits behind the reader
g = bw(Image.open(f'{P}/03_gas1973_3.jpg').convert('RGB').crop((170, 25, 1205, 1865)), 3, 99, .72).resize((1080, 1920), Image.LANCZOS); g.save(f'{IM}/gas.jpg', quality=93)
q = Image.new('L', (1280, 1889)); ImageDraw.Draw(q).polygon([(0, 60), (60, 92), (130, 150), (205, 202), (252, 255), (300, 312), (338, 376), (353, 440), (357, 500), (353, 562), (322, 596), (300, 760), (0, 760)], fill=255)
q = q.filter(ImageFilter.GaussianBlur(2.2)).crop((170, 25, 1205, 1865)).resize((1080, 1920), Image.LANCZOS); m = g.convert('RGBA'); m.putalpha(q); m.save(f'{IM}/gashat.png', compress_level=3)
# 2. prints for the newspaper pages
for k, f, b in [('gas', '03_gas1973_1', (40, 60, 1880, 880)), ('wheat', '05_wheatfield_2', (0, 380, 1920, 1236)), ('field', '05_wheatfield_3', (0, 200, 1920, 1056)), ('dry', '02_pivot_saudi_4', (0, 200, 1920, 1056))]: bw(Image.open(f'{P}/{f}.jpg').convert('RGB').crop(b)).save(f'{NW}/{k}.jpg', quality=92)
# 3. cut-outs
stick('ship', full('ship'), 760, 8); stick('wheat', full('wheat', 170), 1200, 9); stick('combine', full('combine'), 620, 8); stick('tower', full('tower', 110, (196, 0, 1232, 1470)), 1300, 7); stick('bread', full('bread', 200), 560, 9)
# the drum and the sack carry other companies' names: cover them with their own surface and print one plain word
rng = np.random.default_rng(3)
def soft(w, h, e=9): w_ = np.zeros((h, w), np.float32); w_[e:-e, e:-e] = 1; return ndi.gaussian_filter(w_, e / 2)[..., None]
def word(m, s, cx, cy, z, c, tex, al=.88):
    w = Image.new('L', m.size); ImageDraw.Draw(w).text((cx, cy), s, font=F('Anton', z), fill=255, anchor='mm'); w = np.asarray(w, np.float32) / 255 * al * tex; a = np.asarray(m).astype(np.float32); a[..., :3] = a[..., :3] * (1 - w[..., None]) + np.array(c, np.float32) * w[..., None]; return Image.fromarray(a.astype(np.uint8), 'RGBA')
b = full('barrel', 90); a = np.asarray(b).astype(np.float32); x0, y0, x1, y1 = 552, 1046, 935, 1240; w = soft(x1 - x0, y1 - y0); l = ndi.gaussian_filter1d(np.median(a[y0:y1, x0 - 26:x0, :3], 1), 9, 0); r = ndi.gaussian_filter1d(np.median(a[y0:y1, x1:x1 + 26, :3], 1), 9, 0); t = np.linspace(0, 1, x1 - x0)[None, :, None]
f = l[:, None] * (1 - t) + r[:, None] * t + ndi.gaussian_filter(rng.normal(0, 9, (y1 - y0, x1 - x0)), 1)[..., None]; a[y0:y1, x0:x1, :3] = a[y0:y1, x0:x1, :3] * (1 - w) + f * w; b = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
stick('barrel', word(b, 'OIL', 742, 1146, 190, (24, 26, 30), 1), 1200, 9)
s = full('sack', 90); a = np.asarray(s).astype(np.float32); x0, y0, x1, y1 = 176, 130, 1300, 2050; src = a[215:430, x0:x1, :3]; hp = src - ndi.gaussian_filter(src, (25, 25, 0)); n = y1 - y0; hp = np.resize(np.concatenate([hp, hp[::-1]]), (n, x1 - x0, 3))
v = a[y0:y1, x0:x1, :3]; base = np.stack([ndi.gaussian_filter(np.asarray(Image.fromarray(ndi.percentile_filter(v[::8, ::8, c], 66, 43)).resize((x1 - x0, n), Image.BILINEAR)), 14) for c in range(3)], 2); w = soft(x1 - x0, n); a[y0:y1, x0:x1, :3] = v * (1 - w) + (base + hp) * w
s = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'); g_ = np.asarray(s.convert('L'), np.float32); tx = np.clip(1 - (g_ - ndi.gaussian_filter(g_, 20)) / 60, .55, 1); stick('sack', word(s, 'WHEAT', 742, 1010, 345, (38, 30, 24), tx), 1200, 10)
# 4. two more prints: the Seattle grain terminal (card) and the sack wall
def card(f, box, w, k): m = Image.open(f'{P}/{f}.jpg').convert('RGB').crop(box); m = m.resize((w, round(m.height * w / m.width)), Image.LANCZOS); m = ImageOps.expand(m, 16, (255, 253, 246)); c = Image.new('RGBA', (m.width + 80, m.height + 90)); s = Image.new('L', c.size); s.paste(120, (44, 54, 44 + m.width, 54 + m.height)); c.putalpha(s.filter(ImageFilter.GaussianBlur(18))); c.paste(m, (36, 36)); c.save(f'{IM}/{k}.png', compress_level=3)
card('06_grainship_1', (0, 150, 1920, 1010), 1000, 'port'); card('09_sack_1', (0, 0, 1920, 1077), 1100, 'sacks')
import json; open(f'{H}/build/imgs.js', 'w').write('window.IMGS=' + json.dumps(sorted(os.listdir(IM))))
