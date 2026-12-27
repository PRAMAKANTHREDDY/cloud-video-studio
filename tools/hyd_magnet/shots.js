/* The edit. TL.L = start of each spoken line, TL.W[l][n] = start of word n in line l. CL = real clips as frames.
   Look: real pictures first, ink + white + one amber, one caption place, small channel name. Object: the small magnet. */
const w=(l,n)=>TL.W[l][n]-.04,at=(l,s=0)=>TL.L[l]+s-.04;
const SHOTS=[];const S=(t0,f)=>SHOTS.push([t0,f]);
const flat=()=>g.setTransform(1,0,0,1,0,0),pw=(p,n)=>Math.pow(p,n),back=p=>1+2.2*pw(p-1,3)+1.2*pw(p-1,2);
const CAPY=1372,LABY=1470;
/* ---- small furniture ---- */
function label(s,y=LABY){g.save();g.font='600 30px Inter';const m=g.measureText(s).width;rr(W/2-m/2-20,y-27,m+40,54,10,'rgba(255,255,255,.88)');T(s,W/2,y+1,30,{w:600,ls:0,al:'center',max:940});g.restore()}
function tagBox(s,x,y,sz,o={}){g.save();g.font=`800 ${sz}px Inter`;g.letterSpacing=-sz*.02+'px';const m=g.measureText(s).width,p=o.p??1;if(p<=0){g.restore();return}g.translate(x,y);g.scale(p,p);g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=18;g.shadowOffsetY=8;rr(-m/2-sz*.5,-sz*.78,m+sz,sz*1.56,sz*.34,o.bg||WH);g.shadowColor='transparent';T(s,0,sz*.03,sz,{al:'center',c:o.c||INK});g.restore()}
const pop=(t,a,d=.26)=>{const p=seg(t,a,a+d);return p<=0?0:back(p)};
function brand(){g.save();g.font='800 27px Inter';g.letterSpacing='2.2px';const s='UNCOVERED TELUGU',m=g.measureText(s).width;rr(56,150,m+40,52,26,'rgba(18,20,23,.82)');T(s,76,177,27,{c:WH,ls:2.2});g.restore()}
/* running captions: [line, first word, text, key word]. One place, one size */
const CAPS=[[0,0,'Mee phone lo unde','phone'],[0,3,'ilanti chinna magnet','magnet'],[0,6,'dorakka,','dorakka,'],[0,7,'mana desham lo oka','desham'],[0,10,'electric scooter production','scooter'],[0,13,'daadaapu sagaaniki padipoyindi','sagaaniki'],
[1,0,'Deenni rare earth magnet antaru','rare earth'],[1,5,'mee phone speaker lo','speaker'],[1,8,'vibrate ayye motor lo kooda','motor'],[1,12,'ilantide untundi','ilantide'],
[2,0,'Innaallu vandalo daadaapu 90','90'],[2,4,'magnets manam China nunche konnam','China'],[2,9,'anduke poyina edaadi','poyina edaadi'],[2,11,'China rules kathinam cheyagaane','rules'],[2,15,'mana factories ki debba tagilindi','debba'],
[3,0,'Ippudu vaatini mana daggare','mana daggare'],[3,4,'tayaaru cheyadaniki','tayaaru'],[3,6,'December 14 na','December 14'],[3,8,'Hyderabad loni Bollaram lo','Bollaram'],[3,10,'oka plant open chesaru','plant'],
[4,0,'Kaani asalu chikku','chikku'],[4,3,'ikkade undi','ikkade'],[4,5,'manaki edaadiki daadaapu','edaadiki'],[4,8,'4,000 tonnes kaavaali','4,000 tonnes'],[4,12,'ee plant maatram','plant'],[4,15,'500 tonnes e cheyagaladu','500 tonnes'],
[5,0,'Paiga veeti dhara','dhara'],[5,3,'China vaatikante','China'],[5,5,'25 nunchi 30% ekkuva ani','25 nunchi 30%'],[5,11,'company ne cheptondi','company'],
[6,0,'Ante China meeda aadhaarapadatam','China'],[6,4,'ippude aagipodu','aagipodu'],[6,6,'kaani repu China aapeste','aapeste'],[6,10,'mana daggara kooda','mana daggara'],[6,13,'tayaarayye chotu okati untundi','chotu'],
[7,0,'Mana daggara inka','Mana daggara'],[7,3,'em kadutunnaro','kadutunnaro'],[7,5,'Uncovered Telugu lo chooddam','Uncovered Telugu']];
const CT=CAPS.map(c=>w(c[0],c[1]));CT[0]=0;
function caps(t){let i=0;while(i+1<CAPS.length&&t>=CT[i+1]-1e-4)i++;const [,,s,k]=CAPS[i];let z=58;g.save();const f=()=>{g.font=`800 ${z}px Inter`;g.letterSpacing=-z*.02+'px'};f();let m=g.measureText(s).width;if(m>880){z*=880/m;f();m=g.measureText(s).width}const p=mix(.94,1,eo(seg(t,CT[i],CT[i]+.12)));g.translate(W/2,CAPY);g.scale(i?p:1,i?p:1);rr(-m/2-32,-50,m+64,100,20,'rgba(18,20,23,.9)');g.textBaseline='middle';let x=-m/2;const j=s.indexOf(k);for(const [q,c] of [[s.slice(0,j),WH],[k,AM],[s.slice(j+k.length),WH]]){if(!q)continue;g.fillStyle=c;g.fillText(q,x,3);x+=g.measureText(q).width}g.restore()}
/* ---- pictures ---- */
/* photo full screen: centre u,v (0..1) and zoom move from a to b. returns picture point -> screen point */
function full(im,t,a,b,A,B,e=ios){const p=e(seg(t,a,b)),[u,v,z]=A.map((x,i)=>mix(x,B[i],p)),s=Math.max(W/im.width,H/im.height)*z,X=clamp(W/2-u*im.width*s,W-im.width*s,0),Y=clamp(H/2-v*im.height*s,H-im.height*s,0);g.imageSmoothingQuality='high';g.drawImage(im,X,Y,im.width*s,im.height*s);return (x,y)=>[X+x*im.width*s,Y+y*im.height*s,im.width*s]}
const fr=(k,f)=>I[`${k}_${clamp(Math.round(f),1,CL[k][0])}`];
/* official photo as a big print, whole, over a soft copy of itself */
function print(k,t,a,b,y,o={}){const im=I[k];g.save();g.filter='blur(46px) brightness(1.12)';g.drawImage(im,(W-H*1.5*1.15)/2,-H*.07,H*1.5*1.15,H*1.15);g.restore();const z=mix(1,1.05,seg(t,a,b))*(o.in?mix(.9,1,eo(seg(t,a,a+.3))):1),wd=944*z,c=o.c||[0,0,1,1],sw=c[2]*im.width,sh=c[3]*im.height,h=wd*sh/sw;g.save();g.translate(W/2,y);g.rotate(o.r||0);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=50;g.shadowOffsetY=22;g.fillStyle=WH;g.fillRect(-wd/2-12,-h/2-12,wd+24,h+24);g.shadowColor='transparent';g.imageSmoothingQuality='high';g.drawImage(im,c[0]*im.width,c[1]*im.height,sw,sh,-wd/2,-h/2,wd,h);g.restore();return h}
/* the magnet itself, a cut-out of a real neodymium magnet. x,y = centre. lit = amber glow 0..1 */
let gold;function mag(x,y,h,o={}){const i=I.co_mag,wd=h*i.width/i.height;g.save();g.translate(x,y);g.rotate(o.r||0);g.globalAlpha=o.a??1;if(o.lit){g.shadowColor=`rgba(255,176,0,${.95*o.lit})`;g.shadowBlur=70}else{g.shadowColor='rgba(40,30,20,.45)';g.shadowBlur=h*.09;g.shadowOffsetY=h*.05}g.imageSmoothingQuality='high';g.drawImage(i,-wd/2,-h/2,wd,h);
 if(o.lit){if(!gold){gold=document.createElement('canvas');gold.width=i.width;gold.height=i.height;const q=gold.getContext('2d');q.drawImage(i,0,0);q.globalCompositeOperation='source-atop';q.fillStyle=AM;q.fillRect(0,0,i.width,i.height);q.globalCompositeOperation='source-over'}g.shadowColor='transparent';g.globalCompositeOperation='soft-light';g.globalAlpha=o.lit;g.drawImage(gold,-wd/2,-h/2,wd,h);g.globalCompositeOperation='source-over';g.globalAlpha=.38*o.lit;g.drawImage(gold,-wd/2,-h/2,wd,h)}g.restore()}
let tab;function table(){if(!tab){tab=document.createElement('canvas');tab.width=W;tab.height=H;const q=tab.getContext('2d'),i=fr('bolts',1);q.filter='blur(16px)';q.drawImage(i,-120,-160,1320,1320*i.height/i.width);q.filter='none';q.fillStyle='rgba(243,234,223,.62)';q.fillRect(0,0,W,H);const d=q.createRadialGradient(W/2,820,200,W/2,820,900);d.addColorStop(0,'rgba(246,238,228,.95)');d.addColorStop(1,'rgba(246,238,228,0)');q.fillStyle=d;q.fillRect(0,0,W,H)}g.drawImage(tab,0,0)}
function ring(x,y,rx,ry,t,t0){const p=eo(seg(t,t0,t0+.35));if(p<=0)return;g.save();g.lineCap='round';for(const [lw,c] of [[18,'rgba(18,20,23,.75)'],[10,AM]]){g.lineWidth=lw;g.strokeStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,-.05,-2.2,-2.2+Math.PI*2*p);g.stroke()}g.restore()}
/* ---- map: mercator 0..1. view = centre and width of the screen in those units ---- */
const MX=lo=>(lo+180)/360,MY=la=>(1-Math.asinh(Math.tan(la*Math.PI/180))/Math.PI)/2;
const HYD=[MX(78.345),MY(17.547)],CHN=[MX(110),MY(33.5)];const soft={};
function feather(k){if(soft[k])return soft[k];const i=I[k],c=document.createElement('canvas');c.width=i.width;c.height=i.height;const q=c.getContext('2d');q.drawImage(i,0,0);q.globalCompositeOperation='destination-in';for(const v of[0,1]){const L=v?i.height:i.width,d=v?q.createLinearGradient(0,0,0,L):q.createLinearGradient(0,0,L,0);d.addColorStop(0,'rgba(0,0,0,0)');d.addColorStop(.16,'#000');d.addColorStop(.84,'#000');d.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=d;q.fillRect(0,0,i.width,i.height)}return soft[k]=c}
let V;const P=(x,y)=>[W/2+(x-V[0])*W/V[2],H*.42+(y-V[1])*W/V[2]];
function map(cx,cy,sp){V=[cx,cy,sp];const s=W/sp,dr=(k,a,f)=>{if(a<=0)return;const b=BD[k],[x,y]=P(b[0],b[1]);g.globalAlpha=Math.min(1,a);g.imageSmoothingQuality='high';g.drawImage(f?feather(k):I[k],x,y,(b[2]-b[0])*s,(b[3]-b[1])*s);g.globalAlpha=1};
 const q=(a,b)=>seg(Math.log(sp),Math.log(a),Math.log(b));if(sp>.02)dr('p5',1);dr('p7',q(.06,.035),1);dr('s7',q(.026,.014),0);dr('s10',q(.012,.005),1);dr('s13',q(.0022,.0009),1);dr('s15',q(.00045,.0002),1)}
function india(a){if(a<=0)return;g.save();g.globalAlpha=a;g.lineJoin='round';g.beginPath();for(const r of IN)r.forEach((p,i)=>{const [x,y]=P(...p);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.lineWidth=9;g.strokeStyle='rgba(255,255,255,.9)';g.stroke();g.lineWidth=4.5;g.strokeStyle=INK;g.stroke();g.restore()}
/* a point on the route China -> India, bending over the Bay of Bengal, clear of the Himalaya */
function route(p){const a=P(...CHN),b=P(...HYD),c=[mix(a[0],b[0],.42),Math.max(a[1],b[1])+70];const q=1-p;return[q*q*a[0]+2*q*p*c[0]+p*p*b[0],q*q*a[1]+2*q*p*c[1]+p*p*b[1]]}
function road(p,o={}){g.save();g.lineCap='round';g.beginPath();for(let i=0;i<=40;i++){const z=route(i/40*p);i?g.lineTo(...z):g.moveTo(...z)}g.setLineDash([2,20]);g.lineWidth=9;g.strokeStyle=o.c||INK;g.globalAlpha=o.a??.8;g.stroke();g.restore()}
const place=(s,q,dy=0,o={})=>{const [x,y]=P(...q);tagBox(s,x,y+dy,o.sz||42,o)};
const dot=(q,c=AM,r=15)=>{const [x,y]=P(...q);g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=10;g.beginPath();g.arc(x,y,r+6,0,7);g.fillStyle=WH;g.fill();g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill();g.restore()};
const ASIA=[.760,.410,.145];
/* ================= THE SHOTS ================= */
/* 1. bolts jump to the magnet (real clip), then the scooter it stopped */
const SNAP=.2,hookF=t=>t<SNAP?mix(6,10,t/SNAP):Math.min(60,10+(t-SNAP)*24);
S(0,(t,a,b)=>{full(fr('bolts',hookF(t)),t,0,b,[.5,.42,1.0],[.45,.30,1.32],p=>p<.07?0:ios((p-.07)/.93));label('Clip: Dan Cristian Pădureț, Pexels')});
S(w(0,7),(t,a,b)=>{full(I.chetak,t,a,b,[.33,.5,1.02],[.41,.5,1.1]);label('Bajaj Chetak electric scooter. Photo: Gpkp, CC BY-SA 4.0')});
S(w(0,12),(t,a,b)=>{full(I.chetak,t,a,b,[.41,.5,1.1],[.41,.5,1.14]);g.fillStyle='rgba(18,20,23,.34)';g.fillRect(0,0,W,H);const e=eo(seg(t,a,a+.28)),y=250;g.save();g.translate(W/2,y+480);g.scale(mix(.86,1,e),mix(.86,1,e));g.translate(-W/2,-480);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=50;g.shadowOffsetY=20;rr(70,0,940,960,20,WH);g.shadowColor='transparent';T('Autocar Professional',120,78,40,{w:800});T('14 Aug 2025',960,78,32,{w:600,al:'right',c:'#5b6068'});g.fillStyle='#d9dce0';g.fillRect(120,118,840,3);
 const hl=(x,y,m,t0)=>{const p=eo(seg(t,t0,t0+.3));g.fillStyle='rgba(255,176,0,.75)';g.fillRect(x,y-36,m*p,72)};const Z=52,ln=['Bajaj Chetak production plunges','by 47% in July due to','shortage of rare earth','magnets'];g.font=`800 ${Z}px Inter`;g.letterSpacing=-Z*.02+'px';const ms=s=>g.measureText(s).width;hl(120+ms('by '),262,ms('47%'),a+.15);hl(120+ms('shortage of '),334,ms('rare earth'),a+.55);hl(120,406,ms('magnets'),a+.75);ln.forEach((s,i)=>T(s,120,190+i*72,Z));
 g.fillStyle='#d9dce0';g.fillRect(120,480,840,3);T('Scooters made in one month',120,540,34,{w:600,c:'#5b6068'});const F=840,r=10824/20384,g0=eo(seg(t,w(0,13),w(0,13)+.6));T('July 2024',120,610,36,{w:700});T('20,384',960,610,36,{w:800,al:'right'});rr(120,640,F,74,10,INK);T('July 2025',120,780,36,{w:700});T(Math.round(mix(20384,10824,g0)).toLocaleString('en-US'),960,780,36,{w:800,al:'right'});rr(120,810,F,74,10,'#eceef1');rr(120,810,F*mix(1,r,g0),74,10,AM);g.restore();label('Headline retyped from Autocar Professional')});
/* 2. rare earth magnet; the same magnet stays on screen while the world behind it changes to a phone */
const BM=[.605,.612];
S(at(1),(t,a,b)=>{const q=full(I.blocks,t,a,b,[.52,.56,1.06],[.58,.60,1.16]);label('Neodymium magnets. Photo: Suradnik50, CC BY-SA 3.0')});
S(w(1,5),(t,a,b)=>{const p=seg(t,a,b),q=full(fr('phone',mix(30,60,p)),t,a,b,[.66,.60,1.22],[.68,.64,1.28]),sp=q(.669,mix(.622,.695,p));
 const im=I.blocks,z=Math.max(W/im.width,H/im.height)*1.16,m0=[clamp(W/2-.58*im.width*z,W-im.width*z,0)+BM[0]*im.width*z,clamp(H/2-.60*im.height*z,H-im.height*z,0)+BM[1]*im.height*z],h0=.405*im.height*z,t1=Math.min(b-.35,w(1,7)+.1),e=ios(seg(t,a+.1,t1));
 if(t>=t1-.04)ring(sp[0],sp[1],425,112,t,t1-.04);if(e<1)mag(mix(m0[0],sp[0],e),mix(m0[1],sp[1],e)-Math.sin(e*Math.PI)*120,mix(h0,40,e),{r:e*.5,a:1-seg(e,.93,1)});label('Clip: Tima Miroshnichenko, Pexels')});
S(w(1,8),(t,a,b)=>{const z=seg(t,b-.34,b),k=seg(t,a+.1,a+.2)*(1-seg(t,a+1.15,a+1.4)),dx=Math.sin(t*150)*7*k,dy=Math.sin(t*173+1)*4*k;g.translate(dx,dy);const q=full(I.module,t,a,b-.34,[.33,.5,1.0],[.40,.5,1.12]);
 const m=q(.445,.49);ring(m[0],m[1],150,330,t,a+.12);g.setTransform(1,0,0,1,0,0);if(z>0){const s=1+pw(z,3)*5,c=q(.21,.6);g.translate(c[0],c[1]);g.scale(s,s);g.translate(-c[0],-c[1]);full(I.module,b-.34,a,b-.34,[.33,.5,1.0],[.40,.5,1.12]);flat()}
 if(z<=0){tagBox('Speaker',W*.24,560,40);tagBox('Vibration motor',W*.66,430,40,{bg:AM});}label('Sony Ericsson part. Photo: Raimond Spekking, CC BY-SA 4.0')});
/* 3. through the speaker into the map: ninety of a hundred magnets come from China */
function hundred(t,t0,t1){const n=100,X=(i)=>560+(i%10)*47,Y=i=>905+Math.floor(i/10)*37;rr(520,872,516,404,20,'rgba(255,255,255,.9)');for(let i=0;i<n;i++){const s=t0+(t1-t0)*i/n,p=seg(t,s,s+.45);if(i>=90){g.globalAlpha=.9;g.beginPath();g.arc(X(i),Y(i),11,0,7);g.strokeStyle='#8b9098';g.lineWidth=3;g.stroke();g.globalAlpha=1;continue}if(p<=0)continue;const a=P(...CHN),e=ios(p),x=mix(a[0],X(i),e),y=mix(a[1],Y(i),e)-Math.sin(e*Math.PI)*60;mag(x,y,mix(46,30,e))}}
S(at(2),(t,a,b)=>{const e=eo(seg(t,a,a+.5)),sp=mix(ASIA[2]*.45,ASIA[2],e);map(ASIA[0],ASIA[1],sp);india(e);const lp=pop(t,a+.16);if(lp>0){place('INDIA',[MX(79),MY(23.2)],0,{sz:40,p:lp});place('CHINA',CHN,-90,{sz:44,bg:INK,c:WH,p:lp});dot(CHN,AM,14)}if(e>=.98||t>a+.4)hundred(t,a+.35,w(2,5));if(t>w(2,3))tagBox('90 of 100 from China',778,830,34,{p:pop(t,w(2,3)),bg:AM});label('About 90%. Source: Al Jazeera, Dec 2026')});
S(w(2,9),(t,a,b)=>{const z=eo(seg(t,a,a+.6));map(ASIA[0],mix(ASIA[1],.414,z),mix(ASIA[2],.137,z));india(1);const stop=w(2,12);road(1,{c:INK});for(let i=0;i<9;i++){let p=((Math.min(t,stop)-a)*.42+i/9)%1;const [x,y]=route(p);mag(x,y,60,{a:Math.min(1,p*8,(1-p)*8)*(1-.65*seg(t,stop,stop+.35))})}place('CHINA',CHN,-90,{sz:44,bg:INK,c:WH});dot(CHN,INK,14);dot(HYD,AM,14);
 const [x,y]=route(.34),q=pop(t,stop);if(q>0){g.save();g.translate(x,y);g.rotate(-.25);g.scale(q,q);rr(-14,-95,28,190,10,WH);rr(-8,-89,16,178,8,'#D7141A');g.restore();tagBox('Export rules tightened, 2025',W/2,1150,40,{p:q})}label('Route is an illustration')});
S(w(2,15),(t,a,b)=>{const p=seg(t,a,a+.45);g.save();g.filter=`grayscale(${p*.9}) brightness(${mix(1,.92,p)})`;full(I.chetak2,t,a,b,[.31,.5,1.04],[.31,.5,1.12]);g.restore();label('Photo: Gpkp, CC BY-SA 4.0')});
/* 4. one unbroken dive to Bollaram, then the opening */
S(at(3),(t,a,b)=>{const land=Math.min(b-.35,w(3,9)-.05),p=seg(t,a+.25,land),e=p<.5?2*p*p:1-pw(-2*p+2,2)/2,sp=Math.exp(mix(Math.log(.137),Math.log(.000105),e)),c=1-pw(sp/.137,1.35);map(mix(ASIA[0],HYD[0],c),mix(.414,HYD[1],c),sp);india(1-seg(e,.12,.3));
 if(sp<.03&&sp>.0009)place('HYDERABAD',HYD,-90,{sz:44});dot(HYD,AM,mix(14,18,e));if(p>=.9)tagBox('BOLLARAM',W/2,H*.42-90,50,{p:pop(t,land-.12),bg:AM});if(t>w(3,6))tagBox('14 December 2026',W/2,1180,42,{p:pop(t,w(3,6))});label('Area shown, not the exact plot. Map: Sentinel-2 cloudless, EOX')});
S(w(3,10),(t,a,b)=>{const m=a+(b-a)*.52;t<m?print('pib2',t,a,m,760,{}):print('pib5',t,m,b,760,{});tagBox('Plant opening, Bollaram',W/2,300,42);label('Photo: Ministry of Heavy Industries, PIB')});
/* 5. the catch: music stops, hard cut */
S(at(4),(t,a,b)=>{const k=eo(seg(t,w(4,2),w(4,2)+.18));full(I.hand,t,a,b,[.50,.5,1.0+.14*k],[.52,.48,1.06+.14*k]);label('Neodymium magnet. Photo: Saimon, CC BY-SA 4.0')});
const GX=i=>W/2+((i%4)-1.5)*222,GY=i=>640+Math.floor(i/4)*290;
function eight(t,a,dx=0){const t2=w(4,12);for(let i=0;i<8;i++){const s=a+.04+i*(w(4,9)-a)/8,p=i==0?1:seg(t,s,s+.22);if(p<=0)continue;const off=i>0?seg(t,t2,t2+.3):0;mag(GX(i)+dx,GY(i)-(1-eo(p))*90,215*(i==0?1+.12*eo(seg(t,t2,t2+.3)):1),{a:Math.min(1,p*3)*(1-.78*off),lit:i==0?seg(t,t2,t2+.3):0})}}
S(w(4,5),(t,a,b)=>{table();eight(t,a);const t2=w(4,12);if(t<t2)tagBox('India needs 4,000 tonnes a year',W/2,400,46,{p:t<w(4,8)?pop(t,a+.1):1});else tagBox('This plant: 500 tonnes',W/2,400,46,{bg:AM,p:pop(t,t2)});label('1 magnet here = 500 tonnes. Sources: PIB, Al Jazeera')});
/* 6. same table slides on: two magnets, two prices */
S(at(5),(t,a,b)=>{const e=ios(seg(t,a,a+.42));table();if(e<1)eight(1e6,w(4,5),-W*e);const x=W*(1-e);mag(300+x,800,360);mag(780+x,800,360,{lit:1});tagBox('China',300+x,520,46,{bg:INK,c:WH});tagBox('Bollaram',780+x,520,46,{bg:AM});const pr=(X,s,t0)=>{const p=pop(t,t0);if(p>0)tagBox(s,X,1090,56,{p})};pr(300,'₹100',w(5,3));pr(780,'₹125 to ₹130',w(5,5));if(e>=1)label("If China's costs ₹100. Company estimate, PIB");});
/* 7. back to the same map: China stops, one amber point of our own stays lit */
S(at(6),(t,a,b)=>{const stop=w(6,8)+.2,on=w(6,10),z=ios(seg(t,a,b));map(mix(ASIA[0],.757,z),mix(ASIA[1],.416,z),mix(.143,.128,z));india(1);road(1,{a:.8*(1-.7*seg(t,stop,stop+.4))});for(let i=0;i<9;i++){const p=((Math.min(t,stop)-a)*.42+i/9)%1,[x,y]=route(p);mag(x,y,60,{a:Math.min(1,p*8,(1-p)*8)*(1-seg(t,stop,stop+.4))})}place('CHINA',CHN,-90,{sz:44,bg:INK,c:WH});dot(CHN,INK,14);dot(HYD,AM,14);
 const q=pop(t,on,.35),[x,y]=P(...HYD);if(q>0){for(let i=0;i<3;i++){const r=((t-on)*.55+i/3)%1;g.beginPath();g.arc(x,y,40+r*170,0,7);g.strokeStyle=`rgba(255,176,0,${.8*(1-r)})`;g.lineWidth=7;g.stroke()}mag(x,y,150*q,{lit:1});tagBox('HYDERABAD',x,y+130,42,{p:q,bg:AM})}label('Route is an illustration')});
/* 8. channel line, then the bolts wait for the magnet again: the last frame is the first frame */
S(at(7),(t,a,b)=>{print('pib4',t,a,b,760);tagBox('Inside the Bollaram plant',W/2,300,42);label('Photo: Ministry of Heavy Industries, PIB')});
S(w(7,5),(t,a,b)=>{full(fr('bolts',1),t,a,b,[.5,.42,1.10],[.5,.42,1.0]);label('Clip: Dan Cristian Pădureț, Pexels')});
/* ================= */
SHOTS.sort((a,b)=>a[0]-b[0]);
window.CUTS=SHOTS.map(s=>s[0]);window.CUES={snap:SNAP-.02,buzz:w(1,8)+.1,low:w(4,2),tick:w(4,12),warm:w(6,10)};
window.renderFrame=t=>{let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0]-1e-4)i++;flat();g.globalAlpha=1;g.fillStyle='#efe6da';g.fillRect(0,0,W,H);g.save();SHOTS[i][1](t,SHOTS[i][0],SHOTS[i+1]?.[0]??TL.T);g.restore();flat();brand();caps(t);finish(t)};
