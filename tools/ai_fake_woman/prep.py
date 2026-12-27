"""prep.py src_dir lines.json : src_dir holds pages/ (capture.mjs), stills/*.png (AI people), clips/*.mp4 (AI people moving), orig.webm (the 2023 clip), seg models.
Writes build/img, build/imgs.js, build/lines.js. Steps: pages stills clips old js (default all)."""
import glob, json, os, subprocess, sys, tempfile
import numpy as np, onnxruntime as ort
from PIL import Image, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); S, L = sys.argv[1:3]; ST = sys.argv[3:] or ['pages', 'stills', 'clips', 'old', 'js']; O = f'{H}/build/img'; os.makedirs(O, exist_ok=True)
_s = {}
def matte(im, model='bire'):
    if model not in _s:                                   # no memory arena: BiRefNet kept 12 GB between pictures and was killed
        o = ort.SessionOptions(); o.enable_cpu_mem_arena = o.enable_mem_pattern = False
        _s[model] = ort.InferenceSession(f'{S}/seg/{model}.onnx', o, providers=['CPUExecutionProvider'])
    s = _s[model]; a = np.asarray(im.convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype(np.float32) / 255
    a = (a - [.485, .456, .406]) / [.229, .224, .225] if model == 'bire' else a - .5
    m = s.run(None, {s.get_inputs()[0].name: a.transpose(2, 0, 1)[None].astype(np.float32)})[0][0, 0]
    m = 1 / (1 + np.exp(-m)) if model == 'bire' else (m - m.min()) / (m.max() - m.min())
    return Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).resize(im.size, Image.BICUBIC)
def sticker(im, m, k, edge=9):
    p = 30; w, h = im.size; I2 = Image.new('RGB', (w + 2*p, h + p), 'white'); I2.paste(im, (p, p)); M = Image.new('L', I2.size, 0); M.paste(m, (p, p))
    e = M.filter(ImageFilter.MaxFilter(2*edge + 1)).filter(ImageFilter.GaussianBlur(1.6)); o = Image.composite(I2, Image.new('RGB', I2.size, 'white'), M).convert('RGBA'); o.putalpha(e); o.crop(e.point(lambda v: 255 * (v > 20)).getbbox()).save(f'{O}/{k}.png')
if 'pages' in ST:
    for k, f, x0, y0, x1, y1 in [('pg_run', 'runway', 8, 72, 422, 282), ('pg_run2', 'runway', 8, 1150, 422, 1242), ('pg_run3', 'runway', 8, 1342, 422, 1396), ('pg_dt', 'dtnext', 0, 455, 430, 638), ('pg_dt2', 'dtnext', 0, 3562, 430, 3626)]:
        Image.open(f'{S}/pages/{f}.png').convert('RGB').crop((x0*3, y0*3, x1*3, y1*3)).save(f'{O}/{k}.png')
if 'stills' in ST:
    for f in sorted(glob.glob(f'{S}/stills/*.png')):
        k = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGB'); im.save(f'{O}/st_{k}.jpg', quality=94); b = im.resize((im.width // 4, im.height // 4)).filter(ImageFilter.GaussianBlur(9)); Image.blend(b, Image.new('RGB', b.size, 'white'), .35).save(f'{O}/bg_{k}.jpg', quality=90)
        if k in ('techie', 'scammer', 'hand', 'date'): sticker(im, matte(im, os.environ.get('MATTE', 'bire')), f'co_{k}'); print('cut', k)
if 'clips' in ST:
    for f in sorted(glob.glob(f'{S}/clips/*.mp4')):
        k = os.path.basename(f)[:-4]; w = 1080 if k == 'woman' else 480; d = tempfile.mkdtemp(); subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'scale={w}:-2:flags=lanczos,unsharp=5:5:0.5', '-q:v', '2', '-start_number', '0', f'{d}/%04d.jpg'], check=True)
        for g in sorted(glob.glob(f'{d}/*.jpg')):
            n = os.path.basename(g)[:4]; im = Image.open(g).convert('RGB'); im.save(f'{O}/c_{k}_{n}.jpg', quality=92)
            if k == 'woman':
                m = matte(im.resize((540, im.height // 2)), 'isnet').resize(im.size, Image.BICUBIC); c = im.convert('RGBA'); c.putalpha(m); c.resize((810, round(im.height * .75)), Image.LANCZOS).save(f'{O}/m_{n}.png', compress_level=1)
        print('clip', k, len(os.listdir(d)))
if 'old' in ST:                                            # the 2023 clip, its top part (the generator burned a fake stock mark across the middle)
    for k, t, y in (('o1', 4.1, 0), ('o2', 10.0, 0)):
        d = tempfile.mkdtemp(); subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', f'{S}/orig.webm', '-frames:v', '60', '-vf', f'crop=240:134:0:{y},scale=960:-2:flags=lanczos', '-q:v', '2', '-start_number', '0', f'{d}/%04d.jpg'], check=True)
        for g in glob.glob(f'{d}/*.jpg'): os.replace(g, f'{O}/{k}_{os.path.basename(g)}') if os.stat(d).st_dev == os.stat(O).st_dev else Image.open(g).save(f'{O}/{k}_{os.path.basename(g)}', quality=94)
if 'js' in ST:
    open(f'{H}/build/imgs.js', 'w').write('const IMGS=' + json.dumps(sorted(x for x in os.listdir(O) if x[0] != '.')) + ';'); open(f'{H}/build/lines.js', 'w').write('const TL=' + json.dumps(json.load(open(L))) + ';')
