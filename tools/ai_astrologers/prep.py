"""prep.py work_dir : pictures for the AI astrologers Short (credits in delivery.py).
work_dir/src/<id>.jpg = photos from the media-candidates workflow, work_dir/cut/<id>_full.png = isnet cut-outs, work_dir/pg = page captures, work_dir/lines.json = word times.
Writes build/img, build/data.js and assets/cutouts/aa_*.png (+ _full) for the gate."""
import json, os, re, shutil, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
H = os.path.dirname(os.path.abspath(__file__)); O = sys.argv[1]; IM, A = f'{H}/build/img', f'{H}/../../assets/cutouts'; shutil.rmtree(IM, ignore_errors=True); os.makedirs(IM)
src = lambda k: Image.open(f'{O}/src/{k}.jpg').convert('RGB')
def mask(size, pts=None, circ=None, blur=1.4):
    m = Image.new('L', size); d = ImageDraw.Draw(m)
    if pts: d.polygon([tuple(p) for p in pts], fill=255)
    else: x, y, r = circ; d.ellipse((x - r, y - r, x + r, y + r), fill=255)
    return m.filter(ImageFilter.GaussianBlur(blur))
def withmask(im, m): im = im.convert('RGBA'); im.putalpha(m); return im
def stick(n, m, h, e=10):
    m.save(f'{A}/aa_{n}_full.png', compress_level=3); m.crop(m.getbbox()).save(f'{A}/aa_{n}.png', compress_level=3)
    subprocess.check_call([sys.executable, f'{H}/sticker.py', f'{A}/aa_{n}_full.png', f'{IM}/{n}.png', str(h), str(e)], stdout=subprocess.DEVNULL)
cut = lambda k: Image.open(f'{O}/cut/{k}_full.png').convert('RGBA')
for n, k, h, e in (('ball', 'cball', 1050, 11), ('bld', 'bld', 1000, 9), ('clock', 'clock3', 1150, 10), ('sage', 'c4', 1100, 9), ('sco', 'z_sco', 1200, 9), ('crab', 'z_can', 1000, 9), ('leo', 'z_leo', 1000, 9)): stick(n, cut(k), h, e)
alt = cut('alt2'); stick('altman', alt.crop((0, 0, alt.width, 2190)), 1500, 12)
# candle: outline by hand (the model lost the edge in the bright wax), flame kept apart so it can move
c = src('c2'); P = lambda q: [((x - 968) * 2.592, y * 2.592) for x, y in q]
body = [(1254,610),(1258,574),(1275,566),(1292,578),(1302,594),(1328,584),(1350,572),(1385,549),(1405,543),(1430,551),(1438,566),(1426,602),(1397,655),(1373,700),(1368,760),(1380,815),(1403,880),(1419,925),(1413,962),(1400,990),(1211,990),(1213,930),(1230,860),(1255,800),(1277,748),(1270,700),(1257,645)]
flame = [(1330,584),(1314,552),(1308,490),(1316,400),(1321,330),(1328,260),(1340,205),(1349,183),(1358,205),(1370,260),(1379,330),(1385,400),(1389,480),(1387,535),(1368,572),(1348,590)]
stick('candle', withmask(c, mask(c.size, P(body))), 1000, 10)
f = withmask(c, mask(c.size, P(flame), blur=9)); f.crop(f.getbbox()).save(f'{IM}/flame.png')
# two gears from one old loom photo
g, ga = src('c6'), cut('c6').getchannel('A')
for n, (x, y, r), hub in (('gear1', (1209, 571, 456), 0), ('gear2', (1230, 1428, 410), 1)):
    m = np.asarray(mask(g.size, circ=(x, y, r)), np.float32) / 255; yy, xx = np.mgrid[:g.height, :g.width]; d = np.hypot(xx - x, yy - y)
    if not hub: m = m * np.where((d > r * .8) | (d < r * .27), 1, np.asarray(ga, np.float32) / 255)
    q = withmask(g, Image.fromarray((m * 255).astype(np.uint8))).crop((x - r - 4, y - r - 4, x + r + 4, y + r + 4)); q.save(f'{A}/aa_{n}.png'); q.save(f'{IM}/{n}.png')
l = src('logo'); stick('lens', withmask(l, mask(l.size, circ=(943, 607, 400))), 620, 10)
for n, k, h in (('rupee', 'c27_rupees', 1200), ('dollar', 'grok_dollars', 420)):
    subprocess.check_call([sys.executable, f'{H}/sticker.py', f'{A}/{k}.png', f'{IM}/{n}.png', str(h), '9'], stdout=subprocess.DEVNULL)
for z in 'aqu ari can cap gem leo lib pis sag sco tau vir'.split(): i = src('z_' + z); i.thumbnail((900, 900), Image.LANCZOS); i.save(f'{IM}/z_{z}.jpg', quality=91)
i = src('meet'); i = i.resize((3000, 2000), Image.LANCZOS); i.save(f'{IM}/meet.jpg', quality=90)
# star charts: pale paper (0-3) and an indigo night print of the same engraving
for n in range(4):
    i = src(f'cel{n}').resize((2400, round(2400 * src(f'cel{n}').height / 1920)), Image.LANCZOS); a = np.asarray(i, np.float32) / 255
    if n in (1,): Image.fromarray((a ** .85 * 255).astype(np.uint8)).save(f'{IM}/full{n}.jpg', quality=90)
    p = 1 - (1 - a) * .42; p = p * np.array([1, .985, .945]); Image.fromarray((np.clip(p, 0, 1) * 255).astype(np.uint8)).save(f'{IM}/pale{n}.jpg', quality=88)
    y = a.mean(-1, keepdims=True); y = np.clip((y - .1) / .8, 0, 1); k = (1 - y) ** 1.1; q = np.array([.15, .185, .43]) * (1 - k * .75) + np.array([.83, .66, .36]) * k * .75; Image.fromarray((np.clip(q, 0, 1) * 255).astype(np.uint8)).save(f'{IM}/night{n}.jpg', quality=88)
for k in 'ibt_head ibt_mins ibt_fire ibt_fake ibt_witch fut_cause'.split():
    i = Image.open(f'{O}/pg/pg_{k}.png').convert('RGB')
    if k == 'ibt_head': i = i.crop((0, 30, 1440, 372))
    i.save(f'{IM}/pg_{k}.png')
M = open(f'{H}/../robot_teachers/build/map.js').read() if os.path.exists(f'{H}/../robot_teachers/build/map.js') else ''
open(f'{H}/build/data.js', 'w').write('window.TL=' + open(f'{O}/lines.json').read() + ';\nwindow.IMGS=' + json.dumps(sorted(os.listdir(IM))) + ';\n' + M)
print(len(os.listdir(IM)), 'pictures')
