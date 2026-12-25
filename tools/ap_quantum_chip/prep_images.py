"""Pictures for scene.html. prep_images.py work_dir : drawn chip angles (chip3d.mjs output in work_dir/c3), portraits and photo cut-outs, photo prints -> build/img + build/imgs.js"""
import os, sys, json, subprocess
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); B = f'{H}/build/img'; W = sys.argv[1]; os.makedirs(B, exist_ok=True)
boxes = {}
for k in ('hero', 'side', 'iso', 'low', 'dia', 'tilt'):          # same crop for the unlit and the lit version, so they cross-fade in place
    a, b = (Image.open(f'{W}/c3/chip_{k}{i}.png') for i in (0, 1)); box = b.getbbox(); a.crop(box).save(f'{B}/chip_{k}0.png', compress_level=3); b.crop(box).save(f'{B}/chip_{k}1.png', compress_level=3)
Image.open(f'{W}/chip.png').convert('RGBA').resize((1100, 1100), Image.LANCZOS).save(f'{B}/chip.png', compress_level=3)
P = json.load(open(f'{H}/pictures.json'))
for k, f in P['prints'].items():                                 # rectangular prints
    im = Image.open(os.path.join(W, f)).convert('RGB'); s = min(1.6, 1800 / im.width); im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS).save(f'{B}/{k}.jpg', quality=93)
for k, (f, h) in P['stickers'].items(): subprocess.run([sys.executable, f'{H}/sticker.py', os.path.join(W, f), f'{B}/{k}.png', str(h), '12'], check=True)
open(f'{H}/build/imgs.js', 'w').write('window.IMGS=' + json.dumps(sorted(os.listdir(B))) + ';\n')
