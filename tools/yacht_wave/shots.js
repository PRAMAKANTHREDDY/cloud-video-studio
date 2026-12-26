/* The Yacht and the Giant Wave: every shot starts on a spoken word. w(line,word) = when that word starts.
   Footage frames are loaded one by one: a dry pass collects the frames a moment needs, then the real pass draws. */
const w=(i,k)=>TL.L[i].w[k][1],DARK='#0B1A24';
let dry=false,want=[];
const lerpK=(K,x)=>{let i=0;while(i<K.length-2&&x>K[i+1][0])i++;const[a,b]=[K[i],K[i+1]],p=clamp((x-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],p))};
const slam=(t,a,d=.16,z=1.35)=>t<a?0:mix(z,1,eo(seg(t,a,a+d)));
/* footage, full screen: f = frame number (fractions blend two frames), z = zoom, cx,cy = point of the clip kept in the middle, all in 1080x1920 clip pixels */
function vid(k,f,o={}){const n=CLIPS[k],ext=o.ext||'jpg',a=Math.max(1,Math.min(n,Math.floor(f))),b=Math.min(n,a+1),p=o.blend?clamp(f-a):0,key=j=>`${k}_${String(j).padStart(3,'0')}.${ext}`;
  if(dry){want.push(key(a));if(p>.02)want.push(key(b));return}
  const i=I[key(a)];if(!i)return;const z=o.z||1,vw=W/z,vh=H/z,cx=clamp(o.cx??i.width/2,vw/2,i.width-vw/2),cy=clamp(o.cy??H/2,vh/2,H-vh/2);
  g.save();g.imageSmoothingQuality='high';const d=(q,al)=>{g.globalAlpha=al;g.drawImage(q,cx-vw/2,cy-vh/2,vw,vh,0,0,W,H)};d(i,1);if(p>.02&&I[key(b)])d(I[key(b)],p);g.restore();
  return(x,y)=>[(x-cx+vw/2)*z,(y-cy+vh/2)*z]}
/* white display words over footage */
const say=(s,x,y,sz,t,a,o={})=>t>=a-.04&&T(s,x,y,sz,{k:slam(t,a-.04,.14,1.14),c:WH,st:22,sc:DARK,sh:22,max:980,...o});
const big=(s,y,sz,c,k=1,o={})=>k>0&&T(s,W/2+(o.dx||0),y,sz,{c,k,max:1000,sh:26,shy:14,...o});
/* who is who: the swimmer is always yellow, the man from the yacht is always red */
const swimmer=(x,y,k=1,s='SWIMMER')=>tag(s,x,y,{sz:44,bg:YEL,c:INK,k}),yachtman=(x,y,k=1,s='MAN FROM THE YACHT')=>tag(s,x,y,{sz:44,bg:RED,k});
const credit=(s='U.S. Coast Guard video · Feb 3, 2023')=>tag(s,W/2,1836,{sz:27,bg:'rgba(11,26,36,.78)'});
const file=s=>tag(s,W/2,1836,{sz:27,bg:'rgba(11,26,36,.78)'});
const full=(k,t,a,b,x,y)=>{const z=1.02+.06*seg(t,a,b),i=I[k];g.save();g.imageSmoothingQuality='high';g.translate(W*x,H*y);g.scale(z,z);g.drawImage(i,-W*x-40*x,-H*y-71*y-10,1120,1991);g.restore()};
const shade=(top,a=.5)=>{const G=g.createLinearGradient(0,top?0:H,0,top?760:H-760);G.addColorStop(0,`rgba(6,18,28,${a})`);G.addColorStop(1,'rgba(6,18,28,0)');g.fillStyle=G;g.fillRect(0,0,W,H)};
/* hand-drawn arrow: shaft then head */
function arrow(pts,p,o={}){const e=line(pts,Math.min(1,p*1.3),{c:RED,lw:15,...o});if(p>.72){const a=pts[pts.length-2],b=pts[pts.length-1],an=Math.atan2(b[1]-a[1],b[0]-a[0]),q=clamp((p-.72)/.28),L=62*q;line([[b[0]-Math.cos(an-.55)*L,b[1]-Math.sin(an-.55)*L],b,[b[0]-Math.cos(an+.55)*L,b[1]-Math.sin(an+.55)*L]],1,{c:RED,lw:15,...o})}return e}
const curve=(x0,y0,x1,y1,b=60)=>Array.from({length:17},(_,i)=>{const p=i/16,nx=-(y1-y0),ny=x1-x0,l=Math.hypot(nx,ny)||1,s=Math.sin(p*Math.PI)*b;return[mix(x0,x1,p)+nx/l*s,mix(y0,y1,p)+ny/l*s]});
function rays(x,y,t,c='rgba(255,255,255,.2)',n=14){g.save();g.translate(x,y);g.rotate(t*.12);g.fillStyle=c;for(let i=0;i<n;i++){g.rotate(6.2832/n);g.beginPath();g.moveTo(0,0);g.lineTo(-130,-1700);g.lineTo(130,-1700);g.fill()}g.restore()}
/* a flat colour copy of a cut-out, used for outlines and the missing yacht */
const SIL={};function sil(k,c){const n=k+c;if(!SIL[n]){const i=I[k],o=new OffscreenCanvas(i.width,i.height),q=o.getContext('2d');q.drawImage(i,0,0);q.globalCompositeOperation='source-in';q.fillStyle=c;q.fillRect(0,0,i.width,i.height);SIL[n]=I[n]=o}return n}
/* tracked points in the clips */
const YW=[[40,710,1053],[60,710,1048],[80,690,1040],[100,676,1030],[115,666,1035],[130,670,1020],[150,685,995],[170,740,935]];
const CR=[[40,420,740],[80,470,745],[100,540,770],[115,590,800],[130,680,840]];
const SW=[[1,447,1765],[20,457,1650],[40,477,1506],[60,467,1392],[80,492,1357],[100,497,1317],[120,497,1257],[140,452,1218],[160,470,1200]];
const YS=[[1,480,585],[20,500,590],[40,530,640],[60,580,720],[80,610,800],[100,620,880],[120,590,920],[140,560,920],[160,480,910]];
/* zoom from the whole coast down to the river mouth */
function map(p){const Z=mix(5.2,11.15,p),L=[5,7,9,11];for(const z of L){const s=2**(Z-z);if(s>5||s<.42&&z>5)continue;const al=z==5?1:clamp((s-.42)/.25);const i=I['map'+z];g.save();g.globalAlpha=al;g.filter='brightness(1.55) saturate(1.25) contrast(1.05)';g.translate(W/2,860);g.scale(s,s);if(z>5&&s<1){const e=1240,h=2200;g.beginPath();g.rect(-e/2,-h/2,e,h);g.clip()}g.drawImage(i,-620,-1100);g.restore()}return Z}
const rps=(k,s,x,y,h,t,a,r,c)=>{if(t<a-.05)return;const q=slam(t,a-.05,.14,1.12);im(k,x,y,h,{k:q,r:r+.03*Math.sin(t*5+x)});T(s,x,y+h*.56,100,{c,st:18,sc:DARK,k:q,max:330})};
const SH=[
/* 1 */{a:()=>0,f(t,a,b){const f=mix(66,104,seg(t,a,b)),y=lerpK(YW,f),z=mix(1.62,1.8,seg(t,a,b)),q=vid('wave',f,{blend:1,z,cx:y[0]-20,cy:y[1]-60});shade(1,.45);say('WATCH THIS',W/2,235,190,t,-1);say('YACHT',W/2,455,270,t,-1,{c:YEL});if(q){const[x,v]=q(...y);circ(x,v,190,150,.35+.65*eo(seg(t,0,.5)),{lw:15})}credit()}},
/* 2 */{a:()=>w(0,3)-.05,f(t,a,b){const f=mix(88,122,seg(t,a,b)),y=lerpK(YW,f),c=lerpK(CR,f),q=vid('wave',f,{blend:1,z:mix(1.32,1.45,seg(t,a,b)),cx:y[0]-60,cy:y[1]-90});shade(1,.45);say('THAT WAVE',W/2,250,230,t,w(0,4));say('ROLLS IT OVER',W/2,1560,190,t,w(0,8),{c:YEL});if(q){const[x,v]=q(...c);arrow(curve(x-130,v-330,x-10,v-75,-50),eo(seg(t,w(0,4),w(0,4)+.4)));}credit()}},
/* 3 */{a:()=>w(0,12)-.05,f(t,a,b){const f=mix(112,134,seg(t,a,b)),y=lerpK(YW,f),q=vid('wave',f,{blend:1,z:mix(2.1,2.45,eo(seg(t,a,b))),cx:y[0]-10,cy:y[1]-60});shade(1,.45);say('1 MAN',W/2,240,260,t,w(0,14),{c:YEL});say('STILL ON BOARD',W/2,465,160,t,w(0,15));if(q){const[x,v]=q(...y);arrow(curve(x-240,v+430,x-30,v+165,60),eo(seg(t,w(0,14),w(0,14)+.35)));yachtman(x-150,v+490,pop(t,w(0,14)+.1))}}},
/* 4 */{a:()=>w(1,0)-.08,f(t,a,b){const p=io(seg(t,a-.1,w(1,6)+.15)),Z=map(p);shade(1,.5);const k=pop(t,w(1,6)+.05,.25);T('PACIFIC OCEAN',mix(230,250,p),1250,74,{f:'ISerif',c:'#CFE6F5',al:.9,sh:12});if(p>.9){T('WASHINGTON',800,640,60,{c:WH,al:seg(p,.9,1),sh:14});T('OREGON',850,1190,60,{c:WH,al:seg(p,.9,1),sh:14})}
  say('COLUMBIA RIVER',W/2,250,190,t,w(1,6),{c:YEL});if(k>0){const u=(t*1.4)%1;g.strokeStyle=`rgba(224,38,46,${1-u})`;g.lineWidth=12;g.beginPath();g.arc(W/2+20,868,40+u*150,0,7);g.stroke();g.save();g.translate(W/2+20,868);g.scale(k,k);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=18;g.shadowOffsetY=10;g.fillStyle=RED;g.strokeStyle=WH;g.lineWidth=9;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-20,-60,-72,-88,-72,-146);g.arc(0,-146,72,Math.PI,0);g.bezierCurveTo(72,-88,20,-60,0,0);g.closePath();g.fill();g.stroke();g.shadowColor='transparent';g.fillStyle=WH;g.beginPath();g.arc(0,-146,28,0,7);g.fill();g.restore()}
  tag('Sentinel-2 cloudless by EOX, 2016',W/2,1836,{sz:24,bg:'rgba(11,26,36,.7)'})}},
/* 5 */{a:()=>w(1,8)-.06,f(t,a,b){const f=1+(t-a)*Math.min(30,77/(b-a)),z=mix(1.02,1.08,seg(t,a,b)),o={z,cy:900};vid('crew',f,o);const k=slam(t,w(1,12)-.05,.18,1.2);if(k&&!dry){T('GRAVEYARD',W/2,470,330,{c:RED,k,st:24,sc:WH,max:1040,sh:30})}vid('crewm',f,{...o,ext:'png'});shade(0,.6);say('OF THE PACIFIC',W/2,1610,190,t,w(1,13));credit()}},
/* 6 */{a:()=>w(2,0)-.08,f(t,a,b){const f=2+(t-a)*20,q=vid('surf',f,{blend:1,z:mix(1.05,1.16,seg(t,a,b)),cx:560,cy:960});shade(1,.55);say('20-FOOT SEAS',W/2,250,230,t,w(2,1),{c:YEL});say('TOO ROUGH FOR A BOAT',W/2,1610,130,t,w(2,3));
  const p=eo(seg(t,w(2,1),w(2,1)+.6));if(p>0){const x=140,y0=1230,h=310*p;g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=14;g.strokeStyle=WH;g.lineWidth=12;g.lineCap='round';g.beginPath();g.moveTo(x,y0);g.lineTo(x,y0-h);g.moveTo(x-36,y0);g.lineTo(x+36,y0);g.moveTo(x-36,y0-h);g.lineTo(x+36,y0-h);g.stroke();for(let i=1;i<4;i++)if(h>i*77){g.beginPath();g.moveTo(x,y0-i*77);g.lineTo(x+24,y0-i*77);g.stroke()}g.restore();tag('20 FT (6 M)',x-62,y0+62,{al2:'left',sz:34,bg:RED})}credit()}},
/* 7 */{a:()=>w(2,10)-.06,f(t,a,b){const f=1+(t-a)*30;vid('down',f,{z:mix(1.12,1.02,seg(t,a,b)),cy:900});shade(1,.45);shade(0,.5);say('RESCUE SWIMMER',W/2,250,240,t,w(2,16),{c:YEL});arrow(curve(420,410,690,640,-70),eo(seg(t,w(2,17),w(2,17)+.35)));say('FROM A HELICOPTER',W/2,1610,150,t,w(2,20));credit()}},
/* 8 */{a:()=>w(3,0)-.08,f(t,a,b){push(t,a,b,.05,.8);bg('y');rays(W/2,1500,t,'rgba(255,255,255,.28)');const m=w(3,10)-.15;T('THE SWIMMER',W/2,t<m?330:195,t<m?240:170,{c:INK,max:960});T('WON THIS JOB',W/2,t<m?620:375,t<m?270:150,{c:RED,max:900});if(t<m)T('HOW?',W/2,880,170,{c:INK,k:pop(t,w(3,6),.2)});
  im('crew',W/2,2040,1010,{ay:1});rps('fist','ROCK',200,740,470,t,w(3,10),-.08,WH);rps('palm','PAPER',540,740,470,t,w(3,11),.03,WH);rps('sci','SCISSORS',880,740,470,t,w(3,12),.08,WH);
  if(t<m)arrow(curve(330,1030,505,1185,-50),eo(seg(t,w(3,1),w(3,1)+.35)));swimmer(555,1640,pop(t,w(3,1)))}},
/* 9 */{a:()=>w(4,0)-.08,f(t,a,b){const f=92+(t-a)*30,s=lerpK(SW,f),y=lerpK(YS,f),z=mix(1.5,1.75,seg(t,a,b)),q=vid('swim',f,{blend:1,z,cx:mix(s[0],y[0],.5)+40,cy:mix(s[1],y[1],.5)+30});shade(1,.45);say('SWIMMER REACHES',W/2,235,190,t,w(4,1));say('THE YACHT',W/2,1590,230,t,w(4,4),{c:YEL});if(q){const[x,v]=q(...s);circ(x,v,105,85,eo(seg(t,a,a+.4)),{lw:13});swimmer(x,v+155,pop(t,a+.1))}credit()}},
/* 10: the hit, no words on it */{a:()=>w(4,7)-.05,f(t,a,b){const f=116+(t-a)*30;const q=lerpK([[116,640,980],[150,660,980],[175,648,980],[205,700,1000],[260,700,1040]],f),z=lerpK([[116,1.4],[150,1.5],[170,1.32],[215,1.15]],f)[0];const s=f>150&&f<185?(1-seg(f,150,185))*9:0;vid('wave',f,{z,cx:q[0]+Math.sin(t*91)*s,cy:q[1]+Math.cos(t*77)*s});if(t>w(4,10)-.1){shade(0,.5);yachtman(W/2,1440,pop(t,w(4,13)));say('THROWN INTO THE SEA',W/2,1610,180,t,w(4,16))}}},
/* 11 */{a:()=>w(4,19)-.06,f(t,a,b){vid('up',44+(t-a)*30,{z:mix(1.12,1.2,seg(t,a,b)),cy:1000});shade(1,.45);say('THE SWIMMER',W/2,235,170,t,w(4,21)-.1,{c:YEL})}},
/* 12 */{a:()=>w(4,22)-.05,f(t,a,b){vid('up',118+(t-a)*30,{z:mix(1.05,1.14,seg(t,a,b)),cy:800});shade(1,.5);say('GETS TO THE MAN',W/2,235,190,t,w(4,22))}},
/* 13 */{a:()=>w(4,25)-.05,f(t,a,b){const i=I.land;push(t,a,b,.12,.5);g.imageSmoothingQuality='high';const s=2.35;g.drawImage(i,0,1080-690*s,i.width*s,i.height*s);shade(1,.55);say('BOTH MAKE IT OUT',W/2,250,200,t,w(4,28));line([[430,640],[640,760]],eo(seg(t,a+.1,a+.35)),{c:RED,lw:10});yachtman(330,610,pop(t,a+.05));line([[800,1500],[800,1290]],eo(seg(t,a+.25,a+.5)),{c:YEL,lw:10,cs:INK});swimmer(800,1540,pop(t,a+.2))}},
/* 14 */{a:()=>w(5,0)-.08,f(t,a,b){push(t,a,b,.04);const s=w(5,8)-.12,q=seg(t,s,s+.42),B=t<s?'b':'r';bg(t<w(5,8)-.04?'b':'r');rays(W/2,1050,t);const dy=Math.sin(t*2.4)*12;
  if(t<w(5,4)-.04){big('THEN IT GETS',260,190,WH);big('STRANGE',500,280,YEL,slam(t,w(5,3)-.05))}else if(t<w(5,8)-.04){big('REPORTED',330,260,WH,slam(t,w(5,7)-.05,.14,1.1))}else big('STOLEN',400,400,YEL,slam(t,w(5,8)-.04,.16,1.07),{st:26,sc:INK});
  if(q>0){g.save();g.filter='opacity(.95)';im(sil('yacht','#FFFDF6'),W/2,1180,1190);im(sil('yacht','#A80F18'),W/2,1180,1150);g.restore();T('?',W/2,1190,520,{c:WH,k:pop(t,s+.25)})}
  im('yacht',W/2+q*q*1300,1180+(q?0:dy),1190,{r:.02*Math.sin(t*2)+q*.12});tag('Reported to police on Feb 3, 2023',W/2,1836,{sz:27})}},
/* 15 */{a:()=>w(5,9)-.06,f(t,a,b){full('police',t,a,b,.5,.62);const r=Math.floor(t*5)%2;g.save();g.globalCompositeOperation='screen';for(const[x,o]of[[430,r],[720,1-r]]){const G=g.createRadialGradient(x,690,10,x,690,520);G.addColorStop(0,`rgba(70,130,255,${.75*o+.1})`);G.addColorStop(1,'rgba(40,90,255,0)');g.fillStyle=G;g.fillRect(0,0,W,H)}g.restore();shade(1,.6);shade(0,.5);
  say('POLICE SAY',W/2,170,120,t,a);say('ALREADY',W/2,345,230,t,w(5,14),{c:YEL});say('LOOKING FOR',W/2,1540,190,t,w(5,15));yachtman(W/2,1690,1.15*pop(t,w(5,18)));file('File photo: police car in Oregon')}},
/* 16 */{a:()=>w(5,22)-.05,f(t,a,b){const d=w(5,26)-.02,q=seg(t,d-.26,d),e=t<d?0:Math.exp(-(t-d)*9)*Math.cos((t-d)*42);g.translate(0,e*10);full('house',t,a,b,.45,.62);shade(1,.55);shade(0,.5);say('DEAD FISH',W/2,250,260,t,w(5,25),{c:YEL});say('HOUSE FROM THE MOVIE',W/2,1545,120,t,w(5,29));say('THE GOONIES',W/2,1690,190,t,w(5,34),{c:YEL});
  if(t>=d-.26)im('fish',500,mix(-200,1320,q*q),345,{r:mix(-.9,-.1,q),k:1+.06*e});file('File photo: a different house in Astoria')}},
/* 17 */{a:()=>w(6,0)-.08,f(t,a,b){push(t,a,b,.08,.55);const i=I.landq,s=2.35;g.imageSmoothingQuality='high';g.drawImage(i,0,1080-690*s,i.width*s,i.height*s);shade(1,.6);say('WHO IS HE?',W/2,260,240,t,w(6,6));yachtman(560,1560,pop(t,w(6,8)));line([[560,1515],[650,1010]],eo(seg(t,w(6,8),w(6,8)+.3)),{c:RED,lw:10});T('?',670,800,220,{c:WH,st:20,sc:RED,k:pop(t,w(6,6),.25)})}},
/* 18 */{a:()=>w(6,13)-.08,f(t,a,b){full('landq',t,a,b,.35,.6);shade(1,.6);shade(0,.5);say('HOSPITAL',W/2,235,200,t,w(6,14));line([[300,445],[288,500]],1,{c:RED,lw:10});yachtman(300,410);say('LET HIM GO',W/2,1500,250,t,w(6,17),{c:YEL})}}];
window.shotTimes=()=>SH.map(s=>s.a());
const paint=t=>{const A=SH.map(s=>s.a());let i=0;while(i<SH.length-1&&t>=A[i+1])i++;g.setTransform(1,0,0,1,0,0);g.save();SH[i].f(t,A[i],i<SH.length-1?A[i+1]:TL.T);g.restore();finish()};
window.renderFrame=async t=>{want=[];dry=true;paint(t);dry=false;await Promise.all(want.map(f=>load(f,`build/clips/${f}`)));paint(t);for(const f of want)delete I[f]};
