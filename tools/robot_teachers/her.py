"""her.py isnet.onnx photo.png out.png : the woman cut out of the AFP photo. The model drops the phone and the hair, so they are outlined by hand; nothing in the photo is changed."""
import sys, cv2, numpy as np, onnxruntime as ort
S = ort.InferenceSession(sys.argv[1], providers=['CPUExecutionProvider']); im = cv2.imread(sys.argv[2]); h, w = im.shape[:2]
m = S.run(None, {S.get_inputs()[0].name: (cv2.resize(im, (1024, 1024))[:, :, ::-1].astype(np.float32) / 255 - .5).transpose(2, 0, 1)[None]})[0][0, 0]
m = cv2.resize((m - m.min()) / (m.max() - m.min()), (w, h), interpolation=cv2.INTER_CUBIC); n, lab, st, _ = cv2.connectedComponentsWithStats((m > .5).astype(np.uint8)); m = np.clip((m * (lab == 1 + np.argmax(st[1:, 4])) - .3) / .45, 0, 1)
P = [(522,158),(525,152),(580,118),(579,92),(584,86),(612,64),(620,62),(628,67),(636,75),(676,46),(688,40),(699,37),(698,22),(712,8),(735,2),(790,2),(815,8),(832,26),(836,46),(826,68),(826,90),(855,99),(866,118),(873,145),(869,180),(858,205),(851,232),(838,236),(800,250),(700,300),(645,260),(632,215),(630,200),(603,219),(588,221),(574,216),(526,172)]
k = np.zeros((h, w), np.uint8); cv2.fillPoly(k, [np.array(P)], 255, cv2.LINE_AA); m = np.maximum(m, cv2.GaussianBlur(k, (0, 0), .9) / 255.)
y = np.arange(h)[:, None]; m = m * np.clip((752 - y) / 6, 0, 1)                            # leave out the reflection under the plates
E = 10; p = 20; m = cv2.copyMakeBorder(m, p, p, p, p, cv2.BORDER_CONSTANT); im = cv2.copyMakeBorder(im, p, p, p, p, cv2.BORDER_REPLICATE)
e = cv2.GaussianBlur(cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2*E+1, 2*E+1))), (0, 0), 1.2)
o = np.dstack([im * m[..., None] + 255 * (1 - m[..., None]), np.clip(e, 0, 1) * 255]).astype(np.uint8); ys, xs = np.where(e > .1); o = o[ys.min():ys.max()+1, xs.min():xs.max()+1]; cv2.imwrite(sys.argv[3], o); print(o.shape)
