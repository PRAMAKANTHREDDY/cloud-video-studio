#!/usr/bin/env python3
"""
Headless CI Automatic Subject Cutout Generator (rembg u2net + PIL + Island Cleanup).

Runs in GitHub Actions or on the laptop via render_local.py (CPU only, a few seconds per picture).
Reads `meta.cutouts` from storyboard.json and generates clean transparent RGBA PNG cutouts
into `assets/cutouts/` with:
  - optional pre-crop (`cropBox`: [leftPct, topPct, rightPct, bottomPct] in 0..1)
  - full-accuracy `u2net` portrait segmentation (clean hair & shoulders)
  - largest-connected-component alpha cleanup (removes floating background islands/speckles)
  - tight alpha bounding-box crop
  - optional high-contrast archival B&W monochrome grading (`grayscale: true`)
  - optional crisp hand-cut white paper sticker outline (`stickerBorder: 14`)
"""

from __future__ import annotations

import argparse
import collections
import io
import json
from pathlib import Path
from typing import Any

from PIL import Image, ImageEnhance, ImageFilter, ImageOps


def remove_disconnected_alpha_islands(img: Image.Image) -> Image.Image:
    """Keeps only the largest connected foreground component so stray speckles/islands disappear."""
    alpha = img.getchannel("A")
    orig_w, orig_h = img.size
    grid_w = min(360, orig_w)
    grid_h = max(1, int(round(orig_h * (grid_w / max(1, orig_w)))))
    small = alpha.resize((grid_w, grid_h), Image.Resampling.BILINEAR)
    px = small.load()

    visited = bytearray(grid_w * grid_h)
    best_comp: list[tuple[int, int]] = []

    for y in range(grid_h):
        for x in range(grid_w):
            idx = y * grid_w + x
            if visited[idx] or px[x, y] <= 32:
                continue
            comp: list[tuple[int, int]] = []
            q = collections.deque([(x, y)])
            visited[idx] = 1
            while q:
                cx, cy = q.popleft()
                comp.append((cx, cy))
                for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                    if 0 <= nx < grid_w and 0 <= ny < grid_h:
                        nidx = ny * grid_w + nx
                        if not visited[nidx] and px[nx, ny] > 32:
                            visited[nidx] = 1
                            q.append((nx, ny))
            if len(comp) > len(best_comp):
                best_comp = comp

    if not best_comp:
        return img

    keep_small = Image.new("L", (grid_w, grid_h), 0)
    kpx = keep_small.load()
    for cx, cy in best_comp:
        kpx[cx, cy] = 255
    # Dilate slightly by 1 grid cell so fine hair strands attached near main body stay intact
    keep_small = keep_small.filter(ImageFilter.MaxFilter(3))
    keep_mask = keep_small.resize((orig_w, orig_h), Image.Resampling.BILINEAR)

    cleaned_alpha = Image.composite(alpha, Image.new("L", (orig_w, orig_h), 0), keep_mask)
    r, g, b, _ = img.split()
    return Image.merge("RGBA", (r, g, b, cleaned_alpha))


def add_white_sticker_border(img: Image.Image, border_px: int) -> Image.Image:
    if border_px <= 0:
        return img
    pad = border_px + 6
    canvas = Image.new("RGBA", (img.width + pad * 2, img.height + pad * 2), (0, 0, 0, 0))
    canvas.paste(img, (pad, pad), img)

    alpha = canvas.getchannel("A")
    kernel = max(3, (border_px // 2) * 2 + 1)
    expanded = alpha.filter(ImageFilter.MaxFilter(kernel))
    if border_px > 10:
        expanded = expanded.filter(ImageFilter.MaxFilter(kernel))
    expanded = expanded.point(lambda p: 255 if p > 72 else 0)
    expanded = expanded.filter(ImageFilter.GaussianBlur(radius=0.8))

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
    src_img = ImageOps.exif_transpose(Image.open(src)).convert("RGBA")

    crop_box = item.get("cropBox")
    if isinstance(crop_box, list) and len(crop_box) == 4:
        x0 = max(0, min(src_img.width - 1, int(round(float(crop_box[0]) * src_img.width))))
        y0 = max(0, min(src_img.height - 1, int(round(float(crop_box[1]) * src_img.height))))
        x1 = max(x0 + 1, min(src_img.width, int(round(float(crop_box[2]) * src_img.width))))
        y1 = max(y0 + 1, min(src_img.height, int(round(float(crop_box[3]) * src_img.height))))
        src_img = src_img.crop((x0, y0, x1, y1))

    buf = io.BytesIO()
    src_img.save(buf, format="PNG")
    cut_bytes = remove(buf.getvalue(), session=session)
    img = Image.open(io.BytesIO(cut_bytes)).convert("RGBA")

    # Strip disconnected background speckles/islands
    img = remove_disconnected_alpha_islands(img)

    keep_frame = bool(item.get("keepFrame"))  # pro_popout: same size as the photo so it lines up exactly
    if not keep_frame:
        # Tightly crop transparent margins so Remotion positioning aligns cleanly to baseline
        alpha_thresh = img.getchannel("A").point(lambda p: 255 if p > 24 else 0)
        bbox = alpha_thresh.getbbox()
        if bbox:
            img = img.crop(bbox)

    if item.get("grayscale", False):
        alpha = img.getchannel("A")
        gray = ImageOps.grayscale(img)
        gray = ImageEnhance.Contrast(gray).enhance(float(item.get("contrast", 1.22)))
        img = Image.merge("RGBA", (gray, gray, gray, alpha))

    border_px = int(item.get("stickerBorder", 0) or 0)
    if border_px > 0:
        img = add_white_sticker_border(img, border_px)

    if not keep_frame:
        img.thumbnail((1500, 1500), Image.Resampling.LANCZOS)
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

    # Full u2net delivers clean portrait shoulders & hair without gouging
    # u2net runs on the CPU (no graphics card needed, ~1 GB RAM, a few seconds per picture)
    session = new_session(str((sb.get("meta") or {}).get("cutoutModel", "u2net")))
    for item in cutouts:
        process_cutout(item, session)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
