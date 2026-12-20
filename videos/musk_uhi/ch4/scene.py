"""Musk's Free Money, chapter 4: Link 3, checks without inflation (16:9). Same hard-cut style as chapters 2-3:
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
    T = [-1.0,                        # 0  link 3
         W(0, "మస్క్") - 0.1,          # 1  Musk: checks, prices won't rise
         W(0, "రోబోట్లు") - 0.1,       # 2  robots make more goods than new money
         L(1) - 0.05,                 # 3  textbook rule: money and goods grow together
         L(2) - 0.05,                 # 4  Kenya: 10,500 families, $1,000
         W(2, "అంటే") - 0.1,           # 5  15 % of the local economy
         L(3) - 0.05,                 # 6  Econometrica page: minimal inflation
         L(4) - 0.05,                 # 7  USA tried it: covid checks
         L(5) - 0.05,                 # 8  SF Fed page: +3 points
         L(6) - 0.05,                 # 9  bars: USA 4 %+ vs others 2.5 %
         L(7) - 0.05,                 # 10 Kenya worked, USA failed: why?
         L(8) - 0.05,                 # 11 reason 1: timing
         L(9) - 0.05,                 # 12 reason 2: money chases what's scarce
         L(10) - 0.05,                # 13 tax whom?
         L(11) - 0.05,                # 14 robots -> owners
         L(12) - 0.05,                # 15 verdict amber
         L(13) - 0.05,                # 16 link 4 teaser
         doc.duration + 1]
    film, X, A, dark, page = K.setup(doc, T)

    # 0: link 3 (bright first frame)
    dark(0, (80, 140, 255), 0.36)
    A(0, Glow(X[0], 150, 9000, (110, 165, 255), 0.55))
    A(0, LinkHero(X[0], 150, 5000, -1.0))
    A(0, Slam("LINK 3", X[0], -1750, 800, -0.2, rgb=OCHRE, z=60, punch=0.0))
    A(0, Slam("CHECKS WITHOUT INFLATION?", X[0], 2350, 540, -0.2, rgb=LIGHT, z=60, punch=0.0))
    # 1: Musk: government checks, prices won't rise
    dark(1)
    A(1, Cutout(film, "MS", X[1] - 2700, 550, 3600, t_in=T[1] + 0.05, par=0.0, rise=300))
    A(1, Check(X[1] + 2200, -500, 4200, -3, T[1] + 0.1))
    A(1, Slam("PRICES WON'T RISE", X[1] + 2200, 1700, 520, W(0, "పెరగవు") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    A(1, Slam("MUSK'S LOGIC", X[1] + 2200, -2100, 400, T[1] + 0.1, rgb=COOL, z=60))
    # 2: robots make more than the new money
    dark(2)
    A(2, PrintX("GF1", X[2] - 1900, -300, 5000, rot=-1.5, t_in=T[2], pin=False, label=None, sfx=False))
    A(2, Cutout(film, "OB", X[2] + 3300, 550, 1500, t_in=T[2] + 0.05, par=0.0, rise=300))
    A(2, Slam("GOODS > NEW MONEY", X[2] - 1900, 2250, 560, T[2] + 0.15, rgb=LIGHT, z=60))
    # 3: textbook rule: money and goods grow together, prices stay flat
    dark(3)
    A(3, PrintX("DA", X[3] - 3000, -200, 3300, rot=-3, t_in=T[3] + 0.05, pin=False, label="NEW MONEY", sfx=False))
    A(3, Bar(X[3] + 300, 1500, 1300, 2600, T[3] + 0.3, OCHRE, "MONEY", dur=1.4))
    A(3, Bar(X[3] + 2100, 1500, 1300, 2600, T[3] + 0.5, GREEN, "GOODS", dur=1.4))
    A(3, Slam("TEXTBOOK RULE", X[3] + 1200, -2050, 460, T[3] + 0.05, rgb=COOL, z=60))
    A(3, Slam("PRICES STABLE", X[3] - 3000, 1900, 480, W(1, "స్టేబుల్‌గా") - 0.1, rgb=INK, bar=GREEN, bar_h=0.92, z=60))
    # 4: Kenya: 10,500 families, ~$1,000 each
    dark(4, (255, 190, 90), 0.18)
    A(4, PrintX("KE", X[4] - 2200, -100, 4600, rot=-2, t_in=T[4] + 0.05, pin=False, label="KENYA", sfx=False))
    A(4, Slam("10,500", X[4] + 2700, -900, 1100, W(2, "పది") - 0.1, rgb=LIGHT, z=60))
    A(4, Slam("POOR FAMILIES", X[4] + 2700, 100, 420, W(2, "పది") + 0.2, rgb=COOL, z=60))
    A(4, Slam("~$1,000 EACH", X[4] + 2700, 1300, 560, W(2, "వెయ్యి") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    # 5: 15 % of the local economy in one go
    dark(5, (255, 190, 90), 0.18)
    A(5, PrintX("KE", X[5] + 2600, 0, 3800, rot=2, t_in=T[5], pin=False, label="KENYA", sfx=False))
    A(5, Slam("15%+", X[5] - 2000, -300, 1500, T[5] + 0.15, rgb=OCHRE, z=60, punch=0.4))
    A(5, Slam("OF THE LOCAL ECONOMY", X[5] - 2000, 1100, 430, T[5] + 0.3, rgb=LIGHT, z=60))
    A(5, Slam("IN ONE GO", X[5] - 2000, 1800, 380, W(2, "ఒక్కసారిగా") - 0.1, rgb=COOL, z=60))
    film.cue("impact", T[5] + 0.15, 0.45)
    # 6: the study: minimal inflation (real paper title)
    page(6, "ECONOMETRICA", "NOVEMBER 2022", "General Equilibrium Effects of Cash Transfers: Experimental Evidence from Kenya",
         "Cash Transfers", T[6] + 0.8, "ECONOMETRICA (EGGER ET AL.)", "KENYA · PRICES BARELY MOVED",
         photo="KE", photo_label="LOCAL SHOPS",
         body="Researchers gave one-time transfers of about 1,000 dollars to more than 10,500 poor households in rural "
              "Kenya, an injection worth over 15 percent of local GDP. Local businesses saw a large rise in sales, "
              "and output rose to meet the new demand. Price effects were small: overall local inflation was about "
              "one percent, far below what many economists had feared.")
    A(6, StampX("MINIMAL INFLATION", X[6] - 2350, 2250, 330, rot=-4, t_in=W(3, "పెరగలేదు") - 0.2, sfx=False, rgb=GREEN))
    # 7: USA already tried it, far bigger: covid checks
    dark(7)
    A(7, PrintX("FED", X[7] - 2300, -200, 4700, rot=-2, t_in=T[7] + 0.05, pin=False, label="WASHINGTON", sfx=False))
    A(7, Check(X[7] + 2800, 300, 3600, 4, T[7] + 0.4))
    A(7, Slam("USA TRIED IT", X[7] + 2700, -2000, 520, T[7] + 0.1, rgb=COOL, z=60))
    A(7, Slam("COVID CHECKS · 2020-21", X[7] - 2300, 2300, 460, W(4, "కోవిడ్") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    # 8: San Francisco Fed: +3 points
    page(8, "FRBSF", "MARCH 2022", "Why Is U.S. Inflation Higher than in Other Countries?",
         "Inflation Higher", W(5, "ఇన్‌ఫ్లేషన్") - 0.3, "FEDERAL RESERVE BANK OF SAN FRANCISCO", "THE US EXPERIMENT",
         photo="FED", photo_label="FEDERAL RESERVE",
         body="Economists at the San Francisco Fed estimate that the large fiscal support measures passed during the "
              "pandemic may have raised US inflation by about 3 percentage points by the end of 2021. Core inflation "
              "in the United States climbed above 4 percent, while in comparable economies that spent less it stayed "
              "near 2.5 percent.")
    A(8, StampX("+3 POINTS", X[8] - 2350, 2150, 380, rot=-4, t_in=W(5, "మూడు") - 0.1, sfx=False, rgb=CRIMSON))
    # 9: bars: USA vs others
    dark(9)
    A(9, PrintX("FED", X[9] - 3300, -500, 2800, rot=-3, t_in=T[9] + 0.05, pin=False, label="US CHECKS", sfx=False))
    A(9, Bar(X[9] + 200, 1600, 1500, 3000, W(6, "నాలుగు") - 0.2, CRIMSON, "USA", dur=0.9))
    A(9, Slam("4%+", X[9] + 200, -1700, 640, W(6, "నాలుగు") + 0.2, rgb=CRIMSON, z=60))
    A(9, Bar(X[9] + 2600, 1600, 1500, 1900, W(6, "రెండున్నర") - 0.2, COOL, "OTHERS", dur=0.9))
    A(9, Slam("~2.5%", X[9] + 2600, -600, 560, W(6, "రెండున్నర") + 0.2, rgb=COOL, z=60))
    A(9, Slam("CORE INFLATION", X[9] - 3300, 1700, 400, T[9] + 0.1, rgb=LIGHT, z=60))
    # 10: Kenya worked, USA failed: why?
    dark(10)
    A(10, PrintX("KE", X[10] - 2400, -300, 3800, rot=-2, t_in=T[10] + 0.05, pin=False, label="KENYA", sfx=False))
    A(10, PrintX("FED", X[10] + 2400, -300, 3800, rot=2, t_in=W(7, "అమెరికాలో") - 0.15, pin=False, label="USA", sfx=False))
    A(10, Slam("WORKED", X[10] - 2400, 1750, 520, T[10] + 0.4, rgb=INK, bar=GREEN, bar_h=0.92, z=60))
    A(10, Slam("FAILED", X[10] + 2400, 1750, 520, W(7, "ఫెయిల్") - 0.1, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    A(10, Slam("WHY? 2 REASONS", X[10], -2150, 480, W(7, "రెండు") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    # 11: reason 1, timing
    dark(11)
    A(11, Check(X[11] - 2500, -400, 3600, -3, T[11] + 0.05))
    A(11, Slam("CHECK: OVERNIGHT", X[11] - 2500, 1500, 440, W(8, "రాత్రిలో") - 0.1, rgb=LIGHT, z=60))
    A(11, PrintX("GF1", X[11] + 2500, -400, 3800, rot=2, t_in=W(8, "ఫ్యాక్టరీలు") - 0.2, pin=False, label=None, sfx=False))
    A(11, Slam("FACTORIES: YEARS", X[11] + 2500, 1500, 440, W(8, "సంవత్సరాలు") - 0.1, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    A(11, Slam("1 · TIMING", X[11], -2100, 480, T[11] + 0.05, rgb=OCHRE, z=60))
    # 12: reason 2, money chases what is scarce
    dark(12)
    A(12, Slam("2 · MONEY CHASES WHAT'S SCARCE", X[12], -2100, 440, T[12] + 0.05, rgb=OCHRE, z=60))
    A(12, Check(X[12] - 3500, 300, 2400, -3, T[12] + 0.1))
    A(12, Arrow((X[12] - 2250, 300), (X[12] - 2050, 300), T[12] + 0.3, rgb=CRIMSON))
    A(12, PrintX("PK", X[12] - 950, 200, 2000, rot=-2, t_in=T[12] + 0.5, pin=False, label="LAND", sfx=False))
    A(12, PrintX("TH", X[12] + 1300, 200, 2000, rot=2, t_in=T[12] + 0.8, pin=False, label="HOMES", sfx=False))
    A(12, PrintX("PY", X[12] + 3550, 200, 2000, rot=-1, t_in=T[12] + 1.1, pin=False, label="POWER", sfx=False))
    A(12, Slam("PRICES RISE HERE", X[12] + 1300, 2050, 520, W(9, "భూమి") - 0.2, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    # 13: tax? whom?
    dark(13)
    A(13, PrintX("GF1", X[13] - 2200, -300, 4400, rot=-1.5, t_in=T[13] + 0.05, pin=False, label="NO WORKERS", sfx=False))
    A(13, Cutout(film, "OB", X[13] - 600, 650, 1400, t_in=T[13] + 0.1, par=0.0, rise=300))
    A(13, Slam("\"JUST TAX IT\"", X[13] + 2600, -900, 520, W(10, "టాక్స్") - 0.1, rgb=COOL, z=60))
    A(13, Slam("TAX WHOM?", X[13] + 2600, 500, 900, W(10, "ఇన్కమ్") - 0.2, rgb=CRIMSON, z=60, punch=0.3))
    # 14: only the robots are left, so their owners
    dark(14)
    A(14, Cutout(film, "OB", X[14] - 2600, 500, 1700, t_in=T[14] + 0.05, par=0.0, rise=300))
    A(14, Slam("ROBOTS", X[14] + 1800, -700, 900, T[14] + 0.1, rgb=LIGHT, z=60))
    A(14, Slam("= THEIR OWNERS", X[14] + 1800, 600, 620, W(11, "ఓనర్లు") - 0.15, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    # 15: verdict amber
    A(15, Glow(X[15], 0, 7600, AMBER, 0.18))
    A(15, LinkHero(X[15], 200, 4200, T[15], t_amber=W(12, "అంబర్") - 0.1))
    A(15, Slam("LINK 3 VERDICT: AMBER", X[15], -1850, 560, T[15] + 0.1, rgb=LIGHT, z=60))
    A(15, Slam("TVs: RIGHT", X[15] - 2100, 2150, 520, W(12, "కరెక్ట్") - 0.1, rgb=INK, bar=GREEN, bar_h=0.92, z=60))
    A(15, Slam("RENT: WRONG", X[15] + 2100, 2150, 520, W(12, "తప్పు") - 0.1, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    film.cue("stamp", W(12, "అంబర్") - 0.1, 0.6)
    # 16: link 4 teaser
    dark(16, (255, 90, 90), 0.18)
    A(16, Cutout(film, "OB", X[16] + 2900, 500, 1600, t_in=T[16] + 0.05, par=0.0, rise=300))
    A(16, Slam("LINK 4", X[16] - 1300, -1900, 620, T[16] + 0.05, rgb=OCHRE, z=60))
    A(16, Slam("THE QUESTION", X[16] - 1300, -600, 520, T[16] + 0.1, rgb=COOL, z=60))
    A(16, Slam("MUSK NEVER ANSWERED", X[16] - 1300, 300, 560, W(13, "మస్క్") - 0.1, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    return film
