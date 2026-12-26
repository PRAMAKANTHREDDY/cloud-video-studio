"""Footage frames and map levels for the Yacht Short. prep_media.py footage_dir -> build/clips/*.jpg, build/img/map*.jpg
footage_dir holds col.mp4 (DVIDS 872430) and x909520.mp4 (DVIDS 909520), both public domain U.S. Coast Guard video.
Map: Sentinel-2 cloudless 2016 by EOX (CC BY 4.0, contains modified Copernicus Sentinel data 2016)."""
import sys, os, math, json, subprocess, io, glob
from PIL import Image
D = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); C = f'{H}/build/clips'; M = f'{H}/build/img'
os.makedirs(C, exist_ok=True); os.makedirs(M, exist_ok=True)
G = 'eq=contrast=1.08:brightness=.03:saturation=1.22:gamma=1.06'
# name: file, start, seconds, crop, output size
CL = {'wave': ('x909520', 21.2, 12.2, None, '1080:1920'), 'swim': ('x909520', 0, 5.4, None, '1080:1920'),
      'crew': ('col', 0, 2.6, '608:1080:150:0', '1080:1920'), 'surf': ('col', 2.7, 4.4, '608:1080:560:0', '1080:1920'),
      'down': ('col', 7.25, 3.4, '608:1080:270:0', '1080:1920'), 'up': ('col', 27.0, 7.0, '608:1080:600:0', '1080:1920'),
      'cabin': ('col', 34.6, 4.8, '608:1080:1000:0', '1080:1920'), 'land': ('col', 39.6, .3, '608:1080:656:0', '1080:1920')}
for f in glob.glob(f'{C}/*'): os.remove(f)
N = {}
for k, (f, s, d, cr, sz) in CL.items():
    vf = ','.join(x for x in (f'crop={cr}' if cr else '', f'scale={sz}:flags=lanczos', G, 'fps=30') if x)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(s), '-t', str(d), '-i', f'{D}/{f}.mp4', '-vf', vf, '-q:v', '3', f'{C}/{k}_%03d.jpg'], check=True); N[k] = len(glob.glob(f'{C}/{k}_*.jpg'))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '41.8', '-i', f'{D}/col.mp4', '-frames:v', '1', '-vf', f'crop=1440:1080:240:0,{G}', '-q:v', '2', f'{M}/crewpic.jpg'], check=True)
json.dump(N, open(f'{H}/build/clips.json', 'w')); print(N)
LAT, LON = 46.245, -124.055; W0, H0 = 1240, 2200
def tile(z, x, y):
    return Image.open(io.BytesIO(subprocess.run(['curl', '-sf', '--retry', '3', '-m', '30', f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'], capture_output=True, check=True).stdout)).convert('RGB')
for z in (5, 7, 9, 11, 12):
    n = 256 * 2 ** z; px = (LON + 180) / 360 * n; r = math.radians(LAT); py = (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * n
    x0, y0 = int(px - W0 / 2), int(py - H0 / 2); o = Image.new('RGB', (W0, H0))
    for ty in range(y0 // 256, (y0 + H0) // 256 + 1):
        for tx in range(x0 // 256, (x0 + W0) // 256 + 1):
            if 0 <= ty < 2 ** z: o.paste(tile(z, tx % 2 ** z, ty), (tx * 256 - x0, ty * 256 - y0))
    o.save(f'{M}/map{z}.jpg', quality=92)
# the rescued man is never shown clearly: his face is blurred in the landing photo and in the hoist shot he is seen from above
from PIL import ImageDraw, ImageFilter
m = Image.open(f'{C}/land_005.jpg').convert('RGB')
for n, blur in (('land', 13), ('landq', 30)):
    k = Image.new('L', m.size); ImageDraw.Draw(k).ellipse((240, 512, 330, 634), fill=255); k = k.filter(ImageFilter.GaussianBlur(7))
    Image.composite(m.filter(ImageFilter.GaussianBlur(blur)), m, k).save(f'{M}/{n}.jpg', quality=94)
