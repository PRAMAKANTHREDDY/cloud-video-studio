"""Cut-outs -> stickers for scene.html. prep_images.py cut_dir [key ...] : cut_dir/<src>_full.png (rembg output on the photo canvas)
-> build/img/<key>.png, build/imgs.js and the copies assets/cutouts/cm_<key>.png + _full.png that the gate checks.
pictures.json: h = sticker height, src = other file name (@name = already in assets/cutouts), poly = part of the photo to keep (0..1), solid 0 = keep holes."""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); C = sys.argv[1]; only = sys.argv[2:]; B = f'{H}/build/img'; A = f'{H}/../../assets/cutouts'; os.makedirs(B, exist_ok=True)
for k, o in json.load(open(f'{H}/pictures.json')).items():
    s = o.get('src', k); f = f'{A}/{s[1:]}_full.png' if s[0] == '@' else f'{C}/{s}_full.png'
    if (only and k not in only) or not os.path.exists(f): print('skip', k); continue
    m = Image.open(f).convert('RGBA'); a = np.asarray(m)[..., 3].copy()
    if 'poly' in o: p = Image.new('L', m.size); ImageDraw.Draw(p).polygon([(x * m.width, y * m.height) for x, y in o['poly']], fill=1); a = a * np.asarray(p)
    a[a < o.get('cut', 110)] = 0; on = nd.binary_opening(a > 0, iterations=3); l, n = nd.label(on); z = nd.sum(on, l, range(1, n + 1)); on = nd.binary_dilation(l == 1 + int(np.argmax(z)), iterations=4) & (a > 0)
    if o.get('solid', 1): on = nd.binary_fill_holes(on); a[on] = 255
    a[~on] = 0; a = np.minimum(a, np.asarray(Image.fromarray((nd.binary_erosion(on, iterations=1, border_value=1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8))))
    m.putalpha(Image.fromarray(a)); m.save(f'{A}/cm_{k}_full.png', compress_level=3); subprocess.run([sys.executable, f'{H}/sticker.py', f'{A}/cm_{k}_full.png', f'{B}/{k}.png', str(o['h']), '10'], check=True)
    ys, xs = np.nonzero(a > 60); m.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)).save(f'{A}/cm_{k}.png', compress_level=3)
import shutil; shutil.copy(f'{A}/cm_trawler.jpg', f'{B}/trawler.jpg')   # full-frame file photo, boat name blurred
open(f'{H}/build/imgs.js', 'w').write('window.IMGS=' + json.dumps(sorted(os.listdir(B))))
