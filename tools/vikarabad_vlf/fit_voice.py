import json,numpy as np,scipy.io.wavfile as wf,re
W='/home/user/w/';s=json.load(open(W+'vp/segments.json'));T=55.0;tail=.30
xs=[wf.read(W+'vp/'+x['file'])[1].astype(np.float32)/32768 for x in s];sr=24000
g=(T-tail-sum(len(x) for x in xs)/sr)/11
o=np.zeros(int(T*sr),np.float32);t=0;L=[]
for x,q in zip(xs,s):
    a=int(t*sr);o[a:a+len(x)]+=x
    h=240;n=len(x)//h;db=20*np.log10(np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))+1e-9);v=db>-38
    ps=[];i=0
    while i<n:
        if not v[i]:
            j=i
            while j<n and not v[j]:j+=1
            if j-i>=9 and i>5 and j<n-5: ps.append((round(t+i/100,2),round(t+j/100,2)))
            i=j
        else:i+=1
    w=q['text'].split();c=np.cumsum([0]+[len(re.sub('[\u200c,.!?]','',k))+1.5 for k in w]);D=len(x)/sr
    L.append(dict(i=q['i'],t0=round(t,3),t1=round(t+D,3),pauses=ps,words=[(k,round(t+float(c[m]/c[-1])*D,2)) for m,k in enumerate(w)]))
    t+=D+g
wf.write(W+'voice.wav',sr,(np.clip(o,-1,1)*32767).astype(np.int16));json.dump(L,open(W+'lines.json','w'),ensure_ascii=False)
for l in L:print(l['i'],l['t0'],l['t1'],l['pauses'],' '.join(f'{a}@{b}' for a,b in l['words']))
