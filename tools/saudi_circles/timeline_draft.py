import json,re
L=json.load(open('../../scripts_in/saudi_circles_segments.json'))['segments'];t=.1;o=[]
for i,s in enumerate(L):
    ph=[p.strip() for p in re.split(r'(?<=[,.!?])\s+',s) if p.strip()];a=[];t0=t
    for p in ph: d=len(p)/17.2;a.append([round(t,2),round(t+d,2)]);t+=d
    o.append({'i':i,'t0':t0,'t1':t,'ph':a});print(i,len(ph),ph);t+=.15
open('build/lines.js','w').write('window.TL='+json.dumps({'L':o,'T':round(t,2)}));print(t)
