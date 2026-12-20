"""Musk's Free Money, chapter 3: Link 2, everything gets cheap (16:9). Blue grade, same board as chapter 2.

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
    look = dict(LOOKS["night"], grade=(0.98, 1.0, 1.05), glow=0.04, vignette=0.32, curve=0.18, dim=(3, 5, 12), grain=0.008)
    film = Film(doc.duration, fps=30, look=look)
    film.fade_in = film.fade_out = 0.0
    film.auto_cues = film.auto_whoosh = False
    S = lambda t, k, rot=0.0, st=0.22: film.shot(t, k[0], k[1], k[2], rot=rot, strength=st)
    film.add(Grid(45000, 0, 110000, 16000, 520, a=0.04))

    # ---- C0 (line 0): link 2, then the TV
    X0 = 0
    film.add(Glow(X0, 0, 7000, (80, 140, 255), 0.35))
    film.add(LinkHero(X0 - 2600, 200, 3800, -1.0))
    film.add(Slam("LINK 2", X0 - 2600, -1700, 800, -0.2, rgb=OCHRE, z=60, punch=0.0))
    film.add(Slam("EVERYTHING GETS CHEAP?", X0 - 2600, 2200, 440, W(0, "చీప్") - 0.05, rgb=LIGHT, z=60))
    film.add(TV(X0 + 2800, 0, 3600, W(0, "టీవీ") - 0.3))
    film.add(Slam("PROOF: YOUR TV", X0 + 2800, -1700, 520, W(0, "టీవీ") - 0.05, rgb=COOL, z=60))
    S(-0.5, fit(X0 - 1200, 100, 7600, 4600))
    S(W(0, "ప్రూఫ్") - 0.3, fit(X0, 100, 10600, 6000), rot=0.2)
    S(E(0), fit(X0 + 1200, 100, 9600, 5600), rot=0.0)

    # ---- C1 (lines 1-4): the chart; tight on TV first, then pull out to show the rising lines
    X1 = 13000
    CW, CH, VM = 9000, 5400, 350
    tv = ("TV  -98%", [(0, 100), (0.2, 60), (0.4, 28), (0.6, 12), (0.8, 5), (1, 2)], COOL, L(1) + 0.2, 2.2)
    col = ("COLLEGE FEES  x3+", [(0, 100), (0.25, 150), (0.5, 210), (0.75, 270), (1, 320)], CRIMSON, W(3, "కాలేజీ") - 0.1, 1.6)
    day = ("CHILDCARE", [(0, 100), (0.3, 140), (0.6, 190), (1, 250)], OCHRE, W(4, "డేకేర్") - 0.1, 1.2)
    med = ("MEDICAL CARE", [(0, 100), (0.3, 135), (0.6, 175), (1, 230)], (255, 140, 170), W(4, "హాస్పిటల్") - 0.1, 1.2)
    film.add(Chart(X1, 0, CW, CH, VM, [tv, col, day, med], L(1) - 0.2, note="US PRICE INDEX, 1997 = 100 · SHAPES SIMPLIFIED · SOURCE: OUR WORLD IN DATA"))
    film.add(Slam("₹100 → ₹2", X1 + 1500, 1300, 700, W(1, "రెండు") - 0.1, rgb=LIGHT, z=60, t_out=E(1) + 0.1))
    film.cue("impact", W(1, "తొంభై") - 0.05, 0.45)
    film.add(TypedCard(X1 + 2200, -1300, 3800, "VINOD KHOSLA, INVESTOR · 2026 (PARAPHRASE)", ["A deflationary decade", "is coming"],
                       W(2, "ఖోస్లా") - 0.2, W(2, "ఖోస్లా") + 0.1, hl=("deflationary",), t_hl=W(2, "డిఫ్లేషనరీ") - 0.05, t_out=E(2) + 0.1))
    film.add(Slam("ZOOM OUT", X1, -3500, 600, L(3) + 0.05, rgb=OCHRE, z=60, t_out=E(3)))
    film.add(Slam("ONE SIMPLE RULE", X1, -3500, 600, W(4, "సింపుల్") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    S(L(1) + 0.1, fit(X1 - 2400, 1400, 5600, 3400), rot=-0.2)
    S(E(1) - 0.2, fit(X1, 1300, 7200, 4200), rot=0.0)
    S(L(2) + 0.2, fit(X1 + 1200, -200, 8400, 5000), rot=0.2)
    S(L(3) + 0.3, fit(X1 + 300, -200, 12000, 8200), rot=0.0)
    S(E(4), fit(X1 + 300, -400, 12400, 8600), rot=-0.2)

    # ---- C2 (line 5): the rule
    X2 = 27000
    film.add(Glow(X2, 0, 7000, (90, 150, 255), 0.28))
    film.add(Ledger2(X2, 0, 9000, ["MACHINE-MADE", "TVs · PHONES"], ["LAND", "PEOPLE", "PERMISSION"],
                     [W(5, "మెషీన్") - 0.05, W(5, "చీప్") - 0.05],
                     [W(5, "భూమి") - 0.05, W(5, "మనిషి") - 0.05, W(5, "పర్మిషన్") - 0.05], L(5) - 0.1))
    S(L(5) + 0.15, fit(X2, 0, 10400, 6400), rot=-0.2)
    S(E(5), fit(X2, 200, 10000, 6200), rot=0.2)

    # ---- C3 (line 6): Hyderabad flat: robots stack bricks, the land cannot be made
    X3 = 39000
    film.add(Glow(X3, -400, 7000, (90, 150, 255), 0.30))
    film.add(Bricks(X3 - 1000, 2200, 2600, 22, L(6) + 0.1, W(6, "పేర్చగలవు") + 0.6, W(6, "భూమిని") - 0.05))
    film.add(Slam("HYDERABAD FLAT", X3 - 1000, -2900, 560, L(6) + 0.1, rgb=COOL, z=60))
    film.add(Slam("ROBOTS CAN BUILD IT", X3 + 3300, -1200, 440, W(6, "రోబోట్లు") - 0.05, rgb=LIGHT, z=60))
    film.add(Slam("LAND CAN'T BE MADE", X3 + 3300, 300, 640, W(6, "ఫ్యాక్టరీ") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    S(L(6) + 0.15, fit(X3, -200, 10400, 6400), rot=-0.2)
    S(E(6), fit(X3 + 600, 0, 10200, 6300), rot=0.2)

    # ---- C4 (lines 7-9): data centres eat power
    X4 = 51000
    film.add(Glow(X4, 0, 7500, (255, 190, 90), 0.20))
    film.add(Bolt(X4 - 3800, -800, 1300, L(7) + 0.1))
    film.add(Slam("THE CATCH: POWER", X4 - 3000, -3000, 600, L(7) + 0.05, rgb=OCHRE, z=60))
    base = 2600
    film.add(Bar(X4 - 300, base, 1300, 1700, W(7, "నాలుగు") - 0.1, COOL, "2024"))
    film.add(Bar(X4 + 1500, base, 1300, 3870, W(8, "తొమ్మిది") - 0.1, CRIMSON, "2030"))
    film.add(Slam("415 TWh", X4 - 300, base - 1900, 380, W(7, "నాలుగు"), rgb=LIGHT, z=60, punch=0.1))
    film.add(Slam("945 TWh", X4 + 1500, base - 4070, 380, W(8, "తొమ్మిది") + 0.3, rgb=LIGHT, z=60, punch=0.1))
    film.add(Slam("DATA CENTRES, WORLD", X4 + 600, base + 900, 300, W(7, "డేటా") - 0.05, rgb=COOL, z=60))
    film.add(Slam("> ALL OF JAPAN TODAY", X4 + 4400, -600, 440, W(8, "జపాన్") - 0.1, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    film.add(Cutout(film, "OB", X4 + 4400, 1500, 1300, t_in=L(9) - 0.1, par=0.03))
    film.add(Slam("AI vs YOU: FOR POWER", X4 + 1500, -3200, 560, W(9, "పోటీ") - 0.1, rgb=CRIMSON, z=60))
    S(L(7) + 0.15, fit(X4 - 600, 0, 10200, 6600), rot=-0.2)
    S(W(8, "తొమ్మిది"), fit(X4 + 1200, -300, 10400, 7000), rot=0.0)
    S(L(9) + 0.1, fit(X4 + 1600, -300, 10600, 7000), rot=0.2)
    S(E(9), fit(X4 + 1400, -300, 11000, 7200), rot=0.0)

    # ---- C5 (lines 10-11): ENERGY + MASS comes back
    X5 = 64000
    film.add(Glow(X5, 0, 7500, OCHRE, 0.16))
    film.add(Slam("REMEMBER?", X5, -2700, 600, L(10) + 0.05, rgb=COOL, z=60))
    film.add(Slam("ENERGY + MASS", X5, -400, 1200, W(10, "ఎనర్జీ") - 0.1, rgb=OCHRE, z=60, punch=0.4))
    film.add(Slam("= POWER", X5 - 2300, 1300, 620, W(11, "కరెంట్") - 0.05, rgb=LIGHT, z=60))
    film.add(Slam("= LAND", X5 + 2300, 1300, 620, W(11, "భూమి") - 0.05, rgb=LIGHT, z=60))
    film.add(Slam("STILL SCARCE", X5, 2700, 640, W(11, "కొరతగానే") - 0.1, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    film.add(Slam("MUSK HIMSELF", X5, 3600, 320, W(11, "స్వయంగా") - 0.05, rgb=COOL, z=60))
    S(L(10) + 0.15, fit(X5, -800, 9600, 5600), rot=-0.2)
    S(L(11) + 0.1, fit(X5, 700, 10000, 6600), rot=0.0)
    S(E(11), fit(X5, 600, 10400, 7000), rot=0.2)

    # ---- C6 (lines 12-14): verdict; cheap TV vs rent; link 3 teaser
    X6 = 77000
    film.add(LinkHero(X6, -200, 4200, L(12) - 0.2))
    film.add(Slam("LINK 2 VERDICT", X6, -2300, 640, L(12) + 0.05, rgb=LIGHT, z=60))
    film.add(StampX("GOODS: GREEN", X6 - 1300, 1700, 420, rot=-5, t_in=W(12, "గ్రీన్") - 0.1, sfx=False, rgb=GREEN))
    film.add(StampX("LAND · HOME · POWER: RED", X6 + 900, 2600, 420, rot=4, t_in=W(12, "రెడ్") - 0.1, sfx=False, rgb=CRIMSON))
    film.cue("stamp", W(12, "రెడ్") - 0.1, 0.6)
    X7 = X6 + 11000
    film.add(TV(X7 - 2600, -300, 2400, L(13) - 0.1))
    film.add(Slam("CHEAP TV", X7 - 2600, -1700, 460, L(13) + 0.1, rgb=COOL, z=60))
    film.add(Slam("RENT EATS IT ALL", X7 + 2400, -300, 600, W(13, "రెంట్‌కే") - 0.1, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    film.add(Check(X7, 2400, 3600, -3, L(14) - 0.1))
    film.add(Slam("LINK 3: WHERE DOES THE MONEY COME FROM?", X7, 4200, 380, W(14, "ఎక్కడి") - 0.1, rgb=OCHRE, z=60))
    S(L(12) + 0.15, fit(X6, 300, 9800, 7000), rot=0.2)
    S(E(12), fit(X6, 400, 10000, 7200), rot=0.0)
    S(L(13) + 0.2, fit(X7, -400, 10400, 5800), rot=-0.2)
    S(L(14) + 0.2, fit(X7, 1600, 10400, 7000), rot=0.0)
    S(film.duration, fit(X7, 2000, 9800, 6600), rot=0.1)
    return film
