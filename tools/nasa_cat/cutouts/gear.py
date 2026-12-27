import sys;sys.path.insert(0,'/tmp/w')
from cut import *
import glob
O='/home/user/cloud-video-studio/tools/nasa_cat/build/img/'
a=cv2.imread(glob.glob('/tmp/m/*/full/k5.jpg')[0]);h,w=a.shape[:2];s=1800/w;a=cv2.resize(a,(1800,int(h*s)),interpolation=cv2.INTER_AREA);a=cv2.merge([np.clip(255*np.power(a[...,i]/255.,g),0,255).astype(np.uint8) for i,g in ((0,.86),(1,.74),(2,.62))]);m=mask(a)
# leave out the person's hand and shirt button at the right edge
E=[(1432,600),(1440,640),(1450,680),(1476,735),(1497,790),(1507,850),(1504,900),(1494,950),(1474,1000),(1505,1045),(1536,1085),(1620,1118),(1715,1152),(1702,1180),(1684,1238)]
k=np.zeros(a.shape[:2],np.uint8);cv2.fillPoly(k,[np.array([(1100,600)]+E+[(1100,1238)],np.int32)],1);k=cv2.GaussianBlur(k.astype(np.float32),(0,0),2);m=m.astype(np.float32);m[600:]=np.where(np.arange(1800)[None,:]>1100,k[600:],m[600:])
sticker(a,O+'co_cat.png',10,m=m)
