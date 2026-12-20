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

import numpy as np
import skia

from engine import (HILITE, RED, BigText, Counter, Film, Item, PaperDoc, PenMark, Print, Stamp, StringLine,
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
            draw_text(c, res, self.labels[i], 0, -h / 2 - lh * 0.55, lh * 0.62, "cond", INK, u, 0.02, "center")
            c.restore()


# --------------------------------------------------------------------------- the film
def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    film = Film(doc.duration, fps=30, look="paper")
    film.fade_in = 0.0          # channel rule: frame 1 is complete and bright, no fade from black
    film.fade_out = 0.0         # the film continues into chapter 1
    film.auto_cues = False      # sound only on key beats (placed below)
    film.auto_whoosh = False

    # ---------------- C0: 2036 behind Musk, money blowing off the desk (line 0)
    film.add(BigText("2036", 0, 1150, 3300, -1.0, rgb=ORANGE, z=5, shadow=False, grunge=False, track=0.02))
    for i, (bx, by, br, vec, spin) in enumerate([(-3900, -1500, -14, (-5200, -2600), -60), (3900, -1450, 11, (5600, -2200), 70),
                                                (-4100, 1750, 8, (-6000, 1600), -40), (4000, 1800, -9, (5800, 2400), 55)]):
        film.add(Bill(bx, by, 1700, br, W(0, "డబ్బుకు") - 0.15 + i * 0.07, vec, spin))
    film.add(Cutout(film, "MB", 0, 420, 2450, t_in=-1.0, par=0.09))
    film.add(BigText("MONEY WON'T MATTER", 0, 1900, 430, W(0, "విలువే") - 0.1, rgb=INK, bar=HILITE, bar_h=0.92,
                     shadow=False, grunge=False, z=60))
    film.cue("impact", W(0, "విలువే") - 0.05, 0.55)

    # ---------------- C1: work optional, UNIVERSAL EPIC INCOME, 5-10 years (line 1)
    X1 = 8200
    film.add(Print("DB1", X1 - 2000, -400, 3000, rot=-4, t_in=L(1) - 0.3, pin=False))
    film.add(BigText("WORK?", X1 + 1900, -500, 900, L(1) + 0.15, rgb=INK, shadow=False, grunge=False))
    film.add(Stamp("OPTIONAL", X1 + 1900, 100, 330, rot=-7, t_in=W(1, "ఇష్టం"), sfx=False))
    film.add(BigText("UNIVERSAL EPIC INCOME", X1, 1150, 560, W(1, "యూనివర్సల్") - 0.1, rgb=INK, bar=HILITE, bar_h=0.92,
                     shadow=False, grunge=False, type_on=0.5))
    # the 5-10 year ruler
    film.add(PenMark("arrow", X1, 1750, 5200, 0, t_in=W(1, "వస్తుంది"), dur=0.7, width=30, rgb=INK))
    film.add(BigText("2026", X1 - 2400, 2200, 300, W(1, "వస్తుంది") + 0.2, rgb=INK, shadow=False, grunge=False))
    film.add(BigText("2031", X1, 2200, 300, W(1, "ఐదు"), rgb=ORANGE, shadow=False, grunge=False))
    film.add(BigText("2036", X1 + 2400, 2200, 300, W(1, "పదేళ్లలోనే"), rgb=ORANGE, shadow=False, grunge=False))
    film.add(BigText("5-10 YEARS", X1, 2850, 460, W(1, "ఐదు") + 0.1, rgb=RED, shadow=False, grunge=False))

    # ---------------- C2: the interview (recreation) + Musk (line 2)
    X2 = 17000
    film.add(PaperDoc(X2 - 1500, 0, 3400, 4300, rot=-2.5, t_in=L(2) - 0.2, rows=14,
                      header=(("INTERVIEW  ·  DECEMBER 2026", 150, "cond"), ("ELON MUSK ON AI AND MONEY", 230, "cond"),
                              ("RECREATION", 90, "cond")),
                      sentence="\u201cuniversal epic income\u201d \u2026 \u201csomewhere between five or at most 10 years\u201d",
                      sentence_row=5, sentence_size=150, pin=True, z=12))
    pd = film.items[-1]
    for (cxy, wd) in pd.phrase_spans(doc.res(), "universal epic income"):
        film.add(PenMark("highlight", cxy[0], cxy[1], wd + 60, 150, t_in=W(2, "నెలలోనే"), dur=0.5, rot=-2.5, rgb=HILITE))
    for (cxy, wd) in pd.phrase_spans(doc.res(), "at most 10 years"):
        film.add(PenMark("underline", cxy[0], cxy[1] + 70, wd + 40, 0, t_in=W(2, "ఇంటర్వ్యూలో"), dur=0.5, rot=-2.5, width=20, rgb=RED))
    film.add(BigText("RICHEST", X2 + 2300, -150, 1100, W(2, "ప్రపంచంలోనే") - 0.1, rgb=ORANGE, z=5, shadow=False, grunge=False))
    film.add(BigText("ON EARTH", X2 + 2300, 820, 900, W(2, "అత్యంత") - 0.1, rgb=ORANGE, z=5, shadow=False, grunge=False))
    film.add(Cutout(film, "MA", X2 + 2300, 900, 2300, t_in=W(2, "ప్రపంచంలోనే") - 0.25, par=0.08))
    film.add(BigText("ELON MUSK  ·  DEC 2026", X2 + 2300, 2300, 260, W(2, "ఎలాన్"), rgb=(250, 246, 238), bar=INK, bar_h=0.92,
                     shadow=False, grunge=False, z=60))

    # ---------------- C3: rockets that land, EVs for everyone, CRAZY, proved them wrong (line 3)
    X3 = 26500
    fc = film.add(Print("FC", X3 - 1900, -300, 3300, rot=-3, t_in=L(3) - 0.15, pin=False, label="FALCON HEAVY BOOSTERS LANDING · 2018",
                        label_t=W(3, "ల్యాండ్")))
    tm = film.add(Print("TM2", X3 + 2000, 600, 3100, rot=2.5, t_in=W(3, "ఎలక్ట్రిక్") - 0.2, pin=False, label="TESLA MODEL 3"))
    film.add(Stamp("CRAZY", X3 - 1900, -300, 520, rot=-12, t_in=W(3, "పిచ్చోడు"), sfx=False))
    film.add(Stamp("CRAZY", X3 + 2000, 600, 520, rot=9, t_in=W(3, "పిచ్చోడు") + 0.18, sfx=False))
    film.cue("stamp", W(3, "పిచ్చోడు"), 0.7)
    film.add(BigText("PROVED THEM WRONG", X3, 2700, 520, W(3, "నిరూపించాడు") - 0.15, rgb=INK, bar=HILITE, bar_h=0.92,
                     shadow=False, grunge=False))

    # ---------------- C4: $1 trillion, the robot factory, the army (line 4)
    X4 = 36500
    film.add(Print("GF1", X4 - 2200, -1100, 3600, rot=-2, t_in=L(4) - 0.2, pin=False, label="GIGAFACTORY TEXAS",
                   label_t=W(4, "టెస్లా")))
    film.add(Counter(X4 - 2200, 1500, 560, 1_000_000_000_000, W(4, "ట్రిలియన్") - 0.2, dur=1.4, prefix="$", rgb=INK,
                     caption="TESLA PAY PACKAGE  ·  NOV 2025"))
    film.cue("ticks", W(4, "ట్రిలియన్") - 0.2, 0.45)
    film.add(BigText("1,000,000", X4 + 4300, -350, 1050, W(4, "లక్షల") - 0.1, rgb=ORANGE, z=5, shadow=False, grunge=False))
    film.add(BigText("ROBOTS", X4 + 4300, 650, 900, W(4, "ఆప్టిమస్"), rgb=ORANGE, z=5, shadow=False, grunge=False))
    film.add(Army(X4 + 4300, 1550, 9, 3, 700, 340, W(4, "ఆప్టిమస్") + 0.3, W(4, "అనౌన్స్")))
    film.add(Cutout(film, "OP4", X4 + 4300, 700, 1250, t_in=W(4, "లక్షల") - 0.2, par=0.11, z=32))

    # ---------------- C5: the same man (line 5)
    X5 = 48500
    mc = film.add(Cutout(film, "MC", X5 - 2600, 200, 2000, t_in=L(5) - 0.3, par=0.07))
    film.add(Cutout(film, "OP4", X5 + 200, 300, 1050, t_in=W(5, "రోబోట్లను") - 0.2, par=0.09))
    film.add(Print("DA", X5 + 2900, 200, 2400, rot=-5, t_in=W(5, "ఫ్రీగా") - 0.2, pin=False))
    film.add(StringLine((X5 - 1700, -300), (X5 - 300, -300), W(5, "రోబోట్లను"), dur=0.5, persist=True, sfx=False))
    film.add(StringLine((X5 + 700, -300), (X5 + 1800, -300), W(5, "ఫ్రీగా"), dur=0.5, persist=True, sfx=False))
    film.add(BigText("SAME MAN", X5 + 200, 2300, 640, W(5, "మనిషే") - 0.1, rgb=(250, 246, 238), bar=RED, bar_h=0.92,
                     shadow=False, grunge=False, z=60))
    film.cue("impact", W(5, "మనిషే") - 0.05, 0.5)

    # ---------------- C6: biggest change OR biggest sales pitch (line 6)
    X6 = 58000
    film.add(BigText("BIGGEST CHANGE", X6, -900, 900, L(6) + 0.15, rgb=INK, bar=HILITE, bar_h=0.92, z=5, shadow=False, grunge=False))
    film.add(BigText("IN HISTORY", X6, 0, 560, min(W(6, "చరిత్రలోనే") - 0.05, L(6) + 0.6), rgb=INK, z=5, shadow=False, grunge=False))
    film.add(BigText("OR", X6, 800, 380, W(6, "కాకపోతే") - 0.05, rgb=RED, z=5, shadow=False, grunge=False))
    film.add(BigText("BIGGEST SALES PITCH", X6, 1850, 640, W(6, "సేల్స్") - 0.15, rgb=(250, 246, 238), bar=RED, bar_h=0.92, z=5,
                     shadow=False, grunge=False))
    film.add(Cutout(film, "MB", X6 - 3400, 900, 1500, t_in=L(6) - 0.3, par=0.1))
    film.add(Cutout(film, "OP4", X6 + 3400, 800, 850, t_in=L(6) - 0.1, par=0.1, flip=True))

    # ---------------- C7: the chain (lines 7-8) and the title
    X7 = 74000
    film.add(BigText("NOT ONE IDEA", X7 - 6600, -300, 820, W(7, "ఐడియాని") - 0.1, rgb=ORANGE, z=5, shadow=False, grunge=False, t_out=L(8)))
    film.add(Cutout(film, "MA", X7 - 6600, 700, 2000, t_in=L(7) - 0.3, t_out=L(8), par=0.08))
    lt = W(7, "లింకులున్న")
    chain = film.add(Chain(film, X7, 200, 1400, [lt - 0.25 + 0.16 * i for i in range(5)], W(7, "తెగినా") - 0.1, bad=3,
                           t_ok=L(8) + 0.4))
    film.add(BigText("5 LINKS  ·  1 CHAIN", X7, -1300, 520, W(7, "గొలుసు") - 0.1, rgb=INK, shadow=False, grunge=False))
    film.add(BigText("ONE BREAKS = IT ALL FALLS", X7, 1700, 380, W(7, "కూలిపోతుంది") - 0.2, rgb=RED, shadow=False, grunge=False,
                     t_out=L(8) + 0.2))
    film.cue("impact", W(7, "తెగినా") - 0.05, 0.85)
    film.shake(W(7, "తెగినా"), 26, 0.45)
    film.add(BigText("TESTED WITH REAL DATA", X7, 1700, 380, W(8, "రియల్") - 0.1, rgb=INK, shadow=False, grunge=False, t_out=W(8, "చివర్లో")))
    film.add(BigText("WHICH LINK BREAKS?", X7, 1750, 560, W(8, "తెగుతుందో") - 0.2, rgb=(250, 246, 238), bar=RED, bar_h=0.92,
                     shadow=False, grunge=False))
    film.add(BigText("MUSK'S FREE MONEY", X7, -2350, 1000, E(8) + 0.15, rgb=INK, bar=HILITE, bar_h=0.92, shadow=False, grunge=False,
                     type_on=0.35))
    film.cue("boom", E(8) + 0.15, 0.8)
    # real people in the closing frame: Musk on the right, his robot on the left
    film.add(Cutout(film, "MC", X7 + 3900, 700, 1500, t_in=W(8, "చివర్లో") - 0.1, par=0.08))
    film.add(Cutout(film, "OP4", X7 - 3900, 700, 900, t_in=W(8, "చివర్లో") + 0.1, par=0.08, flip=True))

    # ---------------- camera: always moving; whips on the line changes
    S = film.shot
    S(0.0, 0, 350, 0.58, rot=-0.6, strength=0.0)
    S(W(0, "డబ్బుకు"), 0, 450, 0.63, rot=0.2, strength=0.0)
    S(E(0) + 0.05, 0, 650, 0.70, rot=0.6, strength=0.0)
    # whip to C1
    S(L(1) + 0.45, X1 - 300, -300, 0.62, rot=-0.8, strength=0.2)
    S(W(1, "ఎందుకంటే"), X1 + 200, -200, 0.66, rot=-0.2, strength=0.2)
    S(W(1, "యూనివర్సల్") + 0.3, X1, 1000, 0.60, rot=0.3, strength=0.2)
    S(W(1, "ఐదు"), X1, 1700, 0.62, rot=0.5, strength=0.2)
    S(E(1), X1 + 400, 1900, 0.68, rot=0.2, strength=0.2)
    # whip to C2
    S(L(2) + 0.5, X2 - 1500, -300, 0.58, rot=-1.0, strength=0.25)
    S(W(2, "నెలలోనే") + 0.2, X2 - 1400, -150, 0.80, rot=-1.6, strength=0.3)
    S(W(2, "ప్రపంచంలోనే") + 0.1, X2 + 1000, 500, 0.54, rot=-0.4, strength=0.2)
    S(W(2, "ఎలాన్") + 0.2, X2 + 2300, 650, 0.58, rot=0.4, strength=0.2)
    S(E(2), X2 + 2400, 750, 0.62, rot=0.6, strength=0.2)
    # whip to C3
    S(L(3) + 0.45, X3 - 1900, -300, 0.78, rot=-1.2, strength=0.3)
    S(W(3, "ల్యాండ్") + 0.3, X3 - 1700, -200, 0.86, rot=-0.6, strength=0.3)
    S(W(3, "ఎలక్ట్రిక్") + 0.4, X3 + 2000, 600, 0.80, rot=1.0, strength=0.3)
    S(W(3, "పిచ్చోడు") - 0.2, X3, 300, 0.48, rot=0.2, strength=0.15)
    S(W(3, "నిరూపించాడు"), X3, 1600, 0.52, rot=-0.3, strength=0.15)
    S(E(3), X3, 1900, 0.58, rot=-0.6, strength=0.15)
    # whip to C4
    S(L(4) + 0.45, X4 - 2200, -1000, 0.70, rot=-0.8, strength=0.25)
    S(W(4, "ట్రిలియన్") + 0.2, X4 - 2200, 700, 0.66, rot=0.2, strength=0.25)
    S(W(4, "ఓకే") + 0.2, X4 - 2100, 900, 0.72, rot=0.6, strength=0.25)
    S(W(4, "లక్షల") + 0.3, X4 + 4300, 400, 0.55, rot=0.8, strength=0.2)
    S(W(4, "ఫ్యాక్టరీ"), X4 + 4300, 600, 0.52, rot=0.2, strength=0.1)
    S(E(4), X4 + 4300, 700, 0.48, rot=-0.3, strength=0.1)
    # whip to C5
    S(L(5) + 0.45, X5 - 2400, 200, 0.78, rot=-0.6, strength=0.2)
    S(W(5, "రోబోట్లను") + 0.3, X5 - 900, 300, 0.64, rot=0.0, strength=0.15)
    S(W(5, "ఫ్రీగా") + 0.3, X5 + 1300, 400, 0.62, rot=0.5, strength=0.15)
    S(E(5), X5 + 200, 900, 0.52, rot=0.2, strength=0.1)
    # whip to C6
    S(L(6) + 0.3, X6, -300, 0.47, rot=-0.7, strength=0.1)
    S(W(6, "కాకపోతే"), X6, 300, 0.48, rot=0.0, strength=0.1)
    S(W(6, "సేల్స్") + 0.2, X6, 550, 0.44, rot=0.6, strength=0.1)
    S(E(6), X6, 650, 0.46, rot=0.4, strength=0.1)
    # whip to C7: Musk, "not one idea", then the chain
    S(L(7) + 0.45, X7 - 6600, 300, 0.62, rot=-0.6, strength=0.15)
    S(W(7, "కాదు"), X7 - 6400, 200, 0.66, rot=-0.2, strength=0.15)
    S(W(7, "లింకులున్న") + 0.6, X7, -200, 0.50, rot=0.0, strength=0.1)
    S(W(7, "తెగినా") + 0.1, X7 + 500, 0, 0.60, rot=0.9, strength=0.1)
    S(E(7), X7, 250, 0.46, rot=0.2, strength=0.1)
    S(W(8, "చివర్లో"), X7, 250, 0.44, rot=-0.3, strength=0.1)
    S(E(8) - 0.1, X7, -250, 0.38, rot=0.0, strength=0.1)
    S(film.duration, X7, -450, 0.35, rot=0.2, strength=0.1)
    return film
