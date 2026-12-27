import sys,cv2,numpy as np,onnxruntime as ort
S=ort.InferenceSession('/tmp/models/isnet.onnx',providers=['CPUExecutionProvider']);N=S.get_inputs()[0]
def mask(im):
    h,w=im.shape[:2];x=cv2.resize(im,(1024,1024))[:,:,::-1].astype(np.float32)/255-.5
    m=S.run(None,{N.name:x.transpose(2,0,1)[None]})[0].squeeze();m=(m-m.min())/(m.max()-m.min());return cv2.resize(m,(w,h),interpolation=cv2.INTER_CUBIC)
def sticker(im,out,E=10,keep=.12,box=None,m=None):
    if box:x0,y0,x1,y1=box;im=im[y0:y1,x0:x1]
    s=min(1,1800/max(im.shape[:2]));im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    m=mask(im) if m is None else cv2.resize(m,(im.shape[1],im.shape[0]))
    n,lab,st,_=cv2.connectedComponentsWithStats((m>.5).astype(np.uint8));k=np.isin(lab,[i for i in range(1,n) if st[i,4]>keep*st[1:,4].max()]);m=np.clip((m*cv2.dilate(k.astype(np.uint8),np.ones((5,5)))-.3)/.45,0,1)
    print(out,'edges LTRB',[bool((q>.5).mean()>.02) for q in (m[:,0],m[0],m[:,-1],m[-1])])
    p=E+6;m=cv2.copyMakeBorder(m,p,p,p,p,cv2.BORDER_CONSTANT);im=cv2.copyMakeBorder(im,p,p,p,p,cv2.BORDER_REPLICATE)
    e=cv2.GaussianBlur(cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*E+1,2*E+1))),(0,0),1.2)
    o=np.dstack([im*m[...,None]+255*(1-m[...,None]),np.clip(e,0,1)*255]).astype(np.uint8);ys,xs=np.where(e>.1);o=o[ys.min():ys.max()+1,xs.min():xs.max()+1];cv2.imwrite(out,o);return o
if __name__=='__main__':
    a=sys.argv;sticker(cv2.imread(a[1]),a[2],int(a[4]) if len(a)>4 else 10,box=tuple(map(int,a[3].split(','))) if len(a)>3 and a[3]!='-' else None)
