"""clip.py film.mp4 lines.json : short moving pieces of Figure's own lab film for the opening and the closing shot (muted, credited on screen).
hk_####.jpg = the robots at the sinks, hf_####.png = the same frames with the lab wall opened up so "400" stands behind the robots, bw_####.jpg = the robot with the bowl.
The closing shot ends on the frame just before the opening one, so the Short loops."""
import json, os, subprocess, sys, tempfile, glob
import numpy as np
from PIL import Image, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); O = f'{H}/build/img'; F, L = sys.argv[1:3]
c = json.loads(subprocess.run(['node', f'{H}/cuts.mjs'], capture_output=True, text=True, check=True).stdout); cuts = c['cuts'] + [c['T']]
HOOK0, BOWL0 = float(sys.argv[3]) if len(sys.argv) > 3 else 158.65, float(sys.argv[4]) if len(sys.argv) > 4 else 105.8
pre = round((cuts[-1] - cuts[-2]) * 30); a = round(cuts[1] * 30) + 2; b = round((cuts[2] - cuts[1]) * 30) + 2
for k in glob.glob(f'{O}/hk_*') + glob.glob(f'{O}/hf_*') + glob.glob(f'{O}/bw_*'): os.remove(k)
def grab(t, n, x, w, name):
    d = tempfile.mkdtemp(); subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', F, '-vf', f'fps=30,crop={w}:1080:{x}:0', '-frames:v', str(n), '-q:v', '2', f'{d}/%04d.jpg'], check=True)
    fs = sorted(glob.glob(f'{d}/*.jpg')); print(name, len(fs), 'of', n)
    for i, f in enumerate(fs):
        im = Image.open(f).convert('RGB'); im.save(f'{O}/{name}_{i:04d}.jpg', quality=93)
        if name == 'hk':
            g = np.asarray(im.convert('L')).astype(np.int16); y = np.arange(g.shape[0])[:, None]; wall = (g > 196) & (g < 246) & (y > 62) & (y < 322)
            m = Image.fromarray((~wall * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(.7)); im.putalpha(m); im.crop((0, 0, w, 330)).save(f'{O}/hf_{i:04d}.png', compress_level=1)
grab(HOOK0 - pre / 30, pre + a, 640, 640, 'hk'); grab(BOWL0, b, 1000, 640, 'bw')
imgs = sorted(x for x in os.listdir(O) if x[0] != '.'); open(f'{H}/build/imgs.js', 'w').write('const IMGS=' + json.dumps(imgs) + ';'); open(f'{H}/build/clip.js', 'w').write(f'const CLIP={{pre:{pre}}};')
