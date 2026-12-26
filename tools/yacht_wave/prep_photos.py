"""Full-screen file photos for the Yacht Short. prep_photos.py photo_dir -> build/img/{police,house}.jpg (1160x2062).
The number plate and the house number are blurred: neither has anything to do with the story."""
import sys, os
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
D = sys.argv[1]; M = os.path.dirname(os.path.abspath(__file__)) + '/build/img'
for k, cx, box in (('police', 742, (664, 750, 774, 810)), ('house', 850, (678, 520, 772, 574))):
    m = Image.open(f'{D}/{k}.jpg').convert('RGB'); a = Image.new('L', m.size); ImageDraw.Draw(a).rectangle(box, fill=255)
    m = Image.composite(m.filter(ImageFilter.GaussianBlur(16)), m, a.filter(ImageFilter.GaussianBlur(4)))
    w = m.height * 9 / 16; m = m.crop((int(cx - w / 2), 0, int(cx + w / 2), m.height)).resize((1160, 2062), Image.LANCZOS)
    ImageEnhance.Brightness(ImageEnhance.Contrast(m).enhance(1.05)).enhance(1.12).save(f'{M}/{k}.jpg', quality=93)
