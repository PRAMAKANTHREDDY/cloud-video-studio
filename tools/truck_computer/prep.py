"""prep.py src_dir lines.json : src_dir holds photos (ph_*), backdrops (bg_*), the video card (pg_*) and cut-outs (co_*.png).
Writes build/img, build/imgs.js and build/lines.js."""
import glob, json, os, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); S, L = sys.argv[1:3]; O = f'{H}/build/img'; os.makedirs(O, exist_ok=True)
for f in sorted(glob.glob(f'{S}/*')):
    k, e = os.path.splitext(os.path.basename(f)); im = Image.open(f)
    if k.startswith('co_'): im.convert('RGBA').save(f'{O}/{k}.png')
    else: im.convert('RGB').save(f'{O}/{k}.jpg', quality=94)
open(f'{H}/build/imgs.js', 'w').write('const IMGS=' + json.dumps(sorted(x for x in os.listdir(O) if x[0] != '.')) + ';')
open(f'{H}/build/lines.js', 'w').write('const TL=' + json.dumps(json.load(open(L))) + ';')
