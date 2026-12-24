# contact sheets of the finished shot files: frame 2, middle, last-2 of every shot
import cv2,glob,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor as T
fs=sorted(glob.glob('/tmp/fm/out/*.mp4'))[int(sys.argv[1]):int(sys.argv[2])]
def g(p):
    c=cv2.VideoCapture(p); n=int(c.get(7)); O=[]
    for k in(1,n//2,n-2): c.set(1,k); ok,f=c.read(); f=cv2.resize(f,(480,270),interpolation=cv2.INTER_AREA); cv2.putText(f,p[-7:-4],(5,18),0,.55,(0,255,255),2); O.append(f)
    return O
with T(4) as e: C=sum(e.map(g,fs),[])
while len(C)%6: C.append(C[0]*0)
cv2.imwrite(sys.argv[3],np.vstack([np.hstack(C[k:k+6]) for k in range(0,len(C),6)]),[1,85])
