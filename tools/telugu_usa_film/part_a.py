# ---- part 2: Hyderabad first ----
IND=[f['geometry'] for f in json.load(open('/home/user/cloud-video-studio/assets/maps/india_official.json'))['features']]
STS=json.load(open('/home/user/cloud-video-studio/assets/maps/india_states.json'))['features']; DST=json.load(open('/home/user/cloud-video-studio/assets/maps/india_districts_2011.json'))['features']
TWO=[f['geometry'] for f in STS if f['properties']['name'] in('Telangana','Andhra Pradesh')]
def pjm(cx,cy,s,x0=1440,y0=810): return lambda p:np.stack([x0+(np.asarray(p)[:,0]-cx)*s*.95,y0-(np.asarray(p)[:,1]-cy)*s],1)
def landmask(gs,pj):
    m=np.zeros((CH,CW),'uint8')
    for g in gs: poly(m,[pj(r) for r in rings(g)])
    return m.astype(F32)/255
def lift(C,m,col,d=(12,18),seed=6,sh=.6):     # paper piece laid on the page
    s=blur(cv2.warpAffine(m,F32([[1,0,d[0]],[0,1,d[1]]]),(CW,CH)),16)*sh; C=C.astype(F32)*(1-s[...,None]); return (C*(1-m[...,None])+paper(col,False,seed)*m[...,None]).clip(0,255).astype('uint8')
def lines(C,gs,pj,col,th=2,al=.4):
    e=np.zeros((CH,CW),'uint8'); 
    for g in gs: cv2.polylines(e,[np.round(pj(r)*16).astype(np.int32) for r in rings(g)],True,255,th,cv2.LINE_AA,4)
    e=e.astype(F32)[...,None]/255*al; return (C*(1-e)+np.array(col[::-1],F32)*e).astype('uint8')
def india(pj,two=None,sea=(40,54,74)):
    C=paper(sea,True,5); C=lift(C,landmask(IND,pj),(232,224,208)); C=lines(C,[f['geometry'] for f in STS],pj,(70,60,50),2,.35)
    if two: C=lift(C,landmask(TWO,pj),two,(10,14),7,.5)
    return C
def pin(C,x,y,col=RED,r=26): cv2.circle(C,(int(x)+8,int(y)+12),r,(20,20,20),-1,cv2.LINE_AA); cv2.circle(C,(int(x),int(y)),r,col[::-1],-1,cv2.LINE_AA); cv2.circle(C,(int(x),int(y)),r//3,(255,255,255),-1,cv2.LINE_AA); return C
def a01(D,s):
    pj=pjm(82.3,22.6,50,2050); C=india(pj); ink(C,[('WHERE DID','A',190,130,540,'ls'),('AMERICA OPEN','A',140,134,700,'ls'),('ITS FIRST NEW US','B',74,140,850,'ls'),('CONSULATE IN','B',74,140,945,'ls'),('INDIA SINCE 1947?','B',74,140,1040,'ls')],IV)
    for n,lo,la in(('NEW DELHI',77.2,28.6),('MUMBAI',72.85,19.07),('KOLKATA',88.36,22.57),('CHENNAI',80.27,13.08)): x,y=pj([[lo,la]])[0]; pin(C,x,y,(90,100,120),20); ink(C,[(n,'B',34,x+34,y+12,'ls')],INK)
    return desk([(C,0)],D,(1440,830,.69,14,-6,-2),(1425,830,.70,9,-3,-1))
def a02(D,s): return photo('paigah',[(big('HYDERABAD',1180,1090,190,maxh=230),GOLD,0),(small('US CONSULATE OPENED IN 2008, AT PAIGAH PALACE',960,1010,40,'ms'),IV,0)],'sky',ymax=.5,skyt=4)
def a03(D,s):
    A=tex(A_+'consd.png',1900); C=faintdesk(DOL,DOLA,.6,.35,4); w,al=card(2040,1310,(236,232,224)); put(C,w,al,1440,830,-2,1.,(24,34,30,.6)); put(C,A,np.ones(A.shape[:2],F32),1440,790,-2,1.,None); ink(C,[("THE PLAN (ARTIST'S DRAWING)",'B',44,1440,1420,'ms')],INK); return desk([(C,0)],D,(1500,820,.70,12,6,1),(1400,800,.78,7,3,0))
def a04(D,s): return photo('consn',[(big('$340 MILLION',1500,960,560,maxh=260),IV,0),(small('NEW US CONSULATE, HYDERABAD. OPENED 2023',960,1010,44,'ms'),IV,.0)],'none',mul=(.68,.68,.72))
def a05(D,s): return clip('campus_students_1',D,[(small('SO MANY STUDENTS GO FROM HERE',960,1000,62,'ms'),IV,0)],ss0=1,mul=(.66,.66,.7))
def a06(D,s): return clip('hitec_city_bridge_day',D,[(big('2008 TO 2012',1240,960,250,maxh=230),IV,s[0])],ss0=2,mul=(.74,.74,.78))
def a07(D,s): return photo('study',[(tx(['SCIENCE'],960,620,'A',170),IV,0),(tx(['TECHNOLOGY'],960,790,'A',170),IV,s[0]),(tx(['ENGINEERING'],960,960,'A',170),GOLD,s[1])],'none',mul=(.62,.62,.66),win=(0,0,2560))
def a08(D,s):
    def pg(n):
        C=faintdesk(VISs,VISa,.8,.26,5); 
        for i,(t,x) in enumerate((('BEIJING',560),('MUMBAI',1440),('HYDERABAD',2320))):
            if i==2 and n<3: continue
            w,al=card(780,620,(255,196,60) if i==2 else (236,230,218),3+i); q=w; ink(q,[(t,'A',150 if i<2 else 122,390,330,'ms'),('SENT THE MOST' if i==2 else '','B',40,390,430,'ms'),('STEM STUDENTS TO THE US' if i==2 else '','B',40,390,485,'ms')],INK); put(C,q,al,x,760,(-3,2,1)[i],1.,(20,28,24,.6))
            if i<2 and n>i: m=np.maximum(stroke((CH,CW),(x-300,560),(x+300,960),1,34,3),stroke((CH,CW),(x+300,560),(x-300,960),1,34,8))[...,None]; C=(C*(1-m)+np.array(RED[::-1],F32)*m).astype('uint8')
        ink(C,[('Students sent to US universities for STEM, 2008 to 2012. Source: Brookings Institution','R',38,1440,1330,'ms')],MUT); return C
    return desk([(pg(0),0),(pg(1),s[0]),(pg(2),s[1]),(pg(3),s[2])],D,(1300,800,.66,14,-6,-2),(1500,800,.64,8,2,.5))
def a09(D,s): return photo('barr',[(tx(['SHARE OF STUDENTS IN STEM COURSES'],960,960,'B',52),IV,0),(tx(['AHEAD OF THE BIG CITIES'],960,800,'A',120),IV,s[0])],'none',z=.05)
def a10(D,s): return photo('boat',[(big('VIJAYAWADA',1640,960,205,maxh=260),GOLD,0),(small('NO. 1 IN SHARE OF STEM STUDENTS, 2008 TO 2012. SOURCE: BROOKINGS',960,1010,36,'ms'),IV,0)],'sky',ymax=.55,skyt=3)
def slips(n):
    C=faintdesk(VISs,VISa,.8,.26,5); 
    for i,(p,l,sc,x) in enumerate((('56%','of student visas issued in 2023','US Consulate General, Hyderabad',800),('12.5%','of Indian students now in the US','Indian Student Mobility Report 2024',2080))):
        if i==1 and n<1: continue
        w,al=card(1120,860,(238,233,222),3+i); ink(w,[(p,'A',340 if i==0 else 300,560,430,'ms'),(l,'B',56,560,570,'ms')],INK); ink(w,[(sc,'R',38,560,760,'ms')],(90,84,78)); cv2.rectangle(w,(120,650),(1000,654),INK[::-1],-1); put(C,w,al,x,800,-3 if i==0 else 2.5,1.,(22,30,26,.6))
    if n>1: ink(C,[('TWO WAYS OF COUNTING','B',60,1440,1420,'ms')],GOLD)
    return C
def a11(D,s): return desk([(slips(0),0),(slips(1),s[0]),(slips(2),s[1])],D,(1200,810,.70,13,-6,-2),(1500,820,.66,8,3,.5))
def a12(D,s):
    def pg(n):
        C=faintdesk(VISs,VISa,.8,.20,5); u=80
        for i,(v,l,col,x) in enumerate(((7.0,'OF INDIA’S PEOPLE',(222,214,198),950),(12.5,'OF INDIAN STUDENTS IN THE US',GOLD,1950))):
            if i==1 and n<1: continue
            h=int(v*u); w=paper(col,False,4+i)[:h,:460]; put(C,w,np.ones(w.shape[:2],F32),x,1300-h/2,0,1.,(18,20,20,.6)); ink(C,[(('7%','12.5%')[i],'A',190,x,1300-h-40,'ms'),(l,'B',42,x,1375,'ms')],IV)
        if n>1: ink(C,[('ALMOST','A',128,2240,560,'ls'),('DOUBLE','A',128,2240,710,'ls')],IV)
        return C
    return desk([(pg(1),0),(pg(2),s[0])],D,(1440,800,.62,14,-4,-1),(1440,790,.665,7,1,0))
def a13(D,s):
    Y=[small(str(y),960,560,360,'ms','A') for y in range(2026,1964,-1)]; base=clip('hitec_city_bridge_sunset',D,crop='3840:2000:0:80',ss0=1); L=small('60 YEARS OF HISTORY',960,720,64,'ms')
    def f(t): k=ss((t-.1)/max(.5,s[0]+.5-.1)); b=base(t); b=old(b,k*.7); b=lay(b,Y[int(round(k*61))],IV,.6); return texts(b,[(L,GOLD,s[0])],t)
    return f
def a14(D,s): return photo('cap2',[(small('IT STARTED HERE',960,1010,72,'ms'),IV,s[0])],'none',mul=(.9,.9,.92),z=.12)
# ---- part 3: the law ----
_dr=cv2.resize(cv2.imread('pp.png')[0:540,2230:2990],(H,1100)); _dr=cv2.rotate(_dr,cv2.ROTATE_90_CLOCKWISE); DR=gbg(_dr.astype(F32),1.)*np.array([.62,.42,.30],F32)*.75; dh,dw=DR.shape[:2]
for x0,x1,y0,y1 in((120,dw-120,90,470),(120,dw-120,570,990)):
    for q in range(10): v=.55+.045*q; cv2.rectangle(DR,(x0+q,y0+q),(x1-q,y1-q),[float(c)*v for c in DR[y0+30,x0+60]],1)
    DR[y0+10:y1-10,x0+10:x1-10]*=.86
def doors(bg,gap):      # gap(t) = half opening in pixels
    def f(t):
        b=bg(t); g=int(gap(t)); L=960-g; R=960+g; d=np.maximum(L-xx,xx-R); b=b*(1-.55*np.exp(-np.clip(-d,0,None)/90))[...,None]
        if L>0: w=min(L,dw); b[:,L-w:L]=DR[:H,dw-w:]*(.55+.45*np.linspace(0,1,w,dtype=F32)**2)[None,:,None]; b[:,:L-w]=DR[:H,:1]*.5
        if R<W: w=min(W-R,dw); b[:,R:R+w]=DR[:H,:w]*(.55+.45*np.linspace(1,0,w,dtype=F32)**2)[None,:,None]
        for e in(L,R-5):
            if e>0 and e<W: b[:,max(0,e-1):e+5]=np.array([150,190,225],F32)
        return b
    return f
def b01(D,s):
    f=doors(photo('lib3',(),'none',age=.4,win=(700,0,1860)),lambda t:62-8*t); T=[(tx(['BEFORE'],470,470,'A',170),IV,0),(tx(['1965'],1450,470,'A',240),IV,0)]; return lambda t:texts(f(t),T,t)
def b02(D,s):
    pj=pjm(82.3,22.6,50,1980); C=india(pj); C=(C*.62).astype('uint8'); m=landmask(IND,pj)>.5; r=np.random.default_rng(3); n=0
    for _ in range(9000):
        x,y=int(r.uniform(1250,2760)),int(r.uniform(60,1560))
        if m[y,x]: cv2.circle(C,(x,y),4,(150,146,140),-1,cv2.LINE_AA)
    C1_=C.copy(); 
    while n<100:
        x,y=int(r.uniform(1300,2700)),int(r.uniform(80,1500))
        if m[y,x]: cv2.circle(C1_,(x,y),11,GOLD[::-1],-1,cv2.LINE_AA); n+=1
    ink(C,[('ALL OF INDIA','A',160,130,560,'ls')],IV); ink(C1_,[('ALL OF INDIA','A',160,130,560,'ls'),('The yearly limit for settling in America','B',42,136,1010,'ls')],IV); ink(C1_,[('100','A',330,120,900,'ls')],GOLD); ink(C1_,[('A YEAR','A',120,740,900,'ls')],GOLD)
    return desk([(C,0),(C1_,s[0])],D,(1440,830,.66,13,-6,-2),(1425,815,.70,8,-2,0))
def b03(D,s): return photo('oldcity',[(big('100 PEOPLE',1500,960,560,maxh=330),GOLD,s[0])],'none',mul=(.62,.62,.66),z=.12)
def b04(D,s): return photo('lbj2',[(big('1965',900,960,165,maxh=190),IV,0),(small('PRESIDENT JOHNSON SIGNS THE NEW IMMIGRATION LAW. PHOTO: LBJ LIBRARY',960,44,30,'ms'),IV,0)],'m',mul=(.95,.95,.95),bs=1.0,keep=.25,fill=True,dx=-10)
LAW=["Sec. 202. (a)  No person shall receive any","preference or priority or be discriminated against","in the issuance of an immigrant visa because of his","race, sex, nationality, place of birth, or place of","residence …"]
def b05(D,s):
    def pg(n):
        C=paper((234,229,216),False,9); ink(C,[('PUBLIC LAW 89-236','B',48,1440,150,'ms'),('OCTOBER 3, 1965','B',40,1440,215,'ms')],INK); cv2.rectangle(C,(200,250),(2680,256),INK[::-1],-1)
        z=103; X=270; Y=[440+i*160 for i in range(5)]
        def bx(i,word): p=LAW[i].index(word); return (int(X+tw(LAW[i][:p],'P',z))-10,Y[i]-92,int(X+tw(LAW[i][:p]+word,'P',z))+10,Y[i]+30)
        if n>0: marks(C,[bx(3,'nationality, place of birth')])
        ink(C,[(l,'P',z,X,y,'ls') for l,y in zip(LAW,Y)],INK)
        if n>1: ink(C,[('SKILL','A',210,820,1440,'ms')],RED)
        if n>2: ink(C,[('FAMILY','A',210,2060,1440,'ms')],RED)
        return C
    return desk([(pg(0),0),(pg(1),.6),(pg(2),s[0]),(pg(3),s[1])],D,(1420,740,.67,11,-3,-1),(1440,850,.665,7,1,.3),blr=.6)
def b06(D,s):
    b=photo('lib3',(),'none',win=(700,0,1860)); f=doors(b,lambda t:60+900*ss((t-.1)/2.0)**1.2); T=[(tx(['THE DOOR','OPENS'],500,520,'A',170,1.1),IV,s[0])]; return lambda t:texts(f(t),T,t)
def b07(D,s):      # one person in a dark, single colour spotlight
    q=scene(A_+'doc64',(760,0,1800),keep=.3); a=q['a']; w=cv2.morphologyEx((a>.4).astype('uint8'),cv2.MORPH_CLOSE,np.ones((31,31))).astype(F32); a=np.maximum(a,blur(w,1.5)*(w>0)); l=q['im'].mean(2,keepdims=True); tint=np.array([150,140,62],F32)/255
    I=(l/255)**1.15*255*tint*1.75; g=np.exp(-(((xx-1250)/620)**2+((yy-480)/620)**2))[...,None]; B=(blur(q['bg'].mean(2),10)[...,None]*.16+10)*tint*1.6*(.35+.9*g); T=[(big('DOCTORS',1000,600,470,maxh=240),IV,s[0]),(big('SCIENTISTS',1000,600,720,maxh=200),IV,s[1]),(small('R.K. Ramakrishnan, India, 1964. Photo: L.J. Bruce-Chwatt, Wellcome',80,1040,26,'ls','R'),MUT,0)]
    def f(t): z=1+.018*t; M=F32([[z,0,1300*(1-z)+90],[0,z,1080*(1-z)]]); b=texts(B.copy(),T,t); A=cv2.warpAffine(a,M,(W,H))[...,None]; return b*(1-A)+cv2.warpAffine(I,M,(W,H))*A
    return f
WLD=json.load(open('/tmp/fm/world.json'))
def wpj(lo0,lo1,la0,la1):
    s=min(CW/(lo1-lo0),CH/((la1-la0)*1.18)); return lambda p:np.stack([CW/2+(np.asarray(p,float)[:,0]-(lo0+lo1)/2)*s,CH/2-(np.asarray(p,float)[:,1]-(la0+la1)/2)*s*1.18],1)
def world(pj,hi={},sea=(34,48,68)):
    C=paper(sea,True,5); m=np.zeros((CH,CW),'uint8'); e=m.copy()
    for k,R in WLD.items():
        if k in('India','Antarctica'): continue
        for r in R:
            r=np.array(r); 
            if np.ptp(r[:,0])>180: r=r.copy(); r[r[:,0]>0,0]-=360
            p=pj(r)
            if p[:,0].max()<-50 or p[:,0].min()>CW+50: continue
            t=np.zeros_like(m); poly(t,[p]); m=np.maximum(m,t); cv2.polylines(e,[np.round(p*16).astype(np.int32)],True,255,2,cv2.LINE_AA,4)
    ind=np.zeros_like(m); [poly(ind,[pj(r) for r in rings(g)]) for g in IND]
    C=lift(C,np.maximum(m,ind).astype(F32)/255,(206,202,192)); e=e.astype(F32)[...,None]/255*.28*(1-ind[...,None]/255.); C=(C*(1-e)+40*e).astype('uint8'); C=lift(C,ind.astype(F32)/255,(255,190,48),(4,6),7,.3)
    return C
def arc(p,q,h=.22,n=90):
    p,q=np.array(p,float),np.array(q,float); u=np.linspace(0,1,n)[:,None]; m=(p+q)/2+np.array([0,-np.hypot(*(q-p))*h]); return (1-u)**2*p+2*u*(1-u)*m+u*u*q
def drawarc(C,P,k,col=RED,th=12):
    n=max(2,int(len(P)*k)); Q=np.round(P[:n]*16).astype(np.int32); cv2.polylines(C,[Q+np.array([80,160])],False,(20,22,26),th,cv2.LINE_AA,4); cv2.polylines(C,[Q],False,col[::-1],th,cv2.LINE_AA,4); return C
def b08(D,s):
    pj=wpj(-138,122,-22,70); B=world(pj); P={'GUNTUR':(80.4,16.3),'IRAQ':(44,33),'IRAN':(54,32.5),'MALAYSIA':(102,4),'AMERICA':(-88,40)}; X={k:pj([v])[0] for k,v in P.items()}; ink(B,[('GUNTUR','B',50,X['GUNTUR'][0]+34,X['GUNTUR'][1]+60,'ls')],IV); pin(B,*X['GUNTUR'],r=20)
    L=[('GUNTUR','IRAQ',s[0]),('GUNTUR','IRAN',s[1]),('GUNTUR','MALAYSIA',s[2]),('IRAQ','AMERICA',s[3]),('IRAN','AMERICA',s[3]+.15),('MALAYSIA','AMERICA',s[3]+.3)]; A=[arc(X[a],X[b],(.22,.14,.18,.24,.36,.42)[i]) for i,(a,b,_) in enumerate(L)]; O={'IRAQ':(-30,-60,'rs'),'IRAN':(10,105,'rs'),'MALAYSIA':(-10,100,'rs'),'AMERICA':(60,150,'ms')}
    def f(t):
        C=B.copy()
        for (a,b,T),p in zip(L,A):
            k=ss((t-T)/.45)
            if k>0: drawarc(C,p,k)
        for (a,b,T) in L[:4]:
            if t>T+.35: pin(C,*X[b],r=20); o=O[b]; ink(C,[(b,'A',130 if b=='AMERICA' else 84,X[b][0]+o[0],X[b][1]+o[1],o[2])],{'AMERICA':RED,'MALAYSIA':IV}.get(b,INK))
        k=ss((t-s[2]+.2)/1.3); K0=(1960,830,1.02,10,3,0); K1=(1400,800,.665,9,0,0); q=_cl(tuple(a+(b-a)*k for a,b in zip(K0,K1))); return desk_cam(C,0,q,q,9,blr=.6)
    return f
def b09(D,s): return photo('panam',[(big('EXAM PASSED',1300,960,190,maxh=170),IV,0)],'none',age=.35)
def b10(D,s):
    pj0=pjm(82.3,22.6,50,1980); C=india(pj0,(255,190,48)); C=lift(C,landmask(IND,pj0),(255,190,48)); ink(C,[('SAME LAW','A',190,130,720,'ls'),('FOR EVERYONE','A',150,134,890,'ls')],IV); return desk([(C,0)],D,(1440,820,.62,12,-3,-1),(1440,800,.70,7,1,0))
def b11(D,s):
    pj=pjm(80.6,16.35,520,1750,800); C=paper((40,54,74),True,5); C=lift(C,landmask([f['geometry'] for f in STS],pj),(150,150,148)); C=lift(C,landmask([f['geometry'] for f in DST if f['properties']['state'] in('Telangana','Andhra Pradesh')],pj),(222,214,196)); C=lines(C,[f['geometry'] for f in DST],pj,(80,70,60),3,.3)
    def pg(n):
        Q=C.copy()
        for i,k in enumerate(('Guntur','Krishna')):
            if n>i: g=[f['geometry'] for f in DST if f['properties']['name']==k]; m=landmask(g,pj); Q=lift(Q,m,(255,190,48),(14,20),7,.6); yy_,xx_=np.nonzero(m>.5); ink(Q,[(k.upper(),'A',96,xx_.mean(),yy_.mean()+30,'ms')],INK)
        ink(Q,[('WHY','A',330,130,640,'ls'),('HERE?','A',330,130,960,'ls')],RED,1. if n>2 else 0); return Q
    return desk([(pg(0),0),(pg(1),s[0]),(pg(2),s[1]),(pg(3),s[2])],D,(1650,810,.80,13,-5,-2),(1330,800,.70,7,2,0))
