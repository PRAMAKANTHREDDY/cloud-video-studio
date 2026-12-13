"""Code-drawn recreations: 1958 NYT-style clipping (real headline words only), generic chat window."""
import sys, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
F = "/home/user/cloud-video-studio/.claude/skills/kaz-documentary-2/scripts/fonts/"
out = sys.argv[1]
def font(n, s): return ImageFont.truetype(n, s)
SERIF_B = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"
SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf"
import os
if not os.path.exists(SERIF_B):
    SERIF_B = SERIF = F + "PlayfairDisplay.ttf"
# 1) clipping
W, H = 1800, 2300
im = Image.new("RGB", (W, H), (236, 228, 208)); d = ImageDraw.Draw(im)
rnd = random.Random(3)
for _ in range(9000):   # newsprint speckle
    x, y = rnd.randrange(W), rnd.randrange(H); g = rnd.randrange(200, 225); d.point((x, y), (g, g - 6, g - 20))
d.text((W/2, 70), "THE NEW YORK TIMES, TUESDAY, JULY 8, 1958", font=font(SERIF, 44), fill=(60, 55, 48), anchor="mt")
d.line((80, 140, W-80, 140), fill=(40, 36, 30), width=4)
y = 190
for line in ["NEW NAVY DEVICE", "LEARNS BY DOING"]:
    d.text((W/2, y), line, font=font(SERIF_B, 168), fill=(22, 20, 18), anchor="mt"); y += 195
d.line((300, y + 15, W-300, y + 15), fill=(40, 36, 30), width=3); y += 50
for line in ["Psychologist Shows Embryo of", "Computer Designed to Read", "and Grow Wiser"]:
    d.text((W/2, y), line, font=font(SERIF_B, 82), fill=(30, 28, 25), anchor="mt"); y += 98
y += 40
# body copy as grey rows (rule: never filler words)
for col in range(3):
    x0 = 90 + col * 560; yy = y
    while yy < H - 120:
        w = 500 if rnd.random() > 0.12 else rnd.randrange(200, 450)
        d.rectangle((x0, yy, x0 + w, yy + 16), fill=(150, 144, 132)); yy += 34
        if rnd.random() < 0.08: yy += 30
d.text((W - 90, H - 60), "RECREATION", font=font(SERIF, 34), fill=(120, 110, 98), anchor="rb")
im = im.filter(ImageFilter.GaussianBlur(0.6))
im.save(out + "/clip1958.jpg", quality=94)
# 2) generic chat window (no brand)
W, H = 1500, 1100
im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
d.rounded_rectangle((0, 0, W-1, H-1), 60, fill=(255, 255, 255, 255))
d.rounded_rectangle((0, 0, W-1, 150), 60, fill=(255, 106, 26, 255)); d.rectangle((0, 90, W-1, 150), fill=(255, 106, 26, 255))
for i, c in enumerate([(255,255,255),(255,220,190),(255,190,150)]):
    d.ellipse((60 + i*70, 50, 110 + i*70, 100), fill=c)
I = F + "Inter.ttf"
d.text((W/2, 75), "AI CHAT", font=font(I, 56), fill=(255, 255, 255), anchor="mm")
d.rounded_rectangle((520, 230, W-70, 400), 50, fill=(238, 238, 242))
d.text((W-110, 315), "Can a machine learn?", font=font(I, 64), fill=(30, 30, 36), anchor="rm")
d.rounded_rectangle((70, 470, 1180, 760), 50, fill=(255, 232, 214, 255))
d.text((120, 540), "Yes. I learned from", font=font(I, 64), fill=(30, 30, 36))
d.text((120, 630), "almost everything you wrote.", font=font(I, 64), fill=(30, 30, 36))
d.rounded_rectangle((70, H-200, W-70, H-70), 65, outline=(200, 200, 208), width=5)
d.text((130, H-135), "Message", font=font(I, 54), fill=(160, 160, 170), anchor="lm")
d.ellipse((W-200, H-185, W-90, H-85), fill=(255, 106, 26))
im.save(out + "/chatwin.png")
print("ok")
