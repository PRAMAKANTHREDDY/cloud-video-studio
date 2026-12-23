import torch,cv2,numpy as np,torch.nn as nn,torch.nn.functional as F,onnxruntime as ort,time
torch.set_num_threads(4)
class S(nn.Module):
    def __init__(s):
        super().__init__(); b=[nn.Conv2d(3,64,3,1,1),nn.PReLU(64)]
        for _ in range(32): b+=[nn.Conv2d(64,64,3,1,1),nn.PReLU(64)]
        s.body=nn.ModuleList(b+[nn.Conv2d(64,48,3,1,1)]); s.u=nn.PixelShuffle(4)
    def forward(s,x):
        o=x
        for l in s.body: o=l(o)
        return s.u(o)+F.interpolate(x,scale_factor=4,mode='nearest')
n=S(); n.load_state_dict(torch.load('m/esr.pth',weights_only=True,map_location='cpu')['params']); n.eval()
im=cv2.imread('dollar.png')[20:580,720:1640]; t=time.time()
with torch.no_grad(): y=n(torch.from_numpy(im[...,::-1].copy()).permute(2,0,1)[None].float()/255)[0].clamp(0,1).permute(1,2,0).numpy()[...,::-1]
y=(y*255).astype('uint8'); b=cv2.resize(im,None,fx=4,fy=4,interpolation=cv2.INTER_LANCZOS4); y=cv2.addWeighted(y,.75,b,.25,0); cv2.imwrite('note.png',y); print(y.shape,time.time()-t)
cv2.imwrite('w/note.jpg',y[250:900,1800:3250])
s=ort.InferenceSession('m/midas.onnx',providers=['CPUExecutionProvider']); i=s.get_inputs()[0]; print(i.shape); T=[]
import glob
P='/tmp/op/documentary_photos/'
for k,src in dict(taxi='taxi.png',lib='lib.png',plane='plane.png',temple='temple.png').items():
    a=cv2.imread(src); x=cv2.resize(a[...,::-1],(384,384),interpolation=cv2.INTER_AREA).astype(np.float32)/255; x=(x-[.485,.456,.406])/[.229,.224,.225]
    d=s.run(None,{i.name:x.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze(); d=(d-d.min())/(d.max()-d.min()); np.save(k+'_d.npy',d); T.append(np.hstack([cv2.resize(a,(480,320)),cv2.cvtColor((cv2.resize(d,(480,320))*255).astype('uint8'),cv2.COLOR_GRAY2BGR)]))
cv2.imwrite('w/dep.jpg',np.vstack([np.hstack(T[:2]),np.hstack(T[2:])]))
