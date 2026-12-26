"""The research figure for the scene: left half of Figure 25 with its yellow highlights turned back to white, so the scene can draw its own marker. prep_media.py fig28.png
Source: https://alignment.anthropic.com/2026/pretraining-misalignment/fig28.png (Anthropic, 9 Dec 2026), short excerpt shown for commentary."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); os.makedirs(f'{H}/build/img', exist_ok=True)
m = Image.open(sys.argv[1]).convert('RGB').crop((0, 830, 1020, 1738)); a = np.asarray(m).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
hi = np.array([249., 199., 100.])                                    # highlight colour: ink pixels keep their darkness, the paper goes white
near = (r - b > 25) & (np.arange(a.shape[1])[None] > 30); k = np.clip(r / hi[0], 0, 1)
a[near] = (k[near] * 255)[:, None]; o = Image.fromarray(a.astype(np.uint8)).resize((2040, 1816), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 90, 2)); o.save(f'{H}/build/img/fig.png'); print(o.size)
