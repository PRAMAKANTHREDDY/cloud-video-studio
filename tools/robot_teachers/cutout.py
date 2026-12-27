"""cutout.py isnet.onnx in.jpg out.png [x0,y0,x1,y1] [edge_px] : one subject with a white sticker edge."""
import sys, cv2, numpy as np, onnxruntime as ort
a = sys.argv; S = ort.InferenceSession(a[1], providers=['CPUExecutionProvider']); im = cv2.imread(a[2]); E = int(a[5]) if len(a) > 5 else 9
if len(a) > 4 and a[4] != '-': x0, y0, x1, y1 = map(int, a[4].split(',')); im = im[y0:y1, x0:x1]
s = min(1, 1800 / max(im.shape[:2])); im = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); h, w = im.shape[:2]
x = cv2.resize(im, (1024, 1024))[:, :, ::-1].astype(np.float32) / 255 - .5
m = S.run(None, {S.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0][0, 0]; m = (m - m.min()) / (m.max() - m.min()); m = cv2.resize(m, (w, h), interpolation=cv2.INTER_CUBIC)
n, lab, st, _ = cv2.connectedComponentsWithStats((m > .5).astype(np.uint8)); keep = np.isin(lab, [i for i in range(1, n) if st[i, 4] > .12 * st[1:, 4].max()]); m = np.clip((m * cv2.dilate(keep.astype(np.uint8), np.ones((5, 5))) - .3) / .45, 0, 1)
print('touches edge (left, top, right, bottom):', [bool((q > .5).mean() > .02) for q in (m[:, 0], m[0], m[:, -1], m[-1])])
p = E + 6; m = cv2.copyMakeBorder(m, p, p, p, p, cv2.BORDER_CONSTANT); im = cv2.copyMakeBorder(im, p, p, p, p, cv2.BORDER_REPLICATE)
e = cv2.GaussianBlur(cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2*E+1, 2*E+1))), (0, 0), 1.2) if E else m
o = np.dstack([im * m[..., None] + 255 * (1 - m[..., None]), np.clip(e, 0, 1) * 255]).astype(np.uint8) if E else np.dstack([im, m * 255]).astype(np.uint8)
ys, xs = np.where(e > .1); o = o[ys.min():ys.max()+1, xs.min():xs.max()+1]; cv2.imwrite(a[3], o); print(a[3], o.shape)
