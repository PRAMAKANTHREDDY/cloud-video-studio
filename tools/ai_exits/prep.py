"""prep.py captures_dir lines.json : turns the captured posts, pages, photos and logos into build/img + build/imgs.js + build/lines.js.
Photos become black and white and are never cropped; posts and pages keep their own look. Each photo also gives a pale blurred backdrop bg_<key>."""
import glob, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps
H = os.path.dirname(os.path.abspath(__file__)); S, L = sys.argv[1:3]; O = f'{H}/build/img'; os.makedirs(O, exist_ok=True)
PHOTO = ('ph_', 'pp_', 'hq_', 'hand_', 'server', 'exam', 'filing', 'empty', 'office')
for f in sorted(glob.glob(f'{S}/**/*', recursive=True)):
    k, e = os.path.splitext(os.path.basename(f)); e = e.lower()
    if e == '.svg':
        subprocess.run(['node', f'{H}/svg.mjs', f, f'{O}/{k}.png'], check=True); continue
    if e not in ('.png', '.jpg', '.jpeg', '.webp'): continue
    im = ImageOps.exif_transpose(Image.open(f)); photo = k.startswith(PHOTO)
    if k.startswith('lg_'): im.convert('RGBA').save(f'{O}/{k}.png'); continue
    im = im.convert('RGB'); im.thumbnail((2000, 2600))
    if k == 'exam_hall_2':  # pupils: everything except the open notebook goes out of focus, so no face can be recognised
        w, h = im.size; m = Image.new('L', (w // 8, h // 8)); ImageDraw.Draw(m).ellipse([int(q) for q in (.03 * w / 8, .70 * h / 8, .29 * w / 8, .87 * h / 8)], fill=255)
        im = Image.composite(im, im.resize((w // 4, h // 4)).filter(ImageFilter.GaussianBlur(4.5)).resize((w, h), 3), m.filter(ImageFilter.GaussianBlur(7)).resize((w, h), 3))
    if photo:
        g = ImageOps.autocontrast(im.convert('L'), cutoff=.5); g = g.point(lambda v: int(255 * (v / 255) ** .68)) if k in ('exam_hall_2', 'empty_chair_2') else g; im = ImageEnhance.Contrast(g).enhance(1.06).convert('RGB')
        b = ImageOps.fit(g, (270, 480)).filter(ImageFilter.GaussianBlur(9)); b = b.point(lambda v: int(150 + v * .38)); b.convert('RGB').resize((1080, 1920), 3).save(f'{O}/bg_{k}.jpg', quality=88)
    im.save(f'{O}/{k}.jpg', quality=93)
open(f'{H}/build/imgs.js', 'w').write('const IMGS=' + json.dumps(sorted(x for x in os.listdir(O) if x[0] != '.')) + ';')
open(f'{H}/build/lines.js', 'w').write('const TL=' + json.dumps(json.load(open(L))) + ';')
