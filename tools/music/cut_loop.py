# best seamless 12 s section: compares the music just before the start with the music just before the end
import sys,glob,numpy as np,librosa,soundfile as sf
for p in sorted(glob.glob('/tmp/mu/ace/*/*.wav')):
    y,sr=librosa.load(p,sr=22050); x,SR=sf.read(p); hop=256
    C=librosa.feature.melspectrogram(y=y,sr=sr,hop_length=hop,n_mels=64,fmin=40); C=np.log1p(C*50); C=np.vstack([C/np.linalg.norm(C),librosa.feature.chroma_stft(y=y,sr=sr,hop_length=hop)/60]); fr=sr/hop
    on=librosa.onset.onset_strength(y=y,sr=sr,hop_length=hop); n=C.shape[1]; best=[]
    F=C/np.linalg.norm(C,axis=0,keepdims=True)
    for L in np.arange(int(11.4*fr),int(12.7*fr)):
        d=(F[:,:n-L]*F[:,L:]).sum(0); w=int(1.5*fr); s=np.convolve(d,np.ones(w)/w,'valid')
        for a in range(int(2*fr),min(len(s),n-L-w)): best.append((s[a],a,L))
    s,a,L=max(best); a0=a+int(np.argmax(on[a:a+int(.75*fr)])); print(p.split('/')[-1],'match',round(float(s),3),'start',round(a0/fr,2),'len',round(L/fr,3))
    A=int(a0/fr*SR)-int(.01*SR); N0=int(L/fr*SR); m=x.mean(1); r=m[A:A+int(.5*SR)]; q=m[A+N0-1200:A+N0+1200+len(r)]; c=np.correlate(q,r,'valid'); N=N0-1200+int(c.argmax()); f=int(.12*SR)
    z=x[A:A+N].copy(); t=np.linspace(0,np.pi/2,f)[:,None]; z[-f:]=z[-f:]*np.cos(t)**2+x[A-f:A]*np.sin(t)**2
    k=p.split('/')[-1][:-4]; sf.write(f'/tmp/mu/o/ai_{k}_loop.wav',z,SR); print('  loop',round(N/SR,2),'step',np.abs(z[-1]-z[0]).max().round(4))
