"""Musk's Free Money: intro (0:00 to about 1:01), 16:9.

One camera over one paper desk. Real cut-out photos (white sticker outline, soft shadow, parallax against
the desk), big type BEHIND the subject, every hit on the spoken word. No long holds: the camera is always
moving, and it whips between clusters on the line changes.

Clusters, left to right (world units = 4K px at zoom 1):
  C0     0  2036 + Musk, money blowing away         line 0
  C1  8200  work optional, UNIVERSAL EPIC INCOME     line 1
  C2 17000  the interview (recreation) + Musk        line 2
  C3 26500  rockets landing, Model 3, CRAZY          line 3
  C4 36500  $1 trillion, Gigafactory, Optimus army   line 4
  C5 47000  same man: Musk -> robot -> money         line 5
  C6 56000  biggest change / biggest sales pitch     line 6
  C7 65500  the chain of five links                  lines 7-8, title
"""
import math
import os

import numpy as np
import skia

from engine import (HILITE, RED, BigText, Counter, Film, Item, PaperDoc, PenMark, Print, Stamp, StringLine, text_width,
                    clamp, draw_text, ease_in_out, ease_out_back, ease_out_cubic, paint, ramp, SAMPLING)

INK = (30, 28, 26)
ORANGE = (232, 92, 28)
GREEN = (40, 140, 84)


# --------------------------------------------------------------------------- new items
class Cutout(Item):
    """A background-removed photo with a white sticker outline and soft shadow (pre-baked *_s.png),
    sitting slightly above the desk: it drifts against the board as the camera moves (parallax),
    rises in with a small overshoot, and can slide off."""
    z = 30

    def __init__(self, film, key, x, y, w, t_in=-1.0, t_out=None, par=0.07, rot=0.0, rise=520, z=None,
                 exit_vec=None, flip=False, sfx=False):
        super().__init__(t_in, t_out, z, sfx)
        self.film, self.key, self.x, self.y, self.w = film, key, x, y, w
        self.par, self.rot, self.rise, self.exit_vec, self.flip = par, rot, rise, exit_vec, flip

    def size(self, res):
        im = res.image(f"cut/{self.key}_s.png")
        return self.w, self.w * im.height() / im.width()

    def bounds(self, res):
        w, h = self.size(res)
        r = max(w, h) * 0.75 + 800
        return skia.Rect.MakeLTRB(self.x - r, self.y - r, self.x + r, self.y + r)

    def draw(self, c, res, t):
        u = ramp(t, self.t_in, 0.55)
        a = clamp(u * 3) * self.fade(t)
        if a <= 0:
            return
        cx, cy, z, _ = self.film.camera(t)
        px, py = (cx - self.x) * self.par, (cy - self.y) * self.par * 0.6
        e = ease_out_back(u, 1.3)
        s = 0.94 + 0.06 * e
        dy = (1 - ease_out_cubic(u)) * self.rise
        if self.exit_vec and self.t_out is not None:
            v = ease_in_out(ramp(t, self.t_out, 0.6)); px += self.exit_vec[0] * v; py += self.exit_vec[1] * v
        w, h = self.size(res)
        c.save()
        c.translate(self.x + px, self.y + py + dy); c.rotate(self.rot); c.scale(-s if self.flip else s, s)
        p = skia.Paint(AntiAlias=True); p.setAlphaf(a)
        c.drawImageRect(res.image(f"cut/{self.key}_s.png", 3200), skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h), SAMPLING, p)
        c.restore()


class Bill(Item):
    """A $100 note that lies on the desk, then is blown away (spins and slides off, fading) at t_go."""
    z = 14

    def __init__(self, x, y, w, rot, t_go, vec, spin, t_in=-1.0):
        super().__init__(t_in, None, None, False)
        self.x, self.y, self.w, self.rot, self.t_go, self.vec, self.spin = x, y, w, rot, t_go, vec, spin

    def bounds(self, res):
        return skia.Rect.MakeLTRB(self.x - 9000, self.y - 9000, self.x + 9000, self.y + 9000)

    def draw(self, c, res, t):
        im = res.image("DA")
        h = self.w * im.height() / im.width()
        u = ease_in_out(ramp(t, self.t_go, 1.4))
        a = 1 - ramp(t, self.t_go + 0.5, 0.9)
        if a <= 0:
            return
        c.save()
        c.translate(self.x + self.vec[0] * u, self.y + self.vec[1] * u); c.rotate(self.rot + self.spin * u)
        c.drawRect(skia.Rect.MakeXYWH(-self.w / 2 + 14, -h / 2 + 26 + 40 * u, self.w, h), paint((0, 0, 0), 0.35 * a, blur=18 + 40 * u))
        p = skia.Paint(AntiAlias=True); p.setAlphaf(a)
        c.drawImageRect(im, skia.Rect.MakeXYWH(-self.w / 2, -h / 2, self.w, h), SAMPLING, p)
        # the value draining out of it: it greys as it goes
        if u > 0:
            c.drawRect(skia.Rect.MakeXYWH(-self.w / 2, -h / 2, self.w, h), paint((226, 222, 214), 0.55 * u * a))
        c.restore()


class Army(Item):
    """Rows of small Optimus cut-outs popping in, nearest first (the 1,000,000-robot line)."""
    z = 24

    def __init__(self, x, y, cols, rows, gap, w, t0, t1, seed=4):
        super().__init__(t0, None, None, False)
        rng = np.random.default_rng(seed)
        self.pts = []
        for r in range(rows):
            for k in range(cols):
                sc = 0.55 + 0.45 * (r / max(1, rows - 1))
                xx = x + (k - (cols - 1) / 2) * gap * sc + rng.uniform(-40, 40)
                yy = y + r * gap * 0.38
                self.pts.append((xx, yy, w * sc, t0 + (t1 - t0) * (r / rows + rng.uniform(0, 1 / rows))))
        self.pts.sort(key=lambda p: p[1])
        self.box = (x - cols * gap, y - gap * 3, x + cols * gap, y + rows * gap)

    def bounds(self, res):
        return skia.Rect.MakeLTRB(*self.box)

    def draw(self, c, res, t):
        im = res.image("cut/OP4_s.png", 900)
        for (x, y, w, ti) in self.pts:
            u = ramp(t, ti, 0.3)
            if u <= 0:
                continue
            h = w * im.height() / im.width()
            dy = (1 - ease_out_back(u, 1.6)) * 160
            p = skia.Paint(AntiAlias=True); p.setAlphaf(clamp(u * 2))
            c.drawImageRect(im, skia.Rect.MakeXYWH(x - w / 2, y - h + dy, w, h), SAMPLING, p)


class Chain(Item):
    """Five steel links drawn in code, numbered, building on one by one. At t_snap one link flashes red,
    cracks and jolts; at t_fall the whole chain sags; at t_ok it relights (the question stays open)."""
    z = 40

    def __init__(self, film, x, y, link_w, times, t_snap, bad=3, t_ok=None, labels=None):
        super().__init__(times[0], None, None, False)
        self.film, self.x, self.y, self.lw, self.times, self.t_snap, self.bad = film, x, y, link_w, times, t_snap, bad
        self.t_ok = t_ok if t_ok is not None else t_snap + 3.0
        self.labels = labels or ["1", "2", "3", "4", "5"]

    def bounds(self, res):
        return skia.Rect.MakeLTRB(self.x - self.lw * 5, self.y - self.lw * 3, self.x + self.lw * 5, self.y + self.lw * 3)

    def draw(self, c, res, t):
        lw, lh = self.lw, self.lw * 0.52
        step = lw * 0.80
        x0 = self.x - step * 2
        for i in range(5):
            u = ramp(t, self.times[i], 0.45)
            if u <= 0:
                continue
            e = ease_out_back(u, 1.4)
            cx = x0 + i * step
            jolt = 0.0
            hot = 0.0
            if i == self.bad:
                k = ramp(t, self.t_snap, 0.08) * (1 - ramp(t, self.t_ok, 0.6))
                hot = k
                if self.t_snap <= t < self.t_snap + 0.5:
                    jolt = math.sin((t - self.t_snap) * 70) * 60 * (1 - (t - self.t_snap) / 0.5)
            if i != self.bad:
                hot_any = ramp(t, self.t_snap, 0.08) * (1 - ramp(t, self.t_ok, 0.6))
                u = u * (1 - 0.65 * hot_any)
            sag = math.sin(i / 4 * math.pi) * 90 * ramp(t, self.t_snap + 0.3, 0.8) * (1 - ramp(t, self.t_ok, 0.8))
            c.save()
            c.translate(cx + jolt, self.y + sag + (1 - e) * 300)
            c.rotate(0 if i % 2 == 0 else 0)
            vertical = i % 2 == 1
            w, h = (lw, lh) if not vertical else (lw, lh * 0.55)
            # shadow
            c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2 + 20, -h / 2 + 46, w, h), h / 2, h / 2),
                        paint((0, 0, 0), 0.30 * u, stroke=lh * 0.24, blur=26))
            # steel body: a dark rim, a light face, a hot red overlay on the bad link
            rr = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h), h / 2, h / 2)
            steel = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=lh * 0.24)
            steel.setShader(skia.GradientShader.MakeLinear([skia.Point(0, -h / 2), skia.Point(0, h / 2)],
                            [skia.Color(236, 238, 240), skia.Color(150, 156, 162), skia.Color(92, 96, 102)], [0.0, 0.5, 1.0]))
            steel.setAlphaf(u)
            c.drawRRect(rr, paint((44, 46, 50), u, stroke=lh * 0.30))
            c.drawRRect(rr, steel)
            if hot > 0:
                c.drawRRect(rr, paint(RED, hot * u, stroke=lh * 0.26))
                c.drawRRect(rr, paint((255, 80, 40), 0.5 * hot * u, stroke=lh * 0.5, blur=40))
                # crack
                cp = skia.Path(); cp.moveTo(-w * 0.05, -h / 2 - 20); cp.lineTo(w * 0.04, -h * 0.1); cp.lineTo(-w * 0.03, h * 0.12); cp.lineTo(w * 0.05, h / 2 + 20)
                c.drawPath(cp, paint((250, 246, 236), hot, stroke=16))
            # number tag
            draw_text(c, res, self.labels[i], 0, -h / 2 - lh * 0.55, lh * 0.62, "cond", getattr(self, "label_rgb", INK), u, 0.02, "center")
            c.restore()


# --------------------------------------------------------------------------- v3: intensity items
DARK = os.environ.get("LOOK", "dark") == "dark"
TXT = (246, 242, 234) if DARK else INK
BAR_TXT = INK
HOT = (255, 118, 34)


def fit(cx, cy, w, h, fill=0.86):
    """Camera (x, y, zoom) that shows the whole w x h world rect centred on (cx, cy)."""
    return cx, cy, min(3840 * fill / w, 2160 * fill / h)


class Slam(BigText):
    """BigText that hits: snaps in (0.12 s) from 135 % scale, with a coloured glow on dark boards."""

    def __init__(self, *a, glow=None, punch=0.35, **k):
        k.setdefault("shadow", False); k.setdefault("grunge", False)
        super().__init__(*a, **k)
        self.glow, self.punch = glow, punch

    def draw(self, c, res, t):
        if t < self.t_in:
            return
        dt = t - self.t_in
        te = self.t_in + min(dt * 4, 1.3) if dt < 1.3 else t
        s = 1 + self.punch * (1 - ease_out_cubic(clamp(dt / 0.22)))
        cy = self.y - self.size * 0.45
        c.save(); c.translate(self.x, cy); c.scale(s, s); c.translate(-self.x, -cy)
        if self.glow is not None and DARK:
            gp = skia.Paint(ImageFilter=skia.ImageFilters.Blur(self.size * 0.12, self.size * 0.12))
            c.saveLayer(None, gp)
            draw_text(c, res, self.text, self.x, self.y, self.size, self.font, self.glow, 0.85 * clamp(dt * 8) * self.fade(t),
                      self.track, "center")
            c.restore()
        super().draw(c, res, te)
        c.restore()


class Flash(Item):
    """A short burst of light on a hit word (screen blend), so the beat is felt, not just seen."""
    z = 90

    def __init__(self, x, y, r, t_in, rgb=(255, 170, 90), a=0.55, dur=0.4):
        super().__init__(t_in, None, None, False)
        self.x, self.y, self.r, self.rgb, self.a, self.dur = x, y, r, rgb, a, dur

    def bounds(self, res):
        return skia.Rect.MakeLTRB(self.x - self.r, self.y - self.r, self.x + self.r, self.y + self.r)

    def draw(self, c, res, t):
        u = (t - self.t_in) / self.dur
        if u < 0 or u > 1:
            return
        a = self.a * (1 - u) ** 2
        p = skia.Paint(AntiAlias=True)
        col = skia.Color(*self.rgb, int(255 * a))
        p.setShader(skia.GradientShader.MakeRadial(skia.Point(self.x, self.y), self.r * (0.6 + 0.6 * u),
                                                   [col, skia.Color(*self.rgb, 0)], [0.0, 1.0]))
        p.setBlendMode(skia.BlendMode.kScreen)
        c.drawCircle(self.x, self.y, self.r * 1.3, p)


class Glow(Item):
    """Soft coloured key light on the board behind a cluster (depth on the dark look), slowly breathing."""
    z = 2

    def __init__(self, x, y, r, rgb=HOT, a=0.28, t_in=-1.0):
        super().__init__(t_in, None, None, False)
        self.x, self.y, self.r, self.rgb, self.a = x, y, r, rgb, a

    def bounds(self, res):
        return skia.Rect.MakeLTRB(self.x - self.r, self.y - self.r, self.x + self.r, self.y + self.r)

    def draw(self, c, res, t):
        a = (self.a if DARK else self.a * 0.35) * clamp(ramp(t, self.t_in, 0.5)) * (0.85 + 0.15 * math.sin(t * 1.3 + self.x))
        p = skia.Paint(AntiAlias=True)
        p.setShader(skia.GradientShader.MakeRadial(skia.Point(self.x, self.y), self.r,
                                                   [skia.Color(*self.rgb, int(255 * a)), skia.Color(*self.rgb, 0)], [0.0, 1.0]))
        c.drawCircle(self.x, self.y, self.r, p)


# --------------------------------------------------------------------------- v4: Ramakanth's fix list + master spec
CREAM = (242, 238, 230)
OCHRE = (227, 167, 53)
CRIMSON = (230, 57, 70)


class Plate(Item):
    """A lit environment photo (AI background plate: a room, a desk, a stage) behind a cluster, feathered into the
    dark board at its edges so whips between environments never show a hard edge. Illustration only."""
    z = 1

    def __init__(self, key, x, y, w, t_in=-1.0, a=1.0, feather=0.22):
        super().__init__(t_in, None, None, False)
        self.key, self.x, self.y, self.w, self.a, self.feather = key, x, y, w, a, feather

    def bounds(self, res):
        return skia.Rect.MakeLTRB(self.x - self.w, self.y - self.w, self.x + self.w, self.y + self.w)

    def draw(self, c, res, t):
        im = res.image(self.key)
        w = self.w; h = w * im.height() / im.width()
        r = skia.Rect.MakeXYWH(self.x - w / 2, self.y - h / 2, w, h)
        c.saveLayer(r, None)
        p = skia.Paint(AntiAlias=True); p.setAlphaf(self.a)
        c.drawImageRect(im, r, SAMPLING, p)
        m = skia.Paint(); m.setBlendMode(skia.BlendMode.kDstIn)
        f = self.feather
        m.setShader(skia.GradientShader.MakeLinear([skia.Point(r.left(), 0), skia.Point(r.right(), 0)],
                    [skia.Color(0, 0, 0, 0), skia.Color(0, 0, 0, 255), skia.Color(0, 0, 0, 255), skia.Color(0, 0, 0, 0)], [0, f, 1 - f, 1]))
        c.drawRect(r, m)
        m.setShader(skia.GradientShader.MakeLinear([skia.Point(0, r.top()), skia.Point(0, r.bottom())],
                    [skia.Color(0, 0, 0, 0), skia.Color(0, 0, 0, 255), skia.Color(0, 0, 0, 255), skia.Color(0, 0, 0, 0)], [0, f * 0.8, 1 - f * 0.8, 1]))
        c.drawRect(r, m)
        c.restore()


class Grid(Item):
    """Faint architectural grid (rgba 255,255,255,0.06) with a few measurement ticks: keeps a frame alive."""
    z = 3

    def __init__(self, x, y, w, h, step=420, t_in=-1.0, a=0.07):
        super().__init__(t_in, None, None, False)
        self.x, self.y, self.w, self.h, self.step, self.a = x, y, w, h, step, a

    def bounds(self, res):
        return skia.Rect.MakeLTRB(self.x - self.w / 2, self.y - self.h / 2, self.x + self.w / 2, self.y + self.h / 2)

    def draw(self, c, res, t):
        a = self.a * clamp(ramp(t, self.t_in, 0.6))
        p = paint((255, 255, 255), a, stroke=4)
        x0, y0 = self.x - self.w / 2, self.y - self.h / 2
        k = 0
        x = x0
        while x <= x0 + self.w:
            c.drawLine(x, y0, x, y0 + self.h, p); x += self.step; k += 1
        y = y0
        while y <= y0 + self.h:
            c.drawLine(x0, y, x0 + self.w, y, p); y += self.step


class PrintX(Print):
    """Print with the spec's dual shadow: a tight contact shadow plus a soft ambient lift."""

    def draw(self, c, res, t):
        a = ramp(t, self.t_in, 0.25) * self.fade(t)
        if a > 0:
            W, H = self.outer(res)
            c.save(); c.translate(self.x, self.y); c.rotate(self.rot)
            c.drawRect(skia.Rect.MakeXYWH(-W / 2, -H / 2 + 120, W, H), paint((0, 0, 0), 0.40 * a, blur=150))
            c.restore()
        super().draw(c, res, t)


class StampX(Stamp):
    """Stamp that pops off dark photos: translucent cream backing, a thick border and a soft outer glow."""

    def draw(self, c, res, t):
        u = ramp(t, self.t_in, 0.14)
        if u > 0:
            a = self.fade(t) * min(1, u * 3)
            s = 1.5 - 0.5 * ease_out_back(u, 1.4)
            tw = text_width(res, self.text, self.size, "cond", 0.05)
            pad = self.size * 0.42
            W, H = tw + 2 * pad, self.size * 1.55
            c.save(); c.translate(self.x, self.y); c.rotate(self.rot); c.scale(s, s)
            r = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-W / 2, -H / 2, W, H), 22, 22)
            c.drawRRect(r, paint(self.rgb, 0.55 * a, stroke=self.size * 0.16, blur=self.size * 0.12))
            c.drawRRect(r, paint((255, 250, 240), 0.16 * a))
            c.restore()
        super().draw(c, res, t)


class StepCounter(Item):
    """Crisp tabular counter: digits sit in fixed cells and step (no roll smear), then lock with a 1.00-1.06-1.00
    punch and a crimson underline that draws on."""
    z = 70

    def __init__(self, x, y, size, value, t_in, dur=1.2, prefix="$", caption=None, rgb=CREAM, steps=14):
        super().__init__(t_in, None, None, False)
        self.x, self.y, self.size, self.value, self.dur = x, y, size, value, dur
        self.prefix, self.caption, self.rgb, self.steps = prefix, caption, rgb, steps

    def bounds(self, res):
        r = self.size * 7
        return skia.Rect.MakeLTRB(self.x - r, self.y - r, self.x + r, self.y + r)

    def draw(self, c, res, t):
        if t < self.t_in:
            return
        a = clamp((t - self.t_in) / 0.08)
        u = clamp((t - self.t_in) / self.dur)
        q = math.floor(u * self.steps) / self.steps  # stepped, so motion-blur sub-frames agree
        v = int(round(self.value * ease_out_cubic(q))) if u < 1 else self.value
        txt = f"{self.prefix}{v:,}"
        full = f"{self.prefix}{self.value:,}"
        cell = text_width(res, "0", self.size, "cond", 0.0) * 1.04
        widths = [cell if ch.isdigit() else text_width(res, ch, self.size, "cond", 0.0) * 1.04 for ch in full]
        total = sum(widths)
        lock = t - (self.t_in + self.dur)
        s = 1 + 0.06 * math.sin(math.pi * clamp(lock / 0.22)) if lock > 0 else 1.0
        c.save(); c.translate(self.x, self.y - self.size * 0.4); c.scale(s, s); c.translate(-self.x, -(self.y - self.size * 0.4))
        txt = txt.rjust(len(full))
        xx = self.x - total / 2
        for ch, w in zip(txt, widths):
            if ch != " ":
                draw_text(c, res, ch, xx + w / 2, self.y, self.size, "cond", self.rgb, a, 0.0, "center")
            xx += w
        c.restore()
        if lock > 0:
            uu = ease_out_cubic(clamp(lock / 0.3))
            c.drawRect(skia.Rect.MakeXYWH(self.x - total / 2, self.y + self.size * 0.12, total * uu, self.size * 0.07), paint(CRIMSON, 0.95))
        if self.caption:
            ca = clamp((t - self.t_in - 0.3) / 0.3)
            draw_text(c, res, self.caption, self.x, self.y + self.size * 0.55, self.size * 0.26, "cond", self.rgb, 0.85 * ca, 0.12, "center")


class Arrow(Item):
    """Thick editorial connector: a curved, dashed marker stroke that draws on, with a solid arrowhead."""
    z = 45

    def __init__(self, a, b, t_in, dur=0.45, bend=0.18, width=34, rgb=CRIMSON):
        super().__init__(t_in, None, None, False)
        self.a, self.b, self.dur, self.bend, self.width, self.rgb = a, b, dur, bend, width, rgb

    def bounds(self, res):
        (x0, y0), (x1, y1) = self.a, self.b
        return skia.Rect.MakeLTRB(min(x0, x1) - 800, min(y0, y1) - 800, max(x0, x1) + 800, max(y0, y1) + 800)

    def draw(self, c, res, t):
        u = ease_out_cubic(clamp((t - self.t_in) / self.dur))
        if u <= 0:
            return
        (x0, y0), (x1, y1) = self.a, self.b
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2 - abs(x1 - x0) * self.bend
        pts = []
        for i in range(41):
            s = i / 40 * u
            pts.append(((1 - s) ** 2 * x0 + 2 * (1 - s) * s * mx + s * s * x1, (1 - s) ** 2 * y0 + 2 * (1 - s) * s * my + s * s * y1))
        p = skia.Path(); p.moveTo(*pts[0])
        for q in pts[1:]:
            p.lineTo(*q)
        glow = paint(self.rgb, 0.35, stroke=self.width * 2.2, blur=self.width * 0.8)
        c.drawPath(p, glow)
        st = paint(self.rgb, 1.0, stroke=self.width)
        st.setStrokeCap(skia.Paint.kRound_Cap)
        st.setPathEffect(skia.DashPathEffect.Make([self.width * 2.6, self.width * 1.3], 0))
        c.drawPath(p, st)
        (ax, ay), (bx, by) = pts[-2], pts[-1]
        ang = math.atan2(by - ay, bx - ax); L = self.width * 3.2
        h = skia.Path(); h.moveTo(bx + math.cos(ang) * L * 0.4, by + math.sin(ang) * L * 0.4)
        h.lineTo(bx + math.cos(ang + 2.5) * L, by + math.sin(ang + 2.5) * L)
        h.lineTo(bx + math.cos(ang - 2.5) * L, by + math.sin(ang - 2.5) * L); h.close()
        c.drawPath(h, paint(self.rgb, 1.0))


class Sparks(Item):
    """A short burst of hot sparks from the failure point (the cracked link)."""
    z = 95

    def __init__(self, x, y, t_in, n=40, r=1400, seed=9):
        super().__init__(t_in, None, None, False)
        rng = np.random.default_rng(seed)
        self.x, self.y = x, y
        self.p = [(rng.uniform(0, 2 * math.pi), rng.uniform(0.35, 1.0) * r, rng.uniform(6, 16)) for _ in range(n)]

    def bounds(self, res):
        return skia.Rect.MakeLTRB(self.x - 2000, self.y - 2000, self.x + 2000, self.y + 2000)

    def draw(self, c, res, t):
        u = (t - self.t_in) / 0.6
        if u < 0 or u > 1:
            return
        for ang, d, w in self.p:
            e = ease_out_cubic(u)
            x0, y0 = self.x + math.cos(ang) * d * e * 0.7, self.y + math.sin(ang) * d * e * 0.7 + 400 * u * u
            x1, y1 = self.x + math.cos(ang) * d * e, self.y + math.sin(ang) * d * e + 400 * u * u
            c.drawLine(x0, y0, x1, y1, paint((255, 200, 120), (1 - u) ** 1.5, stroke=w))


# --------------------------------------------------------------------------- the film (v4)
def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    from engine import LOOKS
    look = dict(LOOKS["charcoal"], grade=(1.05, 1.0, 0.94), glow=0.24, vignette=0.6, curve=0.32, dim=(4, 4, 4), grain=0.035)
    film = Film(doc.duration, fps=30, look=look)
    film.fade_in = 0.0
    film.fade_out = 0.0
    film.auto_cues = False
    film.auto_whoosh = False
    S = lambda t, k, rot=0.0, st=0.22: film.shot(t, k[0], k[1], k[2], rot=rot, strength=st)
    LIGHT = (250, 246, 238)

    # ================= ACT 1: the claim, a warm-dark room (lines 0-2)
    # ---- C0: 2036 (left) + Musk (right, no overlap), money flying past the lens
    film.add(Plate("ENV_ROOM", 0, 200, 14500, a=0.95))
    film.add(Glow(-1900, -300, 5000, HOT, 0.45))
    film.add(Slam("2036", -1700, 800, 3100, -1.0, rgb=HOT, z=20, glow=HOT, punch=0.0))
    for i, (bx, by, br, vec, spin) in enumerate([(-4300, -1900, -14, (-5200, -2600), -60), (4300, -2000, 11, (5600, -2200), 70),
                                                (-4400, 2500, 8, (-6000, 1600), -40), (4400, 2600, -9, (5800, 2400), 55)]):
        film.add(Bill(bx, by, 2300, br, W(0, "డబ్బుకు") - 0.15 + i * 0.07, vec, spin))
    film.add(Cutout(film, "MS", 2500, 1750, 3900, t_in=-1.0, par=0.03, rise=0))
    film.add(Slam("MONEY WON'T MATTER", -1700, 2250, 600, W(0, "విలువే") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    film.add(Flash(-600, 600, 5000, W(0, "విలువే") - 0.08))
    film.cue("impact", W(0, "విలువే") - 0.05, 0.55)
    S(0.0, fit(400, 350, 8400, 4900))
    S(W(0, "డబ్బుకు"), fit(400, 400, 8100, 4800), rot=0.3)
    S(E(0) + 0.05, fit(400, 450, 7900, 4700), rot=0.6)

    # ---- C1: work optional, UNIVERSAL EPIC INCOME, 5-10 years
    X1 = 11500
    film.add(Plate("ENV_ROOM", X1, 1500, 15000, a=0.9))
    film.add(Glow(X1, 300, 6500, (255, 190, 90), 0.45))
    film.add(PrintX("DB1", X1 - 1700, -250, 3600, rot=-3, t_in=L(1) - 0.35, pin=False))
    film.add(Slam("WORK?", X1 + 2200, -350, 1050, L(1) + 0.15, rgb=LIGHT))
    film.add(StampX("OPTIONAL", X1 + 2200, 450, 460, rot=-7, t_in=W(1, "ఇష్టం"), sfx=False, rgb=CRIMSON))
    film.cue("stamp", W(1, "ఇష్టం"), 0.6)
    film.add(Slam("UNIVERSAL EPIC INCOME", X1, 2600, 720, W(1, "యూనివర్సల్") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92))
    film.add(PenMark("arrow", X1, 3350, 6400, 0, t_in=W(1, "వస్తుంది"), dur=0.6, width=44, rgb=OCHRE))
    film.add(Slam("2026", X1 - 2900, 3950, 440, W(1, "వస్తుంది") + 0.15, rgb=LIGHT))
    film.add(Slam("2031", X1, 3950, 440, W(1, "ఐదు"), rgb=OCHRE))
    film.add(Slam("2036", X1 + 2900, 3950, 440, W(1, "పదేళ్లలోనే"), rgb=OCHRE))
    film.add(Slam("5-10 YEARS", X1, 4750, 680, W(1, "ఐదు") + 0.1, rgb=LIGHT, bar=CRIMSON, bar_h=0.92))
    S(L(1) + 0.4, fit(X1 + 200, -250, 7600, 3000), rot=-0.6)
    S(W(1, "ఎందుకంటే"), fit(X1 + 300, -200, 7200, 3000), rot=-0.2)
    S(W(1, "యూనివర్సల్") + 0.25, fit(X1, 1100, 7600, 5400), rot=0.2)
    S(W(1, "ఐదు") + 0.1, fit(X1, 1500, 7800, 6600), rot=0.4)
    S(E(1), fit(X1, 1550, 7600, 6400), rot=0.2)

    # ---- C2: the interview card, then RICHEST above Musk's head (zero overlap)
    X2 = 25000
    film.add(Plate("ENV_DESK", X2 - 6000, 0, 11000, a=0.95))
    film.add(Plate("ENV_ROOM", X2 + 2400, 1200, 12500, a=0.85))
    film.add(Glow(X2 + 2400, 900, 4500, HOT, 0.35))
    film.add(PaperDoc(X2 - 6000, 0, 3100, 3900, rot=-2.5, t_in=L(2) - 0.25, rows=11,
                      header=(("INTERVIEW  ·  DECEMBER 2026", 170, "cond"), ("ELON MUSK ON AI AND MONEY", 260, "cond"),
                              ("RECREATION", 100, "cond")),
                      sentence="\u201cuniversal epic income\u201d \u2026 \u201cfive or at most 10 years\u201d",
                      sentence_row=4, sentence_size=250, pin=True, z=12))
    pd = film.items[-1]
    for (cxy, wd) in pd.phrase_spans(doc.res(), "universal epic income"):
        film.add(PenMark("highlight", cxy[0], cxy[1], wd + 60, 200, t_in=W(2, "నెలలోనే"), dur=0.4, rot=-2.5, rgb=OCHRE))
    for (cxy, wd) in pd.phrase_spans(doc.res(), "at most 10 years"):
        film.add(PenMark("underline", cxy[0], cxy[1] + 90, wd + 40, 0, t_in=W(2, "ఇంటర్వ్యూలో"), dur=0.4, rot=-2.5, width=26, rgb=CRIMSON))
    film.add(Slam("RICHEST", X2 + 2400, -450, 1250, W(2, "ప్రపంచంలోనే") - 0.1, rgb=HOT, z=5, glow=HOT))
    film.add(Cutout(film, "MH", X2 + 2400, 1650, 2500, t_in=W(2, "ప్రపంచంలోనే") - 0.3, par=0.04))
    film.add(Slam("PERSON ON EARTH", X2 + 2400, 3150, 560, W(2, "అత్యంత"), rgb=LIGHT, bar=CRIMSON, bar_h=0.92, z=60))
    film.add(Slam("ELON MUSK", X2 + 2400, 3800, 360, W(2, "ఎలాన్"), rgb=LIGHT, z=60, punch=0.15))
    S(L(2) + 0.45, fit(X2 - 6000, 0, 3600, 4400), rot=-1.0)
    S(W(2, "నెలలోనే") + 0.2, fit(X2 - 6000, -250, 3400, 3600), rot=-1.6)
    S(W(2, "ప్రపంచంలోనే") + 0.15, fit(X2 + 2400, 1000, 5400, 6000), rot=-0.3)
    S(W(2, "ఎలాన్") + 0.2, fit(X2 + 2400, 1050, 5000, 5800), rot=0.3)
    S(E(2), fit(X2 + 2400, 1100, 4900, 5700), rot=0.5)

    # ================= ACT 2: the evidence, props on surfaces (lines 3-5)
    # ---- C3: rockets that land, a clean Model 3, CRAZY
    X3 = 41000
    film.add(Plate("ENV_DESK", X3, 700, 16000, a=0.9))
    film.add(Glow(X3, 200, 5600, (255, 200, 120), 0.25))
    film.add(PrintX("FC", X3 - 2400, -350, 4000, rot=-3, t_in=L(3) - 0.2, pin=False, label="FALCON HEAVY BOOSTERS LANDING · 2018",
                    label_t=W(3, "ల్యాండ్")))
    film.add(PrintX("T41", X3 + 2300, 550, 3800, rot=2.5, t_in=W(3, "ఎలక్ట్రిక్") - 0.25, pin=False, label="TESLA MODEL 3"))
    film.add(StampX("CRAZY", X3 - 2400, -350, 720, rot=-12, t_in=W(3, "పిచ్చోడు"), sfx=False, rgb=CRIMSON))
    film.add(StampX("CRAZY", X3 + 2300, 550, 720, rot=9, t_in=W(3, "పిచ్చోడు") + 0.18, sfx=False, rgb=CRIMSON))
    film.cue("stamp", W(3, "పిచ్చోడు"), 0.7)
    film.add(Slam("PROVED THEM WRONG", X3, 3150, 780, W(3, "నిరూపించాడు") - 0.15, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    S(L(3) + 0.4, fit(X3 - 2400, -250, 4700, 3600), rot=-1.0)
    S(W(3, "ల్యాండ్") + 0.3, fit(X3 - 2400, -250, 4500, 3400), rot=-0.5)
    S(W(3, "ఎలక్ట్రిక్") + 0.3, fit(X3 - 100, 250, 9400, 4400), rot=0.6)
    S(W(3, "పిచ్చోడు") + 0.2, fit(X3 - 100, 250, 9000, 4200), rot=0.2)
    S(W(3, "నిరూపించాడు"), fit(X3, 1000, 9400, 5200), rot=-0.3)
    S(E(3), fit(X3, 1100, 9200, 5000), rot=-0.5)

    # ---- C4: Gigafactory + a crisp $1 trillion, then 1,000,000 robots (text left, robot right: no overlap)
    X4 = 57000
    film.add(Plate("ENV_FACTORY", X4 - 2600, 300, 13000, a=0.9))
    film.add(PrintX("GF1", X4 - 2600, -700, 5200, rot=-2, t_in=L(4) - 0.25, pin=False, label="GIGAFACTORY TEXAS",
                    label_t=W(4, "టెస్లా")))
    film.add(StepCounter(X4 - 2600, 2150, 760, 1_000_000_000_000, W(4, "ట్రిలియన్") - 0.2, dur=1.1,
                         caption="TESLA PAY PACKAGE  ·  NOV 2025"))
    film.cue("ticks", W(4, "ట్రిలియన్") - 0.2, 0.45)
    X4b = X4 + 9500
    film.add(Plate("ENV_BLUEPRINT", X4b, 500, 14000, a=0.95))
    film.add(Grid(X4b, 500, 11000, 6400, 520, a=0.06))
    film.add(Glow(X4b + 3000, 300, 4200, (120, 170, 255), 0.3))
    film.add(Slam("1,000,000", X4b - 1300, -700, 1450, W(4, "లక్షల") - 0.3, rgb=HOT, z=20, glow=HOT))
    film.add(Slam("ROBOTS", X4b - 1300, 650, 1150, W(4, "ఆప్టిమస్") - 0.05, rgb=LIGHT, z=20))
    film.add(Cutout(film, "OB", X4b + 3400, 450, 1500, t_in=W(4, "లక్షల") - 0.25, par=0.05, z=32))
    film.add(ArmyX(X4b - 600, 3000, 12, 3, 760, 560, W(4, "ఆప్టిమస్") + 0.3, W(4, "అనౌన్స్")))
    S(L(4) + 0.4, fit(X4 - 2600, -300, 6000, 4200), rot=-0.8)
    S(W(4, "ట్రిలియన్") - 0.25, fit(X4 - 2600, 500, 6200, 4900), rot=0.0)
    S(W(4, "లక్షల") - 0.5, fit(X4 - 2600, 550, 6100, 4800), rot=0.1)
    S(W(4, "లక్షల") + 0.05, fit(X4b + 300, 300, 8600, 4800), rot=0.6)
    S(W(4, "ఫ్యాక్టరీ"), fit(X4b + 200, 900, 9400, 5600), rot=0.2)
    S(E(4), fit(X4b + 200, 1000, 9200, 5400), rot=-0.3)

    # ---- C5: the same man: Musk -> robot -> money, thick dashed editorial arrows
    X5 = 80000
    film.add(Plate("ENV_VAULT", X5, 600, 16000, a=0.9))
    film.add(Glow(X5, 300, 6000, HOT, 0.25))
    film.add(Cutout(film, "MS", X5 - 3700, 450, 2900, t_in=L(5) - 0.35, par=0.04))
    film.add(Cutout(film, "OB", X5, 350, 1450, t_in=W(5, "రోబోట్లను") - 0.25, par=0.05))
    film.add(PrintX("DA", X5 + 3800, 250, 3200, rot=-5, t_in=W(5, "ఫ్రీగా") - 0.25, pin=False))
    film.add(Arrow((X5 - 2100, -700), (X5 - 900, -700), W(5, "రోబోట్లను"), width=40))
    film.add(Arrow((X5 + 900, -700), (X5 + 2300, -700), W(5, "ఫ్రీగా"), width=40))
    film.add(Slam("SAME MAN", X5, 3200, 900, W(5, "మనిషే") - 0.1, rgb=LIGHT, bar=CRIMSON, bar_h=0.92, z=60))
    film.add(Flash(X5, 1500, 5000, W(5, "మనిషే") - 0.05, rgb=(255, 90, 60), a=0.4))
    film.cue("impact", W(5, "మనిషే") - 0.05, 0.5)
    S(L(5) + 0.4, fit(X5 - 3700, 300, 3800, 3900), rot=-0.5)
    S(W(5, "రోబోట్లను") + 0.2, fit(X5 - 1850, 350, 7000, 4300), rot=0.0)
    S(W(5, "ఫ్రీగా") + 0.25, fit(X5, 700, 11000, 5400), rot=0.4)
    S(E(5), fit(X5, 1100, 10800, 5600), rot=0.1)

    # ================= ACT 3: the verdict, a single overhead beam (lines 6-8)
    # ---- C6: cut-outs pulled inward, faint grid behind, no dead centre
    X6 = 97000
    film.add(Plate("ENV_BEAM", X6, 600, 15000, a=0.95))
    film.add(Grid(X6, 600, 9000, 5600, 520, a=0.05))
    film.add(Cutout(film, "MH", X6 - 3500, 1100, 2200, t_in=L(6) - 0.3, par=0.04))
    film.add(Cutout(film, "OB", X6 + 3500, 900, 1250, t_in=L(6) - 0.15, par=0.04, flip=True))
    film.add(Slam("BIGGEST CHANGE", X6, -600, 800, L(6) + 0.2, rgb=INK, bar=OCHRE, bar_h=0.92, z=40))
    film.add(Slam("IN HISTORY", X6, 250, 600, min(W(6, "చరిత్రలోనే") - 0.05, L(6) + 0.6), rgb=LIGHT, z=40, punch=0.2))
    film.add(Slam("OR", X6, 1100, 560, W(6, "కాకపోతే") - 0.05, rgb=HOT, z=40, glow=HOT))
    film.add(Slam("BIGGEST SALES PITCH", X6, 2200, 680, W(6, "సేల్స్") - 0.15, rgb=LIGHT, bar=CRIMSON, bar_h=0.92, z=40))
    S(L(6) + 0.35, fit(X6 - 600, 300, 9600, 4800), rot=-0.6)
    S(W(6, "కాకపోతే"), fit(X6, 700, 9800, 5200), rot=0.0)
    S(W(6, "సేల్స్") + 0.2, fit(X6, 900, 9800, 5300), rot=0.5)
    S(E(6), fit(X6, 900, 10000, 5500), rot=0.3)

    # ---- C7: NOT ONE IDEA above Musk's head; the chain with focal isolation and sparks; the title
    X7 = 120000
    XN = X7 - 9000
    film.add(Plate("ENV_BEAM", XN, 900, 11000, a=0.95))
    film.add(Plate("ENV_VAULT", X7 + 600, 600, 17000, a=0.5))
    film.add(Slam("NOT ONE IDEA", XN, -450, 1000, W(7, "ఐడియాని") - 0.1, rgb=HOT, z=5, glow=HOT, t_out=L(8)))
    film.add(Cutout(film, "MH", XN, 1650, 2500, t_in=L(7) - 0.3, t_out=L(8), par=0.04))
    lt = W(7, "లింకులున్న")
    ch = Chain(film, X7, 500, 1750, [lt - 0.25 + 0.14 * i for i in range(5)], W(7, "తెగినా") - 0.1, bad=3, t_ok=L(8) + 0.4)
    ch.label_rgb = LIGHT
    film.add(ch)
    film.add(Slam("5 LINKS  ·  1 CHAIN", X7, -1250, 850, W(7, "గొలుసు") - 0.1, rgb=LIGHT))
    xb = X7 - 1.6 * 1750 * 0.8 + 3 * 1750 * 0.8
    film.add(Flash(xb, 500, 3000, W(7, "తెగినా") - 0.05, rgb=(255, 80, 40), a=0.6))
    film.add(Sparks(xb, 450, W(7, "తెగినా") - 0.05))
    film.add(Slam("ONE BREAKS = IT ALL FALLS", X7, 2500, 750, W(7, "కూలిపోతుంది") - 0.2, rgb=LIGHT, bar=CRIMSON, bar_h=0.92,
                  t_out=L(8) + 0.2))
    film.cue("impact", W(7, "తెగినా") - 0.05, 0.85)
    film.shake(W(7, "తెగినా"), 26, 0.45)
    film.add(Slam("TESTED WITH REAL DATA", X7, 2500, 800, W(8, "రియల్") - 0.1, rgb=LIGHT, t_out=W(8, "చివర్లో")))
    film.add(Cutout(film, "OB", X7 - 4900, 800, 1250, t_in=W(8, "చివర్లో") - 0.1, par=0.04, flip=True))
    film.add(Cutout(film, "MS", X7 + 4800, 1000, 2400, t_in=W(8, "చివర్లో") + 0.05, par=0.04))
    film.add(Slam("WHICH LINK BREAKS?", X7, 2750, 950, W(8, "తెగుతుందో") - 0.2, rgb=LIGHT, bar=CRIMSON, bar_h=0.92, z=60))
    film.add(Slam("MUSK'S FREE MONEY", X7, -2500, 1250, E(8) + 0.15, rgb=INK, bar=OCHRE, bar_h=0.92, z=60, punch=0.5))
    film.add(Flash(X7, -3000, 6000, E(8) + 0.15, rgb=(255, 220, 140), a=0.5))
    film.cue("boom", E(8) + 0.15, 0.8)
    S(L(7) + 0.4, fit(XN, 600, 5600, 4800), rot=-0.6)
    S(W(7, "కాదు"), fit(XN, 600, 5400, 4700), rot=-0.2)
    S(lt + 0.4, fit(X7, 300, 8600, 4600), rot=0.0)
    S(W(7, "తెగినా") + 0.05, fit(X7 + 300, 100, 8800, 4400), rot=0.9)
    S(E(7), fit(X7, 700, 8600, 4800), rot=0.2)
    S(W(8, "చివర్లో"), fit(X7, 900, 11800, 5600), rot=-0.3)
    S(E(8) - 0.1, fit(X7, 300, 12000, 6900), rot=0.0)
    S(film.duration, fit(X7, 200, 11800, 7000), rot=0.2)
    return film


class ArmyX(Army):
    """Army of the clean Optimus cut-out (OB); rows overlap so faded shins hide behind the row in front."""

    def draw(self, c, res, t):
        im = res.image("cut/OB_s.png", 700)
        for (x, y, w, ti) in self.pts:
            u = ramp(t, ti, 0.3)
            if u <= 0:
                continue
            h = w * im.height() / im.width()
            dy = (1 - ease_out_back(u, 1.6)) * 160
            p = skia.Paint(AntiAlias=True); p.setAlphaf(clamp(u * 2) * (0.55 + 0.45 * (y - self.box[1]) / max(1, self.box[3] - self.box[1])))
            c.drawImageRect(im, skia.Rect.MakeXYWH(x - w / 2, y - h + dy, w, h), SAMPLING, p)
