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
  - QUALITY GATE (`kind`: "person" default | "object" | "none"): a person must show the full upper body
    (head, hair, both shoulders, chest, arms/hands in the photo) with nothing cut by the photo edge, no dropped
    pieces and no holes. Failing cut-outs are rejected (exit 1); `src` may be a list of candidates.
"""

from __future__ import annotations

import argparse
import collections
import io
import json
from pathlib import Path
from typing import Any

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
import asset_cache  # noqa: E402


REJECTED: list[str] = []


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


def _mask(img: Image.Image, w: int = 240) -> tuple[list[list[bool]], int, int]:
    a = img.getchannel("A")
    h = max(1, int(round(a.height * w / max(1, a.width))))
    a = a.resize((w, h), Image.Resampling.BILINEAR)
    px = a.load()
    return [[px[x, y] > 64 for x in range(w)] for y in range(h)], w, h


def cutout_problems(raw: Image.Image, clean: Image.Image, kind: str = "person") -> list[str]:
    """Quality gate (Ramakanth, 12 Dec 2026): a person cut-out must show the FULL upper body (head, hair,
    both shoulders, arms / hands that are in the photo) with nothing missing, no holes and no bites.
    Returns human-readable problems; empty list = OK. Checks:
      - the subject is cut by the photo's top / left / right edge (part of head, shoulder or arm missing)
      - a part of the subject was dropped as a separate island (e.g. a hand or arm that rembg detached)
      - holes inside the subject (background showing through the body / face)
      - (person) too little below the shoulders: the cut-out must reach down to at least mid-chest
    """
    probs: list[str] = []
    m, w, h = _mask(clean)
    area = sum(sum(r) for r in m)
    if area < 0.02 * w * h:
        return ["almost nothing was cut out (subject not found)"]
    # 1. touching the photo frame (only meaningful when the frame was kept, i.e. before tight crop)
    rm, rw, rh = _mask(raw)
    top = sum(rm[0]) / rw
    left = sum(r[0] for r in rm) / rh
    right = sum(r[-1] for r in rm) / rh
    if top > 0.03:
        probs.append(f"the subject is cut by the TOP edge of the photo ({top:.0%} of the edge): head or hair missing. Use a wider photo or a cropBox with room above the head")
    if left > 0.06 or right > 0.06:
        side = "LEFT" if left >= right else "RIGHT"
        probs.append(f"the subject is cut by the {side} edge of the photo: a shoulder or arm is missing. Use a photo that shows both shoulders fully")
    # 2. parts dropped by the island clean-up
    raw_area = sum(sum(r) for r in rm)
    lost = (raw_area - area) / max(1, raw_area)
    if lost > 0.04:
        probs.append(f"{lost:.0%} of the subject was removed as separate pieces (a hand / arm / part of the body detached). Pick another photo or a better model (isnet-general-use / u2net_human_seg)")
    # 3. holes: transparent pixels inside the subject that the outside background cannot reach
    seen = [[False] * w for _ in range(h)]
    stack = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
    while stack:
        x, y = stack.pop()
        if 0 <= x < w and 0 <= y < h and not seen[y][x] and not m[y][x]:
            seen[y][x] = True
            stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    holes = sum(1 for y in range(h) for x in range(w) if not m[y][x] and not seen[y][x])
    if holes > 0.015 * area:
        probs.append(f"holes inside the subject ({holes / area:.1%} of its area): background shows through the body. Pick another photo or model")
    # 4. person: full upper body = head + shoulders + chest at least
    if kind == "person":
        ys = [y for y in range(h) if any(m[y])]
        widths = [sum(m[y]) for y in ys]
        if ys:
            n = len(widths)
            top = sorted(widths[: max(1, n * 8 // 100)])
            head_w = top[len(top) // 2]  # median width of the top 8% of rows (the head)
            body_w = max(widths[n // 10: max(n // 10 + 1, n * 60 // 100)])  # widest row in the upper body band
            if body_w < 1.6 * head_w:
                probs.append("only the head / neck is visible: the cut-out must show the full upper body (both shoulders and chest)")
    return probs


CUTOUT_KEY_FIELDS = ("cropBox", "kind", "allowPartial", "keepFrame", "grayscale", "contrast", "stickerBorder")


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
    # shared cache across videos (scripts/asset_cache.py): same photo + same settings = no new rembg run
    ck = asset_cache.key("cutout", asset_cache.file_sha(src), item.get("_model", "u2net"),
                         {k: item.get(k) for k in CUTOUT_KEY_FIELDS})
    if asset_cache.restore("cutout", ck, out) is not None:
        print(f"[asset-cache] cutout reused: {out}")
        return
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
    raw_cut = img.copy()

    # Strip disconnected background speckles/islands
    img = remove_disconnected_alpha_islands(img)

    # Quality gate: full upper body, nothing missing (see cutout_problems)
    kind = str(item.get("kind", "person"))
    probs = cutout_problems(raw_cut, img, kind) if kind != "none" else []
    if probs:
        msg = f"[cutout] REJECTED {src.name} -> {out.name}:\n  - " + "\n  - ".join(probs)
        if item.get("allowPartial"):
            print(msg.replace("REJECTED", "WARN (allowPartial)"))
        else:
            REJECTED.append(msg)
            print(msg)
            return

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
    asset_cache.put("cutout", ck, [out], {"src": str(src)})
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
    model = str((sb.get("meta") or {}).get("cutoutModel", "u2net"))
    session = new_session(model)
    for item in cutouts:
        srcs = item.get("src") if isinstance(item.get("src"), list) else [item.get("src")]
        # "src" may be a list of candidate photos: the first one that passes the quality gate is used
        for cand in srcs:
            before = len(REJECTED)
            process_cutout({**item, "src": cand, "_model": model}, session)
            if len(REJECTED) == before:
                break
            if cand != srcs[-1]:
                REJECTED.pop()
                print("[cutout] trying the next candidate photo")
    if REJECTED:
        print(f"[cutout] {len(REJECTED)} cut-out(s) failed the full-upper-body check. Fix them before rendering "
              "(another photo, a cropBox with room around the person, or \"allowPartial\": true only for a deliberate close-up).")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
