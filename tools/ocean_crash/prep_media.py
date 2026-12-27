"""Footage frames and map levels for the ocean crash Short. prep_media.py footage_dir -> build/clips/*.jpg, build/img/map*.jpg, sky.jpg
footage_dir holds p.mp4 (DVIDS 1006722, 920th Rescue Wing, 12 May 2026, public domain).
Map: Sentinel-2 cloudless 2016 by EOX (CC BY 4.0, contains modified Copernicus Sentinel data 2016)."""
import sys, os, math, json, subprocess, io, glob
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
D = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); C = f'{H}/build/clips'; M = f'{H}/build/img'
os.makedirs(C, exist_ok=True); os.makedirs(M, exist_ok=True)
G = 'eq=contrast=1.06:brightness=.01:saturation=1.2'
# name: start, seconds, crop w:h:x:y (portrait), all at real speed and 30 fps
CL = {'raft': (28.25, 2.9, None, 'eq=contrast=1.12:brightness=-.04:saturation=1.05'), 'top': (50.25, 4.6, None, G), 'scan': (23.45, 4.7, None, 'eq=contrast=1.12:brightness=-.05:saturation=1.1'),
      'drop': (8.2, 9.8, '608:1080:660:0', 'eq=contrast=1.05:brightness=.03:saturation=1.25:gamma=1.12'), 'heli': (36.5, 8.4, None, 'eq=contrast=1.12:brightness=-.05:saturation=1.25'),
      'both': (60.0, 5.3, None, G), 'lift': (70.55, 6.3, None, 'eq=contrast=1.08:brightness=.05:saturation=1.3:gamma=1.1')}
only = sys.argv[2:]; N = json.load(open(f'{H}/build/clips.json')) if only else {}
if only: CL = {k: CL[k] for k in only}
for k in CL:
    for f in glob.glob(f'{C}/{k}_*'): os.remove(f)
def cut(kv):
    k, (s, d, cr, gr) = kv
    vf = ','.join(x for x in (f'crop={cr}' if cr else 'crop=1180:1080:370:0' if k == 'both' else '', 'scale=1080:1920:flags=lanczos:force_original_aspect_ratio=increase,crop=1080:1920' if cr else 'scale=-2:1920:flags=lanczos', gr, 'fps=30') if x)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(s), '-t', str(d), '-i', f'{D}/p.mp4', '-vf', vf, '-q:v', '3', f'{C}/{k}_%03d.jpg'], check=True); return k, len(glob.glob(f'{C}/{k}_*.jpg'))
with ThreadPoolExecutor(3) as ex: N |= dict(ex.map(cut, CL.items()))
json.dump(N, open(f'{H}/build/clips.json', 'w')); print(N)
if only: sys.exit()
LAT, LON = 27.3, -78.9; W0, H0 = 1240, 2200
def tile(z, x, y):
    return Image.open(io.BytesIO(subprocess.run(['curl', '-sf', '--retry', '3', '-m', '30', f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'], capture_output=True, check=True).stdout)).convert('RGB')
def proj(z, lat, lon): n = 256 * 2 ** z; r = math.radians(lat); return (lon + 180) / 360 * n, (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * n
for z in (6, 7, 8, 9):
    px, py = proj(z, LAT, LON); x0, y0 = int(px - W0 / 2), int(py - H0 / 2); o = Image.new('RGB', (W0, H0))
    q = [(tx, ty) for ty in range(y0 // 256, (y0 + H0) // 256 + 1) for tx in range(x0 // 256, (x0 + W0) // 256 + 1)]
    with ThreadPoolExecutor(6) as ex:
        for (tx, ty), im in zip(q, ex.map(lambda a: tile(z, *a), q)): o.paste(im, (tx * 256 - x0, ty * 256 - y0))
    o.save(f'{M}/map{z}.jpg', quality=92)
