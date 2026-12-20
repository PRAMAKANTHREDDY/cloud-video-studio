"""Musk's Free Money, chapter 5: Link 4, who owns the robots (16:9). Same hard-cut style as chapters 2-3:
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
Owner, LinkColor, Flow = C1.Owner, K.LinkColor, K.Flow


def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    T = [-1.0,                        # 0  link 4
         L(1) - 0.05,                 # 1  today: company -> salary -> you
         L(2) - 0.05,                 # 2  robots: the pipe snaps, money to the owner
         L(3) - 0.05,                 # 3  Fortune page: "you just rent them"
         W(3, "దానికి") - 0.1,         # 4  the answer, big
         L(4) - 0.05,                 # 5  rent = paying the owner
         L(5) - 0.05,                 # 6  the fix? from AI bosses
         L(6) - 0.05,                 # 7  Altman page: American Equity Fund
         L(7) - 0.05,                 # 8  $13,500 a year
         L(8) - 0.05,                 # 9  Amodei: 3 % token tax
         L(9) - 0.05,                 # 10 Alaska, since 1982
         L(10) - 0.05,                # 11 $2,000 a person, jobs: no drop
         L(11) - 0.05,                # 12 ownership, not charity
         L(12) - 0.05,                # 13 Khosla page
         L(13) - 0.05,                # 14 federal = USA
         L(14) - 0.05,                # 15 India IT: 56 lakh jobs, 7 % of GDP
         L(15) - 0.05,                # 16 jobs ours, profits theirs
         L(16) - 0.05,                # 17 verdict red
         L(17) - 0.05,                # 18 suppose it's solved: money for all, no work
         W(17, "తొంభై") - 0.2,         # 19 Keynes teaser
         doc.duration + 1]
    film, X, A, dark, page = K.setup(doc, T)

    # 0: link 4 (bright first frame)
    dark(0, (80, 140, 255), 0.36)
    A(0, Glow(X[0], 150, 9000, (110, 165, 255), 0.55))
    A(0, LinkHero(X[0], 150, 5000, -1.0))
    A(0, Slam("LINK 4", X[0], -1750, 800, -0.2, rgb=OCHRE, z=60, punch=0.0))
    A(0, Slam("WHO OWNS THE ROBOTS?", X[0], 2350, 600, -0.2, rgb=LIGHT, z=60, punch=0.0))
    # 1: today: company -> salary -> you
    dark(1)
    A(1, Slam("TODAY", X[1], -2150, 480, T[1] + 0.05, rgb=COOL, z=60))
    A(1, PrintX("GF1", X[1] - 3300, -900, 2600, rot=-2, t_in=T[1] + 0.1, pin=False, label="COMPANY", sfx=False))
    A(1, PrintX("TH", X[1] + 3300, -900, 2600, rot=2, t_in=W(1, "జేబులోకి") - 0.4, pin=False, label="WORKERS", sfx=False))
    A(1, Flow(X[1], 1000, 6600, T[1] + 0.3))
    # 2: robots: the pipe snaps, money to the owner
    dark(2, (255, 90, 90), 0.16)
    A(2, Flow(X[2] + 600, 1300, 6200, T[2] - 3, t_cut=W(2, "కట్") - 0.1, labels=("COMPANY", "SALARY", "YOU")))
    A(2, Cutout(film, "OB", X[2] - 3700, 500, 1300, t_in=T[2] + 0.05, par=0.0, rise=300))
    A(2, Slam("ROBOT DOES THE JOB", X[2] + 600, -2150, 460, T[2] + 0.05, rgb=LIGHT, z=60))
    film.cue("impact", W(2, "కట్") - 0.1, 0.4)
    # 3: Fortune, Dec 2026: "you just rent them"
    page(3, "FORTUNE", "DECEMBER 9, 2026", "Elon Musk says a universal 'epic' income is five to 10 years away",
         "universal 'epic' income", T[3] + 0.8, "FORTUNE", "THIS MONTH · THE INTERVIEW", key="MS", cw=3300, cy=420,
         body="Asked how ordinary people would keep their buying power once robots do most of the work, Elon Musk said "
              "people would not need to own the robots: you just rent them. He repeated that a universal income could "
              "arrive in five or at most 10 years, and that in the future wealth would be measured in energy and mass.")
    # 4: the answer, big, behind Musk
    dark(4)
    A(4, Slam("\"YOU JUST", X[4] - 800, -800, 1000, T[4] + 0.05, rgb=OCHRE, z=20))
    A(4, Slam("RENT THEM\"", X[4] - 800, 500, 1000, W(3, "అద్దెకు") - 0.1, rgb=OCHRE, z=20))
    A(4, Cutout(film, "MS", X[4] + 2600, 600, 3600, t_in=T[4] + 0.05, par=0.0, rise=300))
    A(4, Slam("MUSK · DEC 2026", X[4] - 800, 2050, 360, T[4] + 0.2, rgb=COOL, z=60))
    # 5: rent = paying the owner every month
    dark(5)
    A(5, Cutout(film, "OB", X[5] - 2900, 450, 1600, t_in=T[5] + 0.05, par=0.0, rise=300))
    A(5, Owner(X[5] - 1500, -1500, 380, T[5] + 0.3))
    A(5, Slam("RENT =", X[5] + 2000, -1000, 640, W(4, "అద్దె") - 0.1, rgb=LIGHT, z=60))
    A(5, Slam("PAY THE OWNER", X[5] + 2000, 100, 640, W(4, "ఓనర్‌కి") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    A(5, Slam("EVERY MONTH", X[5] + 2000, 1100, 460, W(4, "నెలా") - 0.1, rgb=COOL, z=60))
    # 6: the fix? from the AI bosses themselves
    dark(6)
    A(6, Cutout(film, "SA", X[6] - 2300, 500, 3300, t_in=T[6] + 0.05, par=0.0, rise=300))
    A(6, Cutout(film, "AM", X[6] + 2300, 500, 3300, t_in=T[6] + 0.25, par=0.0, rise=300))
    A(6, Slam("THE FIX?", X[6], -2100, 560, T[6] + 0.05, rgb=OCHRE, z=60))
    A(6, Slam("FROM THE AI BOSSES", X[6], 2300, 520, W(5, "బాసులే") - 0.3, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    # 7: Altman's 2021 essay
    page(7, "MOORE'S LAW FOR EVERYTHING", "SAM ALTMAN · MARCH 2021", "Tax companies and land, pay every citizen from an American Equity Fund",
         "American Equity Fund", W(6, "ఈక్విటీ") - 0.2, "MOORES.SAMALTMAN.COM", "2021 · OPENAI CEO'S PLAN", key="SA", cw=3200, cy=400,
         body="OpenAI's chief executive proposed an annual tax of 2.5 percent of the market value of large companies, "
              "paid in shares, and 2.5 percent of the value of privately held land. The money would go into an American "
              "Equity Fund that pays a dividend to every adult citizen, so that everyone owns a slice of the growth.")
    A(7, StampX("2.5% + 2.5%", X[7] - 2350, 2200, 400, rot=-4, t_in=W(6, "భూమి") - 0.1, sfx=False, rgb=CRIMSON))
    # 8: $13,500 a year (number behind Altman)
    dark(8, OCHRE, 0.16)
    A(8, Slam("$13,500", X[8] - 1000, -300, 1600, W(7, "పదమూడు") - 0.15, rgb=OCHRE, z=20, punch=0.3))
    A(8, Cutout(film, "SA", X[8] + 2900, 600, 3200, t_in=T[8] + 0.05, par=0.0, rise=300))
    A(8, Slam("PER US ADULT · PER YEAR", X[8] - 1000, 1200, 460, T[8] + 0.3, rgb=LIGHT, z=60))
    A(8, Slam("ALTMAN'S ESTIMATE", X[8] - 1000, -2100, 400, T[8] + 0.1, rgb=COOL, z=60))
    # 9: Amodei: 3 % token tax
    dark(9)
    A(9, Slam("3%", X[9] + 1700, -400, 2200, W(8, "మూడు") - 0.15, rgb=OCHRE, z=20, punch=0.3))
    A(9, Cutout(film, "AM", X[9] - 2700, 600, 3400, t_in=T[9] + 0.05, par=0.0, rise=300))
    A(9, Slam("TOKEN TAX", X[9] + 1700, 1500, 640, W(8, "టోకెన్") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    A(9, Slam("ANTHROPIC CEO", X[9] + 1700, -2150, 420, T[9] + 0.1, rgb=COOL, z=60))
    # 10: Alaska, since 1982
    dark(10, (120, 200, 255), 0.2)
    A(10, PrintX("AK", X[10] - 1600, -100, 5600, rot=-1.5, t_in=T[10] + 0.05, pin=False, label="ALASKA OIL PIPELINE", sfx=False))
    A(10, Slam("ALASKA", X[10] + 3300, -700, 760, W(9, "అలాస్కా") - 0.15, rgb=LIGHT, z=60))
    A(10, Slam("SINCE 1982", X[10] + 3300, 400, 480, W(9, "అలాస్కా") + 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    # 11: ~$2,000 each, kids too; jobs did not drop
    dark(11, (120, 200, 255), 0.2)
    A(11, PrintX("AK", X[11] + 2400, -200, 4200, rot=2, t_in=T[11] - 0.01, pin=False, label="OIL BELONGS TO THE PEOPLE", sfx=False))
    A(11, Slam("~$2,000", X[11] - 2300, -700, 1300, W(10, "రెండు") - 0.15, rgb=OCHRE, z=60, punch=0.3))
    A(11, Slam("EVERY PERSON · EVERY YEAR", X[11] - 2300, 500, 400, W(10, "పిల్లలకు") - 0.1, rgb=LIGHT, z=60))
    A(11, StampX("JOBS: NO DROP", X[11] - 2300, 1700, 420, rot=-4, t_in=W(10, "ఉద్యోగాలు") - 0.1, sfx=False, rgb=GREEN))
    # 12: ownership, not charity
    dark(12)
    A(12, PrintX("AK", X[12] - 2500, -300, 3700, rot=-2, t_in=T[12] + 0.05, pin=False, label="OWNED BY THE PEOPLE", sfx=False))
    A(12, PrintX("DA", X[12] + 2500, -300, 3700, rot=2, t_in=W(11, "ఛారిటీ") - 0.2, pin=False, label="A HANDOUT", sfx=False))
    A(12, Slam("OWNERSHIP", X[12] - 2500, 1700, 620, W(11, "ఓనర్లుగా") - 0.1, rgb=INK, bar=GREEN, bar_h=0.92, z=60))
    A(12, Slam("NOT CHARITY", X[12] + 2500, 1700, 620, W(11, "ఛారిటీ") - 0.1, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    A(12, Slam("THE SECRET", X[12], -2150, 480, T[12] + 0.05, rgb=OCHRE, z=60))
    # 13: Khosla: only if the politics permits
    page(13, "FORTUNE", "JULY 27, 2026", "Musk says money won't matter by 2036. Vinod Khosla: only if the politics permits",
         "only if the politics permits", W(12, "పాలిటిక్స్") - 0.3, "FORTUNE", "THE CATCH", key="KH", cw=2700, cy=350,
         body="Elon Musk predicted that by 2036 money may no longer matter because AI and robots will make goods "
              "abundant. Investor Vinod Khosla agreed that a deflationary, abundant economy is possible, but only if "
              "the politics permits it; otherwise, he warned, a small elite could end up with most of the gains.")
    # 14: federal = USA
    dark(14)
    A(14, PrintX("FED", X[14] - 2300, -300, 4600, rot=-2, t_in=T[14] + 0.05, pin=False, label="WASHINGTON", sfx=False))
    A(14, Slam("\"FEDERAL\"", X[14] + 2700, -700, 640, W(13, "ఫెడరల్") - 0.1, rgb=LIGHT, z=60))
    A(14, Slam("= USA", X[14] + 2700, 400, 900, W(13, "అమెరికా") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    A(14, Slam("NOW, US", X[14], -2150, 460, T[14] + 0.05, rgb=COOL, z=60))
    # 15: India IT: 56 lakh+ jobs, 7 %+ of GDP
    dark(15, (255, 190, 90), 0.18)
    A(15, PrintX("TH", X[15] - 2300, -200, 4600, rot=-2, t_in=T[15] + 0.05, pin=False, label="TCS · HYDERABAD", sfx=False))
    A(15, Slam("56 LAKH+", X[15] + 2700, -800, 900, W(14, "యాభై") - 0.15, rgb=OCHRE, z=60, punch=0.3))
    A(15, Slam("INDIAN IT JOBS", X[15] + 2700, 200, 460, W(14, "యాభై") + 0.2, rgb=LIGHT, z=60))
    A(15, Slam("7%+ OF GDP", X[15] + 2700, 1200, 560, W(14, "ఏడు") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    # 16: jobs lost: ours; profits: theirs; who pays the Indian worker?
    dark(16, (255, 90, 90), 0.16)
    A(16, PrintX("TH", X[16] - 2500, -500, 3600, rot=-2, t_in=T[16] + 0.05, pin=False, label="JOBS LOST: OURS", sfx=False))
    A(16, PrintX("GF1", X[16] + 2500, -500, 3600, rot=2, t_in=W(15, "లాభాలు") - 0.2, pin=False, label="PROFITS: THEIRS", sfx=False))
    A(16, Slam("WHO PAYS THE INDIAN WORKER?", X[16], 2100, 500, W(15, "ఇండియన్") - 0.1, rgb=INK, bar=CRIMSON, bar_h=0.92, z=60))
    # 17: verdict red (the one intense hit of the video)
    A(17, Glow(X[17], 0, 7600, CRIMSON, 0.2))
    A(17, LinkColor(X[17], 200, 4200, T[17], CRIMSON, W(16, "రెడ్") - 0.1))
    A(17, Slam("LINK 4 VERDICT: RED", X[17], -1850, 600, T[17] + 0.1, rgb=LIGHT, z=60))
    A(17, StampX("NO COUNTRY HAS AN ANSWER", X[17], 2100, 380, rot=-3, t_in=W(16, "దేశం") - 0.1, sfx=False, rgb=CRIMSON))
    film.cue("boom", W(16, "రెడ్") - 0.1, 0.7)
    # 18: suppose it's solved
    dark(18)
    A(18, PrintX("DA", X[18] - 2300, -300, 4000, rot=-3, t_in=T[18] + 0.05, pin=False, label="MONEY FOR ALL", sfx=False))
    A(18, Cutout(film, "OB", X[18] + 3200, 500, 1500, t_in=T[18] + 0.1, par=0.0, rise=300))
    A(18, Slam("SUPPOSE IT'S SOLVED", X[18], -2150, 480, T[18] + 0.05, rgb=COOL, z=60))
    A(18, Slam("NO NEED TO WORK", X[18] - 2300, 2050, 520, W(17, "అవసరం") - 0.1, rgb=LIGHT, z=60))
    A(18, Slam("HAPPY?", X[18] + 800, 0, 1000, W(17, "హ్యాపీగా") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    # 19: Keynes teaser
    dark(19, OCHRE, 0.16)
    A(19, Slam("96 YEARS AGO", X[19] + 1800, -900, 760, T[19] + 0.05, rgb=OCHRE, z=60))
    A(19, Cutout(film, "KY", X[19] - 2600, 500, 3000, t_in=T[19] + 0.05, par=0.0, rise=300))
    A(19, Slam("ONE MAN ANSWERED", X[19] + 1800, 400, 560, W(17, "ఒకాయన") - 0.1, rgb=INK, bar=OCHRE, bar_h=0.92, z=60))
    return film
