import json,numpy as np,scipy.io.wavfile as wf,scipy.signal as ss,subprocess,sys
SR=48000; TL=json.load(open(sys.argv[1])); L=TL['end']; n=int((L+0.2)*SR)
vo=np.zeros(n)
for k,at in TL['vo']:
    raw=subprocess.run(['ffmpeg','-loglevel','error','-i',f'/tmp/vo/seg_{k:02d}.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(raw,np.float32).astype(np.float64)
    act=x[np.abs(x)>0.01]; rms=np.sqrt(np.mean(act**2)) if len(act) else 1
    x=x*(10**(-16/20)/rms); print(k,round(20*np.log10(rms),1))
    i=int(at*SR); m=min(len(x),n-i); vo[i:i+m]+=x[:m]
sr,mus=wf.read('/tmp/v3/score.wav'); mus=mus.astype(np.float64)/32768; mus=mus[:n] if len(mus)>=n else np.pad(mus,((0,n-len(mus)),(0,0)))
# duck: envelope of voice
envv=np.abs(vo); win=int(0.25*SR); envv=np.convolve(envv,np.ones(win)/win,'same'); duck=1-0.55*np.clip(envv/0.05,0,1)
mix=np.stack([vo,vo],1)*0.95+mus*0.42*duck[:,None]
mix/=max(1,np.max(np.abs(mix))/0.97)
wf.write(sys.argv[2],SR,(mix*32767).astype(np.int16)); print('mixed',L)
