/* The edit. TL.L = start of each spoken line, TL.W[l][n] = start of word n in line l. */
const w=(l,n)=>TL.W[l][n]-.04,at=(l,s=0)=>TL.L[l]+s-.04;
/* the word each beat lands on */
const K={copy:13,fail:8,oops:10,batt:11,conn:12,key2:4,run:5,on:6,own:8,ownw:10,proof:6,proofw:9,why:10,key:14,orig:15};
const SHOTS=[];const S=(t0,f)=>SHOTS.push([t0,f]);
const flat=()=>g.setTransform(1,0,0,1,0,0),CREDIT='Gearshift Garage / YouTube',ILL='Illustration';
/* backdrop: a softened photo, slow push */
function back(k,t,a,b,o={}){cam(t,a,b,1.0,1.045,W/2,o.cy||900);cover(k,o);if(o.dim){g.fillStyle=`rgba(18,20,23,${o.dim})`;g.fillRect(-60,-60,W+120,H+120)}flat()}
/* cut-out with its sticker edge; centre x,y, width in px. It drifts on its own layer, slower than the backdrop. */
function spr(k,x,y,width,t,a,b,o={}){const i=I[k];if(!i)return T('MISSING '+k,80,y,60,{c:RED});const p=seg(t,a,b),z=mix(1,o.z||1.03,p),s=width/i.width*z;g.save();g.globalAlpha=o.a??1;g.translate(x+mix(-1,1,p)*(o.d??9),y);g.rotate(o.r||0);g.shadowColor='rgba(0,0,0,.42)';g.shadowBlur=o.sb||46;g.shadowOffsetY=o.sy||24;g.imageSmoothingQuality='high';g.drawImage(i,-i.width*s/2,-i.height*s/2,i.width*s,i.height*s);g.restore()}
/* wheels stand on the floor: a soft contact shadow */
function floor(x,y,rw,rh=34){g.save();g.translate(x,y);g.scale(1,rh/rw);const q=g.createRadialGradient(0,0,0,0,0,rw);q.addColorStop(0,'rgba(0,0,0,.55)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,rw,0,7);g.fill();g.restore()}
/* the big words that stand behind the subject */
const big=(s,y,sz,c=INK,m=985,v=1.42)=>{g.save();g.translate(0,y);g.scale(1,v);g.shadowColor=c===WH?'rgba(0,0,0,.45)':'rgba(255,255,255,.55)';g.shadowBlur=26;T(s,W/2,0,sz,{w:900,al:'center',c,max:m,ls:-sz*.035});g.restore()};
function tag(s,x,y,o={}){const z=o.sz||46;g.save();g.font=`800 ${z}px Inter`;g.letterSpacing='0px';const ww=g.measureText(s).width;g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=18;g.shadowOffsetY=8;rr(x-ww/2-24,y-z*.78,ww+48,z*1.56,8,o.bg||WH);g.restore();T(s,x,y+2,z,{w:800,ls:0,al:'center',c:o.c||INK,max:960})}
const pop=(t,a,d=.24)=>eo(seg(t,a,a+d)),scaled=(x,y,s,f)=>{g.save();g.translate(x,y);g.scale(s,s);g.translate(-x,-y);f();g.restore()};
/* hand-drawn ring round a detail */
function ring(x,y,rx,ry,t,a,c=RED){const p=eo(seg(t,a,a+.35));if(p<=0)return;g.save();g.lineWidth=15;g.lineCap='round';g.strokeStyle=c;g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=12;g.beginPath();g.ellipse(x,y,rx,ry,-.12,-1.9,-1.9+6.6*p);g.stroke();g.restore()}
/* the padlock photo in layers: the shackle lifts out of the body when it opens. All layers are 888 px wide, the body starts 150 px down. */
function lock(x,y,width,open){const B=I.co_lkbody,K=I.co_lkshk,E=I.co_lkedge;if(!B||!K||!E)return T('MISSING lock',80,y,60,{c:RED});const s=width/888,up=open*150;g.save();g.translate(x-width/2,y-B.height*s/2);g.scale(s,s);g.imageSmoothingQuality='high';
 const clip=()=>{g.beginPath();g.rect(-60,-100,430,900);g.rect(370,-100,600,1100);g.clip()};
 g.save();clip();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=36;g.shadowOffsetY=14;g.drawImage(E,0,-up);g.restore();g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=44;g.shadowOffsetY=22;g.drawImage(B,0,0);g.restore();
 g.save();g.beginPath();g.rect(-60,-200,430,848+200);g.ellipse(235,798,72,34,0,0,7);g.rect(370,-200,600,1200);g.clip();g.drawImage(K,0,-up);g.restore();g.restore()}
/* a data line: grey track, amber fill up to p, bright packets while it moves */
function line(P,t,p,c=AMBER){const Q=u=>{const n=P.length-1,k=Math.min(n-1,Math.floor(u*n)),f=u*n-k;return[mix(P[k][0],P[k+1][0],f),mix(P[k][1],P[k+1][1],f)]};g.save();g.lineCap=g.lineJoin='round';const d=(q,lw,col)=>{g.lineWidth=lw;g.strokeStyle=col;g.beginPath();for(let u=0;u<=q+1e-6;u+=.02)g.lineTo(...Q(Math.min(u,1)));g.stroke()};d(1,24,'rgba(255,255,255,.95)');d(1,12,'#C4C8CC');if(p>0){d(p,14,c);for(let k=0;k<4;k++){const u=((t*.9+k/4)%1)*p,[x,y]=Q(u);g.beginPath();g.arc(x,y,13,0,7);g.fillStyle=WH;g.fill();g.beginPath();g.arc(x,y,8,0,7);g.fillStyle=c;g.fill()}}g.restore()}
/* the laptop photo with our own prompt on its screen */
const SCR=[.135,.012,.728,.492];
function laptop(x,y,width,t,a,b,txt,p,c=AMBER){const i=I.co_laptop;if(!i)return;const h=width*i.height/i.width;spr('co_laptop',x,y,width,t,a,b,{z:1,d:0});const X=x-width/2+SCR[0]*width,Y=y-h/2+SCR[1]*h+width*.012,ww=SCR[2]*width,hh=SCR[3]*h-width*.012;rr(X,Y,ww,hh,10,'#15181C');g.save();g.beginPath();g.rect(X,Y,ww,hh);g.clip();const z=ww*.088;let n=Math.floor(p*txt.join('').length);txt.forEach((s,k)=>{const q=s.slice(0,Math.max(0,n));n-=s.length;T(q,X+ww*.07,Y+hh*(.22+k*.2),z,{c:k==0?c:WH,w:700,ls:0,max:ww*.9})});g.restore()}
/* the video itself, as a card */
function card(x,y,width,t,o={}){const i=I.pg_yt;if(!i)return;const h=width*i.height/i.width;g.save();g.translate(x,y);g.rotate(o.r||0);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=50;g.shadowOffsetY=22;rr(-width/2-12,-h/2-12,width+24,h+24+width*.105,14,WH);g.shadowColor='transparent';g.imageSmoothingQuality='high';g.drawImage(i,-width/2,-h/2,width,h);T('I used AI to clone my trucks computer',-width/2+10,h/2+width*.052,width*.043,{w:700,ls:0,max:width-20});g.restore()}
/* 1: the hook */
function hook(t,a,b,cap){back('bg_garage',t,a,b,{fx:.4});big('AI FOOLED',330,214,INK);big('THIS TRUCK',610,196,AMBER);floor(540,1165,500);spr('co_truck',540,935,985,t,a,b,{z:1.02,d:10});
 if(cap){const q=pop(t,w(0,6));if(q>0)scaled(540,1375,mix(.86,1,q),()=>{g.globalAlpha=q;card(540,1375,560,t,{r:-.025});g.globalAlpha=1})}}
S(0,(t,a,b)=>{hook(t,a,b,1);src(t<w(0,6)?'2018 GMC Sierra Denali, file photo':'The real test: '+CREDIT,1690)});
/* 2: what the box is */
S(at(1),(t,a,b)=>{back('bg_road',t,a,b,{fx:.95});big('YOUR CAR',420,216,INK,985,1.8);floor(540,1235,470);spr('co_swift',540,930,980,t,a,b);key('HAS ONE TOO',1430,{sz:88})});
S(w(1,4),(t,a,b)=>{back('bg_bay',t,a,b);const p=ios(seg(t,a-.1,w(1,6)+.1));big('ENGINE',300,250);big('COMPUTER',600,200,AMBER);spr('co_boxA',540,mix(1120,960,p),mix(720,900,p),t,a,b,{r:mix(-.05,0,p)});if(t>w(1,6))key('RUNS THE ENGINE',1440,{sz:88});src('Example of a car computer',1640)});
/* 3: another truck's box, and the lock */
S(at(2),(t,a,b)=>{back('bg_garage',t,a,b,{fx:.1});const q=ios(seg(t,w(2,1),w(2,3))),r=eo(seg(t,w(2,3)-.32,w(2,3)+.15));big('SWAP IT',420,250,INK,985,1.8);if(q<1)spr('co_boxA',mix(540,-520,q),960,820,t,a,b,{r:-.12*q});if(r>0)spr('co_boxB',mix(1500,540,r),960,740,t,a,b,{r:.1*(1-r)});if(t>w(2,3))key('FROM ANOTHER TRUCK',1480,{sz:80,bg:AMBER});else key('TAKE IT OUT',1480,{sz:84});src(ILL,1640)});
S(w(2,7),(t,a,b)=>{back('bg_bay2',t,a,b,{fx:.7,dim:.12});big('NOT MY',300,250);big('COMPUTER',600,204);spr('co_boxB',540,1130,700,t,a,b,{d:4});const d=eo(seg(t,a,a+.3));lock(690,mix(1010,1050,d),390,1-d,t,a,b);if(t>w(2,10))key('MAY NOT START',1560,{sz:92,bg:RED});src(ILL,1690)});
/* 4: the test */
S(at(3),(t,a,b)=>{back('bg_garage',t,a,b,{fx:.9});big('AMERICA',430,250,INK,985,1.7);spr('co_usa',540,900,1000,t,a,b)});
S(w(3,1),(t,a,b)=>{back('bg_bay',t,a,b);big('A REAL TEST',380,170,INK,985,1.9);card(540,870,900,t,{r:mix(-.012,.006,seg(t,a,b))});third('Trevan','Gearshift Garage, America',t,a+.05,1400);src('10 November 2026, '+CREDIT,1650)});
S(w(3,7),(t,a,b)=>{back('bg_shop',t,a,b,{fx:.25});big('eBay',420,380,INK,985,1.3);spr('co_boxB',540,930,760,t,a,b);const p=pop(t,w(3,9));if(p>0)scaled(540,1400,mix(1.15,1,p),()=>key('USED, ABOUT $100',1390,{sz:92,bg:AMBER}));src(ILL,1735)});
/* 5: one steady scene that gains parts */
const A=[300,470],B=[780,1330],LP=[540,900];
function desk(t,a,b,o){back('bg_shop',t,a,b,{fx:.5});const L1=[[215,560],[215,900],[430,900]],L2=[[650,900],[880,900],[880,1190]];if(o.l1!=null)line(L1,t,o.l1,o.c);if(o.l2!=null)line(L2,t,o.l2,o.c);
 spr('co_boxA',A[0],A[1],430,t,a,b,{z:1,d:0});laptop(LP[0],LP[1],520,t,a,b,o.txt,o.tp??1,o.c||AMBER);if(o.glow>0){g.save();g.globalAlpha=o.glow;const q=g.createRadialGradient(B[0],B[1],40,B[0],B[1],330);q.addColorStop(0,'rgba(245,163,0,.95)');q.addColorStop(1,'rgba(245,163,0,0)');g.fillStyle=q;g.fillRect(B[0]-330,B[1]-330,660,660);g.restore()}spr('co_boxB',B[0],B[1],390,t,a,b,{z:1,d:0});tag('ORIGINAL',750,430,{sz:58});tag(o.glow>.5?'eBay COPY':'eBay BOX',330,1370,{sz:58,bg:o.glow>.5?AMBER:WH})}
S(w(3,12),(t,a,b)=>{desk(t,a,b,{l1:0,l2:0,txt:['> AI,','make this one','a copy of that'],tp:seg(t,a+.05,w(3,19))});src(ILL,1735)});
S(at(4),(t,a,b)=>{const cx=t>=w(4,3),st=t>=w(4,1);if(!cx){desk(t,a,b,{l1:.55*eo(seg(t,a,w(4,1)+.2)),l2:0,c:'#AEB4BA',txt:['> Claude','copying...',st?'stopped':''],glow:0});key(st?'CLAUDE: STOPPED HALFWAY':'CLAUDE TRIES',1580,{sz:st?66:84})}
 else{const c0=w(4,4),c1=w(4,K.copy)+.1,p=seg(t,c0,c1);desk(t,a,b,{l1:clamp(p*2),l2:clamp(p*2-1),txt:['> Codex','copying data',Math.round(p*100)+' %'],glow:seg(t,c1,c1+.25)});key(p<1?'CODEX KEEPS GOING':'COPIED',1580,{sz:p<1?78:120,bg:p<1?INK:AMBER})}src(cx?'921,966,132 tokens used, as shown in the video':ILL,1735)});
/* 6: the key, and the mistake */
S(at(5),(t,a,b)=>{cam(t,a,b,1.02,1.07,W/2,900);const i=I.ph_bay;if(i){const s=(H+40)/i.height;g.imageSmoothingQuality='high';g.drawImage(i,W/2-i.width*s*.5,-20,i.width*s,i.height*s)}flat();const p=ios(seg(t,a+.1,w(5,5)+.1));spr('co_boxB',540,mix(520,1010,p),mix(760,520,p),t,a,b,{r:mix(.06,-.04,p),d:4});key('THE COPY GOES IN',330,{sz:92,bg:AMBER});src('Illustration, engine of another car',1690)});
function dial(t,a,b,rpm,o={}){const i=I.ph_dial,n=I.co_needle;if(!i||!n)return;const s=o.s||1.95,hx=540,hy=o.y||880;cam(t,a,b,1.0,1.04,hx,hy);g.imageSmoothingQuality='high';g.fillStyle='#17191C';g.fillRect(-60,-60,W+120,H+120);g.drawImage(I.bg_shop,-60,-60,W+120,H+120);const D=1040;g.save();g.beginPath();g.arc(hx,hy,D/2,0,7);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=50;g.shadowOffsetY=24;g.fillStyle=WH;g.fill();g.restore();g.save();g.beginPath();g.arc(hx,hy,D/2-12,0,7);g.clip();const z=(D/2-12)/505;g.drawImage(i,hx-1007*z,hy-643*z,i.width*z,i.height*z);g.translate(hx,hy);g.rotate(rpm*22.8*Math.PI/180);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=10;g.shadowOffsetY=8;g.drawImage(n,-1007*z,-643*z,i.width*z,i.height*z);g.restore();flat()}
S(w(5,5),(t,a,b)=>{dial(t,a,b,.05*Math.sin(t*60)*Math.exp(-(t-w(5,7))*7)*(t>w(5,7)?1:0));spr('co_key',560,1370,620,t,a,b,{r:mix(-.35,.35,ios(seg(t,w(5,7)-.12,w(5,7)+.12))),z:1,d:0});t>w(5,K.fail)?key('DOES NOT START',250,{sz:92,bg:RED}):key('TURNS THE KEY',250,{sz:92});src(ILL,1690)});
S(w(5,K.oops),(t,a,b)=>{back('bg_garage',t,a,b,{fx:.85});big('OOPS!',390,370,RED);spr('co_batt',540,1010,900,t,a,b,{z:1.02,d:3});ring(222,868,135,135,t,w(5,K.batt),RED);if(t>w(5,K.conn))key('BATTERY NOT CONNECTED',1540,{sz:72,bg:RED});src('Example battery',1690)});
/* 7: it starts */
S(at(6),(t,a,b)=>{back('bg_bay',t,a,b);big('TRY AGAIN',400,200,INK,985,1.8);spr('co_batt',400,980,620,t,a,b,{z:1.02,d:3});const tk=w(6,2);tag('CONNECTED',400,1390,{sz:60,bg:AMBER});if(t>tk)spr('co_key',760,820,520,t,a,b,{r:mix(-.35,.5,ios(seg(t,w(6,K.key2)-.1,w(6,K.key2)+.15))),z:1,d:0});src(ILL,1640)});
S(w(6,K.run),(t,a,b)=>{const h=w(6,K.on),p=t-h,r=p<0?0:.72+1.25*Math.exp(-p*2.6)*Math.min(1,p*9)-.72*Math.exp(-p*14)+.018*Math.sin(t*37);dial(t,a,b,r);if(p>=0)scaled(540,1500,mix(1.18,1,pop(t,h,.16)),()=>key('IT STARTED!',1530,{sz:140,bg:AMBER}));else key('AND...',1530,{sz:110});src(ILL,1700)});
S(w(6,K.own),(t,a,b)=>{back('bg_bay2',t,a,b);big('MY OWN',300,250);big('COMPUTER',600,204,AMBER);spr('co_boxA',262,930,400,t,a,b,{d:-5});spr('co_boxB',828,930,390,t,a,b,{d:5});T('=',545,930,190,{w:900,al:'center',c:INK,sh:0});tag('ORIGINAL',262,1160,{sz:54});tag('COPY',828,1160,{sz:54,bg:AMBER});lock(545,1330,215,eo(seg(t,w(6,K.ownw),w(6,K.ownw)+.25)));key('THE TRUCK ACCEPTS IT',1575,{sz:76});src(ILL,1700)});
/* 8: the limit */
S(at(7),(t,a,b)=>{cam(t,a,b,1.0,1.04,W/2,900);const i=I.ph_street;if(i){const s=(H+60)/i.height;g.drawImage(i,W/2-i.width*s*.5,-30,i.width*s,i.height*s)}flat();const np=t>=w(7,K.proof);big(np?'NOT':'CAN',310,270,WH);big(np?'PROVEN':'THIEVES?',640,np?270:220,np?AMBER:WH);floor(540,1240,500,40);spr('co_street',540,1010,985,t,a,b,{z:1.02});if(np&&t>w(7,K.proofw))key('THE VIDEO DOES NOT SHOW THAT',1480,{sz:58});src('File photo, another truck',1690)});
S(w(7,K.why),(t,a,b)=>{back('bg_shop',t,a,b,{fx:.3});big('TREVAN HAD',340,190,INK,985,1.7);const k=pop(t,w(7,K.key)),o=pop(t,w(7,K.orig));spr('co_key',540,680,620,t,a,b,{z:1,d:0,r:.05});if(k>0)tag('THE KEY',540,935,{sz:72,bg:AMBER});if(o>0){spr('co_boxA',540,1220,mix(560,640,o),t,a,b,{z:1,d:0,a:o});tag('THE ORIGINAL COMPUTER',540,1500,{sz:62,bg:AMBER})}else key('HIS OWN TRUCK',1300,{sz:92});src(ILL,1690)});
/* 9: the thought, and back to the start */
S(at(8),(t,a,b)=>{cam(t,a,b,1.0,1.045,W/2,900);const i=I.ph_ranch;if(i){const s=(H+60)/i.height;g.imageSmoothingQuality='high';g.drawImage(i,-i.width*s*.04,-30,i.width*s,i.height*s)}flat();key('TODAY: A TRUCK',420,{sz:104});src('2018 GMC Sierra Denali, file photo',1690)});
S(w(8,6),(t,a,b)=>{hook(t,a,b,0);key('TOMORROW: ?',1430,{sz:124})});
/* Subscribe strip: silent, no sound cue exists for it */
function subscribe(t,a,b){if(t<a||t>b)return;const y=mix(150,0,Math.min(eo(seg(t,a,a+.3)),eo(seg(b-t,0,.25)))),on=t>a+1.25,pr=t>a+1.12&&t<a+1.34?.965:1;g.save();flat();g.beginPath();g.rect(0,0,W,1680);g.clip();g.translate(W/2,1560+y*1.6);g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=26;g.shadowOffsetY=10;rr(-460,-66,920,132,14,WH);g.shadowColor='transparent';T(CHANNEL,-420,2,46,{w:800,max:440});g.translate(255,0);g.scale(pr,pr);rr(-170,-42,340,84,42,on?'#E4E5E7':RED);T(on?'Subscribed':'Subscribe',0,2,40,{c:on?INK:WH,w:700,al:'center'});g.restore();
 const q=ios(seg(t,a+.45,a+1.05)),x=mix(1010,850,q),yy=mix(1700,1582,q);if(t<b-.35){g.save();g.setTransform(1.9,0,0,1.9,x,yy);g.beginPath();[[0,0],[0,25],[6,19.5],[10.2,28.5],[14.4,26.6],[10.3,17.8],[18,17.2]].forEach(([u,v])=>g.lineTo(u,v));g.closePath();g.fillStyle='#111';g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.fill();g.restore()}}
const CHANNEL='Uncovered Telugu',SUB=[w(3,7)+.3,w(3,7)+2.9];
window.CUTS=SHOTS.map(s=>s[0]);window.CUES={key:w(5,7),fail:w(5,K.fail),key2:w(6,K.key2),start:w(6,K.on),stop:w(5,K.oops)};
window.renderFrame=t=>{flat();g.globalAlpha=1;g.fillStyle='#E9E9E7';g.fillRect(0,0,W,H);let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0]-1e-4)i++;g.save();SHOTS[i][1](t,SHOTS[i][0],SHOTS[i+1]?SHOTS[i+1][0]:TL.T);g.restore();subscribe(t,...SUB);finish(t)};
