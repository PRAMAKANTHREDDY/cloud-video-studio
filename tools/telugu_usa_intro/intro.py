import json
exec(open("tl.py").read())
exec(open('b4.py').read()); exec(open('tl.py').read())
GOLD=(255,196,44); RED=(214,40,34); INK=(26,24,22); YEL=(255,221,38)
for s in(TX,EM,CP,WK,SK,LB,PL): look(s)
def golden(im,warm=1.):      # late-sun grade for the temple: deep teal sky, warm light from the upper right
    h,w=im.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(F32); y/=h; x/=w; b,g,r=im[...,0],im[...,1],im[...,2]; sk=np.clip((b-r-25)/50,0,1)*np.clip((b-g-8)/22,0,1)*np.clip((b-70)/40,0,1); sk=np.clip(blur(sk,1.2),0,1)[...,None]
    o=tone(im,.98,(.03,.008,-.004),(-.24,-.05,.10),1.18,.6); gy=np.clip(y*1.7,0,1)[...,None]; top=np.array([96,62,26],F32); low=np.array([120,158,226],F32); l=(im@F32([.11,.59,.30]))[...,None]/118; S=(top*(1-gy)+low*gy)*np.clip(l,.55,1.35)
    o=o*(1-sk*.86)+S*sk*.86; sun=np.exp(-(((x-1.0)/.75)**2+((y-.10)/.75)**2))[...,None]; o=o*(.70+.42*sun)+sun*np.array([26,62,104],F32)*.55*warm; return o*(1-.30*np.clip((y-.62)/.38,0,1))[...,None]
TM['im']=golden(TM['im'])
# ---------- helpers ----------
def fnt(n,s): return ImageFont.truetype({'A':'Abril.ttf','M':'Marker.ttf','B':'/tmp/op/InterB.ttf','R':'/tmp/op/InterR.ttf','P':'/tmp/op/Play.ttf'}[n],s)
def tmask(w,h,items):       # items: text,font,size,x,y,anchor[,rot]
    m=Image.new('L',(w,h)); d=ImageDraw.Draw(m)
    for t,f,s,x,y,a in items: d.text((x,y),t,font=fnt(f,s),fill=255,anchor=a)
    return np.array(m)
def big(t,width,cx,cy,f='A',maxh=330):       # one word as a full-frame mask
    s=100; bb=fnt(f,s).getbbox(t,anchor='ls'); s=int(min(100*width/(bb[2]-bb[0]),100*maxh/(-bb[1]))); bb=fnt(f,s).getbbox(t,anchor='ls'); return tmask(W,H,[(t,f,s,cx-(bb[2]+bb[0])//2,cy-(bb[3]+bb[1])//2,'ls')]).astype(F32)/255
def two(a,b): return np.maximum(a,b)
def stroke(m_shape,p0,p1,k,th,seed=1):       # felt-marker line drawn from p0 to p1, k = 0..1
    h,w=m_shape; c=Image.new('L',(w,h)); d=ImageDraw.Draw(c); r=np.random.default_rng(seed); n=int(np.hypot(p1[0]-p0[0],p1[1]-p0[1])/5)
    for i in range(int(n*k)):
        u=i/n; x=p0[0]+(p1[0]-p0[0])*u; y=p0[1]+(p1[1]-p0[1])*u+np.sin(u*3.1)*th*.35; q=th/2*(.86+.16*np.sin(u*9+seed)); d.ellipse((x-q*.7,y-q,x+(p1[0]-p0[0])/n+q*.7,y+q),fill=255)
    return np.array(c).astype(F32)/255
def shot(sc,text,z=.09,bgdx=-25,mv=(1.0,.022,0,0),c=(960,1080),bs=2.2,mul=(1,1,1),shade=.4,col=IV,extra=None):
    def f(t):
        b=dolly(sc['bg'],sc['d'],z*t*.5,bgdx*t); b=blur(b,bs) if bs>0 else b; b=b*np.array(mul,F32)
        for m,cc in ([(text,col)] if not isinstance(text,list) else text): b=lay(b,m,cc,.6)
        if extra: b=extra(b,t)
        if mv is None: return b
        a0,b0,dx,dy=mv; fg,a=sub(sc,a0+b0*t,dx*t,dy*t,c); q=np.clip(blur(a,18)*1.1,0,1)*shade; b=b*(1-q[...,None]); return b*(1-a[...,None])+fg*a[...,None]
    return f
def small(t,x,y,s=34,a='ls',f='B'): return tmask(W,H,[(t,f,s,x,y,a)]).astype(F32)/255
# ---------- desk: a big flat page filmed by a tilted camera with a shallow lens ----------
CW,CH=2880,1620
def desk_cam(C,t,k0,k1,T,foc=.5,blr=1.,ease=True,bm=cv2.BORDER_REPLICATE):    # key = (cx,cy,zoom,rx,ry,rz)
    u=min(t/T,1); u=.5*u+.5*ss(u) if ease else u; cx,cy,s,ax,ay,az=[a+(b-a)*u for a,b in zip(k0,k1)]; ax,ay,az=np.radians([ax,ay,az])
    Rx=np.array([[1,0,0],[0,np.cos(ax),-np.sin(ax)],[0,np.sin(ax),np.cos(ax)]]);Ry=np.array([[np.cos(ay),0,np.sin(ay)],[0,1,0],[-np.sin(ay),0,np.cos(ay)]]);Rz=np.array([[np.cos(az),-np.sin(az),0],[np.sin(az),np.cos(az),0],[0,0,1]]); R=Rz@Rx@Ry*s; f=1900.
    M=np.array([[f,0,960],[0,f,540],[0,0,1.]])@np.array([[R[0,0],R[0,1],0],[R[1,0],R[1,1],0],[-R[2,0],-R[2,1],f]])@np.array([[1,0,-cx],[0,1,-cy],[0,0,1.]])
    im=cv2.warpPerspective(C,M,(W,H),flags=cv2.INTER_AREA if s<.9 else cv2.INTER_LINEAR,borderMode=bm).astype(F32)
    k=np.clip((np.abs(np.linspace(0,1,H,dtype=F32)-foc)-.26)/.5,0,1)[:,None,None]*blr; im=im*(1-k)+blur(im,7)*k
    x=xx/W; y=yy/H; win=np.clip(1.10-.95*np.abs(x*.75+y*.45-.52),.55,1.08); return im*win[...,None]*np.array([.99,.99,1.03],F32)
def put(C,im,a,cx,cy,rot=0,sc=1.,sh=(10,14,12,.5)):   # lay a cut paper / object on the page with a real contact shadow
    h,w=im.shape[:2]; th=np.radians(rot); R=F32([[np.cos(th)*sc,np.sin(th)*sc,0],[-np.sin(th)*sc,np.cos(th)*sc,0]]); R[:,2]=[cx-(R[0,0]*w/2+R[0,1]*h/2),cy-(R[1,0]*w/2+R[1,1]*h/2)]
    r=int(np.hypot(w,h)*sc/2)+60; x0,y0,x1,y1=max(0,int(cx-r)),max(0,int(cy-r)),min(C.shape[1],int(cx+r)),min(C.shape[0],int(cy+r)); R[:,2]-=[x0,y0]; S_=(x1-x0,y1-y0)
    A=cv2.warpAffine(a.astype(F32),R,S_,flags=cv2.INTER_AREA if sc<.7 else cv2.INTER_LINEAR); I=cv2.warpAffine(im,R,S_,flags=cv2.INTER_AREA if sc<.7 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); roi=C[y0:y1,x0:x1].astype(F32)
    if sh: s=blur(cv2.warpAffine(A,F32([[1,0,sh[0]],[0,1,sh[1]]]),S_),sh[2])*sh[3]; s=np.maximum(s,blur(A,3)*.35); roi*=(1-s[...,None])
    C[y0:y1,x0:x1]=(roi*(1-A[...,None])+I*A[...,None]).clip(0,255).astype('uint8')
def ink(C,items,col,al=1.):
    if al<=0: return
    m=tmask(C.shape[1],C.shape[0],items).astype(F32)/255*al; ys=np.where(m.max(1)>0)[0]; y0,y1=ys[0],ys[-1]+1; r=C[y0:y1]; r[:]=(r*(1-m[y0:y1,:,None])+np.array(col[::-1],F32)*m[y0:y1,:,None]).astype('uint8')
def paper(base=(226,219,206),grid=True,seed=2):
    r=np.random.default_rng(seed); n=lambda s,g:cv2.resize(r.normal(size=(max(2,CH//s),max(2,CW//s))).astype(F32),(CW,CH),interpolation=cv2.INTER_CUBIC)*g
    x=np.ones((CH,CW),F32)+n(1,.018)+n(3,.012)+n(160,.020)+n(420,.02); fold=np.zeros_like(x)
    for q in(CW//2,): fold[:,q-3:q+3]=-.06; fold[:,q+3:q+10]=.04
    x+=cv2.GaussianBlur(fold,(0,0),2.5); C=x[...,None]*np.array(base[::-1],F32)
    if grid:
        for q in range(0,CW,90): C[:,q:q+2]*=.95
        for q in range(0,CH,90): C[q:q+2]*=.95
    return C.clip(0,255).astype('uint8')
def halftone(g,cell=5):
    h,w=g.shape; y,x=np.mgrid[0:h,0:w].astype(F32); d=(np.cos((x+y)*np.pi/cell)+np.cos((x-y)*np.pi/cell))*.25+.5; g=g.astype(F32)/255; return np.clip(g*.80+(np.clip((g-d)*5+.5,0,1))*.20,0,1)
WOOD=cv2.resize(cv2.imread('pp.png')[0:560,2230:3000],(CW,CH),interpolation=cv2.INTER_CUBIC); WOOD=gbg(WOOD.astype(F32),1.); WOOD=(WOOD*np.array([.62,.46,.36],F32)*.62).astype('uint8')
# passport cover, flattened from the real photo
_p=cv2.imread('pp.png'); PW,PH=520,740; COV=cv2.warpPerspective(_p,cv2.getPerspectiveTransform(F32([[210,138],[676,28],[1088,578],[483,860]])/.4,F32([[-4,-4],[PW+4,-4],[PW+4,PH+4],[-4,PH+4]])),(PW,PH)); COV=np.clip(COV.astype(F32)*1.18,0,255).astype('uint8')
def rr(w,h,r): m=Image.new('L',(w*2,h*2)); ImageDraw.Draw(m).rounded_rectangle((3,3,w*2-4,h*2-4),r*2,fill=255); return np.array(m.resize((w,h),Image.LANCZOS)).astype(F32)/255
COVA=rr(PW,PH,34); VIS=cv2.imread('visa.png')[20:1680,24:2536]; VISA=rr(VIS.shape[1],VIS.shape[0],40)
# ================= scenes =================
def G(n,win=(0,0,2560),poly=None,keep=.45,plain=False,k=1.,fgk=None):
    s=scene(n,win,poly,keep,plain); s['bg']=gbg(s['bg'],k); s['im']=gfg(s['im'],s['a'],k); return s
def skymask(n,win,hsvtest):       # building = everything that is not sky
    im=cv2.imread(n+'.png'); m=hsvtest(im).astype('uint8'); c,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=4); sk=np.isin(l,[i for i in range(1,c) if st[i,1]<8 and st[i,4]>4000]); x,y,w=win; h=round(w*9/16)
    a=255-cv2.morphologyEx(sk.astype('uint8')*255,cv2.MORPH_CLOSE,np.ones((3,3))); return cv2.GaussianBlur(cv2.resize(a[y:y+h,x:x+w],(W,H),interpolation=cv2.INTER_AREA),(0,0),.9).astype(F32)/255
# Chilkur gate with devotees: the tower stands in front of the word
CR=scene('temple',(0,480,3000),plain=True); CR['bg']=golden(CR['bg'])
CRA=cv2.imread('temple_m.png',0); _k=np.zeros_like(CRA); _k[600:1330,1300:2330]=1; CRA=np.where(CRA>120,CRA,0).astype('uint8')*_k
CRA=np.clip(cv2.resize(CRA[480:480+1688],(W,H),interpolation=cv2.INTER_AREA).astype(F32)/255*2-.8,0,1); hyd0=big('HYDERABAD',1000,1290,112,maxh=135)
CV=scene('temple',(500,430,2400),plain=True); CV['bg']=golden(CV['bg']); _k=cv2.imread('temple_m.png',0); _q=np.zeros_like(_k); _q[600:1330,1300:2330]=1; _k=np.where(_k>120,_k,0).astype('uint8')*_q; CVA=np.clip(cv2.resize(_k[430:1780,500:2900],(W,H),interpolation=cv2.INTER_AREA).astype(F32)/255*2-.8,0,1)
hyd=two(big('VISA',360,650,300,maxh=190),big('BALAJI',560,1530,300,maxh=190))
def vbal(t):
    A=.08*(.2+t*.5); b=dolly(CV['bg'],CV['d'],A,-14*t,c=(1010,560),base=.3); a=dolly(CVA,CV['d'],A,-14*t,c=(1010,560),base=.3)[...,None]; return b
CR=scene('temple',(0,250,3000),plain=True); _o=CR['bg']; CR['bg']=golden(CR['bg'])
def sky_of(im):       # everything that is not sky stands in front of the word: tower, leaves, gate, wall
    b,g,r=im[...,0],im[...,1],im[...,2]; k=(((b-r)>28)&((b-g)>12)&(b>75)).astype('uint8'); k[760:]=0; k[:,:560]=0; c,l,st,_=cv2.connectedComponentsWithStats(k); k=np.isin(l,[i for i in range(1,c) if st[i,4]>250]).astype(F32); return cv2.GaussianBlur(k,(0,0),1.0)
SKY=sky_of(_o); _hb=(800,1865,70,440)
def _hyd():         # tall carved letters: sunset gradient on the face, bronze depth on the side
    f=ImageFont.truetype('Abril.ttf',400); t='HYDERABAD'; L=[]; x=0
    for ch in t: bb=f.getbbox(ch,anchor='ls'); L.append((ch,x-bb[0])); x+=bb[2]-bb[0]+16
    k=(_hb[1]-_hb[0])/x; h=_hb[3]-_hb[2]; cap=-f.getbbox('H',anchor='ls')[1]; O=[]
    for ch,px in L:
        m=Image.new('L',(int(x)+60,460)); ImageDraw.Draw(m).text((px+20,cap+20),ch,font=f,fill=255,anchor='ls'); a=np.array(m).astype(F32)/255; O.append(cv2.warpAffine(a,F32([[k,0,_hb[0]-20*k],[0,h/cap,_hb[2]-20*h/cap]]),(W,H)))
    return O
HYL=_hyd()
def crowd(t):
    b=CR['bg']; fc=np.zeros((H,W),F32); sd=np.zeros((H,W),F32)
    for i,m in enumerate(HYL):
        k=out((t+.10-i*.028)/.42); dy=(1-k)*330; q=cv2.warpAffine(m,F32([[1,0,0],[0,1,dy]]),(W,H)); fc=np.maximum(fc,q)
    for d in range(2,17,2): sd=np.maximum(sd,cv2.warpAffine(fc,F32([[1,0,-d*.75],[0,1,d*.9]]),(W,H)))
    g=np.clip((yy-_hb[2])/(_hb[3]-_hb[2]),0,1)[...,None]; face=np.array([232,250,255],F32)*(1-g)+np.array([70,168,255],F32)*g; sh=np.exp(-((xx-(620+900*t)+.5*yy)/90)**2)[...,None]*.35; face=np.minimum(face*(1+sh),255)
    side=np.array([24,52,112],F32)*(1.15-.5*g); gl=blur(fc,34)[...,None]*.30
    w=b*(1-gl)+np.array([90,170,255],F32)*gl; w=w*(1-sd[...,None])+side*sd[...,None]; w=w*(1-fc[...,None])+face*fc[...,None]
    im=b*(1-SKY[...,None])+w*SKY[...,None]; A=.05*(.2+t*.35); return dolly(im,CR['d']*0+.45,A,-8*t,c=(1300,560),base=.3)
# tower gods, with a marigold garland close to the lens
GT=scene('temple',(1180,640,1240),plain=True); GT['bg']=golden(GT['bg'])
_g=cv2.imread(glob.glob(P+'*/B3_2_*')[0]); GR=cv2.resize(_g,(1500,2256),interpolation=cv2.INTER_AREA)
def garland(t):
    A=.10*(.2+t*.4); b=dolly(GT['bg'],GT['d'],A,20*t,base=.3); a=dolly(GTA,GT['d'],A,20*t,base=.3)[...,None]; return lay(b,ASK,IV,.6)*(1-a)+b*a
ASK=tmask(W,H,[('THEY','A',158,592,400,'rs'),('ASK','A',158,1290,310,'ls'),('FOR','A',158,1290,468,'ls')]).astype(F32)/255; GTA=np.clip(cv2.resize(_k[640:640+698,1180:2420],(W,H),interpolation=cv2.INTER_CUBIC).astype(F32)/255*2-.8,0,1); GTA=blur(GTA,1.2)
# health / money / visa
PI=G('pills',(0,0,2560),plain=True)
PI['bg'][:,730:1230]=PI['bg'][:,690:700].mean((0,1)); health=big('HEALTH',1500,960,540,maxh=360); STH=lambda k:stroke((H,W),(170,640),(1760,470),k,46,3)
def pills(t):
    b=blur(dolly(PI['bg'],PI['d'],.05*t,0),1.5)*.75; b=lay(b,health,IV,.7); a=PI['a']*(np.abs(xx-979)<232); f,a2=sub(dict(im=PI['im'],a=a.astype(F32)),1+.03*t,0,0,(979,560)); _y=int(1300*max(0,(t-KH+.28)/.42)**2.2); f=np.roll(f,_y,0) if 0<_y<H else f; a2=np.concatenate([np.zeros((min(_y,H),W),F32),a2[:max(0,H-_y)]]); a2=a2[...,None]; b=b*(1-blur(a2[...,0],16)[...,None]*.5); b=b*(1-a2)+f*a2
    k=ss((t-KH)/.20); return lay(b,STH(k),RED,.35) if k>0 else b
_d=cv2.imread('dollar.png'); _d=cv2.resize(_d,None,fx=1.15,fy=1.15,interpolation=cv2.INTER_CUBIC); DA=np.ones(_d.shape[:2],F32); _dg=np.clip(_d.astype(F32)*np.array([.84,.92,.93]),0,255).astype('uint8')
MC=WOOD.copy(); _r=np.random.default_rng(4)
for q in range(26): put(MC,_dg,DA,int(_r.uniform(100,CW-100)),int(_r.uniform(100,CH-100)),_r.uniform(-80,80),.72,(16,22,20,.6))
MC=(MC*.55).astype('uint8'); ink(MC,[('MONEY','A',620,CW//2,985,'ms')],IV)
for x,y,r in((640,1180,14),(1500,1260,-9),(2330,1170,17)): put(MC,_dg,DA,x,y,r,.72,(20,28,24,.65))
MM=stroke((CH,CW),(420,960),(2480,660),1,74,5)
def money(t):
    C=MC; k=ss((t-KM)/.20)
    if k>0: C=C.copy(); m=np.where(np.arange(CW)<420+2100*k+40,MM,0)[...,None].astype(F32); y0,y1=560,1100; C[y0:y1]=(C[y0:y1]*(1-m[y0:y1])+np.array(RED[::-1],F32)*m[y0:y1]).astype('uint8')
    return desk_cam(C,t,(1440,850,.70,12,-6,-3),(1440,850,.735,10,-4,-2),1.2,bm=cv2.BORDER_REFLECT_101)
VC=cv2.resize(VIS,(CW,round(CW*VIS.shape[0]/VIS.shape[1])),interpolation=cv2.INTER_CUBIC)[:CH]; VC=np.vstack([VC,VC[::-1][:CH-VC.shape[0]]]) if VC.shape[0]<CH else VC; VC=(gbg(VC.astype(F32),.8)*.62).astype('uint8'); usv=big('US VISA',1640,960,250,maxh=330)
_i=cv2.resize(cv2.imread('pp.png'),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA).astype(F32); _m=cv2.resize(cv2.imread('pp_m.png',0),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA).astype(F32)/255; _m=np.clip((_m-.45)/.48,0,1); PS=dict(im=gfg(_i,_m),a=_m)
def visa(t):
    b=desk_cam(VC,t,(1300,960,.98,14,-8,-5),(1370,960,1.03,12,-6,-4),1.2,blr=.6); b=lay(b,usv,IV,.75); s=.80+.025*t; M=F32([[s,0,1010-s*800],[0,s,700-s*560]]); f=cv2.warpAffine(PS['im'],M,(W,H)); a=cv2.warpAffine(PS['a'],M,(W,H)); q=blur(cv2.warpAffine(a,F32([[1,0,-18],[0,1,22]]),(W,H)),20)*.6; b=b*(1-q[...,None]); a=a[...,None]; return b*(1-a)+f*a
# newspaper
NP=paper(); I0=INK
ink(NP,[('HYDERABAD','P',46,150,150,'ls'),('MAY 2026','P',46,CW-150,150,'rs')],I0); cv2.rectangle(NP,(150,180),(CW-150,188),INK[::-1],-1); cv2.rectangle(NP,(150,198),(CW-150,201),INK[::-1],-1)
cv2.circle(NP,(2210,760),560,YEL[::-1],-1,cv2.LINE_AA)
HL=[("The ‘Visa Cartel’",420),("has its own",645),("‘Visa Temple’",870),("in Hyderabad.",1095)]
ink(NP,[(a,'P',214,150,y,'ls') for a,y in HL],I0)
ink(NP,[('US SENATOR ERIC SCHMITT, ON X','B',50,154,1225,'ls'),('He wrote this on 13 May 2026, about the Chilkur Balaji temple.','R',42,154,1300,'ls'),('Quote as reported by Deccan Chronicle and The American Bazaar.','R',34,154,1500,'ls')],I0); cv2.rectangle(NP,(150,1400),(1250,1404),INK[::-1],-1)
_s=cv2.imread('sen.png',-1); _g=cv2.createCLAHE(1.6,(6,6)).apply(cv2.cvtColor(_s[...,:3],cv2.COLOR_BGR2GRAY)); _q=1330/_s.shape[0]; _g=cv2.resize(_g,None,fx=_q,fy=_q,interpolation=cv2.INTER_AREA); _a=cv2.resize(_s[...,3],(_g.shape[1],_g.shape[0]),interpolation=cv2.INTER_AREA).astype(F32)/255; _h=halftone(_g)[...,None]*np.array([232,240,246],F32)
put(NP,_h.clip(0,255).astype('uint8'),_a,2215,CH-1330//2+6,0,1.,(14,10,18,.45))
_f=ImageFont.truetype('Play.ttf',214); _x1=150+_f.getlength("‘Visa Temple’"); HB=(135,700,int(_x1)+18,905)
PX=560; _p=paper(grid=False,seed=3); NP=np.hstack([_p[:,300:300+PX],NP,_p[:,900:900+PX]]); NP=np.vstack([cv2.flip(np.hstack([_p[:,300:300+PX],_p,_p[:,900:900+PX]])[:PX],0),NP]); HB=(HB[0]+PX,HB[1]+PX,HB[2]+PX,HB[3]+PX)
def news(t,T0=.75,cam=0):
    C=NP; k=ss((t-T0)/.32)
    if k>0:
        C=C.copy(); x0,y0,x1,y1=HB; xe=int(x0+(x1-x0)*k); r=C[y0:y1,x0:xe].astype(F32); C[y0:y1,x0:xe]=(r*np.array(YEL[::-1],F32)/255*1.02).clip(0,255).astype('uint8')
    if cam==0: return desk_cam(C,t,(1410+PX,765+PX,.63,9,7,1.5),(1420+PX,775+PX,.66,6,4,1),1.9,blr=.5)
    return desk_cam(C,t,(960+PX,740+PX,.90,12,8,2.5),(970+PX,750+PX,.96,9,5,1.5),2.1,blr=.9)
# India on the desk
_st=json.load(open('/home/user/cloud-video-studio/assets/maps/india_states.json'))['features']; _of=json.load(open('/home/user/cloud-video-studio/assets/maps/india_official.json'))['features']
def rings(g): return [p[0] for p in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']])]
def pj(p,s=50.,cx=82.3,cy=22.6): p=np.array(p)[:,:2]; return np.stack([1440+(p[:,0]-cx)*s*.93,810-(p[:,1]-cy)*s],1)
def pm(gs):
    m=np.zeros((CH,CW),'uint8')
    for g in gs: cv2.fillPoly(m,[np.round(pj(r)*16).astype(np.int32) for r in rings(g)],255,cv2.LINE_AA,4)
    return m
def indmap(lift,txt=False):
    C=paper((44,58,78),True,5); ink(C,[('INDIA','A',430,1500,620,'ls')],IV) if txt else None; ind=pm([f['geometry'] for f in _of]).astype(F32)/255; tex=paper((232,224,208),False,6)
    s=blur(cv2.warpAffine(ind,F32([[1,0,20],[0,1,26]]),(CW,CH)),18)*.6; C=(C*(1-s[...,None])); C=C*(1-ind[...,None])+tex*ind[...,None]; e=np.zeros((CH,CW),'uint8')
    for f in _st: cv2.polylines(e,[np.round(pj(r)*16).astype(np.int32) for r in rings(f['geometry'])],True,255,2,cv2.LINE_AA,4)
    C=C*(1-(e/255.*.35*ind)[...,None]); 
    if lift:
        tw=[f['geometry'] for f in _st if f['properties']['name'] in('Telangana','Andhra Pradesh')]; m=pm(tw).astype(F32)/255; C=C*(1-(cv2.dilate(m,np.ones((3,3)))*.55)[...,None]); u=cv2.warpAffine(m,F32([[1.10,0,-1500*.10-20*lift],[0,1.10,-1130*.10-34*lift]]),(CW,CH)); s=blur(cv2.warpAffine(u,F32([[1,0,26],[0,1,40]]),(CW,CH)),18)*.7; C=C*(1-s[...,None]); gt=paper((255,190,40),False,7); C=C*(1-u[...,None])+gt*u[...,None]
        l=np.zeros((CH,CW),'uint8'); cv2.polylines(l,[np.round((pj(r)*1.10+np.array([-150-20*lift,-113-34*lift]))*16).astype(np.int32) for g in tw for r in rings(g)],True,255,3,cv2.LINE_AA,4); C=C*(1-(l/255.*.45)[...,None])
    return C.clip(0,255).astype('uint8')
M0,M1=indmap(0,True),indmap(1,True); MP=indmap(1)
def tmap(t):
    k=ss((t-KT)/.22); C=M1 if k>=1 else M0 if k<=0 else cv2.addWeighted(M0,1-k,M1,k,0); return desk_cam(C,t,(1730,790,.68,14,-7,-3),(1700,860,.74,11,-4,-2),2.)
for _e in('.png','_m.png'):
    _i=cv2.imread('women'+_e); _i=cv2.copyMakeBorder(_i,520,0,340,340,cv2.BORDER_CONSTANT,value=(0,0,0)); cv2.imwrite('womenp'+_e,_i if _e=='.png' else _i[...,0],[1<<4,1])
np.save('womenp_d.npy',cv2.copyMakeBorder(cv2.resize(np.load('women_d.npy').astype(F32),(640,360)),130,0,85,85,cv2.BORDER_REPLICATE))
WM=G('womenp',(340,0,2560),k=.8); WM['a']=np.clip((WM['a']-.03)*4,0,1); _q=cv2.morphologyEx((WM['a']>.5).astype('uint8'),cv2.MORPH_CLOSE,np.ones((25,25))).astype(F32); WM['a']=np.maximum(WM['a'],blur(_q,1.5)*(yy>470)); w2=big('2 STATES',1560,960,330,maxh=330)
M7=M1.copy()
def seven(t):
    b=desk_cam(MP,t,(1690,1060,1.02,16,-7,-3),(1680,1060,1.09,13,-5,-2),1.2,blr=.7); b=lay(b,SV,IV,.7); return lay(b,SV2,IV,.4)
SV=big('7%',760,1420,420,maxh=430); SV2=small('OF INDIA’S PEOPLE',1420,740,62,'ms')
def _gar():
    y=np.arange(H)[:,None]; im=np.zeros((H,W,3),F32); a=np.zeros((H,W),F32)
    for x0,wd,ph in((70,95,0),(1850,110,1.3)):
        e=wd*(1+.10*np.sin(y/21.+ph))+0; m=np.clip((e-np.abs(xx-x0-10*np.sin(y/260.+ph)))/10,0,1); a=np.maximum(a,m)
    g=cv2.resize(GR,(W,round(W*GR.shape[0]/GR.shape[1])))[:H].astype(F32); return blur(gfg(g),5),blur(a,6)
GI,GA=_gar(); _g0=garland
def garland(t):
    b=_g0(t); M=F32([[1+.05*t,0,-48*t],[0,1+.05*t,-27*t]]); a=cv2.warpAffine(GA,M,(W,H),borderMode=cv2.BORDER_REPLICATE)[...,None]; return b*(1-a)+cv2.warpAffine(GI,M,(W,H),borderMode=cv2.BORDER_REPLICATE)*a
women=shot(WM,w2,mul=(.62,.58,.6),bgdx=-30,bs=5)
# 2023, the old consulate
_i=cv2.copyMakeBorder(cv2.imread('consul.png'),420,0,0,0,cv2.BORDER_CONSTANT,value=(16,8,6)); _r=np.linspace(0,1,120)[:,None,None]; _i[420:540]=(_i[420:540]*_r+np.array([16,8,6])*(1-_r)).astype('uint8') if 0 else _i[420:540]; cv2.imwrite('consulp.png',_i,[1<<4,1]); cv2.imwrite('consulp_m.png',np.zeros(_i.shape[:2],'uint8')+255); np.save('consulp_d.npy',cv2.copyMakeBorder(cv2.resize(np.load('consul_d.npy').astype(F32),(640,360)),105,0,0,0,cv2.BORDER_REPLICATE))
CN=G('consulp',(0,0,2560),plain=True,k=.4); y23=big('2023',1100,960,215,maxh=330)
CNA=np.zeros((H,W),'uint8'); cv2.fillPoly(CNA,[np.int32([(0,470),(60,440),(450,430),(520,380),(700,352),(960,316),(1250,390),(1330,410),(1500,400),(1920,340),(1920,1080),(0,1080)])],255); CNA=blur(CNA.astype(F32)/255,2.)
def consul(t):
    b=dolly(CN['bg'],CN['d'],.06*t,-20*t); a=dolly(CNA,CN['d'],.06*t,-20*t)[...,None]; return lay(b,y23,IV,.5)*(1-a)+b*a
# many visas on one desk
VS=WOOD.copy(); _r=np.random.default_rng(9); _v=cv2.resize(VIS,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); _va=rr(_v.shape[1],_v.shape[0],20); _vg=np.clip(_v*.86,0,255).astype('uint8')
for q in range(22): put(VS,_vg,_va,250+(q*7%6)*480+_r.uniform(-70,70),120+(q%5)*350+_r.uniform(-50,50),_r.uniform(-26,26),.62,(18,24,20,.6))
VS=(VS*.55).astype('uint8'); ink(VS,[('STUDENT VISAS','A',330,CW//2,900,'ms')],IV)
for x,y,r in((430,1080,12),(1230,1190,-7),(2050,1100,9),(2700,1220,-14)): put(VS,_vg,_va,x,y,r,.62,(22,30,24,.65))
def visas(t): return desk_cam(VS,t,(1400,860,.655,16,7,3),(1480,860,.69,12,4,1.5),2.4,bm=cv2.BORDER_REFLECT_101)
# 100 passports, 56 of them ours
def faint(im,a,sc,n,op,seed,desk=.9):
    C=(WOOD*desk).astype('uint8'); r=np.random.default_rng(seed); g=[(x,y) for y in range(-60,CH+200,300) for x in range(-100,CW+300,560)]; r.shuffle(g)
    for x,y in g: put(C,im,a,int(x+r.uniform(-90,90)),int(y+r.uniform(-60,60)),r.uniform(-38,38),sc,(14,18,18,.6))
    return cv2.addWeighted(C,op,WOOD,1-op,0)
DK=faint(_dg,DA,.46,0,.25,8); DV=faint(_vg,_va,.62,0,.24,5)
def hundred(kind):
    C=DK.copy(); 
    ink(C,[('56%','A',560,120,560,'ls')],GOLD); ink(C,[('44%','A',560 if kind else 560,CW-120,560,'rs')],IV,1. if kind else .0)
    ink(C,[('ANDHRA PRADESH + TELANGANA','B',52,130,1500,'ls')],GOLD); ink(C,[('ALL OTHER STATES TOGETHER','B',52,CW-130,1500,'rs')],IV,1. if kind else .0); ink(C,[('Of US student visas given to Indians in 2023. Source: US Consulate General, Hyderabad','R',34,130,1565,'ls')],(200,205,214))
    a=cv2.resize(COV,(114,162),interpolation=cv2.INTER_AREA); al=rr(114,162,9); on=np.clip(a*1.25+np.array([14,6,2]),0,255).astype('uint8'); g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY); off=np.clip(g[...,None]*.9+np.array([118,112,108]),0,255).astype('uint8'); n=0; r=np.random.default_rng(1)
    for c in range(20):
        for q in range(5):
            y=495+q*192+82; x=130+c*128+66+(0 if n<56 else 70); 
            if n>=56 or c<11: pass
            put(C,on if n<56 else off,al,x,y,r.uniform(-2.2,2.2),1.,(7,10,8,.6)); n+=1
    return C
H0,H1=hundred(0),hundred(1)
def p56(t): return desk_cam(H0,t,(1190,770,.80,15,-8,-2.5),(1170,770,.86,11,-5,-1.5),2.)
def p44(t): return desk_cam(H1,t,(1690,770,.80,15,8,2.5),(1720,770,.86,11,5,1.5),2.3)
def pboth(t): return desk_cam(H1,t,(1440,830,.64,12,0,0),(1440,830,.665,8,0,0),1.4,blr=.5)
# HITEC City
bl=lambda im:(lambda b,g,r:((b>=r-14)&(b>105)))(*[im[...,i].astype(int) for i in range(3)])
C1=G('cyb',(0,0,2560),plain=True); C1['a']=skymask('cyb',(0,0,2560),bl); C1['im']=gfg(cv2.resize(cv2.imread('cyb.png'),(W,H),interpolation=cv2.INTER_AREA).astype(F32),C1['a'])
hit=big('HITEC CITY?',1560,960,165,maxh=260); XM=[stroke((H,W),(420,250),(1500,900),1,60,2),stroke((H,W),(1500,230),(430,930),1,60,7)]
def sky_(b,top=(120,84,50),bot=(206,196,186)): g=(yy/H)[...,None]; c=cv2.resize(cv2.GaussianBlur(cv2.cvtColor(np.clip(LB['bg'][:700],0,255).astype('uint8'),cv2.COLOR_BGR2GRAY),(0,0),3),(W,H)).astype(F32)[...,None]; c=(c-c.mean())*.55; return np.array(top,F32)*(1-g)+np.array(bot,F32)*g+c
C1['bg']=sky_(C1['bg']); _q=np.zeros((H,W),'uint8'); cv2.fillPoly(_q,[np.int32([(612,292),(1104,234),(1104,420),(612,420)])],255,cv2.LINE_AA); C1['a']=np.maximum(C1['a'],_q/F32(255))
def hitec(t):
    s=.90+.012*t; M=F32([[s,0,960*(1-s)],[0,s,1080*(1-s)]]); b=dolly(C1['bg'],C1['d'],.03*t,0); b=lay(b,hit,IV,.55); M=F32([[1+.012*t,0,-960*.012*t],[0,1+.012*t,-1080*.012*t+120]]); f=cv2.warpAffine(C1['im'],M,(W,H)); a=cv2.warpAffine(C1['a'],M,(W,H)); q=blur(a,16)*.35; b=b*(1-q[...,None]); a=a[...,None]; b=b*(1-a)+f*a
    for i,m in enumerate(XM):
        k=ss((t-KX-i*.22)/.17)
        if k>0: lim=(xx<420+1100*k+20) if i==0 else (xx>1500-1100*k-20); b=lay(b,m*lim.astype(F32),RED,.35)
    return b
C2=G('cyb2',(0,0,2560),plain=True); C2['a']=skymask('cyb2',(0,0,2560),bl); C2['im']=cv2.resize(cv2.imread('cyb2.png'),(W,H),interpolation=cv2.INTER_AREA).astype(F32); C2['im']=gfg(C2['im'],C2['a']); _c=cv2.resize(cv2.imread('cyb2.png'),(W,H),interpolation=cv2.INTER_AREA).astype(F32); _b=np.zeros((H,W),'uint8'); _r=np.zeros((H,W),'uint8')
cv2.fillPoly(_b,[np.int32([(0,330),(30,285),(60,262),(130,215),(220,175),(345,135),(490,108),(655,94),(830,94),(1000,104),(1170,132),(1230,148),(1236,370),(1275,383),(1312,418),(1640,316),(1660,400),(1690,1080),(0,1080)])],255,cv2.LINE_AA)
cv2.fillPoly(_r,[np.int32([(0,340),(0,200),(100,115),(260,40),(440,0),(1100,0),(1256,32),(1256,60),(1228,100),(1228,150),(830,100),(490,112),(220,180),(60,268)]),np.int32([(1640,322),(1692,312),(1708,390),(1680,470),(1660,420)])],255,cv2.LINE_AA)
_w=np.clip(((_c[...,2]-_c[...,0])+20)/10,0,1); C2['a']=np.maximum(_b/F32(255),_r/F32(255)*cv2.GaussianBlur(_w,(0,0),.8)); C2['bg']=sky_(C2['bg'])
def old(x,k):     # the picture ages as the years run back
    l=(x/255@F32([.11,.59,.30]))[...,None]; o=(l*.86+.08)*np.array([.70,.88,1.02],F32)*255; o=o*.72+x*.28; return x*(1-k)+o*k
YRS=list(range(1998,1967,-1)); YM={}
def years(t):
    k=ss((t-.55)/(KY-.55)); i=int(round(k*(len(YRS)-1))); y=YRS[i]; b=dolly(C2['bg'],C2['d'],.03*t,0); m=big(str(y),960,1295,330,maxh=400); b=lay(b,m,IV,.55); M=F32([[1+.012*t,0,-300*.012*t-420],[0,1+.012*t,-1080*.012*t+150]]); f=cv2.warpAffine(C2['im'],M,(W,H)); a=cv2.warpAffine(C2['a'],M,(W,H)); a=a*np.clip((1500-xx)/2,0,1)
    a=a[...,None]; b=b*(1-a)+f*a; return old(b,k)
FD=G('pad',(0,0,2560),plain=True); FD['bg']=old(FD['bg']*1.25,.75); gk=two(big('GUNTUR',1100,960,170,maxh=185),big('KRISHNA',1100,960,410,maxh=185))
_h=np.interp(xx[0],[0,W],[518,518]); FA=np.clip((yy-(585+6*np.sin(xx/40)))/8,0,1)
FA=None
def field(t):
    b=dolly(FD['bg'],FD['d'],.10*t,-30*t); m=dolly(cv2.imread('pad_h.png',0).astype(F32)/255,FD['d'],.10*t,-30*t)[...,None]; return lay(b,gk,IV,.35)*(1-m)+b*m
_p=cv2.resize(cv2.imread('pad.png'),(W,H),interpolation=cv2.INTER_AREA); _k=(yy>519).astype(F32); cv2.imwrite('pad_h.png',(cv2.GaussianBlur(_k,(0,0),2.5)*255).astype('uint8'))
AR=G('air65',(60,30,2400),plain=True,k=.5); AR['bg']=old(AR['bg'],.55); _q=np.clip((AR['bg'].mean(2)-150)/70,0,1)[...,None]; AR['bg']=AR['bg']*(1-_q*(.52-.22*yy/H)[...,None]); d6=big('DOCTORS',980,905,215,maxh=230)
def air(t):
    b=dolly(AR['bg'],AR['d'],.09*t,-26*t); m=dolly(ARM,AR['d'],.09*t,-26*t)[...,None]; g=lay(lay(b,d6,IV,.35),D65,IV,.3); return g*(1-m)+b*m
_a=cv2.resize(cv2.imread('air65.png')[30:1380,60:2460],(W,H),interpolation=cv2.INTER_AREA); ARM=np.ones((H,W),F32); D65=small('LATE 1960s',905,425,64,'ms')
_x=cv2.GaussianBlur(cv2.cvtColor(_a,cv2.COLOR_BGR2GRAY),(0,0),1.5); _sk=((_x>150)&(yy<520)).astype('uint8'); c,l,st,_=cv2.connectedComponentsWithStats(_sk); _b=1+st[1:,4].argmax(); ARM=1-cv2.GaussianBlur((l==_b).astype(F32),(0,0),1.6)
# the closing doors
_dr=cv2.resize(cv2.imread('pp.png')[0:540,2230:2990],(H,1100)); _dr=cv2.rotate(_dr,cv2.ROTATE_90_CLOCKWISE); DR=gbg(_dr.astype(F32),1.)*np.array([.62,.42,.30],F32)*.75; dh,dw=DR.shape[:2]
for x0,x1,y0,y1 in((120,dw-120,90,470),(120,dw-120,570,990)):
    for q in range(10): v=.55+.045*q; cv2.rectangle(DR,(x0+q,y0+q),(x1-q,y1-q),[float(c)*v for c in DR[y0+30,x0+60]],1)
    DR[y0+10:y1-10,x0+10:x1-10]*=.86
def doors(t):
    b=comp(LB,t*.8,.08,-30,(1.0,.02,0,0),(900,1080),2,(.95,.9,.86)) if 0 else None; bg=dolly(LB['bg'],LB['d'],.05*t,-20*t); bg=lay(bg,y25,IV,.6); f,a=sub(LB,1+.02*t,0,0,(900,1080)); a=a[...,None]; b=(bg*(1-a)+f*a)*1.05
    k=ss((t-.15)/2.2); g=int(760-560*k); cx=960; L=cx-g; R=cx+g; s=np.ones((H,W),F32); d=np.maximum(L-xx,xx-R); s=1-.55*np.exp(-np.clip(-d,0,None)/90); b=b*s[...,None]
    if L>0: w=min(L,dw); b[:,L-w:L]=DR[:H,dw-w:]*(.55+.45*np.linspace(0,1,w,dtype=F32)**2)[None,:,None]
    if R<W: w=min(W-R,dw); b[:,R:R+w]=DR[:H,:w][:, ::1]*(.55+.45*np.linspace(1,0,w,dtype=F32)**2)[None,:,None]
    for e in(L,R-5): b[:,max(0,e-1):e+5]=np.array([150,190,225],F32)
    return b
y25=big('2025',1100,960,390,maxh=400)
# ten passports, six refused
def ten(n):
    C=DV.copy(); ink(C,[('6 OF 10','A',560,CW//2,640,'ms')],IV); a=cv2.resize(COV,(400,569),interpolation=cv2.INTER_AREA); al=rr(400,569,26); a=np.clip(a*1.2+np.array([12,5,2]),0,255).astype('uint8'); r=np.random.default_rng(6); pos=[(430+i*505,(800 if j==0 else 1330)) for j in range(2) for i in range(5)]
    for q,(x,y) in enumerate(pos): put(C,a,al,x,y+20,r.uniform(-4,4),.80,(12,16,14,.65))
    for q in [0,1,2,3,4,7][:0]: pass
    o=[5,1,8,3,6,4]
    for q in o[:n]:
        x,y=pos[q]; s=Image.new('L',(470,150)); d=ImageDraw.Draw(s); d.rounded_rectangle((6,6,463,143),16,outline=255,width=11); d.text((235,77),'REFUSED',font=fnt('B',86),fill=255,anchor='mm'); m=np.array(s).astype(F32)/255; g=cv2.resize(np.random.default_rng(q).random((50,150)).astype(F32),(470,150)); m*=np.clip(g*2.2+.35,0,1); put(C,np.full((150,470,3),(40,44,232),'uint8'),m,x,y+20,14+q,.86,None)
    return C
TN=[ten(i) for i in range(7)]
def tens(t): return desk_cam(TN[sum(t>=q for q in ST)],t,(1440,880,.60,18,-8,-3),(1440,890,.69,11,-1,-.5),5.)
# the loan paper under a parent's hands
LN=WOOD.copy(); _pg=paper((238,233,222),False,12)[:1900,:2100]; _pg=_pg.copy()
ink(_pg,[('LOAN AGAINST PROPERTY','P',112,1050,210,'ms'),('Security: family house',  'R',58,150,400,'ls'),('Purpose: study in the USA','R',58,150,500,'ls'),('The house stays with the lender as security','R',50,150,660,'ls'),('until the full loan is paid back.','R',50,150,735,'ls')],I0); cv2.rectangle(_pg,(150,262),(1950,268),INK[::-1],-1)
put(LN,_pg,np.ones(_pg.shape[:2],F32),1440,980,3,.98,(22,30,26,.65)); 
HN=G('hand2',(0,0,2560)); _t=HN['im']; HN['im']=(_t@F32([.11,.59,.30]))[...,None]*np.array([.62,.80,1.0],F32)*.95; HN['a']=np.clip((HN['a']-.04)*2.4,0,1)
hl=big('HOUSE ON LOAN',1500,960,250,maxh=230)
def loan(t):
    b=desk_cam(LN,t,(1340,720,.80,14,5,2),(1340,740,.84,10,3,1),1.8,blr=.8); s=1.0+.012*t; M=F32([[s,0,1920-s*1640],[0,s,330-18*t]]); f=cv2.warpAffine(HN['im'],M,(W,H)); a=cv2.warpAffine(HN['a'],M,(W,H)); q=blur(cv2.warpAffine(a,F32([[1,0,-16],[0,1,14]]),(W,H)),24)*.65; b=b*(1-q[...,None]); a=a[...,None]; return b*(1-a)+f*a
H1S=G('hand1',(0,0,2560)); H1S['bg']=H1S['bg']*.55; ready=shot(H1S,two(big('STILL',640,480,900,maxh=190),big('READY',640,1450,900,maxh=190)),bgdx=-15,bs=9,shade=.5)
WY_=G('lib2',(500,0,1960),plain=False); WY_['d'][:]=.35; WHY=two(small('WHY',WX+4,292,160,'ls','A'),small('?',WX+1474,WY+195,250,'ls','A'))
word_q=np.maximum(word,0)
def why(t):
    b=dolly(WY_['bg'],WY_['d'],.05*t,-14*t); b=blur(b,1.8); b=b*np.array([1.02,.92,.86],F32); b=lay(b,word,IV,.6); b=lay(b,WHY,GOLD,.5); f,a=sub(WY_,1.0+.014*t,0,0,(960,1080)); q=blur(a,16)*.4; b=b*(1-q[...,None]); a=a[...,None]; return b*(1-a)+f*a
FN=dict(crowd=crowd,garland=garland,pills=pills,money=money,visa=visa,vbalaji=vbal,news=lambda t:news(t,99),news2=lambda t:news(t,.08,1),tmap=tmap,women=women,seven=seven,consul=consul,visas=visas,p56=p56,p44=p44,pboth=pboth,hitec=hitec,years=years,field=field,air=air,doors=doors,ten=tens,loan=loan,ready=ready,why=why)
_CUT=list(CUT)
def OLD(i):
    n=max(j for j in range(9) if i>=_CUT[j]); u=(i-_CUT[n])/FPS*(SPD if n<8 else 1); fn=[note,times,lib,emp,cap,work,sky,plane,temple][n]
    return finish(fn(u) if n in(0,8) else fn(u*1.7+.05),i,.22 if n==1 else .14)
def frame(i):
    n=max(j for j in range(len(F0)-1) if i>=F0[j]); k=CUTS[n][0]
    return OLD(i) if k=='open' else finish(FN[k]((i-F0[n])/FPS),i,.13)
if __name__=='__main__':
    if sys.argv[1]=='sheet':
        ids=[int(x) for x in sys.argv[2].split(',')] if sys.argv[2]!='mid' else [((F0[j]+F0[j+1])*1)//2 if CUTS[j][0] not in('pills','money','hitec','ten','tmap') else F0[j+1]-3 for j in range(1,len(F0)-1)]; c=int(sys.argv[5]); w=int(sys.argv[4])
        with Pool(4) as p: R=[cv2.resize(r,(w,w*9//16),interpolation=cv2.INTER_AREA) for r in p.imap(frame,ids)]
        while len(R)%c: R.append(R[0]*0)
        cv2.imwrite(sys.argv[3],np.vstack([np.hstack(R[k:k+c]) for k in range(0,len(R),c)]))
    else:
        a,b=int(sys.argv[2]),min(N,int(sys.argv[3])); q=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','14','-preset','fast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',sys.argv[1]],stdin=subprocess.PIPE)
        with Pool(4) as p:
            for r in p.imap(frame,range(a,b),chunksize=2): q.stdin.write(r[...,::-1].tobytes())
        q.stdin.close(); q.wait()
