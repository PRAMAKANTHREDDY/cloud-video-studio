"""Shared kit for musk_uhi chapters 4-8: imports the ch2/ch3 items (CutFilm hard-cut style, S143 pages, links,
charts) and adds a page() helper and a standard shot setup. Every item lives only inside its shot (living)."""
import importlib.util
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
_s3 = importlib.util.spec_from_file_location("ch3_scene", HERE.parent / "ch3" / "scene.py")
C3 = importlib.util.module_from_spec(_s3); _s3.loader.exec_module(C3)
C2, C1, I = C3.C2, C3.C1, C3.I
V1 = C2.V1


def setup(doc, T):
    from engine import LOOKS
    look = dict(LOOKS["night"], grade=(0.98, 1.0, 1.05), glow=0.03, vignette=0.26, curve=0.16, dim=(3, 5, 12), grain=0.006)
    film = C2.CutFilm(doc.duration, fps=30, look=look)
    film.fade_in = film.fade_out = 0.0
    film.auto_cues = film.auto_whoosh = False
    X = [i * 16000 for i in range(len(T))]
    for i in range(len(T) - 1):
        film.cut(T[i], X[i], 0, C2.FW)
    A = lambda i, it: film.add(C2.living(it, T[i], T[i + 1], pre=0.3))
    film.add(I.Grid(X[-1] / 2, 0, X[-1] + 20000, 9000, 520, a=0.035))

    def dark(i, rgb=(90, 150, 255), a=0.30):
        A(i, I.Glow(X[i], 0, 7600, rgb, a))

    def page(i, mast, date, head, hl, t_hl, src, strip, key=None, cw=3000, cy=250, photo=None, photo_label=None,
             body="", logo=None, mast_style="serif", circle=True):
        x = X[i]
        A(i, C2.PaperBG(x, 0, T[i], T[i + 1]))
        A(i, C2.Strip(strip, x - 4250, -2050, 250, T[i], T[i + 1]))
        if circle:
            A(i, C2.RedCircle(x - 2350, 100, 1750, T[i], T[i + 1]))
        if key:
            A(i, I.Cutout(film, key, x - 2350, cy, cw, t_in=T[i] + 0.12, par=0.0, rise=300))
        if photo:
            A(i, I.PrintX(photo, x - 2350, 150, 3500, rot=-2.5, t_in=T[i] + 0.1, pin=False, label=photo_label, sfx=False))
        A(i, C2.NewsPage(x + 2150, 150, 4500, 4700, T[i], T[i + 1], mast, date, head, hl, t_hl, source=src, logo=logo,
                         body=body, mast_style=mast_style))
    return film, X, A, dark, page


import math
import skia
from engine import Item, clamp, draw_text, ease_out_back, ease_out_cubic, paint, ramp


class LinkColor(C2.LinkHero):
    """The steel link that turns a verdict colour (rgb) at t_col (amber links use LinkHero's own t_amber)."""

    def __init__(self, x, y, w, t_in, rgb, t_col, t_out=None, rgb2=None, t_col2=None):
        super().__init__(x, y, w, t_in, None, t_out)
        self.rgb, self.t_col, self.rgb2, self.t_col2 = rgb, t_col, rgb2, t_col2

    def draw(self, c, res, t):
        super().draw(c, res, t)
        u = ease_out_back(ramp(t, self.t_in, 0.5), 1.3)
        a = clamp(u * 2) * self.fade(t)
        k = ramp(t, self.t_col, 0.5)
        if a <= 0 or k <= 0:
            return
        rgb = self.rgb
        if self.t_col2 is not None and t >= self.t_col2:
            rgb = self.rgb2
        w, h = self.w * u, self.w * 0.52 * u
        lw = self.w * 0.13
        rr = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(self.x - w / 2, self.y - h / 2, w, h), h / 2, h / 2)
        c.drawRRect(rr, paint(rgb, 0.85 * k * a, stroke=lw * 0.9))
        c.drawRRect(rr, paint(rgb, 0.35 * k * a, stroke=lw * 2.6, blur=lw))


class Flow(Item):
    """Money flowing along a pipe: COMPANY -> SALARY -> YOU (glowing coins travel left to right).
    At t_cut the salary pipe snaps (the right part greys out) and the coins turn up to an OWNER node above."""
    z = 28

    def __init__(self, x, y, w, t_in, labels=("COMPANY", "SALARY", "YOU"), t_cut=None, owner="OWNER"):
        super().__init__(t_in, None, None, False)
        self.x, self.y, self.w, self.labels, self.t_cut, self.owner = x, y, w, labels, t_cut, owner

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w, self.y - self.w, self.w * 2, self.w * 2)

    def draw(self, c, res, t):
        a = ease_out_cubic(ramp(t, self.t_in, 0.4)) * self.fade(t)
        if a <= 0:
            return
        w = self.w
        xs = [self.x - w / 2, self.x, self.x + w / 2]
        cut = ramp(t, self.t_cut, 0.4) if self.t_cut is not None else 0.0
        gold = (255, 200, 60)
        pw = w * 0.05
        # pipes
        c.drawLine(xs[0], self.y, xs[1], self.y, paint((70, 84, 110), a, stroke=pw))
        if cut < 1:
            c.drawLine(xs[1], self.y, xs[2], self.y, paint((70, 84, 110), a * (1 - cut), stroke=pw))
        if cut > 0:
            gap = w * 0.06 * cut
            c.drawLine(xs[1] + gap, self.y + gap * 0.6, xs[2], self.y + gap, paint((60, 60, 66), a, stroke=pw))
            oy = self.y - w * 0.42
            c.drawLine(xs[1], self.y, xs[1], self.y - (self.y - oy) * cut, paint((70, 84, 110), a, stroke=pw))
        # coins
        n = 7
        for k in range(n):
            f = ((t - self.t_in) * 0.45 + k / n) % 1.0
            if cut <= 0:
                px, py = xs[0] + f * (xs[2] - xs[0]), self.y
            else:
                if f < 0.5:
                    px, py = xs[0] + f * 2 * (xs[1] - xs[0]), self.y
                else:
                    px, py = xs[1], self.y - (f - 0.5) * 2 * w * 0.42 * cut
            c.drawCircle(px, py, pw * 0.9, paint(gold, 0.35 * a, blur=pw * 0.6))
            c.drawCircle(px, py, pw * 0.55, paint(gold, a))
        # nodes
        for i, (nx, lab) in enumerate(zip(xs, self.labels)):
            dead = cut if i == 2 else 0.0
            rgb = (34, 46, 74) if not dead else (40, 40, 46)
            c.drawCircle(nx, self.y, w * 0.09, paint(rgb, a))
            c.drawCircle(nx, self.y, w * 0.09, paint((150, 196, 255) if not dead else (90, 90, 96), a, stroke=w * 0.008))
            draw_text(c, res, lab, nx, self.y + w * 0.19, w * 0.06, "cond", (240, 236, 228) if not dead else (110, 110, 116), a, 0.05, "center")
        if cut > 0:
            oy = self.y - w * 0.42
            u = ease_out_back(cut, 1.5)
            c.drawCircle(xs[1], oy, w * 0.11 * u, paint(I.CRIMSON, 0.4 * a, blur=w * 0.04))
            c.drawCircle(xs[1], oy, w * 0.1 * u, paint(I.CRIMSON, a))
            draw_text(c, res, self.owner, xs[1], oy + w * 0.025, w * 0.055 * u, "cond", (255, 250, 240), a, 0.05, "center")


class ChainRow(Item):
    """Five steel links in a row; each snaps to its verdict colour at its time. cols[i] is an rgb or a pair
    (left half, right half) for a split verdict. labels sit under the links. hot = index that glows (or None)."""
    z = 40

    def __init__(self, x, y, lw, t_in, cols, times, labels, hot=None, t_hot=None):
        super().__init__(t_in, None, None, False)
        self.x, self.y, self.lw, self.cols, self.times, self.labels, self.hot, self.t_hot = x, y, lw, cols, times, labels, hot, t_hot

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.lw * 5, self.y - self.lw * 2, self.lw * 10, self.lw * 4)

    def draw(self, c, res, t):
        a = ease_out_cubic(ramp(t, self.t_in, 0.4)) * self.fade(t)
        if a <= 0:
            return
        lw, lh = self.lw, self.lw * 0.5
        sw = lh * 0.24
        for i in range(5):
            cx = self.x + (i - 2) * lw * 0.95
            w, h = lw, (lh if i % 2 == 0 else lh * 0.62)
            rr = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(cx - w / 2, self.y - h / 2, w, h), h / 2, h / 2)
            c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(cx - w / 2 + 20, self.y - h / 2 + 50, w, h), h / 2, h / 2),
                        paint((0, 0, 0), 0.4 * a, stroke=sw * 1.2, blur=26))
            steel = skia.Paint(AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=sw)
            steel.setShader(skia.GradientShader.MakeLinear([skia.Point(0, self.y - h / 2), skia.Point(0, self.y + h / 2)],
                            [skia.Color(240, 242, 244), skia.Color(156, 162, 168), skia.Color(92, 96, 102)], [0.0, 0.5, 1.0]))
            steel.setAlphaf(a)
            c.drawRRect(rr, paint((30, 32, 40), a, stroke=sw * 1.25))
            c.drawRRect(rr, steel)
            k = ease_out_back(ramp(t, self.times[i], 0.3), 1.6)
            if k > 0:
                col = self.cols[i]
                pair = isinstance(col[0], (tuple, list))
                for half, rgb in enumerate(col if pair else (col,)):
                    c.save()
                    if pair:
                        c.clipRect(skia.Rect.MakeLTRB(cx - w if half == 0 else cx, self.y - h, cx if half == 0 else cx + w, self.y + h))
                    c.drawRRect(rr, paint(rgb, 0.9 * min(1, k) * a, stroke=sw * 0.95))
                    c.drawRRect(rr, paint(rgb, 0.3 * min(1, k) * a, stroke=sw * 2.4, blur=sw))
                    c.restore()
            if self.hot == i and self.t_hot is not None:
                p = ramp(t, self.t_hot, 0.5) * (0.75 + 0.25 * math.sin(t * 4))
                c.drawRRect(rr, paint(I.CRIMSON, 0.5 * p * a, stroke=sw * 4, blur=sw * 2))
            draw_text(c, res, self.labels[i], cx, self.y + lh * 0.5 + lh * 0.75, lh * 0.36, "cond", (240, 236, 228), a, 0.04, "center")
            draw_text(c, res, str(i + 1), cx, self.y - lh * 0.5 - lh * 0.3, lh * 0.4, "cond", (150, 196, 255), a, 0.04, "center")
