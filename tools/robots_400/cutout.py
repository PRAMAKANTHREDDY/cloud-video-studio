"""cutout.py isnet.onnx src_dir : robot cut-outs with a white sticker edge (co_*.png), from the stills."""
import sys, cv2, numpy as np, onnxruntime as ort
S = ort.InferenceSession(sys.argv[1], providers=['CPUExecutionProvider']); D = sys.argv[2]
def cut(src, box, out, up=2, clip=None):
    im = cv2.imread(f'{D}/{src}.png'); x0, y0, x1, y1 = box; im = im[y0:y1, x0:x1]; h, w = im.shape[:2]
    a = cv2.resize(im, (1024, 1024))[:, :, ::-1].astype(np.float32) / 255 - .5
    m = S.run(None, {S.get_inputs()[0].name: a.transpose(2, 0, 1)[None]})[0][0, 0]; m = (m - m.min()) / (m.max() - m.min()); m = cv2.resize(m, (w * up, h * up), interpolation=cv2.INTER_CUBIC); im = cv2.resize(im, None, fx=up, fy=up, interpolation=cv2.INTER_LANCZOS4)
    if clip: m[int(clip * up):] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > .5).astype(np.uint8)); keep = lab == 1 + np.argmax(st[1:, 4]); m = np.clip((m * cv2.dilate(keep.astype(np.uint8), np.ones((5, 5))) - .25) / .5, 0, 1)
    p = 26; m = cv2.copyMakeBorder(m, p, 0, p, p, cv2.BORDER_CONSTANT); im = cv2.copyMakeBorder(im, p, 0, p, p, cv2.BORDER_REPLICATE)
    e = cv2.GaussianBlur(cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))), (0, 0), 1.2); rgb = im * m[..., None] + 255 * (1 - m[..., None]); o = np.dstack([rgb, np.clip(e, 0, 1) * 255]).astype(np.uint8)
    ys, xs = np.where(e > .1); o = o[ys.min():ys.max()+1, xs.min():xs.max()+1]; cv2.imwrite(f'{D}/{out}.png', o); print(out, o.shape)
cut('fg_bowl', (440, 20, 1130, 640), 'co_bowl', clip=530)
cut('fg_home', (60, 220, 420, 1130), 'co_home', clip=335)
