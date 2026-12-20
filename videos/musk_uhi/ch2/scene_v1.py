"""Musk's Free Money, chapter 2: Link 1, robots do the work (16:9).

Blue grade (Ramakanth, 20 Dec: "colors look old"): deep blue-black night board, cool key light, crisp whites,
ochre / crimson only on the hit words. One camera over one board; a cluster per beat, left to right.

Beats (line -> cluster):
  0  link 1 fills the frame                       C0  chain link + LINK 1
  1-3 Amodei warning, 50 % desks, 10-20 % gauge   C1  cut-out + typed card, desk grid, gauge
  4-5 TCS 12,000, 4-5 lakh at risk                C2  office tower, badges rain, counter
  6  Optimus 20,000 / week                        C3  conveyor of robots + counter
  7-9 300 years of machines, translation          C4  timeline prints + rising jobs line, price vs demand
  10-11 Musk's clock, the boy who cried FSD       C5  spinning clock, MISSED stamps, CRIED
  12-13 code easy / plumbing hard, office first   C6  split: code panel vs rusty pipe; tower lights out
  14-15 verdict amber, the shock                  C7  link 1 amber, stamp, price tag swing
"""
import importlib.util
import math
import pathlib

import numpy as np
import skia

from engine import Film, Item, clamp, draw_text, ease_in_out, ease_out_back, ease_out_cubic, paint, ramp, text_width, SAMPLING

HERE = pathlib.Path(__file__).resolve().parent
_s1 = importlib.util.spec_from_file_location("ch1_scene", HERE.parent / "ch1" / "scene.py")
C1 = importlib.util.module_from_spec(_s1); _s1.loader.exec_module(C1)   # also patches Res.image (full resolution)
I = C1.I
Cutout, Slam, StampX, PrintX, Flash, Glow, Grid, fit, Arrow = I.Cutout, I.Slam, I.StampX, I.PrintX, I.Flash, I.Glow, I.Grid, I.fit, I.Arrow
StepCounter, PriceTag, Chain5 = I.StepCounter, C1.PriceTag, C1.Chain5
CREAM, OCHRE, CRIMSON, INK, LIGHT = I.CREAM, I.OCHRE, I.CRIMSON, I.INK, C1.LIGHT
COOL = (150, 196, 255)
GREEN = (70, 200, 130)
AMBER = (255, 176, 40)


class Panel(Item):
    """A rounded glass card (cool rim light) that the other items sit on: keeps a cluster from floating."""
    z = 4

    def __init__(self, x, y, w, h, t_in=-1.0, t_out=None, a=0.55):
        super().__init__(t_in, t_out, None, False)
        self.x, self.y, self.w, self.h, self.a = x, y, w, h, a

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w, self.y - self.h, self.w * 2, self.h * 2)

    def draw(self, c, res, t):
        u = ease_out_cubic(ramp(t, self.t_in, 0.5)) * self.fade(t)
        if u <= 0:
            return
        r = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(self.x - self.w / 2, self.y - self.h / 2, self.w, self.h), 80, 80)
        c.drawRRect(r, paint((0, 0, 0), 0.35 * u, blur=80))
        g = skia.Paint(AntiAlias=True)
        g.setShader(skia.GradientShader.MakeLinear([skia.Point(0, self.y - self.h / 2), skia.Point(0, self.y + self.h / 2)],
                    [skia.Color(40, 60, 100, int(200 * self.a * u)), skia.Color(14, 20, 38, int(220 * self.a * u))], [0, 1]))
        c.drawRRect(r, g)
        c.drawRRect(r, paint(COOL, 0.22 * u, stroke=6))


class TypedCard(Item):
    """A white editorial card: kicker line, a headline that types itself, then marker highlights on key words."""
    z = 34

    def __init__(self, x, y, w, kicker, lines, t_in, t_type, hl=(), t_hl=None, foot=None, t_out=None, rot=-1.5):
        super().__init__(t_in, t_out, None, False)
        self.x, self.y, self.w, self.kicker, self.lines, self.t_type = x, y, w, kicker, lines, t_type
        self.hl, self.t_hl, self.foot, self.rot = hl, t_hl, foot, rot

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w, self.y - self.w, self.w * 2, self.w * 2)

    def draw(self, c, res, t):
        u = ease_out_back(ramp(t, self.t_in, 0.45), 1.3)
        a = clamp(ramp(t, self.t_in, 0.2)) * self.fade(t)
        if a <= 0:
            return
        size = self.w * 0.085
        h = size * (1.9 + 1.25 * len(self.lines)) + (size * 1.2 if self.foot else 0)
        c.save(); c.translate(self.x, self.y + (1 - u) * 300); c.rotate(self.rot)
        c.drawRect(skia.Rect.MakeXYWH(-self.w / 2 + 30, -h / 2 + 60, self.w, h), paint((0, 0, 0), 0.5 * a, blur=60))
        c.drawRect(skia.Rect.MakeXYWH(-self.w / 2, -h / 2, self.w, h), paint((250, 249, 245), a))
        x0 = -self.w / 2 + size * 0.8
        y = -h / 2 + size * 1.1
        draw_text(c, res, self.kicker, x0, y, size * 0.42, "mono", (120, 120, 126), a, 0.06)
        c.drawRect(skia.Rect.MakeXYWH(x0, y + size * 0.25, self.w - size * 1.6, 6), paint((200, 200, 204), a))
        total = sum(len(l) for l in self.lines)
        n = int(total * clamp((t - self.t_type) / max(0.6, total * 0.03)))
        y += size * 1.35
        for line in self.lines:
            k = min(len(line), max(0, n)); n -= len(line)
            if self.t_hl is not None and t > self.t_hl:
                for w in self.hl:
                    i = line.find(w)
                    if i >= 0 and k >= i + len(w):
                        hx = x0 + text_width(res, line[:i], size, "cond", 0.01)
                        hw = text_width(res, w, size, "cond", 0.01)
                        p = ease_out_cubic(clamp((t - self.t_hl) / 0.35))
                        c.drawRect(skia.Rect.MakeXYWH(hx - 14, y - size * 0.74, (hw + 28) * p, size * 0.92), paint((255, 214, 80), 0.9 * a))
            draw_text(c, res, line, x0, y, size, "cond", INK, a, 0.01, reveal=k)
            y += size * 1.25
        if self.foot:
            draw_text(c, res, self.foot, x0, y + size * 0.1, size * 0.38, "mono", (130, 130, 136), a, 0.05)
        c.restore()


class DeskGrid(Item):
    """10 x 5 office desks with lit monitors; between t_off and t_off + dur, half of them go dark at random."""
    z = 30

    def __init__(self, x, y, cell, t_in, t_off, dur=1.6, cols=10, rows=5, seed=3):
        super().__init__(t_in, None, None, False)
        self.x, self.y, self.cell, self.t_off, self.dur, self.cols, self.rows = x, y, cell, t_off, dur, cols, rows
        rng = np.random.default_rng(seed)
        n = cols * rows
        order = rng.permutation(n)
        self.off_t = {int(i): t_off + dur * k / (n // 2) for k, i in enumerate(order[: n // 2])}

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.cell * 8, self.y - self.cell * 5, self.cell * 16, self.cell * 10)

    def draw(self, c, res, t):
        for r in range(self.rows):
            for k in range(self.cols):
                i = r * self.cols + k
                u = ease_out_back(ramp(t, self.t_in + (k + r) * 0.025, 0.3), 1.5)
                if u <= 0:
                    continue
                cx = self.x + (k - (self.cols - 1) / 2) * self.cell
                cy = self.y + (r - (self.rows - 1) / 2) * self.cell * 0.9
                off = ramp(t, self.off_t.get(i, 1e9), 0.18)
                s = self.cell * 0.36 * u
                on_col = (120, 200, 255)
                col = tuple(int(on_col[j] * (1 - off) + (60, 22, 28)[j] * off) for j in range(3))
                if off < 1:
                    c.drawCircle(cx, cy - s * 0.4, s * 1.5, paint(on_col, 0.18 * (1 - off), blur=s))
                c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(cx - s, cy - s * 1.2, s * 2, s * 1.3), 10, 10), paint(col, 1.0))
                c.drawRect(skia.Rect.MakeXYWH(cx - s * 1.4, cy + s * 0.35, s * 2.8, s * 0.22), paint((90, 100, 120), 1.0))
                if off > 0.5:
                    c.drawLine(cx - s * 0.5, cy - s * 0.9, cx + s * 0.5, cy - s * 0.1, paint(CRIMSON, off, stroke=s * 0.14))
                    c.drawLine(cx + s * 0.5, cy - s * 0.9, cx - s * 0.5, cy - s * 0.1, paint(CRIMSON, off, stroke=s * 0.14))


class Gauge(Item):
    """Half dial 0-30 %, a red band 10-20 %; the needle swings into the band with an overshoot and trembles."""
    z = 36

    def __init__(self, x, y, r, t_in, t_go, target=17.5, t_out=None):
        super().__init__(t_in, t_out, None, False)
        self.x, self.y, self.r, self.t_go, self.target = x, y, r, t_go, target

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.r * 1.5, self.y - self.r * 1.5, self.r * 3, self.r * 2)

    def draw(self, c, res, t):
        a = ease_out_cubic(ramp(t, self.t_in, 0.4)) * self.fade(t)
        if a <= 0:
            return
        r = self.r
        ang = lambda v: math.pi + math.pi * v / 30.0
        rect = skia.Rect.MakeXYWH(self.x - r, self.y - r, 2 * r, 2 * r)
        c.drawArc(rect, 180, 180, False, paint((40, 54, 84), a, stroke=r * 0.16))
        c.drawArc(rect, 180, 180 * 10 / 30, False, paint(GREEN, 0.85 * a, stroke=r * 0.16))
        c.drawArc(rect, 180 + 180 * 10 / 30, 180 * 10 / 30, False, paint(CRIMSON, a, stroke=r * 0.16))
        for v in range(0, 31, 5):
            th = ang(v)
            c.drawLine(self.x + math.cos(th) * r * 0.78, self.y + math.sin(th) * r * 0.78, self.x + math.cos(th) * r * 0.7,
                       self.y + math.sin(th) * r * 0.7, paint(LIGHT, a, stroke=r * 0.02))
            draw_text(c, res, f"{v}%", self.x + math.cos(th) * r * 0.55, self.y + math.sin(th) * r * 0.55 + r * 0.05, r * 0.11,
                      "cond", (200, 210, 230), a, 0.0, "center")
        u = clamp((t - self.t_go) / 0.9)
        e = 1 - math.exp(-6 * u) * math.cos(9 * u) if u > 0 else 0.0
        v = 4 + (self.target - 4) * e + (0.25 * math.sin(t * 30) if u >= 1 else 0)
        th = ang(v)
        c.drawLine(self.x, self.y, self.x + math.cos(th) * r * 0.92, self.y + math.sin(th) * r * 0.92, paint(LIGHT, a, stroke=r * 0.05))
        c.drawCircle(self.x, self.y, r * 0.08, paint(LIGHT, a))
        if u > 0.3:
            draw_text(c, res, "UNEMPLOYMENT", self.x, self.y + r * 0.28, r * 0.15, "cond", (200, 210, 230), a, 0.1, "center")


class Tower(Item):
    """An office tower drawn in code: lit windows; from t_off the floors go dark top-down. badges=True rains ID
    badges past it (layoffs)."""
    z = 22

    def __init__(self, x, y, w, h, t_in, t_off=None, dur=2.0, floors=14, label=None, badges=None, t_out=None):
        super().__init__(t_in, t_out, None, False)
        self.x, self.y, self.w, self.h, self.t_off, self.dur, self.floors, self.label, self.badges = x, y, w, h, t_off, dur, floors, label, badges
        rng = np.random.default_rng(int(abs(x)) % 997)
        self.b = [(rng.uniform(-1.6, 1.6), rng.uniform(0, 1), rng.uniform(-30, 30), rng.uniform(0.7, 1.2)) for _ in range(46)]

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w * 2, self.y - self.h * 1.3, self.w * 4, self.h * 1.6)

    def draw(self, c, res, t):
        u = ease_out_cubic(ramp(t, self.t_in, 0.6))
        a = clamp(u * 2) * self.fade(t)
        if a <= 0:
            return
        w, h = self.w, self.h * u
        x0, y1 = self.x - w / 2, self.y
        c.drawRect(skia.Rect.MakeXYWH(x0 + 40, y1 - h + 60, w, h), paint((0, 0, 0), 0.45 * a, blur=60))
        g = skia.Paint(AntiAlias=True)
        g.setShader(skia.GradientShader.MakeLinear([skia.Point(x0, 0), skia.Point(x0 + w, 0)],
                    [skia.Color(44, 58, 86), skia.Color(28, 36, 58), skia.Color(18, 24, 40)], [0, 0.6, 1]))
        g.setAlphaf(a)
        c.drawRect(skia.Rect.MakeXYWH(x0, y1 - h, w, h), g)
        fh = self.h / self.floors
        cols = 6
        for f in range(self.floors):
            fy = y1 - (f + 1) * fh
            if fy < y1 - h:
                continue
            off = 0.0
            if self.t_off is not None:
                order = (self.floors - 1 - f) / max(1, self.floors - 1)
                off = ramp(t, self.t_off + order * self.dur, 0.15)
            for k in range(cols):
                wx = x0 + w * 0.08 + k * (w * 0.84 / cols)
                lit = (255, 226, 150) if (f * 7 + k * 3) % 5 else (180, 220, 255)
                col = tuple(int(lit[j] * (1 - off) + (26, 32, 50)[j] * off) for j in range(3))
                c.drawRect(skia.Rect.MakeXYWH(wx + 10, fy + fh * 0.22, w * 0.84 / cols - 20, fh * 0.56), paint(col, a))
        if self.label:
            draw_text(c, res, self.label, self.x, y1 + w * 0.16, w * 0.12, "cond", LIGHT, a, 0.08, "center")
        if self.badges is not None and t > self.badges:
            for (bx, by, rot, sc) in self.b:
                q = (t - self.badges) * 0.55 * sc + by
                q = q - math.floor(q)
                px, py = self.x + bx * w, y1 - self.h * 1.1 + q * self.h * 1.25
                c.save(); c.translate(px, py); c.rotate(rot + q * 180)
                bw = w * 0.12
                c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-bw / 2, -bw * 0.7, bw, bw * 1.4), 12, 12), paint((240, 242, 246), 0.9 * a))
                c.drawRect(skia.Rect.MakeXYWH(-bw / 2, -bw * 0.7, bw, bw * 0.3), paint(COOL, 0.9 * a))
                c.drawCircle(0, 0, bw * 0.2, paint((150, 156, 170), 0.9 * a))
                c.restore()


class Conveyor(Item):
    """A factory belt drawn in code; Optimus cut-outs ride across it, one every `gap` seconds."""
    z = 26

    def __init__(self, x, y, w, t_in, gap=0.55, rw=650, t_out=None):
        super().__init__(t_in, t_out, None, False)
        self.x, self.y, self.w, self.gap, self.rw = x, y, w, gap, rw

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w, self.y - 2500, self.w * 2, 3500)

    def draw(self, c, res, t):
        a = ease_out_cubic(ramp(t, self.t_in, 0.4)) * self.fade(t)
        if a <= 0:
            return
        x0, x1 = self.x - self.w / 2, self.x + self.w / 2
        c.drawRect(skia.Rect.MakeLTRB(x0, self.y, x1, self.y + 120), paint((30, 36, 52), a))
        c.drawRect(skia.Rect.MakeLTRB(x0, self.y, x1, self.y + 18), paint((150, 170, 200), a))
        off = (t * 600) % 160
        for k in range(int(self.w / 160) + 2):
            xx = x0 + k * 160 - off
            if x0 <= xx <= x1:
                c.drawLine(xx, self.y + 30, xx, self.y + 110, paint((70, 80, 100), a, stroke=8))
        im = res.image("cut/OB_s.png", 900)
        h = self.rw * im.height() / im.width()
        speed = self.w / (self.gap * 7)
        n0 = int((t - self.t_in) / self.gap) + 1
        c.save(); c.clipRect(skia.Rect.MakeLTRB(x0, self.y - h - 200, x1, self.y + 200))
        for k in range(max(0, n0 - 9), n0):
            age = t - (self.t_in + k * self.gap)
            xx = x0 - self.rw + age * speed
            if xx > x1 + self.rw:
                continue
            p = skia.Paint(AntiAlias=True); p.setAlphaf(a)
            c.drawImageRect(im, skia.Rect.MakeXYWH(xx - self.rw / 2, self.y - h + 10, self.rw, h), SAMPLING, p)
        c.restore()


class JobsLine(Item):
    """A rising line (total jobs) that draws on behind the timeline, with a glow head."""
    z = 8

    def __init__(self, pts, t_in, dur, rgb=GREEN, width=40, label=None):
        super().__init__(t_in, None, None, False)
        self.pts, self.dur, self.rgb, self.width, self.label = pts, dur, rgb, width, label

    def bounds(self, res):
        xs = [p[0] for p in self.pts]; ys = [p[1] for p in self.pts]
        return skia.Rect.MakeLTRB(min(xs) - 1000, min(ys) - 1000, max(xs) + 1000, max(ys) + 1000)

    def draw(self, c, res, t):
        u = ease_in_out(clamp((t - self.t_in) / self.dur))
        if u <= 0:
            return
        n = len(self.pts) - 1
        f = u * n
        k = int(min(f, n - 1e-6))
        path = skia.Path(); path.moveTo(*self.pts[0])
        for i in range(1, k + 1):
            path.lineTo(*self.pts[i])
        (ax, ay), (bx, by) = self.pts[k], self.pts[k + 1]
        hx, hy = ax + (bx - ax) * (f - k), ay + (by - ay) * (f - k)
        path.lineTo(hx, hy)
        c.drawPath(path, paint(self.rgb, 0.35, stroke=self.width * 2.4, blur=self.width))
        c.drawPath(path, paint(self.rgb, 1.0, stroke=self.width))
        c.drawCircle(hx, hy, self.width * 1.3, paint(self.rgb, 1.0))
        c.drawCircle(hx, hy, self.width * 3, paint(self.rgb, 0.35, blur=self.width * 2))
        if self.label and u > 0.6:
            draw_text(c, res, self.label, hx, hy - self.width * 3.2, self.width * 7, "cond", self.rgb, clamp((u - 0.6) * 4), 0.04, "center")


class Bar(Item):
    """A vertical bar that grows from its base (demand), with a label."""
    z = 30

    def __init__(self, x, y, w, h, t_in, rgb, label, dur=0.7):
        super().__init__(t_in, None, None, False)
        self.x, self.y, self.w, self.h, self.rgb, self.label, self.dur = x, y, w, h, rgb, label, dur

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w, self.y - self.h * 1.3, self.w * 2, self.h * 1.6)

    def draw(self, c, res, t):
        u = ease_out_back(ramp(t, self.t_in, self.dur), 1.2)
        if u <= 0:
            return
        H = self.h * u
        c.drawRect(skia.Rect.MakeXYWH(self.x - self.w / 2 + 30, self.y - H + 40, self.w, H), paint((0, 0, 0), 0.4, blur=40))
        c.drawRect(skia.Rect.MakeXYWH(self.x - self.w / 2, self.y - H, self.w, H), paint(self.rgb, 1.0))
        draw_text(c, res, self.label, self.x, self.y + self.w * 0.42, self.w * 0.3, "cond", LIGHT, clamp(u), 0.06, "center")


class Clock(Item):
    """A big wall clock; between t_spin and t_spin + dur the hands spin fast (years passing)."""
    z = 28

    def __init__(self, x, y, r, t_in, t_spin, dur=3.0):
        super().__init__(t_in, None, None, False)
        self.x, self.y, self.r, self.t_spin, self.dur = x, y, r, t_spin, dur

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.r * 1.3, self.y - self.r * 1.3, self.r * 2.6, self.r * 2.6)

    def draw(self, c, res, t):
        u = ease_out_back(ramp(t, self.t_in, 0.5), 1.3)
        if u <= 0:
            return
        r = self.r * u
        c.drawCircle(self.x + 30, self.y + 60, r, paint((0, 0, 0), 0.5, blur=60))
        c.drawCircle(self.x, self.y, r, paint((236, 238, 242), 1.0))
        c.drawCircle(self.x, self.y, r, paint((40, 46, 60), 1.0, stroke=r * 0.07))
        for k in range(12):
            th = k / 12 * 2 * math.pi
            c.drawLine(self.x + math.sin(th) * r * 0.82, self.y - math.cos(th) * r * 0.82, self.x + math.sin(th) * r * 0.92,
                       self.y - math.cos(th) * r * 0.92, paint(INK, 1.0, stroke=r * (0.035 if k % 3 else 0.06)))
        s = clamp((t - self.t_spin) / self.dur)
        spin = (s * s * (3 - 2 * s)) * 14 * 2 * math.pi
        mh, mm = 0.8 + spin / 12, 0.0 + spin
        for th, L, wd in ((mh, 0.5, 0.06), (mm, 0.75, 0.04)):
            c.drawLine(self.x, self.y, self.x + math.sin(th) * r * L, self.y - math.cos(th) * r * L, paint(INK, 1.0, stroke=r * wd))
        c.drawCircle(self.x, self.y, r * 0.06, paint(CRIMSON, 1.0))


class CodePanel(Item):
    """A dark editor panel where code types itself fast, with a green EASY check at the end."""
    z = 30

    LINES = ["def reply(email):", "    draft = ai.write(email)", "    return draft.polish()", "", "for bug in tickets:",
             "    fix = ai.code(bug)", "    tests.run(fix)  # passed"]

    def __init__(self, x, y, w, t_in, t_out=None):
        super().__init__(t_in, t_out, None, False)
        self.x, self.y, self.w = x, y, w

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w, self.y - self.w, self.w * 2, self.w * 2)

    def draw(self, c, res, t):
        a = ease_out_cubic(ramp(t, self.t_in, 0.4)) * self.fade(t)
        if a <= 0:
            return
        w, h = self.w, self.w * 0.68
        x0, y0 = self.x - w / 2, self.y - h / 2
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x0 + 30, y0 + 60, w, h), 40, 40), paint((0, 0, 0), 0.5 * a, blur=60))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x0, y0, w, h), 40, 40), paint((16, 20, 30), a))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x0, y0, w, h), 40, 40), paint(COOL, 0.25 * a, stroke=6))
        for k, col in enumerate([(255, 95, 86), (255, 189, 46), (39, 201, 63)]):
            c.drawCircle(x0 + 70 + k * 60, y0 + 60, 18, paint(col, a))
        size = w * 0.045
        n = int((t - self.t_in - 0.2) * 38)
        y = y0 + 170
        for line in self.LINES:
            k = min(len(line), max(0, n)); n -= len(line) + 2
            col = (130, 200, 255) if line.strip().startswith(("def", "for")) else (220, 226, 236)
            draw_text(c, res, line, x0 + 70, y, size, "mono", col, a, 0.0, reveal=k)
            y += size * 1.45
        if n > 0:
            draw_text(c, res, "EASY", self.x, y0 + h + size * 3.2, size * 3, "cond", GREEN, a * clamp(n / 10), 0.06, "center")


class Pipe(Item):
    """A rusty pipe joint in a tight corner; a robot gripper shakes at the nut and cannot turn it. HARD."""
    z = 30

    def __init__(self, x, y, w, t_in, t_out=None):
        super().__init__(t_in, t_out, None, False)
        self.x, self.y, self.w = x, y, w

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w, self.y - self.w, self.w * 2, self.w * 2)

    def draw(self, c, res, t):
        a = ease_out_cubic(ramp(t, self.t_in, 0.4)) * self.fade(t)
        if a <= 0:
            return
        w = self.w
        x0, y0 = self.x - w / 2, self.y - w * 0.34
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x0, y0, w, w * 0.68), 40, 40), paint((26, 30, 40), a))
        for q in range(7):  # bathroom tiles
            c.drawLine(x0 + q * w / 7, y0, x0 + q * w / 7, y0 + w * 0.68, paint((60, 70, 90), 0.5 * a, stroke=6))
        for q in range(5):
            c.drawLine(x0, y0 + q * w * 0.68 / 5, x0 + w, y0 + q * w * 0.68 / 5, paint((60, 70, 90), 0.5 * a, stroke=6))
        k = w / 1800
        rust = skia.Paint(AntiAlias=True)
        rust.setShader(skia.GradientShader.MakeLinear([skia.Point(0, self.y - 60 * k), skia.Point(0, self.y + 60 * k)],
                       [skia.Color(196, 110, 60), skia.Color(140, 70, 40), skia.Color(90, 48, 30)], [0, 0.5, 1]))
        rust.setAlphaf(a)
        c.drawRect(skia.Rect.MakeLTRB(x0 + 40 * k, self.y - 70 * k, self.x + 60 * k, self.y + 70 * k), rust)
        c.drawRect(skia.Rect.MakeLTRB(self.x - 70 * k, self.y - 70 * k, self.x + 70 * k, y0 + w * 0.68 - 40 * k), rust)
        c.drawRect(skia.Rect.MakeXYWH(self.x - 120 * k, self.y - 120 * k, 240 * k, 240 * k), paint((110, 62, 38), a))
        for q in range(14):
            c.drawCircle(self.x - 100 * k + (q * 37) % 200 * k, self.y - 90 * k + (q * 53) % 180 * k, 12 * k, paint((70, 36, 20), 0.8 * a))
        jig = math.sin(t * 38) * 18 * k * clamp((t - self.t_in - 0.6) * 2)
        gx, gy = self.x + 150 * k + jig, self.y - 300 * k
        c.drawRect(skia.Rect.MakeXYWH(gx - 40 * k, gy - 700 * k, 80 * k, 560 * k), paint((200, 206, 214), a))
        c.drawRect(skia.Rect.MakeXYWH(gx - 130 * k, gy - 160 * k, 260 * k, 120 * k), paint((170, 176, 186), a))
        c.drawRect(skia.Rect.MakeXYWH(gx - 130 * k, gy - 40 * k, 50 * k, 200 * k), paint((170, 176, 186), a))
        c.drawRect(skia.Rect.MakeXYWH(gx + 80 * k, gy - 40 * k, 50 * k, 200 * k), paint((170, 176, 186), a))
        if t > self.t_in + 1.0:
            draw_text(c, res, "HARD", self.x, y0 + w * 0.68 + w * 0.15, w * 0.135, "cond", CRIMSON, a * clamp((t - self.t_in - 1.0) * 3), 0.06, "center")


class LinkHero(Item):
    """One big steel link (link 1), lit from the side; at t_amber it turns amber with a glow."""
    z = 40

    def __init__(self, x, y, w, t_in, t_amber=None, t_out=None):
        super().__init__(t_in, t_out, None, False)
        self.x, self.y, self.w, self.t_amber = x, y, w, t_amber

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w, self.y - self.w, self.w * 2, self.w * 2)

    def draw(self, c, res, t):
        u = ease_out_back(ramp(t, self.t_in, 0.5), 1.3)
        a = clamp(u * 2) * self.fade(t)
        if a <= 0:
            return
        w, h = self.w * u, self.w * 0.52 * u
        lw = self.w * 0.13
        rr = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(self.x - w / 2, self.y - h / 2, w, h), h / 2, h / 2)
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(self.x - w / 2 + 40, self.y - h / 2 + 80, w, h), h / 2, h / 2),
                    paint((0, 0, 0), 0.45 * a, stroke=lw * 1.1, blur=40))
        steel = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=lw)
        steel.setShader(skia.GradientShader.MakeLinear([skia.Point(0, self.y - h / 2), skia.Point(0, self.y + h / 2)],
                        [skia.Color(244, 246, 250), skia.Color(150, 160, 176), skia.Color(80, 88, 104)], [0, 0.5, 1]))
        steel.setAlphaf(a)
        c.drawRRect(rr, paint((30, 34, 44), a, stroke=lw * 1.25))
        c.drawRRect(rr, steel)
        if self.t_amber is not None:
            k = ramp(t, self.t_amber, 0.5)
            if k > 0:
                c.drawRRect(rr, paint(AMBER, 0.85 * k * a, stroke=lw * 0.9))
                c.drawRRect(rr, paint(AMBER, 0.35 * k * a, stroke=lw * 2.6, blur=lw))


# --------------------------------------------------------------------------- the film
def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    from engine import LOOKS
    look = dict(LOOKS["night"], grade=(0.98, 1.0, 1.05), glow=0.04, vignette=0.32, curve=0.18, dim=(3, 5, 12), grain=0.008)
    film = Film(doc.duration, fps=30, look=look)
    film.fade_in = film.fade_out = 0.0
    film.auto_cues = film.auto_whoosh = False
    S = lambda t, k, rot=0.0, st=0.22: film.shot(t, k[0], k[1], k[2], rot=rot, strength=st)
    film.add(Grid(45000, 0, 110000, 16000, 520, a=0.04))

    # ---- C0 (line 0): link 1 fills the frame, then the chapter title
    X0 = 0
    film.add(Glow(X0, 0, 7000, (80, 140, 255), 0.35))
    film.add(LinkHero(X0, 0, 5200, -1.0))
    film.add(Slam("LINK 1", X0, -1900, 900, L(0) + 0.05, rgb=OCHRE, z=60, punch=0.2))
    film.add(Slam("ROBOTS DO ALL WORK?", X0, 2300, 620, W(0, "రోబోట్లు") - 0.05, rgb=LIGHT, bar=None, z=60))
    S(-0.5, fit(X0, 0, 3600, 2000))
    S(L(0) + 0.6, fit(X0, 100, 7800, 5200), rot=-0.3)
    S(E(0) - 0.2, fit(X0 + 300, 200, 8600, 5600), rot=0.2)

    # ---- C1 (lines 1-3): Amodei + typed card; 50 % desks; 10-20 % gauge
    X1 = 11000
    film.add(Glow(X1, -300, 7500, (70, 120, 255), 0.30))
    film.add(Panel(X1 - 300, 0, 11600, 6400, L(1) - 0.3, t_out=E(3) + 0.3))
    film.add(Cutout(film, "AM", X1 - 3300, 300, 3000, t_in=L(1) - 0.1, par=0.03, t_out=E(3)))
    film.add(Slam("ANTHROPIC CEO", X1 - 3300, -2300, 560, W(1, "ఆంత్రోపిక్") - 0.05, rgb=COOL, z=20, t_out=E(1) + 0.2))
    film.add(TypedCard(X1 + 1800, -500, 4600, "DARIO AMODEI TO AXIOS · MAY 2025 (PARAPHRASE)",
                       ["AI could wipe out HALF of", "entry-level white-collar jobs", "in 1-5 years"],
                       L(1) + 0.5, L(1) + 0.8, hl=("HALF", "1-5 years"), t_hl=W(2, "సగం") - 0.1,
                       t_out=W(2, "సగం") + 0.6))
    film.add(DeskGrid(X1 + 1800, -300, 440, W(2, "సగం") + 0.4, W(2, "సగం") + 0.6, dur=1.6))
    film.add(Slam("50% OF ENTRY-LEVEL JOBS", X1 + 1800, -1950, 470, W(2, "సగం") + 0.5, rgb=LIGHT, z=60, t_out=W(2, "నిరుద్యోగం") - 0.1))
    film.add(Gauge(X1 + 1800, 2200, 1250, W(2, "నిరుద్యోగం") - 0.2, W(2, "పది") - 0.05, target=17.5))
    film.cue("impact", W(2, "ఇరవై") + 0.1, 0.45)
    film.add(Slam("10-20%", X1 + 4300, 2300, 700, W(2, "ఇరవై") + 0.05, rgb=CRIMSON, z=60, t_out=E(3)))
    film.add(Slam("THE MAKER IS WARNING US", X1, -2900, 560, W(3, "బాసే") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60, t_out=E(3)))
    S(L(1) + 0.2, fit(X1 - 900, 0, 10400, 6200), rot=-0.3)
    S(W(1, "వార్నింగ్") + 0.2, fit(X1 + 300, -300, 9800, 5800), rot=0.0)
    S(W(2, "సగం") + 0.3, fit(X1 + 1800, -600, 7600, 4600), rot=0.2)
    S(W(2, "నిరుద్యోగం") - 0.1, fit(X1 + 1800, 1300, 7400, 4800), rot=-0.2)
    S(L(3) + 0.1, fit(X1, -300, 11000, 6600), rot=0.0)
    S(E(3), fit(X1 - 200, -400, 11400, 6800), rot=0.2)

    # ---- C2 (lines 4-5): TCS tower, badges rain, 12,000; 4-5 lakh at risk
    X2 = 24000
    film.add(Glow(X2, -400, 7000, (90, 150, 255), 0.30))
    film.add(Tower(X2 - 2200, 2200, 2400, 5600, L(4) - 0.2, badges=W(4, "తగ్గించింది") - 0.3, label="TCS · 2025"))
    film.add(StepCounter(X2 + 2300, -1200, 1100, 12000, W(4, "పన్నెండు") - 0.1, dur=1.0, prefix="", caption="JOBS CUT", rgb=LIGHT))
    film.add(Slam("\"SKILL MISMATCH\"", X2 + 2300, 300, 420, W(4, "స్కిల్") - 0.05, rgb=COOL, z=60, t_out=E(4) + 0.1))
    film.add(Slam("4-5 LAKH", X2 + 2300, 1200, 1000, W(5, "నాలుగైదు") - 0.1, rgb=CRIMSON, z=60))
    film.add(Slam("IT JOBS AT RISK · 2-3 YEARS", X2 + 2300, 1850, 360, W(5, "రిస్క్‌లో") - 0.1, rgb=LIGHT, z=60))
    S(L(4) + 0.15, fit(X2, 0, 10000, 6200), rot=-0.3)
    S(W(4, "పన్నెండు"), fit(X2 + 600, -300, 9400, 5800), rot=0.0)
    S(L(5) + 0.2, fit(X2 + 800, 400, 9400, 5800), rot=0.2)
    S(E(5), fit(X2 + 600, 300, 9800, 6000), rot=0.0)

    # ---- C3 (line 6): Optimus conveyor + 20,000 / WEEK
    X3 = 36000
    film.add(Glow(X3, 0, 7000, (90, 150, 255), 0.30))
    film.add(PrintX("GF1", X3, -1900, 5200, rot=0, t_in=L(6) - 0.3, pin=False, label="TESLA GIGAFACTORY TEXAS"))
    film.add(Conveyor(X3, 1500, 9000, L(6) - 0.1, gap=0.5, rw=700))
    film.add(Slam("OCT 2026: EARLY PRODUCTION", X3, -3600, 440, W(6, "అక్టోబర్‌లో") - 0.1, rgb=LIGHT, z=60))
    film.add(StepCounter(X3, 3200, 900, 20000, W(6, "ఇరవై") - 0.1, dur=0.9, prefix="", caption="ROBOTS / WEEK · TARGET 2027", rgb=OCHRE))
    S(L(6) + 0.15, fit(X3, -600, 9600, 6400), rot=-0.2)
    S(W(6, "ఇరవై"), fit(X3, 800, 9200, 6000), rot=0.2)
    S(E(6), fit(X3, 600, 9800, 6400), rot=0.0)

    # ---- C4 (lines 7-9): the other side: 300 years of machines; translation
    X4 = 48000
    film.add(Glow(X4 + 2000, 0, 9000, (90, 150, 255), 0.28))
    film.add(Slam("THE OTHER SIDE", X4 - 2400, -3000, 760, L(7) + 0.05, rgb=COOL, z=60, t_out=L(8) + 0.6))
    film.add(Slam("300 YEARS", X4 + 2600, -3000, 760, W(7, "మూడు") - 0.05, rgb=OCHRE, z=60))
    for k, (key, lab, yr, wd) in enumerate([("ST2", "STEAM ENGINE", "1800s", "ఆవిరి"), ("PY", "ELECTRICITY", "1900s", "కరెంట్"),
                                            ("EN2", "COMPUTER", "1950s", "కంప్యూటర్")]):
        film.add(PrintX(key, X4 - 3600 + k * 3600, -500, 2800, rot=(-2, 1.5, -1)[k], t_in=L(7) + 0.3 + k * 0.3, pin=False, label=f"{lab} · {yr}"))
    film.add(JobsLine([(X4 - 5200, 2600), (X4 - 2500, 2300), (X4, 1700), (X4 + 2600, 900), (X4 + 5200, -200)],
                      W(8, "భయపడ్డారు") - 0.3, 1.8, label="JOBS ↑"))
    film.add(Slam("FEAR EVERY TIME · JOBS STILL GREW", X4, 3500, 440, W(8, "పెరుగుతూనే") - 0.1, rgb=LIGHT, z=60, t_out=E(8) + 0.2))
    XT = X4 + 11000
    film.add(PriceTag(XT - 1900, -1700, 2200, -5, "$0.20", "$0.02", L(9) + 0.1, W(9, "చీప్") - 0.05, "TRANSLATION"))
    film.add(Bar(XT + 1200, 1800, 900, 1000, L(9) + 0.3, (80, 100, 140), "BEFORE"))
    film.add(Bar(XT + 2400, 1800, 900, 3200, W(9, "ఎక్కువ") - 0.1, GREEN, "DEMAND"))
    film.add(Slam("CHEAPER = MORE DEMAND", XT, -3000, 560, W(9, "ఎక్కువ") + 0.1, rgb=INK, bar=GREEN, bar_h=0.92, z=60))
    film.add(Slam("TRANSLATORS → SPECIALISTS", XT, 3000, 420, W(9, "స్పెషలిస్టులుగా") - 0.1, rgb=LIGHT, z=60))
    S(L(7) + 0.15, fit(X4, -1200, 11000, 6400), rot=-0.2)
    S(W(8, "ఆవిరి"), fit(X4 - 1800, -200, 9400, 5600), rot=0.0)
    S(W(8, "కంప్యూటర్"), fit(X4 + 1200, 0, 11600, 7000), rot=0.2)
    S(E(8), fit(X4, 400, 12400, 7400), rot=0.0)
    S(L(9) + 0.2, fit(XT, 0, 9600, 6600), rot=-0.2)
    S(E(9), fit(XT + 200, 0, 9800, 6800), rot=0.1)

    # ---- C5 (lines 10-11): Musk's clock; MISSED; the boy who cried FSD
    X5 = 72000
    film.add(Glow(X5, 0, 8000, (90, 150, 255), 0.30))
    film.add(Cutout(film, "MS", X5 - 3300, 700, 2800, t_in=L(10) - 0.1, par=0.03))
    film.add(Clock(X5, -400, 1700, L(10), L(10) + 0.3, dur=E(11) - L(10)))
    film.add(Slam("MUSK'S TIMELINE", X5, -2800, 600, L(10) + 0.1, rgb=COOL, z=60))
    film.add(Slam("2015: \"3 YEARS\"", X5 + 3700, -1200, 480, W(10, "పదిహేనులో") - 0.05, rgb=LIGHT, z=60))
    film.add(Slam("2019: \"BY 2020\"", X5 + 3700, 300, 480, W(10, "పందొమ్మిదిలో") - 0.05, rgb=LIGHT, z=60))
    film.add(StampX("MISSED", X5 + 3700, -1450, 300, rot=-8, t_in=W(10, "పందొమ్మిదిలో") - 0.2, sfx=False, rgb=CRIMSON))
    film.add(StampX("MISSED", X5 + 3700, 50, 300, rot=7, t_in=W(10, "కాన్ఫిడెన్స్‌తో") + 0.2, sfx=False, rgb=CRIMSON))
    film.cue("stamp", W(10, "కాన్ఫిడెన్స్‌తో") + 0.2, 0.6)
    film.add(Slam("THE BOY WHO", X5 + 1500, 2100, 560, W(11, "తోడేలు") - 0.1, rgb=LIGHT, z=60))
    film.add(Slam("CRIED", X5 + 1500, 3000, 900, W(11, "అరిచిన") - 0.05, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    film.add(Slam("FSD", X5 + 1500, 3800, 560, W(11, "అరిచిన") + 0.25, rgb=LIGHT, z=60))
    film.add(Slam("MUSK, 2023", X5 + 3800, 3800, 300, W(11, "ఒప్పుకున్నాడు") - 0.2, rgb=COOL, z=60))
    S(L(10) + 0.15, fit(X5, -400, 11400, 6800), rot=-0.3)
    S(W(10, "పందొమ్మిదిలో"), fit(X5 + 1800, -600, 9200, 5600), rot=0.0)
    S(L(11) + 0.1, fit(X5 + 1000, 1500, 9200, 5800), rot=0.3)
    S(E(11), fit(X5 + 300, 900, 11400, 7400), rot=0.0)

    # ---- C6 (lines 12-13): code EASY vs plumbing HARD; the office tower goes dark first
    X6 = 85000
    film.add(Glow(X6, 0, 8000, (90, 150, 255), 0.30))
    film.add(CodePanel(X6 - 2800, -400, 5000, L(12) + 0.05, t_out=E(12) + 0.3))
    film.add(Pipe(X6 + 2800, -400, 5000, L(12) + 0.35, t_out=E(12) + 0.3))
    film.add(Slam("SOFTWARE", X6 - 2800, -2700, 560, L(12) + 0.15, rgb=COOL, z=60, t_out=E(12) + 0.3))
    film.add(Slam("PLUMBING", X6 + 2800, -2700, 560, W(12, "ప్లంబర్") - 0.05, rgb=OCHRE, z=60, t_out=E(12) + 0.3))
    XO = X6 + 10500
    film.add(Tower(XO - 1500, 2600, 2600, 6000, L(13) - 0.2, t_off=W(13, "ఆఫీసుల్లో") - 0.2, dur=1.8, label="OFFICE JOBS"))
    film.add(Cutout(film, "OB", XO + 2400, 1500, 1500, t_in=L(13) - 0.1, par=0.03))
    film.add(Slam("AI HITS OFFICES FIRST", XO + 1200, -3300, 600, W(13, "ఆఫీసుల్లో") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    film.add(Slam("NOT LABOUR", XO + 2400, -1500, 480, W(13, "కూలీ") - 0.05, rgb=COOL, z=60))
    S(L(12) + 0.15, fit(X6, -600, 11200, 6600), rot=-0.2)
    S(W(12, "ప్లంబర్"), fit(X6 + 600, -600, 11000, 6500), rot=0.2)
    S(L(13) + 0.15, fit(XO, -300, 9800, 7000), rot=0.0)
    S(E(13), fit(XO + 200, -300, 10200, 7200), rot=-0.2)

    # ---- C7 (lines 14-15): verdict amber; the shock (link 2 teaser)
    X7 = 108000
    film.add(Glow(X7, 0, 8000, AMBER, 0.20))
    film.add(LinkHero(X7, 0, 4600, L(14) - 0.2, t_amber=W(14, "వెర్డిక్ట్")))
    film.add(Slam("LINK 1 VERDICT", X7, -2300, 700, L(14) + 0.05, rgb=LIGHT, z=60))
    film.add(StampX("DIRECTION: RIGHT", X7 - 1100, 1800, 440, rot=-5, t_in=W(14, "కరెక్టే") - 0.05, sfx=False, rgb=GREEN))
    film.add(StampX("TIMING: SLOWER", X7 + 1300, 2700, 440, rot=4, t_in=W(14, "వేగంగా") - 0.05, sfx=False, rgb=AMBER))
    XS = X7 + 9500
    film.add(PriceTag(XS, -2000, 3400, -6, "EVERYTHING", "CHEAP?", L(15) + 0.1, W(15, "చీప్") + 0.1, "LINK 2"))
    film.add(Slam("THE FIRST SHOCK", XS, 2600, 820, W(15, "షాక్") - 0.15, rgb=CRIMSON, z=60, punch=0.4))
    S(L(14) + 0.15, fit(X7, 500, 9600, 7000), rot=0.2)
    S(E(14), fit(X7, 600, 9800, 7200), rot=0.0)
    S(L(15) + 0.25, fit(XS, 0, 8600, 6200), rot=-0.3)
    S(film.duration, fit(XS, 300, 7600, 5400), rot=0.0)
    return film
