"""Footage frames and map levels for the Cooler Short. prep_media.py footage_dir [clips|map] -> build/clips/*.jpg, build/img/map*.jpg
All footage is public domain (DVIDS): coo = 939855 the rescue, h939542 / h939739 inside Hurricane Milton, and file video n314240 VHF radios, n650976 EPIRBs, n938214 a Clearwater helicopter rescue.
Storm: NASA GIBS, VIIRS true colour from the Suomi NPP satellite, 9 Oct 2024 (public domain).
Map: Sentinel-2 cloudless 2016 by EOX (CC BY 4.0, contains modified Copernicus Sentinel data 2016)."""
import sys, os, math, json, subprocess, io, glob
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
D = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); C = f'{H}/build/clips'; M = f'{H}/build/img'; what = sys.argv[2:] or ['clips', 'map', 'storm']
os.makedirs(C, exist_ok=True); os.makedirs(M, exist_ok=True)
SH = 'unsharp=5:5:.6:5:5:0'; G = 'eq=contrast=1.1:brightness=.02:saturation=1.3'
# name: file, start, seconds, filters
CL = {'cool': ('coo', 2.4, 17.6, f'scale=2560:1440:flags=lanczos,{SH},{G}'),
      'eye': ('h939542', 21, 9, 'crop=800:1080:330:0,scale=1422:1920:flags=lanczos,eq=contrast=1.25:brightness=.02:saturation=1.35'),
      'dark': ('h939739', 40, 8, 'crop=520:720:120:0,scale=1387:1920:flags=lanczos,eq=contrast=1.35:brightness=-.05,colorbalance=rs=-.12:bs=.16:rm=-.08:bm=.1'),
      'hail': ('n314240', 59.2, 2.6, f'scale=1280:720:flags=lanczos,{SH}'), 'vest': ('n314240', 49.2, 3.2, f'scale=1280:720:flags=lanczos,{SH}'),
      'spk': ('n314240', 53.4, 4, f'scale=1280:720:flags=lanczos,{SH}'),
      'beac': ('n650976', 0.7, 1.3, f'crop=460:720:300:0,scale=1226:1920:flags=lanczos,{SH}'),
      'first': ('n938214', 17.2, 4, 'scale=1080:1920:flags=lanczos,eq=contrast=1.08:brightness=.05:saturation=1.2')}
def cut(it):
    k, (f, s, d, vf) = it
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(s), '-t', str(d), '-i', f'{D}/{f}.mp4', '-vf', vf + ',fps=30', '-q:v', '3', f'{C}/{k}_%03d.jpg'], check=True); return k, len(glob.glob(f'{C}/{k}_*.jpg'))
if 'clips' in what:
    with ThreadPoolExecutor(3) as p: N = dict(p.map(cut, CL.items()))
    json.dump(N, open(f'{H}/build/clips.json', 'w')); print(N)
LAT, LON = 27.55, -82.95; W0, H0 = 1240, 2200
EOX = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'
NASA = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_SNPP_CorrectedReflectance_TrueColor/default/2024-10-09/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg'
def tile(a):
    u, z, x, y = a; return Image.open(io.BytesIO(subprocess.run(['curl', '-sf', '--retry', '3', '-m', '30', u.format(z=z, x=x, y=y)], capture_output=True, check=True).stdout)).convert('RGB')
for u, z, name in [(EOX, z, f'map{z}') for z in (5, 7, 9) if 'map' in what] + [(NASA, z, f'sat{z}') for z in (7,) if 'storm' in what]:
    n = 256 * 2 ** z; px = (LON + 180) / 360 * n; r = math.radians(LAT); py = (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * n
    x0, y0 = int(px - W0 / 2), int(py - H0 / 2); o = Image.new('RGB', (W0, H0)); T = [(u, z, tx, ty) for ty in range(y0 // 256, (y0 + H0) // 256 + 1) for tx in range(x0 // 256, (x0 + W0) // 256 + 1)]
    with ThreadPoolExecutor(8) as p:
        for (_, _, tx, ty), im in zip(T, p.map(tile, T)): o.paste(im, (tx * 256 - x0, ty * 256 - y0))
    o.save(f'{M}/{name}.jpg', quality=92)
