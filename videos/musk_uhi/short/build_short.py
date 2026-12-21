#!/usr/bin/env python3
"""Promo Short (1080x1920, ~55 s) cut from the musk_uhi film chapters.

Each clip = one narration line from a rendered chapter (its own voice + film sfx), cut at the line's
timing.json window snapped to the nearest silence in the rendered audio. Layout per clip:
blurred, darkened fill of the same shot (background) + the full 16:9 shot at 1080x608 in the middle
+ a big English caption (Bebas Neue) above it + a small series tag below. Hard cuts only.
Then the BGM bed is laid low under the voice (same bed builder as the film) and loudness set to -14 LUFS.

usage: python3 build_short.py plan.json out.mp4
"""
import json, subprocess, sys, re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
FONT = str(ROOT.parents[1] / ".claude/skills/kaz-documentary-2/scripts/fonts/BebasNeue-Regular.ttf")
W, H, FW, FH, FY = 1080, 1920, 1080, 605, 740   # shot: the full 16:9 film frame, 1040x585 + 10 px white border (a 4:3 crop cut numbers off)
YEL, WHT, RED, INK = (255, 204, 0), (255, 255, 255), (214, 40, 40), (15, 15, 15)


def run(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


def silences(mp4, t0, t1):
    o = subprocess.run(["ffmpeg", "-ss", f"{max(0, t0)}", "-t", f"{t1 - t0}", "-i", mp4, "-vn", "-af",
                        "silencedetect=n=-38dB:d=0.06", "-f", "null", "-"], capture_output=True, text=True).stderr
    s = [float(x) + max(0, t0) for x in re.findall(r"silence_start: ([\d.]+)", o)]
    e = [float(x) + max(0, t0) for x in re.findall(r"silence_end: ([\d.]+)", o)]
    return s, e


def window(mp4, a, b):
    """Snap the line's [a, b] to the speech edges in the rendered audio (+0.08 s head, +0.15 s tail)."""
    s, e = silences(mp4, a - 0.8, b + 0.8)
    starts = [x for x in e if a - 0.8 <= x <= a + 0.5]      # a silence ends where speech starts
    ends = [x for x in s if b - 0.5 <= x <= b + 0.8]        # a silence starts where speech ends
    a2 = min(starts, key=lambda x: abs(x - a)) if starts else a
    b2 = min(ends, key=lambda x: abs(x - b)) if ends else b
    nxt = [x for x in e if x > b2 + 0.01]                    # where the next speech starts
    prv = [x for x in s if x < a2 - 0.01]                    # where the previous speech ends
    tail = min(0.15, (min(nxt) - b2 - 0.03) if nxt else 0.15)
    head = min(0.08, (a2 - max(prv) - 0.03) if prv else 0.08)
    return max(0, a2 - max(0, head)), b2 + max(0, tail)


def caption_png(text, path, color, sub=None):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    size = 150
    while True:
        f = ImageFont.truetype(FONT, size); lines = text.split("|")
        wmax = max(d.textlength(l, font=f) for l in lines)
        if wmax <= W - 110 or size <= 80: break
        size -= 6
    lh = int(size * 1.02); y = FY - 40 - lh * len(lines)
    for l in lines:
        x = (W - d.textlength(l, font=f)) / 2
        tw = d.textlength(l, font=f)
        if color == YEL:   # yellow marker bar behind black type
            d.rectangle((x - 18, y + size * 0.08, x + tw + 18, y + size * 0.98), fill=YEL)
            d.text((x, y), l, font=f, fill=(15, 15, 15))
        else:
            d.text((x, y), l, font=f, fill=color)
        y += lh
    hf = ImageFont.truetype(FONT, 64); ht = "ELON MUSK'S FREE MONEY"
    hx = (W - d.textlength(ht, font=hf)) / 2
    d.rounded_rectangle((hx - 28, 196, hx + d.textlength(ht, font=hf) + 28, 286), 16, fill=RED)
    d.text((hx, 206), ht, font=hf, fill=WHT)
    tag = ImageFont.truetype(FONT, 58)
    t = sub or "TELUGU DOCUMENTARY · FULL VIDEO ON THE CHANNEL"
    x = (W - d.textlength(t, font=tag)) / 2
    d.rounded_rectangle((x - 24, FY + FH + 50, x + d.textlength(t, font=tag) + 24, FY + FH + 130), 14, fill=(15, 15, 15, 235))
    d.text((x, FY + FH + 58), t, font=tag, fill=WHT)
    im.save(path)


def main():
    plan = json.load(open(sys.argv[1])); out = sys.argv[2]
    work = Path(sys.argv[1]).resolve().parent / "work"; work.mkdir(exist_ok=True)
    clips = []
    for i, c in enumerate(plan["clips"]):
        ch = c["chapter"]; mp4 = str(ROOT / ch / "out" / plan["renders"][ch])
        seg = json.load(open(ROOT / ch / "audio" / "timing.json"))["segments"][c["line"]]
        a, b = window(mp4, seg["start"] + plan.get("offset", {}).get(ch, 0), seg["end"] + plan.get("offset", {}).get(ch, 0))
        if "trim_end" in c: b = a + c["trim_end"]
        cap = work / f"cap{i}.png"
        caption_png(c["caption"], cap, {"yellow": YEL, "red": RED}.get(c.get("color"), INK), c.get("tag"))
        o = work / f"clip{i}.mp4"
        a0 = max(0.0, a - 3.0); off = a - a0   # coarse input seek, then an exact trim (input -ss left empty first frames); video skips the
        # first 0.12 s (the film's previous shot can still be on screen there) and holds its first frame instead
        fc = (f"color=c=0xF3EEE4:s={W}x{H}:r=30,noise=alls=7:allf=t,format=yuv420p[bgb];"
              f"[0:v]trim=start={off + 0.12:.3f}:duration={b - a - 0.12:.3f},setpts=PTS-STARTPTS,tpad=start_duration=0.12:start_mode=clone,scale=1040:585:flags=lanczos,pad=1060:605:10:10:white[f];"
              f"[0:a]atrim=start={off:.3f}:duration={b - a:.3f},asetpts=PTS-STARTPTS[a];"
              f"[bgb][f]overlay=10:{FY}:shortest=1[v1];[v1][1:v]overlay=0:0,fps=30,format=yuv420p[v]")
        run("-ss", f"{a0:.3f}", "-i", mp4, "-loop", "1", "-i", str(cap),
            "-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-t", f"{b - a:.3f}",
            "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", str(o))
        clips.append(o); print(f"clip {i}: {ch} line {c['line']} {a:.2f}-{b:.2f} ({b - a:.2f}s) {c['caption']}")
    lst = work / "list.txt"; lst.write_text("".join(f"file '{p}'\n" for p in clips))
    run("-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(work / "cut.mp4"))
    print("cut ok")


if __name__ == "__main__":
    main()
