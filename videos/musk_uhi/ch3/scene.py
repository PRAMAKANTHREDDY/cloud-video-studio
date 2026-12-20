"""Musk's Free Money, chapter 3: Link 2, everything gets cheap (16:9). Same v2 style as chapter 2: hard cuts between
full-frame compositions (no camera travel), S143 newspaper page for the reported quote, every item lives only in its shot.

  0  link 2 + the TV                            C0
  1-4 TV -98 % chart, then zoom out: college x3, childcare, medical up      C1 (one big chart, camera pulls out)
  5  the rule: machine-made cheap / land, people, permission expensive     C2
  6  Hyderabad flat: robot stacks bricks, the land glows                   C3
  7-9 data centres 415 -> 945 TWh > Japan; robots compete for power        C4
  10-11 ENERGY + MASS callback: energy = power, mass = land                C5
  12-14 verdict green / red; cheap TV vs rent; link 3 teaser               C6
"""
import importlib.util
import math
import pathlib

import skia

from engine import Film, Item, clamp, draw_text, ease_in_out, ease_out_back, ease_out_cubic, paint, ramp, text_width

HERE = pathlib.Path(__file__).resolve().parent
_s2 = importlib.util.spec_from_file_location("ch2_scene", HERE.parent / "ch2" / "scene.py")
C2 = importlib.util.module_from_spec(_s2); _s2.loader.exec_module(C2)
C1, I = C2.C1, C2.I
Cutout, Slam, StampX, PrintX, Flash, Glow, Grid, fit = I.Cutout, I.Slam, I.StampX, I.PrintX, I.Flash, I.Glow, I.Grid, I.fit
StepCounter, PriceTag, Check = I.StepCounter, C1.PriceTag, C1.Check
Panel, TypedCard, Tower, Bar, LinkHero = C2.Panel, C2.TypedCard, C2.Tower, C2.Bar, C2.LinkHero
CutFilm, PaperBG, RedCircle, NewsPage, Strip, living, FW = C2.CutFilm, C2.PaperBG, C2.RedCircle, C2.NewsPage, C2.Strip, C2.living, C2.FW
CREAM, OCHRE, CRIMSON, INK, LIGHT, COOL, GREEN, AMBER = I.CREAM, I.OCHRE, I.CRIMSON, I.INK, C1.LIGHT, C2.COOL, C2.GREEN, C2.AMBER


class TV(Item):
    """A flat TV drawn in code; the screen glows with a slow colour sweep."""
    z = 30

    def __init__(self, x, y, w, t_in, t_out=None):
        super().__init__(t_in, t_out, None, False)
        self.x, self.y, self.w = x, y, w

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w, self.y - self.w, self.w * 2, self.w * 2)

    def draw(self, c, res, t):
        u = ease_out_back(ramp(t, self.t_in, 0.5), 1.3)
        a = clamp(u * 2) * self.fade(t)
        if a <= 0:
            return
        w, h = self.w * u, self.w * 0.58 * u
        x0, y0 = self.x - w / 2, self.y - h / 2
        c.drawRect(skia.Rect.MakeXYWH(x0 + 30, y0 + 80, w, h), paint((0, 0, 0), 0.5 * a, blur=70))
        c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x0, y0, w, h), 30, 30), paint((14, 16, 22), a))
        g = skia.Paint(AntiAlias=True)
        ph = (t * 0.25) % 1
        g.setShader(skia.GradientShader.MakeLinear([skia.Point(x0, y0), skia.Point(x0 + w, y0 + h)],
                    [skia.Color(40, 90, 200), skia.Color(120, 60, 200), skia.Color(240, 120, 80), skia.Color(40, 90, 200)],
                    [0, 0.33 + 0.2 * math.sin(ph * 6.28), 0.7, 1]))
        g.setAlphaf(a)
        m = w * 0.025
        c.drawRect(skia.Rect.MakeXYWH(x0 + m, y0 + m, w - 2 * m, h - 2 * m), g)
        c.drawRect(skia.Rect.MakeXYWH(self.x - w * 0.12, y0 + h, w * 0.24, h * 0.12), paint((40, 44, 56), a))
        c.drawRect(skia.Rect.MakeXYWH(self.x - w * 0.25, y0 + h * 1.12, w * 0.5, h * 0.04), paint((60, 66, 80), a))


class Chart(Item):
    """Price index chart (1997 = 100). series: (name, [(x 0..1, value)], rgb, t_in, dur). Lines draw on with a
    glowing head and a label at the end. The axes are drawn once; the camera does the zoom-out."""
    z = 20

    def __init__(self, x, y, w, h, vmax, series, t_in, note=None):
        super().__init__(t_in, None, None, False)
        self.x, self.y, self.w, self.h, self.vmax, self.series, self.note = x, y, w, h, vmax, series, note

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w, self.y - self.h, self.w * 2, self.h * 2)

    def P(self, fx, v):
        return self.x - self.w / 2 + fx * self.w, self.y + self.h / 2 - v / self.vmax * self.h

    def draw(self, c, res, t):
        a = ease_out_cubic(ramp(t, self.t_in, 0.5))
        if a <= 0:
            return
        x0, y1 = self.x - self.w / 2, self.y + self.h / 2
        c.drawLine(x0, y1, x0 + self.w, y1, paint((150, 170, 210), a, stroke=10))
        for v in range(0, int(self.vmax) + 1, 100):
            _, yy = self.P(0, v)
            c.drawLine(x0, yy, x0 + self.w, yy, paint((150, 170, 210), 0.12 * a, stroke=5))
            draw_text(c, res, str(v), x0 - 60, yy + 40, 120, "cond", (150, 170, 210), a, 0.0, "right")
        draw_text(c, res, "1997", x0, y1 + 190, 130, "cond", (170, 186, 220), a, 0.04, "center")
        draw_text(c, res, "TODAY", x0 + self.w, y1 + 190, 130, "cond", (170, 186, 220), a, 0.04, "center")
        if self.note:
            draw_text(c, res, self.note, x0 + self.w, y1 + 360, 80, "mono", (130, 146, 180), 0.9 * a, 0.04, "right")
        for name, pts, rgb, t0, dur in self.series:
            u = ease_in_out(clamp((t - t0) / dur))
            if u <= 0:
                continue
            n = len(pts) - 1
            f = u * n
            k = int(min(f, n - 1e-6))
            P = [self.P(*p) for p in pts]
            path = skia.Path(); path.moveTo(*P[0])
            for i in range(1, k + 1):
                path.lineTo(*P[i])
            (ax, ay), (bx, by) = P[k], P[k + 1]
            hx, hy = ax + (bx - ax) * (f - k), ay + (by - ay) * (f - k)
            path.lineTo(hx, hy)
            c.drawPath(path, paint(rgb, 0.3, stroke=70, blur=30))
            c.drawPath(path, paint(rgb, 1.0, stroke=30))
            c.drawCircle(hx, hy, 46, paint(rgb, 1.0))
            draw_text(c, res, name, hx + 90, hy + 50, 170, "cond", rgb, clamp((u - 0.5) * 3), 0.04)


class Ledger2(Item):
    """Two columns: CHEAP (machine-made) and EXPENSIVE (needs land / people / permission); rows pop in on times."""
    z = 30

    def __init__(self, x, y, w, rows_l, rows_r, times_l, times_r, t_in):
        super().__init__(t_in, None, None, False)
        self.x, self.y, self.w, self.rl, self.rr, self.tl, self.tr = x, y, w, rows_l, rows_r, times_l, times_r

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w, self.y - self.w, self.w * 2, self.w * 2)

    def draw(self, c, res, t):
        a = ease_out_cubic(ramp(t, self.t_in, 0.4))
        if a <= 0:
            return
        cw = self.w * 0.46
        for side, (rows, times, rgb, title) in enumerate(((self.rl, self.tl, GREEN, "CHEAPER"), (self.rr, self.tr, CRIMSON, "PRICIER"))):
            cx = self.x + (-1 if side == 0 else 1) * self.w * 0.26
            draw_text(c, res, title, cx, self.y - 1500, 520, "cond", rgb, a, 0.06, "center")
            c.drawRect(skia.Rect.MakeXYWH(cx - cw / 2, self.y - 1350, cw, 18), paint(rgb, a))
            for i, (row, ti) in enumerate(zip(rows, times)):
                u = ease_out_back(ramp(t, ti, 0.35), 1.4)
                if u <= 0:
                    continue
                yy = self.y - 900 + i * 700
                c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(cx - cw / 2, yy - 260 + (1 - u) * 120, cw, 520), 40, 40),
                            paint((24, 34, 58), 0.9 * clamp(u * 2)))
                c.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(cx - cw / 2, yy - 260 + (1 - u) * 120, 26, 520), 13, 13),
                            paint(rgb, clamp(u * 2)))
                draw_text(c, res, row, cx, yy + 120 + (1 - u) * 120, 300, "cond", LIGHT, clamp(u * 2), 0.04, "center")


class Bricks(Item):
    """An apartment block rising brick-row by brick-row (robot-built) on a plot of land that glows at t_land."""
    z = 26

    def __init__(self, x, y, w, rows, t0, t1, t_land):
        super().__init__(t0, None, None, False)
        self.x, self.y, self.w, self.rows, self.t1, self.t_land = x, y, w, rows, t1, t_land

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w * 1.5, self.y - self.w * 2, self.w * 3, self.w * 2.6)

    def draw(self, c, res, t):
        if t < self.t_in:
            return
        land = ramp(t, self.t_land, 0.6)
        pw = self.w * 1.7
        plot = skia.Rect.MakeXYWH(self.x - pw / 2, self.y, pw, self.w * 0.22)
        c.drawRect(plot, paint((60, 72, 52), 1.0))
        if land > 0:
            c.drawRect(plot, paint(OCHRE, 0.85 * land))
            c.drawRect(skia.Rect.MakeXYWH(plot.left() - 60, plot.top() - 60, pw + 120, self.w * 0.22 + 120), paint(OCHRE, 0.35 * land, blur=80))
        bh = self.w * 0.09
        n = int(self.rows * clamp((t - self.t_in) / (self.t1 - self.t_in)))
        for r in range(n + 1):
            frac = clamp((t - self.t_in) / (self.t1 - self.t_in) * self.rows - r)
            if frac <= 0:
                break
            yy = self.y - (r + 1) * bh
            per = 8
            for k in range(per):
                if k / per > frac:
                    break
                off = (bh * 0.5 if r % 2 else 0)
                bx = self.x - self.w / 2 + k * self.w / per + off * 0
                c.drawRect(skia.Rect.MakeXYWH(bx + 6, yy + 6, self.w / per - 12, bh - 12), paint((176, 96, 70), 1.0))
            if r % 3 == 2 and frac >= 1:
                for k in range(3):
                    c.drawRect(skia.Rect.MakeXYWH(self.x - self.w * 0.38 + k * self.w * 0.3, yy + bh * 0.2, self.w * 0.16, bh * 1.6),
                               paint((255, 226, 150), 0.9))
        # robot arm placing the next brick
        top = self.y - (n + 1) * bh
        sw = math.sin(t * 5) * self.w * 0.3
        ax, ay = self.x + self.w * 0.9, self.y
        ex, ey = self.x + sw, top - bh
        mx, my = (ax + ex) / 2 + self.w * 0.3, min(ay, ey) - self.w * 0.5
        arm = paint((210, 216, 226), 1.0, stroke=self.w * 0.06)
        c.drawLine(ax, ay, mx, my, arm); c.drawLine(mx, my, ex, ey, arm)
        c.drawCircle(mx, my, self.w * 0.05, paint((90, 100, 120), 1.0))
        c.drawRect(skia.Rect.MakeXYWH(ex - self.w / 16, ey - bh * 0.5, self.w / 8, bh), paint((176, 96, 70), 1.0))


class Bolt(Item):
    """A lightning bolt that pulses (electricity)."""
    z = 32

    def __init__(self, x, y, s, t_in, rgb=OCHRE):
        super().__init__(t_in, None, None, False)
        self.x, self.y, self.s, self.rgb = x, y, s, rgb

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.s, self.y - self.s, self.s * 2, self.s * 2)

    def draw(self, c, res, t):
        u = ease_out_back(ramp(t, self.t_in, 0.4), 1.6)
        if u <= 0:
            return
        s = self.s * u
        p = skia.Path()
        for i, (px, py) in enumerate([(0.1, -1), (-0.45, 0.1), (-0.02, 0.1), (-0.15, 1), (0.45, -0.15), (0.05, -0.15)]):
            (p.moveTo if i == 0 else p.lineTo)(self.x + px * s, self.y + py * s)
        p.close()
        pulse = 0.5 + 0.5 * math.sin(t * 6)
        c.drawPath(p, paint(self.rgb, 0.4 + 0.3 * pulse, blur=s * 0.25))
        c.drawPath(p, paint(self.rgb, 1.0))


def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    from engine import LOOKS
    look = dict(LOOKS["night"], grade=(0.98, 1.0, 1.05), glow=0.03, vignette=0.26, curve=0.16, dim=(3, 5, 12), grain=0.006)
    film = CutFilm(doc.duration, fps=30, look=look)
    film.fade_in = film.fade_out = 0.0
    film.auto_cues = film.auto_whoosh = False
    T = [-1.0,                       # 0  link 2
         W(0, "రోబోట్లు") - 0.1,      # 0b robots do the work (factory + Optimus)
         W(0, "చీప్") - 0.1,          # 0c every good, every service: cheap?
         W(0, "ప్రూఫ్") - 0.2,         # 1  proof: your TV
         L(1) - 0.05,                # 2  chart: TV -98 %
         L(2) - 0.05,                # 3  page: Khosla, deflationary decade
         L(3) - 0.05,                # 4  chart zoomed out: college, childcare, medical
         L(5) - 0.05,                # 5  the rule: ledger
         L(6) - 0.05,                # 6  Hyderabad flat
         L(7) - 0.05,                # 7  the catch: power, 415 TWh
         W(8, "జపాన్") - 0.15,        # 8  945 TWh > Japan
         L(9) - 0.05,                # 9  AI vs you for power
         L(10) - 0.05,               # 10 remember? energy + mass
         L(11) - 0.05,               # 11 energy = power, mass = land
         L(12) - 0.05,               # 12 verdict
         L(13) - 0.05,               # 13 cheap TV, rent eats it
         L(14) - 0.05,               # 14 link 3 teaser
         doc.duration + 1]
    X = [i * 16000 for i in range(len(T))]
    for i in range(len(T) - 1):
        film.cut(T[i], X[i], 0, FW)
    A = lambda i, it: film.add(living(it, T[i], T[i + 1], pre=0.3))
    film.add(Grid(X[-1] / 2, 0, X[-1] + 20000, 9000, 520, a=0.035))

    def dark(i, rgb=(90, 150, 255), a=0.30):
        A(i, Glow(X[i], 0, 7600, rgb, a))

    # 0: link 2 (bright first frame), held only until "robots"
    dark(0, (80, 140, 255), 0.36)
    A(0, Glow(X[0], 150, 9000, (110, 165, 255), 0.55))   # gate: first frame luma >= 70
    A(0, LinkHero(X[0], 150, 5000, -1.0))
    A(0, Slam("LINK 2", X[0], -1750, 800, -0.2, rgb=OCHRE, z=60, punch=0.0))
    A(0, Slam("EVERYTHING GETS CHEAP?", X[0], 2350, 560, -0.2, rgb=LIGHT, z=60, punch=0.0))
    # 1: robots do the work: Gigafactory photo, Optimus cut-out in front
    dark(1)
    A(1, PrintX("GF1", X[1] - 1300, -350, 5600, rot=-1.5, t_in=T[1], pin=False, label=None, sfx=False))
    A(1, Cutout(film, "OB", X[1] + 3100, 500, 1500, t_in=T[1] + 0.05, par=0.0, rise=300))
    A(1, Slam("IF ROBOTS DO ALL THE WORK", X[1] - 1300, 2300, 480, T[1] + 0.1, rgb=LIGHT, z=60))
    # 2: every good, every service: cheap? (the tag from the end of chapter 2)
    dark(2)
    A(2, Slam("EVERY GOOD · EVERY SERVICE", X[2], -1950, 480, T[2] + 0.05, rgb=COOL, z=60))
    A(2, C2.Tag(X[2] - 1900, -900, 3000, -4, "$$$", "CHEAP", T[2] + 0.05, W(0, "చీప్") + 0.35, "EVERYTHING"))
    A(2, Cutout(film, "OB", X[2] + 2700, 450, 1500, t_in=T[2] + 0.05, par=0.0, rise=300))
    # 3: proof: your TV
    dark(3)
    A(3, TV(X[3] + 1500, 200, 4600, T[3]))
    A(3, Slam("PROOF:", X[3] - 3000, -300, 700, T[3] + 0.05, rgb=COOL, z=60))
    A(3, Slam("YOUR TV", X[3] - 3000, 700, 900, W(0, "టీవీ") - 0.05, rgb=LIGHT, z=60))
    # 4: chart, TV only
    dark(4)
    tv = ("TV  -98%", [(0, 100), (0.2, 60), (0.4, 28), (0.6, 12), (0.8, 5), (1, 2)], COOL, T[4] + 0.02, 2.2)
    A(4, Chart(X[4] - 300, 300, 7600, 3600, 120, [tv], T[4], note="US TV PRICES, 1997 = 100 · SOURCE: OUR WORLD IN DATA"))
    A(4, TV(X[4] + 2900, -700, 2000, T[4]))
    A(4, Slam("TV PRICES -98%", X[4], -2000, 560, W(1, "తొంభై") - 0.1, rgb=LIGHT, z=60))
    A(4, Slam("100 RUPEES NOW 2", X[4] + 1800, -800, 520, W(1, "రెండు") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    film.cue("impact", W(1, "తొంభై") - 0.05, 0.45)
    # 5: Khosla page (his real photo, real article text)
    x = X[5]
    A(5, PaperBG(x, 0, T[5], T[6]))
    A(5, Strip("EVEN MUSK'S CRITICS AGREE", x - 4250, -2050, 250, T[5], T[6]))
    A(5, RedCircle(x - 2350, 100, 1750, T[5], T[6]))
    A(5, Cutout(film, "KH", x - 2350, 350, 2700, t_in=T[5] + 0.1, par=0.0, rise=300))
    A(5, NewsPage(x + 2150, 150, 4500, 4700, T[5], T[6], "FORTUNE", "JULY 2026", "Vinod Khosla: a deflationary decade is coming",
                  "deflationary decade", W(2, "డిఫ్లేషనరీ") - 0.1, source="FORTUNE",
                  body="Billionaire investor Vinod Khosla says AI will drive down the cost of most goods and services, "
                       "bringing a deflationary decade. But he warns the gains will reach everyone only if the politics "
                       "permits; otherwise a small elite could capture most of the new wealth while prices fall."))
    # 6: zoom out: college x3, childcare, medical up; one simple rule
    dark(6)
    tv2 = ("TV  -98%", tv[1], COOL, T[6] - 5, 0.1)
    col = ("COLLEGE FEES  x3+", [(0, 100), (0.25, 150), (0.5, 210), (0.75, 270), (1, 320)], CRIMSON, W(3, "కాలేజీ") - 0.1, 1.6)
    day = ("CHILDCARE", [(0, 100), (0.3, 140), (0.6, 190), (1, 250)], OCHRE, W(4, "డేకేర్") - 0.1, 1.2)
    med = ("MEDICAL CARE", [(0, 100), (0.3, 135), (0.6, 175), (1, 230)], (255, 140, 170), W(4, "హాస్పిటల్") - 0.1, 1.2)
    A(6, Chart(X[6] - 500, 450, 7000, 3600, 350, [tv2, col, day, med], T[6] - 5,
               note="US PRICE INDEX, 1997 = 100 · SHAPES SIMPLIFIED · SOURCE: OUR WORLD IN DATA"))
    A(6, Slam("ZOOM OUT", X[6], -2000, 520, T[6] + 0.05, rgb=OCHRE, z=60, t_out=W(4, "సింపుల్") - 0.1))
    A(6, Slam("ONE SIMPLE RULE", X[6], -2000, 520, W(4, "సింపుల్") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    # 7: the rule
    dark(7)
    A(7, Cutout(film, "OB", X[7] - 3700, 600, 1300, t_in=T[7] + 0.05, par=0.0, rise=300))
    A(7, Ledger2(X[7] + 1000, 0, 6800, ["MACHINE-MADE", "TVs · PHONES"], ["LAND", "PEOPLE", "PERMISSION"],
                 [W(5, "మెషీన్") - 0.05, W(5, "చీప్") - 0.05],
                 [W(5, "భూమి") - 0.05, W(5, "మనిషి") - 0.05, W(5, "పర్మిషన్") - 0.05], T[7]))
    # 8: Hyderabad flat
    dark(8)
    A(8, Bricks(X[8] - 2200, 2100, 2600, 15, T[8] + 0.1, W(6, "పేర్చగలవు") + 0.6, W(6, "భూమిని") - 0.05))
    A(8, Slam("HYDERABAD FLAT", X[8] + 2400, -1900, 480, T[8] + 0.1, rgb=COOL, z=60))
    A(8, Slam("ROBOTS CAN BUILD IT", X[8] + 2400, -700, 420, W(6, "రోబోట్లు") - 0.05, rgb=LIGHT, z=60))
    A(8, Slam("LAND CAN'T BE MADE", X[8] + 2400, 500, 560, W(6, "ఫ్యాక్టరీ") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    # 9: the catch: power
    dark(9, (255, 190, 90), 0.18)
    A(9, PrintX("PY", X[9] - 2300, 100, 4000, rot=-2, t_in=T[9] + 0.05, pin=False, label="POWER", sfx=False))
    A(9, Slam("THE CATCH: POWER", X[9], -2050, 520, T[9] + 0.05, rgb=OCHRE, z=60))
    A(9, Bar(X[9] + 2600, 1700, 1500, 1500, W(7, "నాలుగు") - 0.1, COOL, "2024"))
    A(9, Slam("415 TWh", X[9] + 2600, 0, 520, W(7, "నాలుగు"), rgb=LIGHT, z=60, punch=0.1))
    A(9, Slam("WORLD DATA CENTRES", X[9] + 2600, -1100, 340, W(7, "డేటా") - 0.05, rgb=COOL, z=60))
    # 10: 945 TWh > Japan
    dark(10, (255, 120, 90), 0.20)
    A(10, PrintX("PY", X[10] - 2600, 0, 3600, rot=2, t_in=T[10] - 0.01, pin=False, label="DATA CENTRES NEED POWER", sfx=False))
    A(10, Slam("BY 2030 (IEA)", X[10] + 1900, -1500, 380, T[10] + 0.05, rgb=COOL, z=60))
    A(10, Slam("945 TWh", X[10] + 1900, 0, 1100, T[10] + 0.05, rgb=OCHRE, z=60))
    A(10, Slam("MORE THAN ALL OF JAPAN", X[10] + 1900, 1100, 400, T[10] + 0.35, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    # 11: AI vs you
    dark(11)
    A(11, Cutout(film, "OB", X[11] + 2700, 450, 1700, t_in=T[11] + 0.05, par=0.0, rise=300))
    A(11, Slam("AI vs YOU", X[11] - 1600, -200, 1050, T[11] + 0.1, rgb=CRIMSON, z=20))
    A(11, Slam("FIGHTING FOR POWER", X[11] - 1600, 800, 480, W(9, "పోటీ") - 0.1, rgb=LIGHT, z=60))
    # 12: remember? energy + mass (Musk said it: his cut-out, words beside him)
    dark(12, OCHRE, 0.16)
    A(12, RedCircle(X[12] + 2500, 300, 2200, T[12], T[13]))
    A(12, Cutout(film, "MS", X[12] + 2500, 500, 3500, t_in=T[12] + 0.05, par=0.0, rise=300))
    A(12, Slam("REMEMBER?", X[12] - 1500, -900, 560, T[12] + 0.05, rgb=COOL, z=60))
    A(12, Slam("ENERGY + MASS", X[12] - 1500, 450, 880, W(10, "ఎనర్జీ") - 0.1, rgb=OCHRE, z=60, punch=0.4))
    # 13: energy = power, mass = land (real photos)
    dark(13, OCHRE, 0.14)
    A(13, PrintX("PY", X[13] - 2350, -350, 3700, rot=-2, t_in=T[13] + 0.05, pin=False, label="ENERGY = POWER", sfx=False))
    A(13, PrintX("PK", X[13] + 2350, -350, 3700, rot=1.5, t_in=W(11, "భూమి") - 0.15, pin=False, label="MASS = LAND", sfx=False))
    A(13, Slam("BOTH STAY SCARCE", X[13], 2250, 560, W(11, "కొరతగానే") - 0.1, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    # 14: verdict
    A(14, Glow(X[14], 0, 7600, AMBER, 0.18))
    A(14, LinkHero(X[14], 200, 4200, T[14]))
    A(14, Slam("LINK 2 VERDICT", X[14], -1850, 620, T[14] + 0.1, rgb=LIGHT, z=60))
    A(14, StampX("GOODS: GREEN", X[14] - 2000, 2050, 360, rot=-4, t_in=W(12, "గ్రీన్") - 0.1, sfx=False, rgb=GREEN))
    A(14, StampX("LAND · HOME · POWER: RED", X[14] + 1700, 2050, 330, rot=3, t_in=W(12, "రెడ్") - 0.1, sfx=False, rgb=CRIMSON))
    film.cue("stamp", W(12, "రెడ్") - 0.1, 0.6)
    # 15: cheap TV, rent eats it all
    dark(15)
    A(15, TV(X[15] - 2400, 300, 3400, T[15]))
    A(15, Slam("CHEAP TV", X[15] - 2400, -1800, 480, T[15] + 0.1, rgb=COOL, z=60))
    A(15, Slam("RENT", X[15] + 2300, -200, 1100, W(13, "రెంట్‌కే") - 0.1, rgb=CRIMSON, z=60))
    A(15, Slam("EATS IT ALL", X[15] + 2300, 800, 560, W(13, "రెంట్‌కే") + 0.15, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    # 16: link 3 teaser
    dark(16)
    A(16, Slam("LINK 3", X[16], -1900, 560, T[16] + 0.05, rgb=OCHRE, z=60))
    A(16, Check(X[16], 0, 4200, -3, T[16] + 0.1))
    A(16, Slam("WHERE DOES THE MONEY COME FROM?", X[16], 2250, 430, W(14, "ఎక్కడి") - 0.1, rgb=LIGHT, z=60))
    return film
