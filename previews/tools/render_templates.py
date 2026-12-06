"""Render 1080x1920 preview frames for the pro creator-style Short templates.

Usage: python3 render_templates.py MEDIA_DIR FONT_DIR MAP_JSON PAPER_PNG OUT_DIR
Pure PIL so it runs anywhere. These are look-development stills, not the production engine.
"""
import json, math, os, random, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps, ImageChops, ImageEnhance

MEDIA, FONTS, MAPJ, PAPER, OUT = sys.argv[1:6]
os.makedirs(OUT, exist_ok=True)
W, H = 1080, 1920
CREDITS = json.load(open(os.path.join(MEDIA, "credits.json")))
PICK = json.load(open(os.path.join(os.path.dirname(__file__), "picks.json")))
RED = (230, 36, 41)
YEL = (255, 214, 0)
INK = (24, 22, 20)


def F(name, size):
    files = {
        "te": "noto-te-full-900.ttf",
        "te7": "noto-te-full-700.ttf",
        "tedisp": "ramabhadra-telugu-400-normal.woff2",
        "anton": "anton-latin-400-normal.woff2",
        "oswald": "oswald-latin-700-normal.woff2",
        "oswald4": "oswald-latin-500-normal.woff2",
        "type": "special-elite-latin-400-normal.woff2",
        "marker": "permanent-marker-latin-400-normal.woff2",
        "sans": "noto-sans-telugu-latin-800-normal.woff2",
        "sans6": "noto-sans-telugu-latin-600-normal.woff2",
    }
    return ImageFont.truetype(os.path.join(FONTS, files[name]), size,
                              layout_engine=ImageFont.Layout.RAQM)


def img(key):
    return Image.open(os.path.join(MEDIA, PICK[key]["file"])).convert("RGB")


def cover(im, w, h, fx=0.5, fy=0.5, zoom=1.0):
    s = max(w / im.width, h / im.height) * zoom
    im = im.resize((max(w, round(im.width * s)), max(h, round(im.height * s))), Image.LANCZOS)
    x = round((im.width - w) * fx); y = round((im.height - h) * fy)
    return im.crop((x, y, x + w, y + h))


def grade(im, contrast=1.08, sat=1.0, bright=1.0):
    im = ImageEnhance.Contrast(im).enhance(contrast)
    im = ImageEnhance.Color(im).enhance(sat)
    return ImageEnhance.Brightness(im).enhance(bright)


def grain(im, amt=14, seed=1):
    random.seed(seed)
    n = Image.effect_noise(im.size, amt).convert("L")
    n = Image.merge("RGB", (n, n, n))
    return ImageChops.add(ImageChops.subtract(im, Image.new("RGB", im.size, (amt // 2,) * 3)), n.point(lambda v: v // 6))


def bottom_shade(im, start=0.55, strength=210):
    """Black-to-clear fade for legibility (a lens-like falloff, not a colour tint)."""
    g = Image.new("L", (1, H))
    for y in range(H):
        t = max(0.0, (y / H - start) / (1 - start))
        g.putpixel((0, y), int(strength * t ** 1.4))
    g = g.resize(im.size)
    return Image.composite(Image.new("RGB", im.size, (0, 0, 0)), im, g)


def top_shade(im, end=0.35, strength=190):
    g = Image.new("L", (1, H))
    for y in range(H):
        t = max(0.0, 1 - (y / H) / end)
        g.putpixel((0, y), int(strength * t ** 1.4))
    g = g.resize(im.size)
    return Image.composite(Image.new("RGB", im.size, (0, 0, 0)), im, g)


def text(d, xy, s, font, fill=(255, 255, 255), stroke=0, sfill=(0, 0, 0), anchor="la", shadow=True):
    if shadow:
        x, y = xy
        d.text((x + 4, y + 6), s, font=font, fill=(0, 0, 0), anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0))
    d.text(xy, s, font=font, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=sfill)


def soft_shadow_text(base, xy, s, font, fill=(255, 255, 255), anchor="la", blur=18, alpha=170):
    sh = Image.new("L", base.size, 0)
    ImageDraw.Draw(sh).text((xy[0], xy[1] + 8), s, font=font, fill=alpha, anchor=anchor)
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    base.paste((0, 0, 0), (0, 0), sh)
    ImageDraw.Draw(base).text(xy, s, font=font, fill=fill, anchor=anchor)


def scribble_ellipse(d, box, color=RED, width=10, passes=2, seed=3):
    random.seed(seed)
    x0, y0, x1, y1 = box
    cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
    for p in range(passes):
        pts = []
        a0 = random.uniform(-0.4, 0.2)
        for i in range(0, 380, 6):
            a = math.radians(i) + a0
            j = 1 + random.uniform(-0.02, 0.02) + p * 0.035
            pts.append((cx + rx * j * math.cos(a), cy + ry * j * math.sin(a)))
        d.line(pts, fill=color, width=width - p * 3, joint="curve")


def marker_arrow(d, p0, p1, color=RED, width=10):
    mx, my = (p0[0] + p1[0]) / 2 + 60, (p0[1] + p1[1]) / 2 - 40
    pts = [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * mx + t * t * p1[0],
            (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * my + t * t * p1[1]) for t in [i / 30 for i in range(31)]]
    d.line(pts, fill=color, width=width, joint="curve")
    ang = math.atan2(p1[1] - pts[-4][1], p1[0] - pts[-4][0])
    for s in (-1, 1):
        a = ang + math.pi + s * 0.5
        d.line([p1, (p1[0] + 55 * math.cos(a), p1[1] + 55 * math.sin(a))], fill=color, width=width)


def torn_mask(size, edges="tb", depth=22, seed=5):
    random.seed(seed)
    w, h = size
    m = Image.new("L", size, 255)
    d = ImageDraw.Draw(m)
    if "t" in edges:
        pts = [(0, 0)] + [(x, random.randint(0, depth)) for x in range(0, w + 12, 12)] + [(w, 0)]
        d.polygon(pts, fill=0)
    if "b" in edges:
        pts = [(0, h)] + [(x, h - random.randint(0, depth)) for x in range(0, w + 12, 12)] + [(w, h)]
        d.polygon(pts, fill=0)
    return m


def credit(base, keys, dark=True):
    lines = []
    for k in keys:
        c = CREDITS.get(PICK[k]["file"], {})
        a = (c.get("artist") or "").strip().split("\n")[0][:38]
        lines.append(f"{a} / {c.get('license','')}".strip(" /"))
    s = "Photo: " + " · ".join(lines) + " · Wikimedia Commons"
    d = ImageDraw.Draw(base)
    f = F("sans6", 22)
    col = (255, 255, 255, 150) if dark else (60, 55, 50)
    d.text((W - 36, H - 40), s[:110], font=f, fill=(225, 225, 225) if dark else (70, 64, 58), anchor="rs")


def paper_bg():
    p = Image.open(PAPER).convert("L").resize((W, H), Image.LANCZOS)
    p = ImageOps.autocontrast(p, cutoff=2)
    tint = Image.new("RGB", (W, H), (236, 226, 204))
    dark = Image.new("RGB", (W, H), (196, 182, 156))
    return Image.composite(tint, dark, p.point(lambda v: 150 + v * 105 // 255))


def save(im, name):
    im.save(os.path.join(OUT, name + ".jpg"), quality=90)
    print("wrote", name)


# ---------------------------------------------------------------- 1. COLD OPEN
def t_cold_open():
    im = grade(cover(img("cold"), W, H, PICK["cold"].get("fx", .5), PICK["cold"].get("fy", .4), 1.15), 1.15, 1.05)
    im = top_shade(im, 0.42, 200)
    d = ImageDraw.Draw(im)
    f1 = F("te", 150)
    text(d, (W // 2, 230), "హీరో లేని", f1, anchor="mm", stroke=10)
    text(d, (W // 2, 410), "సినిమా?", f1, fill=YEL, anchor="mm", stroke=10)
    # slash underline under the question
    d.line([(250, 520), (840, 500)], fill=RED, width=16)
    # the surprise beat: a small counter top-left, like a live clock
    fbadge = F("oswald", 46)
    d.rectangle((54, 610, 54 + 250, 610 + 70), fill=RED)
    d.text((54 + 125, 645), "DEC 24 · PVR", font=fbadge, fill="white", anchor="mm")
    credit(im, ["cold"])
    save(grain(im, 10), "01_cold_open")


# ---------------------------------------------------------------- 2. PROOF HEADLINE
def t_proof_headline():
    im = grade(cover(img("proof_bg"), W, H, .5, .5, 1.05), 1.05, 0.95, 0.72)
    # full-width torn newspaper strip
    sw, sh = W, 760
    strip = Image.new("RGB", (sw, sh), (246, 243, 236))
    sd = ImageDraw.Draw(strip)
    fm = F("oswald4", 30)
    sd.text((60, 62), "ENTERTAINMENT  ·  DECEMBER 2026", font=fm, fill=(150, 30, 30))
    sd.line([(60, 110), (sw - 60, 110)], fill=(30, 30, 30), width=3)
    fh = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf", 70)
    lines = ["India's first fully", "AI-generated film to", "release in theatres", "on December 24"]
    y = 150
    for i, ln in enumerate(lines):
        if i in (0, 1):
            # yellow marker sweep over 'fully AI-generated'
            if i == 0:
                bx = sd.textbbox((60, y), ln, font=fh); x0 = sd.textbbox((60, y), "India's first ", font=fh)[2]
                sd.rectangle((x0 - 8, bx[1] - 4, bx[2] + 10, bx[3] + 14), fill=YEL)
            else:
                bx = sd.textbbox((60, y), "AI-generated", font=fh)
                sd.rectangle((52, bx[1] - 4, bx[2] + 10, bx[3] + 14), fill=YEL)
        sd.text((60, y), ln, font=fh, fill=INK)
        y += 92
    fb = F("sans6", 30)
    sd.text((60, y + 30), "Not a single human actor appears on screen, the makers say.", font=fb, fill=(70, 70, 70))
    sd.text((60, y + 80), "SAMPLE HEADLINE FOR PREVIEW", font=F("sans", 24), fill=(160, 160, 160))
    m = torn_mask((sw, sh), "tb", 26, 9)
    strip = strip.rotate(-2.2, resample=Image.BICUBIC, expand=True, fillcolor=(0, 0, 0))
    m = m.rotate(-2.2, resample=Image.BICUBIC, expand=True)
    sx, sy = (W - strip.width) // 2, 560
    sh_l = m.filter(ImageFilter.GaussianBlur(20)).point(lambda v: v * 150 // 255)
    im.paste((0, 0, 0), (sx + 8, sy + 22), sh_l)
    im.paste(strip, (sx, sy), m)
    d = ImageDraw.Draw(im)
    scribble_ellipse(d, (sx + 40, sy + 420, sx + 760, sy + 540), RED, 9, 2, 11)
    # kicker above, tiny, like Dhruv's sourced-claim label
    soft_shadow_text(im, (60, 380), "నిజం. ఇది న్యూస్.", F("te", 92))
    credit(im, ["proof_bg"])
    save(grain(im, 8), "02_proof_headline")


# ---------------------------------------------------------------- 3. ATLAS ZOOM
def t_atlas_zoom():
    bg = paper_bg()
    geo = json.load(open(MAPJ))
    # projection around south-central India, zoomed so Telangana/AP fill the frame
    lon0, lat0, scale = 78.9, 17.3, 118
    def P(lon, lat):
        return (W / 2 + (lon - lon0) * scale * math.cos(math.radians(lat0)), H * 0.40 - (lat - lat0) * scale)
    d = ImageDraw.Draw(bg)
    ink = (52, 44, 38)
    fill_hi = (184, 58, 44)
    for ft in geo["features"]:
        g = ft["geometry"]; nm = ft["properties"]["name"]
        polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        for poly in polys:
            ring = [P(*c[:2]) for c in poly[0]]
            if nm in ("Telangana", "Andhra Pradesh"):
                d.polygon(ring, fill=fill_hi if nm == "Telangana" else (206, 140, 108))
            d.line(ring + [ring[0]], fill=ink, width=4)
    # state labels in typewriter
    ft = F("type", 44)
    for nm, (lo, la) in {"TELANGANA": (79.4, 18.75), "ANDHRA PRADESH": (80.4, 14.6), "KARNATAKA": (76.2, 14.4),
                         "MAHARASHTRA": (76.9, 20.3), "ODISHA": (83.2, 20.4)}.items():
        x, y = P(lo, la)
        d.text((x, y), nm, font=ft, fill=(255, 245, 230) if nm == "TELANGANA" else ink, anchor="mm")
    # Hyderabad pin + coordinates
    hx, hy = P(78.48, 17.38)
    d.ellipse((hx - 18, hy - 18, hx + 18, hy + 18), fill=(255, 245, 230), outline=INK, width=6)
    for r, wdt in ((60, 4), (100, 3), (145, 2)):
        d.ellipse((hx - r, hy - r, hx + r, hy + r), outline=(255, 235, 215), width=wdt)
    text(d, (hx, hy + 200), "HYDERABAD", F("type", 64), fill=(255, 245, 230), anchor="mm", stroke=5, sfill=INK, shadow=False)
    text(d, (hx, hy + 262), "17.38°N  78.48°E", F("type", 36), fill=(255, 245, 230), anchor="mm", stroke=4, sfill=INK, shadow=False)
    # big title at the bottom, Johnny-Harris style chapter card
    ftitle = F("te", 104)
    d.rectangle((0, H - 440, W, H), fill=(236, 226, 204))
    d.line([(80, H - 440), (W - 80, H - 440)], fill=INK, width=4)
    d.text((W // 2, H - 330), "ఫిల్మ్ నగర్", font=ftitle, fill=INK, anchor="mm")
    d.text((W // 2, H - 210), "వేలమంది బతుకు ఇక్కడే", font=F("te7", 58), fill=(150, 40, 30), anchor="mm")
    bg = Image.blend(bg, bg.filter(ImageFilter.GaussianBlur(0.6)), 0.5)
    d = ImageDraw.Draw(bg)
    d.text((W - 36, H - 40), "Map: assets/maps/india_states.json", font=F("sans6", 22), fill=(90, 80, 70), anchor="rs")
    save(grain(bg, 18), "03_atlas_zoom")


# ---------------------------------------------------------------- 4. STAT SLAM
def t_stat_slam():
    im = grade(cover(img("stat"), W, H, PICK["stat"].get("fx", .5), PICK["stat"].get("fy", .5), 1.1), 1.12, 1.0)
    im = bottom_shade(im, 0.42, 225)
    d = ImageDraw.Draw(im)
    fn = F("anton", 430)
    soft_shadow_text(im, (W // 2, 1390), "100%", fn, anchor="ms", blur=26, alpha=200)
    d = ImageDraw.Draw(im)
    d.rectangle((90, 1440, W - 90, 1448), fill=YEL)
    d.text((W // 2, 1540), "AI సినిమా", font=F("te", 110), fill=YEL, anchor="mm")
    d.text((W // 2, 1680), "ఒక్క మనిషి కూడా నటించలేదు", font=F("te7", 54), fill="white", anchor="mm")
    credit(im, ["stat"])
    save(grain(im, 10), "04_stat_slam")


# ---------------------------------------------------------------- 5. THEN vs NOW
def t_then_now():
    top = cover(img("then"), W, H // 2 + 40, .5, PICK["then"].get("fy", .3))
    top = ImageOps.grayscale(top).convert("RGB")
    top = grain(grade(top, 1.25), 34, 7)
    bot = grade(cover(img("now"), W, H // 2 + 40, .5, .5), 1.15, 1.15)
    im = Image.new("RGB", (W, H))
    im.paste(bot, (0, H // 2 - 40))
    m = torn_mask(top.size, "b", 34, 21)
    im.paste(top, (0, 0), m)
    d = ImageDraw.Draw(im)
    # film-edge sprockets on the archive half
    for y in range(20, H // 2 - 60, 64):
        d.rounded_rectangle((18, y, 48, y + 36), 6, fill=(240, 240, 240))
        d.rounded_rectangle((W - 48, y, W - 18, y + 36), 6, fill=(240, 240, 240))
    text(d, (90, 120), "THEN", F("type", 110), fill=(250, 246, 232), stroke=4)
    text(d, (90, 250), "నటుడు, కెమెరా, సెట్", F("te7", 58), fill=(250, 246, 232), stroke=4)
    fl = F("oswald", 90)
    text(d, (W - 80, H - 260), "NOW", fl, fill="white", anchor="rs")
    text(d, (W - 80, H - 160), "ఒక GPU, ఒక ప్రాంప్ట్", F("te7", 60), fill="white", anchor="rs", stroke=4)
    # VS stamp on the tear
    fv = F("marker", 210)
    vx, vy = W // 2, H // 2 - 20
    text(d, (vx, vy), "VS", fv, fill=RED, anchor="mm", stroke=8, sfill="white")
    credit(im, ["then", "now"])
    save(im, "05_then_vs_now")


# ---------------------------------------------------------------- 6. MARKER SPOTLIGHT
def t_marker_spotlight():
    base = grade(cover(img("spot"), W, H, PICK["spot"].get("fx", .5), PICK["spot"].get("fy", .5), 1.05), 1.1, 1.05)
    cx, cy, rx, ry = PICK["spot"].get("cx", 540), PICK["spot"].get("cy", 900), PICK["spot"].get("rx", 330), PICK["spot"].get("ry", 330)
    dim = ImageEnhance.Brightness(ImageEnhance.Color(base).enhance(0.15)).enhance(0.45)
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(30))
    im = Image.composite(base, dim, m)
    d = ImageDraw.Draw(im)
    scribble_ellipse(d, (cx - rx - 10, cy - ry - 10, cx + rx + 10, cy + ry + 10), RED, 12, 2, 5)
    ly = cy + ry + 260 if cy < 1100 else cy - ry - 300
    marker_arrow(d, (220, ly), (cx - rx * 0.55, cy + (ry * 0.8 if ly > cy else -ry * 0.8)), RED, 11)
    fmk = F("marker", 74)
    text(d, (110, ly + 30), PICK["spot"].get("label", "THIS ONE"), fmk, fill="white", anchor="lm", stroke=0)
    d.text((110, ly + 130), PICK["spot"].get("label_te", ""), font=F("te", 64), fill=YEL, anchor="lm")
    credit(im, ["spot"])
    save(grain(im, 8), "06_marker_spotlight")


# ---------------------------------------------------------------- 7. ARCHIVE COLLAGE
def t_archive_collage():
    bg = paper_bg()
    keys = ["col1", "col2", "col3"]
    spots = [((60, 110), (900, 640), -3), ((150, 830), (840, 520), 2.5), ((70, 1380), (940, 330), -1.5)]
    for i, (k, ((x, y), (w, h), rot)) in enumerate(zip(keys, spots)):
        ph = cover(img(k), w, h, .5, PICK[k].get("fy", .45))
        if i == 0:
            ph = grain(grade(ImageOps.grayscale(ph).convert("RGB"), 1.2), 26, 3)
        ph = ImageOps.expand(ph, 14, (244, 238, 224))
        m = torn_mask(ph.size, "tb" if i != 1 else "b", 18, 30 + i)
        ph = ph.rotate(rot, expand=True, resample=Image.BICUBIC); m = m.rotate(rot, expand=True, resample=Image.BICUBIC)
        bg.paste((50, 40, 30), (x + 12, y + 18), m.filter(ImageFilter.GaussianBlur(14)).point(lambda v: v * 120 // 255))
        bg.paste(ph, (x, y), m)
        # masking tape
        tape = Image.new("RGBA", (220, 64), (232, 222, 180, 200))
        tape = tape.rotate(-18 + i * 14, expand=True)
        bg.paste(tape, (x + w // 2 - 110, y - 30), tape)
    d = ImageDraw.Draw(bg)
    d.text((90, 785), "EXHIBIT A — LEGEND", font=F("type", 40), fill=INK)
    text(d, (W - 60, 1180), "?", F("marker", 220), fill=RED, anchor="rm", shadow=False)
    d.text((W // 2, H - 120), "సీనియర్ NTR మళ్ళీ 4K లో?", font=F("te", 74), fill=INK, anchor="mm")
    d.text((W - 36, H - 40), "Photos: Wikimedia Commons (see credits.json)", font=F("sans6", 22), fill=(90, 80, 70), anchor="rs")
    save(bg, "07_archive_collage")


# ---------------------------------------------------------------- 8. POLL ENDER
def t_poll_ender():
    lw = W // 2
    a = grade(cover(img("yes"), lw + 40, H, .5, .5), 1.1, 1.1)
    b = ImageOps.grayscale(cover(img("no"), lw + 40, H, .5, .5)).convert("RGB")
    im = Image.new("RGB", (W, H))
    im.paste(a, (0, 0))
    m = Image.new("L", b.size, 0)
    ImageDraw.Draw(m).polygon([(40, 0), (b.width, 0), (b.width, H), (0, H)], fill=255)
    im.paste(b, (lw - 40, 0), m)
    im = bottom_shade(top_shade(im, 0.3, 170), 0.7, 170)
    d = ImageDraw.Draw(im)
    d.line([(lw, 0), (lw - 40, H)], fill="white", width=10)
    fq = F("te", 96)
    text(d, (W // 2, 200), "₹300 పెట్టి", fq, anchor="mm", stroke=8)
    text(d, (W // 2, 330), "వెళ్తారా?", fq, fill=YEL, anchor="mm", stroke=8)
    fy = F("anton", 220)
    text(d, (lw // 2, H - 330), "YES", fy, fill="white", anchor="mm", stroke=6)
    text(d, (lw + lw // 2 - 10, H - 330), "NO", fy, fill=RED, anchor="mm", stroke=6, sfill="white")
    text(d, (W // 2, H - 150), "కామెంట్ చేయండి", F("te7", 60), anchor="mm", stroke=6)
    credit(im, ["yes", "no"])
    save(im, "08_poll_ender")


if __name__ == "__main__":
  ONLY = sys.argv[6:] or None
  for fn in [t_cold_open, t_proof_headline, t_atlas_zoom, t_stat_slam, t_then_now, t_marker_spotlight, t_archive_collage, t_poll_ender]:
    if ONLY and not any(o in fn.__name__ for o in ONLY):
        continue
    fn()
