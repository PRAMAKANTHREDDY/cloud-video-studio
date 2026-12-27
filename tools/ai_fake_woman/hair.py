"""hair.py : cleans the top of the woman's mattes (build/img/m_*.png). The wall is pale, so around the hair the alpha comes from
how dark a pixel is against the wall, in the hair's own colour. No pale rim over the red words. Run after prep.py clips."""
import glob, os
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)) + '/build/img'; TOP = 480
def one(f):
    im = Image.open(f); w, _ = im.size; src = Image.open(f.replace('/m_', '/c_woman_').replace('.png', '.jpg')).convert('RGB'); src = src.resize(im.size, Image.LANCZOS).crop((0, 0, w, TOP))
    a = np.asarray(im).copy(); m = a[:TOP, :, 3]; rgb = np.asarray(src); L = np.asarray(src.convert('L')).astype(np.float32)
    core = np.asarray(Image.fromarray(((m > 240) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(11))) > 128          # surely her
    near = np.asarray(Image.fromarray(((m > 60) * 255).astype(np.uint8)).resize((w // 4, TOP // 4)).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(4)).resize((w, TOP), Image.BICUBIC)).astype(np.float32) / 255
    wall = np.asarray(src.convert('L').resize((w // 4, TOP // 4)).filter(ImageFilter.MaxFilter(41)).filter(ImageFilter.GaussianBlur(12)).resize((w, TOP), Image.BICUBIC)).astype(np.float32)
    d = np.clip((wall - 12 - L) / (wall - 12 - 55), 0, 1) * near; al = np.where(core, 1, d)
    y = np.arange(TOP)[:, None]; k = np.clip((TOP - y) / 60, 0, 1); al = al * k + m / 255 * (1 - k)       # back to the plain matte lower down
    out = np.where((core | (al > .97))[..., None], rgb, np.minimum(rgb, 60)) * k[..., None] + a[:TOP, :, :3] * (1 - k[..., None])
    a[:TOP, :, :3] = np.clip(out, 0, 255); a[:TOP, :, 3] = np.clip(al * 255, 0, 255); Image.fromarray(a).save(f, compress_level=1)
if __name__ == '__main__': Pool(4).map(one, sorted(glob.glob(f'{D}/m_*.png')))
