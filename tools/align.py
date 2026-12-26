import json,re,wave,numpy as np,torch,torchaudio,uroman as ur
from torchaudio.pipelines import MMS_FA as B
S=[x if isinstance(x,str) else x['text'] for x in json.load(open('qa_audio/al/s.json'))['segments']]
m=B.get_model(with_star=False).eval();tok=B.get_tokenizer();al=B.get_aligner();R=ur.Uroman();out=[]
for i,s in enumerate(S):
    w=wave.open(f'qa_audio/al/seg_{i:02d}.wav');sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
    x=torchaudio.functional.resample(torch.tensor(x)[None],sr,16000)
    W=[a for a in re.split(r'[\s,.!?]+',s) if a.strip('\u200c')];r=[re.sub('[^a-z]','',str(R.romanize_string(a)).lower()) for a in W]
    with torch.inference_mode(): e,_=m(x);sp=al(e[0],tok(r))
    k=x.shape[1]/e.shape[1]/16000
    L=[(a,b,round(q[0].start*k,2),round(q[-1].end*k,2),round(sum(t.score*len(t) for t in q)/sum(len(t) for t in q),2)) for a,b,q in zip(W,r,sp)];out.append(L)
    for l in L:print(i,*l,flush=True)
json.dump(out,open('asr_report.json','w'),ensure_ascii=False)
