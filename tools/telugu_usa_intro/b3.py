import cv2,numpy as np,glob,subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
from multiprocessing import Pool
cv2.setNumThreads(1)
W,H,FPS=1920,1080,24; P='/tmp/op/documentary_photos/'; F32=np.float32
def load(k): return cv2.imread(glob.glob(P+'*/'+k+'_*')[0])
ss=lambda x:(lambda t:t*t*(3-2*t))(min(max(x,0.),1.))
out=lambda x:1-(1-min(max(x,0.),1.))**3
def blur(a,s): 
    if s<3: return cv2.GaussianBlur(a,(0,0),s)
    q=cv2.resize(a,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(q,(0,0),s/4),(a.shape[1],a.shape[0]))
# ---------- the word, drawn in the note's own letter shapes ----------
def glyphs(txt,boxes,h,sc):
    m=np.zeros((int((h+90)*sc),int((boxes[-1][1]+90)*sc)),'uint8'); f=ImageFont.truetype('Abril.ttf',900)
    for ch,(a,b) in zip(txt,boxes):
        bb=f.getbbox(ch); g=Image.new('L',(bb[2]-bb[0],bb[3]-bb[1])); ImageDraw.Draw(g).text((-bb[0],-bb[1]),ch,font=f,fill=255)
        g=np.array(g.resize((round((b-a)*sc),round(h*sc)),Image.LANCZOS)); x=round((a+10)*sc); y=round(12*sc); m[y:y+g.shape[0],x:x+g.shape[1]]=np.maximum(m[y:y+g.shape[0],x:x+g.shape[1]],g)
    return m.astype(F32)/255
AM=[(0,190),(196,415),(436,634),(662,868),(894,984),(1006,1184),(1186,1372)]
S=1460/1372; WX,WY=230,330     # locked place on screen (left, top of letters), never changes
def on_screen(m):
    r=np.zeros((H,W),F32); x,y=round(WX-10*S),round(WY-12*S); r[y:y+m.shape[0],x:x+m.shape[1]]=m[:H-y,:W-x]; return r
word=cv2.GaussianBlur(cv2.dilate(on_screen(glyphs('AMERICA',AM,183,S)),np.ones((4,4))),(0,0),.6)
CB=[(0,196),(214,420),(438,534),(552,728),(748,960),(972,1174),(1192,1372)]
chil=cv2.warpAffine(cv2.dilate(on_screen(glyphs('CHILKUR',CB,183,S)),np.ones((4,4))),F32([[1.1,0,-96],[0,1.1,-120]]),(W,H))
def lay(img,m,col,sh=.55,light=None):   # lit letters with a soft contact shadow
    s=np.clip(cv2.warpAffine(blur(m,14),F32([[1,0,6],[0,1,12]]),(W,H))*1.25,0,1)*sh; img=img*(1-s[...,None])
    g=np.linspace(1.04,.90,H,dtype=F32)[:,None]; c=np.array(col[::-1],F32)*(g if light is None else g*light)[...,None]; return img*(1-m[...,None])+c*m[...,None]
IV=(247,240,222)
# ---------- 1. the note ----------
def make_note():
    d=cv2.imread('dollar.png'); d=cv2.resize(d,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC); d[80:80+2240,2880:2880+3680]=cv2.imread('note.png')
    ox,oy=2880+1780,80+300; x0,x1,y0,y1=ox+12,ox+1497,oy+22,oy+296     # word area: clean paper, then a crisp engraving of the same word
    k=np.zeros(d.shape[:2],'uint8'); k[y0:y1,x0:x1]=1; row=d[oy+298:oy+318,x0:x1].mean(0); row=cv2.GaussianBlur(row[None],(0,0),40)[0]
    a=cv2.GaussianBlur(k.astype(F32),(0,0),5)[y0-20:y1+20,x0-20:x1+20,None]; paper=np.repeat(cv2.resize(row[None],(x1-x0+40,1))[None,0],y1-y0+40,0); r=d[y0-20:y1+20,x0-20:x1+20]; r[:]=(r*(1-a)+paper*a)
    m=glyphs('AMERICA',AM,183,1.0); hh,ww=m.shape; yy=np.arange(hh+70)[:,None]; m=np.pad(m,((0,70),(0,70)))
    dil=lambda q,n:cv2.dilate(q,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n)))
    sh=np.zeros_like(m); 
    for t in range(0,46,3): sh=np.maximum(sh,cv2.warpAffine(dil(m,17),F32([[1,0,t*.8],[0,1,t]]),(m.shape[1],m.shape[0])))
    side=np.zeros_like(m)
    for t in range(0,24,3): side=np.maximum(side,cv2.warpAffine(dil(m,15),F32([[1,0,t*.8],[0,1,t]]),(m.shape[1],m.shape[0])))
    hat=(.5+.5*np.sin(yy*2*np.pi/5.2))*.75+.1; ink=np.array([38,44,34],F32); pap=np.array([214,240,246],F32)
    X,Y=ox+37-10,oy+41-12; R=d[Y:Y+m.shape[0],X:X+m.shape[1]].astype(F32); q=lambda R,a,c:R*(1-a[...,None])+c*a[...,None]
    R=q(R,cv2.GaussianBlur(sh,(0,0),.8)*hat,ink); R=q(R,cv2.GaussianBlur(dil(side,5),(0,0),.8),ink); R=q(R,cv2.GaussianBlur(side,(0,0),.7),pap); R=q(R,np.clip(dil(m,5)-m,0,1)*.0,ink); R=q(R,m,np.array([30,32,28],F32)); d[Y:Y+m.shape[0],X:X+m.shape[1]]=R.clip(0,255)
    rng=np.random.default_rng(3); no=cv2.resize(rng.normal(size=(1548,3686)).astype(F32),(d.shape[1],d.shape[0])); no=cv2.GaussianBlur(no,(0,0),2.2); no=(no-cv2.GaussianBlur(no,(0,0),9)); g=(no-np.roll(no,(2,2),(0,1))); g/=g.std()   # paper tooth
    d=(d*(1+.028*g[...,None])).clip(0,255).astype('uint8'); return d,(ox+37,oy+41)
wood=cv2.GaussianBlur(cv2.resize(load('C1_2')[60:900,2900:4000],(W,H)),(0,0),7)
def note(t):
    u=ss(t/1.38)**.9; r=1-u; gx,gy=NW[0]+686,NW[1]+92         # centre of the word on the note
    cx=gx-700*r; cy=gy+600*r; s=S*(1-.47*r); ax,ay,az=np.radians([24*r,-13*r,-5*r]); ex,ey=WX+686*S,WY+92*S; ex=ex+(960-ex)*r; ey=ey+(540-ey)*r
    Rx=np.array([[1,0,0],[0,np.cos(ax),-np.sin(ax)],[0,np.sin(ax),np.cos(ax)]]);Ry=np.array([[np.cos(ay),0,np.sin(ay)],[0,1,0],[-np.sin(ay),0,np.cos(ay)]]);Rz=np.array([[np.cos(az),-np.sin(az),0],[np.sin(az),np.cos(az),0],[0,0,1]]); R=Rz@Rx@Ry*s
    f=1700.; A=np.array([[1,0,-cx],[0,1,-cy],[0,0,1.]]); K=np.array([[f,0,ex],[0,f,ey],[0,0,1.]]); M=K@np.array([[R[0,0],R[0,1],0],[R[1,0],R[1,1],0],[-R[2,0],-R[2,1],f]])@A
    im=cv2.warpPerspective(NOTE,M,(W,H),flags=cv2.INTER_LINEAR if s>.9 else cv2.INTER_AREA,borderMode=cv2.BORDER_CONSTANT); a=cv2.warpPerspective(np.full(NOTE.shape[:2],255,'uint8'),M,(W,H)).astype(F32)/255
    im=im*a[...,None]+wood*.45*(1-a[...,None]); im=im.astype(F32)
    y=np.linspace(0,1,H,dtype=F32)[:,None]; fy=(ey/H)*(u)+(.40)*(1-u); k=np.clip((abs(y-fy)-.17)/.42,0,1)**1.3*(.55+.45*r); b1=blur(im,4); b2=blur(im,11)       # lens focus sits on the word
    k=np.broadcast_to(k,(H,W))[...,None]; im=np.where(k<.5,im*(1-2*k)+b1*2*k,b1*(2-2*k)+b2*(2*k-1))
    xx=np.linspace(0,1,W,dtype=F32)[None]; p=-.15+1.5*(t/1.5); band=np.exp(-((xx+.35*y-p)/.30)**2); im*=(.90+.30*band)[...,None]*np.array([.97,1.0,1.03],F32); return im
# ---------- 2. three scenes in depth ----------
def scene(n,win,poly=None,keep=.45,plain=False):
    im=cv2.imread(n+'.png'); m=cv2.imread(n+'_m.png',0); d=cv2.resize(np.load(n+'_d.npy').astype(F32),(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC)
    if poly: k=np.zeros_like(m); cv2.fillPoly(k,[np.array(poly,np.int32)],1); m=m*k
    c,l,st,_=cv2.connectedComponentsWithStats((m>110).astype('uint8')); big=[i for i in range(1,c) if st[i,4]>.03*st[1:,4].max()]; m=(m*cv2.dilate(np.isin(l,big).astype('uint8'),np.ones((5,5))))
    q=1/6; s=cv2.resize(im,None,fx=q,fy=q,interpolation=cv2.INTER_AREA); k=cv2.dilate((cv2.resize(m,(s.shape[1],s.shape[0]))>30).astype('uint8')*255,np.ones((5,5))); r=cv2.resize(cv2.inpaint(s,k,5,cv2.INPAINT_TELEA),(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC); w=(cv2.GaussianBlur(cv2.resize(k,(im.shape[1],im.shape[0])),(0,0),5)/255.)[...,None]
    x,y,ww=win; hh=round(ww*9/16); c=lambda a,i=cv2.INTER_AREA:cv2.resize(a[y:y+hh,x:x+ww],(W,H),interpolation=i)
    a=np.clip((c(m).astype(F32)/255-keep)/(.93-keep),0,1); a=cv2.GaussianBlur(cv2.erode(a,np.ones((3,3))),(0,0),.8)
    dd=c(d); far=np.where(cv2.dilate((a>.02).astype('uint8'),np.ones((25,25)))>0,np.nan,dd); 
    w=w*(0 if plain else 1); return dict(im=c(im).astype(F32),bg=c((im*(1-w)+r*w).astype('uint8')).astype(F32),a=a,d=cv2.GaussianBlur(dd,(0,0),5))
yy,xx=np.mgrid[0:H,0:W].astype(F32)
def dolly(img,d,z,dx=0,dy=0,c=(960,560),base=.25):   # move the camera: near things grow and slide more than far things
    k=1/(1+z*(base+d)); return cv2.remap(img,c[0]+(xx-c[0])*k-dx*(base+d),c[1]+(yy-c[1])*k-dy*(base+d),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def sub(sc,s,dx,dy,c): 
    M=F32([[s,0,c[0]-s*c[0]+dx],[0,s,c[1]-s*c[1]+dy]]); return cv2.warpAffine(sc['im'],M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE),cv2.warpAffine(sc['a'],M,(W,H))
def comp(sc,t,z,bgdx,mv,c,bs,mul,shade=.35):
    b=dolly(sc['bg'],sc['d'],z*t,bgdx*t); b=b*.55+blur(b,bs)*.45 if bs<3 else blur(b,bs); b=b*np.array(mul,F32)
    b=lay(b,word,IV); f,a=sub(sc,mv[0]+mv[1]*t,mv[2]*t,mv[3]*t,c); q=np.clip(blur(a,16)*1.1,0,1)*shade; b=b*(1-q[...,None]); return b*(1-a[...,None])+f*a[...,None]
def times(t): return comp(TX,t,.10,-20,(1.0,.10,8,14),(930,830),2.4,(.92,.86,.88))
def lib(t): return comp(LB,t,.10,-55,(1.02,.05,0,6),(900,1080),2,(1.02,.90,.84))
def emp(t): return comp(EM,t,.10,0,(1.0,.028,0,0),(960,560),1.2,(1.0,.94,.92),.0)
def work(t): return comp(WK,t,.08,30,(1.0,.08,10,2),(860,1000),2.2,(.86,.80,.72),.20)
def sky(t): return comp(SK,t,.10,0,(1.0,.03,0,0),(960,560),1.2,(.96,.92,.92),.0)
def cap(t): return comp(CP,t,.10,0,(1.0,.032,0,0),(960,560),1.2,(.84,.84,.82),.0)
def plane(t): return comp(PL,t,.08,70,(1.03,.05,-60,-14),(960,640),2,(.95,.90,.86),.25)
# ---------- 3. passport and visa ----------
pp=load('C1_2'); pp=cv2.resize(pp[250:250+2137,140:140+3800],(W,H),interpolation=cv2.INTER_AREA).astype(F32)
v=cv2.resize(load('C3_1'),(1000,665),interpolation=cv2.INTER_AREA)[8:657,8:992]; v=(v*.96).astype('uint8')
def desk(t,hit=.5):
    z=1.0+.035*t; M=F32([[z,0,960*(1-z)],[0,z,560*(1-z)]]); b=cv2.warpAffine(pp,M,(W,H),borderMode=cv2.BORDER_REFLECT)
    k=min(max((t-(hit-.21))/.21,0),1); L=(1-k)**1.5; 
    if t>=hit-.21:
        sc=(.80+1.5*L)*z; th=np.radians(9+16*L); tx,ty=1385+220*L,790+170*L; h,w=v.shape[:2]; R=F32([[np.cos(th)*sc,np.sin(th)*sc,0],[-np.sin(th)*sc,np.cos(th)*sc,0]]); R[:,2]=[tx-(R[0,0]*w/2+R[0,1]*h/2),ty-(R[1,0]*w/2+R[1,1]*h/2)]
        c=cv2.warpAffine(v,R,(W,H),borderMode=cv2.BORDER_REPLICATE).astype(F32); a=cv2.warpAffine(np.full(v.shape[:2],1,F32),R,(W,H))
        s=cv2.warpAffine(a,F32([[1,0,-14-240*L],[0,1,18+160*L]]),(W,H)); s=blur(s,5+60*L)*(.62-.32*L); s2=blur(a,4)*.35*(1-L); b=b*(1-np.maximum(s,s2)[...,None])
        if L>.02: c=blur(c*a[...,None],1+16*L); a=blur(a,1+16*L); b=b*(1-a[...,None])+c
        else: b=b*(1-a[...,None])+c*a[...,None]
    y,x=yy/H,xx/W; win=np.clip(1.12-1.35*np.abs(x*.9+y*.45-.70),.34,1.12); on=.80+.20*ss(t/.25); b=b*(win*on)[...,None]*np.array([1.04,.99,.95],F32)
    j=np.exp(-max(t-hit,0)/.06)*(t>=hit); 
    if j>.02: b=cv2.warpAffine(b,F32([[1+.012*j,0,-11*j+7*j*np.sin(t*300)],[0,1+.012*j,9*j*np.cos(t*260)]]),(W,H),borderMode=cv2.BORDER_REFLECT)
    return b
# ---------- 4. Chilkur ----------
def temple(t):
    b=dolly(TM['im'],TM['d'],.085*(.25+t*.5),-10*t,c=(1130,560),base=.35); a=dolly(TA,TM['d'],.085*(.25+t*.5),-10*t,c=(1130,560),base=.35)
    g=lay(b,chil,(255,190,20),.45); return g*(1-a[...,None])+b*a[...,None]
# ---------- film finish: the same for every shot ----------
VG=1-.20*np.clip((((xx-960)/1150)**2+((yy-540)/760)**2)-.35,0,1)
def finish(im,i,bloom=.16):
    im=im.clip(0,255); g=np.clip(im.max(2,keepdims=True)-196,0,60)/60*im; im=im+blur(g,26)*bloom
    x=(im*VG[...,None]/255).clip(0,1); x=x+.16*(x*x*(3-2*x)-x)*2; l=x.mean(2,keepdims=True); x=x+(1-l)**3*np.array([.020,.008,-.006],F32); x=l+(x-l)*1.06
    rng=np.random.default_rng(i); n=cv2.resize(rng.normal(size=(720,1280)).astype(F32),(W,H)); x=x+(n*.011)[...,None]; return (x*255).clip(0,255).astype('uint8')
rng=np.random.default_rng(11); ink=sum(cv2.resize(rng.random((a,b)).astype(F32),(W,H),interpolation=cv2.INTER_CUBIC)*g for a,b,g in((5,8,.5),(14,24,.3),(45,80,.2))); ink=(ink-ink.min())/(ink.max()-ink.min()); dist=np.hypot((xx-960)/1100,(yy-430)/720); BL=(.60*dist/dist.max()+.40*ink); BL=(BL-BL.min())/(BL.max()-BL.min())
def melt(a,b,k): m=np.clip((k*1.35-BL)/.35,0,1)[...,None]; m=m*m*(3-2*m); return a*(1-m)+b*m
CUT=[0,36,46,55,63,71,78,85,95,143]     # note, then the word stays and the pictures cut, then Chilkur
def frame(i):
    n=max(j for j in range(9) if i>=CUT[j]); u=(i-CUT[n])/FPS; fn=[note,times,lib,emp,cap,work,sky,plane,temple][n]
    return finish(fn(u) if n in(0,8) else fn(u*1.7+.05),i,.22 if n==1 else .14)     # hard cuts only
NOTE,NW=make_note()
TX=scene('taxi',(400,488,2000),[(1058,1030),(1100,1028),(1160,1030),(1224,1028),(1232,1000),(1238,975),(1252,935),(1420,925),(1900,1000),(1900,1690),(940,1690),(965,1420),(959,1330),(961,1270),(967,1195),(978,1168),(1000,1130),(1040,1062)])
EM=scene('emp',(0,0,2560),[(1210,0),(1380,0),(1420,900),(1190,900)],plain=True); CP=scene('cap',(0,0,2560),[(1080,0),(1480,0),(1480,740),(1080,740)],plain=True); WK=scene('work',(0,0,2560),[(150,250),(1000,480),(1300,480),(2000,1000),(1400,1440),(900,1440),(850,800),(150,420)])
SK=scene('sky',(0,0,2560),plain=True); _g=np.exp(-((yy-425)/85)**2); CP['bg']=CP['bg']*(1-.42*_g*(yy<560))[...,None]
LB=scene('lib',(250,20,2700)); PL=scene('plane',(777,574,2100)); TM=scene('temple',(330,190,2480))
pass
_m=cv2.imread('temple_m.png',0); _k=np.zeros_like(_m); _k[600:1330,1300:2330]=1; _m=np.where(_m>120,_m,0).astype('uint8')*_k; TA=cv2.GaussianBlur(np.clip(cv2.resize(_m[190:190+1395,330:2810],(W,H),interpolation=cv2.INTER_AREA).astype(F32)/255*2-.8,0,1),(0,0),.8)
if __name__=='__main__':
    if sys.argv[1]=='sheet':
        ids=[int(x) for x in sys.argv[2].split(',')]
        with Pool(4) as p: R=p.map(frame,ids)
        R=[cv2.resize(r,(int(sys.argv[4]),int(sys.argv[4])*9//16),interpolation=cv2.INTER_AREA) for r in R]; cv2.imwrite(sys.argv[3],np.vstack([np.hstack(R[k:k+int(sys.argv[5])]) for k in range(0,len(R),int(sys.argv[5]))]))
    else:
        q=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','14','-preset','medium','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',sys.argv[1]],stdin=subprocess.PIPE)
        with Pool(4) as p:
            for r in p.imap(frame,range(CUT[-1]),chunksize=2): q.stdin.write(r[...,::-1].tobytes())
        q.stdin.close(); q.wait()
