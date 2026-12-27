"""prep.py src_dir lines.json : src_dir holds the captured pages (pg_*), photos (fg_*, ph_*) and cut-outs (co_*.png).
Writes build/img, build/imgs.js and build/lines.js. Every fg_ photo also gives a pale blurred backdrop bg_<key>."""
import glob, json, os, sys
from PIL import Image, ImageFilter, ImageOps
H = os.path.dirname(os.path.abspath(__file__)); S, L = sys.argv[1:3]; O = f'{H}/build/img'; os.makedirs(O, exist_ok=True)
for f in sorted(glob.glob(f'{S}/*')):
    k, e = os.path.splitext(os.path.basename(f))
    if k[:3] not in ('co_', 'pg_', 'fg_', 'ph_'): continue
    im = ImageOps.exif_transpose(Image.open(f))
    if k.startswith('co_'): im = im.convert('RGBA'); im.thumbnail((1300, 1800)); im.save(f'{O}/{k}.png'); continue
    im = im.convert('RGB'); im.thumbnail((2600, 2600)); im.save(f'{O}/{k}.jpg', quality=94)
    if k[:3] == 'fg_':
        b = ImageOps.fit(im, (270, 480)).filter(ImageFilter.GaussianBlur(12)); g = ImageOps.grayscale(b).convert('RGB'); b = Image.blend(g, b, .55).point(lambda v: int(168 + v * .34)); b.resize((1080, 1920), 3).save(f'{O}/bg_{k[3:]}.jpg', quality=90)
open(f'{H}/build/imgs.js', 'w').write('const IMGS=' + json.dumps(sorted(x for x in os.listdir(O) if x[0] != '.')) + ';')
open(f'{H}/build/lines.js', 'w').write('const TL=' + json.dumps(json.load(open(L))) + ';')
