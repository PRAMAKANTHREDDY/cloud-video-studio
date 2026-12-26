"""prep.py src_dir lines.json : src_dir holds the captured stills and pages (fg_*, pg_*), photos (ph_*) and cut-outs (co_*.png).
Writes build/img, build/imgs.js and build/lines.js. Every still also gives a pale blurred backdrop bg_<key>."""
import glob, json, os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps
H = os.path.dirname(os.path.abspath(__file__)); S, L = sys.argv[1:3]; O = f'{H}/build/img'; os.makedirs(O, exist_ok=True)
for f in sorted(glob.glob(f'{S}/*')):
    k, e = os.path.splitext(os.path.basename(f))
    if e.lower() not in ('.png', '.jpg', '.jpeg'): continue
    im = ImageOps.exif_transpose(Image.open(f))
    if k[:3] in ('co_','lg_'): im.convert('RGBA').save(f'{O}/{k}.png'); continue
    im = im.convert('RGB')
    if k.startswith('ph_'): im = ImageOps.autocontrast(im.convert('L'), cutoff=.3).convert('RGB'); im.thumbnail((2200, 2200))
    im.save(f'{O}/{k}.jpg', quality=94)
    if k[:3] in ('fg_', 'ph_'):
        b = ImageOps.fit(im.convert('L'), (540, 960)).filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(112 + v * .5)); b.convert('RGB').resize((1080, 1920), 3).save(f'{O}/bg_{k[3:]}.jpg', quality=88)
open(f'{H}/build/imgs.js', 'w').write('const IMGS=' + json.dumps(sorted(x for x in os.listdir(O) if x[0] != '.')) + ';')
open(f'{H}/build/lines.js', 'w').write('const TL=' + json.dumps(json.load(open(L))) + ';')
