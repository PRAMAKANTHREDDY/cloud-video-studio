"""Musk's Free Money, chapter 2 v2: Link 1, robots do the work (16:9).

v2 (Ramakanth, 20 Dec: "every frame has a mistake", "what is up with that moving video like crazy", "use news paper
articles ... S143_vox_red_circle_news style"):
  * No camera travel. Every beat is its own full-frame composition; the film HARD-CUTS between them and only a slow
    push-in moves inside a shot (CutFilm). No motion blur, so nothing smears.
  * Every item belongs to one shot and lives only while that shot is on screen, so nothing leaks into the next one.
  * Reported facts appear as S143 newspaper pages: light archival paper, a crimson circle behind the cut-out, a
    cream page with masthead, headline and a yellow highlighter sweep, footer "RECREATION · PARAPHRASED".
  * Every text block is laid out inside a 9600 x 5400 frame with margins (checked on stills, see probe).
"""
import importlib.util
import math
import pathlib

import numpy as np
import skia

from engine import Film, Item, clamp, draw_text, ease_out_back, ease_out_cubic, paint, ramp, text_width

HERE = pathlib.Path(__file__).resolve().parent
_s = importlib.util.spec_from_file_location("ch2_v1", HERE / "scene_v1.py")
V1 = importlib.util.module_from_spec(_s); _s.loader.exec_module(V1)
# re-export (chapter 3 imports these from here)
C1, I = V1.C1, V1.I
Panel, TypedCard, DeskGrid, Gauge, Tower, Conveyor, JobsLine, Bar, Clock, CodePanel, Pipe, LinkHero = (
    V1.Panel, V1.TypedCard, V1.DeskGrid, V1.Gauge, V1.Tower, V1.Conveyor, V1.JobsLine, V1.Bar, V1.Clock, V1.CodePanel,
    V1.Pipe, V1.LinkHero)
Cutout, Slam, StampX, PrintX, Glow, Grid, StepCounter, PriceTag = V1.Cutout, V1.Slam, V1.StampX, V1.PrintX, V1.Glow, V1.Grid, V1.StepCounter, V1.PriceTag
CREAM, OCHRE, CRIMSON, INK, LIGHT, COOL, GREEN, AMBER = V1.CREAM, V1.OCHRE, V1.CRIMSON, V1.INK, V1.LIGHT, V1.COOL, V1.GREEN, V1.AMBER
VOX_YEL = (245, 197, 24)
PAPER = (223, 221, 216)
PAGE = (250, 247, 240)
RED = (185, 28, 28)
FW, FH = 9600, 5400          # one frame in world units (zoom 0.4 at 3840 px)


class CutFilm(Film):
    """Hard cuts between still compositions; inside a shot only a slow push-in (+0.6 %/s, at most 5 %) and the usual handheld
    breath. screen_speed is 0, so the renderer never adds motion-blur sub-frames."""

    def __init__(self, *a, **k):
        super().__init__(*a, **k)
        self.shots = []          # (t0, x, y, frame_w)

    def cut(self, t0, x, y, fw=FW):
        self.shots.append((t0, x, y, fw))
        self.cam(t0, x, y, 3840 / fw)       # keeps the base class happy (needs a camera key)

    def _shot(self, t):
        s = sorted(self.shots)
        cur = s[0]
        for sh in s:
            if sh[0] <= t:
                cur = sh
        return cur

    def camera(self, t):
        t0, x, y, fw = self._shot(t)
        z = 3840 / fw * (1 + 0.006 * min(8.0, max(0.0, t - t0)))
        hx = 3 * math.sin(t * 0.83 + 1.3) + 2 * math.sin(t * 1.71 + 0.2)
        hy = 3 * math.sin(t * 0.67 + 2.1) + 2 * math.sin(t * 1.93 + 1.1)
        for (ts, amp, dur) in self.shakes:
            if ts <= t < ts + dur:
                u = (t - ts) / dur; e = amp * (1 - u) ** 2
                hx += e * math.sin(u * 60); hy += e * math.cos(u * 47)
        return x + hx / z, y + hy / z, z, 0.0

    def focus_at(self, t):
        return None

    def screen_speed(self, t):
        return 0.0


class PaperBG(Item):
    """S143 archival paper: light warm grey with a fine dot screen and a soft vignette. Fills the frame."""
    z = 3

    def __init__(self, x, y, t_in, t_out):
        super().__init__(t_in, t_out, None, False)
        self.x, self.y = x, y

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - FW, self.y - FH, FW * 2, FH * 2)

    def draw(self, c, res, t):
        if not (self.t_in <= t < self.t_out):
            return
        w, h = FW * 1.15, FH * 1.15
        c.drawRect(skia.Rect.MakeXYWH(self.x - w / 2, self.y - h / 2, w, h), paint(PAPER, 1.0))
        p = paint((150, 148, 142), 0.22)
        for gy in range(int(-h / 2), int(h / 2), 90):
            for gx in range(int(-w / 2), int(w / 2), 90):
                c.drawCircle(self.x + gx + (45 if (gy // 90) % 2 else 0), self.y + gy, 7, p)
        g = skia.Paint()
        g.setShader(skia.GradientShader.MakeRadial(skia.Point(self.x, self.y), w * 0.62,
                    [skia.Color(0, 0, 0, 0), skia.Color(40, 36, 30, 70)], [0.55, 1.0]))
        c.drawRect(skia.Rect.MakeXYWH(self.x - w / 2, self.y - h / 2, w, h), g)


class RedCircle(Item):
    """The S143 crimson backing circle; springs in. text= puts a big white word in it (no person to cut out)."""
    z = 8

    def __init__(self, x, y, r, t_in, t_out, text=None):
        super().__init__(t_in, t_out, None, False)
        self.x, self.y, self.r, self.text = x, y, r, text

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.r * 2, self.y - self.r * 2, self.r * 4, self.r * 4)

    def draw(self, c, res, t):
        if not (self.t_in <= t < self.t_out):
            return
        u = ease_out_back(ramp(t, self.t_in, 0.45), 1.4)
        r = self.r * u
        c.drawCircle(self.x + 40, self.y + 70, r, paint((60, 10, 10), 0.35, blur=70))
        c.drawCircle(self.x, self.y, r, paint(RED, 1.0))
        if self.text:
            fs = min(self.r * 0.78, self.r * 0.78 * self.r * 1.45 / max(1, text_width(res, self.text, self.r * 0.78, "cond", 0.04)))
            draw_text(c, res, self.text, self.x, self.y + fs * 0.36, fs * u, "cond", (252, 248, 240), 1.0, 0.04, "center")


class NewsPage(Item):
    """S143 newspaper page: masthead, date line, double rule, a headline that wraps inside the page, a yellow
    highlighter sweeping over the key phrase, grey column rows (no filler words) and a recreation footer."""
    z = 34

    def __init__(self, x, y, w, h, t_in, t_out, masthead, date, headline, hl, t_hl, rot=-1.2, source="", logo=None,
                 body="", mast_style="serif"):
        super().__init__(t_in, t_out, None, False)
        self.x, self.y, self.w, self.h, self.rot = x, y, w, h, rot
        self.masthead, self.date, self.headline, self.hl, self.t_hl, self.source = masthead, date, headline, hl, t_hl, source
        self.logo, self.body, self.mast_style = logo, body, mast_style

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.w, self.y - self.h, self.w * 2, self.h * 2)

    def _wrap(self, res, size, maxw):
        lines, cur = [], []
        for wd in self.headline.split():
            trial = " ".join(cur + [wd])
            if cur and text_width(res, trial, size, "cond", 0.01) > maxw:
                lines.append(cur); cur = [wd]
            else:
                cur.append(wd)
        if cur:
            lines.append(cur)
        return lines

    def draw(self, c, res, t):
        if not (self.t_in <= t < self.t_out):
            return
        u = ease_out_cubic(ramp(t, self.t_in + 0.1, 0.45))
        w, h = self.w, self.h
        c.save(); c.translate(self.x, self.y + (1 - u) * 900); c.rotate(self.rot)
        c.drawRect(skia.Rect.MakeXYWH(-w / 2 + 50, -h / 2 + 80, w, h), paint((40, 34, 28), 0.30 * u, blur=80))
        c.drawRect(skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h), paint(PAGE, u))
        pad = w * 0.07
        x0, x1 = -w / 2 + pad, w / 2 - pad
        y = -h / 2 + pad + w * 0.06
        if self.logo:      # the outlet's real logo (free file), centred
            im = res.image(self.logo)
            lw = w * 0.50; lh = lw * im.height() / im.width()
            p = skia.Paint(AntiAlias=True); p.setAlphaf(u)
            c.drawImageRect(im, skia.Rect.MakeXYWH(-lw / 2, y - lh * 0.85, lw, lh), skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kLinear), p)
        elif self.mast_style == "sans_lower":   # typeset name (no free logo file), e.g. axios
            draw_text(c, res, self.masthead, 0, y, w * 0.085, "cond", (24, 22, 20), u, 0.0, "center")
        else:
            draw_text(c, res, self.masthead, 0, y, w * 0.075, "serif", (24, 22, 20), u, 0.04, "center")
        y += w * 0.045
        draw_text(c, res, self.date, 0, y, w * 0.024, "mono", (90, 86, 80), u, 0.08, "center")
        y += w * 0.03
        c.drawRect(skia.Rect.MakeXYWH(x0, y, x1 - x0, 14), paint((30, 28, 26), u))
        c.drawRect(skia.Rect.MakeXYWH(x0, y + 30, x1 - x0, 5), paint((30, 28, 26), u))
        size = w * 0.085
        y += 60 + size * 1.05
        lines = self._wrap(res, size, x1 - x0)
        hlw = set(self.hl.split()) if self.hl else set()
        sweep = ease_out_cubic(clamp((t - self.t_hl) / 0.6)) if self.t_hl is not None else 0
        for ln in lines:
            if sweep > 0:      # highlight runs of key words, left to right
                xx = x0
                for wd in ln:
                    ww = text_width(res, wd, size, "cond", 0.01)
                    sp = text_width(res, " ", size, "cond", 0.01)
                    if wd.strip(".,:;'\"") in hlw or wd in hlw:
                        c.drawRect(skia.Rect.MakeXYWH(xx - 12, y - size * 0.80, (ww + 24 + sp * 0.4) * sweep, size * 0.98),
                                   paint(VOX_YEL, 0.92 * u))
                    xx += ww + sp
            draw_text(c, res, " ".join(ln), x0, y, size, "cond", (20, 18, 16), u, 0.01)
            y += size * 1.12
        y += size * 0.2
        c.drawRect(skia.Rect.MakeXYWH(x0, y - size * 0.3, x1 - x0, 4), paint((180, 176, 168), u))
        # two columns of real article text (paraphrased from the cited report; Ramakanth: no empty grey lines)
        cw = (x1 - x0 - pad * 0.6) / 2
        foot_y = h / 2 - pad * 0.7
        def layout(bs):     # word-wrap into two columns; None if it does not fit (then shrink, never cut text)
            out, col, yy, line = [], 0, y + bs * 0.9, []
            for wd in self.body.split():
                trial = line + [wd]
                if line and text_width(res, " ".join(trial), bs, "serif", 0.0) > cw:
                    out.append((col, yy, " ".join(line))); line = [wd]; yy += bs * 1.42
                    if yy > foot_y - bs * 2.0:
                        col += 1; yy = y + bs * 0.9
                        if col > 1:
                            return None
                else:
                    line = trial
            if line:
                out.append((col, yy, " ".join(line)))
            return out
        lines_out, bs = None, w * 0.032
        while lines_out is None and bs > w * 0.015:
            lines_out = layout(bs)
            if lines_out is None:
                bs *= 0.94
        for col, yy, txt in (lines_out or []):
            draw_text(c, res, txt, x0 + col * (cw + pad * 0.6), yy, bs, "serif", (40, 38, 34), u, 0.0)
        draw_text(c, res, f"RECREATION · PARAPHRASED · {self.source}", x0, foot_y, w * 0.019, "mono", (120, 116, 108), u, 0.05)
        c.restore()


class Strip(Item):
    """S143 top-left Vox-yellow title strip (dark ink on a yellow block)."""
    z = 62

    def __init__(self, text, x, y, size, t_in, t_out):
        super().__init__(t_in, t_out, None, False)
        self.text, self.x, self.y, self.size = text, x, y, size

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - 200, self.y - self.size * 2, 8000, self.size * 4)

    def draw(self, c, res, t):
        if not (self.t_in <= t < self.t_out):
            return
        u = ease_out_cubic(ramp(t, self.t_in + 0.05, 0.3))
        tw = text_width(res, self.text, self.size, "cond", 0.05)
        c.drawRect(skia.Rect.MakeXYWH(self.x - self.size * 0.4, self.y - self.size * 0.95, (tw + self.size * 0.8) * u, self.size * 1.25),
                   paint(VOX_YEL, 1.0))
        draw_text(c, res, self.text, self.x, self.y, self.size, "cond", (20, 18, 16), u, 0.05)


class Tag(PriceTag):
    """Price tag with its label moved clear of the string hole (v1 printed the hole over the 'S' of TRANSLATION)."""

    def __init__(self, *a, **k):
        super().__init__(*a, **k)
        self._lab, self.label = self.label, ""

    def draw(self, c, res, t):
        super().draw(c, res, t)
        u = ramp(t, self.t_in, 0.5) * self.fade(t)
        if u <= 0 or not self._lab:
            return
        sw = math.sin((t - self.t_in) * 7) * 9 * math.exp(-(t - self.t_in) * 2.2)
        c.save(); c.translate(self.x, self.y - (1 - ease_out_back(u, 1.5)) * 500); c.rotate(self.rot + sw)
        draw_text(c, res, self._lab, 0, self.w * 0.215, self.w * 0.085, "cond", INK, u, 0.08, "center")
        c.restore()


def living(item, t0, t1, pre=0.0):
    """Limit any item to its shot: invisible before t0 and from t1 on. pre > 0: an item that would enter in the
    first 0.35 s of the shot starts its entrance `pre` s before the cut, so it is already (almost) formed on the
    shot's first frame (Ramakanth, ch3: "tv image is not shown for a sec")."""
    item.t_out = t1 if item.t_out is None else min(item.t_out, t1)
    if pre > 0 and t0 - 0.01 <= item.t_in < t0 + 0.35:
        item.t_in = t0 - pre
    d0 = item.draw

    def draw(c, res, t, _d=d0):
        if t0 <= t < t1:
            _d(c, res, t)
    item.draw = draw
    return item


# --------------------------------------------------------------------------- the film
def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    from engine import LOOKS
    look = dict(LOOKS["night"], grade=(0.98, 1.0, 1.05), glow=0.03, vignette=0.26, curve=0.16, dim=(3, 5, 12), grain=0.006)
    film = CutFilm(doc.duration, fps=30, look=look)
    film.fade_in = film.fade_out = 0.0
    film.auto_cues = film.auto_whoosh = False

    T = [-1.0,                                   # 0  link 1
         L(1) - 0.05,                            # 1  Axios page, Amodei
         W(2, "సగం") - 0.05,                     # 2  half the desks go dark
         W(2, "నిరుద్యోగం") - 0.15,               # 3  gauge 10-20 %
         L(3) - 0.05,                            # 4  the maker is warning us
         L(4) - 0.05,                            # 5  Reuters page, TCS
         L(5) - 0.05,                            # 6  tower, 4-5 lakh
         L(6) - 0.05,                            # 7  Fortune page, Optimus
         W(6, "ఇరవై") - 0.15,                    # 8  conveyor, 20,000 / week
         L(7) - 0.05,                            # 9  the other side, 300 years
         W(8, "ఆవిరి") - 0.1,                    # 10 steam, electricity, computer
         W(8, "భయపడ్డారు") - 0.2,                 # 11 fear every time, jobs still grew
         L(9) - 0.05,                            # 12 translation tag, demand bars
         L(10) - 0.05,                           # 13 Musk's clock, missed
         L(11) - 0.05,                           # 14 page: the boy who cried FSD
         L(12) - 0.05,                           # 15 code easy, plumbing hard
         L(13) - 0.05,                           # 16 offices first
         L(14) - 0.05,                           # 17 verdict
         L(15) - 0.05,                           # 18 link 2 teaser
         doc.duration + 1]
    X = [i * 16000 for i in range(len(T))]
    for i in range(len(T) - 1):
        film.cut(T[i], X[i], 0, 10400 if i in (0,) else FW)
    A = lambda i, it: film.add(living(it, T[i], T[i + 1], pre=0.3))
    film.add(Grid(X[-1] / 2, 0, X[-1] + 20000, 9000, 520, a=0.035))

    def dark(i, glow=0.30):
        A(i, Glow(X[i], 0, 7600, (90, 150, 255), glow))

    def page(i, mast, date, head, hl, t_hl, src, strip, key=None, cw=3000, cy=250, circ_text=None, logo=None, body="",
             mast_style="serif", photo=None, photo_label=None):
        x = X[i]
        A(i, PaperBG(x, 0, T[i], T[i + 1]))
        A(i, Strip(strip, x - 4250, -2050, 250, T[i], T[i + 1]))
        A(i, RedCircle(x - 2350, 100, 1750, T[i], T[i + 1], text=circ_text))
        if key:
            A(i, Cutout(film, key, x - 2350, cy, cw, t_in=T[i] + 0.12, par=0.0, rise=300))
        if photo:
            A(i, PrintX(photo, x - 2350, 150, 3500, rot=-2.5, t_in=T[i] + 0.1, pin=False, label=photo_label, sfx=False))
        A(i, NewsPage(x + 2150, 150, 4500, 4700, T[i], T[i + 1], mast, date, head, hl, t_hl, source=src, logo=logo,
                      body=body, mast_style=mast_style))

    # 0: link 1 (bright first frame, no fade)
    dark(0, 0.36)
    A(0, Glow(X[0], 150, 9000, (110, 165, 255), 0.55))   # gate: first frame luma >= 70
    A(0, LinkHero(X[0], 150, 5000, -1.0))
    A(0, Slam("LINK 1", X[0], -1750, 800, L(0) + 0.05, rgb=OCHRE, z=60, punch=0.2))
    A(0, Slam("ROBOTS DO ALL THE WORK?", X[0], 2350, 560, W(0, "రోబోట్లు") - 0.05, rgb=LIGHT, z=60))

    # 1: Axios, May 2025: Amodei
    page(1, "axios", "MAY 28, 2025", "Anthropic CEO: AI could wipe out half of entry-level white-collar jobs",
         "half of entry-level white-collar jobs", W(2, "సగం") - 1.2 if W(2, "సగం") - 1.2 > T[1] + 1 else T[1] + 1.2,
         "AXIOS", "MAY 2025 · THE WARNING", key="AM", cw=3100, cy=330, mast_style="sans_lower",
         body="Dario Amodei, chief executive of the AI company Anthropic, warned that AI could eliminate half of all "
              "entry-level white-collar jobs and push unemployment to 10% to 20% within the next one to five years. "
              "He said technology, finance, law and consulting jobs are the most exposed, and urged AI companies and "
              "governments to stop sugar-coating what is coming and to start preparing workers now.")
    # 2: half the desks go dark
    dark(2)
    A(2, Slam("HALF OF ENTRY-LEVEL JOBS", X[2], -1750, 520, T[2] + 0.05, rgb=LIGHT, z=60))
    A(2, DeskGrid(X[2], 250, 400, T[2], T[2] + 0.35, dur=1.0))
    A(2, Slam("IN 1-5 YEARS", X[2], 2250, 420, T[2] + 0.3, rgb=OCHRE, z=60))
    # 3: unemployment gauge
    dark(3)
    A(3, Gauge(X[3] - 2000, 900, 1500, T[3], W(2, "పది") - 0.05, target=17.5))
    A(3, Slam("10-20%", X[3] + 2300, 300, 1150, W(2, "ఇరవై") + 0.05, rgb=CRIMSON, z=60))
    A(3, Slam("UNEMPLOYMENT", X[3] + 2300, 1050, 380, T[3] + 0.1, rgb=LIGHT, z=60))
    film.cue("impact", W(2, "ఇరవై") + 0.1, 0.45)
    # 4: the maker is warning us (text behind / beside the subject, never over the face)
    dark(4)
    A(4, Cutout(film, "AM", X[4] + 2500, 450, 3500, t_in=T[4] + 0.05, par=0.0, rise=300))
    A(4, Slam("THE MAKER", X[4] - 1900, -500, 1000, T[4] + 0.15, rgb=LIGHT, z=20))
    A(4, Slam("IS WARNING US", X[4] - 1900, 550, 560, W(3, "బాసే") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    # 5: Reuters, TCS
    page(5, "REUTERS", "JULY 2025", "TCS to cut about 12,000 jobs, cites skill mismatch", "12,000 jobs",
         W(4, "పన్నెండు") - 0.1, "REUTERS", "TCS · HYDERABAD", logo="logo/LR.png", photo="TH", photo_label="TCS CAMPUS, MADHAPUR",
         body="Tata Consultancy Services, India's largest IT services company, said it will cut about 12,000 jobs, "
              "roughly 2% of its global workforce, over the year. Most of the roles are at middle and senior levels. "
              "The company said the move follows a skill mismatch and limits on redeploying staff. Analysts warn that "
              "four to five lakh Indian IT jobs could be at risk over the next two to three years as AI tools spread.")
    # 6: tower, 4-5 lakh at risk (badges stay left of the numbers)
    dark(6)
    tw = Tower(X[6] - 2200, 1900, 1800, 4000, T[6], badges=T[6] + 0.2, label=None)
    tw.b = [(bx * 0.55, by * 0.8, r, s) for bx, by, r, s in tw.b[:26]]
    A(6, tw)
    A(6, Slam("ANALYSTS SAY", X[6] + 2300, -1450, 320, T[6] + 0.1, rgb=COOL, z=60))
    A(6, Slam("4-5 LAKH", X[6] + 2300, 250, 1100, W(5, "నాలుగైదు") - 0.1, rgb=CRIMSON, z=60))
    A(6, Slam("IT JOBS AT RISK · 2-3 YEARS", X[6] + 2300, 950, 320, W(5, "రిస్క్‌లో") - 0.1, rgb=LIGHT, z=60))
    # 7: Fortune, Optimus
    page(7, "FORTUNE", "DECEMBER 2026", "Tesla's Optimus robot enters early production", "early production",
         W(6, "ఎర్లీ") - 0.05, "FORTUNE", "OCT 2026 · OPTIMUS", key="OB", cw=1500, cy=250,
         body="Tesla began early production of its Optimus humanoid robot in October 2026. The company's target is "
              "about 20,000 robots a week by the end of 2027. Elon Musk says robots like Optimus will make goods and "
              "services so cheap that a universal high income becomes possible within five to ten years.")
    # 8: conveyor, 20,000 a week (belt wider than the frame: robots enter from off screen)
    dark(8)
    A(8, Conveyor(X[8], 1700, 12000, T[8] - 4.0, gap=0.5, rw=600))
    A(8, StepCounter(X[8], -1050, 1150, 20000, T[8] + 0.05, dur=0.9, prefix="", caption=None, rgb=OCHRE))
    A(8, Slam("ROBOTS A WEEK · TARGET, END OF 2027", X[8], -450, 330, T[8] + 0.4, rgb=LIGHT, z=60))
    # 9: the other side, 300 years
    dark(9)
    A(9, Slam("THE OTHER SIDE", X[9], -600, 950, T[9] + 0.1, rgb=COOL, z=60))
    A(9, Slam("300 YEARS OF MACHINES", X[9], 900, 700, W(7, "మూడు") - 0.05, rgb=OCHRE, z=60))
    # 10: steam, electricity, computer
    dark(10)
    for k, (key, lab, yr, wd) in enumerate([("ST2", "STEAM ENGINE", "1800s", "ఆవిరి"), ("PY", "ELECTRICITY", "1900s", "కరెంట్"),
                                            ("EN2", "COMPUTER", "1950s", "కంప్యూటర్")]):
        A(10, PrintX(key, X[10] - 3150 + k * 3150, -300, 2650, rot=(-2, 1.5, -1)[k], t_in=W(8, wd) - 0.15, pin=False,
                     label=f"{lab} · {yr}", sfx=False))
    A(10, Slam("EVERY TIME, PEOPLE FEARED IT", X[10], -2150, 440, T[10] + 0.1, rgb=LIGHT, z=60))
    # 11: jobs still grew
    dark(11)
    A(11, JobsLine([(X[11] - 4200, 1900), (X[11] - 1800, 1500), (X[11], 700), (X[11] + 2000, -300), (X[11] + 4000, -1500)],
                   T[11] + 0.1, 1.6, label=None))
    A(11, Slam("FEAR EVERY TIME", X[11] - 1700, -1700, 560, T[11] + 0.05, rgb=CRIMSON, z=60))
    A(11, Slam("JOBS STILL GREW", X[11] + 1300, 2150, 640, W(8, "పెరుగుతూనే") - 0.1, rgb=GREEN, z=60))
    # 12: translation: cheaper = more demand
    dark(12)
    A(12, Tag(X[12] - 2300, -1250, 2600, -4, "$0.20", "$0.02", T[12] + 0.1, W(9, "చీప్") - 0.05, "TRANSLATION"))
    A(12, Bar(X[12] + 1500, 1350, 900, 900, T[12] + 0.3, (80, 100, 140), "BEFORE"))
    A(12, Bar(X[12] + 2800, 1350, 900, 2600, W(9, "ఎక్కువ") - 0.1, GREEN, "DEMAND"))
    A(12, Slam("CHEAPER = MORE DEMAND", X[12], -2050, 520, W(9, "ఎక్కువ") + 0.1, rgb=INK, bar=GREEN, bar_h=0.92, z=60))
    A(12, Slam("TRANSLATORS BECAME SPECIALISTS", X[12], 2400, 360, W(9, "స్పెషలిస్టులుగా") - 0.1, rgb=LIGHT, z=60))
    # 13: Musk's clock; MISSED stamps sit under each promise, never on it
    dark(13)
    A(13, Strip("MUSK'S TIMELINE", X[13] - 4250, -2050, 250, T[13], T[14]))
    A(13, Cutout(film, "MS", X[13] - 3350, 1150, 2400, t_in=T[13] + 0.05, par=0.0, rise=300))
    A(13, Clock(X[13] - 200, -150, 1650, T[13], T[13] + 0.3, dur=T[14] - T[13]))
    A(13, Slam("2015: \"3 YEARS\"", X[13] + 3050, -1100, 430, W(10, "పదిహేనులో") - 0.05, rgb=LIGHT, z=60))
    A(13, StampX("MISSED", X[13] + 3050, -480, 330, rot=-6, t_in=W(10, "పందొమ్మిదిలో") - 0.2, sfx=False, rgb=CRIMSON))
    A(13, Slam("2019: \"BY 2020\"", X[13] + 3050, 700, 430, W(10, "పందొమ్మిదిలో") - 0.05, rgb=LIGHT, z=60))
    A(13, StampX("MISSED", X[13] + 3050, 1340, 330, rot=5, t_in=W(10, "కాన్ఫిడెన్స్‌తో") + 0.2, sfx=False, rgb=CRIMSON))
    film.cue("stamp", W(10, "కాన్ఫిడెన్స్‌తో") + 0.2, 0.6)
    # 14: the boy who cried FSD
    page(14, "REUTERS", "FACTBOX · 2023", "Musk admits he has been 'the boy who cried FSD'", "boy who cried FSD",
         W(11, "తోడేలు") - 0.1, "REUTERS FACTBOX", "2023 · MUSK ON SELF-DRIVING", key="MS", cw=2700, cy=500, logo="logo/LR.png",
         body="In 2015 Elon Musk said fully self-driving Teslas were about three years away. In 2019 he said Tesla "
              "would have robotaxis on the road by 2020. Neither promise was met on time. In 2023 Musk acknowledged "
              "that on full self-driving he had been like the boy who cried wolf: the boy who cried FSD.")
    # 15: software easy, plumbing hard
    dark(15)
    A(15, Slam("SOFTWARE", X[15] - 2350, -2050, 440, T[15] + 0.1, rgb=COOL, z=60))
    A(15, CodePanel(X[15] - 2350, 0, 3900, T[15] + 0.05))
    A(15, Slam("PLUMBING", X[15] + 2400, -2050, 440, W(12, "ప్లంబర్") - 0.4, rgb=OCHRE, z=60))
    A(15, Pipe(X[15] + 2400, 250, 3600, W(12, "ప్లంబర్") - 0.5))
    # 16: AI hits offices first
    dark(16)
    A(16, Tower(X[16] - 2300, 2150, 2100, 4100, T[16], t_off=W(13, "ఆఫీసుల్లో") - 0.2, dur=1.6, label="OFFICE JOBS"))
    A(16, Cutout(film, "OB", X[16] + 2900, 950, 1400, t_in=T[16] + 0.1, par=0.0, rise=300))
    A(16, Slam("AI HITS OFFICES FIRST", X[16] + 1600, -1900, 480, W(13, "ఆఫీసుల్లో") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    A(16, Slam("NOT LABOUR", X[16] + 2900, -1050, 400, W(13, "కూలీ") - 0.05, rgb=COOL, z=60))
    # 17: verdict
    A(17, Glow(X[17], 0, 7600, AMBER, 0.20))
    A(17, LinkHero(X[17], 200, 4200, T[17], t_amber=W(14, "వెర్డిక్ట్")))
    A(17, Slam("LINK 1 VERDICT", X[17], -1850, 620, T[17] + 0.1, rgb=LIGHT, z=60))
    A(17, StampX("DIRECTION: RIGHT", X[17] - 1800, 2050, 360, rot=-4, t_in=W(14, "కరెక్టే") - 0.05, sfx=False, rgb=GREEN))
    A(17, StampX("TIMING: SLOWER", X[17] + 1900, 2050, 360, rot=3, t_in=W(14, "వేగంగా") - 0.05, sfx=False, rgb=AMBER))
    # 18: link 2 teaser
    dark(18)
    A(18, Slam("LINK 2", X[18], -1900, 520, T[18] + 0.05, rgb=OCHRE, z=60))
    A(18, Tag(X[18], -1050, 3000, -4, "$$$", "CHEAP?", T[18] + 0.15, W(15, "చీప్") + 0.1, "EVERYTHING"))
    A(18, Slam("THE FIRST SHOCK", X[18], 2250, 660, W(15, "షాక్") - 0.15, rgb=CRIMSON, z=60, punch=0.4))
    return film
