"""PNG with alpha -> trimmed die-cut sticker (off-white edge, soft shadow). sticker.py in.png out.png [height] [edge px]"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
i, o = sys.argv[1:3]; h = int(sys.argv[3]) if len(sys.argv) > 3 else 1000; e = int(sys.argv[4]) if len(sys.argv) > 4 else 10
m = Image.open(i).convert('RGBA'); a = np.asarray(m)[..., 3]; ys, xs = np.nonzero(a > 60); m = m.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
m = m.resize((round(m.width * h / m.height), h), Image.LANCZOS); p = e + 60; c = Image.new('RGBA', (m.width + 2 * p, h + 2 * p)); c.paste(m, (p, p))
a = np.asarray(c)[..., 3] > 110; d = ndi.distance_transform_edt(~a); ed = np.clip(e + .7 - d, 0, 1)
sh = Image.fromarray((np.clip(ed, 0, 1) * 105).astype(np.uint8)).filter(ImageFilter.GaussianBlur(20))
out = Image.new('RGBA', c.size, (8, 20, 28, 0)); s = Image.new('L', c.size); s.paste(sh, (8, 20)); out.putalpha(s)
w = Image.new('RGBA', c.size, (255, 253, 246, 0)); w.putalpha(Image.fromarray((ed * 255).astype(np.uint8)))
out = Image.alpha_composite(Image.alpha_composite(out, w), c); out.save(o, compress_level=3); print(o, out.size)
