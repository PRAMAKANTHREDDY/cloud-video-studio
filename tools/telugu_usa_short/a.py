import numpy as np,soundfile as sf,librosa,re
exec(open('/tmp/sh/t.py').read()); SR=48000; T=F0[-1]/24; L=int(T*SR); m=np.zeros((L,2)); rng=np.random.default_rng(5)
from scipy.signal import butter,sosfilt,fftconvolve
_s=open('/mnt/project-files/long_03_telugu_usa/intro/src/snd4.py').read().split('\n')
for l in _s[3:4]: exec(l)
def put(x,t,g,pan=0):
    i=int(max(0,t)*SR); x=x if x.ndim==2 else np.stack([x*(1-max(0,pan)*.5),x*(1+min(0,pan)*.5)],1); n=min(len(x),L-i); m[i:i+n]+=x[:n]*g
t=t_(4.); b0=620; b=sum(g*np.sin(2*np.pi*b0*r*t)*np.exp(-t/d) for r,g,d in((.5,.35,2.4),(1,1,1.7),(1.003,.7,1.7),(1.19,.5,1.2),(1.51,.4,.9),(2.0,.5,.7),(2.74,.3,.4),(3.76,.2,.25),(5.4,.12,.12)))+.4*f(rng.normal(size=len(t)),'band',[2500,7000])*np.exp(-t/.006); b*=np.clip((4-t)/.8,0,1)
put(db(b),0,.13); put(db(np.stack([fftconvolve(b,f(rng.normal(size=int(1.6*SR))*np.exp(-t_(1.6)/.42),'low',4500))[:len(b)] for _ in 'LR'],1)),0,.05)
c,_=librosa.load('/mnt/user-data/uploads/5ba616a5-camera-shutter-dslrr.mp3',sr=SR); o=np.where(abs(c)>.08)[0][0]; c=c[o-96:].copy(); c[-480:]*=np.linspace(1,0,480)
for k in('pills','money','visa'): put(db(c),AT[k]-.002,.18)
def stamp(at,g): t=t_(.22); x=np.sin(2*np.pi*(95*t+.4*np.exp(-t/.02)))*np.exp(-t/.035)+.5*f(rng.normal(size=len(t)),'band',[300,1800])*np.exp(-t/.018); put(db(x),at,g,rng.uniform(-.4,.4))
for s in T_6: stamp(AT['ten']+s,.24)
d=AT['ten']-AT['doors']; t=t_(d); put(db(np.stack([f(rng.normal(size=len(t)),'low',170,4) for _ in 'LR'],1))*(np.sin(np.pi*np.clip(t/d,0,1))**.8)[:,None],AT['doors'],.10)
v,_=librosa.load('/tmp/vo/j/intro.wav',sr=SR); vo=np.zeros(L)
for a,b_,p in PC:
    z=v[int(a*SR):int(b_*SR)].copy(); e=int(.012*SR); z[:e]*=np.linspace(0,1,e) if a>0 else 1; z[-e:]*=np.linspace(1,0,e); i=int(p*SR); vo[i:i+len(z)]+=z[:L-i]
put(vo,0,.80); m[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]; print(T,abs(m).max()); sf.write('/tmp/sh/a.wav',np.clip(m,-.97,.97),SR); sf.write('/tmp/sh/v.wav',vo,SR)
