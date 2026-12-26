"""prep.py media_dir lines.json boxes.json : turns the captured pages and photos into build/img + build/imgs.js + build/lines.js (line times and the marker boxes from capture.mjs).
Photos become black and white and are never cropped; posts and pages keep their own look. Each photo also gives a pale blurred backdrop bg_<key>."""
import glob, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps
H = os.path.dirname(os.path.abspath(__file__)); S, L, B = sys.argv[1:4]; O = f'{H}/build/img'; os.makedirs(O, exist_ok=True)
PHOTO = ('ph_', 'pp_', 'hq_', 'hand_', 'server')
for f in sorted(glob.glob(f'{S}/**/*', recursive=True)):
    k, e = os.path.splitext(os.path.basename(f)); e = e.lower()
    if e == '.svg':
        subprocess.run(['node', f'{H}/svg.mjs', f, f'{O}/{k}.png'], check=True); continue
    if e not in ('.png', '.jpg', '.jpeg', '.webp'): continue
    im = ImageOps.exif_transpose(Image.open(f)); photo = k.startswith(PHOTO)
    if k.startswith('lg_'): im.convert('RGBA').save(f'{O}/{k}.png'); continue
    im = im.convert('RGB'); im.thumbnail((2000, 2600))
    if photo:
        g = ImageOps.autocontrast(im.convert('L'), cutoff=.5); im = ImageEnhance.Contrast(g).enhance(1.06).convert('RGB')
        b = ImageOps.fit(g, (540, 960)).filter(ImageFilter.GaussianBlur(6)); b = b.point(lambda v: int(118 + v * .48)); b.convert('RGB').resize((1080, 1920), 3).save(f'{O}/bg_{k}.jpg', quality=88)
    im.save(f'{O}/{k}.jpg', quality=93)
open(f'{H}/build/imgs.js', 'w').write('const IMGS=' + json.dumps(sorted(x for x in os.listdir(O) if x[0] != '.')) + ';')
open(f'{H}/build/lines.js', 'w').write('const TL=' + json.dumps(json.load(open(L))) + ';const BX=' + json.dumps(json.load(open(B))) + ';')
