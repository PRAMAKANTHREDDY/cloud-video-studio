/* Shot table. L[i].ph[j][0] = start of phrase j in line i, so every cut and every pop sits on the spoken word. */
const TT=TL.L.map(l=>l.ph.map(p=>p[0])),CL=TL.clip,END=TL.T;
const HC={c:[AP[0]+.0028,AP[1]+.0006],w:.0285,a:.5};
function hookMap(k){cam={c:HC.c,w:HC.w*(1-.035*k),a:HC.a};map()}
const SHOTS=[
[0,t=>{ // 1 hook: Andhra lifted out of the map, Naidu, the chip
  const b=TT[0][1];hookMap(seg(t,0,b));T('QUANTUM',W/2,330,300,{c:WH,st:18,max:950});raise(44);T('CHIP',W/2,648,330,{c:WH,st:18,k:1+.02*seg(t,0,b)});
  im('naidu',606-10*seg(t,0,b),1990,1075,{ay:1,k:1+.03*seg(t,0,b)});
  chip3('hero',215,1590,340*(1+.05*seg(t,0,b)),{r:-.03+.03*seg(t,0,b),l:seg(t,.6,1.8)});tag('ANDHRA PRADESH',W/2,122,{sz:50,bg:RED});tag('CHIP: ILLUSTRATION',215,1815,{sz:20})}],
[TT[0][1],t=>{ // 2 why did it start
  const a=TT[0][1],b=TT[0][2];paperBG();push(t,a,b);T('WHY?',W/2,520,560,{c:RED,max:960});print('launch_dc',[.12,.02,.68,.98],W/2,1090,900,{r:-.025,pz:1+.06*seg(t,a,b)});tag('THE LAUNCH DAY STAGE',W/2,1560,{sz:34,k:1});tag('PHOTO: DECCAN CHRONICLE, BY ARRANGEMENT',W/2,1640,{sz:22,bg:'rgba(20,32,43,.75)'})}],
[TT[0][2],t=>{ // 3 in his own words
  const a=TT[0][2],b=CL[0];paperBG();push(t,a,b,.05);T('IN HIS',W/2,300,250,{c:INK});T('OWN WORDS',W/2,560,250,{c:RED});im('naidu2',W/2,1985,1260,{ay:1});tag('N. CHANDRABABU NAIDU',W/2,1560,{sz:40});tag('CHIEF MINISTER, ANDHRA PRADESH',W/2,1636,{sz:28,bg:RED})}],
[CL[0],t=>{ // 4 the speech
  const a=CL[0],b=CL[1];dark(t);const f=window.CLIPF&&I['clip'];
  if(window.CLIPN){const n=clamp(Math.floor((t-a)*30),0,CLIPN-1),i=window.CLIPIM[n];g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=50;g.drawImage(i,0,420,W,W*i.height/i.width);g.restore()}
  else{T('“',165,330,560,{f:'ISerif',c:RED});im('naidu3',W/2+20,1990,1130,{ay:1,k:1+.05*seg(t,a,b)})}
  const q=window.CLIPN?1190:300,L=['Are we not capable','of preparing quantum','computer itself?'];let s=0;L.forEach((x,i)=>{const st=a-.75+s/24;T(typed(x,t,st,24),80,q+i*112,104,{f:'ISerif',c:WH,al2:'left',max:920});s+=x.length});
  if(t>b-1.5){g.fillStyle=RED;g.fillRect(80,q+2*112+48,560*eo(seg(t,b-1.5,b-.9)),9)};
  tag('CM NAIDU, SPEECH AT THE LAUNCH',80,window.CLIPN?1560:650,{sz:30,bg:RED,al2:'left'});tag(window.CLIPN?'VIDEO: SUMANTV DIGITAL NEWS':'SPEECH VIDEO: SUMANTV · FILE PHOTO',80,window.CLIPN?1625:712,{sz:22,al2:'left'})}],
[TT[1][0]-.08,t=>{ // 5 not like the phone chip
  const a=TT[1][0]-.08,b=TT[1][2];paperBG();push(t,a,b);T('NOT THE',W/2,320,280,{max:940});T('SAME CHIP',W/2,620,280,{c:RED,max:940});
  im('phoneback',318,1150,820,{r:-.07+.01*seg(t,a,b)});const q=eo(seg(t,TT[1][1]-.1,TT[1][1]+.5));if(q>0){g.save();g.translate(318,1235);g.rotate(-.07);const z=190*q;g.shadowColor=RED;g.shadowBlur=30;g.fillStyle='#101820';g.fillRect(-z/2,-z/2,z,z);g.shadowBlur=0;g.strokeStyle=WH;g.lineWidth=5;g.strokeRect(-z/2,-z/2,z,z);g.strokeStyle='#8FA6B5';g.lineWidth=3;for(let i=0;i<9;i++)for(const s of[-1,1]){const u=(i/8-.5)*z*.85;g.beginPath();g.moveTo(u,s*z*.5);g.lineTo(u,s*z*.6);g.moveTo(s*z*.5,u);g.lineTo(s*z*.6,u);g.stroke()}T('PHONE CHIP',0,0,42,{c:WH,max:z*.86});g.restore()}
  chip3('side',780,1165,450,{r:.03-.012*seg(t,a,b),l:seg(t,a+.3,a+1.4)});tag('YOUR PHONE',300,1640,{sz:34});tag('QUANTUM CHIP',770,1640,{sz:34,bg:RED});tag('ILLUSTRATION',770,1490,{sz:20,bg:'rgba(20,32,43,.8)'})}],
[TT[1][2],t=>{ // 6 for sums a normal computer cannot do
  const a=TT[1][2],b=TT[2][0]-.08,n=TT[1][3];dark(t);digits(t,.2);push(t,a,b,.05);T('NORMAL',W/2,310,260,{c:WH});T("COMPUTERS CAN'T",W/2,560,250,{c:WH,max:950});
  chip3('iso',W/2,1170,890,{r:.02*Math.sin((t-a)*.5),l:seg(t,a+.2,a+1.8),sh:60});if(t>=n)tag('A NEW KIND OF CHIP',W/2,1700,{sz:52,bg:RED,k:pop(t,n)});else tag('CHIP: ILLUSTRATION',W/2,1700,{sz:24})}],
[TT[2][0]-.08,t=>{ // 7 at large scale
  const a=TT[2][0]-.08,b=TT[2][1];paperBG();push(t,a,b,.03);const p=eo(seg(t,a-.1,b-.15)),n=mix(1.6,5,p),z=W/n;g.save();for(let r=-4;r<=4;r++)for(let c=-3;c<=3;c++)chip(W/2+c*z,1090+r*z,z*.86,{sh:12,l:(r+c)&1?10:0});g.restore();g.fillStyle='rgba(239,230,210,.93)';g.fillRect(0,190,W,420);T('AT A BIG SCALE',W/2,330,210,{max:920});T('years of work away',W/2,510,110,{f:'ISerif',c:RED})}],
[TT[2][1],t=>{ // 8 medicines
  const a=TT[2][1],b=TT[2][2];paperBG();push(t,a,b,.05);T('NEW',W/2,390,430,{c:INK});T('MEDICINES',W/2,790,340,{c:RED,max:960});im('pills',W/2,1310,860,{r:-.02});tag('FOUND FASTER',W/2,1760,{sz:46})}],
[TT[2][2],t=>{ // 9 batteries
  const a=TT[2][2],b=TT[3][0]-.08;paperBG();push(t,a,b,.05);T('BETTER',W/2,390,400,{c:INK,max:940});T('BATTERIES',W/2,770,340,{c:RED,max:960});im('battery',W/2,1290,540,{r:-.03});tag('FOUND FASTER',W/2,1760,{sz:46})}],
[TT[3][0]-.08,t=>{ // 10 bank codes
  const a=TT[3][0]-.08,b=TT[4][0]-.08,k=TT[3][1];dark(t);digits(t,.1);const sh=t>=k&&t<k+.3?(1-(t-k)/.3)*16:0;push(t,a,b,.05);g.translate(sh*Math.sin(t*170),sh*Math.cos(t*140));T('BANK',W/2,330,420,{c:WH});T('CODES',W/2,730,420,{c:WH});print('vault',[.12,.16,.88,.66],W/2,1310,800,{r:.015,pz:1+.05*seg(t,a,b)});
  const c=eo(seg(t,k,k+.28));if(c>0){line([[190,960],[400,1080],[350,1200],[640,1330],[570,1460],[900,1690]],c,{lw:20});line([[640,1330],[910,1190]],eo(seg(t,k+.12,k+.35)),{lw:14});line([[350,1200],[170,1330]],eo(seg(t,k+.1,k+.35)),{lw:14})}
  tag(t<k?'PROTECT YOUR DATA TODAY':'COULD BE BROKEN',W/2,1770,{sz:46,bg:t<k?INK:RED})}],
[TT[4][0]-.08,t=>{ // 11 6,000 crore document
  const a=TT[4][0]-.08,b=TT[5][0]-.08,n=TT[4][1];paperBG();push(t,a,b,.05,.5);T('INDIA',W/2,300,380,{c:RED});g.save();g.translate(W/2,1040);g.rotate(-.02);g.shadowColor='rgba(8,18,26,.45)';g.shadowBlur=44;g.shadowOffsetY=26;g.fillStyle=WH;g.fillRect(-450,-560,900,1180);g.shadowColor='transparent';g.fillStyle=RED;g.fillRect(-390,-500,64,10);T('NATIONAL QUANTUM',-390,-420,92,{al2:'left',max:780});T('MISSION',-390,-310,92,{al2:'left'});T('Government of India, 2023 to 2031',-390,-215,46,{al2:'left',f:'ISerif'});g.fillStyle=INK;g.fillRect(-390,-165,780,4);
  T('TOTAL OUTLAY',-390,-125,34,{f:'Mono',al2:'left'});hl(-396,-50,790,270,eo(seg(t,n,n+.7)));T('6,000',0,90,270,{max:760});T('CRORE RUPEES',0,300,120,{max:760,c:RED});T('Approved by the Union Cabinet, April 2023',0,420,44,{f:'ISerif'});for(let i=0;i<3;i++){g.fillStyle='rgba(20,32,43,.14)';g.fillRect(-390,478+i*34,[780,700,520][i],12)}g.restore();tag('EXACT FIGURE: 6,003.65 CRORE',W/2,1760,{sz:28})}],
[TT[5][0]-.08,t=>{ // 12 India depended on others
  const a=TT[5][0]-.08,b=TT[6][0]-.08,n=TT[5][1];cam={c:LL(77,24),w:mix(.105,.17,ios(seg(t,a,b))),a:.35};map({ind:.75});const d=P(LL(78.5,20)),src=[[-70,900],[-70,1330],[1150,870],[1150,1300]];src.forEach((q,i)=>{const p=Math.max(.2-.03*i,eo(seg(t,a+.1+i*.25,a+1.2+i*.25))),A=arc(q,[d[0]+(i<2?-44:44),d[1]+(i%2?26:-18)],i<2?(i%2?.1:-.1):(i%2?-.1:.1)),e=line(A,p,{lw:11});if(p>.05)head(e,A[Math.max(0,Math.floor(p*40)-3)])});
  g.fillStyle='#EFE6D2';g.fillRect(0,0,W,600);T('INDIA',W/2,290,200);T('BOUGHT IT ABROAD',W/2,480,170,{c:RED,max:950});tag(t<n?'QUANTUM CHIPS':'MOSTLY FROM OTHER COUNTRIES',W/2,1660,{sz:42,bg:t<n?INK:RED})}],
[TT[6][0]-.08,t=>{ // 13 a year to arrive
  const a=TT[6][0]-.08,b=TT[6][2]-.1,M=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];paperBG();push(t,a,b,.04);T('1 YEAR',W/2,410,470,{c:RED,max:940});const p=seg(t,a+.15,b-.45)*12;for(let i=0;i<12;i++){const x=195+(i%4)*230,y=850+Math.floor(i/4)*250,k=clamp(p-i);g.save();g.translate(x,y);g.rotate((rnd(i)-.5)*.05);g.shadowColor='rgba(8,18,26,.3)';g.shadowBlur=18;g.shadowOffsetY=10;g.fillStyle=WH;g.fillRect(-100,-108,200,216);g.shadowColor='transparent';g.fillStyle=k>0?RED:INK;g.fillRect(-100,-108,200,46);T(M[i],0,28,88);if(k>0)line([[-70,-40],[70,90]],k,{lw:12,cs:0});g.restore()}
  T('to arrive',W/2,1640,190,{f:'ISerif'});tag('UP TO',150,170,{sz:44})}],
[TT[6][2]-.1,t=>{ // 14 test abroad 6-7 months
  const a=TT[6][2]-.1,b=TT[7][0]-.08,n=TT[6][3];cam={c:LL(74,28),w:mix(.150,.14,seg(t,a,b)),a:.35};map({ind:.75});const d=P(LL(78.5,18)),e0=[130,800],o=arc(d,e0,.2),r=arc(e0,d,.2),p=eo(seg(t,n-.35,n+.6)),q=ios(seg(t,n+.8,n+2.3));const e=line(o,p,{lw:12});if(p>.04&&q<=0)head(e,o[Math.max(0,Math.floor(p*40)-2)]);if(q>0){const f=line(r,q,{lw:12,c:INK});head(f,r[Math.max(0,Math.floor(q*40)-2)],INK)}
  g.fillStyle='#EFE6D2';g.fillRect(0,0,W,600);T(t<n?'MADE IN INDIA?':'6-7 MONTHS',W/2,340,t<n?250:330,{c:t<n?INK:RED,max:950});T(t<n?'still had to be tested':'sent abroad, just for testing',W/2,530,88,{f:'ISerif'});dot(d[0],d[1],16,RED,t);if(p>.9)tag('TEST LAB ABROAD',260,e0[1]-70,{sz:32});tag('INDIA',d[0],d[1]+90,{sz:42,bg:RED});tag('ROUTE IS A SKETCH',W/2,1740,{sz:22})}],
[TT[7][0]-.08,t=>{ // 15 the startup
  const a=TT[7][0]-.08,b=TT[7][3]-.1,n=TT[7][1],m=TT[7][2];paperBG();push(t,a,b,.04);T('ANDHRA',W/2,300,340,{c:RED,max:940});T('STARTUP',W/2,610,340,{max:940});print('launch_etv',[.13,.18,.53,.80],W/2,1130,900,{r:.02,pz:1+.08*seg(t,a,b)});if(t>=n)tag('SRSTI QUANTUM',330,1590,{sz:52,bg:RED,k:pop(t,n),r:-.02});if(t>=m)tag('+ SRM',820,1590,{sz:52,k:pop(t,m),r:.02});tag('PHOTO: IANS / ETV BHARAT',W/2,1700,{sz:22,bg:'rgba(20,32,43,.75)'})}],
[TT[7][3]-.1,t=>{ // 16 six months
  const a=TT[7][3]-.1,b=TT[8][0]-.08;paperBG();push(t,a,b,.05);T('6',W/2,480,720,{c:RED,k:1});chip3('low',W/2,1080,890,{r:-.02+.02*seg(t,a,b),l:seg(t,a,a+1)});T('MONTHS',W/2,1690,270,{max:900});tag('CHIP: ILLUSTRATION',W/2,1440,{sz:22})}],
[TT[8][0]-.08,t=>{ // 17 three places on the coast
  const a=TT[8][0]-.08,b=TT[9][0]-.08,A={c:LL(80.95,16.55),w:.0046,a:.42},B={c:LL(80.85,16.52),w:.0041,a:.42},[p0,p1,p2,p3]=TT[8];cam=camL(A,B,seg(t,a,b));map();
  const M=P(MAC),Q=P(AMA),G=P(GAN);g.fillStyle='#EFE6D2';g.fillRect(0,0,W,510);T(t<p1?'THE METAL BOX':'THE TEST LABS',W/2,250,190,{max:940});T(t<p1?'the housing around the chip':'where quantum chips get checked',W/2,420,84,{f:'ISerif',c:RED});
  const pl=(q,s,on,dx,dy,k,c,lab)=>{if(t<on)return;const z=pop(t,on);if(k&&I[k])line([q,[q[0]+dx,q[1]+dy]],eo(seg(t,on-.05,on+.2)),{lw:5});dot(q[0],q[1],16,RED,t);if(k&&I[k])print(k,c,q[0]+dx,q[1]+dy,330,{b:12,k:z,tape:0,r:.02});tag(s,clamp(q[0]+(dx||0)*(k&&I[k]?1:.2),250,830),q[1]+(k&&I[k]?dy+150:70),{sz:38,bg:RED,k:z});if(lab)tag(lab,q[0]+dx,q[1]+dy+205,{sz:20,k:z})};
  pl(M,'MACHILIPATNAM',p0+.55,-190,330,'lighthouse',[.28,.2,.45,.6]);pl(Q,'AMARAVATI',p2,-10,-295,'srm',[.1,.1,.8,.85],'SRM UNIVERSITY AP');pl(G,'GANNAVARAM',p3,300,-295,'airport',[.12,.2,.6,.75]);for(const q of[M,Q,G]){dot(q[0],q[1],16,RED,t)}}],
[TT[9][0]-.08,t=>{ // 18 the catch
  const a=TT[9][0]-.08,b=TT[9][2]-.05;dark(t);push(t,a,b,.05);T('BUT',W/2,430,560,{c:RED,max:900});chip3('dia',W/2,1190,890,{sh:60});tag('THE REAL STORY',W/2,1790,{sz:52,bg:RED})}],
[TT[9][2]-.05,t=>{ // 19 ten qubits
  const a=TT[9][2]-.05,b=TT[9][4]-.05;dark(t);push(t,a,b,.04);T('10',W/2,440,580,{c:WH});chip(W/2,1180,880,{l:10*seg(t,a+.05,TT[9][3]+.75),sh:60});tag('QUBITS IN THIS CHIP',W/2,1750,{sz:52,bg:RED});tag('ILLUSTRATION',W/2,1830,{sz:20})}],
[TT[9][4]-.05,t=>{ // 20 google 105
  const a=TT[9][4]-.05,b=TT[10][0]-.08,n=TT[9][5];dark(t);if(t<n){push(t,a,n,.04);T('GOOGLE',W/2,420,400,{c:WH,max:940});im('google',W/2,1090,700,{});tag('GOOGLE SYCAMORE, AN EARLIER CHIP',W/2,1620,{sz:34})}
  else{push(t,n,b,.05);T(t<n?'GOOGLE':'105',W/2,420,t<n?380:560,{c:t<n?WH:RED,max:940});const c=15,z=62,x0=W/2-7*z,y0=860;const k=t<n?0:eo(seg(t,n,n+.35));for(let i=0;i<105;i++){const x=x0+(i%c)*z,y=y0+Math.floor(i/c)*z;g.globalAlpha=k>i/105||i<10?1:.18;g.fillStyle=i<10?WH:RED;g.fillRect(x-20,y-7,40,14);g.fillRect(x-7,y-20,14,40)}g.globalAlpha=1;g.strokeStyle=WH;g.lineWidth=5;g.strokeRect(x0-34,y0-34,10*z+6,68);tag('ANDHRA: 10',250,y0-86,{sz:38,bg:WH,c:INK});if(t>=n)tag('GOOGLE WILLOW: 105 QUBITS',W/2,1400,{sz:46,bg:RED,k:1});T('each mark = 1 qubit',W/2,1530,84,{f:'ISerif',c:WH})}}],
[TT[10][0]-.08,t=>{ // 21 your phone can do its maths
  const a=TT[10][0]-.08,b=TT[11][0]-.08,n=TT[10][1];paperBG();push(t,a,b,.05);T('YOUR PHONE',W/2,320,300,{max:950});T('CAN DO THIS TOO',W/2,600,250,{c:RED,max:950});im('phone',W/2+60,1240,1000,{r:-.02});const k=pop(t,n-.1);if(k>0){g.save();g.translate(735,1130);g.rotate(-.02);g.scale(k,k);g.shadowColor='rgba(8,18,26,.5)';g.shadowBlur=36;g.shadowOffsetY=18;g.fillStyle=WH;g.fillRect(-230,-190,460,380);g.shadowColor='transparent';T('2 ^ 10',-190,-120,52,{f:'Mono',al2:'left'});T('= '+Math.round(mix(1,1024,eo(seg(t,n,n+.8)))).toLocaleString('en-US'),-190,-20,120,{al2:'left',c:RED});T('states to track',-190,80,62,{f:'ISerif',al2:'left'});T('easy for a phone',-190,140,62,{f:'ISerif',al2:'left'});g.restore()}tag('AS OF TODAY',W/2,1790,{sz:42})}],
[TT[11][0]-.08,t=>{ // 22 is the dependence over
  const a=TT[11][0]-.08,b=TT[11][3];cam={c:LL(80,22),w:mix(.078,.085,seg(t,a,b)),a:.35};map({ind:.75});const d=P(LL(79,21));[[-80,900],[-80,1330],[1160,870],[1160,1300]].forEach((s,i)=>{const A=arc(s,[d[0]+(i<2?-40:40),d[1]],i%2?-.14:.14),e=line(A,1,{lw:12,dash:[34,26]});head([d[0]+(i<2?-60:60),d[1]+(i%2?26:-26)],s)});g.fillStyle='#EFE6D2';g.fillRect(0,0,W,620);T('SO, NO MORE',W/2,270,180,{max:940});T('IMPORTS?',W/2,485,220,{c:RED,max:940,k:1})}],
[TT[11][3],t=>{ // 23 not yet
  const a=TT[11][3],b=TT[12][0]-.08;dark(t);push(t,a,b,.05);T('NOT',W/2,360,480,{c:WH,max:900});T('YET',W/2,850,480,{c:RED,max:900});im('system1',W/2,1440-14*seg(t,a,b),980,{r:.02});tag('PHOTO: IBM QUANTUM SYSTEM ONE',W/2,1790,{sz:24});}],
[TT[12][0]-.08,t=>{ // 24 some parts still imported
  const a=TT[12][0]-.08,b=TT[12][2]-.05,n=TT[12][1];paperBG();push(t,a,b,.05);T('STILL',W/2,330,390,{max:900});T('IMPORTED',W/2,700,360,{c:RED,max:950});im('fridge',W/2,1290,1020,{});tag('SOME QUANTUM PARTS',W/2,1770,{sz:44,bg:t<n?INK:RED})}],
[TT[12][2]-.05,t=>{ // 25 the CM said so too
  const a=TT[12][2]-.05,b=TT[12][3]-.05;paperBG();push(t,a,b,.05);T('HE SAID SO',W/2,360,330,{max:950,c:INK});T('in the same speech',W/2,560,130,{f:'ISerif',c:RED});im('naidu4',W/2,1990,1180,{ay:1});tag('CM NAIDU ON IMPORTED PARTS',W/2,1730,{sz:40,bg:RED});tag('FILE PHOTO',W/2,1800,{sz:22})}],
[TT[12][3]-.05,t=>{ // 26 the first step
  const a=TT[12][3]-.05,b=TT[13][0]-.08,n=TT[12][4];hookMap(.2+.8*seg(t,a,b));T('FIRST',W/2,330,340,{c:WH,st:18});raise(44);const q=P(AMA,44);T('STEP',W/2,690,380,{c:WH,st:18});dot(q[0],q[1],20,WH,t);print('barrage',[.1,.1,.8,.8],620,1290,700,{r:-.03,pz:1+.05*seg(t,a,b)});tag('PRAKASAM BARRAGE, VIJAYAWADA',620,1590,{sz:24});if(t>=n)tag('TAKEN',W/2,1730,{sz:84,bg:RED,k:pop(t,n)});else 0}],
[TT[13][0]-.08,t=>{ // 27 ten years on: make
  const a=TT[13][0]-.08,b=TT[13][2]-.1;paperBG();push(t,a,b,.05);T('MAKE',W/2,370,470,{c:RED});T('OUR OWN',W/2,760,340,{max:900});chip3('tilt',W/2,1300,860,{r:.03-.03*seg(t,a,b),l:seg(t,a+.4,b-.8)});tag('IN 10 YEARS',W/2,1780,{sz:50})}],
[TT[13][2]-.1,t=>{ // 28 or keep buying
  const a=TT[13][2]-.1,b=TT[13][4]-.08;cam={c:LL(78,23),w:.1,a:.35};map({ind:.75});push(t,a,b,.04);const d=P(LL(78.5,19));[[-80,900],[1160,870]].forEach((s,i)=>{const p=eo(seg(t,a,a+.8)),A=arc(s,[d[0]+(i?60:-60),d[1]],i?.16:-.16),e=line(A,Math.max(.12,p),{lw:16});head(e,A[Math.max(0,Math.floor(p*40)-2)],RED,46)});g.fillStyle='#EFE6D2';g.fillRect(0,0,W,610);T('OR KEEP',W/2,280,180,{max:900});T('BUYING?',W/2,485,210,{c:RED,max:900})}],
[TT[13][4]-.08,t=>{ // 29 your call, matches shot 1
  const a=TT[13][4]-.08;hookMap(1-seg(t,a,END));T('MAKE',W/2,340,280,{c:WH,st:18});raise(44);T('OR BUY?',W/2,650,280,{c:WH,st:18});im('naidu',596,1990,1075*1.03,{ay:1});chip3('hero',215,1520,340,{l:1});tag('WHAT DO YOU SAY?',W/2,122,{sz:50,bg:RED});
  const s=pop(t,a+.75);if(s>0){const pr=t>a+1.35&&t<a+1.5?.92:1,on=t>=a+1.42;g.save();g.translate(W/2,1790);g.scale(s*pr,s*pr);g.shadowColor='rgba(8,18,26,.5)';g.shadowBlur=30;g.shadowOffsetY=12;g.fillStyle=on?INK:RED;g.beginPath();g.roundRect(-250,-60,500,120,60);g.fill();g.shadowColor='transparent';T(on?'SUBSCRIBED':'SUBSCRIBE',0,4,66,{c:WH});g.restore()}}]
];
window.renderFrame=function(t){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';let s=SHOTS[0];for(const x of SHOTS)if(t>=x[0]-1e-4)s=x;g.save();s[1](t);g.restore();finish()};
window.CUTS=SHOTS.map(s=>s[0]);
