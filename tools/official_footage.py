"""Official footage helper (run by .github/workflows/official-footage.yml).

Env: URL (the company's own video), EXPECT (channel that must match, e.g. OpenAI),
CUTS (JSON list [{"name","t","d"}], empty = contact sheet only), STEP (seconds between thumbnails).
Writes footage_out/: info.json, sheet_XX.jpg (timestamped thumbnails) or <name>.mp4 (muted, 1080 wide).
The full video is never written to footage_out/.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path("footage_out"); OUT.mkdir(exist_ok=True)
SRC = Path("_src"); SRC.mkdir(exist_ok=True)
url, expect = os.environ["URL"], os.environ["EXPECT"].strip().lower()
cuts = json.loads(os.environ.get("CUTS") or "[]")
step = float(os.environ.get("STEP") or 10)

r = subprocess.run(["yt-dlp", "-J", "--no-warnings", url], capture_output=True, text=True)
if r.returncode:
    (OUT / "error.txt").write_text(r.stderr[-3000:])
    sys.exit("yt-dlp could not read the video:\n" + r.stderr[-3000:])
meta = json.loads(r.stdout)
info = {k: meta.get(k) for k in ("id", "title", "channel", "uploader", "channel_id", "upload_date", "duration", "webpage_url")}
(OUT / "info.json").write_text(json.dumps(info, indent=1))
print(json.dumps(info, indent=1))
names = {str(info.get("channel") or "").lower(), str(info.get("uploader") or "").lower()}
if expect not in names:
    sys.exit(f"Channel {names} is not {expect!r}: refusing (official footage only)")

src = SRC / "src.mp4"
subprocess.run(["yt-dlp", "--no-warnings", "-f", "bv*[height<=1080][ext=mp4]/bv*[height<=1080]", "--merge-output-format", "mp4",
                "-o", str(src), url], check=True)
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(src)],
                           capture_output=True, text=True).stdout)

if not cuts:
    thumbs = SRC / "t"; thumbs.mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf", f"fps=1/{step},scale=320:-2",
                    str(thumbs / "%05d.jpg")], check=True)
    files = sorted(thumbs.glob("*.jpg"))
    per = 48  # 6 x 8 per sheet
    for s in range(0, len(files), per):
        chunk = files[s:s + per]
        w, h = Image.open(chunk[0]).size
        sheet = Image.new("RGB", (6 * w, 8 * (h + 22)), "white")
        d = ImageDraw.Draw(sheet)
        for k, f in enumerate(chunk):
            x, y = (k % 6) * w, (k // 6) * (h + 22)
            sheet.paste(Image.open(f), (x, y + 22))
            t = (s + k) * step
            d.text((x + 4, y + 4), f"{int(t // 60)}:{t % 60:04.1f}  ({t:.0f}s)", fill="black")
        sheet.save(OUT / f"sheet_{s // per:02d}.jpg", quality=82)
    print("duration", dur, "sheets", (len(files) + per - 1) // per)
else:
    for c in cuts:
        t, d = float(c["t"]), min(float(c.get("d", 3)), 5.0)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", str(src), "-t", str(d), "-an",
                        "-vf", "scale=1920:-2,fps=30", "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-pix_fmt", "yuv420p",
                        str(OUT / f"{c['name']}.mp4")], check=True)
        print("cut", c["name"], t, d)
