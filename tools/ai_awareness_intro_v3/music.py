"""Original procedural score for the intro: documentary pulse, ticking clock, drone, hits. 48 kHz stereo."""
import numpy as np, scipy.signal as ss, scipy.io.wavfile as wf, json, sys
SR=48000; rng=np.random.default_rng(7)
TL=json.load(open(sys.argv[1])); sc=TL['scenes']; L=TL['end']
t=np.arange(int(L*SR))/SR
def env(n,a,d,c=4):
    e=np.ones(n);na=max(1,int(a*SR));e[:na]=np.linspace(0,1,na);e[na:]=np.exp(-c*np.arange(n-na)/SR/max(d,1e-3));return e
def lp(x,f):b,a=ss.butter(2,f/(SR/2),'low');return ss.lfilter(b,a,x)
def hp(x,f):b,a=ss.butter(2,f/(SR/2),'high');return ss.lfilter(b,a,x)
def add(buf,x,at,g=1.0):
    i=int(at*SR);
    if i>=len(buf):return
    n=min(len(x),len(buf)-i);buf[i:i+n]+=x[:n]*g
mus=np.zeros(len(t))
# --- drone: D minor, slow swell, low-passed saws
for f,g in [(73.42,.5),(110.0,.25),(146.83,.18),(174.61,.12)]:
    mus+=g*lp(ss.sawtooth(2*np.pi*f*t)+ss.sawtooth(2*np.pi*f*1.004*t),600)
sw=0.35+0.25*np.sin(2*np.pi*t/9.0); mus*=sw*0.18
# --- piano-ish plucks (documentary motif) D F A C over first half, every beat at 84 bpm
beat=60/84; motif=[293.66,349.23,440.0,349.23,293.66,261.63,293.66,220.0]
for k in range(int(L/beat)):
    at=k*beat; f=motif[k%len(motif)]; n=int(1.2*SR); tt=np.arange(n)/SR
    note=(np.sin(2*np.pi*f*tt)+.4*np.sin(2*np.pi*2*f*tt)+.15*np.sin(2*np.pi*3*f*tt))*env(n,.004,.5,3)
    add(mus,note,at,0.11)
# --- ticking clock from scene 3 to 12 (tension), louder later
tick=hp(rng.standard_normal(int(.03*SR)),2500)*env(int(.03*SR),.0005,.01)
for k in np.arange(sc[3][0],sc[7][0],0.5):
    g=0.10+0.18*(k-sc[3][0])/(sc[7][0]-sc[3][0]); add(mus,tick*(1 if int(k*2)%2==0 else .6),k,g)
# --- heartbeat pulse in 9-11 (scary)
kt=np.arange(int(.3*SR))/SR; kick=np.sin(2*np.pi*np.cumsum(42+60*np.exp(-kt*30))/SR)*env(len(kt),.002,.18,2)
for k in np.arange(sc[4][0],sc[7][0],0.9):
    add(mus,kick,k,.45);add(mus,kick,k+.22,.3)
# --- riser into scene 7
rn=int(1.4*SR);rt=np.arange(rn)/SR;riser=(0.5*np.sin(2*np.pi*np.cumsum(150*8**(rt/1.4))/SR)+hp(rng.standard_normal(rn),1500)*(rt/1.4)**2)*(rt/1.4)**1.6
add(mus,riser,TL['hits'][1][0]-1.4,.35)
# --- silence at scene 12 (music cuts out) then gentle return at 13
a12,b12=sc[7]; i0=int(a12*SR); i1=int(b12*SR); mus[i0:i1]*=0.0
fade=np.ones(len(t)); fi=int(sc[8][0]*SR); fade[fi:fi+int(1.0*SR)]=np.linspace(0.2,1,int(1.0*SR))[:len(fade[fi:fi+int(1.0*SR)])]; mus*=fade
# end fade
fo=int(1.5*SR); mus[-fo:]*=np.linspace(1,0,fo)
# --- hits on key beats only
hn=int(1.8*SR);ht=np.arange(hn)/SR
boom=np.tanh(2*np.sin(2*np.pi*np.cumsum(32+60*np.exp(-ht*4))/SR))*env(hn,.002,.9,2)+0.5*lp(rng.standard_normal(hn),1500)*env(hn,.001,.08)
drum=np.sin(2*np.pi*np.cumsum(60+140*np.exp(-ht*25))/SR)*env(hn,.001,.35,2)+0.3*lp(rng.standard_normal(hn),3000)*env(hn,.001,.05)
sfx=np.zeros(len(t))
for at,x,g in TL['hits']:
    add(sfx,{'boom':boom,'drum':drum}[x],at,g)
# soft ticks on wheel morphs (scenes 3-5 starts)
tk=np.sin(2*np.pi*2200*np.arange(int(.08*SR))/SR)*env(int(.08*SR),.001,.03)
pass
mix=mus/ (np.max(np.abs(mus))+1e-9)*0.55 + sfx/(np.max(np.abs(sfx))+1e-9)*0.8
st=np.stack([mix,mix],1); st/=max(1,np.max(np.abs(st))/0.95)
wf.write(sys.argv[2],SR,(st*32767).astype(np.int16)); print('ok',L)
