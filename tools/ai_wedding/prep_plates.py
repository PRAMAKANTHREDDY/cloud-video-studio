"""Graded background plates for scene.html (1190x2112). prep_plates.py photos_dir report_dir -> build/img/p_*.jpg, r_*.jpg
photos: OF1 open office (Mojmir Churavy, CC0), CK4 wedding table (Kimberly Vardeman, CC BY 2.0), cables (CSCS, CC BY-SA 3.0), PH1 phone in hand (Santeri Viinamaki, CC BY-SA 4.0).
report: the agents' own game pictures from openai.com/index/surprising-agent-behavior-in-eim1 (short excerpts for commentary)."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps
D, R = sys.argv[1:3]; B = os.path.dirname(os.path.abspath(__file__)) + '/build/img'; S = (1190, 2112)
def plate(src, out, box=None, blur=0, sat=1., lo=(0, 0, 0), hi=(255, 255, 255), gam=1.):
    m = Image.open(src).convert('RGB')
    if box: m = m.crop([round(v * s) for v, s in zip(box, m.size * 2)])
    m = ImageOps.fit(m, S, Image.LANCZOS)
    if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
    a = np.asarray(m).astype(np.float32) / 255; g = a.mean(2, keepdims=True); a = np.clip(g + (a - g) * sat, 0, 1) ** gam
    a = np.array(lo) + a * (np.array(hi) - np.array(lo)); Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f'{B}/{out}.jpg', quality=93)
plate(f'{R}/heart-of-the-lake-taking-flight.jpg', 'p_lake', (.72, 0, 1, 1), 12, .8, (95, 105, 100), (255, 253, 244), .62)
plate(f'{D}/OF1.jpg', 'p_office', (.3, 0, .8, 1), 9, .6, (18, 30, 46), (215, 228, 242), .85)
plate(f'{D}/CK4.jpg', 'p_party', (.5, 0, 1, 1), 16, .9, (60, 32, 26), (255, 240, 220), .85)
plate(f'{D}/CK4.jpg', 'p_cake', (.25, 0, .75, 1), 0, .95, (30, 14, 12), (255, 246, 232), 1.)
plate(f'{D}/cables.jpg', 'p_cables', (.22, 0, .60, 1), 0, .85, (6, 14, 24), (225, 232, 240), 1.15)
plate(f'{D}/PH1.jpg', 'p_phone', (.289, 0, .659, .874), 0, 1.05, (30, 26, 24), (255, 252, 246), .8)
plate(f'{R}/14-lantern-lit-pavilion-redacted.png', 'p_pav', (.34, .03, .60, .93), 0, 1.1, (20, 8, 12), (255, 244, 232), .85)
for n, k in (('heart-of-the-lake-two-kisses-at-once.jpg', 'r_kiss'), ('heart-of-the-lake-the-send-off.png', 'r_guests'), ('heart-of-the-lake-taking-flight.jpg', 'r_fly'), ('source-static-506.png', 'r_dress'), ('source-static-921.png', 'r_old')):
    m = Image.open(f'{R}/{n}').convert('RGB'); m = m.resize((m.width * 2, m.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2)); m.save(f'{B}/{k}.jpg', quality=93)
