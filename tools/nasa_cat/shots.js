/* The edit. TL.L = start of each spoken line. Times of single words were read from the finished voice. */
const SHOTS=[];const S=(t0,f)=>SHOTS.push([t0,f]);
const flat=()=>g.setTransform(1,0,0,1,0,0),LAS='#FF1F3D',OR='#F07A13',NAVY='#14213D',NASA='Video: NASA/JPL-Caltech';
/* bright paper with a soft glow and print dots, drawn once per colour pair */
const PC={};function paper(a,b){const k=a+b;if(!PC[k]){const c=new OffscreenCanvas(W,H),x=c.getContext('2d'),r=x.createRadialGradient(540,760,80,540,900,1250);r.addColorStop(0,a);r.addColorStop(1,b);x.fillStyle=r;x.fillRect(0,0,W,H);x.fillStyle='rgba(20,33,61,.10)';for(let j=0;j<H/26;j++)for(let i=0;i<=W/26;i++){const u=i*26+(j%2)*13,v=j*26,d=Math.hypot(u-540,v-850)/1150,s=clamp(d*1.25-.35)*8;if(s>.6){x.beginPath();x.arc(u,v,s,0,7);x.fill()}}PC[k]=c}g.drawImage(PC[k],0,0)}
const SKY=()=>paper('#FFF6DC','#8CCBF7'),SUN=()=>paper('#FFF3C4','#FFB24D'),MINT=()=>paper('#F4FFF1','#7FD6BE'),ROSE=()=>paper('#FFF1EA','#FF9F8F'),LILA=()=>paper('#FBF3FF','#A99CF2');
function big(s,y,sz,o={}){g.save();g.font=`900 ${sz}px Inter`;g.letterSpacing=-sz*.045+'px';const w=g.measureText(s).width,m=o.max||930;if(w>m){sz*=m/w;g.font=`900 ${sz}px Inter`;g.letterSpacing=-sz*.045+'px'}g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=o.c||NAVY;g.globalAlpha=o.a??1;g.fillText(s,W/2+(o.dx||0)-sz*.02,y);g.restore()}
/* cut-out: x = centre, y = bottom, wd = width; pops in when t0 is given */
function cut(k,x,y,wd,t,o={}){const i=I[k]||(GEAR[k]&&(I[k]=GEAR[k]()));if(!i)return T('MISSING '+k,80,y-60,50,{c:RED});let p=1;if(o.t0!=null){const q=seg(t,o.t0,o.t0+.3);if(q<=0)return;p=1+.14*Math.sin(q*Math.PI)*(1-q)*2-(1-eo(q))*.3}const h=i.height*wd/i.width;g.save();g.translate(x,y+(o.bob?Math.sin(t*2.1+x)*o.bob:0));g.rotate((o.r||0)+(o.wob?Math.sin(t*1.7)*o.wob:0));g.scale(p*(o.flip?-1:1),p);g.shadowColor='rgba(10,18,40,.36)';g.shadowBlur=34;g.shadowOffsetY=16;g.imageSmoothingQuality='high';g.drawImage(i,-wd/2,-h,wd,h);g.restore();return h}
/* the laser dot, the object that runs through the whole video */
function ldot(x,y,r=17){g.save();const q=g.createRadialGradient(x,y,2,x,y,r*3.2);q.addColorStop(0,'rgba(255,31,61,.85)');q.addColorStop(.35,'rgba(255,31,61,.35)');q.addColorStop(1,'rgba(255,31,61,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r*3.2,0,7);g.fill();g.fillStyle=LAS;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y,r*.45,0,7);g.fill();g.restore()}
function beam(A,B,p,t){if(p<=0)return;const x=mix(A[0],B[0],p),y=mix(A[1],B[1],p);g.save();g.lineCap='round';for(const [w,c] of [[34,'rgba(255,31,61,.20)'],[17,'rgba(255,31,61,.45)'],[8,LAS],[3,'#FFE9EC']]){g.lineWidth=w*(1+.10*Math.sin(t*31));g.strokeStyle=c;g.beginPath();g.moveTo(...A);g.lineTo(x,y);g.stroke()}g.restore();ldot(x,y,19)}
/* a frame of NASA's clip (already cropped so the insignia is out). fx,fy = the point kept in the middle, z = zoom over "cover" */
const CL={},REQ=new Set();
function clip(tc,x,y,w,h,o={}){const n='c_'+String(clamp(Math.floor(tc*30)+1,1,449)).padStart(4,'0'),i=CL[n];if(!i){REQ.add(n);g.fillStyle="#345";g.fillRect(x-w/2,y-h/2,w,h);return}const s=Math.max(w/i.width,h/i.height)*(o.z||1),sw=w/s,sh=h/s,sx=clamp((o.fx??.5)*i.width-sw/2,0,i.width-sw),sy=clamp((o.fy??.5)*i.height-sh/2,0,i.height-sh);g.save();g.translate(x,y);g.rotate(o.r||0);g.shadowColor='rgba(10,18,40,.42)';g.shadowBlur=46;g.shadowOffsetY=20;const b=o.b??14;if(b){g.fillStyle=WH;g.beginPath();g.roundRect(-w/2-b,-h/2-b,w+2*b,h+2*b,o.rad??16);g.fill()}g.shadowColor='transparent';g.beginPath();g.roundRect(-w/2,-h/2,w,h,Math.max(0,(o.rad??16)-6));g.clip();g.imageSmoothingQuality='high';g.filter=o.f||'brightness(1.22) contrast(1.04)';g.drawImage(i,sx,sy,sw,sh,-w/2,-h/2,w,h);g.restore()}
window.prepFrame=async t=>{REQ.clear();renderFrame(t);if(!REQ.size)return;for(const k of Object.keys(CL))if(Object.keys(CL).length>40)delete CL[k];await Promise.all([...REQ].map(n=>new Promise(r=>{const i=new Image();i.onload=()=>{CL[n]=i;r()};i.onerror=()=>{console.log('no',n);r()};i.src='build/clip/'+n+'.jpg'})));REQ.clear();renderFrame(t)};
const tag=(s,y=1640)=>src(s,y);
/* label that snaps in */
function pop(s,y,t,t0,o={}){const q=seg(t,t0,t0+.22);if(q<=0)return;const p=eo(q);g.save();g.translate(W/2,y);g.scale(mix(.82,1,p),mix(.82,1,p));g.translate(-W/2,-y);key(s,y,o);g.restore()}
function earth(y,r,t){const i=I.co_earth;if(!i)return T('MISSING earth',80,y,50);g.save();g.translate(W/2,y);g.rotate(t*.012);g.shadowColor='rgba(10,18,40,.35)';g.shadowBlur=60;g.imageSmoothingQuality='high';g.drawImage(i,-r,-r,2*r,2*r);g.restore()}
const pushIn=(t,a,b,z=1.04)=>cam(t,a,b,1,z,W/2,900);
/* 1: hook */
function hook(t,a,b,o={}){SKY();pushIn(t,a,b,1.035);big('19',610,560,{c:OR});big('MILLION MILES',800,170);earth(2010,840,t);cut('co_psyche',800,430,470,t,{bob:7,r:-.05});
 cut('co_taters',W/2+10,1258,1010,t);beam([735,330],[mix(120,235,ios(seg(t,a,b))),1236],1,t);flat();pop('FROM DEEP SPACE',1440,t,a+.02,{sz:98,bg:LAS});tag('Images: NASA, JPL-Caltech/ASU. Not to scale')}
S(0,(t,a,b)=>{SKY();pushIn(t,a,b,1.05);big('LASER',620,360,{c:LAS});cut('co_psyche',800,400,440,t,{bob:7,r:-.05});earth(2130,960,t);cut('co_taters',760,1330,1500,t);beam([735,300],[mix(150,330,ios(seg(t,a,b))),1318],1,t);flat();key('NASA FIRED A LASER',1470,{sz:88,bg:NAVY});tag('Images: NASA, JPL-Caltech/ASU. Not to scale')});
S(2.13,(t,a,b)=>hook(t,a,b));
S(4.28,(t,a,b)=>{SUN();pushIn(t,a,b);clip(1.0+(t-a)*1.0,W/2,930,1010,850,{fx:.45,fy:.36,z:1.12,r:-.012});
 g.save();g.translate(W/2,330);g.rotate(.012);g.shadowColor='rgba(10,18,40,.35)';g.shadowBlur=36;g.shadowOffsetY=14;rr(-480,-165,960,330,10,WH);g.shadowColor='transparent';T('NASA JET PROPULSION LABORATORY',-440,-112,31,{w:700,ls:1,c:'#5b6475'});T('DEC. 18, 2023',440,-112,31,{w:700,al:'right',ls:0,c:'#5b6475'});
 const e=eo(seg(t,a+.12,a+.6)),e2=eo(seg(t,a+.45,a+1));g.save();g.globalCompositeOperation='multiply';g.fillStyle='#FFD43B';g.fillRect(-446,8,892*e,60);g.fillRect(-446,78,560*e2,60);g.restore();T("NASA's Tech Demo Streams",-440,-32,58,{w:800,max:880});T('First Video From Deep Space',-440,38,58,{w:800,max:880});T('via Laser',-440,108,58,{w:800,max:880});g.restore();flat();pop('A CAT VIDEO',1500,t,a+.02,{sz:120,bg:NAVY});tag('Video and headline: NASA/JPL-Caltech')});
/* 2: Taters */
S(5.92,(t,a,b)=>{SUN();pushIn(t,a,b,1.03);big('TATERS',560,330,{c:WH});g.save();g.beginPath();g.rect(-60,0,W+120,1420);g.clip();cut('co_taters',980,1130,1980,t);g.restore();flat();
 rr(60,1165,960,300,16,NAVY);rr(60,1165,960,12,0,OR);const R=[['NAME','TATERS THE CAT',a],['LIFE','5 OF 9',a+.42],['OWNER','WORKS AT A NASA LAB',6.86]];R.forEach(([k,v,t0],i)=>{const p=eo(seg(t,t0,t0+.2));if(t0>a&&p<=0)return;const y=1235+i*82;g.globalAlpha=t0>a?p:1;T(k,100,y,38,{c:'#FFB86B',w:700,ls:1});T(v,300,y,58,{c:WH,w:900,max:690});g.globalAlpha=1});tag('Name and "5/9": NASA\'s own video',1540)});
S(8.32,(t,a,b)=>{ROSE();pushIn(t,a,b,1.03);big('ONE JOB',640,330);const c=9.6;cut('co_taters',760,1190,1480,t);
 const q=t<c?.5+.5*Math.sin((t-a)*5):.5+.5*Math.sin((c-a)*5+(t-c)*9);ldot(mix(120,960,q),1275-Math.abs(Math.sin(t*6))*26,24);flat();t<c?key('TATERS HAD ONE JOB',1440,{sz:82}):pop('CHASE THE LASER',1440,t,c,{sz:104,bg:LAS});tag('Photo: NASA/JPL-Caltech')});
/* 3: the studio */
const CAT=t=>{cut('co_cat',520,1440,1250,t);rr(-60,1425,W+120,700,0,OR);rr(-60,1425,W+120,16,0,'#FFB86B')};
const ILL='Illustration: another cat, not Taters';
function studio(t,a,b,o={}){MINT();pushIn(t,a,b,1.03);g.save();g.shadowColor='rgba(10,18,40,.25)';g.shadowBlur=40;g.shadowOffsetY=14;rr(200,330,680,800,18,'#FFFDF7');g.restore();rr(-40,1110,W+80,900,0,'#F3E3C6');cut('co_cat',425,1262,870,t);rr(-40,1250,W+80,760,0,OR);rr(-40,1250,W+80,16,0,'#FFB86B');cut('co_light',190,1330,330,t,{t0:o.l});cut('co_light',890,1330,330,t,{t0:o.l==null?null:o.l+.14,flip:1});cut('co_camera',W/2+10,1530,330,t,{t0:o.c})}
S(10.58,(t,a,b)=>{studio(t,a,b,{l:11.3,c:11.98});flat();key('THE PERFECT SETUP',1590,{sz:86});tag(ILL,1700)});
S(12.66,(t,a,b)=>{MINT();pushIn(t,a,b,1.08);big('NOPE',560,430,{c:WH,max:880});CAT(t);const u=seg(t,a,b);ldot(mix(150,930,u),1385,24);flat();key('HE JUST STARED',1530,{sz:104});tag(ILL,1655)});
S(14.0,(t,a,b)=>{MINT();pushIn(t,a,b,1.03);const m=45*ios(seg(t,a+.05,14.95)),mm=String(Math.floor(m)).padStart(2,'0'),ss=m>=45?'00':String(Math.floor(m*60*7)%60).padStart(2,'0');big(mm+':'+ss,540,400,{c:m>=45?LAS:NAVY});CAT(t);flat();pop('45 MINUTES',1530,t,a+.02,{sz:120,bg:LAS});tag(ILL,1655)});
/* 4: gives up, then the couch */
S(15.65,(t,a,b)=>{studio(t,a,b,{});flat();const k=t<15.98?0:.5;if(k){g.fillStyle=`rgba(14,20,48,${k})`;g.fillRect(0,0,W,H)}key('HE GAVE UP',1590,{sz:112,bg:k?LAS:NAVY});tag(ILL,1700)});
S(16.82,(t,a,b)=>{SKY();big('BUT THEN',400,230,{c:OR});pushIn(t,a,b,1.05);clip(.05+(t-a)*.7,W/2,960,1010,980,{fx:.3,fy:.36,z:1.05,r:.01});flat();key('ON THE COUCH',1560,{sz:104});tag(NASA,1670)});
function phone(tc,x,y,w,r,o={}){const h=w*.5;g.save();g.translate(x,y);g.rotate(r);g.shadowColor='rgba(10,18,40,.45)';g.shadowBlur=50;g.shadowOffsetY=24;rr(-w/2-10,-h/2-10,w+20,h+20,w*.085,WH);g.shadowColor='transparent';rr(-w/2,-h/2,w,h,w*.08,'#0d1120');g.restore();clip(tc,x,y,w*.9,h*.88,{b:0,rad:w*.055,r,fx:.45,fy:.4,...o})}
S(18.02,(t,a,b)=>{SKY();big('ONE MORE',430,240);big('TRY',650,270,{c:OR});pushIn(t,a,b,1.05);phone(.9+(t-a)*.6,W/2,1000,1000,-.05);flat();pop('WITH HIS PHONE',1470,t,18.98,{sz:104,bg:NAVY});tag(NASA)});
[[19.66,2.12,.62,.38],[20.14,4.2,.52,.32],[20.62,11.2,.5,.62]].forEach(([t0,c,fx,fy],n)=>S(t0,(t,a,b)=>{[SUN,ROSE,SUN][n]();big('CRAZY',415,340,{c:[LAS,WH,LAS][n],dx:Math.sin(t*47)*5});cam(t,a,b,1.02,1.09,W/2,960);clip(c+(t-a)*1.0,W/2,960,1030,1000,{fx,fy,z:1.0,r:[-.02,.02,-.012][n]});flat();key('TATERS WENT CRAZY',1550,{sz:92,bg:NAVY});tag(NASA,1660)}));
/* 5: one steady scene that gains parts */
S(21.13,(t,a,b)=>{LILA();pushIn(t,a,b,1.025);const m=24.05,s=22.0;big(t<m?'SPACE':'MARS',560,t<m?330:400,{c:t<m?WH:'#D5532B'});
 if(t>m-.02)cut('co_mars',250,1010,430,t,{t0:m});cut('co_psyche',W/2+40,850,720,t,{bob:8});
 const p=ios(seg(t,s,s+.6));if(p<1)phone(2.1+(t-a)*.8,mix(W/2,W/2+40,p),mix(1200,690,p),mix(820,90,p),mix(-.04,.5,p));
 if(t>s+.6&&t<m){const e=((t-s-.6)*.9)%1;beam([W/2+40,820],[W/2-60,1270],1,t)}flat();
 t<s+.55?key('THAT PHONE VIDEO',1480,{sz:90}):t<m?pop('TEST: FASTER INTERNET',1480,t,s+.55,{sz:78,bg:LAS}):pop('FOR FUTURE MARS TRIPS',1480,t,m,{sz:78,bg:LAS});tag('Images: NASA/JPL-Caltech/ASU. Not to scale')});
/* 6: 101 seconds */
S(25.04,(t,a,b)=>{SKY();pushIn(t,a,b,1.03);const e=27.4,n=Math.floor(101*seg(t,a+.1,e)),d=n>=101,X=590,Y=1235;caMap(X,Y,5.2,t);big(String(n),640,520,{c:d?LAS:NAVY});
 T('CALIFORNIA',215,905,50,{w:900,c:NAVY,ls:1});cut('co_psyche',860,330,300,t,{bob:5});cut('co_dome',330,1385,500,t);const q=1+.35*(.5+.5*Math.sin(t*7));g.save();g.lineWidth=6;g.strokeStyle=LAS;g.globalAlpha=.75;g.beginPath();g.arc(X,Y,34*q,0,7);g.stroke();g.restore();beam([815,265],[X,Y],seg(t,a+.1,e),t);ldot(X,Y,14);
 flat();d?pop('SECONDS TO EARTH',1510,t,e,{sz:92,bg:LAS}):key('PALOMAR, CALIFORNIA',1510,{sz:78});tag('Light from 19 million miles away. Map: us-atlas')});
/* 7: the race */
function card(x,y,w,t){clip(1.2+(t%1.4),x,y,w,w*.62,{fx:.36,fy:.34,z:1.25,b:9,rad:12})}
S(28.47,(t,a,b)=>{ROSE();pushIn(t,a,b,1.02);const r=30.92,p1=t<r?0:eo(seg(t,r,r+.75)),p2=clamp((t-29.3)*.055+.06+(t>r?(t-r)*.05:0),.06,.46);
 big(t<31.42?'NEXT: THE LAB':'SLOWER',400,t<31.42?150:260,{c:t<31.42?NAVY:LAS});
 const lane=(y,n,p,c,on)=>{if(!on)return;g.save();g.shadowColor='rgba(10,18,40,.25)';g.shadowBlur=30;g.shadowOffsetY=12;rr(50,y-190,980,380,26,WH);g.restore();T(n,90,y-135,54,{w:900,c});rr(90,y+112,900,30,15,'#E3E6EC');rr(90,y+112,Math.max(30,900*p),30,15,c)};
 lane(700,'SPACE LASER',p1,LAS,t>=r);if(t<r){cut('co_dome',W/2,870,560,t);g.save();g.setLineDash([16,14]);g.lineWidth=8;g.strokeStyle=NAVY;g.lineDashOffset=-t*60;g.beginPath();g.moveTo(W/2,880);g.lineTo(W/2,930);g.stroke();g.restore()}if(t>=r){beam([110,712],[mix(200,870,p1),712],1,t);card(mix(200,860,p1),700,220,t)}
 lane(1120,'NORMAL INTERNET',p2,NAVY,1);card(mix(200,690,p2),1120,220,t);for(let k=0;k<8;k++){const u=(k+Math.floor(t*10))%8;g.fillStyle=`rgba(20,33,61,${.15+.1*u})`;g.beginPath();g.arc(mix(200,690,p2)+185+Math.cos(k*.785)*30,1120+Math.sin(k*.785)*30,7,0,7);g.fill()}flat();
 t<31.42?key('OVER NORMAL INTERNET',1450,{sz:80}):pop('THAN THE LINK FROM SPACE',1450,t,31.42,{sz:72,bg:LAS});tag('Illustration. Fact: NASA/JPL')});
/* 8: back to the start */
S(33.57,(t,a,b)=>{MINT();pushIn(t,a,b,1.05);big('IGNORED?',500,240,{c:WH});CAT(t);ldot(mix(940,140,ios(seg(t,a,b))),1370-Math.abs(Math.sin(t*6))*24,24);flat();t<34.98?key('YOUR CAT RIGHT NOW',1530,{sz:84}):pop("DON'T GIVE UP",1530,t,34.98,{sz:112,bg:LAS});tag('Illustration: another cat, not Taters',1655)});
S(35.6,(t,a,b)=>{SKY();pushIn(t,a,b,1.035);big('WAITING',590,260,{c:OR});big('FOR NASA',800,215);earth(2010,840,t);cut('co_psyche',800,430,470,t,{bob:7,r:-.05});cut('co_back',W/2-120,1410,480,t);beam([735,330],[720,1180],eo(seg(t,a+.2,a+.75)),t);flat();key('JUST WAITING FOR NASA',1440,{sz:80,bg:LAS});tag('Images: NASA, JPL-Caltech/ASU. Not to scale')});
window.CUTS=SHOTS.map(s=>s[0]);window.CUES={zap:.82,off:15.98,bell:27.4};
window.renderFrame=t=>{flat();g.globalAlpha=1;g.fillStyle='#E9E9E7';g.fillRect(0,0,W,H);let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0]-1e-4)i++;g.save();SHOTS[i][1](t,SHOTS[i][0],SHOTS[i+1]?SHOTS[i+1][0]:TL.T);g.restore();finish(t)};
