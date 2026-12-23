import cv2,numpy as np,time
exec(open('prep2.py').read().split("im=cv2.imread('dollar.png')")[0])
i=cv2.imread('/mnt/user-data/uploads/7967a9d8-image.png',-1); a=i[...,3]; b=i[...,:3].copy()
b=cv2.inpaint(b,(a<200).astype('uint8'),3,cv2.INPAINT_TELEA)
def up(a):
    with torch.no_grad(): y=n(torch.from_numpy(a[...,::-1].copy()).permute(2,0,1)[None].float()/255)[0].clamp(0,1).permute(1,2,0).numpy()[...,::-1]
    return cv2.addWeighted((y*255).astype('uint8'),.7,cv2.resize(a,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC),.3,0)
o=up(b); A=cv2.GaussianBlur(cv2.resize(a,(o.shape[1],o.shape[0]),interpolation=cv2.INTER_CUBIC),(0,0),2).astype(float); A=np.clip((A-120)/90,0,1)*255
cv2.imwrite('sen.png',np.dstack([o,A.astype('uint8')])); print(o.shape)
