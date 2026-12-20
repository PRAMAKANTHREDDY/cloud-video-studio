"""Musk's Free Money, chapter 8: the verdict (16:9). Same hard-cut style as chapters 2-3:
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
ChainRow, Owner = K.ChainRow, C1.Owner
LBL = ["ROBOTS", "CHEAP", "NO INFLATION", "OWNERS", "HAPPY"]


def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    T = [-1.0,                        # 0  the whole chain, colours snap in
         L(1) - 0.05,                 # 1  strong links: engineering
         L(2) - 0.05,                 # 2  weak links: power and human nature
         L(3) - 0.05,                 # 3  robots aren't the problem, ownership is
         L(4) - 0.05,                 # 4  possible as tech, unsolved as politics
         L(5) - 0.05,                 # 5  Keynes 1930: wealth yes, leisure no
         L(6) - 0.05,                 # 6  Musk 2026: who owns the machines?
         L(7) - 0.05,                 # 7  final: chain, link 4 glowing; your answer
         doc.duration + 1]
    film, X, A, dark, page = K.setup(doc, T)
    cols = [AMBER, (GREEN, CRIMSON), AMBER, CRIMSON, (AMBER, CRIMSON)]

    # 0: the chain (bright first frame), colours snap in on the words
    dark(0, (80, 140, 255), 0.36)
    A(0, Glow(X[0], 150, 9000, (110, 165, 255), 0.5))
    g, am, rd = W(0, "గ్రీన్"), W(0, "అంబర్"), W(0, "రెడ్")
    A(0, ChainRow(X[0], -300, 1900, -1.0, cols, [am, g, am + 0.2, rd, rd + 0.2], LBL))
    A(0, Slam("THE VERDICT", X[0], -2150, 640, -0.2, rgb=OCHRE, z=60, punch=0.0))
    A(0, Slam("1 GREEN · 3 AMBER · 2 RED", X[0], 2150, 520, g - 0.1, rgb=LIGHT, z=60))
    film.cue("stamp", rd - 0.05, 0.5)
    # 1: strong links: engineering
    dark(1, (90, 220, 150), 0.16)
    A(1, PrintX("GF1", X[1] - 2300, -300, 4400, rot=-2, t_in=T[1] + 0.05, pin=False, label="LINKS 1 + 2", sfx=False))
    A(1, Cutout(film, "OB", X[1] - 300, 650, 1300, t_in=T[1] + 0.1, par=0.0, rise=300))
    A(1, Slam("ENGINEERING", X[1] + 2700, -700, 700, W(1, "ఇంజనీరింగ్") - 0.15, rgb=LIGHT, z=60))
    A(1, Slam("STRONG", X[1] + 2700, 450, 800, W(1, "జవాబులు") - 0.4, rgb=INK, bar=GREEN, bar_h=0.92, z=60))
    A(1, Slam("MUSK HAS ANSWERS", X[1] + 2700, 1500, 420, W(1, "మస్క్") - 0.1, rgb=COOL, z=60))
    # 2: weak links: power and human nature
    dark(2, (255, 90, 90), 0.16)
    A(2, Cutout(film, "KY", X[2] - 2800, 500, 2800, t_in=T[2] + 0.05, par=0.0, rise=300))
    A(2, Slam("LINKS 4 + 5", X[2] + 1700, -1700, 520, T[2] + 0.1, rgb=COOL, z=60))
    A(2, Slam("POWER &", X[2] + 1700, -600, 700, W(2, "పవర్") - 0.15, rgb=LIGHT, z=60))
    A(2, Slam("HUMAN NATURE", X[2] + 1700, 400, 700, W(2, "స్వభావం") - 0.15, rgb=LIGHT, z=60))
    A(2, Slam("WEAK", X[2] + 1700, 1600, 800, W(2, "ఇంజనీర్") - 0.2, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    # 3: the robots aren't the problem; ownership is
    dark(3)
    A(3, Cutout(film, "OB", X[3] - 3000, 500, 1600, t_in=T[3] + 0.05, par=0.0, rise=300))
    A(3, Owner(X[3] - 1600, -1500, 380, W(3, "జేబులోకి") - 0.4))
    A(3, Slam("THE ROBOTS", X[3] + 1800, -1100, 640, T[3] + 0.1, rgb=LIGHT, z=60))
    A(3, Slam("AREN'T THE PROBLEM", X[3] + 1800, -100, 600, W(3, "సమస్య") - 0.1, rgb=LIGHT, z=60))
    A(3, Slam("OWNERSHIP IS", X[3] + 1800, 1100, 800, W(3, "జేబులోకి") - 0.2, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    # 4: possible as tech, unsolved as politics
    dark(4)
    A(4, Cutout(film, "MS", X[4] - 2700, 550, 3500, t_in=T[4] + 0.05, par=0.0, rise=300))
    A(4, Slam("UNIVERSAL HIGH INCOME", X[4] + 1800, -1500, 480, T[4] + 0.1, rgb=COOL, z=60))
    A(4, Slam("TECH: POSSIBLE", X[4] + 1800, -300, 640, W(4, "పాజిబుల్") - 0.2, rgb=INK, bar=GREEN, bar_h=0.92, z=60))
    A(4, Slam("POLITICS: UNSOLVED", X[4] + 1800, 900, 640, W(4, "సాల్వ్") - 0.2, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    # 5: Keynes 1930
    dark(5, OCHRE, 0.16)
    A(5, Slam("1930", X[5] + 1700, -800, 1700, T[5] + 0.05, rgb=OCHRE, z=20, punch=0.2))
    A(5, Cutout(film, "KY", X[5] - 2500, 500, 3200, t_in=T[5] + 0.05, par=0.0, rise=300))
    A(5, Slam("WEALTH: CAME", X[5] + 1700, 800, 560, W(5, "వచ్చింది") - 0.2, rgb=INK, bar=GREEN, bar_h=0.92, z=60))
    A(5, Slam("LEISURE: DIDN'T", X[5] + 1700, 1800, 560, W(5, "రాలేదు") - 0.2, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    # 6: Musk 2026, the same two promises
    dark(6, OCHRE, 0.16)
    A(6, Slam("2026", X[6] - 1700, -800, 1700, T[6] + 0.05, rgb=OCHRE, z=20, punch=0.2))
    A(6, Cutout(film, "MA", X[6] + 2700, 600, 3200, t_in=T[6] + 0.05, par=0.0, rise=300))
    A(6, Slam("SAME TWO PROMISES", X[6] - 1700, 800, 520, T[6] + 0.3, rgb=LIGHT, z=60))
    A(6, Slam("WHO OWNS THE MACHINES?", X[6] - 1700, 1800, 560, W(6, "ఓనర్") - 0.2, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    # 7: final frame: chain with link 4 glowing; who should own them?
    dark(7, (90, 150, 255), 0.3)
    A(7, ChainRow(X[7], -700, 1300, T[7] - 5, cols, [T[7] - 5] * 5, LBL, hot=3, t_hot=T[7]))
    A(7, Cutout(film, "MS", X[7] - 3500, 1300, 2300, t_in=T[7] + 0.05, par=0.0, rise=300))
    A(7, Cutout(film, "OB", X[7] + 3800, 1300, 1000, t_in=T[7] + 0.05, par=0.0, rise=300))
    A(7, Slam("WHO SHOULD OWN THEM?", X[7], -2150, 560, T[7] + 0.1, rgb=LIGHT, z=60))
    A(7, Slam("COMPANIES? GOVERNMENTS? ALL OF US?", X[7], 1300, 400, W(7, "కంపెనీలా") - 0.1, rgb=OCHRE, z=60))
    A(7, Slam("TELL US IN THE COMMENTS", X[7], 2150, 440, W(7, "కామెంట్స్‌లో") - 0.2, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    film.cue("shimmer", W(7, "కామెంట్స్‌లో") - 0.2, 0.4)
    return film
