"""Portrait pins for map_reveal: card, circle, hexagon or octagon, with a white sticker border, a thin colour
keyline and a soft colour glow. Works with normal photos (cropped to head and shoulders) and with cut-outs
(transparent PNGs from rembg, placed on a dark tinted backdrop).

    from pins import make_pin
    img = make_pin('assets/map_reveal/portraits/de_gaulle.jpg', style='card', color=(0, 229, 255), bw=True)
"""
import math
from PIL import Image, ImageDraw, ImageFilter, ImageOps

STYLES = ('card', 'circle', 'hexagon', 'octagon', 'rounded')
PAD = 0.12          # transparent margin around the shape (room for glow); compose.py relies on this value


def _poly(n, r, c, rot):
    return [(c + r * math.cos(math.radians(rot + 360 * k / n)), c + r * math.sin(math.radians(rot + 360 * k / n))) for k in range(n)]


def shape_mask(style, size, inset=0):
    m = Image.new('L', (size, size), 0)
    d = ImageDraw.Draw(m)
    c, r = size / 2, size / 2 - inset
    if style == 'card':
        d.rounded_rectangle([inset, inset, size - inset, size - inset], radius=size * 0.03, fill=255)
    elif style == 'rounded':
        d.rounded_rectangle([inset, inset, size - inset, size - inset], radius=size * 0.18, fill=255)
    elif style == 'circle':
        d.ellipse([inset, inset, size - inset, size - inset], fill=255)
    elif style == 'hexagon':
        d.polygon(_poly(6, r, c, -90), fill=255)
    elif style == 'octagon':
        d.polygon(_poly(8, r, c, 22.5), fill=255)
    else:
        raise ValueError(f'unknown pin style {style!r}; use one of {STYLES}')
    return m


def portrait(path, size, crop=None, focus=(0.5, 0.3), bw=True, color=(0, 229, 255)):
    im = Image.open(path)
    if crop:
        im = im.crop(tuple(crop))
    if im.mode in ('RGBA', 'LA') and im.getchannel('A').getextrema()[0] < 250:
        # cut-out: sit it on a dark backdrop tinted with the pin colour, keep the upper body
        a = im.getchannel('A')
        box = a.getbbox() or (0, 0, im.width, im.height)
        im = im.crop(box)
        bg = Image.new('RGB', im.size, tuple(int(v * 0.18 + 18) for v in color))
        bg.paste(im.convert('RGB'), (0, 0), im.getchannel('A'))
        im = bg
        focus = (0.5, 0.0)
    im = im.convert('RGB')
    if bw:
        g = ImageOps.autocontrast(im.convert('L'), cutoff=1)
        g = g.point([int(255 / (1 + math.exp(-(i - 125) / 40))) for i in range(256)])
        im = Image.merge('RGB', [g] * 3)
    return ImageOps.fit(im, (size, size), Image.LANCZOS, centering=focus)


def make_pin(photo, style='card', color=(0, 229, 255), size=600, crop=None, focus=(0.5, 0.3), bw=True):
    """Return an RGBA pin image of size x size (shape fills (1 - 2*PAD) of it)."""
    Z = size * 2
    pad = int(Z * PAD)
    inner = Z - 2 * pad
    border = int(inner * 0.035)
    out = Image.new('RGBA', (Z, Z), (0, 0, 0, 0))
    outer = Image.new('L', (Z, Z), 0)
    outer.paste(shape_mask(style, inner), (pad, pad))
    q = outer.resize((Z // 4, Z // 4), Image.BILINEAR)
    sh = q.filter(ImageFilter.GaussianBlur(6)).resize((Z, Z), Image.BILINEAR)
    shadow = Image.new('RGBA', (Z, Z), (0, 0, 0, 0))
    shadow.putalpha(sh.point(lambda v: v * 55 // 100))
    out.alpha_composite(shadow, (int(Z * 0.01), int(Z * 0.025)))
    gl = q.filter(ImageFilter.GaussianBlur(9)).resize((Z, Z), Image.BILINEAR).point(lambda v: min(255, v * 85 // 100))
    glow = Image.new('RGBA', (Z, Z), tuple(color) + (0,))
    glow.putalpha(gl)
    out.alpha_composite(glow)
    out.paste(Image.new('RGBA', (Z, Z), (250, 250, 248, 255)), (0, 0), outer)
    ph = portrait(photo, inner - 2 * border, crop, tuple(focus), bw, color)
    out.paste(ph, (pad + border, pad + border), shape_mask(style, inner - 2 * border))
    big = shape_mask(style, inner + 10)
    edge = big.filter(ImageFilter.FIND_EDGES).point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.MaxFilter(5))
    kl = Image.new('L', (Z, Z), 0)
    kl.paste(edge, (pad - 5, pad - 5))
    out.paste(Image.new('RGBA', (Z, Z), tuple(color) + (255,)), (0, 0), kl)
    return out.resize((size, size), Image.LANCZOS)


if __name__ == '__main__':
    import sys
    sheet = Image.new('RGB', (len(STYLES) * 300, 300), (42, 59, 74))
    for i, st in enumerate(STYLES):
        p = make_pin(sys.argv[1], st, size=300)
        sheet.paste(p, (i * 300, 0), p)
    sheet.save(sys.argv[2] if len(sys.argv) > 2 else 'pin_styles.jpg', quality=90)
