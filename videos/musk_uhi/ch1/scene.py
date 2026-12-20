"""Musk's Free Money, chapter 1: how the promise grew (16:9, about 1:50).

THE RECEIPT. A thermal receipt printer, drawn in code, prints Musk's promise one year at a time. The newest line
is always at the slot; older lines feed downward, so the paper itself is the timeline. Each year gets a real
photo beside the printer with its big word behind/above it (never over a face). The promise grows on paper:
BASIC -> HIGH -> EPIC (so big it prints past the edges of the paper). The dollar bill dissolves into particles
that settle as ENERGY + MASS. The receipt totals up, and the one line that never gets printed is PAID BY: ____.
Then the receipt tears into five strips that fly into place as the five steel links of Musk's logic, and each
link gets its own picture, with the other links dimmed to 0.35. The camera dives into link 1.

Look: clean, sharp, no haze (glow 0.03, grain 0.01). Images keep their full resolution at 1440p (see Res patch).
Sound: two hits only (EPIC, the tear).

World layout (4K px at zoom 1):
  printer slot at (0, 0); paper hangs down from it, x in [-1300, 1300]
  side stage (photos, big words) x in [2200, 8200]
  chain at (CX, CY) = (26000, 0)
"""
import importlib.util
import math
import pathlib

import numpy as np
import skia
from PIL import Image, ImageDraw, ImageFont

import engine
from engine import (Film, Item, PaperDoc, PenMark, clamp, draw_text, ease_in_out, ease_out_back, ease_out_cubic,
                    paint, ramp, text_width, SAMPLING)

HERE = pathlib.Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location("intro_scene", HERE.parent / "intro" / "scene.py")
I = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(I)
Cutout, Slam, StampX, PrintX, Flash, Glow, Arrow, Grid, fit = I.Cutout, I.Slam, I.StampX, I.PrintX, I.Flash, I.Glow, I.Arrow, I.Grid, I.fit

CREAM, OCHRE, CRIMSON, INK = I.CREAM, I.OCHRE, I.CRIMSON, I.INK
PAPER = (247, 244, 236)
THERMAL = (38, 36, 34)
LIGHT = (250, 246, 238)
STEEL_DIM = 0.35


# --------------------------------------------------------------------------- sharpness: keep source resolution
def _image(self, key, max_side=None):
    """Same as engine.Res.image but without the 2200 px cap: at 1440p a full-frame photo needs ~2600 px."""
    if key not in self.imgs:
        path = self.prep / key if "." in key else self.prep / "photos" / f"{key}.jpg"
        if not path.exists():
            raise SystemExit(f"image {key!r} not found at {path}: run prep_assets.py")
        im = Image.open(path).convert("RGBA")
        lim = int((max_side or 3600) * max(self.scale, 0.35) * 1.15)
        if max(im.size) > lim:
            im.thumbnail((lim, lim), Image.LANCZOS)
        arr = np.ascontiguousarray(np.asarray(im))
        self.imgs[key] = skia.Image.fromarray(arr, colorType=skia.ColorType.kRGBA_8888_ColorType).withDefaultMipmaps()
    return self.imgs[key]


engine.Res.image = _image


# --------------------------------------------------------------------------- the printer and the receipt
class Printer(Item):
    """Graphite thermal printer body sitting on the desk; the paper comes UP out of the slot on its top face,
    like a real till. The LED blinks while a line prints. After t_out it drops away out of frame."""
    z = 60

    def __init__(self, receipt, x=0, y=0, w=3300, t_out=None):
        super().__init__(-1.0, None, None, False)
        self.rc, self.x, self.y, self.w, self.t_gone = receipt, x, y, w, t_out

    def bounds(self, res):
        return skia.Rect.MakeLTRB(self.x - self.w, self.y - 600, self.x + self.w, self.y + 6000)

    def draw(self, c, res, t):
        w, h = self.w, 1300
        dy = 0.0
        if self.t_gone is not None:
            dy = ease_in_out(ramp(t, self.t_gone, 0.7)) * 5000
            if dy >= 4990:
                return
        c.save(); c.translate(0, dy)
        x0, y0 = self.x - w / 2, self.y - 70
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x0 + 40, y0 + 140, w, h), 120, 120), paint((0, 0, 0), 0.6, blur=90))
        body = skia.Paint(AntiAlias=True)
        body.setShader(skia.GradientShader.MakeLinear([skia.Point(0, y0), skia.Point(0, y0 + h)],
                       [skia.Color(96, 98, 104), skia.Color(54, 56, 60), skia.Color(30, 31, 34)], [0, 0.35, 1]))
        rr = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x0, y0, w, h), 120, 120)
        c.drawRRect(rr, body)
        c.drawRRect(rr, paint((255, 255, 255), 0.12, stroke=10))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x0 + 70, y0 + 30, w - 140, 60), 30, 30), paint((255, 255, 255), 0.10))
        draw_text(c, res, "PROMISE-O-MATIC", x0 + 160, y0 + 470, 150, "mono", (214, 216, 220), 0.95, 0.08)
        draw_text(c, res, "MODEL E  ·  SINCE 2016", x0 + 160, y0 + 640, 92, "mono", (150, 152, 158), 0.95, 0.06)
        for k in range(7):  # speaker grille
            c.drawCircle(x0 + w - 520 + (k % 4) * 90, y0 + 800 + (k // 4) * 90, 20, paint((18, 18, 20), 0.9))
        busy = self.rc.busy(t)
        on = busy > 0 and (math.sin(t * 22) > -0.3)
        lx, ly = x0 + w - 230, y0 + 420
        if on:
            c.drawCircle(lx, ly, 120, paint(OCHRE, 0.5, blur=60))
        c.drawCircle(lx, ly, 48, paint(OCHRE if on else (96, 76, 44), 1.0))
        sw = self.rc.w + 240
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(self.x - sw / 2, self.y - 45, sw, 90), 40, 40), paint((8, 8, 10), 1.0))
        c.drawRect(skia.Rect.MakeXYWH(self.x - sw / 2 + 30, self.y + 10, sw - 60, 12), paint(OCHRE, 0.45 + 0.5 * busy))
        c.drawRect(skia.Rect.MakeXYWH(self.x - sw / 2 + 30, self.y - 10, sw - 60, 40), paint(OCHRE, 0.3 * busy, blur=24))
        c.restore()


class Receipt(Item):
    """Paper that feeds UP out of the slot at (x, y). rows: dicts with t (print time), h (height) and a kind.
    The newest row sits just above the slot; older rows ride up with the paper, so it reads top-down in order."""
    z = 50

    def __init__(self, x=0, y=0, w=2600):
        super().__init__(-1.0, None, None, False)
        self.x, self.y, self.w = x, y, w
        self.rows = []
        self.t_tear = None

    def add(self, t, h, kind, **kw):
        self.rows.append(dict(t=t, h=h, kind=kind, **kw))
        return self

    def _p(self, r, t):
        return ease_out_cubic(ramp(t, r["t"], r.get("dur", 0.42)))

    def feed(self, t):
        return 160 + sum(r["h"] * self._p(r, t) for r in self.rows)

    def busy(self, t):
        return max([1.0 if r["t"] <= t < r["t"] + r.get("dur", 0.42) else 0.0 for r in self.rows] + [0.0])

    def row_top(self, k, t):
        """World y of the top of row k at time t (rows printed later sit below it)."""
        after = sum(r["h"] * self._p(r, t) for r in self.rows[k + 1:])
        own = self.rows[k]["h"] * self._p(self.rows[k], t)
        return self.y - 90 - after - own

    def bounds(self, res):
        return skia.Rect.MakeLTRB(self.x - 6000, self.y - 40000, self.x + 6000, self.y + 400)

    def draw(self, c, res, t):
        if self.t_tear is not None and t > self.t_tear + 0.05:
            return
        f = self.feed(t)
        x0 = self.x - self.w / 2
        top = self.y - f
        c.drawRect(skia.Rect.MakeLTRB(x0 + 50, top + 60, x0 + self.w + 50, self.y), paint((0, 0, 0), 0.5, blur=70))
        p = skia.Path(); p.moveTo(x0, self.y); p.lineTo(x0, top)
        n = 26
        for i in range(n + 1):
            p.lineTo(x0 + i * self.w / n, top - (28 if i % 2 else 0))
        p.lineTo(x0 + self.w, self.y); p.close()
        pp = skia.Paint(AntiAlias=True)
        pp.setShader(skia.GradientShader.MakeLinear([skia.Point(x0, 0), skia.Point(x0 + self.w, 0)],
                     [skia.Color(230, 227, 218), skia.Color(*PAPER), skia.Color(*PAPER), skia.Color(224, 220, 210)], [0, 0.12, 0.88, 1]))
        c.drawPath(p, pp)
        sh = skia.Paint(AntiAlias=True)
        sh.setShader(skia.GradientShader.MakeLinear([skia.Point(0, self.y), skia.Point(0, self.y - 240)],
                     [skia.Color(0, 0, 0, 80), skia.Color(0, 0, 0, 0)], [0, 1]))
        c.drawRect(skia.Rect.MakeLTRB(x0, self.y - 240, x0 + self.w, self.y), sh)
        c.save()
        c.clipRect(skia.Rect.MakeLTRB(self.x - 9000, self.y - 60000, self.x + 9000, self.y - 20))
        for k, r in enumerate(self.rows):
            if t < r["t"] - 0.01:
                continue
            tp = self.row_top(k, t)
            if tp + r["h"] < self.y - 40000:
                continue
            getattr(self, "draw_" + r["kind"])(c, res, t, r, tp)
        c.restore()

    # --- row kinds
    def draw_text(self, c, res, t, r, top):
        size = r.get("size", 150)
        col = r.get("rgb", THERMAL)
        y = top + r["h"] * 0.5 + size * 0.36
        if r.get("left") is not None:
            draw_text(c, res, r["left"], self.x - self.w / 2 + 130, y, size, r.get("font", "mono"), col, 1.0, 0.02)
            draw_text(c, res, r["right"], self.x + self.w / 2 - 130, y, size, r.get("font", "mono"), col, 1.0, 0.02, "right")
        else:
            draw_text(c, res, r["text"], self.x, y, size, r.get("font", "mono"), col, 1.0, r.get("track", 0.02), "center")
        st = r.get("strike")
        if st is not None and t > st:
            u = ease_out_cubic(clamp((t - st) / 0.3))
            tw = text_width(res, r.get("text") or r["right"], size, r.get("font", "mono"), r.get("track", 0.02))
            xs = self.x - tw / 2 if r.get("left") is None else self.x + self.w / 2 - 130 - tw
            c.drawRect(skia.Rect.MakeXYWH(xs - 30, y - size * 0.38, (tw + 60) * u, size * 0.13), paint(CRIMSON, 1.0))

    def draw_rule(self, c, res, t, r, top):
        y = top + r["h"] / 2
        p = paint(THERMAL, 0.85, stroke=12)
        p.setPathEffect(skia.DashPathEffect.Make([40, 26], 0))
        c.drawLine(self.x - self.w / 2 + 120, y, self.x + self.w / 2 - 120, y, p)

    def draw_big(self, c, res, t, r, top):
        """A row that prints bigger than the paper: overflows both edges (the EPIC line)."""
        size = r["size"]
        y = top + r["h"] * 0.5 + size * 0.36
        if r.get("bar"):
            tw = text_width(res, r["text"], size, "cond", 0.02)
            c.drawRect(skia.Rect.MakeXYWH(self.x - tw / 2 - 90, top + r["h"] * 0.5 - size * 0.52, tw + 180, size * 0.98), paint(r["bar"], 1.0))
        draw_text(c, res, r["text"], self.x, y, size, "cond", r.get("rgb", THERMAL), 1.0, 0.02, "center")

    def draw_photo(self, c, res, t, r, top):
        im = res.image(r["key"])
        w = r["w"]; h = w * im.height() / im.width()
        if r.get("crop"):
            h = w / r["crop"]
        cx, cy = self.x + r.get("dx", 0), top + r["h"] / 2
        c.save(); c.translate(cx, cy); c.rotate(r.get("rot", 0))
        b = 46
        c.drawRect(skia.Rect.MakeXYWH(-w / 2 - b + 20, -h / 2 - b + 50, w + 2 * b, h + 2 * b), paint((0, 0, 0), 0.4, blur=40))
        c.drawRect(skia.Rect.MakeXYWH(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b), paint((252, 251, 248), 1.0))
        src = skia.Rect.MakeWH(im.width(), im.height())
        if r.get("crop"):
            sh = im.width() / r["crop"]; sy = (im.height() - sh) * r.get("fy", 0.3)
            src = skia.Rect.MakeXYWH(0, sy, im.width(), sh)
        c.drawImageRect(im, src, skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h), SAMPLING, skia.Paint(AntiAlias=True))
        # paper clip
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2 + 120, -h / 2 - b - 90, 90, 260), 45, 45), paint((190, 194, 200), 1.0, stroke=18))
        if r.get("label"):
            draw_text(c, res, r["label"], 0, h / 2 + b + 120, 96, "mono", THERMAL, 1.0, 0.04, "center")
        c.restore()

    def draw_cursor(self, c, res, t, r, top):
        size = r.get("size", 200)
        y = top + r["h"] * 0.5 + size * 0.36
        xl = self.x - self.w / 2 + 130
        tw = draw_text(c, res, r["text"], xl, y, size, "mono", THERMAL, 1.0, 0.02)
        x1 = self.x + self.w / 2 - 130
        c.drawRect(skia.Rect.MakeLTRB(xl + tw + 40, y + 24, x1, y + 40), paint(THERMAL, 0.9))
        if math.sin(t * 2 * math.pi * 1.6) > 0:
            c.drawRect(skia.Rect.MakeXYWH(xl + tw + 70, y - size * 0.72, size * 0.5, size * 0.84), paint(CRIMSON, 1.0))


# --------------------------------------------------------------------------- other items
class PriceTag(Item):
    """A shop price tag that swings in; at t_cut the old price is struck and a lower one drops in."""
    z = 40

    def __init__(self, x, y, w, rot, old, new, t_in, t_cut, label):
        super().__init__(t_in, None, None, False)
        self.x, self.y, self.w, self.rot, self.old, self.new, self.t_cut, self.label = x, y, w, rot, old, new, t_cut, label

    def bounds(self, res):
        return skia.Rect.MakeLTRB(self.x - self.w, self.y - self.w, self.x + self.w, self.y + self.w)

    def draw(self, c, res, t):
        u = ramp(t, self.t_in, 0.5) * self.fade(t)
        if u <= 0:
            return
        sw = math.sin((t - self.t_in) * 7) * 9 * math.exp(-(t - self.t_in) * 2.2)
        w, h = self.w, self.w * 0.62
        c.save(); c.translate(self.x, self.y - (1 - ease_out_back(u, 1.5)) * 500); c.rotate(self.rot + sw)
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2 + 20, 40, w, h), 40, 40), paint((0, 0, 0), 0.45 * u, blur=40))
        tag = skia.Path()
        tag.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2, 0, w, h), 40, 40))
        c.drawPath(tag, paint((252, 214, 96), u))
        c.drawCircle(0, 90, 34, paint((30, 28, 26), u))
        c.drawLine(0, 90, 0, -400, paint((210, 205, 195), u, stroke=10))
        draw_text(c, res, self.label, 0, 230, w * 0.11, "cond", INK, u, 0.08, "center")
        cut = ramp(t, self.t_cut, 0.3)
        draw_text(c, res, self.old, 0, h * 0.70, w * 0.26 * (1 - 0.35 * cut), "cond", INK, u * (1 - 0.45 * cut), 0.0, "center")
        if cut > 0:
            tw = text_width(res, self.old, w * 0.26 * 0.65, "cond") + 40
            c.drawRect(skia.Rect.MakeXYWH(-tw / 2, h * 0.70 - w * 0.07, tw * ease_out_cubic(cut), 24), paint(CRIMSON, 1.0))
            nu = ramp(t, self.t_cut + 0.15, 0.3)
            draw_text(c, res, self.new, 0, h * 0.96 + (1 - ease_out_back(nu, 1.6)) * -120, w * 0.2, "cond", CRIMSON, nu, 0.0, "center")
        c.restore()


class Dissolve(Item):
    """The $100 bill breaks into particles (each takes its colour from the bill) that fly and settle into the
    letters of a phrase. When they land, the clean type fades up under them and the particles fade away."""
    z = 65

    def __init__(self, doc, key, bx, by, bw, text, tx, ty, size, t0, dur=1.6, n=2600, seed=5, font_file="cond.ttf", t_show=-1.0):
        super().__init__(t_show, None, None, False)
        self.key, self.bx, self.by, self.bw, self.text, self.tx, self.ty, self.size = key, bx, by, bw, text, tx, ty, size
        self.t0, self.dur = t0, dur
        rng = np.random.default_rng(seed)
        im = Image.open(doc.prep / "photos" / f"{key}.jpg").convert("RGB")
        self.aspect = im.height / im.width
        small = np.asarray(im.resize((200, max(1, int(200 * self.aspect)))))
        bh = bw * self.aspect
        sx = rng.uniform(0, 1, n); sy = rng.uniform(0, 1, n)
        cols = small[(sy * (small.shape[0] - 1)).astype(int), (sx * (small.shape[1] - 1)).astype(int)]
        self.start = np.stack([bx - bw / 2 + sx * bw, by - bh / 2 + sy * bh], 1)
        # target points: inside the glyphs, rendered once with PIL at a working scale
        font = ImageFont.truetype(str(doc.dir / "fonts" / font_file), 200)
        l, tp, r, b = font.getbbox(text)
        mask = Image.new("L", (r - l + 20, b - tp + 20), 0)
        ImageDraw.Draw(mask).text((10 - l, 10 - tp), text, font=font, fill=255)
        ys, xs = np.nonzero(np.asarray(mask) > 128)
        pick = rng.integers(0, len(xs), n)
        k = size / 200.0
        tw = (r - l) * k
        self.end = np.stack([tx - tw / 2 + (xs[pick] - 10) * k, ty - size * 0.72 + (ys[pick] - 10) * k], 1)
        self.cols = cols
        self.delay = sx * 0.3 * dur + rng.uniform(0, 0.25, n)
        self.ctrl = (self.start + self.end) / 2 + np.stack([rng.normal(0, 900, n), rng.normal(-900, 500, n)], 1)
        self.r = rng.uniform(12, 22, n)

    def bounds(self, res):
        return skia.Rect.MakeLTRB(min(self.bx, self.tx) - 6000, min(self.by, self.ty) - 4000, max(self.bx, self.tx) + 6000, max(self.by, self.ty) + 4000)

    def draw(self, c, res, t):
        im = res.image(self.key)
        bh = self.bw * self.aspect
        front = clamp((t - self.t0) / (0.3 * self.dur))
        show = ramp(t, self.t_in, 0.35)
        if front < 1 and show > 0:
            p = skia.Paint(AntiAlias=True); p.setAlphaf(show)
            c.save()
            cut = self.bx - self.bw / 2 + self.bw * front
            c.clipRect(skia.Rect.MakeLTRB(cut, self.by - bh, self.bx + self.bw, self.by + bh))
            dy = (1 - ease_out_cubic(show)) * 300
            c.drawRect(skia.Rect.MakeXYWH(self.bx - self.bw / 2 + 30, self.by - bh / 2 + 60 + dy, self.bw, bh), paint((0, 0, 0), 0.45 * show, blur=50))
            c.drawImageRect(im, skia.Rect.MakeXYWH(self.bx - self.bw / 2, self.by - bh / 2 + dy, self.bw, bh), SAMPLING, p)
            c.restore()
        if t < self.t0:
            return
        land = ramp(t, self.t0 + self.dur + 0.2, 0.45)
        if land < 1 and self.fade(t) > 0.99:
            q = np.clip((t - self.t0 - self.delay) / (self.dur * 0.6), 0, 1)
            e = q * q * (3 - 2 * q)
            a = (1 - e)[:, None] ** 2 * self.start + 2 * ((1 - e) * e)[:, None] * self.ctrl + (e * e)[:, None] * self.end
            for i in np.nonzero(t - self.t0 > self.delay)[0]:
                col = self.cols[i] if e[i] < 0.5 else (np.array(self.cols[i]) * (1 - e[i]) + np.array(OCHRE) * e[i])
                c.drawCircle(float(a[i, 0]), float(a[i, 1]), float(self.r[i]), paint(tuple(int(v) for v in col), 1 - land))
        if land > 0:
            draw_text(c, res, self.text, self.tx, self.ty, self.size, "cond", OCHRE, land * self.fade(t), 0.0, "center")


class Tear(Item):
    """At t0 the visible receipt tears into five strips; each strip flies, turns and shrinks onto its chain link."""
    z = 66

    def __init__(self, src_rect, dst, t0, dur=0.9):
        super().__init__(t0, None, None, False)
        self.src, self.dst, self.t0, self.dur = src_rect, dst, t0, dur

    def bounds(self, res):
        return skia.Rect.MakeLTRB(-40000, -40000, 80000, 40000)

    def draw(self, c, res, t):
        x0, y0, x1, y1 = self.src
        n = len(self.dst)
        bh = (y1 - y0) / n
        for i, (dx, dy, dw, dh) in enumerate(self.dst):
            u = ease_in_out(clamp((t - self.t0 - i * 0.06) / self.dur))
            if u >= 1:
                continue
            sx, sy, sw, sh = (x0 + x1) / 2, y0 + bh * (i + 0.5), x1 - x0, bh
            cx, cy = sx + (dx - sx) * u, sy + (dy - sy) * u - math.sin(u * math.pi) * 1400
            w, h = sw + (dw - sw) * u, sh + (dh - sh) * u
            a = 1 - clamp((u - 0.75) / 0.25)
            c.save(); c.translate(cx, cy); c.rotate((i - 2) * 9 * math.sin(u * math.pi))
            c.drawRect(skia.Rect.MakeXYWH(-w / 2 + 30, -h / 2 + 50, w, h), paint((0, 0, 0), 0.35 * a, blur=40))
            c.drawRect(skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h), paint(PAPER, a))
            # torn edges: a few teeth top and bottom
            for k in range(12):
                xx = -w / 2 + (k + 0.5) * w / 12
                c.drawRect(skia.Rect.MakeXYWH(xx - w / 48, -h / 2 - 18, w / 24, 18), paint(PAPER, a))
            for k in range(4):
                c.drawRect(skia.Rect.MakeXYWH(-w * 0.38, -h * 0.3 + k * h * 0.18, w * 0.76 * (0.5 + 0.5 * ((k * 37 + i * 13) % 10) / 10), max(6, h * 0.05)),
                           paint(THERMAL, 0.5 * a))
            c.restore()


class Chain5(Item):
    """Five steel links drawn in code, appearing at `times`. active(t) -> index of the link in focus (others dim to
    0.35), or None. Labels (1-5 or short words) sit on tags above/below each link."""
    z = 40

    def __init__(self, x, y, lw, times, active, labels, t_lbl):
        super().__init__(times[0], None, None, False)
        self.x, self.y, self.lw, self.times, self.active, self.labels, self.t_lbl = x, y, lw, times, active, labels, t_lbl

    def link_xy(self, i):
        return self.x + (i - 2) * self.lw * 0.80, self.y

    def bounds(self, res):
        return skia.Rect.MakeLTRB(self.x - self.lw * 5, self.y - self.lw * 3, self.x + self.lw * 5, self.y + self.lw * 3)

    def draw(self, c, res, t):
        lw, lh = self.lw, self.lw * 0.52
        for i in range(5):
            u = ramp(t, self.times[i], 0.4)
            if u <= 0:
                continue
            e = ease_out_back(u, 1.4)
            act = self.active(t)
            k = 1.0 if act is None or act == i else STEEL_DIM
            cx, cy = self.link_xy(i)
            vertical = i % 2 == 1
            w, h = (lw, lh) if not vertical else (lw, lh * 0.55)
            c.save(); c.translate(cx, cy); c.scale(0.6 + 0.4 * e, 0.6 + 0.4 * e)
            rr = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h), h / 2, h / 2)
            c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2 + 22, -h / 2 + 50, w, h), h / 2, h / 2),
                        paint((0, 0, 0), 0.4 * u, stroke=lh * 0.26, blur=26))
            c.drawRRect(rr, paint((44, 46, 50), u, stroke=lh * 0.30))
            steel = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=lh * 0.24)
            steel.setShader(skia.GradientShader.MakeLinear([skia.Point(0, -h / 2), skia.Point(0, h / 2)],
                            [skia.Color(240, 242, 244), skia.Color(156, 162, 168), skia.Color(92, 96, 102)], [0.0, 0.5, 1.0]))
            steel.setAlphaf(u)
            c.drawRRect(rr, steel)
            if act == i:
                c.drawRRect(rr, paint(OCHRE, 0.55, stroke=lh * 0.10))
                c.drawRRect(rr, paint(OCHRE, 0.25, stroke=lh * 0.45, blur=50))
            if k < 1:
                c.drawRRect(rr, paint((14, 14, 16), 1 - k, stroke=lh * 0.34))
            c.restore()
            lu = ramp(t, self.t_lbl[i], 0.3) * (1 - ramp(t, getattr(self, "t_lbl_out", 1e9), 0.4))
            if lu > 0:
                ty = cy + lh * 0.5 + lh * 0.95
                col = LIGHT if (act is None or act == i) else (110, 108, 104)
                draw_text(c, res, self.labels[i], cx, ty, lh * 0.42, "cond", col, lu, 0.04, "center")


class Check(Item):
    """A government cheque, drawn in code and labelled illustration (no real cheque is shown)."""
    z = 35

    def __init__(self, x, y, w, rot, t_in, t_out=None):
        super().__init__(t_in, t_out, None, False)
        self.x, self.y, self.w, self.rot = x, y, w, rot

    def bounds(self, res):
        return skia.Rect.MakeLTRB(self.x - self.w, self.y - self.w, self.x + self.w, self.y + self.w)

    def draw(self, c, res, t):
        u = ramp(t, self.t_in, 0.45)
        a = clamp(u * 2) * self.fade(t)
        if a <= 0:
            return
        w, h = self.w, self.w * 0.44
        c.save(); c.translate(self.x + (1 - ease_out_cubic(u)) * -900, self.y); c.rotate(self.rot)
        c.drawRect(skia.Rect.MakeXYWH(-w / 2 + 30, -h / 2 + 70, w, h), paint((0, 0, 0), 0.45 * a, blur=60))
        g = skia.Paint(AntiAlias=True)
        g.setShader(skia.GradientShader.MakeLinear([skia.Point(-w / 2, 0), skia.Point(w / 2, 0)],
                    [skia.Color(214, 232, 220), skia.Color(236, 244, 236), skia.Color(206, 226, 214)], [0, 0.5, 1]))
        g.setAlphaf(a)
        c.drawRect(skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h), g)
        c.drawRect(skia.Rect.MakeXYWH(-w / 2 + 40, -h / 2 + 40, w - 80, h - 80), paint((60, 110, 80), 0.6 * a, stroke=8))
        s = w / 3000
        draw_text(c, res, "TREASURY OF EVERYONE", -w / 2 + 140 * s, -h / 2 + 260 * s, 150 * s, "cond", (40, 80, 56), a, 0.06)
        draw_text(c, res, "PAY TO", -w / 2 + 140 * s, -h / 2 + 620 * s, 110 * s, "mono", (40, 60, 50), a)
        draw_text(c, res, "EVERYONE", -w / 2 + 600 * s, -h / 2 + 640 * s, 230 * s, "cond", INK, a, 0.04)
        c.drawRect(skia.Rect.MakeXYWH(-w / 2 + 600 * s, -h / 2 + 680 * s, 1500 * s, 8 * s), paint(INK, 0.6 * a))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(w / 2 - 980 * s, -h / 2 + 470 * s, 820 * s, 240 * s), 20 * s, 20 * s), paint(INK, 0.8 * a, stroke=10 * s))
        draw_text(c, res, "$ MONTHLY", w / 2 - 570 * s, -h / 2 + 640 * s, 140 * s, "cond", INK, a, 0.04, "center")
        draw_text(c, res, "ILLUSTRATION", w / 2 - 160 * s, h / 2 - 90 * s, 70 * s, "mono", (60, 90, 70), 0.8 * a, 0.08, "right")
        c.restore()


class Owner(Item):
    """A tag on a string: OWNER: ? (the question Musk does not raise)."""
    z = 62

    def __init__(self, x, y, size, t_in, rot=-6):
        super().__init__(t_in, None, None, False)
        self.x, self.y, self.size, self.rot = x, y, size, rot

    def bounds(self, res):
        return skia.Rect.MakeLTRB(self.x - self.size * 6, self.y - self.size * 4, self.x + self.size * 6, self.y + self.size * 4)

    def draw(self, c, res, t):
        u = ramp(t, self.t_in, 0.4) * self.fade(t)
        if u <= 0:
            return
        sw = math.sin((t - self.t_in) * 6) * 7 * math.exp(-(t - self.t_in) * 2)
        tw = text_width(res, "OWNER: ?", self.size, "cond", 0.04)
        W, H = tw + self.size * 0.9, self.size * 1.4
        c.save(); c.translate(self.x, self.y); c.rotate(self.rot + sw); c.scale(0.7 + 0.3 * ease_out_back(u, 1.6), 0.7 + 0.3 * ease_out_back(u, 1.6))
        c.drawLine(-W / 2 + 40, -H / 2, -W / 2 - 300, -H / 2 - 500, paint(CREAM, u, stroke=12))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-W / 2 + 20, -H / 2 + 50, W, H), 30, 30), paint((0, 0, 0), 0.4 * u, blur=40))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-W / 2, -H / 2, W, H), 30, 30), paint(CREAM, u))
        draw_text(c, res, "OWNER: ", -tw / 2, self.size * 0.36, self.size, "cond", INK, u, 0.04)
        qx = -tw / 2 + text_width(res, "OWNER: ", self.size, "cond", 0.04)
        draw_text(c, res, "?", qx, self.size * 0.36, self.size, "cond", CRIMSON, u, 0.04)
        c.restore()


class Staircase(Item):
    """BASIC -> HIGH -> EPIC as three steps that each grow taller than the last (line 6)."""
    z = 55

    def __init__(self, x, y, unit, times, t_out=None):
        super().__init__(times[0], t_out, None, False)
        self.x, self.y, self.unit, self.times = x, y, unit, times

    def bounds(self, res):
        return skia.Rect.MakeLTRB(self.x - self.unit * 5, self.y - self.unit * 6, self.x + self.unit * 5, self.y + self.unit)

    def draw(self, c, res, t):
        words = [("BASIC", 1.0, (190, 186, 178)), ("HIGH", 2.0, OCHRE), ("EPIC", 3.4, CRIMSON)]
        bw = self.unit * 1.7
        a0 = self.fade(t)
        for i, (wd, hh, col) in enumerate(words):
            u = ease_out_back(ramp(t, self.times[i], 0.45), 1.3)
            if u <= 0:
                continue
            x = self.x + (i - 1) * (bw + self.unit * 0.35)
            H = self.unit * hh * u
            r = skia.Rect.MakeLTRB(x - bw / 2, self.y - H, x + bw / 2, self.y)
            c.drawRect(skia.Rect.MakeLTRB(r.left() + 30, r.top() + 60, r.right() + 30, r.bottom() + 30), paint((0, 0, 0), 0.45 * a0, blur=50))
            c.drawRect(r, paint(col, a0))
            draw_text(c, res, wd, x, self.y - H - self.unit * 0.18, self.unit * 0.62, "cond", LIGHT, a0 * clamp(u), 0.04, "center")


# --------------------------------------------------------------------------- the film
def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    from engine import LOOKS
    look = dict(LOOKS["charcoal"], grade=(1.03, 1.0, 0.97), glow=0.03, vignette=0.38, curve=0.14, dim=(6, 6, 7), grain=0.010)
    film = Film(doc.duration, fps=30, look=look)
    film.fade_in = 0.0
    film.fade_out = 0.0
    film.auto_cues = False
    film.auto_whoosh = False
    S = lambda t, k, rot=0.0, st=0.25: film.shot(t, k[0], k[1], k[2], rot=rot, strength=st)
    CY0 = -1550          # camera height for the printer act: slot in the lower third, paper rising above it

    # ---------------- the receipt (slot at 0, 0; paper rises above it)
    rc = Receipt(0, 0, 2600)
    film.add(Glow(0, -1600, 6200, (255, 200, 130), 0.50))
    film.add(Glow(4600, -1700, 6400, (255, 180, 100), 0.42))
    film.add(Grid(4000, -1500, 26000, 12000, 520, a=0.045))

    t0 = 0.0
    rc.add(t0, 240, "text", text="* * * * * * * * * * *", size=120, dur=0.25)
    rc.add(t0 + 0.2, 320, "text", text="THE PROMISE", size=240, font="cond", track=0.10, dur=0.3)
    rc.add(t0 + 0.45, 200, "text", text="CUSTOMER: EVERYONE", size=110)
    rc.add(W(0, "ఏడాది") - 0.1, 200, "text", text="GROWS EVERY YEAR", size=110, rgb=(170, 40, 40))
    rc.add(E(0) - 0.25, 120, "rule")
    rc.add(L(1) + 0.15, 260, "text", left="2016", right="UBI", size=190)
    rc.add(W(1, "యూనివర్సల్") - 0.05, 230, "text", text="UNIVERSAL BASIC INCOME", size=150, strike=W(2, "కాదు") - 0.05)
    rc.add(W(1, "బతకడానికి") - 0.05, 200, "text", text="= ENOUGH TO SURVIVE", size=110)
    rc.add(E(1) - 0.2, 120, "rule")
    rc.add(L(2) + 0.15, 260, "text", left="2023", right="UHI", size=190)
    rc.add(W(2, "హై") - 0.1, 300, "text", text="UNIVERSAL HIGH INCOME", size=200, font="cond", track=0.04)
    rc.add(E(2) - 0.2, 120, "rule")
    rc.add(L(3) + 0.15, 260, "text", left="JUL 2026", right="2036", size=190)
    rc.add(W(3, "విలువే") - 0.1, 260, "text", text="MONEY WON'T MATTER", size=180, font="cond", track=0.04)
    rc.add(W(3, "పడిపోవడమే") - 0.1, 200, "text", text="PRICES FALL, NOT RISE", size=120)
    rc.add(E(3) - 0.2, 120, "rule")
    rc.add(L(4) + 0.15, 260, "text", left="DEC 2026", right="UEI", size=190)
    t_epic = W(4, "ఎపిక్") - 0.12
    rc.add(t_epic, 780, "big", text="EPIC INCOME", size=640, rgb=LIGHT, bar=CRIMSON, dur=0.30)
    rc.add(W(4, "ఐదు") - 0.05, 230, "text", text="IN 5-10 YEARS", size=160, font="cond", track=0.06)
    rc.add(E(4) - 0.2, 120, "rule")
    rc.add(W(5, "సంపదని") - 0.1, 220, "text", text="WEALTH UNIT: ENERGY + MASS", size=110)
    rc.add(E(5) - 0.3, 120, "rule")
    rc.add(W(6, "బేసిక్") - 0.05, 200, "text", left="BASIC", right="2016", size=120)
    rc.add(W(6, "హై") - 0.05, 200, "text", left="HIGH", right="2023", size=120)
    rc.add(W(6, "ఎపిక్") - 0.05, 200, "text", left="EPIC", right="2026", size=120)
    rc.add(W(6, "మారలేదు") - 0.2, 120, "rule")
    t_paid = W(6, "కడతారు") - 0.25
    rc.add(t_paid, 340, "cursor", text="PAID BY:", size=190)
    t_tear = W(7, "విడదీస్తే") - 0.1
    rc.t_tear = t_tear
    film.add(rc)
    film.add(Printer(rc, 0, 0, t_out=t_tear + 0.2))

    SX = 4500

    # ---- line 0: the printer starts at once; THE PROMISE / GREW on the right
    film.add(Slam("THE PROMISE", 3900, -2550, 950, -0.2, rgb=OCHRE, z=20, t_out=E(0) - 0.3, punch=0.0))
    film.add(Slam("GREW", 3900, -900, 1500, W(0, "ఏడాది") - 0.05, rgb=LIGHT, z=20, t_out=E(0) - 0.3))
    film.add(Slam("EVERY YEAR", 3900, -100, 520, W(0, "పెద్దదవుతూ") - 0.05, rgb=INK, bar=OCHRE, bar_h=0.92, z=60, t_out=E(0) - 0.3))
    S(-0.5, fit(2000, -1300, 8000, 4300))
    S(W(0, "ఎందుకంటే"), fit(2700, CY0 + 100, 8096, 4400), rot=-0.2)
    S(E(0) - 0.3, fit(2500, CY0, 8624, 4664), rot=0.2)

    # ---- line 1: 2016, Musk on stage (cut-out); BASIC = survive
    film.add(Slam("2016", SX, -2550, 1250, L(1) + 0.1, rgb=OCHRE, z=20, t_out=E(1) - 0.2))
    film.add(Cutout(film, "Y16", SX + 300, -750, 2800, t_in=L(1), t_out=E(1) - 0.2, par=0.04))
    film.add(Slam("BASIC", 2350, -1500, 620, W(1, "బేసిక్") - 0.1, rgb=INK, bar=CREAM, bar_h=0.92, z=60, t_out=E(1) - 0.2))
    film.add(Slam("= SURVIVE", 2350, -750, 420, W(1, "బతకడానికి"), rgb=LIGHT, z=60, t_out=E(1) - 0.2, punch=0.15))
    film.add(Slam("SAID TO CNBC, NOV 2016  ·  PHOTO: TESLA MEETING 2016", SX + 300, 1050, 220, L(1) + 0.4, rgb=(205, 200, 192), z=60, t_out=E(1) - 0.2, punch=0.0))
    S(L(1) + 0.25, fit(3200, CY0 - 100, 8448, 4664), rot=-0.3)
    S(W(1, "యూనివర్సల్"), fit(2600, CY0, 7920, 4400), rot=0.0)
    S(W(1, "బతకడానికి"), fit(3000, CY0 + 100, 8272, 4488), rot=0.3)

    # ---- line 2: 2023, AI Safety Summit photo; BASIC struck on the paper; HIGH
    film.add(Slam("2023", SX, -2550, 1250, L(2) + 0.1, rgb=OCHRE, z=20, t_out=E(2) - 0.2))
    film.add(PrintX("B23", SX + 400, -650, 2400, rot=2.5, t_in=L(2) - 0.1, t_out=E(2) - 0.2, pin=False,
                    label="AI SAFETY SUMMIT · UK · NOV 2023"))
    film.add(Slam("NOT BASIC.", 2350, -1650, 440, W(2, "కాదు") - 0.05, rgb=(205, 200, 192), z=60, t_out=E(2) - 0.2, punch=0.1))
    film.add(Slam("HIGH", 2350, -750, 800, W(2, "హై") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60, t_out=E(2) - 0.2))
    S(L(2) + 0.2, fit(3400, CY0, 8624, 4664), rot=0.3)
    S(W(2, "కాదు") - 0.1, fit(2000, -1500, 7800, 4200), rot=-0.2)
    S(W(2, "హై"), fit(3000, CY0, 8272, 4488), rot=0.0)

    # ---- line 3: July 2026: money won't matter by 2036; prices fall
    film.add(Slam("JULY 2026", SX, -2550, 1100, L(3) + 0.1, rgb=OCHRE, z=20, t_out=W(3, "ముప్పై") - 0.45))
    film.add(Slam("2036", SX, -2550, 1250, W(3, "ముప్పై") - 0.05, rgb=CRIMSON, z=20, t_out=E(3) - 0.2))
    film.add(Slam("MONEY WON'T MATTER", SX, -1650, 520, W(3, "విలువే") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60, t_out=E(3) - 0.2))
    tcut = W(3, "పడిపోవడమే") - 0.05
    for k, (dx, rot, old, new, lab) in enumerate([(-1850, -6, "$4.99", "$0.49", "MILK"), (0, 4, "$29", "$2.90", "T-SHIRT"),
                                                  (1850, -3, "$899", "$89", "PHONE")]):
        tg = PriceTag(SX + dx, -900, 1500, rot, old, new, W(3, "సమస్య") - 0.1 + k * 0.12, tcut + k * 0.1, lab)
        tg.t_out = E(3) - 0.2
        film.add(tg)
    film.add(Slam("PRICES FALL", SX, 750, 480, tcut + 0.35, rgb=CRIMSON, z=60, t_out=E(3) - 0.2))
    S(L(3) + 0.2, fit(3000, CY0, 8624, 4664), rot=-0.3)
    S(W(3, "విలువే") - 0.2, fit(3600, CY0, 8448, 4576), rot=0.0)
    S(W(3, "సమస్య"), fit(4600, -1350, 7568, 4136), rot=0.3)
    S(E(3) - 0.2, fit(4400, -1350, 7744, 4224), rot=0.0)

    # ---- line 4: Dec 2026: EPIC prints wider than the paper. Hit 1 of 2.
    film.add(Cutout(film, "MS", SX + 500, -650, 3000, t_in=L(4), t_out=E(4) - 0.2, par=0.04))
    film.add(Flash(0, -400, 4200, t_epic + 0.05, rgb=(255, 120, 90), a=0.5))
    film.cue("impact", t_epic + 0.05, 0.6)
    film.shake(t_epic + 0.05, 16, 0.35)
    film.add(Slam("5-10 YRS", 2500, 500, 480, W(4, "ఐదు"), rgb=LIGHT, bar=CRIMSON, bar_h=0.92, z=60, t_out=E(4) - 0.2))
    S(L(4) + 0.15, fit(3000, CY0, 8448, 4576), rot=0.2)
    S(t_epic - 0.05, fit(300, -700, 5632, 3080), rot=0.0)
    S(t_epic + 0.5, fit(400, -650, 5280, 2904), rot=-0.6)
    S(W(4, "ఐదు"), fit(2400, CY0 + 300, 7920, 4312), rot=0.0)

    # ---- line 5: the bill dissolves into ENERGY + MASS; REMEMBER THIS
    t_dis = W(5, "ఎనర్జీ") - 0.6
    film.add(Slam("NOT DOLLARS", SX, -2450, 760, W(5, "డాలర్లలో") - 0.1, rgb=LIGHT, z=20, t_out=E(5) - 0.2))
    dz = Dissolve(doc, "DA", SX, -1500, 3600, "ENERGY + MASS", SX, -900, 900, t_dis, dur=1.6, t_show=L(5) - 0.1)
    dz.t_out = E(5) - 0.2
    film.add(dz)
    rem = StampX("REMEMBER THIS", SX + 900, 350, 300, rot=-6, t_in=W(5, "గుర్తుపెట్టుకోండి"), sfx=False, rgb=OCHRE)
    rem.t_out = E(5) - 0.2
    film.add(rem)
    S(L(5) + 0.2, fit(4000, CY0, 7744, 4224), rot=0.2)
    S(t_dis + 0.2, fit(4700, -1200, 7216, 3960), rot=0.0)
    S(W(5, "గుర్తుపెట్టుకోండి"), fit(5000, -900, 6688, 3696), rot=-0.3)

    # ---- line 6: the staircase, then PAID BY: ____ and the push into the blank
    film.add(Staircase(SX, 600, 720, [W(6, "బేసిక్") - 0.05, W(6, "హై") - 0.05, W(6, "ఎపిక్") - 0.05], t_out=t_paid - 0.3))
    film.add(Slam("3 NAMES IN 10 YEARS", SX, -2900, 500, W(6, "మూడుసార్లు") - 0.1, rgb=LIGHT, z=60, t_out=t_paid - 0.3))
    film.add(Slam("WHO PAYS?", SX - 800, -1500, 1000, t_paid + 0.35, rgb=CRIMSON, z=20, t_out=W(6, "ఖాళీగానే") - 0.6))
    film.add(StampX("NO PLAN YET", 250, 600, 230, rot=-4, t_in=W(6, "ఖాళీగానే") - 0.1, t_out=t_tear - 0.3, sfx=False, rgb=CRIMSON, z=70))
    S(L(6) + 0.2, fit(3600, CY0, 8624, 4664), rot=-0.2)
    S(W(6, "ఎపిక్"), fit(4000, CY0, 8448, 4576), rot=0.0)
    S(t_paid + 0.2, fit(2800, CY0 + 200, 8448, 4576), rot=0.0)
    S(W(6, "ఖాళీగానే") - 0.3, fit(700, -350, 4928, 2640), rot=0.0)
    S(E(6) + 0.1, fit(500, -300, 3784, 2024), rot=0.2)

    # ---- line 7: the receipt tears into five strips that become the five links. Hit 2 of 2.
    CX, CY, LW = 2600, -1500, 1900
    step = LW * 0.80
    links = [(CX + (i - 2) * step, CY, LW * 0.9, LW * 0.45) for i in range(5)]
    film.add(Tear((-1300, -4400, 1300, -150), links, t_tear, dur=1.1))
    times = [t_tear + 0.85 + 0.07 * i for i in range(5)]

    def active(t):
        for k in range(5):
            if L(8 + k) - 0.1 <= t < E(8 + k) + 0.25:
                return k
        return None
    lbls = ["1  ROBOTS", "2  CHEAP", "3  MONEY", "4  OWNER", "5  HAPPY"]
    nums = ["ఒకటి", "రెండు", "మూడు", "నాలుగు", "ఐదు"]
    chn = film.add(Chain5(CX, CY, LW, times, active, lbls, [W(8 + k, nums[k]) for k in range(5)]))
    chn.t_lbl_out = W(13, "మొదటి") - 0.3
    film.cue("snip", t_tear, 0.7)
    film.add(Slam("5 STEPS", CX, CY - 1750, 900, W(7, "ఐదు") - 0.05, rgb=OCHRE, z=20, t_out=L(8) - 0.7))
    film.add(Slam("MUSK'S LOGIC", CX, CY + 1150, 480, W(7, "ఐదు") + 0.25, rgb=INK, bar=CREAM, bar_h=0.92, z=60, t_out=L(8) - 0.7))
    S(t_tear - 0.3, fit(500, -1200, 5600, 3600), rot=0.0)
    S(t_tear + 0.6, fit(1800, CY - 600, 9600, 6000), rot=0.0, st=0.0)
    S(times[-1] + 0.3, fit(CX, CY - 400, 8200, 5000), rot=0.0)
    S(E(7), fit(CX, CY - 400, 7800, 4800), rot=0.2)

    # ---- lines 8-12: one link each; its picture rises above it, the other links dim to 0.35
    def lx(k):
        return CX + (k - 2) * step
    PY = CY - 2900
    out = lambda k: E(8 + k) + 0.15
    film.add(Cutout(film, "OB", lx(0) - 2100, PY + 250, 1150, t_in=L(8) - 0.1, t_out=out(0), par=0.03))
    film.add(PrintX("GF1", lx(0) + 800, PY - 100, 3300, rot=-2, t_in=L(8) + 0.1, t_out=out(0), pin=False, label="GIGAFACTORY TEXAS"))
    film.add(Slam("ROBOTS DO ALL WORK", lx(0), PY - 1500, 520, W(8, "మొత్తం") - 0.1, rgb=LIGHT, z=60, t_out=out(0)))
    for k, (dx, rot, old, new, lab) in enumerate([(-1250, -5, "$40", "$4", "FOOD"), (0, 3, "$1200", "$120", "RENT"), (1250, -2, "$90", "$9", "DOCTOR")]):
        tg = PriceTag(lx(1) + dx * 1.15, PY - 800, 1300, rot, old, new, L(9) + 0.1 + 0.1 * k, W(9, "చీప్") - 0.1 + 0.08 * k, lab)
        tg.t_out = out(1)
        film.add(tg)
    film.add(Slam("EVERYTHING CHEAP", lx(1), PY - 1500, 520, W(9, "చీప్") - 0.05, rgb=INK, bar=OCHRE, bar_h=0.92, z=60, t_out=out(1)))
    film.add(Check(lx(2), PY - 150, 3800, -3, L(10) + 0.05, t_out=out(2)))
    film.add(Slam("PRICES DON'T RISE?", lx(2), PY - 1500, 520, W(10, "అయినా") - 0.05, rgb=LIGHT, z=60, t_out=out(2)))
    film.add(Cutout(film, "OB", lx(3) - 500, PY + 200, 1350, t_in=L(11) - 0.1, t_out=out(3), par=0.03, flip=True))
    film.add(Owner(lx(3) + 1200, PY - 700, 340, W(11, "ఓనర్") - 0.05, rot=-6))
    film.items[-1].t_out = out(3)
    film.add(Slam("MUSK NEVER ASKS", lx(3), PY - 1550, 480, W(11, "ఎత్తడు") - 0.25, rgb=LIGHT, bar=CRIMSON, bar_h=0.92, z=60, t_out=out(3)))
    film.add(PrintX("PK", lx(4), PY - 150, 3300, rot=2, t_in=L(12) - 0.05, t_out=E(12) + 0.1, pin=False, label="HIGH PARK, TORONTO"))
    film.add(Slam("HAPPY WITHOUT WORK?", lx(4), PY - 1550, 520, W(12, "సంతోషంగానే") - 0.1, rgb=LIGHT, z=60, t_out=E(12) + 0.1))
    for k in range(5):
        S(L(8 + k) + 0.15, fit(lx(k), CY - 1700, 6000, 5900), rot=(-0.4 if k % 2 == 0 else 0.4))
        S(E(8 + k) - 0.05, fit(lx(k) + 150, CY - 1700, 5800, 5900), rot=0.0)

    # ---- line 13: pull back to the whole chain, then dive into link 1
    S(L(13) + 0.1, fit(CX, CY, 11000, 5600), rot=0.0, st=0.0)
    film.add(Slam("LINK 1", lx(0), CY + 160, 420, W(13, "మొదటి") - 0.05, rgb=OCHRE, z=95))
    S(W(13, "మొదటి") + 0.1, fit(lx(0), CY, 4200, 2600), rot=0.0)
    S(film.duration, fit(lx(0), CY, 2700, 1550), rot=0.0)
    return film
