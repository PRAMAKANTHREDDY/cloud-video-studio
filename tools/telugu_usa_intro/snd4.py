import numpy as np,soundfile as sf,librosa
from scipy.signal import butter,sosfilt,fftconvolve
exec(open('tl.py').read()); SR=48000; rng=np.random.default_rng(5); T=N/24; L=int(T*SR); m=np.zeros((L,2)); BELL=CUT[8]/24
f=lambda x,k,c,o=2:sosfilt(butter(o,c,k,fs=SR,output='sos'),x); t_=lambda d:np.arange(int(d*SR))/SR; db=lambda x:x/abs(x).max()
def put(x,t,g,pan=0):
    i=int(t*SR); x=x if x.ndim==2 else np.stack([x*(1-max(0,pan)*.5),x*(1+min(0,pan)*.5)],1); n=min(len(x),L-i); m[i:i+n]+=x[:n]*g
# paper under the note, as before
t=t_(1.21); n=np.stack([f(rng.normal(size=len(t)),'band',[1800,7500]) for _ in 'LR'],1); gr=np.interp(t,np.arange(0,1.5,.012),rng.random(125)**3); put(db(n)*(gr*np.sin(np.pi*np.clip(t/1.17,0,1))**1.2)[:,None],0,.26)
# Ramakanth's own camera click, its first hit exactly on each cut
c,_=librosa.load('/mnt/user-data/uploads/5ba616a5-camera-shutter-dslrr.mp3',sr=SR); o=np.where(abs(c)>.08)[0][0]; c=c[o-96:].copy(); c[-480:]*=np.linspace(1,0,480)
for q,fr in enumerate(CUT[1:8]): put(db(c),fr/24-.002,.36+.03*(q%2))
# bell
t=t_(T-BELL); b0=620; b=sum(g*np.sin(2*np.pi*b0*r*t)*np.exp(-t/d) for r,g,d in((.5,.35,2.4),(1,1,1.7),(1.003,.7,1.7),(1.19,.5,1.2),(1.51,.4,.9),(2.0,.5,.7),(2.74,.3,.4),(3.76,.2,.25),(5.4,.12,.12)))+.4*f(rng.normal(size=len(t)),'band',[2500,7000])*np.exp(-t/.006)
wet=np.stack([fftconvolve(b,f(rng.normal(size=int(1.6*SR))*np.exp(-t_(1.6)/.42),'low',4500))[:len(b)] for _ in 'LR'],1); put(db(b),BELL,.30); put(db(wet),BELL,.12)
def marker(d,g,at):      # felt pen on paper
    t=t_(d+.05); x=f(rng.normal(size=len(t)),'band',[900,4200])*(.55+.45*np.interp(t,np.arange(0,d+.1,.008),rng.random(len(np.arange(0,d+.1,.008)))))*np.clip(t/.012,0,1)*np.clip((d+.05-t)/.05,0,1); put(db(x),at,g)
def stamp(at,g):         # rubber stamp on a passport: short, dry, low
    t=t_(.22); x=np.sin(2*np.pi*(95*t+20*np.exp(-t/.02)*.02))*np.exp(-t/.035)+.5*f(rng.normal(size=len(t)),'band',[300,1800])*np.exp(-t/.018); put(db(x),at,g,rng.uniform(-.4,.4))
for s in ST: stamp(AT['ten']+s,.26)
d=AT['ten']-AT['doors']; t=t_(d); x=np.stack([f(rng.normal(size=len(t)),'low',170,4) for _ in 'LR'],1); put(db(x)*(np.sin(np.pi*np.clip(t/d,0,1))**.8)[:,None],AT['doors'],.10)
v,_=librosa.load('/tmp/vo/j/intro.wav',sr=SR); P=[]; x=0
for a,b in sorted(REM+[(VP,VR)]): P.append((x,a)); x=b
P.append((x,len(v)/SR)); print([(round(a,2),round(b,2)) for a,b in P])
for n_,(a,b) in enumerate(P):       # pieces of the same take, joined only inside silence
    z=v[int(a*SR):int(b*SR)].copy(); e=int(.012*SR)
    if n_: z[:e]*=np.linspace(0,1,e)
    if n_<len(P)-1: z[-e:]*=np.linspace(1,0,e)
    put(z,V(a+1e-6),.80)
q=int(.5*SR); m[-q:]*=np.linspace(1,0,q)[:,None]; print(T,abs(m).max()); m=np.clip(m,-.97,.97); sf.write('snd4.wav',m,SR)
