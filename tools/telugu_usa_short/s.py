import os,sys
if len(sys.argv)>1: sys.argv[-1]=os.path.abspath(sys.argv[-1])
os.chdir('/tmp/op')
_a=open('b3.py').read().replace('W,H,FPS=1920,1080,24','W,H,FPS=1080,1920,24').replace('ww*9/16','ww*16/9').replace('(xx-960)','(xx-540)')
exec(open('b4.py').read().replace("exec(open('b3.py').read().split(\"if __name__=='__main__'\")[0]","exec(_a.split(\"NOTE,NW=make_note()\")[0]").split("def look(")[0])
_s=open('intro.py').read(); GOLD=(255,196,44); RED=(214,40,34); INK=(26,24,22); YEL=(255,221,38)
exec(_s[_s.index("def golden("):_s.index("TM['im']=golden")])
_h=_s[_s.index("def fnt("):_s.index("# ================= scenes")].replace('CW,CH=2880,1620','CW,CH=1620,2880').replace('[[f,0,960],[0,f,540]','[[f,0,540],[0,f,960]').replace("[0:560,2230:3000]","[0:560,2230:2545]").replace('+3]=-.06','+3]=-.05')
exec(_h)
import json
def G(n,win,keep=.45,plain=False,k=1.): s=scene(n,win,None,keep,plain); s['bg']=gbg(s['bg'],k); s['im']=gfg(s['im'],s['a'],k); return s
def fit(t,w,cx,cy,f='A',mh=420): return big(t,w,cx,cy,f,mh)
def sm(t,y,s=50,x=540,a='ms',f='B'): return tmask(W,H,[(t,f,s,x,y,a)]).astype(F32)/255
def pop(b,m,col,t,T,sh=.6):
    k=ss((t-T)/.16) if T>0 else 1
    if k<=0: return b
    if k<1: m=cv2.warpAffine(m,F32([[1,0,0],[0,1,(1-k)*30]]),(W,H))*k
    return lay(b,m,col,sh)
SPd=dict(c=(540,960))
def shade(b,y0,y1,g):          # darken a band softly so words read
    q=np.clip((yy-y0)/(y1-y0),0,1)[...,None]; return b*(1-g*q)
# temple: the tower stands in front of the word
_tm=cv2.imread('temple_m.png',0); _q=np.zeros_like(_tm); _q[600:1330,1300:2330]=1; _tm=np.where(_tm>120,_tm,0).astype('uint8')*_q
def TPL(win):
    s=scene('temple',win,plain=True); o=s['bg'].copy(); s['bg']=golden(s['bg']); x,y,w=win; h=round(w*16/9); m=np.clip(cv2.resize(_tm[y:y+h,x:x+w],(W,H),interpolation=cv2.INTER_AREA).astype(F32)/255*2-.8,0,1)
    b,g,r=o[...,0],o[...,1],o[...,2]; k=(((b-r)>28)&((b-g)>12)&(b>75)).astype('uint8'); k[int(H*.5):]=0; c,l,st,_=cv2.connectedComponentsWithStats(k); k=np.isin(l,[i for i in range(1,c) if st[i,4]>250]).astype(F32); s['f']=np.maximum(m,1-cv2.GaussianBlur(k,(0,0),1.)); _ys=np.nonzero(m.max(1)>.5)[0][0]; _w=np.clip((yy-_ys-60)/60,0,1); s['f']=np.maximum(m,s['f']*_w); s['f'][int(H*.5):]=1; return s
def tpl(s,items,z=.05,dx=-10):
    def f(t):
        A=z*(.2+t*.5); b=dolly(s['bg'],s['d']*.5,A,dx*t,**SPd); fr=dolly(s['f'],s['d']*.5,A,dx*t,**SPd)[...,None]; w=b
        for m,c,T in items: w=pop(w,m,c,t,T)
        return b*fr+w*(1-fr)
    return f
exec(open('/tmp/sh/t.py').read())
A1=TPL((1180,0,1265)); A2=TPL((700,0,1265)); A3=TPL((1395,300,880))
crowd=tpl(A2,[(fit('HYDERABAD',980,540,440,mh=300),GOLD,0)],.05,-26)
chil=tpl(A1,[(fit('CHILKUR',1000,540,275,mh=235),IV,0),(fit('BALAJI',900,540,505,mh=235),GOLD,0)],.10,6)
gods=tpl(A3,[(fit('THEY ASK',940,540,250,mh=220),IV,0),(fit('FOR',420,540,480,mh=200),IV,0)],.10,8)
vbal=tpl(A1,[(sm('EVERYONE CALLS HIM',215,54),IV,0),(fit('VISA',760,540,365,mh=235),GOLD,T_VB),(fit('BALAJI',900,540,600,mh=225),GOLD,T_VB+.30)],.08,-8)
# health
_p=cv2.imread('pills.png'); _pm=cv2.imread('pills_m.png',0); _bg=gbg(cv2.resize(_p[:,30:840],(W,H),interpolation=cv2.INTER_CUBIC).astype(F32)); _x0,_x1=1000,1590
_ps=cv2.resize(_p[90:1440,_x0:_x1],None,fx=.80,fy=.80,interpolation=cv2.INTER_AREA); _pa=cv2.resize(_pm[90:1440,_x0:_x1],None,fx=.80,fy=.80,interpolation=cv2.INTER_AREA).astype(F32)/255; _pi=gfg(_ps.astype(F32),_pa)
def over(b,im,a,cx,cy,s=1.,rot=0,sh=.6):
    h,w=im.shape[:2]; th=np.radians(rot); R=F32([[np.cos(th)*s,np.sin(th)*s,0],[-np.sin(th)*s,np.cos(th)*s,0]]); R[:,2]=[cx-(R[0,0]*w/2+R[0,1]*h/2),cy-(R[1,0]*w/2+R[1,1]*h/2)]
    f=cv2.warpAffine(im.astype(F32),R,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); A=cv2.warpAffine(a,R,(W,H)); q=blur(cv2.warpAffine(A,F32([[1,0,-16],[0,1,22]]),(W,H)),22)*sh; b=b*(1-q[...,None]); A=A[...,None]; return b*(1-A)+f*A
HE=fit('HEALTH',1020,540,560,mh=300); SX=stroke((H,W),(60,660),(1020,450),1,44,3)
def strike(b,t,T,y=0): k=ss((t-T)/.2); return b if k<=0 else lay(b,(SX if not y else cv2.warpAffine(SX,F32([[1,0,0],[0,1,y]]),(W,H)))*(xx<60+980*k),RED,.35)
def pills(t):
    z=1+.03*t; b=blur(cv2.warpAffine(_bg,F32([[z,0,540*(1-z)],[0,z,960*(1-z)]]),(W,H)),4)*.62; b=lay(b,HE,IV,.7); b=over(b,_pi,_pa,540,1235-18*t,1.02+.02*t,-5+1.5*t); return strike(b,t,T_H)
_d=cv2.resize(cv2.imread('dollar.png'),None,fx=1.15,fy=1.15,interpolation=cv2.INTER_CUBIC); DA=np.ones(_d.shape[:2],F32); _dg=np.clip(_d.astype(F32)*np.array([.84,.92,.93]),0,255).astype('uint8')
MC=WOOD.copy(); _r=np.random.default_rng(4)
for q in range(26): put(MC,_dg,DA,int(_r.uniform(80,CW-80)),int(_r.uniform(80,CH-80)),_r.uniform(-80,80),.62,(16,22,20,.6))
MC=(MC*.55).astype('uint8'); _c=MC.copy(); ink(_c,[('MONEY','A',430,CW//2,1010,'ms')],IV)
for x,y,r in((300,1250,14),(1330,1330,-9),(760,1650,17),(1200,2050,-22),(380,2160,9)): put(_c,_dg,DA,x,y,r,.62,(20,28,24,.65))
MC=_c
def money(t): b=desk_cam(MC,t,(810,1430,.685,9,-4,-2),(810,1430,.72,7,-3,-1),1.2,bm=cv2.BORDER_REFLECT_101); return strike(b,t,T_M,0)
VIS=cv2.imread('visa.png')[20:1680,24:2536]; VISA=rr(VIS.shape[1],VIS.shape[0],40); _v=cv2.resize(VIS,None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA); _va=rr(_v.shape[1],_v.shape[0],18); _vg=np.clip(_v*.86,0,255).astype('uint8')
def pile(seed,sc=.8,g=.55):
    C=WOOD.copy(); r=np.random.default_rng(seed); P_=[(x,y) for y in range(80,CH+200,360) for x in range(60,CW+200,520)]; r.shuffle(P_)
    for x,y in P_: put(C,_vg,_va,int(x+r.uniform(-80,80)),int(y+r.uniform(-60,60)),r.uniform(-28,28),sc,(18,24,20,.6))
    return (C*g).astype('uint8')
VP_=pile(9); PS=cv2.resize(cv2.imread('pp.png'),None,fx=.55,fy=.55,interpolation=cv2.INTER_AREA).astype(F32); PM=np.clip((cv2.resize(cv2.imread('pp_m.png',0),None,fx=.55,fy=.55,interpolation=cv2.INTER_AREA).astype(F32)/255-.45)/.48,0,1); PS=gfg(PS,PM)
UV=np.maximum(fit('US',520,540,330,mh=260),fit('VISA',1000,540,640,mh=330))
def visa(t):
    b=desk_cam(VP_,t,(810,1440,.72,8,-5,-3),(830,1440,.76,6,-3,-2),1.2,blr=.8); b=lay(b,UV,IV,.75); return over(b,PS,PM,510,1290-14*t,.84+.03*t,0,.65)
# map
_st=json.load(open('/home/user/cloud-video-studio/assets/maps/india_states.json'))['features']; _of=json.load(open('/home/user/cloud-video-studio/assets/maps/india_official.json'))['features']
def rings(g): return [p[0] for p in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']])]
def pj(p,s=53.,cx=82.8,cy=22.4): p=np.array(p)[:,:2]; return np.stack([810+(p[:,0]-cx)*s*.93,1560-(p[:,1]-cy)*s],1)
def pm(gs):
    m=np.zeros((CH,CW),'uint8')
    for g in gs: cv2.fillPoly(m,[np.round(pj(r)*16).astype(np.int32) for r in rings(g)],255,cv2.LINE_AA,4)
    return m
def indmap(lift):
    C=paper((44,58,78),True,5); ind=pm([f['geometry'] for f in _of]).astype(F32)/255; tex=paper((232,224,208),False,6); s=blur(cv2.warpAffine(ind,F32([[1,0,20],[0,1,26]]),(CW,CH)),18)*.6; C=C*(1-s[...,None]); C=C*(1-ind[...,None])+tex*ind[...,None]; e=np.zeros((CH,CW),'uint8')
    for f in _st: cv2.polylines(e,[np.round(pj(r)*16).astype(np.int32) for r in rings(f['geometry'])],True,255,2,cv2.LINE_AA,4)
    C=C*(1-(e/255.*.35*ind)[...,None])
    if lift:
        tw=[f['geometry'] for f in _st if f['properties']['name'] in('Telangana','Andhra Pradesh')]; m=pm(tw).astype(F32)/255; ys,xs=np.nonzero(m>.5); cx,cy=xs.mean(),ys.mean(); C=C*(1-(cv2.dilate(m,np.ones((3,3)))*.55)[...,None]); M=F32([[1.12,0,-.12*cx-16],[0,1.12,-.12*cy-30]]); u=cv2.warpAffine(m,M,(CW,CH)); s=blur(cv2.warpAffine(u,F32([[1,0,26],[0,1,40]]),(CW,CH)),18)*.7; C=C*(1-s[...,None]); C=C*(1-u[...,None])+paper((255,190,40),False,7)*u[...,None]
        l=np.zeros((CH,CW),'uint8'); cv2.polylines(l,[np.round((pj(r)*1.12+M[:,2])*16).astype(np.int32) for g in tw for r in rings(g)],True,255,3,cv2.LINE_AA,4); C=C*(1-(l/255.*.45)[...,None])
    return C.clip(0,255).astype('uint8')
M0,M1=indmap(0),indmap(1); IN=fit('INDIA',820,540,330,mh=230); TS=fit('2 STATES',980,540,330,mh=230)
def tmap(t):
    k=ss((t-T_ST)/.2); C=M0 if k<=0 else M1 if k>=1 else cv2.addWeighted(M0,1-k,M1,k,0); b=desk_cam(C,t,(810,1330,.685,10,-4,-2),(810,1400,.74,7,-2,-1),2.2); return lay(b,IN,IV,.5)
WM=G('women',(820,0,810),k=.8); WM['a']=np.clip((WM['a']-.03)*4,0,1)
_wp=cv2.copyMakeBorder(cv2.imread('women.png'),700,0,0,0,cv2.BORDER_CONSTANT,value=(10,6,6)); _wm=cv2.copyMakeBorder(cv2.imread('women_m.png',0),700,0,0,0,cv2.BORDER_CONSTANT,value=0); w=1200; x=760
_wi=gfg(cv2.resize(_wp[0:2133,x:x+w],(W,H),interpolation=cv2.INTER_AREA).astype(F32)); _wa=np.clip((cv2.resize(_wm[0:2133,x:x+w],(W,H),interpolation=cv2.INTER_AREA).astype(F32)/255-.03)*4,0,1); _q=cv2.morphologyEx((_wa>.5).astype('uint8'),cv2.MORPH_CLOSE,np.ones((25,25))).astype(F32); _wa=np.maximum(_wa,blur(_q,1.5)*(yy>760)); STG=blur(gbg(cv2.resize(cv2.imread('women.png')[:,900:1710],(W,H)).astype(F32),1.),24)*.42
W2=np.maximum(fit('2 TELUGU',1000,540,300,mh=220),fit('STATES',940,540,560,mh=240))
def women(t):
    b=lay(STG,W2,IV,.6); z=1+.02*t; M=F32([[z,0,540*(1-z)],[0,z,1920*(1-z)]]); f=cv2.warpAffine(_wi,M,(W,H)); a=cv2.warpAffine(_wa,M,(W,H))[...,None]; return b*(1-a)+f*a
S7=fit('7%',760,540,430,mh=430); S7b=sm('OF INDIA’S PEOPLE',760,66)
def seven(t): b=desk_cam(M1,t,(740,1660,1.05,9,-4,-2),(740,1680,1.12,7,-3,-1),1.4,blr=.7); return pop(lay(shade(b,1200,0,.45),S7,GOLD,.7),S7b,IV,t,0)
CN=scene('consulp',(757,0,1046),plain=True); CN['bg']=gbg(CN['bg'],.4); y23=fit('2023',960,540,400,mh=330)
def consul(t): b=dolly(CN['bg'],CN['d']*.5,.05*t,-10*t,**SPd); return lay(b,y23,IV,.5)
VT=pile(12,.86,.5); ink(VT,[('STUDENT','A',330,CW//2,780,'ms'),('VISAS','A',400,CW//2,1140,'ms')],IV)
for x,y,r in((420,1400,10),(1230,1480,-8),(760,1890,6),(1330,2100,-12),(330,2260,-6)): put(VT,_v,_va,x,y,r,.86,(22,30,24,.65))
def visas(t): return desk_cam(VT,t,(810,1440,.69,9,5,2),(810,1410,.73,7,3,1),2.3,bm=cv2.BORDER_REFLECT_101)
_pp=cv2.imread('pp.png'); PW,PH=520,740; COV=cv2.warpPerspective(_pp,cv2.getPerspectiveTransform(F32([[210,138],[676,28],[1088,578],[483,860]])/.4,F32([[-4,-4],[PW+4,-4],[PW+4,PH+4],[-4,PH+4]])),(PW,PH)); COV=np.clip(COV.astype(F32)*1.18,0,255).astype('uint8')
DV=pile(5,.8,.30)
def hundred(k):
    C=DV.copy(); ink(C,[('56%','A',430,CW//2,665,'ms')],GOLD); ink(C,[('ANDHRA PRADESH + TELANGANA','B',62,CW//2,310,'ms')],GOLD)
    if k: ink(C,[('44%','A',330,CW//2,2415,'ms')],IV); ink(C,[('ALL OTHER STATES TOGETHER','B',58,CW//2,2500,'ms')],IV)
    ink(C,[('US student visas given to Indians in 2023','R',40,CW//2,2580,'ms'),('Source: US Consulate General, Hyderabad','R',40,CW//2,2632,'ms')],(200,205,214))
    a=cv2.resize(COV,(98,139),interpolation=cv2.INTER_AREA); al=rr(98,139,8); on=np.clip(a*1.3+np.array([16,8,3]),0,255).astype('uint8'); g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY); off=np.clip(g[...,None]*.9+np.array([118,112,108]),0,255).astype('uint8'); r=np.random.default_rng(1)
    for n in range(100): q,c=divmod(n,10); put(C,on if n<56 else off,al,270+c*120,735+q*146+(24 if n>=56 and q>5 else 0),r.uniform(-2.2,2.2),1.,(7,10,8,.6))
    return C
H0,H1=hundred(0),hundred(1)
p56=lambda t:desk_cam(H0,t,(810,1200,.80,9,-3,-1.5),(810,1190,.84,6,-2,-1),2.,bm=cv2.BORDER_REFLECT_101)
p44=lambda t:desk_cam(H1,t,(810,1800,.80,-6,3,1.5),(810,1790,.84,-4,2,1),2.2,bm=cv2.BORDER_REFLECT_101)
pboth=lambda t:desk_cam(H1,t,(810,1440,.67,6,0,0),(810,1440,.70,4,0,0),1.4,blr=.3)
LB=G('lib',(600,0,1801)); y25=fit('2025',1010,560,400,mh=420); _dr=gbg(cv2.resize(cv2.imread('pp.png')[0:540,2230:2560],(620,H)).astype(F32),1.)*np.array([.62,.42,.30],F32)*.75; DR=_dr; dw=620
for y0,y1 in((110,900),(1010,1810)):
    for q in range(10): cv2.rectangle(DR,(80+q,y0+q),(dw-80-q,y1-q),[float(c)*(.55+.045*q) for c in DR[y0+30,120]],1)
    DR[y0+10:y1-10,90:dw-90]*=.86
def doors(t):
    b=dolly(LB['bg'],LB['d'],.05*t,-10*t,**SPd); b=lay(b,y25,IV,.6); f,a=sub(LB,1+.02*t,0,0,(540,1920)); a=a[...,None]; b=(b*(1-a)+f*a)*1.05; k=ss((t-.2)/2.2); g=int(530-400*k); L,R=540-g,540+g; d=np.maximum(L-xx,xx-R); b=b*(1-.55*np.exp(-np.clip(-d,0,None)/90))[...,None]
    if L>0: b[:,:L]=DR[:,dw-L:]*(.55+.45*np.linspace(0,1,L,dtype=F32)**2)[None,:,None]
    if R<W: w=W-R; b[:,R:]=DR[:,:w]*(.55+.45*np.linspace(1,0,w,dtype=F32)**2)[None,:,None]
    for e in(L,R-5): b[:,max(0,e-1):e+5]=np.array([150,190,225],F32)
    return b
def ten(n):
    C=pile(5,.8,.34); ink(C,[('6 OF 10' if n else '? OF 10','A',390,CW//2,760,'ms')],IV); a=np.clip(cv2.resize(COV,(330,470),interpolation=cv2.INTER_AREA)*1.2+np.array([12,5,2]),0,255).astype('uint8'); al=rr(330,470,22); r=np.random.default_rng(6); pos=[(420+i*390,1000) for i in range(3)]+[(225+i*390,1500) for i in range(4)]+[(420+i*390,2000) for i in range(3)]
    for x,y in pos: put(C,a,al,x,y,r.uniform(-4,4),1.,(12,16,14,.65))
    for q in [5,1,8,3,6,2][:n]:
        x,y=pos[q]; s=Image.new('L',(470,150)); d=ImageDraw.Draw(s); d.rounded_rectangle((6,6,463,143),16,outline=255,width=11); d.text((235,77),'REFUSED',font=fnt('B',86),fill=255,anchor='mm'); m=np.array(s).astype(F32)/255; g=cv2.resize(np.random.default_rng(q).random((50,150)).astype(F32),(470,150)); m*=np.clip(g*2.2+.35,0,1); put(C,np.full((150,470,3),(40,44,232),'uint8'),m,x,y,14+q,.80,None)
    return C
TN=[ten(i) for i in range(7)]
tens=lambda t:desk_cam(TN[sum(t>=q for q in T_6)],t,(810,1400,.68,9,-4,-2),(810,1400,.74,6,-1,-.5),5.)
LN=WOOD.copy(); _pg=paper((238,233,222),False,12)[:2300,:1420].copy()
ink(_pg,[('LOAN AGAINST','P',150,710,330,'ms'),('PROPERTY','P',150,710,490,'ms'),('Security: family house','R',72,130,700,'ls'),('Purpose: study in the USA','R',72,130,810,'ls'),('The house stays with the','R',60,130,980,'ls'),('lender until the loan is paid.','R',60,130,1065,'ls')],INK); cv2.rectangle(_pg,(130,560),(1290,567),INK[::-1],-1); put(LN,_pg,np.ones(_pg.shape[:2],F32),810,1390,2,1.,(22,30,26,.65))
_hi=cv2.imread('hand2.png').astype(F32); _hm=np.clip((cv2.imread('hand2_m.png',0).astype(F32)/255-.45)/.4,0,1); _hi=gfg(_hi,_hm); _hi=(_hi@F32([.11,.59,.30]))[...,None]*np.array([.62,.80,1.],F32)*.95
def loan(t): b=desk_cam(LN,t,(810,1330,.70,8,3,1.5),(810,1340,.74,6,2,1),1.8,blr=.6); s=.62+.01*t; return over(b,_hi,_hm,1080-1240*s+1280*s-150,1480-20*t,s,0,.65)
H1_=G('hand1',(1010,0,810)); RD=np.maximum(fit('STILL',620,540,1190,mh=200),fit('READY',820,540,1400,mh=220))
def ready(t): b=cv2.warpAffine(H1_['im'],F32([[1+.025*t,0,-540*.025*t],[0,1+.025*t,-700*.025*t]]),(W,H)); return lay(shade(b,800,1300,.6),RD,IV,.7)
_li=cv2.imread('lib2.png'); _sky=_li[:560].copy(); _sky[:,1000:1420]=_li[:560,1500:1920]; _b=np.clip((np.arange(2560)-960)/80,0,1)*np.clip((1460-np.arange(2560))/80,0,1); _sh=np.roll(_li[:560],-460,1); _sky=(_li[:560]*(1-_b[None,:,None])+_sh*_b[None,:,None]).astype('uint8'); _sky=cv2.GaussianBlur(cv2.flip(_sky,0),(0,0),5); _l=np.vstack([_sky,_li]).astype(F32); _r=np.linspace(0,1,120)[:,None,None]; _lm=np.vstack([np.zeros((560,2560),'uint8'),cv2.imread('lib2_m.png',0)]); x=648; w=1125
_im=cv2.resize(_l[:2000,x:x+w],(W,H),interpolation=cv2.INTER_AREA); _am=np.clip((cv2.resize(_lm[:2000,x:x+w],(W,H),interpolation=cv2.INTER_AREA).astype(F32)/255-.45)/.48,0,1); _BG=blur(gbg(_im),1.8)*np.array([1.02,.92,.86],F32); _FG=gfg(_im,_am)
WH=fit('WHY',560,540,440,mh=230); AMQ=fit('AMERICA?',1030,540,740,mh=260); END1=sm('FULL STORY ON THE CHANNEL',1345,54)
def why(t):
    z=1+.012*t; M=F32([[z,0,540*(1-z)],[0,z,1920*(1-z)]]); b=cv2.warpAffine(_BG,M,(W,H)); b=lay(b,WH,GOLD,.55); b=lay(b,AMQ,IV,.6); f=cv2.warpAffine(_FG,M,(W,H)); a=cv2.warpAffine(_am,M,(W,H)); b=b*(1-blur(a,16)[...,None]*.4); a=a[...,None]; b=b*(1-a)+f*a
    k=ss((t-T_E)/.2)
    if k>0: r=np.zeros((H,W),'uint8'); r=Image.fromarray(r); ImageDraw.Draw(r).rounded_rectangle((110,1270,970,1385),57,fill=255); r=np.array(r).astype(F32)/255*k; b=lay(b,r,(214,40,34),.5); b=lay(b,END1*k,(255,255,255),0)
    return b
FN=dict(chil=chil,crowd=crowd,gods=gods,pills=pills,money=money,visa=visa,vbal=vbal,tmap=tmap,women=women,seven=seven,consul=consul,visas=visas,p56=p56,p44=p44,pboth=pboth,doors=doors,ten=tens,loan=loan,ready=ready,why=why)
def frame(i): n=max(j for j in range(len(F0)-1) if i>=F0[j]); return finish(FN[CUTS[n][0]]((i-F0[n])/24),i,.13)
if __name__=='__main__':
    if sys.argv[1]=='sheet':
        ids=[i for j in range(len(F0)-1) for i in (F0[j],F0[j+1]-2)]
        with Pool(4) as p: R=[cv2.resize(r,(216,384),interpolation=cv2.INTER_AREA) for r in p.imap(frame,ids)]
        while len(R)%10: R.append(R[0]*0)
        cv2.imwrite(sys.argv[2],np.vstack([np.hstack(R[k:k+10]) for k in range(0,len(R),10)]))
    else:
        q=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','16','-preset','fast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',sys.argv[1]],stdin=subprocess.PIPE)
        with Pool(4) as p:
            for r in p.imap(frame,range(F0[-1]),chunksize=2): q.stdin.write(r[...,::-1].tobytes())
        q.stdin.close(); q.wait()
