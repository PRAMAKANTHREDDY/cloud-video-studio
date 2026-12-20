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


# --------------------------------------------------------------------------- the film (v3)
def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    if DARK:
        from engine import LOOKS
        look = dict(LOOKS["charcoal"], grade=(1.05, 1.0, 0.94), glow=0.26, vignette=0.62, curve=0.34, dim=(4, 4, 4))
    else:
        from engine import LOOKS
        look = dict(LOOKS["paper"], grade=(1.04, 1.0, 0.95), glow=0.16, vignette=0.55, curve=0.34)
    film = Film(doc.duration, fps=30, look=look)
    film.fade_in = 0.0          # channel rule: frame 1 is complete and bright, no fade from black
    film.fade_out = 0.0         # the film continues into chapter 1
    film.auto_cues = False      # sound only on key beats (placed below)
    film.auto_whoosh = False
    S = lambda t, k, rot=0.0, st=0.25: film.shot(t, k[0], k[1], k[2], rot=rot, strength=st)

    # ---------------- C0: 2036 behind Musk, money flying past the lens (line 0)
    film.add(Glow(0, 0, 6200, HOT, 0.75))
    film.add(Glow(0, 300, 3000, (255, 220, 170), 0.35))
    film.add(Glow(5200, 200, 5200, HOT, 0.6))
    film.add(BigText("2036", 0, 1150, 3300, -1.0, rgb=ORANGE if not DARK else HOT, z=5, shadow=False, grunge=False, track=0.02))
    for i, (bx, by, br, vec, spin) in enumerate([(-3300, -1300, -14, (-5200, -2600), -60), (3300, -1250, 11, (5600, -2200), 70),
                                                (-3500, 1650, 8, (-6000, 1600), -40), (3400, 1700, -9, (5800, 2400), 55)]):
        film.add(Bill(bx, by, 2100, br, W(0, "డబ్బుకు") - 0.15 + i * 0.07, vec, spin))
    film.add(Cutout(film, "MB", 0, 500, 2350, t_in=-1.0, par=0.09))
    film.add(Slam("MONEY WON'T MATTER", 0, 2000, 560, W(0, "విలువే") - 0.1, rgb=BAR_TXT, bar=HILITE, bar_h=0.92, z=60))
    film.add(Flash(0, 600, 4200, W(0, "విలువే") - 0.08))
    film.cue("impact", W(0, "విలువే") - 0.05, 0.55)
    S(0.0, (0, 420, 0.60))
    S(W(0, "డబ్బుకు"), (0, 450, 0.63), rot=0.3)
    S(E(0) + 0.05, (0, 520, 0.66), rot=0.6)

    # ---------------- C1: work optional, UNIVERSAL EPIC INCOME, 5-10 years (line 1)
    X1 = 10500
    film.add(Glow(X1, 300, 6500, (255, 190, 90), 0.5))
    film.add(Print("DB1", X1 - 1700, -250, 3600, rot=-3, t_in=L(1) - 0.35, pin=False))
    film.add(Slam("WORK?", X1 + 2200, -350, 1050, L(1) + 0.15, rgb=TXT))
    film.add(Stamp("OPTIONAL", X1 + 2200, 450, 460, rot=-7, t_in=W(1, "ఇష్టం"), sfx=False, rgb=(240, 64, 44) if DARK else (168, 26, 22)))
    film.cue("stamp", W(1, "ఇష్టం"), 0.6)
    film.add(Slam("UNIVERSAL EPIC INCOME", X1, 2600, 720, W(1, "యూనివర్సల్") - 0.1, rgb=BAR_TXT, bar=HILITE, bar_h=0.92))
    film.add(PenMark("arrow", X1, 3350, 6400, 0, t_in=W(1, "వస్తుంది"), dur=0.6, width=40, rgb=TXT))
    film.add(Slam("2026", X1 - 2900, 3950, 420, W(1, "వస్తుంది") + 0.15, rgb=TXT))
    film.add(Slam("2031", X1, 3950, 420, W(1, "ఐదు"), rgb=HOT))
    film.add(Slam("2036", X1 + 2900, 3950, 420, W(1, "పదేళ్లలోనే"), rgb=HOT))
    film.add(Slam("5-10 YEARS", X1, 4750, 650, W(1, "ఐదు") + 0.1, rgb=(250, 246, 238), bar=RED, bar_h=0.92, glow=None))
    S(L(1) + 0.4, fit(X1 + 200, -250, 7600, 3000), rot=-0.6)
    S(W(1, "ఎందుకంటే"), fit(X1 + 300, -200, 7200, 3000), rot=-0.2)
    S(W(1, "యూనివర్సల్") + 0.25, fit(X1, 1100, 7600, 5400), rot=0.2)
    S(W(1, "ఐదు") + 0.1, fit(X1, 1500, 7800, 6600), rot=0.4)
    S(E(1), fit(X1, 1550, 7600, 6400), rot=0.2)

    # ---------------- C2: the interview (recreation), then RICHEST behind Musk (line 2)
    X2 = 28000
    film.add(Glow(X2 + 2400, 600, 4200, HOT, 0.3))
    film.add(PaperDoc(X2 - 6000, 0, 3100, 3900, rot=-2.5, t_in=L(2) - 0.25, rows=11,
                      header=(("INTERVIEW  ·  DECEMBER 2026", 170, "cond"), ("ELON MUSK ON AI AND MONEY", 260, "cond"),
                              ("RECREATION", 100, "cond")),
                      sentence="\u201cuniversal epic income\u201d \u2026 \u201cfive or at most 10 years\u201d",
                      sentence_row=4, sentence_size=250, pin=True, z=12))
    pd = film.items[-1]
    for (cxy, wd) in pd.phrase_spans(doc.res(), "universal epic income"):
        film.add(PenMark("highlight", cxy[0], cxy[1], wd + 60, 200, t_in=W(2, "నెలలోనే"), dur=0.4, rot=-2.5, rgb=HILITE))
    for (cxy, wd) in pd.phrase_spans(doc.res(), "at most 10 years"):
        film.add(PenMark("underline", cxy[0], cxy[1] + 90, wd + 40, 0, t_in=W(2, "ఇంటర్వ్యూలో"), dur=0.4, rot=-2.5, width=26, rgb=RED))
    film.add(Slam("RICHEST", X2 + 2400, -480, 1450, W(2, "ప్రపంచంలోనే") - 0.1, rgb=HOT, z=5, glow=HOT))
    film.add(Cutout(film, "MA", X2 + 2400, 1350, 3000, t_in=W(2, "ప్రపంచంలోనే") - 0.3, par=0.06))
    film.add(Slam("PERSON ON EARTH", X2 + 2400, 3150, 560, W(2, "అత్యంత"), rgb=(250, 246, 238), bar=INK if not DARK else RED, bar_h=0.92, z=60))
    film.add(Slam("ELON MUSK", X2 + 2400, 3800, 360, W(2, "ఎలాన్"), rgb=TXT, z=60, punch=0.15))
    S(L(2) + 0.45, fit(X2 - 6000, 0, 3600, 4400), rot=-1.0)
    S(W(2, "నెలలోనే") + 0.2, fit(X2 - 6000, -250, 3400, 3600), rot=-1.6)
    S(W(2, "ప్రపంచంలోనే") + 0.15, fit(X2 + 2400, 1000, 5400, 6000), rot=-0.3)
    S(W(2, "ఎలాన్") + 0.2, fit(X2 + 2400, 1000, 5000, 5800), rot=0.3)
    S(E(2), fit(X2 + 2400, 1050, 4900, 5700), rot=0.5)

    # ---------------- C3: rockets that land, EVs for everyone, CRAZY, proved them wrong (line 3)
    X3 = 44000
    film.add(Glow(X3, 200, 5600, (120, 170, 255), 0.2))
    film.add(Print("FC", X3 - 2400, -350, 4000, rot=-3, t_in=L(3) - 0.2, pin=False, label="FALCON HEAVY BOOSTERS LANDING · 2018",
                   label_t=W(3, "ల్యాండ్")))
    film.add(Print("TM2", X3 + 2300, 550, 3600, rot=2.5, t_in=W(3, "ఎలక్ట్రిక్") - 0.25, pin=False, label="TESLA MODEL 3"))
    film.add(Stamp("CRAZY", X3 - 2400, -350, 700, rot=-12, t_in=W(3, "పిచ్చోడు"), sfx=False))
    film.add(Stamp("CRAZY", X3 + 2300, 550, 700, rot=9, t_in=W(3, "పిచ్చోడు") + 0.18, sfx=False))
    film.cue("stamp", W(3, "పిచ్చోడు"), 0.7)
    film.add(Slam("PROVED THEM WRONG", X3, 3150, 780, W(3, "నిరూపించాడు") - 0.15, rgb=BAR_TXT, bar=HILITE, bar_h=0.92, z=60))
    S(L(3) + 0.4, fit(X3 - 2400, -250, 4700, 3600), rot=-1.0)
    S(W(3, "ల్యాండ్") + 0.3, fit(X3 - 2400, -250, 4500, 3400), rot=-0.5)
    S(W(3, "ఎలక్ట్రిక్") + 0.3, fit(X3 - 100, 250, 9400, 4400), rot=0.6)
    S(W(3, "పిచ్చోడు") + 0.2, fit(X3 - 100, 250, 9000, 4200), rot=0.2)
    S(W(3, "నిరూపించాడు"), fit(X3, 1000, 9400, 5200), rot=-0.3)
    S(E(3), fit(X3, 1100, 9200, 5000), rot=-0.5)

    # ---------------- C4: Gigafactory + $1 trillion, then 1,000,000 robots (line 4)
    X4 = 60000
    film.add(Glow(X4 - 2600, 0, 4600, (255, 190, 80), 0.25))
    film.add(Print("GF1", X4 - 2600, -700, 5200, rot=-2, t_in=L(4) - 0.25, pin=False, label="GIGAFACTORY TEXAS",
                   label_t=W(4, "టెస్లా")))
    film.add(Counter(X4 - 2600, 2050, 760, 1_000_000_000_000, W(4, "ట్రిలియన్") - 0.2, dur=1.2, prefix="$", rgb=TXT,
                     caption="TESLA PAY PACKAGE  ·  NOV 2025"))
    film.add(Flash(X4 - 2600, 1700, 3600, W(4, "ట్రిలియన్") + 1.0, rgb=(255, 210, 120), a=0.45))
    film.cue("ticks", W(4, "ట్రిలియన్") - 0.2, 0.45)
    X4b = X4 + 9000
    film.add(Glow(X4b, 0, 5200, (120, 170, 255), 0.26))
    film.add(Slam("1,000,000", X4b - 600, -700, 1500, W(4, "లక్షల") - 0.3, rgb=HOT, z=5, glow=HOT))
    film.add(Slam("ROBOTS", X4b - 600, 650, 1150, W(4, "ఆప్టిమస్") - 0.05, rgb=TXT, z=5))
    film.add(Cutout(film, "OP4", X4b + 2500, 600, 1450, t_in=W(4, "లక్షల") - 0.25, par=0.08, z=32))
    film.add(Army(X4b, 2900, 11, 3, 820, 600, W(4, "ఆప్టిమస్") + 0.3, W(4, "అనౌన్స్")))
    S(L(4) + 0.4, fit(X4 - 2600, -300, 6000, 4200), rot=-0.8)
    S(W(4, "ట్రిలియన్") - 0.1, fit(X4 - 2600, 400, 6200, 4800), rot=0.2)
    S(W(4, "ఓకే") + 0.2, fit(X4 - 2600, 600, 6000, 4600), rot=0.5)
    S(W(4, "లక్షల") - 0.5, fit(X4 - 2600, 650, 5900, 4500), rot=0.6)
    S(W(4, "లక్షల") + 0.05, fit(X4b, 300, 7800, 4800), rot=0.6)
    S(W(4, "ఫ్యాక్టరీ"), fit(X4b, 900, 8600, 5400), rot=0.2)
    S(E(4), fit(X4b, 1000, 8400, 5200), rot=-0.3)

    # ---------------- C5: the same man (line 5)
    X5 = 82000
    film.add(Glow(X5, 300, 6000, HOT, 0.25))
    film.add(Cutout(film, "MC", X5 - 3700, 350, 2700, t_in=L(5) - 0.35, par=0.06))
    film.add(Cutout(film, "OP4", X5, 450, 1350, t_in=W(5, "రోబోట్లను") - 0.25, par=0.08))
    film.add(Print("DA", X5 + 3800, 250, 3200, rot=-5, t_in=W(5, "ఫ్రీగా") - 0.25, pin=False))
    film.add(StringLine((X5 - 2300, -500), (X5 - 800, -500), W(5, "రోబోట్లను"), dur=0.4, persist=True, sfx=False, width=16))
    film.add(StringLine((X5 + 800, -500), (X5 + 2200, -500), W(5, "ఫ్రీగా"), dur=0.4, persist=True, sfx=False, width=16))
    film.add(Slam("SAME MAN", X5, 3200, 900, W(5, "మనిషే") - 0.1, rgb=(250, 246, 238), bar=RED, bar_h=0.92, z=60))
    film.add(Flash(X5, 1500, 5000, W(5, "మనిషే") - 0.05, rgb=(255, 90, 60), a=0.4))
    film.cue("impact", W(5, "మనిషే") - 0.05, 0.5)
    S(L(5) + 0.4, fit(X5 - 3700, 300, 3600, 3900), rot=-0.5)
    S(W(5, "రోబోట్లను") + 0.2, fit(X5 - 1850, 350, 6800, 4300), rot=0.0)
    S(W(5, "ఫ్రీగా") + 0.25, fit(X5, 700, 11000, 5400), rot=0.4)
    S(E(5), fit(X5, 1100, 10800, 5600), rot=0.1)

    # ---------------- C6: biggest change OR biggest sales pitch (line 6)
    X6 = 100000
    film.add(Glow(X6 - 3000, 300, 4500, (255, 200, 90), 0.25))
    film.add(Glow(X6 + 3000, 300, 4500, (255, 70, 50), 0.22))
    film.add(Cutout(film, "MB", X6 - 4300, 800, 2500, t_in=L(6) - 0.3, par=0.06))
    film.add(Cutout(film, "OP4", X6 + 4400, 750, 1450, t_in=L(6) - 0.15, par=0.06, flip=True))
    film.add(Slam("BIGGEST CHANGE", X6, -600, 880, L(6) + 0.2, rgb=BAR_TXT, bar=HILITE, bar_h=0.92, z=40))
    film.add(Slam("IN HISTORY", X6, 300, 600, min(W(6, "చరిత్రలోనే") - 0.05, L(6) + 0.7), rgb=TXT, z=40, punch=0.2))
    film.add(Slam("OR", X6, 1150, 520, W(6, "కాకపోతే") - 0.05, rgb=HOT, z=40, glow=HOT))
    film.add(Slam("BIGGEST SALES PITCH", X6, 2250, 720, W(6, "సేల్స్") - 0.15, rgb=(250, 246, 238), bar=RED, bar_h=0.92, z=40))
    S(L(6) + 0.35, fit(X6 - 1700, 200, 8400, 4600), rot=-0.6)
    S(W(6, "కాకపోతే"), fit(X6, 600, 11600, 5400), rot=0.0)
    S(W(6, "సేల్స్") + 0.2, fit(X6 + 200, 900, 11400, 5400), rot=0.6)
    S(E(6), fit(X6 + 100, 900, 11800, 5800), rot=0.3)

    # ---------------- C7: not one idea; the chain (line 7); real data, which link (line 8); title
    X7 = 122000
    XN = X7 - 9000
    film.add(Glow(XN, 400, 4200, HOT, 0.3))
    film.add(Slam("NOT ONE IDEA", XN, -350, 1100, W(7, "ఐడియాని") - 0.1, rgb=HOT, z=5, glow=HOT, t_out=L(8)))
    film.add(Cutout(film, "MA", XN, 1250, 2500, t_in=L(7) - 0.3, t_out=L(8), par=0.06))
    film.add(Glow(X7, 300, 6000, (255, 80, 50), 0.2))
    lt = W(7, "లింకులున్న")
    ch = Chain(film, X7, 500, 1700, [lt - 0.25 + 0.14 * i for i in range(5)], W(7, "తెగినా") - 0.1, bad=3, t_ok=L(8) + 0.4)
    ch.label_rgb = TXT
    film.add(ch)
    film.add(Slam("5 LINKS  ·  1 CHAIN", X7, -1250, 850, W(7, "గొలుసు") - 0.1, rgb=TXT))
    film.add(Flash(X7 + 1360, 500, 3000, W(7, "తెగినా") - 0.05, rgb=(255, 80, 40), a=0.6))
    film.add(Slam("ONE BREAKS = IT ALL FALLS", X7, 2500, 750, W(7, "కూలిపోతుంది") - 0.2, rgb=(250, 246, 238), bar=RED, bar_h=0.92,
                  t_out=L(8) + 0.2))
    film.cue("impact", W(7, "తెగినా") - 0.05, 0.85)
    film.shake(W(7, "తెగినా"), 26, 0.45)
    film.add(Slam("TESTED WITH REAL DATA", X7, 2500, 800, W(8, "రియల్") - 0.1, rgb=TXT, t_out=W(8, "చివర్లో")))
    film.add(Cutout(film, "OP4", X7 - 4900, 900, 1250, t_in=W(8, "చివర్లో") - 0.1, par=0.05, flip=True))
    film.add(Cutout(film, "MC", X7 + 4900, 1100, 2000, t_in=W(8, "చివర్లో") + 0.05, par=0.05))
    film.add(Slam("WHICH LINK BREAKS?", X7, 2700, 950, W(8, "తెగుతుందో") - 0.2, rgb=(250, 246, 238), bar=RED, bar_h=0.92, z=60))
    film.add(Slam("MUSK'S FREE MONEY", X7, -2500, 1250, E(8) + 0.15, rgb=BAR_TXT, bar=HILITE, bar_h=0.92, z=60, punch=0.5))
    film.add(Flash(X7, -3000, 6000, E(8) + 0.15, rgb=(255, 220, 140), a=0.5))
    film.cue("boom", E(8) + 0.15, 0.8)
    S(L(7) + 0.4, fit(XN, 600, 5600, 4600), rot=-0.6)
    S(W(7, "కాదు"), fit(XN, 550, 5400, 4400), rot=-0.2)
    S(lt + 0.4, fit(X7, 300, 8600, 4600), rot=0.0)
    S(W(7, "తెగినా") + 0.05, fit(X7 + 300, 100, 8800, 4400), rot=0.9)
    S(E(7), fit(X7, 700, 8600, 4800), rot=0.2)
    S(W(8, "చివర్లో"), fit(X7, 900, 11800, 5600), rot=-0.3)
    S(E(8) - 0.1, fit(X7, 300, 12000, 6900), rot=0.0)
    S(film.duration, fit(X7, 200, 11800, 7000), rot=0.2)
    return film
