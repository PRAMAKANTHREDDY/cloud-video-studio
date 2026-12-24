# takes + word times -> voice.wav (natural pauses, tamed) and align.json (seconds for every character of text.txt)
import json,re,sys,unicodedata,glob,numpy as np,librosa,soundfile as sf
SR=48000; U=json.load(open('/home/user/cloud-video-studio/scripts_in/telugu_usa_units.json'))['segments']; TX=open('/tmp/fm/text.txt').read()
R={int(re.search(r'seg_(\d+)',r['file'])[1]):r for r in json.load(open(sys.argv[1]))}; TK=json.load(open('/tmp/fm/takes.json'))      # {"0": path}
STT=[]; out=[]; AL=np.full(len(TX)+1,np.nan); T=0.; p=0; KEEP=.36; LONG=.44
def rms(x): f=librosa.feature.rms(y=x,frame_length=4096,hop_length=1024)[0]; return np.sqrt(np.mean(np.sort(f)[len(f)//3:]**2))
from scipy.signal import firwin2,fftconvolve
def ltas(x): S=librosa.feature.melspectrogram(y=librosa.resample(x,orig_sr=SR,target_sr=24000),sr=24000,n_fft=2048,hop_length=512,n_mels=24,fmin=80,fmax=10000); e=S.sum(0); S=S[:,e>np.percentile(e,95)*10**-2.5]; L=10*np.log10(S.mean(1)); return L-L.mean()
REF=ltas(librosa.load('/tmp/vo/voice-seg-2/seg_02.wav',sr=SR)[0]); MF=librosa.mel_frequencies(26,fmin=80,fmax=10000)[1:-1]
def match(x):      # gentle static tone match to the approved intro voice (no pitch or speed change)
    d=np.convolve(np.pad(REF-ltas(x),1,'edge'),[.25,.5,.25],'valid').clip(-5,5); fq=np.concatenate([[0],MF,[12000,SR/2]]); g=np.concatenate([[d[0]],d,[d[-1],d[-1]]]); h=firwin2(2049,fq/(SR/2),10**(g/20)); return fftconvolve(x,h)[1024:1024+len(x)].astype('float32')
for i,u in enumerate(U):
    x,_=librosa.load(TK[str(i)],sr=SR); x=match(x); iv=librosa.effects.split(x,top_db=38,frame_length=2048,hop_length=512); a,b=iv[0][0]/SR,iv[-1][1]/SR; a=max(0,a-.05); b=min(len(x)/SR,b+.10)
    cut=[]                                     # silences longer than LONG are shortened to KEEP, cut in their middle
    iw=librosa.effects.split(x,top_db=33,frame_length=2048,hop_length=512)
    for (s0,e0),(s1,e1) in zip(iw,iw[1:]):
        g=(s1-e0)/SR
        if g>LONG: c=(e0+s1)/2/SR; q=(g-KEEP)/2; cut.append((c-q,c+q))
    pc=[]; s=a
    for c0,c1 in cut: pc.append((s,c0)); s=c1
    STT.append(T+.03); pc.append((s,b)); mp=lambda t:T+sum(max(0,min(t,q)-w) for w,q in pc)
    st=TX.index(u,p); k=st; words=R[i]['words']; j=st
    for w in words:                            # script word -> its place in the text
        while True:
            c=''.join(ch for ch in unicodedata.normalize('NFC',TX[j:j+len(w['w'])+6]).replace('\u200c','')); 
            if re.sub(r'[^\u0C00-\u0C7F]','',c).startswith(w['w'][:3]): break
            j+=1
            if j>st+len(u): raise SystemExit((i,w))
        if w['heard'] and w['err']<.75: AL[j]=mp(w['t'])
        n=0; e=j
        while n<len(w['w']): n+=('\u0C00'<=TX[e]<='\u0C7F'); e+=1
        j=e
    p=st+len(u); y=[]
    for w,q in pc:
        z=x[int(w*SR):int(q*SR)].copy(); f=int(.01*SR); z[:f]*=np.linspace(0,1,f); z[-f:]*=np.linspace(1,0,f); y.append(z)
    y=np.concatenate(y); y*=.10/rms(y); out.append(y); T+=len(y)/SR; g=.38 if i<len(U)-1 else 1.0; out.append(np.zeros(int(g*SR))); T+=int(g*SR)/SR
    print(i,round(len(x)/SR,1),'->',round(len(y)/SR,1),'cuts',len(cut),'gain',round(float(.10/rms(x)),2))
for i,u in enumerate(U): AL[TX.index(u)]=STT[i]
AL[-1]=T; ok=~np.isnan(AL); AL=np.interp(np.arange(len(AL)),np.nonzero(ok)[0],AL[ok]); AL=np.maximum.accumulate(AL); json.dump([round(float(v),3) for v in AL],open('/tmp/fm/align.json','w')); sf.write('/tmp/fm/voice.wav',np.concatenate(out),SR); print('total',T)
