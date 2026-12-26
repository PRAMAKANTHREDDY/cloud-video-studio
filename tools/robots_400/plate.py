"""plate.py out.png : the recurring white dinner plate, shaded from its own profile (tilted, soft window light), with a white sticker edge."""
import sys, numpy as np
from PIL import Image, ImageFilter
n = 1100; y, x = np.mgrid[-1:1:n*1j, -1:1:n*1j] * 1.12; tilt = .72; r = np.hypot(x, y / tilt); th = np.arctan2(y / tilt, x)
P = [(0, 0), (.56, 0), (.60, .012), (.68, .085), (.72, .1), (.95, .135), (.985, .14), (1.0, .125)]; R = np.linspace(0, 1, 2000); Z = np.interp(R, *zip(*P)); k = np.exp(-np.linspace(-3, 3, 61) ** 2); Z = np.convolve(np.pad(Z, 30, 'edge'), k / k.sum(), 'valid')
s = np.interp(r, R, np.gradient(Z, R)); nx, ny, nz = -s * np.cos(th), -s * np.sin(th), np.ones_like(r); a = np.arccos(tilt); ny, nz = ny * np.cos(a) - nz * np.sin(a) * .35, nz; q = np.sqrt(nx**2 + ny**2 + nz**2); N = np.stack([nx, ny, nz], -1) / q[..., None]
l = np.array([-.55, -.62, .62]); l /= np.linalg.norm(l); d = np.clip(N @ l, 0, 1); h = l + [0, 0, 1]; h /= np.linalg.norm(h); sp = np.clip(N @ h, 0, 1)
v = 150 + 92 * d ** .8 + 60 * sp ** 60 - 22 * np.exp(-((r - .60) / .03) ** 2) - 14 * np.exp(-((r - .985) / .012) ** 2) + np.random.default_rng(1).normal(0, 1.6, r.shape)
al = Image.fromarray((np.clip((1 - r) * 260, 0, 1) * 255).astype(np.uint8)); im = Image.fromarray(np.stack([np.clip(v + c, 0, 250) for c in (0, 1, 3)], -1).astype(np.uint8)).convert('RGBA'); im.putalpha(al)
e = al.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(1)); o = Image.new('RGBA', im.size, (255, 255, 255, 0)); o.putalpha(e); o.alpha_composite(im); o.resize((n // 2 * 1, n // 2), 1).crop(o.resize((n // 2, n // 2)).getbbox()).save(sys.argv[1])
