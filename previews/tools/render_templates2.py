"""Round 2 look-dev: 8 more creator-inspired templates. Same args as render_templates.py."""
import math, random, sys
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageEnhance
import render_templates as R
from render_templates import W, H, F, cover, grade, grain, bottom_shade, top_shade, text, soft_shadow_text, scribble_ellipse, marker_arrow, torn_mask, paper_bg, RED, YEL, INK

M = R.MEDIA


def photo(name):
    return Image.open(f"{M}/{name}").convert("RGB")


def credit_line(im, files, dark=True):
    parts = []
    for f in files:
        c = R.CREDITS.get(f, {})
        parts.append(f"{(c.get('artist') or '').strip()[:30]} / {c.get('license', '')}")
    ImageDraw.Draw(im).text((W - 36, H - 40), ("Photo: " + " · ".join(parts) + " · Wikimedia Commons")[:120],
                            font=F("sans6", 22), fill=(225, 225, 225) if dark else (70, 64, 58), anchor="rs")


# 09 FREEZE INTRO — documentary freeze-frame character intro (Magnates Media / Guy Ritchie-style doc channels)
def t_freeze_intro():
    im = grade(cover(photo("prabhas_0.jpg"), W, H, .5, .25, 1.0), 1.1, 1.0)
    bw = ImageEnhance.Brightness(ImageOps.grayscale(im).convert("RGB")).enhance(0.55)
    # subject stays in colour, world freezes to mono
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).ellipse((150, 260, 960, 1300), fill=255)
    im = Image.composite(im, bw, m.filter(ImageFilter.GaussianBlur(80)))
    d = ImageDraw.Draw(im)
    # freeze bars like a paused frame
    d.rectangle((0, 0, W, 26), fill=YEL); d.rectangle((0, H - 26, W, H), fill=YEL)
    fs = F("anton", 170)
    text(d, (70, 1360), "PRABHAS", fs, fill="white", anchor="ls", stroke=0)
    d.rectangle((70, 1395, 70 + 520, 1465), fill=RED)
    d.text((90, 1430), "పాన్-ఇండియా స్టార్", font=F("te", 50), fill="white", anchor="lm")
    d.text((70, 1530), "ఆయన ప్లేస్ AI తీసుకుంటదా?", font=F("te7", 56), fill=YEL)
    marker_arrow(d, (640, 1320), (690, 1000), "white", 9)
    d.rectangle((70, 150, 86, 200), fill=YEL); d.rectangle((98, 150, 114, 200), fill=YEL)
    d.text((136, 175), "FREEZE", font=F("oswald", 48), fill=YEL, anchor="lm")
    credit_line(im, ["prabhas_0.jpg"])
    R.save(grain(im, 10), "09_freeze_intro")


# 10 SPEC CALLOUTS — leader lines to parts of a real object (MKBHD / Mrwhosetheboss)
def t_spec_callouts():
    im = grade(cover(photo("film_camera_1.jpg"), W, H, .5, .5, 1.0), 1.12, 1.05, 0.9)
    im = top_shade(bottom_shade(im, .7, 200), .25, 180)
    d = ImageDraw.Draw(im)
    pts = [((470, 820), (90, 560), "LENS", "₹ లక్షల్లో"), ((640, 760), (760, 470), "SENSOR", "సినిమా క్వాలిటీ"),
           ((700, 1050), (700, 1330), "CREW", "50+ మంది పని")]
    for (px, py), (lx, ly), lab, te in pts:
        d.ellipse((px - 16, py - 16, px + 16, py + 16), outline="white", width=6)
        d.ellipse((px - 6, py - 6, px + 6, py + 6), fill=YEL)
        elbow = (lx + (170 if lx < px else -10), ly + 40)
        d.line([(px, py), elbow, (lx + (0 if lx < px else 300), ly + 40)], fill="white", width=4)
        text(d, (lx, ly - 30), lab, F("oswald", 80), stroke=4)
        text(d, (lx, ly + 60), te, F("te7", 52), fill=YEL, stroke=4)
    text(d, (W // 2, 230), "ఇదంతా AI కి అవసరం లేదు", F("te", 76), anchor="mm", stroke=6)
    credit_line(im, ["film_camera_1.jpg"])
    R.save(grain(im, 8), "10_spec_callouts")


# 11 TIMELINE SCRUBBER — year ruler sliding under footage (LEMMiNO / ColdFusion)
def t_timeline_scrub():
    im = grade(cover(photo("projector_1.jpg"), W, H, .5, .45, 1.0), 1.12, 0.9)
    im = bottom_shade(im, .5, 230)
    d = ImageDraw.Draw(im)
    y = 1330
    d.line([(0, y), (W, y)], fill=(255, 255, 255), width=3)
    X = lambda yr: 60 + (yr - 1925) * 9.3
    for yr in range(1925, 2035, 5):
        x = X(yr)
        big = yr % 20 == 0
        d.line([(x, y - (60 if big else 28)), (x, y)], fill="white", width=5 if big else 3)
        if big:
            d.text((x, y - 80), str(yr), font=F("oswald4", 44), fill=(220, 220, 220), anchor="ms")
    for yr, lab in ((1931, "1931"), (2026, "2026")):
        x = X(yr)
        col = YEL if yr == 1931 else RED
        d.line([(x, y - 120), (x, y + 20)], fill=col, width=8)
        d.polygon([(x - 26, y + 20), (x + 26, y + 20), (x, y - 14)], fill=col)
        d.text((min(max(x, 130), W - 130), y + 40), lab, font=F("anton", 90), fill=col, anchor="mt")
    d.text((80, 1560), "1931: మొదటి తెలుగు టాకీ", font=F("te", 58), fill="white")
    d.text((80, 1640), "2026: మొదటి AI సినిమా", font=F("te", 58), fill=YEL)
    credit_line(im, ["projector_1.jpg"])
    R.save(grain(im, 12), "11_timeline_scrub")


# 12 MONEY BARS — rupee bars racing over footage (Think School / Finshots)
def t_money_bars():
    im = grade(cover(photo("film_shoot_2.jpg"), W, H, .5, .5, 1.05), 1.1, 1.0, 0.85)
    im = bottom_shade(im, .35, 235)
    d = ImageDraw.Draw(im)
    text(d, (80, 830), "బడ్జెట్", F("te", 110), anchor="ls", stroke=0)
    rows = [("పెద్ద సినిమా", "₹250 కోట్లు", 1.0, "white"), ("AI సినిమా", "₹ ?", 0.08, YEL)]
    y = 950
    for lab, val, frac, col in rows:
        d.text((80, y), lab, font=F("te7", 54), fill="white")
        d.rectangle((80, y + 90, 80 + int(880 * frac), y + 190), fill=col)
        d.text((80 + int(880 * frac) + (24 if frac < .5 else -24), y + 140), val, font=F("te", 64),
               fill=YEL if frac < .5 else INK, anchor="lm" if frac < .5 else "rm")
        y += 300
    d.text((80, 1580), "* బాహుబలి 2 రిపోర్టెడ్ బడ్జెట్", font=F("te7", 34), fill=(200, 200, 200))
    credit_line(im, ["film_shoot_2.jpg"])
    R.save(grain(im, 10), "12_money_bars")


# 13 REDACTED REVEAL — black bars peel off a document (Magnates Media / true-crime docs)
def t_redacted():
    bg = paper_bg()
    d = ImageDraw.Draw(bg)
    ft = F("type", 46)
    d.text((90, 230), "INTERNAL NOTE — FILM PRODUCTION", font=F("type", 40), fill=(140, 30, 30))
    d.line([(90, 290), (W - 90, 290)], fill=INK, width=3)
    lines = ["Lead actor:      NOT REQUIRED", "Dubbing artists:  NOT REQUIRED", "Junior artists:   NOT REQUIRED",
             "Shoot days:       0", "Made with:        AI", "Release:          THEATRES"]
    y = 360
    for i, ln in enumerate(lines):
        d.text((90, y), ln, font=ft, fill=INK)
        bx = d.textbbox((90, y), ln, font=ft)
        k = ln.index(":") + 1
        k += len(ln[k:]) - len(ln[k:].lstrip())
        vx = d.textbbox((90, y), ln[:k], font=ft)[2] - 10
        if i in (0, 1, 2, 3):
            d.rectangle((vx, bx[1] - 8, bx[2] + 12, bx[3] + 10), fill=(12, 12, 12))
        elif i == 4:  # this bar is mid-peel
            d.rectangle((vx + 90, bx[1] - 8, vx + 400, bx[3] + 10), fill=(12, 12, 12))
            scribble_ellipse(d, (vx - 30, bx[1] - 30, vx + 90, bx[3] + 30), RED, 8, 2, 4)
        y += 110
    # stamp
    st = Image.new("RGBA", (560, 170), (0, 0, 0, 0))
    sd = ImageDraw.Draw(st)
    sd.rounded_rectangle((6, 6, 554, 164), 18, outline=(200, 30, 30, 230), width=10)
    sd.text((280, 88), "CONFIRMED", font=F("anton", 110), fill=(200, 30, 30, 230), anchor="mm")
    st = st.rotate(12, expand=True, resample=Image.BICUBIC)
    bg.paste(st, (430, 1080), st)
    d.text((W // 2, H - 420), "ఒక్క మనిషి కూడా లేడు", font=F("te", 82), fill=INK, anchor="mm")
    d.text((W // 2, H - 300), "SAMPLE DOCUMENT FOR PREVIEW", font=F("sans", 24), fill=(130, 120, 110), anchor="mm")
    R.save(grain(bg, 16), "13_redacted_reveal")


# 14 SEARCH TYPE — a question typed into a plain search bar over footage (Indian explainer Shorts)
def t_search_type():
    im = grade(cover(photo("theatre_facade_0.jpg"), W, H, .5, .5, 1.1), 1.08, 1.0, 0.6)
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = 70, 700, W - 70, 830
    d.rounded_rectangle((x0, y0, x1, y1), 65, fill="white")
    d.ellipse((x0 + 45, y0 + 38, x0 + 95, y0 + 88), outline=(120, 120, 120), width=6)
    d.line([(x0 + 88, y0 + 82), (x0 + 108, y0 + 102)], fill=(120, 120, 120), width=7)
    q = "AI సినిమా థియేటర్ లో"
    d.text((x0 + 140, (y0 + y1) // 2), q, font=F("te7", 52), fill=(30, 30, 30), anchor="lm")
    cx = d.textbbox((x0 + 140, (y0 + y1) // 2), q, font=F("te7", 52), anchor="lm")[2] + 8
    d.rectangle((cx, y0 + 34, cx + 5, y1 - 34), fill=(40, 110, 240))
    sug = ["AI సినిమా థియేటర్ లో రిలీజ్ డేట్", "AI సినిమా థియేటర్ లో టికెట్ రేట్", "AI సినిమా థియేటర్ లో హిట్టా ఫ్లాపా"]
    d.rounded_rectangle((x0, y1 + 20, x1, y1 + 20 + 110 * len(sug) + 30), 36, fill=(250, 250, 250))
    for i, s in enumerate(sug):
        yy = y1 + 50 + i * 110
        d.text((x0 + 140, yy + 40), s, font=F("te7", 44), fill=(60, 60, 60), anchor="lm")
        d.ellipse((x0 + 55, yy + 22, x0 + 91, yy + 58), outline=(150, 150, 150), width=4)
    text(d, (W // 2, 360), "అందరూ ఇదే", F("te", 96), anchor="mm", stroke=6)
    text(d, (W // 2, 490), "వెతుకుతున్నరు", F("te", 96), fill=YEL, anchor="mm", stroke=6)
    credit_line(im, ["theatre_facade_0.jpg"])
    R.save(im, "14_search_type")


# 15 RANKED COUNTDOWN — giant outline rank over footage (WatchMojo / Top-5 Shorts)
def t_ranked():
    im = grade(cover(photo("robot_1.jpg"), W, H, .5, .3, 1.0), 1.12, 1.1)
    im = bottom_shade(im, .55, 230)
    d = ImageDraw.Draw(im)
    text(d, (60, 1330), "#3", F("anton", 300), fill=YEL, anchor="ls", stroke=8)
    d.text((420, 1250), "ఉద్యోగం పోయేది:", font=F("te7", 56), fill="white")
    d.text((80, 1450), "డబ్బింగ్ ఆర్టిస్ట్స్", font=F("te", 104), fill=YEL)
    for i in range(5):
        d.rectangle((80 + i * 70, 1620, 80 + i * 70 + 54, 1634), fill=YEL if i == 2 else (120, 120, 120))
    credit_line(im, ["robot_1.jpg"])
    R.save(grain(im, 8), "15_ranked_countdown")


# 16 GRID PICK — 3x3 wall of real photos, one gets picked (MrBeast thumbnails / Ryan Trahan pacing)
def t_grid_pick():
    files = ["chiranjeevi_0.jpg", "prabhas_0.jpg", "ntr_sr_1.jpg", "robot_0.jpg", "robot_2.jpg", "savitri_2.jpg",
             "film_shoot_1.jpg", "servers_2.jpg", "theatre_facade_1.jpg"]
    im = Image.new("RGB", (W, H), (10, 10, 10))
    gw, gh = W // 3, (H - 0) // 3
    pick = 4
    for i, f in enumerate(files):
        r, c = divmod(i, 3)
        t = cover(photo(f), gw - 6, gh - 6, .5, .25)
        if i != pick:
            t = ImageEnhance.Brightness(ImageOps.grayscale(t).convert("RGB")).enhance(0.5)
        im.paste(t, (c * gw + 3, r * gh + 3))
    d = ImageDraw.Draw(im)
    r, c = divmod(pick, 3)
    d.rectangle((c * gw - 4, r * gh - 4, (c + 1) * gw + 4, (r + 1) * gh + 4), outline=RED, width=14)
    text(d, (W // 2, r * gh - 60), "ఇది నటుడు కాదు", F("te", 80), anchor="ms", stroke=7)
    text(d, (W // 2, (r + 1) * gh + 120), "100% AI", F("anton", 120), fill=YEL, anchor="ms", stroke=6)
    d.text((W - 36, H - 40), "Photos: Wikimedia Commons (see credits.json)", font=F("sans6", 22), fill=(200, 200, 200), anchor="rs")
    R.save(im, "16_grid_pick")


ONLY = sys.argv[6:] or None
for fn in [t_freeze_intro, t_spec_callouts, t_timeline_scrub, t_money_bars, t_redacted, t_search_type, t_ranked, t_grid_pick]:
    if ONLY and not any(o in fn.__name__ for o in ONLY):
        continue
    fn()
