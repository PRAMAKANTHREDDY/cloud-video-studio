/* The edit. TL.L = start of each spoken line, TL.W[l][n] = start of word n in line l. */
const w=(l,n)=>TL.W[l][n]-.04,at=(l,s=0)=>TL.L[l]+s-.04;
const SHOTS=[];const S=(t0,f)=>SHOTS.push([t0,f]);
const flat=()=>g.setTransform(1,0,0,1,0,0),tag=(s,y=1640)=>src(s,y);
const AFP='Source: AFP photo, ETV Bharat page',AFT='Source: AFP report, ETV Bharat',NPR='Source: NPR, 14 October 2026';
/* big number on the wall: solid, always behind the cut-outs */
function big(s,y,sz,o={}){g.save();g.font=`900 ${sz}px Inter`;g.letterSpacing=-sz*.045+'px';let W0=g.measureText(s).width;if(W0>(o.max||960)){sz*=(o.max||960)/W0;g.font=`900 ${sz}px Inter`;g.letterSpacing=-sz*.045+'px'}g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=o.c||INK;g.globalAlpha=o.a??1;g.fillText(s,W/2+(o.dx||0)-sz*.02,y);g.restore()}
/* a cut-out: x = its centre, y = its bottom, w = width. pops in with a small overshoot when t0 is given */
function cut(k,x,y,wd,t,o={}){const i=I[k];if(!i)return T('MISSING '+k,80,y-60,50,{c:RED});let p=1;if(o.t0!=null){const q=seg(t,o.t0,o.t0+.32);if(q<=0)return;p=1+.12*Math.sin(q*Math.PI)*(1-q)*2-(1-eo(q))*.25}const h=i.height*wd/i.width,dy=o.sway?Math.sin(t*1.3+x)*o.sway:0;g.save();g.translate(x,y+dy);g.rotate(o.r||0);g.scale(p*(o.flip?-1:1),p);g.shadowColor='rgba(0,0,0,.38)';g.shadowBlur=36;g.shadowOffsetY=14;g.imageSmoothingQuality='high';if(o.top){const c=o.top;g.drawImage(i,0,0,i.width,i.height*c,-wd/2,-h*c,wd,h*c)}else g.drawImage(i,-wd/2,-h,wd,h);g.restore();return h}
/* pale blurred photo as the desk behind a page */
const bg=(k,t,a,b)=>{cam(t,a,b,1.02,1.05);cover('bg_'+k);flat()};
/* page card: hl = [[x,y,w,h in page px],t,(dur)], the page is 440 px wide and captured at 3x */
function page(k,t,a,b,o={}){const i=I[k],ph=i?i.height/3:300;cam(t,a,b,1,1.04,W/2,o.y||800);const h=ev(k,W/2,o.y||800,o.w||980,t,{hc:o.hc,rad:14,c:o.c,hl:(o.hl||[]).map(([r,t0,d])=>[r[0]/440,(r[1]-1)/ph,r[2]/440,(r[3]+3)/ph,t0,d||.35])});flat();return h}
/* part of a photo filling the frame: cx, cy = the point kept in the middle (0..1), z = zoom over "cover" */
function fill(k,t,a,b,cx,cy,z,o={}){const i=I[k];if(!i)return T('MISSING '+k,80,900,50,{c:RED});cam(t,a,b,o.z0||1.01,o.z1||1.05,W/2,H*.45);const hh=o.h||H,s=Math.max((W+60)/i.width,(hh+60)/i.height)*z,x=Math.min(30-(-0),W/2-cx*i.width*s),y=(o.y||0)+hh/2-cy*i.height*s;const X=clamp(x,W+30-i.width*s,-30),Y=clamp(y,(o.y||0)+hh+30-i.height*s,(o.y||0)-30);g.imageSmoothingQuality='high';g.drawImage(i,X,Y,i.width*s,i.height*s);return (u,v)=>[X+u*i.width*s,Y+v*i.height*s]}
function dot(x,y,c,r=15,p=1){if(p<=0)return;g.save();g.globalAlpha=Math.min(1,p*1.5);g.beginPath();g.arc(x,y,r*(2-p),0,7);g.fillStyle=WH;g.fill();g.beginPath();g.arc(x,y,r*(2-p)*.68,0,7);g.fillStyle=c;g.fill();g.restore()}
/* a signal running down a curve: steady line plus moving packets */
function wire(A,B,t,t0,c=BLUE,bend=0){const p=eo(seg(t,t0,t0+.5));if(p<=0)return;const mx=(A[0]+B[0])/2+bend,my=(A[1]+B[1])/2,q=u=>{const v=1-u;return[v*v*A[0]+2*v*u*mx+u*u*B[0],v*v*A[1]+2*v*u*my+u*u*B[1]]};g.save();g.lineCap='round';for(const [lw,col] of [[16,'rgba(255,255,255,.95)'],[8,c]]){g.lineWidth=lw;g.strokeStyle=col;g.beginPath();for(let u=0;u<=p+.001;u+=.04)g.lineTo(...q(Math.min(u,p)));g.stroke()}if(p>=1)for(let k=0;k<3;k++)dot(...q(((t-t0)*.8+k/3)%1),c,20);g.restore()}
/* camera frame: corner marks, a red dot and REC */
function rec(x,y,wd,h,t){g.save();g.strokeStyle=WH;g.lineWidth=9;g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=12;const L=64;for(const [cx,cy,sx,sy] of [[x,y,1,1],[x+wd,y,-1,1],[x,y+h,1,-1],[x+wd,y+h,-1,-1]]){g.beginPath();g.moveTo(cx+sx*L,cy);g.lineTo(cx,cy);g.lineTo(cx,cy+sy*L);g.stroke()}g.restore();rr(x+30,y+30,170,66,12,'rgba(18,20,23,.86)');g.beginPath();g.arc(x+66,y+63,14,0,7);g.fillStyle=(t*1.6)%1<.65?RED:'#7a2a2c';g.fill();T('REC',x+92,y+65,42,{c:WH,ls:0})}
/* PM = the photo alone, PQ = the two quoted lines; the woman's name is left out of the picture */
const PM=[0,.004,1,.526],PQ=[0,.727,1,.108];
/* 1: the hook. The real photo from the report, the price on the wall behind it, a real mango in front */
function hook(t,a,b){bg('dishphoto',t,a,b);const m=seg(t,a,b);cam(t,a,b,1,1.025,W/2,900);big('₹250',700,450,{c:BLUE});flat();cam(t,a,b,1,1.05,W/2,1000);cut('co_her',W/2,1360,1030,t);flat();key('PER HOUR, FOR HOUSEWORK',1470,{sz:66});tag(AFP)}
S(0,hook);
S(w(0,5),(t,a,b)=>{bg('mangophoto',t,a,b);big('₹250',470,360);cam(t,a,b,1,1.03,W/2,800);ev('pg_mango',W/2,820,1010,t,{rad:14,c:PM});ev('pg_mango',W/2,1240,1010,t,{rad:14,c:PQ,hl:[[240/440,405/551,140/440,28/551,a+.1,.25],[16/440,433/551,292/440,28/551,a+.38,.35]]});flat();key('PER HOUR OF VIDEO',1430,{sz:78,bg:BLUE});tag(AFT)});
/* 2: who she is, what she does */
S(at(1),(t,a,b)=>{bg('mangophoto',t,a,b);page('pg_head',t,a,b,{y:470,w:1000,hl:[[[20,36,360,29],a+.1],[[20,68,306,29],a+.35]]});cam(t,a,b,1,1.05,W/2,1100);cut('co_her',W/2+20,1410,900,t);flat();third('Chennai, Tamil Nadu','Homemaker, paid to film her chores',t,a+.1,1450);tag(AFP)});
/* a photo inside its page, with the caption. u,v = a point of the photo, 0..1 */
function shotPage(k,c,ph,y,t,a,b,wd=1010){cam(t,a,b,1,1.04,W/2,y);const h=ev(k,W/2,y,wd,t,{rad:14,c}),s=wd/440;return (u,v)=>[W/2-wd/2+u*wd,y-h/2+v*ph*s]}
S(w(1,4),(t,a,b)=>{bg('mangophoto',t,a,b);big('PHONE',520,330);const P=shotPage('pg_mango',PM,290,920,t,a,b);const p=eo(seg(t,a+.1,a+.42)),[x,y]=P(.455,.14);g.save();g.lineWidth=16;g.strokeStyle=WH;g.beginPath();g.ellipse(x,y,140,112,-.2,-2.2,-2.2+Math.PI*2*p);g.stroke();g.strokeStyle=BLUE;g.lineWidth=9;g.stroke();g.restore();flat();key('ON HER HEAD',1390,{sz:92});tag(AFP)});
S(w(1,7),(t,a,b)=>{bg('dishphoto',t,a,b);big('RECORD',530,300,{c:RED});shotPage('pg_dish',[0,.004,1,.79],290,935,t,a,b);flat();rec(75,640,930,590,t);key('FILMS HER HOUSEWORK',1400,{sz:78,bg:BLUE});tag(AFP)});
/* 3: one steady scene that gains parts: her view, the company, the robot */
function chain(t,a,b){bg('mangophoto',t,a,b);const A=[W/2,690],C=[W/2,905],R=[W/2,1010];
 cam(t,a,b,1,1.025,W/2,900);const t1=w(2,3),t2=w(2,6),t3=w(2,9);
 cut('co_robot',W/2,2290,540,t);flat();
 wire([W/2,620],[W/2,740],t,t1);if(t>t2)wire([W/2,830],[W/2,960],t,t2+.1);
 g.save();g.translate(W/2,420);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=40;g.shadowOffsetY=18;rr(-430,-262,860,484,34,INK);g.shadowColor='transparent';g.beginPath();g.roundRect(-410,-242,820,444,20);g.clip();const i=I.pg_mango;{const k=mix(1,1.05,seg(t,a,b)),cw=i.width*.62/k,ch=cw*444/820;g.imageSmoothingQuality='high';g.drawImage(i,i.width*.5-cw/2,560-ch/2,cw,ch,-410,-242,820,444)}g.restore();rec(150,200,780,400,t);
 const p=eo(seg(t,t1,t1+.3));if(p>0){g.save();g.translate(W/2,785);g.scale(mix(.85,1,p),mix(.85,1,p));g.globalAlpha=p;g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=30;g.shadowOffsetY=12;rr(-300,-70,600,140,16,INK);g.shadowColor='transparent';T('AI COMPANY',0,2,80,{c:WH,w:900,al:'center',max:540});g.restore()}
 if(t>t3)key('LEARNS HOUSEWORK',1520,{sz:80,bg:BLUE});tag('Illustration. Photos: AFP, robot '+RB)}
const RB='Tesla Optimus';
S(at(2),chain);
/* 4: read against watch */
S(at(3),(t,a,b)=>{bg('dishphoto',t,a,b);big('READ',600,400);cam(t,a,b,1,1.04,W/2,1000);cut('co_books',W/2,1375,740,t);flat();key('HOW CHATGPT-LIKE AI LEARNS',1455,{sz:64});['BOOKS','WEBSITES','ARTICLES'].forEach((x,i)=>{const p=eo(seg(t,a+.7+i*.5,a+.95+i*.5));if(p<=0)return;g.save();g.globalAlpha=p;g.translate([215,540,865][i],1580+mix(18,0,p));rr(-150,-42,300,84,12,WH);T(x,0,2,46,{al:'center',w:800,max:270});g.restore()});tag('A simple version',1685)});
/* arms of the man ironing, as points of the photo: shoulder, elbow, wrist, hand */
const ARM=[[[520,570],[470,880],[575,1050],[590,1140]],[[1085,600],[1185,935],[975,1090],[905,1165]]].map(r=>r.map(([x,y])=>[x/1568,y/2000]));
S(w(3,7),(t,a,b)=>{const t2=w(3,11);cam(t,a,b,1.01,1.05,700,1000);g.save();const P=fill('ph_iron',a,a,b,.5,.5,1);g.restore();
 const t0=a+.5;ARM.forEach((r,k)=>{const Q=r.map(q=>P(...q));for(let n=0;n<3;n++){const p=eo(seg(t,t0+n*.14+k*.1,t0+n*.14+k*.1+.25));if(p<=0)continue;g.save();g.lineCap='round';for(const [lw,c] of [[15,WH],[8,BLUE]]){g.lineWidth=lw;g.strokeStyle=c;g.beginPath();g.moveTo(...Q[n]);g.lineTo(mix(Q[n][0],Q[n+1][0],p),mix(Q[n][1],Q[n+1][1],p));g.stroke()}g.restore()}Q.forEach((q,n)=>dot(...q,BLUE,26,eo(seg(t,t0+n*.14+k*.1-.1,t0+n*.14+k*.1+.12))))});flat();
 if(t>=t2)cut('co_rhand',815,1350,420,t,{t0:t2,r:-.12});
 key(t<t2?"HAND WORK: CAN'T READ IT":'IT HAS TO WATCH',1430,{sz:t<t2?70:92,bg:t<t2?INK:BLUE});tag('Illustration: movement marks')});
/* 5: Andhra */
function poly(R,x,y,s){g.beginPath();for(const r of R){r.forEach(([u,v],i)=>i?g.lineTo(x+u*s,y+v*s):g.moveTo(x+u*s,y+v*s));g.closePath()}}
S(at(4),(t,a,b)=>{g.fillStyle='#E9ECEB';g.fillRect(-40,-40,W+80,H+80);const p=ios(seg(t,a,b)),s=mix(33,36,p),x=W/2-13.7*s+mix(0,-10,p),y=250-(s-33)*8;g.save();g.shadowColor='rgba(0,0,0,.28)';g.shadowBlur=40;g.shadowOffsetY=20;poly(MAP.in,x,y,s);g.fillStyle=WH;g.fill();g.restore();g.save();g.lineWidth=1.6;g.strokeStyle='#C4CACB';poly(MAP.st,x,y,s);g.stroke();g.lineWidth=4;g.strokeStyle=INK;poly(MAP.in,x,y,s);g.stroke();
 const q=eo(seg(t,w(4,2),w(4,2)+.4));if(q>0){g.globalAlpha=q;poly(MAP.ap,x,y,s);g.fillStyle=BLUE;g.fill();g.lineWidth=5;g.strokeStyle=WH;g.stroke()}g.restore();
 const c=[x+MAP.chn[0]*s,y+MAP.chn[1]*s];dot(...c,RED,20);T('CHENNAI',c[0]+30,c[1]+8,46,{w:800});
 key('NOW IN ANDHRA',1470,{sz:96,bg:BLUE});tag('Map: official India boundary')});
S(w(4,6),(t,a,b)=>{bg('mangophoto',t,a,b);big('2,000',430,390,{c:BLUE});page('pg_ap',t,a,b,{y:930,w:980,hl:[[[127,115,160,25],a+.15],[[127,219,174,25],w(4,9)-.05]]});key('PEOPLE GIVE THIS DATA',1440,{sz:74});tag(AFT)});
S(w(4,11),(t,a,b)=>{bg('mangophoto',t,a,b);cam(t,a,b,1,1.03,W/2,900);big('2,000',430,390,{c:BLUE});for(let r=0;r<8;r++)for(let c=0;c<5;c++)cut('co_bus',148+c*196,600+r*98,184,t,{t0:a-.3+(r*5+c)*.012});flat();key('= 40 FULL BUSES',1425,{sz:92});tag('2,000 people, 50 seats a bus')});
/* 6: the turn */
S(at(5),(t,a,b)=>{bg('karurphoto',t,a,b);big('FACTORY',480,250);shotPage('pg_karur',[0,0,1,1],247,960,t,a,b);flat();const p=w(5,5);if(t>p)key('CAMERA ON THE HEAD',1480,{sz:84});tag(AFP)});
S(w(5,7),(t,a,b)=>{bg('karurphoto',t,a,b);big('WHY?',430,340,{c:RED});page('pg_nprh',t,a,b,{y:640,w:980});page('pg_npr1',t,a,b,{y:1060,w:980,hc:'rgba(215,20,26,.36)',hl:[[[31,125,262,22],w(5,9),.5]]});key('NOBODY TOLD HER',1395,{sz:84,bg:RED});tag(NPR)});
/* 7: the limit */
S(at(6),(t,a,b)=>{bg('karurphoto',t,a,b);big('TOMORROW?',480,220);cut('co_robot',W/2,2080,640,t,{sway:4});tag('Robot photo: '+RB);if(t>w(6,6))key('NOT SOON',1430,{sz:110})});
S(w(6,8),(t,a,b)=>{bg('dishphoto',t,a,b);big('ROBOT > HUMAN',330,150);T('IN COST, FOR NOW',W/2,400,54,{al:'center',w:700});page('pg_npr2',t,a,b,{y:860,w:990,hl:[[[130,60,206,22],a+.15,.3],[[24,88,212,22],a+.45,.35],[[31,257,300,22],w(6,11),.6]]});key('HUMANS COST LESS',1340,{sz:88,bg:BLUE});tag(NPR)});
/* 8: back to the mango */
S(at(7),(t,a,b)=>{bg('mangophoto',t,a,b);big('₹250',560,430,t>w(7,8)?{c:BLUE}:{});cam(t,a,b,1,1.03,W/2,900);cut('co_robot',W/2,1730,490,t);flat();g.save();g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=40;g.shadowOffsetY=-10;rr(-20,1330,W+40,700,0,'#F4F1EA');g.restore();if(t<w(7,7))cut('co_mango',W/2,1465,500,t,{r:-.06});else cut('co_slices',W/2,1465,600,t,{t0:w(7,7)});if(t>w(7,8))key('WHO GETS IT?',1555,{sz:104,bg:BLUE});tag('Illustration. Robot photo: '+RB,1680)});
window.CUTS=SHOTS.map(s=>s[0]);window.CUES={knife:.12,hit:w(4,9)};
window.renderFrame=t=>{flat();g.globalAlpha=1;g.fillStyle='#E9E9E7';g.fillRect(0,0,W,H);let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0]-1e-4)i++;g.save();SHOTS[i][1](t,SHOTS[i][0],SHOTS[i+1]?SHOTS[i+1][0]:TL.T);g.restore();finish(t)};
