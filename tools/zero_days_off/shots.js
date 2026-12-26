/* Zero Days Off: 15 shots, every start is a spoken word. w(line,word) = when that word starts. */
const w=(i,k)=>TL.L[i].w[k][1],HD=(s,y,sz,o={})=>T(s,W/2,y+42,sz*.92,{sh:14,...o});
/* giant number behind the subject */
const big=(s,y,sz,c,k=1,o={})=>k>0&&T(s,W/2+(o.dx||0),y,sz,{c,k,max:1040,sh:26,shy:14,...o});
/* wall calendar: 5 weeks x 7 days. o.on(i) = 0..1 green, o.off(i) = 0..1 red cross */
function cal(x,y,s,o={}){g.save();g.translate(x,y);g.rotate(o.r||0);g.scale(s,s);g.shadowColor='rgba(10,20,28,.42)';g.shadowBlur=40;g.shadowOffsetY=24;g.fillStyle=WH;g.fillRect(-400,-420,800,860);g.shadowColor='transparent';
  g.fillStyle='#E9E1CE';g.fillRect(-400,424,800,16);g.fillStyle=o.top||RED;g.fillRect(-400,-420,800,170);g.font='92px Anton';g.textAlign='center';g.textBaseline='middle';g.fillStyle=WH;g.fillText(o.title||'YOUR YEAR',0,-326);
  for(let i=0;i<13;i++){const X=-348+i*58;g.fillStyle='#2A2F36';g.beginPath();g.arc(X,-398,9,0,7);g.fill();g.strokeStyle='#8E969E';g.lineWidth=8;g.beginPath();g.moveTo(X,-398);g.lineTo(X,-446);g.stroke();g.strokeStyle='#D5DADF';g.lineWidth=3;g.stroke()}
  for(let i=0;i<35;i++){const c=i%7,r=i/7|0,X=-385+c*110+3,Y=-232+r*128,a=o.on?clamp(o.on(i)):0;g.fillStyle='#F3ECDA';g.fillRect(X,Y,104,120);if(a>0){g.save();g.translate(X+52,Y+60);const k=back(a);g.scale(k,k);g.fillStyle=GRN;g.fillRect(-52,-60,104,120);g.strokeStyle=WH;g.lineWidth=12;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(-22,2);g.lineTo(-6,20);g.lineTo(26,-20);g.stroke();g.restore()}
    else{g.fillStyle='#A79F8C';g.font='800 34px Inter';g.textAlign='left';g.fillText(String(i+1),X+12,Y+28);if(o.work!==0){g.fillStyle='#C9C0AB';g.font='800 21px Inter';g.textAlign='center';g.fillText('WORK',X+52,Y+82)}}}
  if(o.in)o.in();g.restore()}
/* flat country, cx/cy centre, h height */
const PC={};function land(k,cx,cy,h,c,o={}){const m=MAPS[k],p=PC[k]||(PC[k]=new Path2D(m.d)),s=h/m.h*(o.k??1);g.save();g.translate(cx,cy);g.scale(s,s);g.translate(-m.w/2,-m.h/2);g.shadowColor='rgba(0,50,25,.45)';g.shadowBlur=36;g.shadowOffsetY=20;g.fillStyle=c;g.fill(p);g.shadowColor='transparent';g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=5/s;g.lineJoin='round';g.stroke(p);g.restore()}
/* the running chart: paid days off by law, to scale */
const ROW=[['USA',0,0],['UK',28,0],['AUSTRALIA',20,0],['MEXICO',12,0]];
function chart(t,n,a){const y0=1330,x0=330,sc=20.5;g.save();g.shadowColor='rgba(10,20,28,.35)';g.shadowBlur=30;g.shadowOffsetY=14;g.fillStyle=WH;g.fillRect(70,y0-92,940,420);g.restore();T('PAID DAYS OFF, BY LAW',106,y0-46,40,{al2:'left'});
  ROW.forEach((r,i)=>{if(i>n||i==n&&t<a-.05)return;const y=y0+30+i*72,p=i<n?1:eo(seg(t,a,a+.55));g.globalAlpha=i<n?1:seg(t,a-.1,a);T(r[0],x0-22,y,40,{al2:'right',c:i?INK:RED,al:g.globalAlpha});g.globalAlpha=1;if(i){g.fillStyle=GRN;g.fillRect(x0,y-25,r[1]*sc*p,50);T(String(r[1]),x0+r[1]*sc*p+16,y,46,{al2:'left',c:GRN})}else{g.fillStyle=RED;g.fillRect(x0,y-25,7,50);T('0',x0+24,y,46,{al2:'left',c:RED})}})}
function strike(x0,y0,x1,y1,p,c=RED,lw=26){line([[x0,y0],[x1,y1]],p,{c,lw})}
function stamp(s,x,y,sz,k,c,r=-.12){if(k<=0)return;g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);g.font=`${sz}px Anton`;const ww=g.measureText(s).width;g.fillStyle='rgba(255,253,246,.94)';g.fillRect(-ww/2-44,-sz*.72,ww+88,sz*1.44);g.strokeStyle=c;g.lineWidth=16;g.strokeRect(-ww/2-44,-sz*.72,ww+88,sz*1.44);g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,sz*.04);g.restore()}
const slam=(t,a,d=.16)=>t<a?0:mix(1.9,1,eo(seg(t,a,a+d)));
const shake=(t,a,m=14)=>{const p=1-seg(t,a,a+.35);if(t>=a&&p>0)g.translate(Math.sin(t*95)*m*p,Math.cos(t*83)*m*p)};
const SH=[
/* 1 */{a:()=>0,f(t,a,b){push(t,a,b,.05);bg('r');big('0',950,900,WH);HD('PAID DAYS OFF',200,150,{c:WH});tag('REQUIRED BY US LAW',W/2,356,{sz:42});im('tired',W/2+10-10*(t-a),2000,1210,{ay:1})}},
/* 2 */{a:()=>w(0,4)-.05,f(t,a,b){push(t,a,b,.06,.4);bg('p');const q=eo(seg(t,a,a+.3));doc(t,a,mix(140,0,q));im('gavel',830,1860,620,{ay:1,r:mix(-.35,0,eo(seg(t,w(0,6)-.05,w(0,6)+.12)))})}},
/* 3 */{a:()=>w(0,14)-.03,f(t,a,b){push(t,a,b,.05);shake(t,a+.03);bg('r');cal(W/2,760,1.13,{r:-.03,title:'YOUR YEAR'});big('0',770,1010,RED,slam(t,a,.14),{st:34,sc:WH});im('hands',W/2+10,1990,930,{ay:1});tag('PAID DAYS OFF BY LAW: ZERO',W/2,190,{sz:42,k:1})}},
/* 4 */{a:()=>w(1,0)-.06,f(t,a,b){push(t,a,b,.04);bg('g');land('United Kingdom',300,700,1000,'#0B7A43');const n=w(1,3);big('28',710,600,WH,pop(t,n-.12),{dx:140});im('bigben',255,mix(1420,1350,eo(seg(t,a,a+.35))),1060,{ay:1});HD('BRITAIN',190,150,{c:WH});tag('can include public holidays',690,1105,{sz:32,k:pop(t,n+.35)});chart(t,1,n-.05)}},
/* 5 */{a:()=>w(1,5)-.06,f(t,a,b){push(t,a,b,.04);bg('g');land('Australia',W/2,690,720,'#0B7A43');const n=w(1,8);big('20',690,540,WH,pop(t,n-.12));im('opera',W/2,mix(1440,1310,eo(seg(t,a,a+.35))),440,{ay:1});HD('AUSTRALIA',190,150,{c:WH});tag('4 weeks',880,370,{sz:36,k:pop(t,n+.25)});chart(t,2,n-.05)}},
/* 6 */{a:()=>w(1,9)-.06,f(t,a,b){push(t,a,b,.04);bg('g');land('Mexico',W/2,740,620,'#0B7A43');const n=w(1,13);big('12',710,560,WH,pop(t,n-.12),{dx:110});im('angel',215,mix(1560,1345,eo(seg(t,a,a+.35))),1070,{ay:1});HD('EVEN MEXICO',190,150,{c:WH});tag('after your first year',700,1090,{sz:34,k:pop(t,n+.25)});chart(t,3,n-.05)}},
/* 7 */{a:()=>w(2,0)-.08,f(t,a,b){push(t,a,b,.05,.5);bg('b');phoneShot(t,a)}},
/* 8 */{a:()=>w(2,10)-.05,f(t,a,b){push(t,a,b,.05);bg('y');const z=w(2,14);big('LAZY',560,560,INK,1);strike(70,640,1010,470,eo(seg(t,z,z+.22)),RED,44);im('mechanic',W/2,2010,1400,{ay:1});if(t>w(2,11)-.05)stamp('NOT',250,300,150,slam(t,w(2,11)-.05),RED,-.1)}},
/* 9 */{a:()=>w(3,0)-.06,f(t,a,b){push(t,a,b,.05);bg('p');const k=w(3,7);shake(t,k,10);cal(W/2,800,1.12,{r:.025,title:'YOUR REST',work:0});im('boss',W/2,2300,1700,{ay:1});if(t>w(3,7)-.04)HD('NOT YOUR DECISION',190,130,{c:RED,k:slam(t,w(3,7)-.04)})}},
/* 10 */{a:()=>w(4,0)-.06,f(t,a,b){push(t,a,b,.04);bg('y');const m=w(4,1);big('8 IN 10',470,470,INK);const ks=['p2','p4','p5','p1','p2','p5','p1','p4','p2','p5'],hh={p1:330,p2:430,p4:320,p5:420};for(let i=0;i<10;i++){const r=i/5|0,c=i%5,x=140+c*200+(r?0:0),y=r?1690:1220,on=i<8,p=1;const q=on?seg(t,m+.05*i,m+.05*i+.12):0;g.fillStyle=q>0?GRN:'#D9CFB8';g.beginPath();g.arc(x,y-210,96*p,0,7);g.fill();im(ks[i],x,y,hh[ks[i]]*p,{ay:1,fl:on?null:'grayscale(1) opacity(.62)'})}tag('private-sector workers with paid vacation',W/2,790,{sz:32,k:pop(t,m+.3)})}},
/* 11 */{a:()=>w(4,6)-.05,f(t,a,b){push(t,a,b,.05);bg('r');states(t);im('viewer',W/2+200,2010,1010,{ay:1})}},
/* 12 */{a:()=>w(4,12)-.05,f(t,a,b){push(t,a,b,.04);const k=w(4,14)-.04,r=w(4,18);shake(t,k,10);shake(t,r+.05,10);bg('p');cal(W/2,720,1.12,{r:-.03,title:'DAYS OFF',on:i=>i<10?1:0});if(t>=k&&t<w(4,15)-.03)stamp('PERK',400,690,250,slam(t,k),'#C97A00');if(t>=w(4,15)-.03){stamp('RIGHT',400,690,250,1,GRN);strike(90,800,720,570,eo(seg(t,r,r+.2)),RED,40)}const d=t<k?eo(seg(t,a,k)):1-eo(seg(t,k+.1,k+.4));im('stamp',mix(760,430,d),mix(1880,800,d),1000,{ay:1,r:mix(.12,-.12,d)})}},
/* 13 */{a:()=>w(5,0)-.06,f(t,a,b){push(t,a,b,.04);bg('g');const l=w(5,5),n=w(5,9);HD('SAME JOB. LONDON.',190,140,{c:WH});if(t>l-.3)im('bus',mix(1700,790,eo(seg(t,l-.3,l+.25))),1960,880,{ay:1});cal(W/2,765,1.0,{title:'BY LAW',top:'#0B7A43',work:0,on:i=>i%7>4?0:seg(t,n-.3+(i/7|0)*.17,n-.12+(i/7|0)*.17)});im('server',290,2020,1120,{ay:1,fx:1});tag('5.6 weeks',800,1235,{sz:46,k:pop(t,w(5,8)),bg:INK})}},
/* 14 */{a:()=>w(6,0)-.06,f(t,a,b){push(t,a,b,.05);bg('y');big('FEEL BAD?',430,330,INK,1);im('deck',W/2-20,1720,1090,{ay:1,r:.02*Math.sin(t*2)});}},
/* 15 */{a:()=>w(6,9)-.05,f(t,a,b){push(t,a,b,.05);bg('r');big('?',950,900,WH);HD('PAID DAYS OFF',200,150,{c:WH});tag('REQUIRED BY YOUR LAW',W/2,356,{sz:42});im('tired',W/2+10,2000,1210,{ay:1})}}];
/* the US Department of Labor sentence, set in type, with the marker on the spoken words */
function doc(t,a,dy){g.save();g.translate(W/2,860+dy);g.rotate(-.02);g.shadowColor='rgba(8,18,26,.42)';g.shadowBlur=44;g.shadowOffsetY=26;g.fillStyle=WH;g.fillRect(-455,-560,910,1120);g.shadowColor='transparent';g.fillStyle='#1B365D';g.fillRect(-455,-560,910,150);
  T('U.S. DEPARTMENT OF LABOR',0,-484,62,{c:WH});T('Vacation Leave',-395,-320,82,{f:'ISerif',al2:'left'});const L=['The Fair Labor Standards','Act (FLSA) does not','require payment for time','not worked, such as','vacations, sick leave or','federal or other holidays.'];
  const p1=w(0,5),p2=w(0,9);g.font='76px ISerif';const mw=s=>g.measureText(s).width,y=i=>-190+i*104;
  const m=(i,pre,s,p)=>p>0&&hl(-395+mw(pre)-4,y(i)-42,mw(s)+8,86,p,'rgba(255,198,41,.95)');g.textAlign='left';
  m(1,'Act (FLSA) ','does not',seg(t,p1,p1+.18));m(2,'','require payment',seg(t,p1+.18,p1+.42));m(4,'','vacations,',seg(t,p2,p2+.25));
  L.forEach((s,i)=>T(s,-395,y(i),76,{f:'ISerif',al2:'left',max:900}));T('dol.gov',395,500,40,{f:'Inter',w:800,al2:'right',c:'#5C6670'});g.restore();HD('THE LAW:',180,130,{})}
/* a real hand and phone; the message is drawn on its screen (corners measured in the photo) */
function phoneShot(t,a){const i=I.hand,z=1.95,cx=900.5,cy=428,sw=303,sh=561;g.save();g.translate(585,1070);g.rotate(-.17);g.scale(z,z);g.drawImage(i,-cx,-cy);g.rotate(.281);g.beginPath();g.roundRect(-sw/2-2,-sh/2-2,sw+4,sh+4,4);g.fillStyle='#F4F6F8';g.fill();g.clip();
  T('My boss',0,-sh/2+30,24,{f:'Inter',w:800});g.fillStyle='#D8DDE2';g.fillRect(-sw/2,-sh/2+56,sw,2);
  const M=['Sorry to ask...','is it okay if I','take one week off?','Sorry again!'],s=typed(M.join('\n'),t,a-.05,M.join('').length/Math.max(.8,w(2,9)-a)).split('\n');g.fillStyle=BLU;g.beginPath();g.roundRect(-sw/2+14,-sh/2+76,sw-28,28+s.length*37,20);g.fill();
  s.forEach((q,j)=>T(q,-sw/2+30,-sh/2+110+j*37,25,{f:'Inter',w:600,al2:'left',c:WH,max:sw-56}));const p=pop(t,w(2,9)-.1);if(p>0){g.save();g.translate(0,sh/2-70);g.scale(p,p);g.fillStyle=GRN;g.beginPath();g.roundRect(-85,-30,170,60,30);g.fill();T('Send?',0,2,28,{f:'Inter',w:800,c:WH});g.restore()}g.restore();
  if(t>w(2,3)-.05)HD('GUILTY?',215,170,{c:WH,k:pop(t,w(2,3)-.05)})}
const GL=['Illinois','Maine','Nevada'];const SP={};
function states(t){const m=MAPS.US,s=1.09,k0=w(4,8);HD('A FEW STATES',200,150,{c:WH});g.save();g.translate(W/2-m.w*s/2,400);g.scale(s,s);g.shadowColor='rgba(80,0,8,.5)';g.shadowBlur=30;g.shadowOffsetY=16;m.states.forEach(([n,d])=>{SP[n]=SP[n]||new Path2D(d)});const all=SP._||(SP._=(()=>{const p=new Path2D();m.states.forEach(([n])=>p.addPath(SP[n]));return p})());g.fillStyle=WH;g.fill(all);g.shadowColor='transparent';g.strokeStyle='#D8A9A4';g.lineWidth=1.6;g.stroke(all);
  GL.forEach((n,i)=>{const p=seg(t,k0+i*.14,k0+i*.14+.12);if(p>0){g.globalAlpha=p;g.fillStyle=GRN;g.fill(SP[n]);g.strokeStyle=INK;g.lineWidth=3;g.stroke(SP[n]);g.globalAlpha=1}});g.restore();
  [['NEVADA',215,790],['ILLINOIS',660,590],['MAINE',880,385]].forEach(([n,x,y],i)=>{const k=pop(t,k0+i*.14+.05);tag(n,x,y,{sz:32,k,bg:GRN})});tag('have general paid-leave laws',330,1190,{sz:32,k:pop(t,k0+.45)})}
window.shotTimes=()=>SH.map(s=>s.a());
window.renderFrame=t=>{const A=SH.map(s=>s.a());let i=0;while(i<SH.length-1&&t>=A[i+1])i++;g.setTransform(1,0,0,1,0,0);g.save();SH[i].f(t,A[i],i<SH.length-1?A[i+1]:TL.T);g.restore();finish();
  g.setTransform(1,0,0,1,0,0);tag('NOT YOUR FAULT  #1',W/2,74,{sz:28,bg:'rgba(20,32,43,.92)'})};
