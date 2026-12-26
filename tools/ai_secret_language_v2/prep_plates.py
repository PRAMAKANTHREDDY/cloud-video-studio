"""Graded background plates for scene.html (1190x2112). prep_plates.py photos_dir : needs cables.jpg lights.jpg stage.jpg -> build/img/p_*.jpg
cables: Alps supercomputer, CSCS (CC BY-SA 3.0); lights: Blue Waters cabinets, Stevek ncsa (CC BY-SA 3.0); stage: Digital Values 2016, Microsoft (CC BY-SA 3.0)."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps
D = sys.argv[1]; B = os.path.dirname(os.path.abspath(__file__)) + '/build/img'; S = (1190, 2112)
def plate(src, out, box=None, blur=0, sat=1., lo=(0, 0, 0), hi=(255, 255, 255), gam=1.):
    m = Image.open(f'{D}/{src}.jpg').convert('RGB')
    if box: m = m.crop([round(v * s) for v, s in zip(box, m.size * 2)])
    m = ImageOps.fit(m, S, Image.LANCZOS)
    if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
    a = np.asarray(m).astype(np.float32) / 255; g = a.mean(2, keepdims=True); a = np.clip(g + (a - g) * sat, 0, 1) ** gam
    a = np.array(lo) + a * (np.array(hi) - np.array(lo)); Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f'{B}/{out}.jpg', quality=93)
plate('cables', 'p_light', (.22, .05, .60, 1), 30, .35, (120, 138, 158), (246, 249, 252), .62)
plate('cables', 'p_cables', (.22, 0, .60, 1), 0, .85, (6, 14, 24), (225, 232, 240), 1.15)
plate('cables', 'p_desk', (.22, .1, .60, 1), 34, .5, (24, 36, 50), (150, 168, 186), 1.1)
plate('lights', 'p_lights', (.42, 0, .80, 1), 5, .8, (8, 24, 34), (170, 225, 232), .8)
plate('stage', 'p_stage', (.0, 0, .52, 1), 22, .8, (10, 18, 34), (235, 225, 220), 1.)
