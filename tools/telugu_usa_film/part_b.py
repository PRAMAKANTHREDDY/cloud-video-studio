OP='/tmp/op/'
_by,_bx=np.nonzero(word>.5); WB=(_bx.min(),_bx.max(),_by.min(),_by.max())
def locked(t):      # a word that sits exactly where AMERICA sits
    m=big(t,WB[1]-WB[0],(WB[0]+WB[1])//2,540,maxh=WB[3]-WB[2]); y,x=np.nonzero(m>.5); return cv2.warpAffine(m,F32([[1,0,(WB[0]+WB[1])/2-(x.min()+x.max())/2],[0,1,(WB[2]+WB[3])/2-(y.min()+y.max())/2]]),(W,H))
def pr(key,w,h,cap=None,path=None,b=26,seed=3,cy=.5,cx=.5,col=INK):      # printed photo with a border
    i=cv2.imread((path or A_)+key+'.png'); q=max(w/i.shape[1],h/i.shape[0]); i=cv2.resize(i,None,fx=q,fy=q,interpolation=cv2.INTER_AREA if q<1 else cv2.INTER_CUBIC); x=int((i.shape[1]-w)*cx); y=int((i.shape[0]-h)*cy); i=gbg(i[y:y+h,x:x+w].astype(F32),.5).clip(0,255).astype('uint8')
    H_=h+2*b+(110 if cap else 0); p=np.full((H_,w+2*b,3),(228,238,242),'uint8'); p[b:b+h,b:b+w]=i
    if cap: 
        s=70
        while tw(cap,'B',s)>w-10: s-=3
        ink(p,[(cap,'B',s,(w+2*b)//2,h+b+int(50+s*.38),'ms')],col)
    return p,np.ones(p.shape[:2],F32)
def dk(n=5,op=.26): return faintdesk(VISs,VISa,.8,op,n)
SHW=(20,28,24,.6)
def c01(D,s): return photo('pad1',[(big('FIELDS',1250,960,250,maxh=300),IV,s[0])],'none',mul=(.9,.92,.95))
def c02(D,s): return photo('farmer',[(big('GOOD HARVEST',1640,960,250,maxh=250),GOLD,s[0])],'m',bs=1.2)
def c03(D,s): return photo('cash',[(big('EXTRA MONEY',1560,960,600,maxh=300),IV,s[0])],'none',mul=(.5,.5,.52),z=.12)
def c04(D,s): return clip('campus_students_2',D,[(big('EDUCATION',1500,960,520,maxh=300),IV,s[0])],mul=(.72,.72,.76),ss0=1)
def c05(D,s): return photo('acc',[(small('ANDHRA CHRISTIAN COLLEGE, GUNTUR',960,960,58,'ms'),IV,0),(small('STARTED BY MISSIONARIES IN 1885',960,1025,40,'ms'),GOLD,0)],'none',mul=(.92,.92,.94))
def c06(D,s):
    co,ca=college(520); B=faintdesk(RUP[:1000:2,:1400:2],np.ones((500,700),F32),1.,.30,4); ink(B,[('1970s','A',300,1440,330,'ms')],IV); r=np.random.default_rng(2); st=[(B,0)]; C=B
    for i,(x,l) in enumerate(((800,'ENGINEERING'),(2080,'MEDICAL'))):
        C=C.copy(); put(C,co,ca,x,760,0,1.7,SHW); ink(C,[(l,'B',84,x,1260,'ms')],GOLD); st.append((C,s[i]))
    ink(C,[('PRIVATE COLLEGES, BUILT WITH THEIR OWN MONEY','B',50,1440,1440,'ms')],IV); return desk(st,D,(1440,760,.64,14,-5,-2),(1440,790,.69,8,2,0))
def c07(D,s): return photo('hand1',[(locked('LAND'),IV,0)],'none',path=OP,mul=(.6,.6,.62))
def c08(D,s): return photo('friends',[(locked('DEGREE'),IV,0)],'none',mul=(.55,.55,.6),bs=0,z=.06)
def c09(D,s): return photo('lib2',[(word,IV,0)],'m',path=OP,win=(500,0,1960),mul=(1.02,.92,.86),grow=.014)
def c10(D,s): return photo('pink',[(tx(['NOT FOR','EVERYONE'],1240,560,'A',210,1.05),IV,s[0])],'none',mul=(.55,.55,.58))
def c11(D,s):
    def pg(n):
        C=dk(6); w=paper((238,233,221),False,8)[:1440,:2300].copy(); put(C,w,np.ones(w.shape[:2],F32),1440,830,0,1.,SHW)
        ink(C,[('WHO COULD GO FIRST?','P',130,1440,300,'ms'),('Findings of researcher Sanam Roohi, who studied migration from coastal Andhra','R',46,1440,385,'ms')],INK); cv2.rectangle(C,(400,430),(2480,434),INK[::-1],-1)
        for i,(k,l,x) in enumerate((('pad1','LAND',760),('cash','MONEY',1440),('pink','CASTE NETWORKS',2120))):
            if n<=i: w2,a2=card(540,620,(222,214,198),5+i); ink(w2,[('?','A',330,270,420,'ms')],(178,168,150)); put(C,w2,a2,x,850,(-2.5,1.5,-1.5)[i],1.,(8,12,10,.3))
            if n>i: p,a=pr(k,540,560,l,seed=i,col=RED); put(C,p,a,x,860,(-2.5,1.5,-1.5)[i],1.,SHW)
        return C
    return desk([(pg(0),0)]+[(pg(i+1),s[i]) for i in range(3)],D,(1440,720,.70,13,-5,-1.5),(1440,800,.68,7,3,.5))
def c12(D,s): return photo('road',[(big('30 YEARS LATER',900,1400,150,maxh=150),IV,s[0])],'sky',ymax=.55,skyt=3)
def c13(D,s): return clip('hyderabad_metro_train_v',D,[],speed=2.2,ss0=3)
# ---- part 5: colleges and visas ----
_g2=[f['geometry'] for f in DST if f['properties']['state'] in('Telangana','Andhra Pradesh')]; P2=pjm(80.7,16.3,196,1900,810); CO,CA=college(86); _m2=None
def cmap(n,yr,lab,hot=IV):
    global _m2
    if _m2 is None: _m2=landmask(_g2,P2)
    C=paper((40,54,74),True,5); C=lift(C,landmask([f['geometry'] for f in STS],P2),(116,124,134)); C=lift(C,_m2,(226,218,200)); C=lines(C,_g2,P2,(120,108,92),2,.35); q=cv2.erode((_m2>.5).astype('uint8'),np.ones((35,35))); r=np.random.default_rng(12); pts=[]
    while len(pts)<n:
        x,y=int(r.uniform(900,2800)),int(r.uniform(40,1600))
        if q[y,x]: 
            if len(pts)<178 and any((x-a)**2+(y-b)**2<62**2 for a,b in pts) and r.random()<.985: continue
            pts.append((x,y))
    for x,y in sorted(pts,key=lambda v:v[1]): put(C,CO,CA,x,y-20,0,1.,(4,6,5,.5))
    if not yr: return C
    ink(C,[(yr,'B',110,120,420,'ls'),('ENGINEERING','B',62,124,960,'ls'),('COLLEGES','B',62,124,1035,'ls'),('Each building is one college. Undivided Andhra Pradesh','R',34,124,1500,'ls')],IV); ink(C,[(lab,'A',380,110,860,'ls')],GOLD); return C
def d01(D,s): return desk([(cmap(0,'1996','?'),0),(cmap(37,'1996','37'),s[0]),(cmap(89,'1998','89'),s[1]),(cmap(178,'2001','178'),s[2])],D,(1380,800,.66,12,-5,-1.5),(1460,810,.68,8,1,0))
def d02(D,s): return desk([(cmap(178,'2001','178'),0),(cmap(700,'2010','700+'),s[0])],D,(1430,810,.69,8,1,0),(1420,810,.70,6,-2,0),bm=cv2.BORDER_REFLECT_101)
def d03(D,s): return clip('office_man',D,[(tx(['DEMAND FOR','ENGINEERS'],960,800,'A',150,1.1),IV,s[0])],mul=(.8,.8,.84),speed=.9)
def pile(C,x,n,base=1330,step=9): 
    r=np.random.default_rng(n)
    for i in range(n): put(C,VISs,VISa,x+r.uniform(-9,9),base-i*step,r.uniform(-2.5,2.5),.72,(4,7,6,.45))
    return base-n*step
def d04(D,s):
    def pg(n):
        C=WOOD.copy(); C=(C*.8).astype('uint8')
        for i,(v,l,y) in enumerate(((65,'65,000','UNTIL 1998'),(115,'115,000','1999 AND 2000'),(195,'195,000','2001 TO 2003'))):
            if n>i: x=560+i*880; t=pile(C,x,round(v/2.5),1200); ink(C,[(l,'A',170,x,t-270,'ms')],GOLD if i==2 else IV); ink(C,[(y,'B',50,x,1510,'ms')],IV)
        ink(C,[('H-1B WORK VISA','A',130,120,250,'ls'),('LIMIT PER YEAR','B',64,126,340,'ls')],IV); return C
    return desk([(pg(1),0),(pg(2),s[0]),(pg(3),s[1])],D,(1440,830,.625,14,-5,-1.5),(1440,820,.665,8,1,0))
def d05(D,s):
    C=(WOOD*.8).astype('uint8'); pile(C,1440,78,1420,9); B=desk([(C,0)],D,(1440,900,.62,12,3,0),(1440,900,.68,9,0,0))
    g=cmap(700,'','')[60:1560,1130:2630]; L=[(tx(['COLLEGES'],480,120,'A',130),GOLD,0),(tx(['WORK VISAS'],1440,120,'A',130),GOLD,s[0]),(tx(['3 TIMES MORE'],1440,235,'B',58),IV,s[0]+.2),(tx(['37 TO 700+'],480,960,'B',64),IV,.0)]
    def f(t):
        z=1.0+.02*t; q=cv2.warpAffine(g,F32([[.60*z,0,480-750*.60*z],[0,.60*z,540-750*.60*z]]),(960,H),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE).astype(F32); q=q*(.35+.65*np.clip(np.minimum(yy-170,900-yy)/60+.5,0,1))[:,:960,None]; b=np.zeros((H,W,3),F32); b[:,:960]=q; k=ss((t-s[0]+.1)/.3); r=B(t)[:,480:1440]; b[:,960:]=r*(.25+.75*k); b[:,956:964]=235; return texts(b,L,t)
    return f
def d06(D,s): return clip('city_dense_aerial',D,[(big('NOBODY PLANNED IT',1640,960,520,maxh=260),IV,s[0])],ss0=8,mul=(.55,.55,.6))
# ---- part 6: Microsoft, fees, what a degree can not do ----
def e01(D,s): return photo('cyb',[(big('HITEC CITY?',1700,960,190,maxh=230),IV,s[0])],'none',path=OP,mul=(.78,.78,.8))
def e02(D,s):
    M_,Ma=man(250,(56,92,130))
    def pg(n):
        C=paper((236,230,216),True,4); ink(C,[('MICROSOFT, HYDERABAD','B',74,1440,190,'ms'),('MARCH 1999','B',54,1440,275,'ms')],INK)
        if n==0: ink(C,[('HOW MANY','A',330,1440,800,'ms'),('PEOPLE?','A',330,1440,1160,'ms')],INK)
        else:
            for i in range(36): put(C,M_,Ma,560+(i%12)*160,480+(i//12)*290,0,1.,(6,9,7,.4))
            ink(C,[('36 PEOPLE','A',270,1440,1510,'ms')],RED)
        return C
    return desk([(pg(0),0),(pg(1),s[0])],D,(1440,790,.68,12,-4,-1.5),(1440,820,.655,7,1,0),blr=.5)
def e04(D,s):
    co,ca=college(118); C=dk(7,.2); 
    for l,n,x0,cols in(('1996',37,190,7),('1998',89,1300,11)):
        for i in range(n): put(C,co,ca,x0+60+(i%cols)*130,640+(i//cols)*105,0,1.,(4,6,5,.5))
        ink(C,[(l,'B',70,x0,250,'ls')],IV); ink(C,[(str(n),'A',300,x0-10,530,'ls')],GOLD)
    return desk([(C,0)],D,(1300,800,.68,12,-5,-2),(1500,810,.67,8,2,0))
def e05(D,s): return photo('towers',[(tx(['MORE SPEED?'],960,380,'A',170),IV,s[0]),(tx(['NOT THE START'],960,680,'A',190),GOLD,s[1])],'none',mul=(.62,.62,.66))
def stamp(t,w,h,col,z): 
    s=Image.new('L',(w,h)); d=ImageDraw.Draw(s); d.rounded_rectangle((8,8,w-9,h-9),20,outline=255,width=13); d.text((w//2,h//2),t,font=fnt('B',z),fill=255,anchor='mm'); m=np.array(s).astype(F32)/255; g=cv2.resize(np.random.default_rng(3).random((h//3,w//3)).astype(F32),(w,h)); return np.full((h,w,3),col[::-1],'uint8'),m*np.clip(g*2.2+.4,0,1)
def e06(D,s):
    def pg(n):
        C=faintdesk(RUP[:1000:2,:1400:2],np.ones((500,700),F32),1.,.35,4); w=paper((240,236,226),False,5)[:1360,:1900].copy(); w[:210]=(120,72,38); ink(w,[('ENGINEERING COLLEGE FEE','B',92,950,140,'ms')],IV)
        ink(w,[('YEAR','R',60,140,380,'ls'),('2008','B',60,1760,380,'rs'),('STUDENT PAYS','R',60,140,540,'ls'),('?' if n<1 else '₹0'.replace('₹','Rs '),'B',60,1760,540,'rs'),('FEE REIMBURSEMENT SCHEME','R',60,140,700,'ls')],INK); [cv2.rectangle(w,(140,y),(1760,y+3),(150,150,150),-1) for y in(420,580,740)]; put(C,w,np.ones(w.shape[:2],F32),1440,820,-2,1.,SHW)
        if n>0: q,a=stamp('PAID BY GOVERNMENT',1500,260,(24,120,70),122); put(C,q,a,1440,1180,-7,1.,None)
        return C
    return desk([(pg(0),0),(pg(1),s[0])],D,(1440,760,.72,13,5,1),(1440,850,.72,7,-2,0))
def e07(D,s): return photo('friends',[(big('ENGINEERS',1500,960,130,maxh=175),GOLD,s[0]),(small('ONE IN EVERY HOUSE',960,1000,66,'ms'),IV,s[1])],'none',mul=(.86,.86,.9),bs=0)
def cert():
    w=paper((246,240,224),False,7)[:1000,:1420].copy(); cv2.rectangle(w,(40,40),(1379,959),(60,120,170),10); cv2.rectangle(w,(62,62),(1357,937),(60,120,170),3); ink(w,[('DEGREE','A',210,710,360,'ms'),('BACHELOR OF TECHNOLOGY','B',62,710,480,'ms')],INK); cv2.circle(w,(710,720),105,(40,60,190),-1,cv2.LINE_AA); cv2.circle(w,(710,720),84,(230,240,246),4,cv2.LINE_AA); ink(w,[('B.TECH','B',44,710,736,'ms')],IV); return w,np.ones(w.shape[:2],F32)
def e08(D,s):
    C=dk(3); w,a=cert(); put(C,w,a,900,820,-4,1.05,SHW); C2=C.copy(); ink(C2,[('NOT','A',330,1760,740,'ls'),('ENOUGH','A',240,1760,1000,'ls')],GOLD); return desk([(C,0),(C2,s[0])],D,(1200,810,.74,13,-6,-2),(1500,820,.68,8,2,0))
def e09(D,s):
    def pg(n):
        C=dk(8,.3)
        for i,(a,b,x) in enumerate((('WHICH','UNIVERSITY?',560),('VISA','INTERVIEW?',1440),('FIRST WEEK,','WHOSE HOUSE?',2320))):
            if n>i: w,al=card(800,1000,((255,205,80),(240,235,224),(150,205,235))[i],3+i); ink(w,[(a,'P',104,400,640,'ms'),(b,'P',96,400,770,'ms')],INK); ink(w,[(str(i+1),'A',340,400,420,'ms')],RED); put(C,w,al,x,810,(-3,2,-1.5)[i],1.,SHW)
        return C
    return desk([(pg(i+1),s[i-1] if i else 0) for i in range(3)],D,(1000,800,.72,14,-7,-2),(1540,820,.655,8,3,0))
# ---- part 7: the network ----
def f01(D,s): return photo('ushome',[(tx(['SOMEONE','WAS ALREADY THERE'],960,190,'A',150,1.08),IV,s[1]),(small('A RELATIVE, OR SOMEONE FROM OUR TOWN',960,985,56,'ms'),GOLD,s[0])],'none',mul=(.72,.72,.76),z=.05)
def f02(D,s):
    pj=wpj(-128,112,-18,68); B=world(pj); O=pj([[78.5,17.4]])[0]; ink(B,[('SOFTWARE','B',62,80,1150,'ls'),('ENGINEERS','B',62,80,1225,'ls'),('1990s','B',62,80,1300,'ls')],IV); T=[(-122,37.4),(-74.2,40.6),(-96.8,32.9),(-87.8,41.9),(-84.4,33.8),(-77.3,38.9)]; A=[arc(O,pj([v])[0],.18+.05*i) for i,v in enumerate(T)]
    ink(B,[('HYDERABAD','B',46,O[0]-34,O[1]+60,'rs')],IV)
    def f(t):
        C=B.copy()
        for i,p in enumerate(A):
            k=ss((t-.2-.45*i)/.8)
            if k>0: drawarc(C,p,k,GOLD,9)
            if k>.97: pin(C,*p[-1],RED,18)
        pin(C,*O,RED,20)
        if t>s[0]: ink(C,[('SOMEONE THEY','B',48,80,1385,'ls'),('KNEW WAS','B',48,80,1445,'ls'),('ALREADY THERE','B',48,80,1505,'ls')],GOLD)
        return desk_cam(C,t,_cl((1440,830,.66,12,-4,-1)),_cl((1380,810,.70,7,2,0)),D,blr=.6)
    return f
def f03(D,s): return photo('holdh',[(big('HELP',900,480,860,maxh=280),IV,s[0])],'none',mul=(.9,.94,1.0),bs=0,z=.06)
def f04(D,s):
    M1,a1=man(330,(214,130,40)); M2,a2=man(250,(56,92,130)); M3,a3=man(170,(70,110,90)); X=[360+i*720 for i in range(4)]
    def pg(n):
        C=paper((236,230,216),True,4); 
        if n>1:
            for x in X: cv2.line(C,(1440,470),(x,640),(90,90,100),7,cv2.LINE_AA)
        if n>2:
            for x in X:
                for j in range(4): cv2.line(C,(x,960),(x-240+j*160,1130),(130,130,140),5,cv2.LINE_AA)
        put(C,M1,a1,1440,300,0,1.,(8,12,9,.45)); 
        if n>1: [put(C,M2,a2,x,800,0,1.,(8,12,9,.45)) for x in X]
        if n>2: [put(C,M3,a3,x-240+j*160,1230,0,1.,(6,9,7,.45)) for x in X for j in range(4)]
        ink(C,[('1','A',190,1600,370,'ls')],RED)
        if n>1: ink(C,[('4','A',190,2630,850,'ls')],RED)
        if n>2: ink(C,[('16','A',210,1440,1530,'ms')],RED)
        return C
    return desk([(pg(1),0),(pg(2),s[0]-.55),(pg(3),s[0]+.45)],D,(1440,780,.69,12,-4,-1.5),(1440,820,.655,7,1,0),blr=.5)
def f05(D,s):
    M_,Ma=man(235,(60,96,136)); G_,Ga=man(235,(222,150,30))
    def pg(n):
        C=paper((238,232,218),True,9); ink(C,[('TELUGU SPEAKERS IN THE US','B',66,1440,150,'ms')],INK); C[:]=C
        for i in range(9 if n>0 else 0): put(C,M_,Ma,250+(i%3)*150,650+(i//3)*265,0,1.,(6,9,7,.4))
        ink(C,[('2000','B',60,190,330,'ls'),('87,000' if n>0 else '?','A',170,180,490,'ls')],INK)
        if n==1.5: ink(C,[('2017','B',60,1040,330,'ls'),('?','A',170,1030,490,'ls')],INK)
        if n>=2:
            for i in range(41): put(C,G_,Ga,1100+(i%12)*140,650+(i//12)*250,0,1.,(6,9,7,.4))
            ink(C,[('2017','B',60,1040,330,'ls'),('4 LAKH+','A',170,1030,490,'ls')],INK)
        ink(C,[('One figure = 10,000 people. Source: US Census Bureau, ACS','R',36,190,1580,'ls')],(100,94,86))
        if n>2: ink(C,[('ALMOST 5 TIMES','A',112,2740,1450,'rs')],RED)
        return C
    return desk([(pg(0),0),(pg(1),s[0]),(pg(1.5),s[1]),(pg(2),s[2]),(pg(3),s[3])],D,(1440,790,.70,13,-6,-2),(1440,815,.665,7,1,0),blr=.5)
def f06(D,s): return photo('lane',[(small('AMEERPET, HYDERABAD',960,1010,50,'ms'),IV,0)],'none',z=.10)
def f07(D,s): return photo('boards',[(big('CONSULTANCIES',1640,960,560,maxh=260),IV,s[0])],'none',mul=(.55,.55,.6),z=.08)
def f09(D,s): return clip('rupee500_counting',D,[(big('10 LAKH',1200,960,480,maxh=300),IV,s[0]),(small("PAID BY ONE FAMILY. RESEARCH BY SANAM ROOHI",960,980,42,'ms'),IV,s[0])],speed=min(1.,7.6/(D+.2)),mul=(.62,.62,.66))
# ---- part 8: pride ----
def g01(D,s): return photo('bye',[(big('PRIDE',600,790,165,maxh=130),GOLD,s[0])],'m',bs=1.4,grow=.012)
def g02(D,s): return quote('bye2',[(tx(['“What is your','son doing?”'],960,400,'P',130,1.2),IV,0),(tx(['“He is in America.”'],960,760,'P',130),GOLD,s[0])],bl=14)
def g03(D,s): return clip('hyderabad_charminar_street',D,[],ss0=4,mul=(.72,.76,.82),k=1.)
def g04(D,s): return photo('gold',[(big('MARRIAGE',1400,960,560,maxh=280),IV,s[0])],'none',mul=(.7,.7,.72),z=.08)
def g05(D,s):
    def pg(n):
        C=dk(4,.2); 
        for i,(k,l,x) in enumerate((('pink','A HOUSE',560),('pad1','SOME LAND',1440),('gold','HALF A KILO OF GOLD',2320))):
            if n>i: p,a=pr(k,720,760,l); put(C,p,a,x,760,(-3,2,-2)[i],1.,SHW)
        ink(C,[("ONE FAMILY'S CASE, FROM THE SAME RESEARCH",'B',52,1440,1450,'ms')],GOLD); return C
    z=dk(4,.2); ink(z,[('FOR ONE','A',230,1440,640,'ms')],IV); ink(z,[('AMERICA MATCH','A',290,1440,950,'ms')],GOLD); return desk([(z,0)]+[(pg(i+1),s[i]) for i in range(3)],D,(1440,790,.70,14,-6,-2),(1460,810,.665,8,2,0))
def g06(D,s): return photo('gold',[(tx(['DOWRY IS','A CRIME'],960,500,'A',230,1.08),IV,s[0]),(small('DOWRY PROHIBITION ACT, 1961',960,860,48,'ms'),GOLD,s[0])],'none',mul=(.30,.32,.5),z=.05)
def g07(D,s): return photo('emp',[(word,IV,s[0])],'none',path=OP,mul=(.78,.74,.76),bs=0)
