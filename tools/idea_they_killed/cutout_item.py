"""Cut-out sticker item for the cinematic engine: background-removed PNG with a baked white outline,
a soft drop shadow, a pop-in and parallax against the board (moves with the camera by `par`)."""
import skia
from engine import Item, ramp, ease_out_back, ease_out_cubic, SAMPLING, paint, draw_label

class Cutout(Item):
    z = 60
    def __init__(self, key, x, y, w, t_in=0.0, t_out=None, rot=0.0, film=None, par=0.06, z=None, label=None,
                 label_t=None, rise=260, shadow=0.5, sfx=False):
        super().__init__(t_in, t_out, z, sfx)
        self.key, self.x, self.y, self.w, self.rot = key, x, y, w, rot
        self.film, self.par, self.label, self.label_t, self.rise, self.shadow = film, par, label, label_t, rise, shadow
    def bounds(self, res):
        r = self.w * 1.6 + 600
        return skia.Rect.MakeLTRB(self.x - r, self.y - r, self.x + r, self.y + r)
    def draw(self, c, res, t):
        u = ramp(t, self.t_in, 0.55)
        a = ramp(t, self.t_in, 0.18) * self.fade(t)
        if a <= 0: return
        img = res.image(f"cut/{self.key}_st.png")
        w = self.w; h = w * img.height() / img.width()
        s = 0.9 + 0.1 * ease_out_back(u, 1.6)
        dy = (1 - ease_out_cubic(u)) * self.rise
        ox = oy = 0.0
        if self.film is not None and self.par:
            cx, cy, z, r = self.film.camera(t)
            ox, oy = (self.x - cx) * self.par, (self.y - cy) * self.par * 0.5
        c.save(); c.translate(self.x + ox, self.y + oy + dy); c.rotate(self.rot); c.scale(s, s)
        rect = skia.Rect.MakeXYWH(-w / 2, -h / 2, w, h)
        if self.shadow:
            sp = skia.Paint(AntiAlias=True)
            sp.setImageFilter(skia.ImageFilters.DropShadowOnly(28, 46, 40, 40, skia.Color4f(0, 0, 0, self.shadow * a).toColor()))
            c.drawImageRect(img, rect, SAMPLING, sp)
        ip = skia.Paint(AntiAlias=True); ip.setAlphaf(a)
        c.drawImageRect(img, rect, SAMPLING, ip)
        c.restore()
        if self.label:
            lt = self.label_t if self.label_t is not None else self.t_in + 0.4
            la = ramp(t, lt, 0.15) * self.fade(t)
            if la > 0:
                draw_label(c, res, self.label, self.x + ox, self.y + oy + h / 2 * s + 40, la, size=max(130, 0.07 * w),
                           rot=self.rot, reveal=ramp(t, lt, 0.4))
