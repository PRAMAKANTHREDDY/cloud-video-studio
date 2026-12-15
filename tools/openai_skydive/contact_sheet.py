"""One compact contact sheet (0, 0.5, 1, 2, 3 s, then every 2.5 s) of a rendered MP4."""
import subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw
v, out = sys.argv[1], sys.argv[2]
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", v]))
ts = [0, 0.5, 1, 2, 3] + [round(3 + i * 2.5, 1) for i in range(1, int((dur - 3) / 2.5) + 1)]
tiles = []
with tempfile.TemporaryDirectory() as td:
    for t in ts:
        o = Path(td) / f"{t}.jpg"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", v, "-frames:v", "1", "-vf", "scale=180:-1", str(o)], check=True)
        im = Image.open(o).convert("RGB"); ImageDraw.Draw(im).text((4, im.height - 18), f"{t}s", fill="red"); tiles.append(im)
cols = 8; w, h = tiles[0].size; rows = (len(tiles) + cols - 1) // cols
s = Image.new("RGB", (cols * w, rows * h), "black")
for i, t in enumerate(tiles):
    s.paste(t, ((i % cols) * w, (i // cols) * h))
s.save(out); print(out)
