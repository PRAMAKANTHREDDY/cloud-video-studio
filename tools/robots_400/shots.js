/* The edit. TL.L = start of each spoken line, TL.W[l][n] = start of word n in line l. */
const w=(l,n)=>TL.W[l][n]-.04,at=(l,s=0)=>TL.L[l]+s-.04;
const SHOTS=[];const S=(t0,f)=>SHOTS.push([t0,f]);
const flat=()=>g.setTransform(1,0,0,1,0,0),tag=(s,y=1640)=>src(s,y),FIG='Source: Figure';
/* a still from Figure's lab film: x0,y0 = top left of the part shown, h = its height, in pixels of the still. Returns nothing; P() maps a point of the still to the screen. */
let V={x:0,y:0,s:1};const P=(x,y)=>[(x-V.x)*V.s,(y-V.y)*V.s];
function still(k,x0,y0,h=1079){const i=I[k];if(!i)return T('MISSING '+k,80,500,60,{c:RED});const s=H/h;V={x:x0,y:y0,s};g.imageSmoothingQuality='high';g.drawImage(i,-x0*s,-y0*s,i.width*s,i.height*s)}
function full(k,t,a,b,x0,y0=0,h=1079,z0=1.015,z1=1.06,cy=H*.45){cam(t,a,b,z0,z1,W/2,cy);still(k,x0,y0,h)}
/* a real page over a pale blurred still; hl = [[x,y,w,h in page px],t], page px = CSS px of a 640 wide page */
function page(k,bg,t,a,b,o={}){cam(t,a,b,1,1.035,W/2,o.y||800);cover('bg_'+bg);if(o.co){flat();robot(o.co,t,a,b,o.cw);cam(t,a,b,1,1.035,W/2,o.y||800)}const i=I[k],ph=i.height/1.5;ev(k,W/2,o.y||800,o.w||990,t,{dark:o.dark??true,c:o.c,hl:(o.hl||[]).map(([r,t0,d])=>[r[0]/640,(r[1]-2)/ph,r[2]/640,(r[3]+5)/ph,t0,d||.35])});flat()}
/* a robot cut out of the lab film, standing in front of the blurred lab: its own slower drift gives the depth */
function robot(k,t,a,b,w=860){const i=I[k];if(!i)return T('MISSING '+k,80,1300,60,{c:RED});const p=seg(t,a,b),s=w/i.width*mix(1,1.05,p),hh=i.height*s;g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=50;g.shadowOffsetX=14;g.imageSmoothingQuality='high';g.drawImage(i,W/2-w*mix(1,1.05,p)/2+mix(-14,14,p),H-hh+12,i.width*s,hh);g.restore()}
const mode=(m,f)=>{g.save();g.globalCompositeOperation=m;f();g.restore()};
function dot(x,y,c,r=15,p=1){if(p<=0)return;g.save();g.globalAlpha=Math.min(1,p*1.5);g.beginPath();g.arc(x,y,r*(2-p),0,7);g.fillStyle=WH;g.fill();g.beginPath();g.arc(x,y,r*(2-p)*.68,0,7);g.fillStyle=c;g.fill();g.restore()}
/* a signal running from A to B: thin steady line plus a bright packet */
function wire(A,B,t,t0,c,back,d=.55){const p=eo(seg(t,t0,t0+d));if(p<=0)return;const [s,e]=back?[B,A]:[A,B],mx=(s[0]+e[0])/2,my=Math.min(s[1],e[1])+Math.abs(s[1]-e[1])*.35,q=u=>{const v=1-u;return[v*v*s[0]+2*v*u*mx+u*u*e[0],v*v*s[1]+2*v*u*my+u*u*e[1]]};g.save();g.lineCap='round';for(const [lw,col] of [[9,'rgba(255,255,255,.85)'],[4.5,c]]){g.lineWidth=lw;g.strokeStyle=col;g.beginPath();for(let u=0;u<=p+.001;u+=.05)g.lineTo(...q(Math.min(u,p)));g.stroke()}
 const f=((t-t0)*.9)%1;if(p>=1){const [x,y]=q(f);dot(x,y,c,13)}g.restore()}
/* 1: the hook */
const num=n=>String(n).padStart(4,'0'),PRE=typeof CLIP=='undefined'?0:CLIP.pre;
/* the lab film itself: frame n of the piece, last frame held if the shot runs over */
function film(k,n){for(n=Math.max(0,n);n>0&&!I[k+'_'+num(n)];n--);const i=I[k+'_'+num(n)];if(!i)return false;const s=H/1080;g.imageSmoothingQuality='high';g.drawImage(i,(W-i.width*s)/2,0,i.width*s,i.height*s);return true}
function hook(t,a,b,cap){cam(t,a,b,1.012,cap?1.03:1.012,W/2,H*.4);const fn=Math.round((t-a)*30)+(cap?PRE:0),mv=film('hk',fn);if(!mv)still('fg_plate',648,0);const n='400';g.save();g.font='900 430px Inter';g.letterSpacing='-20px';g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=BLUE;g.fillText(n,W/2-48,505);g.restore();if(mv)film('hf',fn);else still('fg_plate_front',648,0);flat();if(cap)key('WASHING DISHES, NON-STOP',1500,{sz:70});tag(FIG)}
S(0,(t,a,b)=>hook(t,a,b,1));
S(w(0,9),(t,a,b)=>{cam(t,a,b,1.012,1.03);if(!film('bw',Math.round((t-a)*30)))still('fg_bowl',480,0);flat();key('NOT THE REAL STORY',1500,{sz:84,bg:BLUE});tag(FIG)});
/* 2: who and when */
S(at(1),(t,a,b)=>{full('fg_wall',t,a,b,322);flat();third('Figure','Robot company, America',t,a-.12,1400);tag(FIG)});
S(w(1,7),(t,a,b)=>{page('pg_hero','wall',t,a,b,{y:800,hl:[[[19,503,135,19],w(1,8)]]});key('22 DECEMBER 2026',1440,{sz:84})});
S(w(1,11),(t,a,b)=>{page('pg_loop','plate',t,a,b,{y:760,hl:[[[106,29,317,29],a+.05],[[295,68,171,29],a+.6]]});key('400 ROBOTS, NON-STOP',1330,{sz:80})});
/* 3: one steady scene that gains parts */
const RB=[[513,262],[536,306],[571,366],[604,432],[652,500],[689,575],[766,690],[648,264],[690,292],[737,335],[776,355],[882,440],[376,252],[368,300],[352,352],[770,262],[830,378]],BAD=[4,11,14,6,2],AIB=[540,470];
function aibox(t,t0,s,c=INK){const p=eo(seg(t,t0,t0+.3));if(p<=0)return;g.save();g.translate(AIB[0],AIB[1]);g.scale(mix(.8,1,p),mix(.8,1,p));g.globalAlpha=p;g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=40;g.shadowOffsetY=16;rr(-215,-112,430,224,16,c);g.shadowColor='transparent';T('AI',0,-20,132,{c:WH,w:900,al:'center'});T(s,0,72,36,{c:WH,w:600,ls:0,al:'center',max:380});g.restore()}
function lab(t,a,b){full('fg_wall',t,a,b,322,0,1079,1.0,1.05);const Q=RB.map(r=>P(...r));return Q}
const lineEnd=()=>[AIB[0],AIB[1]+112];
S(at(2),(t,a,b)=>{const Q=lab(t,a,b);const tu=w(2,10);
 if(t>tu)BAD.forEach((n,k)=>wire(Q[n],lineEnd(),t,tu+k*.1,RED,false));
 BAD.forEach((n,k)=>dot(Q[n][0],Q[n][1],RED,24,eo(seg(t,w(2,4)+k*.13,w(2,4)+k*.13+.25))));
 aibox(t,w(2,12),'learns from every mistake');flat();
 if(t<w(2,4))key('WASH, LOAD, REPEAT',1500,{sz:80});else if(t<w(2,7))key('MISTAKES HAPPEN',1500,{sz:84,bg:RED});else key('EVERY 5 MINUTES',1500,{sz:92});tag('Illustration on Figure\u2019s lab photo')});
/* 4a: the lesson goes back. The silent subscribe strip sits over this part, the middle of the video. */
S(at(3),(t,a,b)=>{page('pg_loop','rows',t,a,b,{y:600,co:'co_bowl',cw:840,hl:[[[29,186,81,29],a+.15,.2],[[304,147,225,29],a-.1,.3],[[361,226,245,29],a+1.0],[[29,265,273,29],a+1.35]]})});
S(w(3,6),(t,a,b)=>{const Q=lab(t,a,b),td=w(3,10);Q.forEach((q,n)=>wire(q,lineEnd(),t,td+n*.045,BLUE,true));
 Q.forEach((q,n)=>{const on=seg(t,td+.4+n*.045,td+.6+n*.045),bad=BAD.includes(n);if(on>0)dot(q[0],q[1],BLUE,24,on);else if(bad)dot(q[0],q[1],RED,24)});
 aibox(t,a-1,t<td?'finds what went wrong':'sends the fix to all 400',t<td?INK:BLUE);flat();if(t>td)key('UPDATE TO ALL 400',1330,{sz:84,bg:BLUE});else key('AI FINDS THE MISTAKE',1330,{sz:78})});
/* 4b: one plate */
S(w(3,16),(t,a,b)=>{full('fg_bend',t,a,b,195);const p=t-w(3,19);let y=1215,r=-.12;if(p>0){y+=1500*p*p*1.5;r+=p*2.6}const i=I.co_plate;if(i){const s=400/i.width;g.save();g.translate(800,y);g.rotate(r);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=34;g.shadowOffsetY=20;g.drawImage(i,-200,-i.height*s/2,400,i.height*s);g.restore()}flat();
 key('1 ROBOT DROPS A PLATE',300,{sz:74,bg:p>0?RED:INK});tag('Example, on Figure\u2019s lab photo')});
const RW=[[515,788],[787,800],[455,952],[770,930],[527,698],[738,703],[525,640],[713,638],[380,638],[563,595],[705,595],[867,596],[895,643],[463,540],[570,530],[590,500],[685,540],[800,535],[900,545]];
S(w(3,21),(t,a,b)=>{full('fg_rows',t,a,b,337,0,1079,1.0,1.05);const Q=RW.map(r=>P(...r)),sw=eo(seg(t,a+.15,w(3,28)));mode('multiply',()=>{const y=mix(H,560,sw),q=g.createLinearGradient(0,y-160,0,y+60);q.addColorStop(0,'rgba(20,99,255,0)');q.addColorStop(1,'rgba(90,150,255,.62)');g.fillStyle=q;g.fillRect(-60,y-160,W+120,H)});
 Q.forEach((q,n)=>{if(n==3)return dot(q[0],q[1],RED,30);const on=q[1]>mix(H,560,sw)?1:0;if(on)dot(q[0],q[1],BLUE,n<4?26:18)});flat();key('1 MISTAKE',250,{sz:96,bg:RED});if(t>w(3,22))key('399 LEARN FROM IT',415,{sz:96,bg:BLUE});tag('Example, on Figure\u2019s lab photo')});
/* 5: the comparison */
S(at(4),(t,a,b)=>{const m=960,two=t>=w(4,11);g.save();g.beginPath();g.rect(0,0,W,two?m:H);g.clip();cam(t,a,b,1.0,1.05,W/2,two?480:900);if(two)photoFit('ph_wash2',0,0,W,m,{fx:.62,fy:.4});else photoFit('ph_wash1',0,0,W,H,{fx:.5,fy:.5});flat();g.restore();
 if(two){g.save();g.beginPath();g.rect(0,m,W,m);g.clip();cam(t,a,b,1.0,1.05,W/2,1440);const i=I.fg_rows,s=W/860;g.imageSmoothingQuality='high';g.drawImage(i,-200*s,m-312*s,i.width*s,i.height*s);flat();g.restore();g.fillStyle=WH;g.fillRect(0,m-6,W,12)}
 if(two)key('1 PERSON = 1 DAY',800,{sz:88});else{key('1 DAY OF WORK',1400,{sz:88});if(t>w(4,6))key('= 1 DAY OF PRACTICE',1550,{sz:88,bg:BLUE})}if(two){if(t<w(4,18))key('400 ROBOTS, 1 DAY',1640,{sz:84});else{const p=eo(seg(t,w(4,18),w(4,18)+.16));g.save();g.translate(W/2,1600);g.scale(mix(1.25,1,p),mix(1.25,1,p));g.translate(-W/2,-1600);key('400 DAYS',1600,{sz:170,bg:BLUE});g.restore()}}});
function photoFit(k,x,y,ww,hh,o={}){const i=I[k];if(!i)return T('MISSING '+k,80,y+300,60,{c:RED});const s=Math.max((ww+50)/i.width,(hh+50)/i.height)*(o.z||1),a=i.width*s,b=i.height*s;g.imageSmoothingQuality='high';g.drawImage(i,x+(ww-a)*(o.fx??.5),y+(hh-b)*(o.fy??.5),a,b)}
/* 6: the catch */
S(at(5),(t,a,b)=>{cam(t,a,b,1.0,1.045);photoFit('fg_home',0,0,W,H,{fx:.12,fy:.4});flat();if(t<w(5,6))key('IN OUR HOMES TOMORROW?',1500,{sz:72});else key('NO',1480,{sz:190,bg:RED});tag(FIG,1680)});
S(w(5,7),(t,a,b)=>{page('pg_56','home',t,a,b,{y:650,co:'co_home',cw:880,hl:[[[222,186,216,29],w(5,12)]]});key('NEW HOMES TEST',255,{sz:84});tag('Other chores: tidying, towels, beds. Not dishes',1640)});
S(w(5,14),(t,a,b)=>{cam(t,a,b,1,1.03);cover('bg_home');rr(90,330,900,1010,18,WH);const n=Math.round(56*eo(seg(t,a,w(5,17))));for(let k=0;k<100;k++){const x=150+(k%10)*79,y=390+Math.floor(k/10)*79;rr(x,y,66,66,8,k<n?BLUE:'#D9DCE0')}T(n+' of 100',W/2,1258,120,{w:900,al:'center'});flat();key('FINISHED THE JOB',1440,{sz:84});tag('Other chores: tidying, towels, beds. Not dishes',1580)});
/* 7 */
S(at(6),(t,a,b)=>{page('pg_tt','bowl',t,a,b,{dark:false,y:610,co:'co_bowl',cw:800,hl:[[[181,212,390,38],w(6,2),.4],[[14,259,82,38],w(6,2)+.4,.2]]});key('DISHWASHING SCORE: ?',255,{sz:80});if(t>w(6,6))key('NOT PUBLISHED YET',960,{sz:88,bg:RED})});
/* smaller copies of the hall, so the far tiles stay calm instead of shimmering */
const MIP=[];function mip(n){if(!MIP.length){let c=I.fg_rows;MIP.push(c);for(let k=0;k<3;k++){const o=new OffscreenCanvas(c.width>>1,c.height>>1),x=o.getContext('2d');x.imageSmoothingQuality='high';x.filter='blur(.5px)';x.drawImage(c,0,0,o.width,o.height);MIP.push(o);c=o}}return MIP[Math.max(0,Math.min(3,Math.round(Math.log2(n/1.6))))]}
/* 8: the plan, and back to the start */
S(at(7),(t,a,b)=>{page('pg_mill','rows',t,a,b,{y:760,hl:[[[116,226,261,29],w(7,3)]]});key('THE REAL PLAN',1330,{sz:88})});
S(w(7,5),(t,a,b)=>{const p=ios(seg(t,a,b-.1)),n=Math.exp(mix(0,Math.log(5.6),p)),i=mip(n),cw=W/n,ch=H/n,sx=337*i.width/I.fg_rows.width,sw=607*i.width/I.fg_rows.width,sh=1079*i.width/I.fg_rows.width;g.fillStyle='#DDE0E3';g.fillRect(0,0,W,H);g.imageSmoothingQuality=n>2.5?'medium':'high';const R=Math.ceil(n/2)+1;for(let r=-R;r<=R;r++)for(let c=-R;c<=R;c++){const x=W/2+(c-.5)*cw,y=H*.5+(r-.5)*ch;if(x>W||y>H||x+cw<0||y+ch<0)continue;const gp=n>1.02?Math.min(5,cw*.012):0;g.drawImage(i,sx,0,sw,sh,x+gp,y+gp,cw-2*gp,ch-2*gp)}key(t<w(7,7)?'MILLIONS OF ROBOTS':'EACH TEACHES THE REST',1500,{sz:78,bg:BLUE});tag('Illustration, made from Figure\u2019s lab photo')});
S(w(7,13),(t,a,b)=>{full('fg_bowl',t,a,b,480);flat();key('TODAY: DISHES',1500,{sz:92});tag(FIG)});
S(w(7,16),(t,a,b)=>{hook(t,a,b,0);key('TOMORROW: ?',1500,{sz:104,bg:BLUE})});
/* Subscribe strip: silent, no sound cue exists for it */
function subscribe(t,a,b){if(t<a||t>b)return;const y=mix(150,0,Math.min(eo(seg(t,a,a+.3)),eo(seg(b-t,0,.25)))),on=t>a+1.25,pr=t>a+1.12&&t<a+1.34?.965:1;g.save();flat();g.beginPath();g.rect(0,0,W,1680);g.clip();g.translate(W/2,1560+y*1.6);g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=26;g.shadowOffsetY=10;rr(-460,-66,920,132,14,WH);g.shadowColor='transparent';T(CHANNEL,-420,2,46,{w:800,max:440});g.translate(255,0);g.scale(pr,pr);rr(-170,-42,340,84,42,on?'#E4E5E7':RED);T(on?'Subscribed':'Subscribe',0,2,40,{c:on?INK:WH,w:700,al:'center'});g.restore();
 const q=ios(seg(t,a+.45,a+1.05)),x=mix(1010,850,q),yy=mix(1700,1582,q);if(t<b-.35){g.save();g.setTransform(1.9,0,0,1.9,x,yy);g.beginPath();[[0,0],[0,25],[6,19.5],[10.2,28.5],[14.4,26.6],[10.3,17.8],[18,17.2]].forEach(([u,v])=>g.lineTo(u,v));g.closePath();g.fillStyle='#111';g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.fill();g.restore()}}
const CHANNEL='Uncovered Telugu',SUB=[at(3,.25),at(3,3.0)];
window.CUTS=SHOTS.map(s=>s[0]);window.CUES={clink:w(3,19)+.62,hit:w(4,18)};
window.renderFrame=t=>{flat();g.globalAlpha=1;g.fillStyle='#E9E9E7';g.fillRect(0,0,W,H);let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0]-1e-4)i++;g.save();SHOTS[i][1](t,SHOTS[i][0],SHOTS[i+1]?SHOTS[i+1][0]:TL.T);g.restore();subscribe(t,...SUB);finish(t)};
