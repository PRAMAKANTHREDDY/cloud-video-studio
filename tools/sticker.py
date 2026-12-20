#!/usr/bin/env python3
"""Clean a background-removed cut-out and bake the channel's sticker look into <name>_s.png.

Why (Musk UHI intro, 20 Dec 2026): Ramakanth found a jagged black notch on Musk's jacket and an Optimus with
its shins and hips eaten away, repeated in six scenes. Cut-outs now go through one tool that:
  1. keeps only the largest body (drops stray islands such as a pedestal corner or a rail),
  2. fills small pin-holes inside the body (not the real gaps between arms and torso),
  3. smooths the edge (no stair-steps) and can cut a straight or faded bottom (--crop-bottom, --fade),
  4. bakes a warm off-white outline (#F2EEE6) plus a contact shadow and a soft ambient shadow.
Check the result on the contact sheet it writes (green and dark backgrounds) before using it.

    python3 tools/sticker.py in.png out_s.png [--crop-bottom 0.83] [--fade 0.06] [--erase x0,y0,x1,y1 ...]
"""
import argparse

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src"); ap.add_argument("out")
    ap.add_argument("--crop-bottom", type=float, default=1.0, help="keep this fraction of the height")
    ap.add_argument("--fade", type=float, default=0.0, help="fade the bottom over this fraction of the height")
    ap.add_argument("--erase", nargs="*", default=[], help="pixel boxes x0,y0,x1,y1 to clear (a pole, a rail)")
    ap.add_argument("--outline", type=float, default=0.010, help="outline width as a fraction of the height")
    ap.add_argument("--hole", type=float, default=0.0006, help="fill holes smaller than this fraction of the area")
    ap.add_argument("--sheet", default="")
    a = ap.parse_args()
    im = Image.open(a.src).convert("RGBA")
    if a.crop_bottom < 1:
        im = im.crop((0, 0, im.width, int(im.height * a.crop_bottom)))
    rgb, al = np.asarray(im)[..., :3], np.asarray(im)[..., 3].astype(np.float32) / 255
    for box in a.erase:
        x0, y0, x1, y1 = map(int, box.split(","))
        al[y0:y1, x0:x1] = 0
    m = al > 0.5
    lab, n = ndi.label(m)
    if n > 1:
        sizes = ndi.sum(m, lab, range(1, n + 1))
        keep = 1 + int(np.argmax(sizes))
        m = lab == keep
        al = al * ndi.binary_dilation(m, iterations=2)
    holes = ndi.binary_fill_holes(m) & ~m
    hl, hn = ndi.label(holes)
    if hn:
        hs = ndi.sum(holes, hl, range(1, hn + 1))
        small = np.isin(hl, 1 + np.where(hs < a.hole * m.size)[0])
        al = np.maximum(al, small.astype(np.float32))
    # smooth edge: blur the alpha a little, then re-steepen (removes stair steps, keeps it crisp)
    s = max(1.0, im.height / 1400)
    al = ndi.gaussian_filter(al, s)
    al = np.clip((al - 0.5) * 2.2 + 0.5, 0, 1)
    H, W = al.shape
    if a.fade > 0:
        k = int(H * a.fade); ramp = np.ones(H, np.float32); ramp[H - k:] = np.linspace(1, 0, k) ** 1.4
        al = al * ramp[:, None]
    pad = int(H * 0.09)
    big = lambda x: np.pad(x, ((pad, pad), (pad, pad)) + ((0, 0),) * (x.ndim - 2))
    A, RGB = big(al), big(rgb.astype(np.float32))
    r = max(2, int(H * a.outline))
    yy, xx = np.ogrid[-r:r + 1, -r:r + 1]
    ring = ndi.grey_dilation(A, footprint=(xx * xx + yy * yy) <= r * r)
    ring = ndi.gaussian_filter(ring, 0.8)
    def shadow(dy, blur, alpha):
        sh = ndi.shift(ring, (dy, 0), order=1)
        return ndi.gaussian_filter(sh, blur) * alpha
    shd = 1 - (1 - shadow(H * 0.008, H * 0.008, 0.5)) * (1 - shadow(H * 0.03, H * 0.045, 0.35))
    cream = np.array([242, 238, 230], np.float32)
    # composite: shadow (black) <- outline (cream) <- photo
    out_a = A + ring * (1 - A)
    col = (RGB * A[..., None] + cream * (ring * (1 - A))[..., None]) / np.maximum(out_a, 1e-6)[..., None]
    fin_a = out_a + shd * (1 - out_a)
    col = col * out_a[..., None] / np.maximum(fin_a, 1e-6)[..., None]
    o = np.dstack([np.clip(col, 0, 255), np.clip(fin_a * 255, 0, 255)]).astype(np.uint8)
    ys, xs = np.where(o[..., 3] > 2)
    o = o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    Image.fromarray(o).save(a.out)
    if a.sheet:
        t = Image.fromarray(o); t.thumbnail((700, 700))
        g = Image.new("RGBA", (t.width * 2, t.height), (0, 170, 90, 255))
        g.paste(Image.new("RGBA", t.size, (22, 20, 20, 255)), (t.width, 0))
        g.alpha_composite(t, (0, 0)); g.alpha_composite(t, (t.width, 0))
        g.convert("RGB").save(a.sheet, quality=85)
    print(a.out, o.shape[1], "x", o.shape[0])


if __name__ == "__main__":
    main()
