"""prep_photos.py media_dir cut_dir : photo graphics for the Kalpasar Short (credits in videos/kalpasar/credits.txt).
media_dir/<run>/full/<id>.jpg = photos from the media-candidates workflow; cut_dir/<id>_full.png = isnet cut-outs on the photo canvas.
Writes build/img (stickers, full-frame photos), build/imgs.js and assets/cutouts/kp_*.png (+ _full) for the gate."""
import sys, os, glob, json, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from scipy import ndimage as ndi
H = os.path.dirname(os.path.abspath(__file__)); M, C = sys.argv[1:3]; IM, A = f'{H}/build/img', f'{H}/../../assets/cutouts'; os.makedirs(IM, exist_ok=True)
RUN = {'CA1': '52135002321'}                                 # ids repeat between runs: the newest run counts, except these
src = lambda k: ImageOps.exif_transpose(Image.open(f'{M}/{RUN[k]}/full/{k}.jpg' if k in RUN else sorted(glob.glob(f'{M}/*/full/{k}.jpg'))[-1])).convert('RGB')
def poly(size, pts, s=1.): m = Image.new('L', size); ImageDraw.Draw(m).polygon([(x * s, y * s) for x, y in pts], fill=255); return np.asarray(m.filter(ImageFilter.GaussianBlur(1.6)), np.float32) / 255
def full(k, lo=90, box=None, add=None, only=None, cut=None, keep=1, fill=False):
    """hard-edged alpha; box = part of the photo to keep (x0,y0,x1,y1), add = outline drawn by hand where the model missed a part, only = outline that replaces the model"""
    if only: m = src(k).convert('RGBA'); a = poly(m.size, *only)
    else:
        m = Image.open(f'{C}/{k}_full.png').convert('RGBA'); a = np.clip((np.asarray(m)[..., 3].astype(np.float32) - lo) / (225 - lo), 0, 1); o = src(k)
        if add: a = np.maximum(a, poly(m.size, *add)); m = o.convert('RGBA')
    if box: b = np.zeros_like(a); b[box[1]:box[3], box[0]:box[2]] = 1; a = a * b
    if cut: a = a * (1 - poly(m.size, cut))                        # outline of a neighbour or a railing to take out
    if keep: l, n = ndi.label(a > .1); a = a * (l == 1 + np.argmax(ndi.sum_labels(np.ones_like(a), l, range(1, n + 1))))
    if fill: a = np.where(ndi.binary_fill_holes(a > .5) & (a < .98), 1, a); m = src(k).convert('RGBA')
    m.putalpha(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))); return m
def stick(n, m, h, e=10):
    m.save(f'{A}/kp_{n}_full.png', compress_level=3); subprocess.check_call([sys.executable, f'{H}/sticker.py', f'{A}/kp_{n}_full.png', f'{IM}/{n}.png', str(h), str(e)]); m.crop(m.getbbox()).save(f'{A}/kp_{n}.png', compress_level=3)
def photo(n, k, box=None, w=1400, q=92, f=lambda a: a): a = src(k); a = a.crop(box) if box else a; a = f(a.resize((w, round(a.height * w / a.width)), Image.LANCZOS)); a.save(f'{IM}/{n}.jpg', quality=q); print(n, a.size)
def lift(g=.8, sat=1.15): return lambda a: Image.fromarray((np.clip((lambda x: x.mean(-1, keepdims=True) + (x - x.mean(-1, keepdims=True)) * sat)((np.asarray(a, np.float32) / 255) ** g), 0, 1) * 255).astype(np.uint8))
T = 1920 / 740
def kesh(): src('K1').crop((0, 40, 400, 300)).resize((1200, 780), Image.LANCZOS).filter(ImageFilter.UnsharpMask(3, 90, 2)).save(f'{IM}/kesh.jpg', quality=90)
def farm():                                                   # her whole photo, so the green field lines up with the cut-out in scene.html
    a = lift(.92)(src('FA2')); a.save(f'{IM}/green.jpg', quality=92); m = Image.open(f'{A}/kp_farmer_full.png'); ys, xs = np.nonzero(np.asarray(m)[..., 3] > 60)
    open(f'{H}/build/farm.js', 'w').write('window.FARM=' + json.dumps({'box': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], 'size': a.size, 'pad': 71, 'h': 1300}))
JOBS = {
 'modi1': lambda: stick('modi1', full('MP3', fill=True), 1400, 12),
 'farmer': lambda: stick('farmer', full('FA2', 120, fill=True), 1300, 11),
 'modi2': lambda: stick('modi2', full('MN6', 110, cut=[(1090 + (x - 500) / .4447, 150 + y / .4447) for x, y in [(655, 60), (664, 104), (669, 116), (675, 140), (680, 190), (681, 260), (680, 335), (690, 352), (690, 640), (720, 640), (720, 60)]], fill=False), 1500, 11),
 'pair': lambda: stick('pair', full('MH2', fill=True), 1000, 10),
 'modi3': lambda: stick('modi3', full('MW3', 130, box=(150, 300, 1500, 2940), cut=[(150 + (x - 1000) / .2268, 300 + y / .2268) for x, y in [(1228, 420), (1262, 408), (1320, 380), (1320, 660), (1197, 660), (1199, 590), (1206, 530), (1216, 480)]]), 1500, 11),
 'boat': lambda: stick('boat', full('FB4', 110, box=(640, 380, 1480, 900)), 520, 9),
 'car': lambda: stick('car', full('CA1', 130), 520, 9),
 'train': lambda: stick('train', full('TW1', only=([(55,235),(60,205),(85,150),(125,138),(160,125),(158,103),(183,102),(190,112),(240,116),(250,128),(330,150),(464,173),(464,264),(330,302),(225,333),(195,346),(130,363),(90,363),(70,338),(50,335),(33,320),(31,295),(45,285),(60,285),(56,262)], T)), 800, 9),
 'exc': lambda: stick('exc', full('EX2', 100, add=([(380,318),(430,340),(642,362),(628,424),(405,418),(300,406),(298,376),(400,346)], T)), 720, 9),
 'bldg': lambda: stick('bldg', full('BU1', only=([(827,14),(1088,32),(1086,60),(1084,385),(828,388)], 2250 / 500) if 0 else ([(77,14),(338,36),(336,62),(334,386),(79,388)], 2250 / 500)), 1300, 8),
 'photos': lambda: (farm(), photo('dry', 'DR2', (0, 0, 1920, 2560), 1200, f=lift(.72, 1.3)), photo('dam1', 'MD1', w=1920, f=lift(.92)), photo('afs', 'AS1', (300, 250, 1700, 2650), 1200, f=lift(.8, 1.25)),
     photo('silt', 'GK2', (300, 0, 1920, 1160), 1000, f=lift(.75, 1.3)), photo('fish', 'HI2', (60, 60, 1860, 1380), 1000), photo('boats', 'FB5', (160, 200, 1920, 1420), 1100, f=lift(.85, 1.2)), photo('flagb', 'BL1', w=1077), photo('gk', 'GK1', w=1000), kesh()),
 'note': lambda: Image.open(f'{M}/52137581414/full/RU2.jpg').convert('RGB').resize((620, 260), Image.LANCZOS).save(f'{IM}/note.jpg', quality=90),
 'old': lambda: [(__import__('shutil').copy(f'{A}/{a}_full.png', f'{A}/kp_{n}_full.png') if os.path.exists(f'{A}/{a}_full.png') else None, subprocess.check_call([sys.executable, f'{H}/sticker.py', f'{A}/{a}.png', f'{IM}/{n}.png', str(h), '9']), __import__('shutil').copy(f'{A}/{a}.png', f'{A}/kp_{n}.png')) for a, n, h in (('peq_charminar', 'char', 1300), ('c27_rupees', 'rupee', 1200))],
}
for n in (sys.argv[3:] or JOBS): JOBS[n]()
open(f'{H}/build/imgs.js', 'w').write('window.IMGS=' + json.dumps(sorted(os.listdir(IM))))
