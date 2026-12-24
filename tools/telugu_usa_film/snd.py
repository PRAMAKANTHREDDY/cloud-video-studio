# voice + quiet real-feeling ambience + a few effects on key beats. No music.
import sys; exec(open('/tmp/fm/timing.py').read())
for q in('board','board_b','board_c'): exec(open(f'/tmp/fm/{q}.py').read())
import numpy as np,soundfile as sf,librosa,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000; rng=np.random.default_rng(5); S={}; o=[]; i=0
for fn,cue,subs in BOARD:
    i=at(cue,i); j=i; q=[]
    for s in subs:
        if isinstance(s,(int,float)): q.append(TM_[i]+s); continue
        j=at(s,j); q.append(TM_[j])
    S[fn]=[TM_[i],q]; o.append(fn)
for a,b in zip(o,o[1:]+[None]): S[a].append(S[b][0] if b else END)
S[o[0]][0]=0.; L=int(END*SR); m=np.zeros((L,2),'float32')
f=lambda x,k,c,n=2:sosfilt(butter(n,c,k,fs=SR,output='sos'),x); t_=lambda d:np.arange(int(d*SR))/SR; db=lambda x:x/abs(x).max()
def put(x,t,g,pan=0):
    i=int(max(0,t)*SR); x=x if x.ndim==2 else np.stack([x*(1-max(0,pan)*.5),x*(1+min(0,pan)*.5)],1); n=min(len(x),L-i); m[i:i+n]+=(x[:n]*g).astype('float32')
def bed(a,b,g,lo,hi,mod=.35):      # room, street or wind air under a scene, slow swells, soft edges
    d=b-a+.5; t=t_(d); x=np.stack([f(rng.normal(size=len(t)),'band',[lo,hi]) for _ in 'LR'],1); w=1-mod+mod*np.interp(t,np.arange(0,d+1,.7),rng.random(len(np.arange(0,d+1,.7)))); e=np.clip(np.minimum(t/.25,(d-t)/.25),0,1); put(x/x.std()*(w*e)[:,None],a-.25,g)
WIND=('c01','c02','a10','a09','c12','b03'); ST_=('g03','a06','a13','d06','i08','j03'); AIR=('g01','g02','i12','j06','j09','j10','h09','a05','c04'); TPL=('h01','h02','h04','h05'); LANE=('f06','f07','i09')
for k in WIND: bed(S[k][0],S[k][2],.007,150,900)
for k in ST_: bed(S[k][0],S[k][2],.008,90,700)
for k in AIR: bed(S[k][0],S[k][2],.007,180,1500,.5)
for k in LANE: bed(S[k][0],S[k][2],.011,120,1800,.5)
for k in TPL: bed(S[k][0],S[k][2],.006,150,1000)
a,_,b=S['c13']; r=subprocess.run(['ffmpeg','-v','error','-ss','3','-t',str(b-a),'-i','/mnt/project-files/long_03_telugu_usa/clips_found/hyderabad_metro_train_v.mp4','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout; x=np.frombuffer(r,'float32').copy(); e=int(.2*SR); x[:e]*=np.linspace(0,1,e); x[-e:]*=np.linspace(1,0,e); put(x,a,.35)
c,_=librosa.load('/mnt/user-data/uploads/5ba616a5-camera-shutter-dslrr.mp3',sr=SR); h=np.where(abs(c)>.08)[0][0]; c=c[h-96:].copy(); c[-480:]*=np.linspace(1,0,480)
for k in('c07','c08','c09','f06','f07','j04','j05'): put(db(c),S[k][0]-.002,.20)
def lay(at,g=.10):       # a card put down on the desk
    t=t_(.16); x=np.sin(2*np.pi*120*t)*np.exp(-t/.022)*.6+f(rng.normal(size=len(t)),'band',[250,1600])*np.exp(-t/.022)*.5; put(db(x),at,g,rng.uniform(-.4,.4))
for k,ii in(('a08',(2,)),('a11',(0,)),('c06',(0,1)),('c11',(0,1,2)),('d04',(0,1)),('e09',(0,1)),('g05',(0,1,2)),('j07',(0,1))): [lay(S[k][1][q]) for q in ii]
def stamp(at,g):
    t=t_(.22); x=np.sin(2*np.pi*(95*t+.4*np.exp(-t/.02)))*np.exp(-t/.035)+.5*f(rng.normal(size=len(t)),'band',[300,1800])*np.exp(-t/.018); put(db(x),at,g,rng.uniform(-.3,.3))
stamp(S['e06'][1][0],.26); stamp(S['h03'][1][0],.26); [stamp(S['i04'][1][0]-.45+q*.13,.17) for q in range(6)]
def door(a,d): t=t_(d); x=np.stack([f(rng.normal(size=len(t)),'low',170,4) for _ in 'LR'],1); put(db(x)*(np.sin(np.pi*np.clip(t/d,0,1))**.8)[:,None],a,.10)
door(S['b06'][0],2.2); door(S['i02'][0],max(1.2,(S['i02'][2]-S['i02'][0])*.85))
def bell(T,g):
    t=t_(4.); b0=620; b=sum(q*np.sin(2*np.pi*b0*r*t)*np.exp(-t/d) for r,q,d in((.5,.35,2.4),(1,1,1.7),(1.003,.7,1.7),(1.19,.5,1.2),(1.51,.4,.9),(2.0,.5,.7),(2.74,.3,.4),(3.76,.2,.25),(5.4,.12,.12)))+.4*f(rng.normal(size=len(t)),'band',[2500,7000])*np.exp(-t/.006); b*=np.clip((4-t)/.8,0,1); put(db(b),T,g); put(db(np.stack([fftconvolve(b,f(rng.normal(size=int(1.6*SR))*np.exp(-t_(1.6)/.42),'low',4500))[:len(b)] for _ in 'LR'],1)),T,g*.4)
bell(S['h01'][0],.15)
t=t_(.9); x=sum(np.sin(2*np.pi*fr*np.maximum(0,t-s))*(t>=s)*np.exp(-np.maximum(0,t-s)/.16) for fr,s in((740,0),(587,.2))); put(f(db(x),'low',2600),S['i03'][1][1],.11)     # the one alert of the film: 61%
q=S['f09']; t=t_(q[2]-q[0]); r=np.interp(t,np.arange(0,t[-1]+.2,.045),rng.random(len(np.arange(0,t[-1]+.2,.045)))**6); put(db(f(rng.normal(size=len(t)),'band',[1800,7000])*r),q[0],.045)
V='/tmp/fm/voice.wav'; import os
if os.path.exists(V): v,_=librosa.load(V,sr=SR); put(v,0,.80)
print(END,abs(m).max()); sf.write('/tmp/fm/snd.wav',np.clip(m,-.97,.97),SR)
