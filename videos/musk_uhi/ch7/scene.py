"""Musk's Free Money, chapter 7: the man behind the promise (16:9). Same hard-cut style as chapters 2-3:
full-frame compositions, S143 newspaper pages for reported facts, every item lives only in its shot."""
import importlib.util
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
_k = importlib.util.spec_from_file_location("kit", HERE.parent / "common" / "kit.py")
K = importlib.util.module_from_spec(_k); _k.loader.exec_module(K)
C3, C2, C1, I, V1 = K.C3, K.C2, K.C1, K.I, K.V1
Cutout, Slam, StampX, PrintX, Glow, Arrow = I.Cutout, I.Slam, I.StampX, I.PrintX, I.Glow, I.Arrow
StepCounter, Check, LinkHero, Bar, Clock = I.StepCounter, C1.Check, C2.LinkHero, C2.Bar, V1.Clock
OCHRE, CRIMSON, INK, LIGHT, COOL, GREEN, AMBER = I.OCHRE, I.CRIMSON, I.INK, C1.LIGHT, C2.COOL, C2.GREEN, C2.AMBER


def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    T = [-1.0,                        # 0  the man behind the promise
         W(0, "కానీ") - 0.1,           # 1  late vs delivered
         L(1) - 0.05,                 # 2  Tesla profitable since 2019, S&P 500
         L(2) - 0.05,                 # 3  "I might be late, but I always deliver"
         L(3) - 0.05,                 # 4  remember the $1 trillion?
         L(4) - 0.05,                 # 5  page: shareholders approve
         L(5) - 0.05,                 # 6  belief -> robot value -> good for Musk
         L(6) - 0.05,                 # 7  always ask: who benefits?
         L(7) - 0.05,                 # 8  scorecard: direction / dates / who pays
         doc.duration + 1]
    film, X, A, dark, page = K.setup(doc, T)

    # 0: title, bright first frame
    dark(0, (80, 140, 255), 0.36)
    A(0, Glow(X[0], 150, 9000, (110, 165, 255), 0.55))
    A(0, Slam("THE MAN", X[0] - 1700, -900, 1100, -0.2, rgb=OCHRE, z=20, punch=0.0))
    A(0, Slam("BEHIND THE PROMISE", X[0] - 1700, 400, 600, -0.2, rgb=LIGHT, z=20, punch=0.0))
    A(0, Cutout(film, "MH", X[0] + 2600, 600, 3600, t_in=-0.6, par=0.0, rise=300))
    A(0, Slam("PROMISES OFTEN LATE", X[0] - 1700, 1800, 440, W(0, "లేట్") - 0.2, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    # 1: late vs delivered
    dark(1)
    A(1, PrintX("FC", X[1] - 2400, -300, 4000, rot=-2, t_in=T[1] + 0.05, pin=False, label="ROCKETS THAT LAND", sfx=False))
    A(1, PrintX("T41", X[1] + 2400, -300, 4000, rot=2, t_in=T[1] + 0.2, pin=False, label="FULL SELF-DRIVING", sfx=False))
    A(1, StampX("DELIVERED", X[1] - 2400, 1900, 460, rot=-4, t_in=W(0, "జరిగాయి") - 0.15, sfx=False, rgb=GREEN))
    A(1, StampX("STILL LATE", X[1] + 2400, 1900, 460, rot=3, t_in=T[1] + 0.4, sfx=False, rgb=CRIMSON))
    A(1, Slam("LET'S BE FAIR", X[1], -2150, 480, W(0, "ఫెయిర్‌గా") - 0.2, rgb=COOL, z=60))
    # 2: Tesla profitable since 2019, S&P 500
    dark(2, (90, 220, 150), 0.16)
    A(2, PrintX("TF", X[2] - 2200, -200, 4600, rot=-2, t_in=T[2] + 0.05, pin=False, label="TESLA FACTORY, FREMONT", sfx=False))
    A(2, Slam("PROFITABLE", X[2] + 2700, -900, 720, W(1, "లాభాల్లోనే") - 0.2, rgb=GREEN, z=60))
    A(2, Slam("SINCE 2019", X[2] + 2700, 150, 720, W(1, "పందొమ్మిది") - 0.2, rgb=LIGHT, z=60))
    A(2, Slam("S&P 500 · 2020", X[2] + 2700, 1250, 520, W(1, "ఎస్") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    # 3: his own line, behind him
    dark(3, OCHRE, 0.16)
    A(3, Slam("\"I MIGHT BE LATE,", X[3] - 1200, -800, 680, T[3] + 0.1, rgb=LIGHT, z=20))
    A(3, Slam("BUT I ALWAYS DELIVER\"", X[3] - 1200, 300, 680, W(2, "కానీ") - 0.1, rgb=OCHRE, z=20))
    A(3, Cutout(film, "MA", X[3] + 2900, 650, 3000, t_in=T[3] + 0.05, par=0.0, rise=300))
    A(3, Slam("MUSK · DEC 2026 (FORTUNE)", X[3] - 1200, 1600, 360, T[3] + 0.3, rgb=COOL, z=60))
    # 4: remember the $1 trillion?
    dark(4, OCHRE, 0.18)
    A(4, Slam("$1 TRILLION", X[4] - 1100, -300, 1300, W(3, "ట్రిలియన్") - 0.15, rgb=OCHRE, z=20, punch=0.3))
    A(4, Cutout(film, "MC", X[4] + 2900, 600, 3000, t_in=T[4] + 0.05, par=0.0, rise=300))
    A(4, Slam("REMEMBER?", X[4] - 1100, -1900, 520, T[4] + 0.1, rgb=COOL, z=60))
    A(4, Slam("PAY PACKAGE", X[4] - 1100, 1100, 560, W(3, "ప్యాకేజ్") - 0.1, rgb=LIGHT, z=60))
    film.cue("impact", W(3, "ట్రిలియన్") - 0.15, 0.45)
    # 5: shareholders approved; tied to robots and self-driving
    page(5, "YAHOO FINANCE", "NOVEMBER 6, 2025", "Tesla shareholders approve Musk's $1 trillion pay package",
         "$1 trillion pay package", T[5] + 0.8, "YAHOO FINANCE", "NOV 2025 · 75%+ SAID YES", key="MS", cw=3300, cy=420,
         body="More than 75 percent of the votes cast backed the package. It pays out in stages only if Tesla hits "
              "huge targets: a far higher market value, one million Optimus robots delivered, one million robotaxis in "
              "service and ten million Full Self-Driving subscriptions. Musk also spoke of a production line built "
              "for a million robots a year.")
    A(5, StampX("TIED TO ROBOTS", X[5] - 2350, 2200, 420, rot=-4, t_in=W(4, "రోబోట్లతో") - 0.1, sfx=False, rgb=OCHRE))
    # 6: the belief raises the robots' value: good for Musk too
    dark(6)
    A(6, Cutout(film, "OP4", X[6] - 3000, 550, 1800, t_in=T[6] + 0.05, par=0.0, rise=300))
    A(6, Slam("WORLD BELIEVES", X[6] + 1300, -1500, 520, T[6] + 0.1, rgb=COOL, z=60))
    A(6, Slam("ROBOT VALUE UP", X[6] + 1300, -300, 720, W(5, "విలువ") - 0.15, rgb=GREEN, z=60))
    A(6, Slam("GOOD FOR MUSK TOO", X[6] + 1300, 1000, 600, W(5, "మస్క్‌కి") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    # 7: always ask: who benefits?
    dark(7)
    A(7, Slam("WHO", X[7] - 1300, -700, 1500, W(6, "లాభం") - 0.6, rgb=CRIMSON, z=20))
    A(7, Slam("BENEFITS?", X[7] - 1300, 700, 1100, W(6, "లాభం") - 0.3, rgb=CRIMSON, z=20))
    A(7, Cutout(film, "MS", X[7] + 2700, 550, 3500, t_in=T[7] + 0.05, par=0.0, rise=300))
    A(7, Slam("NOT A LIE. BUT ALWAYS ASK:", X[7] - 1300, -2150, 440, T[7] + 0.1, rgb=LIGHT, z=60))
    # 8: the scorecard
    dark(8)
    A(8, Cutout(film, "MH", X[8] - 3000, 650, 2800, t_in=T[8] + 0.05, par=0.0, rise=300))
    A(8, Slam("DIRECTION: OFTEN RIGHT", X[8] + 1500, -1300, 560, W(7, "డైరెక్షన్") - 0.1, rgb=INK, bar=GREEN, bar_h=0.92, z=60))
    A(8, Slam("DATES: RARELY", X[8] + 1500, -100, 560, W(7, "డేట్స్") - 0.1, rgb=INK, bar=AMBER, bar_h=0.92, z=60))
    A(8, Slam("WHO PAYS: NO DATE", X[8] + 1500, 1100, 560, W(7, "కడతారు") - 0.1, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    film.cue("stamp", W(7, "కడతారు") - 0.1, 0.55)
    return film
