"""Footage frames for the Navy shock test Short. prep_media.py footage_dir [clips] -> build/clips/*.jpg, clips.json
footage_dir holds the DVIDS files (all U.S. Navy, public domain): DOD_108498976 (809308), DOD_108503078 (809581), DOD_108412104 (804233), DOD_108499853 (809395),
x805526 (805526), x978417 (978417, 4K). Every clip keeps its own pixels: panels are 1:1 crops, and only the 4K clip fills the screen."""
import sys, os, json, subprocess, glob
from concurrent.futures import ThreadPoolExecutor
D = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); C = f'{H}/build/clips'; os.makedirs(C, exist_ok=True)
S = 'eq=contrast=1.08:brightness=.02:saturation=1.3'; F = 'eq=contrast=1.1:brightness=.03:saturation=1.35:gamma=1.08'; I = 'eq=contrast=1.05:brightness=.03:saturation=1.2:gamma=1.2'
A, B, V, E, X, K = 'DOD_108498976', 'DOD_108503078', 'DOD_108412104', 'DOD_108499853', 'x805526', 'x978417'
# name: file, start, seconds, crop, grade
CL = {'hero': (A, 8.4, 4.2, 'crop=1160:1080:660:0', S), 'rise': (A, 4.6, 4.2, 'crop=1160:1080:660:0', S), 'mist': (A, 17.2, 5.0, 'crop=1160:1080:600:0', S),
      'calm': (X, 36.4, 4.2, None, S), 'side': (E, 39.15, 4.1, None, S), 'one': (E, 14.65, 3.8, None, S), 'two': (E, 22.9, 2.7, None, S),
      'brid': (E, 27.0, 4.4, None, I), 'brid1': (E, 0.0, 2.2, None, I), 'fire': (E, 43.70, 2.9, None, I), 'first': (V, 12.6, 4.4, 'crop=1160:1080:440:0', F),
      'sea': (B, 0.2, 5.0, 'crop=608:1080:900:0,scale=1080:1920', S), 'deck': (K, 13.4, 3.4, 'scale=-2:1920,crop=1140:1920:1150:0', S), 'tower': (K, 80.6, 4.0, 'scale=-2:1920,crop=1140:1920:1240:0', S),
      'crew': (K, 31.5, 4.2, 'scale=-2:1920,crop=1140:1920:2000:0', S)}
only = sys.argv[2:]; N = json.load(open(f'{H}/build/clips.json')) if only else {}
if only: CL = {k: CL[k] for k in only}
def cut(kv):
    k, (f, s, d, cr, gr) = kv
    for o in glob.glob(f'{C}/{k}_*'): os.remove(o)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(s), '-t', str(d), '-i', f'{D}/{f}.mp4', '-vf', ','.join(x for x in (cr, gr, 'fps=30') if x), '-q:v', '2', f'{C}/{k}_%03d.jpg'], check=True); return k, len(glob.glob(f'{C}/{k}_*.jpg'))
with ThreadPoolExecutor(3) as ex: N |= dict(ex.map(cut, CL.items()))
json.dump(N, open(f'{H}/build/clips.json', 'w')); print(N)
