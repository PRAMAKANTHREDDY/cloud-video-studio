"""Musk's Free Money, chapter 6: Link 5, life without work (16:9). Same hard-cut style as chapters 2-3:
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
LinkColor = K.LinkColor


def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    T = [-1.0,                        # 0  link 5
         L(1) - 0.05,                 # 1  Keynes 1930 essay page
         L(2) - 0.05,                 # 2  15-hour week
         L(3) - 0.05,                 # 3  first half true: 4-8x richer
         L(4) - 0.05,                 # 4  second half: 15 hours?
         L(5) - 0.05,                 # 5  why: more than the neighbours
         L(6) - 0.05,                 # 6  the free-money experiments
         L(7) - 0.05,                 # 7  Finland
         L(8) - 0.05,                 # 8  US study page (+ line 9 stamp)
         L(10) - 0.05,                # 9  competition moves to what's scarce
         L(11) - 0.05,                # 10 right about machines, wrong about us
         L(12) - 0.05,                # 11 verdict amber -> red
         L(13) - 0.05,                # 12 teaser: the man
         doc.duration + 1]
    film, X, A, dark, page = K.setup(doc, T)

    # 0: link 5 (bright first frame)
    dark(0, (80, 140, 255), 0.36)
    A(0, Glow(X[0], 150, 9000, (110, 165, 255), 0.55))
    A(0, LinkHero(X[0], 150, 5000, -1.0))
    A(0, Slam("LINK 5", X[0], -1750, 800, -0.2, rgb=OCHRE, z=60, punch=0.0))
    A(0, Slam("LIFE WITHOUT WORK?", X[0], 2350, 600, -0.2, rgb=LIGHT, z=60, punch=0.0))
    # 1: Keynes, 1930
    page(1, "THE NATION AND ATHENAEUM", "OCTOBER 1930", "Economic Possibilities for our Grandchildren, by J. M. Keynes",
         "our Grandchildren", W(1, "మనవళ్లకు") - 0.2, "KEYNES, 1930 (ESSAY)", "1930 · THE ECONOMIST'S PROMISE", key="KY", cw=2900, cy=420,
         body="Writing in the depths of the Depression, John Maynard Keynes argued that technical progress and "
              "compound growth would make the developed world four to eight times richer within a hundred years. "
              "The economic problem would be solved, he wrote, and his grandchildren might need to work only about "
              "fifteen hours a week, sharing out what little work remained.")
    # 2: the 15-hour week (number behind Keynes)
    dark(2, OCHRE, 0.16)
    A(2, Slam("15", X[2] + 1500, -300, 3200, W(2, "పదిహేను") - 0.15, rgb=OCHRE, z=20, punch=0.3))
    A(2, Cutout(film, "KY", X[2] - 2500, 500, 3200, t_in=T[2] + 0.05, par=0.0, rise=300))
    A(2, Slam("HOURS OF WORK A WEEK", X[2] + 1500, 1900, 520, W(2, "గంటలు") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    A(2, Slam("KEYNES' PREDICTION", X[2] + 1500, -2150, 420, T[2] + 0.1, rgb=COOL, z=60))
    # 3: first half came true: 4-8x richer
    dark(3, (90, 220, 150), 0.16)
    A(3, PrintX("GF1", X[3] - 2200, -300, 4600, rot=-2, t_in=T[3] + 0.05, pin=False, label="SINCE 1930", sfx=False))
    A(3, Slam("4x - 8x", X[3] + 2700, -700, 1100, W(3, "నాలుగు") - 0.15, rgb=GREEN, z=60, punch=0.3))
    A(3, Slam("RICHER", X[3] + 2700, 500, 700, W(3, "రెట్లు") - 0.1, rgb=LIGHT, z=60))
    A(3, StampX("HALF 1: TRUE", X[3] - 2200, 2050, 420, rot=-4, t_in=T[3] + 0.4, sfx=False, rgb=GREEN))
    # 4: second half: 15 hours?
    dark(4, (255, 90, 90), 0.16)
    A(4, PrintX("TH", X[4] - 2300, -300, 4400, rot=-2, t_in=T[4] + 0.05, pin=False, label="OFFICES, STILL FULL", sfx=False))
    A(4, Slam("15 HOURS?", X[4] + 2700, -400, 900, W(4, "గంటలు") - 0.15, rgb=LIGHT, z=60))
    A(4, StampX("HALF 2: NO", X[4] + 2700, 900, 480, rot=4, t_in=W(4, "జరగలేదు") - 0.1, sfx=False, rgb=CRIMSON))
    # 5: why: not enough, more than others
    dark(5)
    A(5, PrintX("T41", X[5] - 2300, -500, 4200, rot=-2, t_in=T[5] + 0.05, pin=False, label="STATUS", sfx=False))
    A(5, Slam("NOT \"ENOUGH\"", X[5] + 2600, -1300, 600, W(5, "సరిపోయేంత") - 0.15, rgb=COOL, z=60))
    A(5, Slam("MORE THAN OTHERS", X[5] + 2600, -200, 620, W(5, "పక్కవాళ్ల") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    A(5, Slam("NEW PHONE · BIG HOUSE · STATUS", X[5] + 600, 2100, 440, W(5, "ఫోన్") - 0.1, rgb=LIGHT, z=60))
    # 6: the free-money experiments
    dark(6)
    A(6, PrintX("DA", X[6] - 1200, -200, 5000, rot=-2, t_in=T[6] - 0.01, pin=False, label=None, sfx=False))
    A(6, Slam("FREE MONEY TESTS", X[6] - 1200, 2200, 620, T[6] + 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    A(6, Cutout(film, "OB", X[6] + 3400, 600, 1300, t_in=T[6] + 0.05, par=0.0, rise=300))
    # 7: Finland
    dark(7, (120, 200, 255), 0.2)
    A(7, PrintX("HEL", X[7] - 2200, -300, 4600, rot=-2, t_in=T[7] + 0.05, pin=False, label="HELSINKI · FINLAND", sfx=False))
    A(7, Slam("2,000 JOBLESS", X[7] + 2700, -1300, 560, W(7, "రెండు") - 0.15, rgb=LIGHT, z=60))
    A(7, Slam("560 EUROS / MONTH", X[7] + 2700, -200, 560, W(7, "ఐదు") - 0.15, rgb=OCHRE, z=60))
    A(7, StampX("WELLBEING UP", X[7] + 2700, 1100, 460, rot=-4, t_in=W(7, "సంతోషం") - 0.1, sfx=False, rgb=GREEN))
    A(7, Slam("FINLAND · 2017-18", X[7], -2150, 460, T[7] + 0.05, rgb=COOL, z=60))
    # 8: the biggest US study (lines 8-9)
    page(8, "ROUTE FIFTY", "JULY 2024", "Results of the biggest study on guaranteed income are finally in",
         "biggest study", T[8] + 0.8, "ROUTE FIFTY (OPENRESEARCH STUDY)", "USA · $1,000 A MONTH · 3 YEARS", photo="DA", photo_label="$1,000 / MONTH",
         body="In the largest guaranteed-income study in the United States, run by OpenResearch, participants received "
              "1,000 dollars a month for three years. They worked about 1.3 fewer hours a week than the control group. "
              "Researchers found early improvements in stress and food security, but no lasting effect on physical or "
              "mental health by the end of the study.")
    A(8, StampX("-1.3 HRS / WEEK", X[8] - 2350, 2150, 380, rot=-4, t_in=W(8, "గంటంబావు") - 0.2, sfx=False, rgb=OCHRE))
    A(8, StampX("NO LASTING HEALTH GAIN", X[8] + 2150, 2350, 300, rot=3, t_in=W(9, "శాశ్వతమైన") - 0.2, sfx=False, rgb=CRIMSON))
    # 9: competition moves to what's scarce
    dark(9)
    A(9, Slam("COMPETITION MOVES TO WHAT'S SCARCE", X[9], -2150, 440, T[9] + 0.05, rgb=OCHRE, z=60))
    A(9, PrintX("PK", X[9] - 2900, 0, 2700, rot=-2, t_in=W(10, "భూమి") - 0.9, pin=False, label="LAND", sfx=False))
    A(9, PrintX("T41", X[9], 0, 2700, rot=2, t_in=W(10, "స్టేటస్") - 0.6, pin=False, label="STATUS", sfx=False))
    A(9, PrintX("TH", X[9] + 2900, 0, 2700, rot=-1, t_in=W(10, "అటెన్షన్") - 0.4, pin=False, label="ATTENTION", sfx=False))
    A(9, Slam("SAME CHECK FOR ALL", X[9], 2150, 520, T[9] + 0.3, rgb=LIGHT, z=60))
    # 10: right about machines, wrong about us
    dark(10, OCHRE, 0.16)
    A(10, Cutout(film, "KY", X[10] - 2800, 500, 3000, t_in=T[10] + 0.05, par=0.0, rise=300))
    A(10, Cutout(film, "OB", X[10] + 3500, 600, 1200, t_in=T[10] + 0.05, par=0.0, rise=300))
    A(10, Slam("MACHINES: RIGHT", X[10] + 700, -700, 600, T[10] + 0.2, rgb=INK, bar=GREEN, bar_h=0.92, z=60))
    A(10, Slam("US: WRONG", X[10] + 700, 500, 600, W(11, "మనుషుల") - 0.1, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    # 11: verdict amber -> red
    A(11, Glow(X[11], 0, 7600, CRIMSON, 0.18))
    A(11, LinkColor(X[11], 200, 4200, T[11], AMBER, W(12, "అంబర్") - 0.1, rgb2=CRIMSON, t_col2=W(12, "రెడ్") - 0.1))
    A(11, Slam("LINK 5 VERDICT", X[11], -1850, 620, T[11] + 0.1, rgb=LIGHT, z=60))
    A(11, Slam("AMBER -> RED", X[11], 2150, 560, W(12, "అంబర్") - 0.1, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    film.cue("stamp", W(12, "రెడ్") - 0.1, 0.6)
    # 12: the man behind the promise
    dark(12)
    A(12, Cutout(film, "MS", X[12] + 2400, 550, 3600, t_in=T[12] + 0.05, par=0.0, rise=300))
    A(12, Slam("ONE LAST QUESTION", X[12] - 1800, -800, 560, T[12] + 0.1, rgb=COOL, z=60))
    A(12, Slam("CAN WE TRUST HIM?", X[12] - 1800, 400, 640, W(13, "నమ్మొచ్చు") - 0.6, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    return film
