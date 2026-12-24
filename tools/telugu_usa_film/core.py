import os,json; os.chdir('/tmp/op')
exec(open('b4.py').read().replace("exec(open('b3.py').read().split(\"if __name__=='__main__'\")[0]","exec(open('b3.py').read().split(\"NOTE,NW=make_note()\")[0]").split("def look(")[0])
_s=open('intro.py').read(); exec("GOLD=(255,196,44); RED=(214,40,34); INK=(26,24,22); YEL=(255,221,38)")
exec(_s[_s.index("def golden("):_s.index("TM['im']=golden")]); exec(_s[_s.index("def fnt("):_s.index("# ================= scenes")])
exec(_s[_s.index("def old("):_s.index("YRS=list")])
def rings(g): return [np.array([v[:2] for v in p[0]],float) for p in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']])]
A_='/tmp/fm/a/'; BLU=(120,190,235); MUT=(196,202,212)
def skyfront(im,n=9,tol=3,ymax=.62):      # 1 where something stands in front of the sky
    s=cv2.GaussianBlur(cv2.resize(im.clip(0,255).astype('uint8'),(960,540),interpolation=cv2.INTER_AREA),(0,0),1.2); m=np.zeros((542,962),'uint8')
    for x in np.linspace(6,953,n).astype(int): cv2.floodFill(s.copy(),m,(int(x),3),0,(tol,)*3,(tol,)*3,4|(255<<8)|cv2.FLOODFILL_MASK_ONLY)
    k=(m[1:-1,1:-1]>0).astype('uint8'); k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((5,5))); k[int(540*ymax):]=0
    return 1-np.clip(cv2.GaussianBlur(cv2.resize(k.astype(F32),(W,H),interpolation=cv2.INTER_CUBIC),(0,0),1.6)*1.25-.12,0,1)
def kin(t,T,d=.18): return ss((t-T)/d)
def texts(b,items,t):      # items: (mask, colour, start time)
    for m,c,T in items:
        k=kin(t,T) if T>0 else 1
        if k<=0: continue
        if k<1: m=cv2.warpAffine(m,F32([[1,0,0],[0,1,(1-k)*26]]),(W,H))*k
        b=lay(b,m,c,.6)
    return b
def photo(key,items=(),front='m',win=(0,0,2560),z=.09,dx=-22,grow=.018,bs=1.6,mul=(1,1,1),fmul=1.,shade=.4,keep=.45,fill=False,age=0,gold=0,skyt=3,ymax=.62,path=None,drift=(0,0),c=(960,1080),pre=None):
    n=(path or A_)+key; s=scene(n,win,keep=keep,plain=front!='m')
    if fill: q=cv2.morphologyEx((s['a']>.4).astype('uint8'),cv2.MORPH_CLOSE,np.ones((41,41))); f=cv2.findContours(q,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0]; w=np.zeros_like(q); cv2.drawContours(w,f,-1,1,-1); s['a']=np.maximum(s['a'],blur(w.astype(F32),1.2)*(blur(w.astype(F32),1.2)>.5))
    if front!='m': _m=float(np.mean(s['d'])); s['d']=(_m+(s['d']-_m)*.42).astype(F32)      # straight walls must stay straight
    fr=skyfront(s['bg'],tol=skyt,ymax=ymax) if front=='sky' else None
    if gold: s['bg']=golden(s['bg']); s['im']=golden(s['im'])
    else: s['bg']=gbg(s['bg'],.55 if front!='m' else 1.); s['im']=gfg(s['im'],s['a'])
    if age: s['bg']=old(s['bg'],age); s['im']=old(s['im'],age)
    if pre: s=pre(s) or s
    def f(t):
        t0=t; t=float(6*(1-np.exp(-t/6))); b=dolly(s['bg'],s['d'],z*t*.5,dx*t); 
        if front=='m' and bs>0: b=blur(b,bs)
        b=b*np.array(mul,F32); p=b; b=texts(b,items,t0)
        if front=='sky': a=dolly(fr,s['d'],z*t*.5,dx*t)[...,None]; return b*(1-a)+p*a
        if front=='m':
            g,a=sub(s,1+grow*t,drift[0]*t,drift[1]*t,c); q=np.clip(blur(a,18)*1.1,0,1)*shade; b=b*(1-q[...,None]); return b*(1-a[...,None])+g*fmul*a[...,None]
        return b
    return f
CL='/mnt/project-files/long_03_telugu_usa/clips_found/'
def clip(name,D,items=(),ss0=0,speed=1.,crop=None,k=.6,mul=(1,1,1),dark=0,w=W,h=H,push=.012):
    vf=(f'crop={crop},' if crop else '')+f'setpts=PTS/{speed},fps=24,scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{h}'; n=int(D*24)+3
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss0),'-i','/tmp/cl/px/'+name+'.mp4','-vf',vf,'-frames:v',str(n),'-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout; V=np.frombuffer(r,'uint8').reshape(-1,h,w,3)
    if len(V)<n-3: print('SHORT CLIP',name,len(V),n)
    def f(t):
        x=V[min(int(t*24+.5),len(V)-1)].astype(F32); x=gbg(x,k)*np.array(mul,F32)*(1-dark)
        if (w,h)!=(W,H): return x
        s=1+push*t; x=cv2.warpAffine(x,F32([[s,0,960*(1-s)],[0,s,540*(1-s)]]),(W,H),borderMode=cv2.BORDER_REPLICATE); return texts(x,items,t)
    return f
def quote(key,txts,front=None,**kw):      # quote over a dark blurred photo
    s=scene(kw.pop('path',A_)+key,kw.get('win',(0,0,2560)),plain=True); B=blur(gbg(s['bg'],.8),kw.get('bl',9))*kw.get('lum',.42)
    def f(t):
        q=1+.02*t; b=cv2.warpAffine(B,F32([[q,0,960*(1-q)],[0,q,540*(1-q)]]),(W,H)); return texts(b,txts,t)
    return f
def tx(lines,cx=960,cy=540,f='P',s=110,lh=1.3,a='ms'):
    n=len(lines); return tmask(W,H,[(l,f,s,cx,int(cy+(i-(n-1)/2)*s*lh+s*.35),a) for i,l in enumerate(lines)]).astype(F32)/255
def faintdesk(im,a,sc,op,seed,base=None):
    B=WOOD if base is None else base; C=B.copy(); r=np.random.default_rng(seed); g=[(x,y) for y in range(-60,CH+200,300) for x in range(-100,CW+300,560)]; r.shuffle(g)
    for x,y in g: put(C,im,a,int(x+r.uniform(-90,90)),int(y+r.uniform(-60,60)),r.uniform(-38,38),sc,(14,18,18,.6))
    return cv2.addWeighted(C,op,B,1-op,0)
def tex(p,w): i=cv2.imread(p); i=cv2.resize(i,(w,round(i.shape[0]*w/i.shape[1])),interpolation=cv2.INTER_AREA); return i
def _cl(k): z=max(k[2],.69); hx,hy=1440-965/z,810-545/z; return (min(max(k[0],1440-hx),1440+hx),min(max(k[1],810-hy),810+hy),z,k[3]*.5,k[4]*.45,k[5]*.6)      # keep the camera inside the page
def desk(states,D,k0,k1,blr=.9,bm=cv2.BORDER_REFLECT_101,foc=.5):      # states: (page, start time); a new page replaces the old one with a short dissolve
    def f(t):
        i=max(j for j,(C,T) in enumerate(states) if t>=T or j==0); C,T=states[i]; k=min(1,(t-T)/.13) if i else 1
        if k<1: C=cv2.addWeighted(states[i-1][0],1-k,C,k,0)
        return desk_cam(C,t,_cl(k0),_cl(k1),max(D,.5),foc=foc,blr=blr,bm=bm)
    return f
def card(w,h,base=(240,235,224),seed=3,r=10): p=paper(base,False,seed)[:h,:w].copy(); return p,rr(w,h,r)
def man(h,col):       # simple standing figure
    w=int(h*.42); m=Image.new('L',(w*4,h*4)); d=ImageDraw.Draw(m); W4,H4=w*4,h*4; d.ellipse((W4*.29,0,W4*.71,H4*.19),fill=255); d.rounded_rectangle((W4*.10,H4*.21,W4*.90,H4*.62),int(W4*.22),fill=255); d.rounded_rectangle((W4*.24,H4*.45,W4*.485,H4),int(W4*.08),fill=255); d.rounded_rectangle((W4*.515,H4*.45,W4*.76,H4),int(W4*.08),fill=255)
    a=np.array(m.resize((w,h),Image.LANCZOS)).astype(F32)/255; g=np.linspace(1.08,.86,h)[:,None,None]; return np.clip(np.ones((h,w,3))*np.array(col[::-1])*g,0,255).astype('uint8'),a
def college(w):     # small paper college: block, columns, pediment, flag
    s=4; h=int(w*.8); m=Image.new('RGBA',(w*s,h*s),(0,0,0,0)); d=ImageDraw.Draw(m); X=w*s; Y=h*s; c=(244,238,226,255); k=(196,120,60,255); dk=(70,62,60,255)
    d.rectangle((X*.02,Y*.42,X*.98,Y*.94),fill=c); d.polygon([(X*.30,Y*.40),(X*.5,Y*.16),(X*.70,Y*.40)],fill=k); d.rectangle((X*.30,Y*.40,X*.70,Y*.94),fill=(255,250,240,255)); d.rectangle((X*.0,Y*.92,X,Y),fill=(150,130,110,255)); d.rectangle((X*.02,Y*.40,X*.30,Y*.45),fill=k); d.rectangle((X*.70,Y*.40,X*.98,Y*.45),fill=k)
    for i in range(3):
        for j in range(2):
            for o in(.05,.735): x=X*(o+i*.08); y=Y*(.52+j*.2); d.rectangle((x,y,x+X*.05,y+Y*.11),fill=(96,132,160,255))
    for i in range(4): x=X*(.34+i*.10); d.rectangle((x,Y*.46,x+X*.03,Y*.92),fill=(214,204,188,255))
    d.rectangle((X*.46,Y*.68,X*.54,Y*.92),fill=dk); d.line((X*.5,Y*.16,X*.5,0),fill=dk,width=int(X*.012)); d.polygon([(X*.505,0),(X*.62,Y*.045),(X*.505,Y*.09)],fill=(214,60,40,255))
    m=np.array(m.resize((w,h),Image.LANCZOS)); return m[...,2::-1].copy(),m[...,3].astype(F32)/255
def poly(m,pts,v=255): cv2.fillPoly(m,[np.round(np.asarray(q,float)*16).astype(np.int32) for q in pts],v,cv2.LINE_AA,4)
def marks(C,boxes,col=YEL):       # highlighter over printed words
    for x0,y0,x1,y1 in boxes: r=C[y0:y1,x0:x1].astype(F32); C[y0:y1,x0:x1]=(r*np.array(col[::-1],F32)/255*1.02).clip(0,255).astype('uint8')
def tw(t,f,s): return fnt(f,s).getlength(t)
DOL=tex('dollar.png',760); DOLA=np.ones(DOL.shape[:2],F32); VISs=cv2.resize(VIS,None,fx=.36,fy=.36,interpolation=cv2.INTER_AREA); VISa=rr(VISs.shape[1],VISs.shape[0],16); COVs=np.clip(cv2.resize(COV,(300,427),interpolation=cv2.INTER_AREA)*1.2+np.array([12,5,2]),0,255).astype('uint8'); COVa=rr(300,427,20)
RUP=tex(A_+'cash.png',2880)
