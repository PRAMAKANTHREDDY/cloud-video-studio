"""land.py : which points of the phone cloud (shots.js PTS) fall on land in build/tg.jpg -> prints the index list for place.js"""
import json, math, os, re
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); M = json.loads(re.search(r'\{.*\}', open(f'{H}/build/maps.js').read(), re.S)[0]); b = M['b']['tg']; im = Image.open(f'{H}/build/tg.jpg').convert('RGB')
mx = lambda l: (l + 180) / 360; my = lambda l: (1 - math.log(math.tan(math.radians(l)) + 1 / math.cos(math.radians(l))) / math.pi) / 2
c = (mx(80.2), my(18.35)); out = []
for i in range(140):
    a = i * 2.39996; r = .0135 * math.sqrt((i + .8) / 64); x = c[0] - .0012 + math.cos(a) * r; y = c[1] + .001 + math.sin(a) * r * 1.25
    p = [int((x - b[0]) / (b[2] - b[0]) * im.width), int((y - b[1]) / (b[3] - b[1]) * im.height)]
    if not (0 <= p[0] < im.width and 0 <= p[1] < im.height): continue
    if all((lambda q: q[0] > q[2])(im.getpixel((min(im.width - 1, max(0, p[0] + d)), p[1]))) for d in (-14, 0, 14)): out.append(i)
print(json.dumps(out[:64]))
