"""Footage frames for the gamer sea lion Short. prep_media.py footage_dir [clips] -> build/clips/*.jpg, clips.json, tracks.js
footage_dir holds v.mp4 (DVIDS 882523, 2160x3840), 1029469.mp4 and 1029467.mp4 (Fleet Week San Diego, 10 Nov 2026, 1920x1080). All public domain.
Every clip is cut at its own pixels: 4K close-ups are 1:1 and landscape clips are shown as a 1:1 square, never enlarged."""
import sys, os, json, subprocess, glob
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
D = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); C = f'{H}/build/clips'; os.makedirs(C, exist_ok=True)
G = 'eq=contrast=1.05:brightness=.02:saturation=1.22:gamma=1.16'; B = 'eq=contrast=1.02:saturation=1.12:gamma=1.12'
FC, SC = 'crop=1200:2133:880:700', 'crop=1200:2133:0:500'
# name: file, start, seconds, crop (source pixels), grade
CL = {'wide': ('v', 0.0, 3.4, 'scale=1200:-2', G), 'flip': ('v', 2.6, 2.2, 'crop=1200:2133:400:1707', G), 'nose': ('v', 6.2, 2.6, FC, G), 'scr': ('v', 4.6, 3.4, SC, G),
      'fa': ('v', 11.4, 3.4, FC, G), 'fb': ('v', 16.2, 6.0, FC, G), 'push': ('v', 8.4, 3.0, None, G), 'fc': ('v', 20.0, 2.4, FC, G), 'q': ('v', 12.0, 4.4, 'scale=1200:-2', G),
      'exit': ('v', 25.1, 4.0, 'scale=1200:-2', G), 'empty': ('v', 26.0, 2.9, 'crop=1080:1100:200:1080', G), 'loop': ('v', 20.6, 4.4, 'scale=1200:-2', G),
      'wave': ('1029469', 65.9, 3.5, 'crop=1200:1080:360:0', B), 'feed': ('1029467', 22.3, 2.1, 'crop=1200:1080:500:0', B.replace('1.12:gamma=1.12', '1.15:gamma=1.3')), 'dol': ('1029467', 38.75, 5.2, 'crop=1200:1080:240:0', B), 'dol2': ('1029467', 44.0, 3.4, 'crop=1200:1080:360:0', B)}
only = sys.argv[2:]; N = json.load(open(f'{H}/build/clips.json')) if only else {}
if only: CL = {k: CL[k] for k in only}
def cut(kv):
    k, (f, s, d, cr, gr) = kv
    for o in glob.glob(f'{C}/{k}_*'): os.remove(o)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(s), '-t', str(d), '-i', f'{D}/{f}.mp4', '-vf', ','.join(x for x in (cr, gr, 'fps=30') if x), '-q:v', '2', f'{C}/{k}_%03d.jpg'], check=True); return k, len(glob.glob(f'{C}/{k}_*.jpg'))
with ThreadPoolExecutor(3) as ex: N |= dict(ex.map(cut, CL.items()))
json.dump(N, open(f'{H}/build/clips.json', 'w')); print(N)
# the blue dot (cyan) and the black fish on the game screen, clip pixels
if not only or 'scr' in only:
    dot, fish = [], []
    for j in range(1, N['scr'] + 1):
        a = np.asarray(Image.open(f'{C}/scr_{j:03d}.jpg').convert('RGB')).astype(int)[260:1010]; r, g, b = a[..., 0], a[..., 1], a[..., 2]
        m = (b > 130) & (g > 120) & (r < 110) & (b - r > 60); y, x = np.nonzero(m); dot.append([round(float(np.median(x))), round(float(np.median(y))) + 260, int(m.sum())] if m.sum() > 150 else None)
    open(f'{H}/build/tracks.js', 'w').write('window.DOT=' + json.dumps(dot)); print(dot[::8])
