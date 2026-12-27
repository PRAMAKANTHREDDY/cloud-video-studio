import sys;sys.path.insert(0,'/tmp/w')
import cv2,numpy as np,subprocess
from cut import *
def grab(t):subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i','/tmp/t/NASAs_Laser_Comms_Experiment.mp4','-frames:v','1','/tmp/w/g.png']);return cv2.imread('/tmp/w/g.png')
K=np.ones((13,13),np.uint8)
def th(im):return cv2.morphologyEx(im,cv2.MORPH_TOPHAT,K).max(2)
emp=[th(grab(t)) for t in (8.3,9.0,9.4,9.8,10.1)];hud=(np.sort(np.stack(emp),0)[3]>16).astype(np.uint8);hud=cv2.dilate(hud,np.ones((3,3)));cv2.imwrite('/tmp/w/hud.png',hud*255)
for n,t,box in [('stare',.3,(440,180,1560,560)),('back',13.2,(700,520,1500,1080))]:
    im=grab(t);m=hud.copy()
    # letters on the top line and spinning bits: bright cyan/green/white specks on orange fur
    im2=cv2.inpaint(im,m,5,cv2.INPAINT_TELEA);x0,y0,x1,y1=box;c=im2[y0:y1,x0:x1]
    b,g,r=[c[...,i].astype(int) for i in range(3)];warm=((r-b>22)&(r>70))|((c.min(2)>105));warm=cv2.morphologyEx(warm.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)))
    k,lab,st,_=cv2.connectedComponentsWithStats(warm);warm=(lab==1+np.argmax(st[1:,4])).astype(np.uint8)
    gm=np.where(cv2.erode(warm,np.ones((15,15)))>0,1,np.where(cv2.dilate(warm,np.ones((21,21)))>0,np.where(warm>0,3,2),0)).astype(np.uint8)
    cv2.grabCut(c,gm,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK);f=((gm==1)|(gm==3)).astype(np.uint8);f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,np.ones((15,15)));f=cv2.morphologyEx(f,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
    if n=='stare':
        W=f.shape[1];bt=np.array([(np.nonzero(f[:,i])[0].max() if f[:,i].any() else -1) for i in range(W)]);
        for i in range(W):
            w=bt[max(0,i-90):i+90];w=w[w>=0]
            if bt[i]>=0 and len(w) and bt[i]>np.median(w)+4 and i>W*.4: f[int(np.median(w))+2:,i]=0
    s=1.6;c=cv2.resize(c,None,fx=s,fy=s,interpolation=cv2.INTER_LANCZOS4);f=cv2.GaussianBlur(cv2.resize(f.astype(np.float32),(c.shape[1],c.shape[0]),interpolation=cv2.INTER_CUBIC),(0,0),3)
    q=min(1,1800/max(c.shape[:2]));f=cv2.resize(f,(int(round(c.shape[1]*q)),int(round(c.shape[0]*q))));sticker(c,f'/tmp/w/t_{n}.png',9,m=f)
