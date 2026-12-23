import cv2,numpy as np,onnxruntime as ort,glob,sys
cv2.setNumThreads(2); so=ort.SessionOptions(); so.intra_op_num_threads=2
J=dict(women=('A6_1',(1500,0,6500,3656)),women2=('A6_3',(0,300,5760,3240)),cyb=('D1_2',(0,250,3296,1854)),cyb2=('D1_3',(0,150,3072,1728)),air65=('D4_3',(0,120,2043,1149)),pad=('D3_2',(0,500,4160,2340)),consul=('D2_1',(0,200,4096,2304)),hand1=('C7_1',(0,300,4892,2752)),hand2=('C7_2',(900,1500,11000,6187)),pills=('C5_1',(0,300,3798,2136)),pass1=('C1_2',(140,250,3800,2137)),lib2=('A8_2',(0,300,7728,4347)),visa=('C3_1',(0,0,2442,1623)))
s1=ort.InferenceSession('m/isnet.onnx',so,providers=['CPUExecutionProvider']); s2=ort.InferenceSession('m/midas.onnx',so,providers=['CPUExecutionProvider']); T=[]
def run(k,a):
    h,w=a.shape[:2]; q=cv2.resize(a[...,::-1],(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32); q=q/q.max()-.5
    m=s1.run(None,{s1.get_inputs()[0].name:q.transpose(2,0,1)[None]})[0][0,0]; m=(m-m.min())/(m.max()-m.min()); m=cv2.resize(m,(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1)
    q=cv2.resize(a[...,::-1],(384,384),interpolation=cv2.INTER_AREA).astype(np.float32)/255; q=(q-[.485,.456,.406])/[.229,.224,.225]
    d=s2.run(None,{s2.get_inputs()[0].name:q.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze()
    cv2.imwrite(k+'.png',a,[1<<4,1]); cv2.imwrite(k+'_m.png',(m*255).astype('uint8')); np.save(k+'_d.npy',(d-d.min())/(d.max()-d.min()))
    v=(a*m[...,None]+(1-m[...,None])*np.array([200,60,255])).astype('uint8'); t=np.vstack([cv2.resize(a,(480,270),interpolation=cv2.INTER_AREA),cv2.resize(v,(480,270),interpolation=cv2.INTER_AREA)]); cv2.putText(t,k,(6,22),0,.7,(0,255,255),2); cv2.imwrite(f'w/q_{k}.jpg',t)
ks=list(J); part=int(sys.argv[1])
for k in ks[part::2]:
    f,(x,y,w,h)=J[k]; im=cv2.imread(glob.glob('documentary_photos/*/'+f+'_*')[0]); im=im[y:y+h,x:x+w]; im=cv2.resize(im,(2560,round(2560*im.shape[0]/im.shape[1])),interpolation=cv2.INTER_AREA if w>2560 else cv2.INTER_CUBIC); run(k,im); print(k,im.shape,flush=True)
