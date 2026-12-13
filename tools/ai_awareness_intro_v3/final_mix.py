import json,numpy as np,scipy.io.wavfile as wf,subprocess
SR=48000;TL=json.load(open('/tmp/v3/tl.json'));L=TL['end'];n=int((L+0.2)*SR);SP=1.15
def load(f,ch=1):
    raw=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(raw,np.float32).astype(np.float64); return x if ch==1 else x.reshape(-1,ch)
vo=np.zeros(n)
for k,at in TL['vo']:
    x=load(f'/tmp/vo/seg_{k:02d}.wav')*(10**(-16/20)/0.142); i=int(at*SR); m=min(len(x),n-i); vo[i:i+m]+=x[:m]
hits=load('/tmp/v3/hits.wav')
hits=np.pad(hits,(0,max(0,n-len(hits))))[:n]
wf.write('/tmp/v3/_vo.wav',SR,vo.astype(np.float32)); wf.write('/tmp/v3/_hits.wav',SR,hits.astype(np.float32))
for s in ('vo','hits'):
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'/tmp/v3/_{s}.wav','-af',f'atempo={SP}','-ar',str(SR),'-ac','1',f'/tmp/v3/_{s}_f.wav'],check=True)
vo=load('/tmp/v3/_vo_f.wav'); hits=load('/tmp/v3/_hits_f.wav'); N=len(vo); T=N/SR
slam=(TL['scenes'][2][0]+TL['slam'])/SP; off=72.0-slam
mus=load('/tmp/mus/dl/Hiding_Your_Reality.mp3',2)[int(off*SR):int(off*SR)+N]
mus=np.pad(mus,((0,max(0,N-len(mus))),(0,0)))
mrms=np.sqrt(np.mean(mus**2)); mus=mus*(10**(-17/20)/mrms)
env=np.convolve(np.abs(vo),np.ones(int(.3*SR))/int(.3*SR),'same'); duck=1-0.5*np.clip(env/0.04,0,1)
g=np.ones(N)*duck
a,b=[x/SP for x in TL['scenes'][7]]  # "you can't see it": music drops out
i0,i1=int(a*SR),int(b*SR); r=int(0.15*SR)
g[i0:i1]*=0.08; g[i0-r:i0]*=np.linspace(1,0.08,r); g[i1:i1+int(.6*SR)]*=np.linspace(0.08,1,int(.6*SR))
fi=int(0.4*SR); g[:fi]*=np.linspace(0.5,1,fi)
fo=int(1.6*SR); g[-fo:]*=np.linspace(1,0,fo)
mix=np.stack([vo,vo],1)*0.95+mus*g[:,None]*0.9+np.stack([hits,hits],1)*0.55
mix/=max(1,np.max(np.abs(mix))/0.97)
wf.write('/tmp/v3/_mus_only.wav',SR,(mus*g[:,None]*0.9/max(1,np.max(np.abs(np.stack([vo,vo],1)*0.95+mus*g[:,None]*0.9))/0.97)).astype(np.float32))
wf.write('/tmp/v3/final_mix.wav',SR,(mix*32767).astype(np.int16)); print('T',round(T,2),'music offset',round(off,2),'slam at',round(slam,2))
