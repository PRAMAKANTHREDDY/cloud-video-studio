"""The Idea They Killed: cold open + chapter 1 (paper look, bright from frame 1).
Board: cold-open row at y=0 (x 0..30000), chapter-1 row at y=10500 (x 0..30000).
Every line has one hero built around a cut-out or a real archive print; big type sits BEHIND the cut-outs.
Sound: auto cues and auto whooshes are off; cues only on the beats listed in the editing guide."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from engine import BigText, Card, Chalk, Counter, DotField, Film, PenMark, Print, Stamp, StringLine
from cutout_item import Cutout

ORANGE = (255, 106, 26)
RED = (192, 38, 28)
INK = (30, 28, 26)
GHOST = (214, 206, 192)     # big type behind subjects: light enough to sit behind a cut-out


def build_film(doc):
    L, E = doc.L, doc.E
    def at(i, f):                      # a point f of the way through line i
        return L(i) + (E(i) - L(i)) * f
    film = Film(doc.duration, fps=30, look="paper")
    film.fade_in = 0.0                 # channel rule: frame 1 is bright and complete
    film.auto_cues = False             # channel rule: sound on beats only
    film.auto_whoosh = False
    C = lambda *a, **k: film.add(Cutout(*a, film=film, **k))

    # ------------------------------------------------ COLD OPEN (lines 1-8), row y = 0
    # 1  frame 1: the 1958 clipping, the chat window in front, CHATGPT = 1958? behind
    film.add(BigText("1958", 1450, -330, 1150, -2, rgb=ORANGE, z=5, grunge=False, shadow=False))
    film.add(Print("CLIP58", -1750, 300, 2150, rot=-3, t_in=-2, pin=True, sfx=False))
    C("CHAT", 1350, 450, 2600, t_in=-2, rot=2, par=0.05)
    film.add(BigText("CHATGPT = 1958?", 0, 1880, 430, -2, rgb=INK, grunge=False, bar=ORANGE, bar_h=0.5))
    film.cue("impact", 0.05, 0.5)
    # 2  laughed at
    x2 = 6800
    film.add(BigText("LAUGHED", x2, 200, 1500, L(2) - 0.2, rgb=GHOST, z=5, grunge=False, shadow=False))
    C("MK13", x2, 300, 2100, t_in=L(2), label="THE MAN WITH THE IDEA", label_t=at(2, 0.4))
    # 3  the rival, funding cut
    x3 = 10600
    film.add(StringLine((x2 + 900, -600), (x3 - 900, -500), t_in=L(3) - 0.1, dur=0.6, persist=True, sfx=False))
    C("MIN2", x3, 350, 2100, t_in=L(3) + 0.1, label="THE RIVAL")
    film.add(BigText("FUNDING", x3 + 2500, 500, 560, at(3, 0.6), rgb=INK, grunge=False))
    film.add(PenMark("strike", x3 + 2500, 320, 2500, 120, t_in=at(3, 0.78), dur=0.35, width=40, rgb=RED, sfx=False))
    # 4  died on his birthday (quiet, no sound)
    x4 = 14300
    film.add(Card(x4, 250, 2500, 2300, L(4), title="JULY 11", lines=["HIS BIRTHDAY"], accent=RED, title_size=560, body_size=200, rot=-2))
    film.add(PenMark("ellipse", x4, 0, 2300, 900, t_in=at(4, 0.55), dur=0.6, width=26, rgb=RED, sfx=False))
    # 5-6  the stubborn one, 40 years, $44M
    x5 = 18600
    film.add(Counter(x5 - 1300, -350, 1500, 40, L(5) + 0.3, dur=1.6, suffix="", caption="YEARS", rgb=GHOST))
    C("HIN5", x5, 500, 2200, t_in=L(5) + 0.05, label="THE ONE WHO KEPT GOING", label_t=at(5, 0.3))
    film.add(Counter(x5 + 2700, -200, 760, 44000000, at(6, 0.55), dur=1.4, prefix="$", rgb=ORANGE))
    film.add(BigText("ONE HOTEL ROOM · 2012", x5 + 2700, 600, 300, at(6, 0.2), rgb=INK, grunge=False))
    film.cue("impact", at(6, 0.85), 0.6)
    # 7  Nobel, then the warning
    x7 = 25800
    film.add(BigText("WARNING", x7, 400, 1500, at(7, 0.62), rgb=RED, z=5, grunge=True, shadow=False))
    C("NOB1", x7, -150, 2000, t_in=L(7) + 0.1, par=0.04)
    film.add(BigText("NOBEL PRIZE · 2024", x7, 1500, 330, L(7) + 0.5, rgb=INK, grunge=False))
    film.cue("shimmer", at(7, 0.15), 0.5)
    # 8  title over the pull-back
    film.add(BigText("THE IDEA THEY KILLED", 12000, -2900, 1250, at(8, 0.45), rgb=INK, rules=True, hit=None))
    film.cue("boom", at(8, 0.45), 0.7)

    film.shot(0.0, 0, 350, 0.62, rot=-0.5)
    film.shot(E(1) - 0.2, 0, 450, 0.74, rot=0.3)
    film.shot(L(2) + 0.5, x2, 300, 0.66)
    film.shot(E(2), x2 + 100, 350, 0.72)
    film.shot(L(3) + 0.4, (x2 + x3) / 2 + 900, 400, 0.52)
    film.shot(E(3), x3 + 1000, 500, 0.6)
    film.shot(L(4) + 0.4, x4, 200, 0.7, rot=-0.8)
    film.shot(E(4), x4, 250, 0.78)
    film.shot(L(5) + 0.5, x5 - 500, 250, 0.6)
    film.shot(E(5), x5, 300, 0.66)
    film.shot(at(6, 0.4), x5 + 1400, 200, 0.56)
    film.shot(E(6), x5 + 1500, 150, 0.6)
    film.shot(L(7) + 0.5, x7, 300, 0.64)
    film.shot(E(7), x7, 600, 0.6)
    film.shot(at(8, 0.35), 12000, -300, 0.17, radius=40000, strength=0.05)
    film.shot(E(8) + 0.8, 12000, -400, 0.16, radius=40000, strength=0.05)

    # ------------------------------------------------ CHAPTER 1 (lines 9-21), row y = 10500
    Y = 10500
    # 9  July 1958, Washington
    film.add(BigText("JULY 1958", 0, Y - 200, 1400, L(9) + 0.1, rgb=INK))
    film.add(BigText("WASHINGTON · U.S. NAVY", 0, Y + 650, 380, at(9, 0.45), rgb=ORANGE, grunge=False))
    film.cue("impact", L(9) + 0.1, 0.4)
    # 10  Rosenblatt, 30 (big 30 behind him)
    x10 = 4800
    film.add(BigText("30", x10 + 500, Y + 300, 3400, L(10) + 0.2, rgb=GHOST, z=5, grunge=False, shadow=False))
    C("MK13", x10, Y + 300, 2300, t_in=L(10), label="FRANK ROSENBLATT, 30", label_t=at(10, 0.35))
    # 11  a psychologist, not an engineer
    film.add(BigText("ENGINEER", x10 + 2900, Y - 1100, 520, L(11), rgb=INK, grunge=False))
    film.add(PenMark("strike", x10 + 2900, Y - 1250, 2500, 100, t_in=at(11, 0.3), dur=0.35, width=34, rgb=RED, sfx=False))
    film.add(BigText("PSYCHOLOGIST", x10 + 2900, Y - 300, 520, at(11, 0.55), rgb=INK, grunge=False, bar=ORANGE, bar_h=0.5))
    # 12  like a brain: Rosenblatt's own diagram
    x12 = 10300
    film.add(Print("BRAIN", x12, Y + 100, 3300, rot=1.5, t_in=L(12) + 0.1, label="ROSENBLATT'S OWN DIAGRAM", label_t=at(12, 0.4)))
    film.add(BigText("LIKE A BRAIN", x12, Y - 2200, 600, at(12, 0.6), rgb=INK, grunge=False))
    # 13  PERCEPTRON
    film.add(BigText("PERCEPTRON", x12, Y + 2950, 950, at(13, 0.55), rgb=ORANGE, rules=True))
    film.cue("boom", at(13, 0.55), 0.6)
    # 14  IBM 704 + punch cards, left / right
    x14 = 16000
    film.add(Print("IBM", x14, Y - 300, 3400, rot=-1.2, t_in=L(14), label="IBM 704 (NASA PHOTO)"))
    for k, (dx, r, lab) in enumerate([(-1350, -5, "LEFT"), (1350, 4, "RIGHT")]):
        film.add(Print("CARD", x14 + dx, Y + 2350, 2100, rot=r, t_in=at(14, 0.45) + 0.2 * k, pin=False, sfx=False))
        film.add(BigText(lab, x14 + dx * 2.05, Y + 2500, 420, at(14, 0.55) + 0.2 * k, rgb=ORANGE, grunge=False))
    # 15  50 tries
    x15 = 20700
    film.add(Chalk(x15 - 1400, Y + 2000, [at(15, 0.35) + 0.03 * i for i in range(50)], height=210, gap=58, rgb=INK))
    film.add(BigText("50 TRIES", x15, Y + 1100, 900, at(15, 0.4), rgb=INK, grunge=False))
    film.add(BigText("IT LEARNED.", x15, Y - 200, 700, at(15, 0.85), rgb=ORANGE, grunge=False))
    film.cue("impact", at(15, 0.85), 0.45)
    # 16  the clipping tears onto the board, highlighter on LEARNS
    x16 = 25200
    film.add(Print("CLIP58", x16, Y + 200, 3000, rot=-1.5, t_in=L(16) + 0.05, paper=True))
    film.add(PenMark("highlight", x16, Y - 760, 2500, 0, t_in=at(16, 0.6), dur=0.5, width=150, rgb=ORANGE, sfx=False))
    film.cue("slide", L(16) + 0.05, 0.5)
    # 17  original idea (his words)
    film.add(Card(x16 + 3100, Y - 600, 2600, 1500, L(17) + 0.1, title='"ORIGINAL IDEA"', lines=["FRANK ROSENBLATT, 1958"], accent=ORANGE, title_size=300, body_size=130, rot=1.5))
    # 18  Mark I: 400 eyes (20 x 20 grid behind the manual figure)
    x18 = 34800
    pts = [(x18 - 4700 + i * 170, Y - 1250 + j * 170) for i in range(20) for j in range(20)]
    film.add(Print("MK1", x18 + 500, Y + 900, 3100, rot=-1, t_in=L(18) + 0.1, label="MARK I PERCEPTRON", label_t=at(18, 0.3)))
    film.add(DotField(pts, at(18, 0.55), at(18, 0.95), rgb=ORANGE, r=46, sfx=False))
    film.add(BigText("400 EYES", x18 - 3080, Y - 1450, 520, at(18, 0.6), rgb=INK, grunge=False))
    # 19  wired like nerves
    for k in range(6):
        film.add(StringLine((x18 - 1460, Y - 1300 + k * 560), (x18 - 900, Y + 100 + k * 330), t_in=at(19, 0.1) + 0.12 * k, dur=0.6, sag=0.12, width=8, pins=False, hold=4.0, sfx=False))
    film.add(BigText("WIRED LIKE NERVES", x18 - 3080, Y + 2450, 440, at(19, 0.3), rgb=INK, grunge=False))
    # 20  Smithsonian
    film.add(Stamp("SMITHSONIAN", x18 + 2100, Y + 2000, size=300, rot=-7, t_in=at(20, 0.55), shake=False, sfx=False))
    # 21  hand-off: a string runs out to the right
    film.add(StringLine((x18 + 2600, Y + 200), (x18 + 9000, Y - 400), t_in=at(21, 0.5), dur=1.2, persist=True, sfx=False))

    film.shot(L(9) - 0.2, 0, Y, 0.55)
    film.shot(E(9), 100, Y + 100, 0.62)
    film.shot(L(10) + 0.4, x10, Y + 300, 0.64)
    film.shot(E(10), x10 + 200, Y + 350, 0.7)
    film.shot(L(11) + 0.4, x10 + 1500, Y - 300, 0.56)
    film.shot(E(11), x10 + 1700, Y - 300, 0.58)
    film.shot(L(12) + 0.5, x12, Y - 100, 0.58, rot=0.6)
    film.shot(E(12), x12, Y + 100, 0.6)
    film.shot(at(13, 0.4), x12, Y + 1100, 0.5)
    film.shot(E(13), x12, Y + 1150, 0.52)
    film.shot(L(14) + 0.5, x14, Y + 300, 0.52)
    film.shot(E(14), x14, Y + 700, 0.54, rot=-0.5)
    film.shot(L(15) + 0.5, x15, Y + 900, 0.58)
    film.shot(E(15), x15, Y + 700, 0.6)
    film.shot(L(16) + 0.6, x16, Y + 100, 0.62)
    film.shot(E(16), x16, Y - 300, 0.72)
    film.shot(L(17) + 0.5, x16 + 2200, Y - 400, 0.62)
    film.shot(E(17), x16 + 2400, Y - 400, 0.64)
    film.shot(L(18) + 0.6, x18 - 1000, Y + 300, 0.48)
    film.shot(E(18), x18 - 1100, Y + 250, 0.5)
    film.shot(E(19), x18 - 1000, Y + 500, 0.48)
    film.shot(at(20, 0.5), x18 + 1700, Y + 1500, 0.62)
    film.shot(E(20), x18 + 1700, Y + 1500, 0.64)
    film.shot(at(21, 0.6), x18 + 4500, Y, 0.42)
    film.shot(film.duration, x18 + 7000, Y - 300, 0.44)
    return film
