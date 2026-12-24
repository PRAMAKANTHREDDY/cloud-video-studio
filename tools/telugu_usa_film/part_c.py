exec(open('/tmp/fm/hdr.py').read())
def gold_t(items,kind=0):
    def f(t):
        if kind==0: b=dolly(CR['bg'],CR['d'],.05*(.2+t*.35),-10*t,c=(1300,560),base=.3)
        else: b=vbal(t)
        return texts(b,items,t)
    return f
def h01(D,s): 
    def f(t): A=.06*(.2+t*.4); b=dolly(GT['bg'],GT['d'],A,14*t,base=.3); return b
    return f
def h02(D,s): return gold_t([(small('CHILKUR BALAJI TEMPLE',960,1010,58,'ms'),IV,0),(big('500 YEARS',1500,960,560,maxh=320),IV,s[0])])
def h03(D,s):
    p=cv2.imread('pp.png'); a=np.clip((cv2.imread('pp_m.png',0).astype(F32)/255-.45)/.48,0,1); p=cv2.resize(p,(2300,round(p.shape[0]*2300/p.shape[1])),interpolation=cv2.INTER_AREA); a=cv2.resize(a,(p.shape[1],p.shape[0]),interpolation=cv2.INTER_AREA)
    C=dk(9,.3); ink(C,[('CHENNAI','A',205,130,420,'ls'),],IV); ink(C,[('1980s','A',250,130,700,'ls')],GOLD); put(C,p,a,1830,850,0,1.,SHW); C2=C.copy(); q,m=stamp('VISA REFUSED',1200,300,(226,44,36),150); put(C2,q,np.clip(m*1.1,0,1),1840,900,-14,1.,None)
    return desk([(C,0),(C2,s[0])],D,(1440,820,.69,13,-5,-2),(1440,830,.72,8,2,0))
def h04(D,s): return clip('temple_praying',D,[(small('REPRESENTATIVE VIDEO',1870,1040,26,'rs','R'),MUT,0)],ss0=2,mul=(.92,.94,.96))
def h05(D,s):
    T=[(big('VISA',360,650,300,maxh=190),IV,s[0]),(big('BALAJI',560,1530,300,maxh=190),GOLD,s[0]+.12)]
    def f(t): A=.08*(.2+t*.5); b=texts(dolly(CV['bg'],CV['d'],A,-14*t,c=(1010,560),base=.3),T,t); a=dolly(CVA,CV['d'],A,-14*t,c=(1010,560),base=.3)[...,None]; return b*(1-a)+dolly(CV['bg'],CV['d'],A,-14*t,c=(1010,560),base=.3)*a
    return f
def h06(D,s):
    base=paper((238,230,212),True,4); g=cv2.imread('temple.png'); g=golden(g.astype(F32)).clip(0,255).astype('uint8'); k=cv2.imread('temple_m.png',0); g=g[640:1335,1310:2325]; k=np.clip(k[640:1335,1310:2325].astype(F32)/255*2-.8,0,1); g=cv2.resize(g,None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA); k=cv2.resize(k,(g.shape[1],g.shape[0]),interpolation=cv2.INTER_AREA); _y,_x=np.mgrid[0:k.shape[0],0:k.shape[1]]; k=k*(_y<k.shape[0]*.80); c=(1900,820)
    def rg(n,r0,r1,col,th):
        L=[]
        for i in range(n): L.append((r0+(r1-r0)*i/max(1,n-1),col,th))
        return L
    A_1=rg(11,300,520,(206,60,40),9); A_2=rg(108,290,745,(228,160,40),3)
    def f(t):
        C=base.copy(); two_=t>=s[1]
        if not two_: L=A_1; k_=max(0,(t-.2)/max(.6,s[0]+.6)); lab=('11','BEFORE THE VISA')
        else: L=A_2; k_=max(0,(t-s[1])/max(.6,min(2.4,D-s[1]-.4))); lab=('108','AFTER THE VISA')
        x=min(1,k_)*len(L); n=int(x)
        for i,(r,col,th) in enumerate(L[:n+1]):
            if two_ and (i//6)%2: col=(150,84,8)
            e=360 if i<n else 360*(x-n)
            if e>1: cv2.ellipse(C,c,(int(r),int(r)),-90,0,e,col[::-1],th,cv2.LINE_AA)
        put(C,g,k,c[0],c[1],0,1.1,(8,12,10,.5)); ink(C,[(lab[0],'A',480,150,860,'ls')],(206,60,40) if not two_ else (190,116,10)); ink(C,[('ROUNDS','A',170,160,1060,'ls'),(lab[1],'B',64,164,1170,'ls')],INK)
        return desk_cam(C,t,_cl((1400,810,.69,14,-5,-2)),_cl((1480,820,.70,8,2,0)),D,blr=.5)
    return f
def h07(D,s): return lambda t: desk_cam(VS,t,(1400,860,.69,9,4,2),(1480,860,.76,6,2,1),D,bm=cv2.BORDER_REFLECT_101)
def h08(D,s): return photo('study',[(big('NEXT DOOR TOO',1500,960,860,maxh=230),IV,s[0])],'none',mul=(.72,.72,.76))
def h09(D,s): return photo('suit',[(big('HE GOES TOO',900,1400,300,maxh=230),IV,s[0])],'m',mul=(.62,.60,.62),bs=1)
_wh=[('farmer','FIELD',.42,.5),('osm','COLLEGE',.5,.4),('study','DEGREE',.6,.5),('panam','AMERICA',.5,.5),('bye2','FAMILY',.4,.5)]
def disc(key,cap,cx,cy,r=250):
    p,_=pr(key,2*r,2*r,None,b=0,cx=cx,cy=cy); m=np.zeros((2*r+40,2*r+40),'uint8'); q=np.full((2*r+40,2*r+40,3),(228,238,242),'uint8'); cv2.circle(m,(r+20,r+20),r+18,255,-1,cv2.LINE_AA); k=np.zeros((2*r,2*r),'uint8'); cv2.circle(k,(r,r),r,255,-1,cv2.LINE_AA); k=k[...,None]/255.; q[20:-20,20:-20]=(q[20:-20,20:-20]*(1-k)+p*k).astype('uint8'); return q,m.astype(F32)/255
_ds=None
def wheel(ang,tx_,al=1.):      # five pictures turning on one ring; the pictures stay upright
    global _ds
    if _ds is None: _ds=[disc(*v) for v in _wh]
    C=_wb.copy()
    for i,(q,a) in enumerate(_ds):
        u=ang+2*np.pi*i/5-np.pi/2; x,y=1440+880*np.cos(u),770+455*np.sin(u); put(C,q,a,x,y,0,.86,(16,22,18,.6)); 
        ink(C,[(_wh[i][1],'B',50,x,y+285,'ms')],IV)
    if tx_: ink(C,tx_[0],GOLD); ink(C,tx_[1],IV)
    return C
_wb=(WOOD*.85).astype('uint8'); cv2.ellipse(_wb,(1448,780),(880,455),0,0,360,(14,16,18),26,cv2.LINE_AA); cv2.ellipse(_wb,(1440,770),(880,455),0,0,360,(60,170,230),16,cv2.LINE_AA)
def h10(D,s):
    X=([('60 YEARS','A',210,1440,850,'ms')],[('STILL TURNING','B',60,1440,950,'ms')]); return lambda t: desk_cam(wheel(-1.9*D/4+1.9*t/4+ -0,X if t>=s[0] else None),0,(1440,810,.69,8,0,0),(1440,810,.69,8,0,0),1,blr=.6)
# ---- part 9: what changed ----
def i01(D,s):
    X=([('US VISAS','A',200,1440,800,'ms')],[('KEEP IT MOVING','B',60,1440,900,'ms')]); return lambda t: desk_cam(wheel(1.0*D/3*(1-(1-min(1,t/D))**3),X if t>=s[0] else None),0,(1440,810,.69,8,0,0),(1440,810,.69,8,0,0),1,blr=.6)
def i02(D,s):
    f=doors(photo('lib3',(),'none',win=(700,0,1860)),lambda t:900-790*ss(t/max(1.2,D*.8))); T=[(tx(['NOT IN','OUR HANDS'],480,520,'A',135,1.1),IV,s[0])]; return lambda t:texts(f(t),T,t)
def i03(D,s):
    def pg(n):
        C=dk(5,.24); ink(C,[('INDIAN STUDENTS REFUSED A US VISA','B',66,1440,140,'ms')],IV)
        for y,x in(('2023',860),('2025',2020)): ink(C,[(y,'B',70,x,1500,'ms')],IV); cv2.rectangle(C,(x-300,1400),(x+300,1406),(190,196,200),-1)
        for i,(v,y,col,x) in enumerate(((36,'2023',(224,216,200),860),(61,'2025',(222,48,40),2020))):
            if n>i: h=int(v*14.8); w=paper(col,False,4+i)[:h,:560]; put(C,w,np.ones(w.shape[:2],F32),x,1400-h/2,0,1.,(18,20,20,.6)); ink(C,[(f'{v}%','A',230,x,1400-h-36,'ms'),(y,'B',70,x,1500,'ms')],IV)
        return C
    return desk([(pg(0),0),(pg(1),s[0]),(pg(2),s[1])],D,(1440,800,.70,12,-5,-1.5),(1440,820,.69,7,2,0))
def i04(D,s):
    C=dk(6,.2); C2=None; r=np.random.default_rng(5)
    def pg(n):
        C=dk(6,.2); 
        for q in range(10): x,y=480+(q%5)*480,470+(q//5)*620; put(C,COVs,COVa,x,y,(-3,2,-1,3,-2,1,-3,2,3,-1)[q],1.25,SHW); 
        for q in [1,3,4,5,7,8][:n]: x,y=480+(q%5)*480,470+(q//5)*620; a,m=stamp('REFUSED',430,140,(232,44,36),84); put(C,a,m,x,y,-14+q,1.,None)
        ink(C,[('6 OF 10 REFUSED','B',84,1440,1560,'ms')],GOLD,1. if n==6 else 0); return C
    return desk([(pg(0),0)]+[(pg(i+1),s[0]-.45+i*.13) for i in range(6)],D,(1440,820,.72,12,-5,-2),(1440,830,.69,7,1,0))
def i05(D,s):
    B=photo('nyc',(),'none',mul=(.42,.42,.48),bs=0); u=np.linspace(0,1,120)[:,None]; P=np.float32([[150,300]])*(1-u)+np.float32([[1760,690]])*u; L=[(small("INDIAN MASTER'S AND PHD STUDENTS IN THE US",150,150,56,'ls'),IV,0),(tmask(W,H,[('−34%','A',330,140,960,'ls')]).astype(F32)/255,(255,96,80),s[0]),(small('IN ONE YEAR',1010,955,64,'ls'),IV,s[0]+.1)]
    def f(t):
        b=B(t).clip(0,255).astype('uint8').copy(); n=int(120*ss(t/max(1.,s[0]+.4))); 
        if n>2: drawarc(b,P,n/120,(255,96,80),14); cv2.circle(b,tuple(int(v) for v in P[max(0,n-1)]),16,(255,255,255),-1,cv2.LINE_AA)
        return texts(b.astype(F32),L,t)
    return f
def i06(D,s):
    def pg(n):
        C=dk(3,.22); ink(C,[('H-1B LOTTERY: ENTRIES BY SALARY LEVEL','B',72,1440,170,'ms')],IV)
        for i in range(4):
            y=390+i*290; k=4-i; w=paper(((150,205,120),(214,206,150),(236,196,120),(238,130,110))[i],False,3+i)[:230,:760]; put(C,w,np.ones(w.shape[:2],F32),620,y,0,1.,(8,12,10,.5)); ink(C,[(('HIGHEST PAY','HIGH PAY','MIDDLE PAY','ENTRY LEVEL')[i],'B',78,620,y+28,'ms')],INK)
            if n>0:
                for j in range(k): q,a=card(330,220,(250,246,236),5); ink(q,[('ENTRY','B',64,165,132,'ms')],(150,40,34)); put(C,q,a,1260+j*400,y,(-2,1.5,-1,2)[j],1.,(8,12,10,.5))
        if n>1: cv2.rectangle(C,(215,1130),(1470,1395),RED[::-1],14,cv2.LINE_AA); ink(C,[('HARD FOR FRESHERS','A',112,1530,1305,'ls')],GOLD)
        return C
    return desk([(pg(0),0),(pg(1),s[0]),(pg(2),s[1])],D,(1400,780,.71,12,-5,-2),(1440,820,.69,7,1,0))
def i07(D,s): return clip('statue_liberty_v',D,[(tx(['THERE'],430,560,'A',190),IV,.0)],mul=(.8,.8,.86),ss0=1)
def i08(D,s): return clip('hyderabad_metro_aerial_v',D,[(big('NOTHING CHANGED HERE',1640,960,540,maxh=230),IV,s[0])],mul=(.6,.6,.64),ss0=4)
def i09(D,s): return photo('lane',[],'none',z=.10,dx=26,win=(500,0,1900))
def i10(D,s): return quote('friends',[(tx(['“When are','you going?”'],960,540,'P',170,1.2),IV,s[0])],bl=12)
def i11(D,s): return photo('cash',[(big('LOAN IN LAKHS',1500,960,560,maxh=300),IV,s[0])],'none',mul=(.5,.48,.52),z=.07,dx=14)
def i12(D,s): return photo('corr',[(big('NO JOB?',1000,960,860,maxh=220),IV,s[0])],'none',mul=(1.05,1.05,1.05),z=.06)
def i13(D,s):
    T=[(small('Mother and father pay it back.',960,985,74,'ms','P'),IV,s[0])]
    def f(t): u=min(t*.35,6); b=desk_cam(LN,u,(1340,720,.80,14,5,2),(1340,740,.84,10,3,1),3.4,blr=.8); z=1.0+.012*u; M=F32([[z,0,1920-z*1640],[0,z,330-18*u]]); q_=cv2.warpAffine(HN['im'],M,(W,H)); a=cv2.warpAffine(HN['a'],M,(W,H)); q=blur(cv2.warpAffine(a,F32([[1,0,-16],[0,1,14]]),(W,H)),24)*.65; b=b*(1-q[...,None]); a=a[...,None]; b=(b*(1-a)+q_*a)*.9; b=b*(1-.55*np.clip((yy-780)/250,0,1)[...,None]); return texts(b,T,t)
    return f
# ---- part 10: conclusion ----
def j01(D,s):
    def pg(n):
        C=paper((240,234,220),False,7); ink(C,[('OBSESSION','P',290,300,560,'ls'),('/əbˈsɛʃən/','R',84,310,700,'ls')],INK); ink(C,[('noun','P',84,880,700,'ls')],(130,60,40)); cv2.rectangle(C,(300,770),(2560,775),(150,144,136),-1)
        ink(C,[('1.  an idea that completely fills the mind;','P',92,310,930,'ls'),('something a person cannot stop thinking about','P',92,430,1055,'ls')],(70,66,62))
        for k,wd in enumerate(('OBSERVE','OBSIDIAN','OBSOLETE')): ink(C,[(wd.lower(),'P',58,310+k*760,1330,'ls')],(170,164,156))
        if n>0: m=stroke((CH,CW),(270,520),(2090,420),1,46,5)[...,None]; C=(C*(1-m)+np.array(RED[::-1],F32)*m).astype('uint8')
        return C
    return desk([(pg(0),0),(pg(1),s[0])],D,(1300,760,.80,13,5,1.5),(1440,790,.71,7,2,0),blr=.6)
def j02(D,s):
    C=dk(2,.16); T=[('farmer','FIELD MONEY INTO STUDIES',560,450,-3),('lib2','US VISAS, AT THE RIGHT TIME',1440,430,2),('osm','A COLLEGE ON EVERY STREET',2320,450,-1.5),('bye2','PEOPLE WHO WENT FIRST',860,1180,2),('study','ONE GENERATION AFTER ANOTHER',2020,1180,-2)]
    for i,(k,l,x,y,r) in enumerate(T): p,a=pr(k,800,440,l,path=OP if k=='lib2' else None,seed=i,cy=.4); put(C,p,a,x,y,r,.98,SHW)
    K=[(0,T[0][2],T[0][3]),(s[0],T[1][2],T[1][3]),(s[1],T[2][2],T[2][3]),(s[2],T[3][2],T[3][3])]
    def f(t):
        x,y=K[0][1:]
        for T_,a,b in K[1:]: k=ss((t-T_+.35)/.8); x+=(a-x)*k; y+=(b-y)*k
        k=ss((t-s[3]+.3)/1.6); z=1.5+(.69-1.5)*k; x+=(1440-x)*k; y+=(810-y)*k; hx,hy=1440-965/z,810-545/z; x=min(max(x,1440-hx),1440+hx); y=min(max(y,810-hy),810+hy); q=(x,y,z,5,-1,-.4*(1-k)); return desk_cam(C,0,q,q,1,blr=.6)
    return f
def j03(D,s): return clip('us_suburb_aerial',D,[(big('LIVES CHANGED',1500,960,540,maxh=280),IV,s[0])],mul=(.72,.72,.76),ss0=2)
def j04(D,s): return photo('panam',[(locked('THEN'),IV,s[0])],'none',mul=(.72,.72,.74),age=.3)
def j05(D,s): return photo('nyc',[(locked('NOW'),GOLD,s[0])],'none',mul=(.72,.72,.76),bs=0)
def j06(D,s): return clip('airport_corridor',D,[(big('GO OR NOT?',1300,960,540,maxh=290),IV,s[0])],mul=(.6,.6,.64),ss0=1)
def j07(D,s):
    def pg(n):
        C=dk(8,.24)
        for i,(k,l,x) in enumerate((('study','YOUR STUDIES',560),('cash','YOUR LOAN',1440),('suit','YOUR PLAN',2320))):
            if n>i: p,a=pr(k,740,800,l,cx=(.55,.5,.3)[i]); put(C,p,a,x,820,(-3,2,-2)[i],1.02,SHW)
        return C
    return desk([(pg(i+1),s[i-1] if i else 0) for i in range(3)],D,(1200,800,.76,13,-6,-2),(1440,820,.69,8,2,0))
def j08(D,s):
    M_,Ma=man(330,(56,92,130)); L=['CONSULTANCY','TEST FEES','UNIVERSITY','AIRLINE','BANK']
    def pg(n):
        C=faintdesk(RUP[:1000:2,:1400:2],np.ones((500,700),F32),1.,.24,4); w,a=card(520,560,(150,205,235),3); put(w,M_,Ma,260,220,0,1.,None); ink(w,[('ONE STUDENT','B',62,260,480,'ms')],INK); put(C,w,a,1440,470,0,1.,SHW)
        for i,l in enumerate(L):
            if n>i: 
                x=360+i*540; w,a=card(480,400,(244,238,224),4+i); z=66
                ink(w,[(l,'B',z if len(l)<11 else 56,240,190,'ms')],INK); ink(w,[('EARNS?','A',84,240,310,'ms')],RED); put(C,w,a,x,1180,(-3,2,-1,3,-2)[i],1.,SHW)
        return C
    return desk([(pg(0),0)]+[(pg(i+1),s[0]+(s[1]-s[0])*i/4) for i in range(5)],D,(1440,700,.76,12,-4,-1.5),(1440,820,.69,7,1,0))
def j09(D,s):
    b=clip('mumbai_airport',D,[(small('NEXT: WHO EARNS FROM ONE STUDENT?',960,330,60,'ms'),IV,0)],mul=(.55,.55,.6),ss0=3); m=np.array(rr(860,190,95)); T=big('SUBSCRIBE',640,960,560,'B',maxh=90); q=np.zeros((H,W),F32); q[465:655,530:1390]=m
    return lambda t: texts(b(t),[(q,(230,30,34),s[0]),(T,IV,s[0]+.02)],t)
def j10(D,s): return photo('bye2',[(big('WHO WENT FIRST?',1500,960,900,maxh=250),GOLD,s[0])],'none',mul=(.86,.86,.9),bs=0,z=.05)
