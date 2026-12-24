import json,glob,re,sys
T=json.load(open('/tmp/fm/takes_v2.json')); O=json.load(open('/tmp/fm/v1/takes.json')); M={'n1':'k1','n2':'c2','n3':'c3','n4':'c4','n5':'c5'}
k=lambda r:int(re.search(r'seg_(\d+)',r['file'])[1]); R={k(r):r for r in json.load(open('/tmp/fm/v1/ctc_all.json'))}
for i,p in T.items():
    g=re.search(r'/(n\d)/',p)
    if not g: continue
    f=glob.glob(f'/tmp/vo/{M[g[1]]}/*/ctc.json')
    if not f: print('old take for now',i); T[i]=O[i]; continue
    R[int(i)]=[r for r in json.load(open(f[0])) if k(r)==int(i)][0]
json.dump(list(R.values()),open('/tmp/fm/ctc_all.json','w'),ensure_ascii=False); json.dump(T,open('/tmp/fm/takes.json','w'))
A={2:[('పంతొమ్మిది',0,37.61)],3:[('ఈ',0,7.98),('అందరికీ',0,8.5),('ఒకేలా',0,8.98),('ఈ',1,10.65),('పంతొమ్మిది',0,27.46),('రెండు',0,36.38),('ఒకటి',0,36.85),('నూట',0,37.45),('రెండు',1,39.16)],
4:[('అరవై',0,5.4),('వేలకి',0,9.1),('రెండు',0,9.95),('తొంభై',0,11.83),('పంతొమ్మిది',0,26.8),('ముప్ఫై',0,33.42),('హైటెక్',1,37.95)],7:[('పంతొమ్మిది',0,17.10),('అలా',1,42.98),('ఈ',-1,43.3),('చక్రం',0,43.57)],
8:[('రెండు',0,8.12),('ముప్ఫై',0,11.58),('రెండు',1,13.74),('ఏకంగా',0,14.84),('అరవై',0,15.46),('అంటే',0,17.94),('ఒక్క',1,24.52),('ముప్ఫై',1,25.88),('పడిపోయింది',0,26.9),('హెచ్',0,28.23)]}
for i,L in A.items():
    if not re.search(r'/n\d/',T[str(i)]): continue
    W=R[i]['words']
    for w,n,t in L:
        q=[x for x in W if x['w']==w][n]; print(i,w,q['t'],'->',t); q.update(t=t,heard='x',err=0.)
    ts=[x['t'] for x in W if x['heard'] and x['err']<.75]; bad=[(x['w'],x['t']) for x,a,b in zip([x for x in W if x['heard'] and x['err']<.75][1:],ts,ts[1:]) if b<a]; print('order',bad)
json.dump(list(R.values()),open('/tmp/fm/ctc_all.json','w'),ensure_ascii=False)
