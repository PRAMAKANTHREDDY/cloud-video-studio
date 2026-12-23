import re,sys
src=open('prep2.py').read(); exec(src.split("im=cv2.imread('dollar.png')")[0])
U='/mnt/user-data/uploads/'; J=dict(work=('92c26c75-image.png',(150,130,1130,636)),emp=('39738112-image.png',(0,20,640,360)),cap=('41bf2369-image.jpg',(260,330,1300,731)),sky=('c3c318ed-image.jpg',(60,20,1330,748)))
def up(a):
    with torch.no_grad(): y=n(torch.from_numpy(a[...,::-1].copy()).permute(2,0,1)[None].float()/255)[0].clamp(0,1).permute(1,2,0).numpy()[...,::-1]
    return cv2.addWeighted((y*255).astype('uint8'),.8,cv2.resize(a,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC),.2,0)
k=sys.argv[1]; f,(x,y,w,h)=J[k]; t=time.time(); a=up(cv2.imread(U+f)[y:y+h,x:x+w]); a=cv2.resize(a,(2560,1440),interpolation=cv2.INTER_AREA); cv2.imwrite(k+'.png',a)
s=ort.InferenceSession('m/isnet.onnx',providers=['CPUExecutionProvider']); q=cv2.resize(a[...,::-1],(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32); q=q/q.max()-.5
m=s.run(None,{s.get_inputs()[0].name:q.transpose(2,0,1)[None]})[0][0,0]; m=(m-m.min())/(m.max()-m.min()); m=cv2.resize(m,(2560,1440),interpolation=cv2.INTER_CUBIC).clip(0,1); cv2.imwrite(k+'_m.png',(m*255).astype('uint8'))
s=ort.InferenceSession('m/midas.onnx',providers=['CPUExecutionProvider']); q=cv2.resize(a[...,::-1],(384,384),interpolation=cv2.INTER_AREA).astype(np.float32)/255; q=(q-[.485,.456,.406])/[.229,.224,.225]
d=s.run(None,{s.get_inputs()[0].name:q.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze(); np.save(k+'_d.npy',(d-d.min())/(d.max()-d.min()))
v=(a*m[...,None]+(1-m[...,None])*np.array([200,60,255])).astype('uint8'); cv2.imwrite(f'w/p_{k}.jpg',np.vstack([cv2.resize(a,(800,450)),cv2.resize(v,(800,450))])); print(k,time.time()-t)
