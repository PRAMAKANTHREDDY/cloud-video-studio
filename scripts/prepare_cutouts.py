#!/usr/bin/env python3
"""
Headless CI Automatic Subject Cutout Generator (rembg + PIL).

Runs ONLY in GitHub Actions (never on the 8 GB laptop).
Reads `meta.cutouts` from storyboard.json and generates clean transparent RGBA PNG cutouts
into `assets/cutouts/` with optional:
  - tight alpha bounding-box crop
  - high-contrast archival B&W monochrome grading (`grayscale: true`)
  - crisp hand-cut white paper sticker outline (`stickerBorder: 14`)

Example storyboard.json entry:
  "cutouts": [
    {
      "src": "assets/images/kurup_midnight_highway.jpg",
      "out": "assets/cutouts/ambassador_bw.png",
      "grayscale": true,
      "stickerBorder": 0
    },
    {
      "src": "assets/images/kurup_charred_slipper.jpg",
      "out": "assets/cutouts/slipper_sticker.png",
      "grayscale": true,
      "stickerBorder": 14
    }
  ]
"""

from __future__ import annotations

import argparse
import io
import json
from pathlib import Path
from typing import Any

from PIL import Image, ImageEnhance, ImageFilter, ImageOps


def add_white_sticker_border(img: Image.Image, border_px: int) -> Image.Image:
    if border_px <= 0:
        return img
    pad = border_px + 6
    canvas = Image.new("RGBA", (img.width + pad * 2, img.height + pad * 2), (0, 0, 0, 0))
    canvas.paste(img, (pad, pad), img)

    alpha = canvas.getchannel("A")
    # Dilate alpha mask cleanly to create a crisp white paper sticker outline
    kernel = max(3, (border_px // 2) * 2 + 1)
    expanded = alpha.filter(ImageFilter.MaxFilter(kernel))
    if border_px > 10:
        expanded = expanded.filter(ImageFilter.MaxFilter(kernel))
    expanded = expanded.point(lambda p: 255 if p > 64 else 0)

    white_bg = Image.new("RGBA", canvas.size, (250, 247, 240, 255))
    sticker = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    sticker.paste(white_bg, (0, 0), expanded)
    sticker.paste(canvas, (0, 0), canvas)
    return sticker


def process_cutout(item: dict[str, Any], session: Any) -> None:
    from rembg import remove

    src = Path(str(item["src"]))
    out = Path(str(item["out"]))
    if not src.exists():
        print(f"[warn] cutout source missing: {src}")
        return
    if out.exists() and out.stat().st_size > 1024:
        print(f"[cache] cutout exists: {out}")
        return

    out.parent.mkdir(parents=True, exist_ok=True)
    raw_bytes = src.read_bytes()
    cut_bytes = remove(raw_bytes, session=session)
    img = Image.open(io.BytesIO(cut_bytes)).convert("RGBA")

    # Tightly crop transparent margins so Remotion positioning aligns cleanly to baseline
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)

    if item.get("grayscale", False):
        alpha = img.getchannel("A")
        gray = ImageOps.grayscale(img)
        gray = ImageEnhance.Contrast(gray).enhance(float(item.get("contrast", 1.2)))
        img = Image.merge("RGBA", (gray, gray, gray, alpha))

    border_px = int(item.get("stickerBorder", 0) or 0)
    if border_px > 0:
        img = add_white_sticker_border(img, border_px)

    # Cap longest side to 1400px so Remotion renders super fast
    img.thumbnail((1400, 1400), Image.Resampling.LANCZOS)
    img.save(out, format="PNG", optimize=True)
    print(f"Generated cutout: {out} ({img.width}x{img.height}, {out.stat().st_size:,} bytes)")


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate transparent PNG cutouts for Vox scenes")
    parser.add_argument("--storyboard", default="storyboard.json")
    args = parser.parse_args()

    sb = json.loads(Path(args.storyboard).read_text(encoding="utf-8"))
    cutouts = (sb.get("meta") or {}).get("cutouts") or []
    if not cutouts:
        print("No meta.cutouts configured; skipping.")
        return 0

    from rembg import new_session

    # u2netp is fast on GitHub Actions CPU runners (~4 MB model, ~1-2s per image)
    session = new_session("u2netp")
    for item in cutouts:
        process_cutout(item, session)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
