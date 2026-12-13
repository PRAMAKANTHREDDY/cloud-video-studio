"""Cut-out completeness + repeated images (raised on Neuralink, AI singularity, designer babies, Jeep).

Cut-outs: "Elon Musk with no right side", "car image is not complete", "take full upper body".
prepare_cutouts.py already rejects bad cut-outs, but only for images that go through it; the Jeep,
the awareness intro and the designer-babies builds cut images out with their own scripts. This check
runs on the FINAL transparent PNG, whoever made it:
  - a subject cut by the photo frame: checked on the full-canvas rembg output (`full`), where the subject
    may not touch the photo's edge. People may run off the BOTTOM edge only (upper-body framing);
    objects (cars, phones, robots) may not touch any edge. The used PNG may not be cropped further.
  - holes inside the subject (background showing through)
  - people: at least head + shoulders + chest (not a floating head)
Repeats: "it repeats multiple times in the video" (Jeep), "never reuse the same image" (MAID).
Every image used in the video is listed in the manifest with the shots it appears in; the same picture
(also under another file name, found by a perceptual hash) may appear in at most 2 shots, and only
when one of them is marked as the loop-back ending.
"""
from __future__ import annotations

from pathlib import Path

from . import Finding, err, info, warn


def _mask(path: Path, w: int = 256, crop: bool = True):
    """Alpha mask (True = subject), scaled to width w; cropped to the subject when crop=True."""
    import numpy as np
    from PIL import Image
    with Image.open(path) as im:
        if im.mode not in ("RGBA", "LA", "PA"):
            return None
        a = im.convert("RGBA").getchannel("A")
    if crop:
        bbox = a.point(lambda v: 255 if v > 64 else 0).getbbox()
        if not bbox:
            return np.zeros((2, 2), bool)
        a = a.crop(bbox)
    h = max(2, int(round(a.height * w / max(1, a.width))))
    return np.asarray(a.resize((w, h))) > 64


def cutout_findings(path: Path, kind: str = "person", full: Path | None = None) -> list[Finding]:
    """path = the cut-out PNG used in the video. full = the same cut-out on the ORIGINAL photo's canvas
    (what rembg returns before any crop). A subject that touches the photo's edge was cut off by the
    photographer's frame; that can only be seen on the full canvas, so `full` is required."""
    import numpy as np
    name = path.name
    m = _mask(path)
    if m is None:
        return [err("cutout", f"{name}: not a transparent PNG (no alpha channel), so it is a boxed photo, not a cut-out")]
    if m.sum() < 0.02 * m.size:
        return [err("cutout", f"{name}: almost nothing was cut out")]
    out: list[Finding] = []
    if full is None or not full.exists():
        out.append(err("cutout", f"{name}: 'full' (the cut-out on the original photo canvas, before cropping) is missing, "
                                 "so nobody can prove the subject is complete. Keep rembg's full-size output and list it"))
    else:
        fm = _mask(full, crop=False)
        if fm is None or not fm.any():
            out.append(err("cutout", f"{full.name}: full-canvas cut-out has no subject"))
        else:
            edges = {"TOP": fm[0, :], "LEFT": fm[:, 0], "RIGHT": fm[:, -1], "BOTTOM": fm[-1, :]}
            limits = {"TOP": 0.03, "LEFT": 0.06, "RIGHT": 0.06, "BOTTOM": 1.01} if kind == "person" else \
                     {"TOP": 0.02, "LEFT": 0.02, "RIGHT": 0.02, "BOTTOM": 0.02}
            for side, v in edges.items():
                frac = float(v.mean())
                if frac > limits[side]:
                    what = "head / hair or a shoulder / arm" if kind == "person" else "part of the object (e.g. the front, back or roof of the car)"
                    out.append(err("cutout", f"{name}: the subject runs off the {side} edge of the original photo ({frac:.0%} of the edge): "
                                             f"{what} is missing. Pick a photo where the whole {kind} is inside the frame"))
            # the used PNG must show the whole subject from the full canvas (no extra crop by the builder)
            fc = _mask(full)
            ar_full, ar_used = fc.shape[0] / fc.shape[1], m.shape[0] / m.shape[1]
            if abs(ar_used - ar_full) / ar_full > 0.06:
                out.append(err("cutout", f"{name}: the used cut-out was cropped further than the subject (shape {ar_used:.2f} vs {ar_full:.2f}); part of it is cut away"))
    # holes: transparent pixels inside the subject that the outside cannot reach
    from collections import deque
    h, w = m.shape
    seen = np.zeros_like(m)
    dq = deque([(y, x) for x in range(w) for y in (0, h - 1)] + [(y, x) for y in range(h) for x in (0, w - 1)])
    while dq:
        y, x = dq.popleft()
        if 0 <= y < h and 0 <= x < w and not seen[y, x] and not m[y, x]:
            seen[y, x] = True
            dq.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    holes = int((~m & ~seen).sum())
    if holes > 0.015 * m.sum():
        out.append(err("cutout", f"{name}: holes inside the subject ({holes / m.sum():.1%}), background shows through"))
    if kind == "person":
        widths = m.sum(1)
        rows = np.nonzero(widths)[0]
        n = len(rows)
        if n > 10:
            bottom = float(np.median(widths[rows[-max(1, n * 6 // 100):]]))
            if bottom < 0.6 * float(widths.max()):
                out.append(err("cutout", f"{name}: the cut-out ends at the neck / head; show the full upper body (both shoulders and chest)"))
    if not out:
        out.append(info("cutout", f"{name}: complete {kind} cut-out"))
    return out


def dhash(path: Path, size: int = 16) -> int:
    import numpy as np
    from PIL import Image
    im = Image.open(path).convert("L").resize((size + 1, size))
    px = np.asarray(im, dtype=np.int16).ravel().tolist()
    bits = 0
    for y in range(size):
        for x in range(size):
            bits = (bits << 1) | (px[y * (size + 1) + x] > px[y * (size + 1) + x + 1])
    return bits


def repeat_findings(images: list[dict], base: Path) -> list[Finding]:
    """images: [{"file": ..., "shots": ["s01", ...], "loop_end": bool}]"""
    groups: list[tuple[int, list[dict]]] = []
    for im in images:
        p = base / im["file"]
        if not p.exists():
            continue
        hsh = dhash(p)
        for g in groups:
            if bin(g[0] ^ hsh).count("1") <= 20:  # 256-bit hash; <= 20 differing bits = same picture
                g[1].append(im)
                break
        else:
            groups.append((hsh, [im]))
    out: list[Finding] = []
    for _, ims in groups:
        shots = [s for im in ims for s in im.get("shots", ["?"])]
        loops = sum(1 for im in ims if im.get("loop_end"))
        limit = 2 if loops else 1
        if len(shots) > limit:
            files = sorted({im["file"] for im in ims})
            out.append(err("repeat", f"the same picture ({', '.join(files)}) is used in {len(shots)} shots ({', '.join(shots)}). "
                                     "Use a different photo / angle per shot (one loop-back repeat at the end is allowed)"))
    return out
