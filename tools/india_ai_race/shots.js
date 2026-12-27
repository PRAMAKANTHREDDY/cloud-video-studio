/* The edit. TL.L = start of each spoken line, TL.W[l][n] = start of word n in line l. Saffron (BLUE in scene.html) only ever means India. */
const w=(l,n)=>TL.W[l][n]-.04,at=(l,s=0)=>TL.L[l]+s-.04,SAF=BLUE;
const SHOTS=[];const S=(t0,f)=>SHOTS.push([t0,f]);
const flat=()=>g.setTransform(1,0,0,1,0,0),tag=(s,y=1610)=>src(s,y);
const pop=(t,t0,d=.2)=>eo(seg(t,t0,t0+d));
function full(k,t,a,b,o={}){cam(t,a,b,o.z0||1.012,o.z1||1.055,W/2,o.cy||H*.45);cover(k,o);flat()}
function shade(y0,y1,a=.55){const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,'rgba(18,20,23,0)');q.addColorStop(1,`rgba(18,20,23,${a})`);g.fillStyle=q;g.fillRect(0,Math.min(y0,y1),W,Math.abs(y1-y0))}
function big(s,y,sz,c,t,t0,o={}){const p=t0==null?1:pop(t,t0,.18);if(p<=0)return;g.save();g.translate(W/2,y);g.scale(mix(1.18,1,p),mix(1.18,1,p));g.globalAlpha=p;T(s,0,0,sz,{c,w:900,al:'center',max:o.max||910,sh:o.sh});g.restore()}
/* a clipping: the true headline, typeset. words marked by index. Always tagged as retyped. */
/* the real article page (site header and headline; the empty ad slot is closed up), with the spoken words marked. mk: [x,y,w,h as shares of the page width, start] */
function page(t,a,b,o){const i=I[o.k],w0=930,h=i.height*w0/i.width,y0=o.y||760;cam(t,a,b,1,1.035,W/2,y0);cover('bg_'+o.bg);g.save();g.translate(W/2,y0);g.rotate(-.012);g.shadowColor='rgba(0,0,0,.42)';g.shadowBlur=46;g.shadowOffsetY=22;rr(-w0/2,-h/2,w0,h,4,WH);g.shadowColor='transparent';g.imageSmoothingQuality='high';g.drawImage(i,-w0/2,-h/2,w0,h);
 g.globalCompositeOperation='multiply';g.fillStyle='rgba(226,87,11,.45)';for(const [x,y,w,hh,t0] of o.mk){const e=eo(seg(t,t0,t0+.25));if(e>0)g.fillRect(-w0/2+x*w0-6,-h/2+y*w0-2,(w*w0+12)*e,hh*w0+4)}g.restore();flat();tag(o.tag,y0+h/2+90)}
function clip(t,a,b,o){cam(t,a,b,1,1.035,W/2,o.y||760);cover('bg_'+o.bg);flat();g.save();cam(t,a,b,1,1.03,W/2,o.y||760);g.translate(W/2,o.y||760);g.rotate(o.r??-.012);
 const w0=920,sz=o.sz||84,lh=sz*1.16;g.font=`800 ${sz}px PF`;const ws=o.h.split(' '),L=[[]];let x=0;const sp=g.measureText(' ').width;ws.forEach((q,i)=>{const m=g.measureText(q).width;if(x+m>w0-120){L.push([]);x=0}L[L.length-1].push([q,x,m,i]);x+=m+sp});
 const h=250+L.length*lh+(o.sub?96:0);g.shadowColor='rgba(0,0,0,.42)';g.shadowBlur=46;g.shadowOffsetY=22;rr(-w0/2,-h/2,w0,h,4,'#FBFAF6');g.shadowColor='transparent';
 const X=-w0/2+60;let y=-h/2+74;T(o.out,X,y,40,{w:800,c:INK,max:560});g.font='600 32px Inter';T(o.date,w0/2-60,y,32,{w:600,c:'#5B6068',al:'right',ls:0});g.fillStyle=INK;g.fillRect(X,y+40,w0-120,4);y+=88+lh/2;
 for(const l of L){for(const [q,x,m,i] of l){const k=o.mk.findIndex(z=>i>=z[0]&&i<=z[1]);if(k>=0){const z=o.mk[k],n=z[1]-z[0]+1,t0=z[2]+(i-z[0])*.32/n,e=eo(seg(t,t0,t0+.2));if(e>0){const nx=l.find(v=>v[3]==i+1),j=nx&&i<z[1]?sp+2:8;g.fillStyle=o.mc||'rgba(226,87,11,.40)';g.fillRect(X+x-6,y-lh*.44,(m+j)*e,lh*.86)}}g.font=`800 ${sz}px PF`;g.textAlign='left';g.textBaseline='middle';g.fillStyle=INK;g.fillText(q,X+x,y)}y+=lh}
 if(o.sub){T(o.sub,X,y+18,34,{w:500,c:'#3A3F46',ls:0,max:w0-120})}
 g.restore();flat();tag('Headline, retyped from '+o.out,o.ty||(o.y||760)+h/2+90)}
/* 1 the hook: the phone in front, the claim behind it */
function phone(t,a,b,body){cam(t,a,b,1.012,1.05,W/2,H*.5);cover('bg_street');body&&body();const i=I.co_hand;if(i){const s=HP.w/i.width;g.imageSmoothingQuality='high';g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=40;g.shadowOffsetY=14;g.drawImage(i,HP.x,HP.y,HP.w,i.height*s);g.shadowColor='transparent';const [sx,sy,sw,sh]=HP.scr;screen(HP.x+sx*s,HP.y+sy*s,sw*s,sh*s,t,a)}flat()}
const HP={w:1044,x:-149,y:582,scr:[368,114,318,564]};
let SCR='gpt';
function logo(k,x,y,s){const i=I['lg_'+k];if(!i)return T('MISSING '+k,x,y,30,{c:RED});const q=s/Math.max(i.width,i.height);g.imageSmoothingQuality='high';g.drawImage(i,x-i.width*q/2,y-i.height*q/2,i.width*q,i.height*q)}
function screen(x,y,ww,hh,t,a){g.save();g.beginPath();g.roundRect(x,y,ww,hh,6);g.clip();g.fillStyle='#FFFFFF';g.fillRect(x,y,ww,hh);const cx=x+ww/2;
 if(SCR=='gpt'){logo('openai',cx,y+hh*.36,ww*.42);T('ChatGPT',cx,y+hh*.60,ww*.17,{w:700,al:'center'})}
 else if(SCR=='empty'){g.setLineDash([16,12]);g.lineWidth=5;g.strokeStyle=SAF;g.beginPath();g.roundRect(cx-ww*.25,y+hh*.24,ww*.5,ww*.5,30);g.stroke();g.setLineDash([]);T('?',cx,y+hh*.24+ww*.26,ww*.34,{c:SAF,w:900,al:'center'});T('INDIA AI',cx,y+hh*.62,ww*.13,{w:800,al:'center'})}
 else{[['openai','ChatGPT'],['claude','Claude'],['gemini','Gemini'],['deepseek','DeepSeek'],['qwen','Qwen'],['kimi','Kimi']].forEach(([k,n],j)=>{const X=x+ww*(.29+.42*(j%2)),Y=y+hh*(.17+.28*(j>>1));logo(k,X,Y,ww*.2);T(n,X,Y+ww*.19,ww*.075,{w:700,al:'center',ls:0})})}
 g.restore()}
S(0,(t,a,b)=>{SCR='gpt';phone(t,a,b,()=>{T('#1',W/2,400,600,{c:SAF,w:900,al:'center',max:1000})});key('INDIA, NOT AMERICA',1430,{sz:80,bg:INK});tag('ChatGPT weekly users, September 2026',1560)});
S(w(0,5),(t,a,b)=>page(t,a,b,{k:'pg_fpj',bg:'street',y:800,tag:'freepressjournal.in, 22 December 2026',mk:[[0.0298,0.3055,0.1339,0.0702,w(0,7)],[0.4919,0.3055,0.4766,0.0702,w(0,7)+.25],[0.0298,0.3821,0.1872,0.0702,w(0,7)+.5]]}));
S(w(0,9),(t,a,b)=>{SCR='empty';phone(t,a,b,()=>{T('INDIA',W/2,420,330,{c:SAF,w:900,al:'center',max:980})});key('OUR OWN AI: WHERE?',1430,{sz:84,bg:SAF})});
/* 2 */
function cut(k,x,y,ww,o={}){const i=I[k];if(!i)return T('MISSING '+k,80,y,60,{c:RED});const h=i.height*ww/i.width;g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=44;g.shadowOffsetY=16;g.imageSmoothingQuality='high';g.drawImage(i,x-ww/2,y-h,ww,h);g.restore()}
S(at(1),(t,a,b)=>{cam(t,a,b,1,1.03,W/2,H*.5);cover('bg_google');T('OpenAI',W/2,440,300,{w:900,al:'center',max:900});g.save();const p=(t-a)*6;g.translate(0,-p);cut('co_altman',560,1990,1440);g.restore();flat();third('Sam Altman','CEO, OpenAI. They made ChatGPT',t,a-.2,1520)});
S(w(1,5),(t,a,b)=>paper(t,a,b,0));
S(w(1,18),(t,a,b)=>paper(t,a,b,1));
const AU=['Ashish Vaswani','Noam Shazeer','Niki Parmar','Jakob Uszkoreit','Llion Jones','Aidan N. Gomez','Łukasz Kaiser','Illia Polosukhin'];
function paper(t,a,b,two){cam(t,a,b,1,1.03,W/2,800);cover('bg_google');g.save();g.translate(W/2,two?800:760);g.rotate(two?0:.01);g.shadowColor='rgba(0,0,0,.42)';g.shadowBlur=46;g.shadowOffsetY=22;const h=two?1180:1120;rr(-470,-h/2,940,h,4,'#FCFBF8');g.shadowColor='transparent';let y=-h/2+(two?130:170);
 if(!two){const e=eo(seg(t,w(1,9)-.1,w(1,9)+.35));g.font='800 82px PF';const m=g.measureText('Attention Is All You Need').width,z=Math.min(1,820/m)*82;g.fillStyle='rgba(18,20,23,.16)';g.fillRect(-420,y-58,840*e,116);T('Attention Is All You Need',0,y,z,{w:800,al:'center'});}
 g.save();if(!two){g.font='800 70px PF'}g.restore();
 if(!two){T('Research paper, 2017',0,y+110,40,{w:600,c:'#5B6068',al:'center',ls:0});logo('google',0,y+260,150);{const f=eo(seg(t,w(1,10)-.05,w(1,10)+.4));g.fillStyle=SAF;g.globalAlpha=.42;g.fillRect(-365,y+388,730*f,100);g.globalAlpha=1}T('The TRANSFORMER',0,y+440,72,{w:900,al:'center'});T('The T in ChatGPT',0,y+530,46,{w:600,c:'#3A3F46',al:'center',ls:0});
  for(let k=0;k<8;k++){const p=pop(t,w(1,15)+k*.05,.2),x=-343+k*98;if(p>0){g.save();g.translate(x,y+700);g.scale(p,p);g.fillStyle=INK;g.beginPath();g.arc(0,-34,26,0,7);g.fill();g.beginPath();g.roundRect(-38,2,76,70,[36,36,4,4]);g.fill();g.restore()}}
  if(t>w(1,15))T('8 inventors',0,y+850,64,{w:900,al:'center'})}
 else{T('The 8 inventors',0,y,68,{w:900,al:'center'});AU.forEach((n,k)=>{const Y=y+130+k*118,ind=k==0||k==2,p=ind?pop(t,w(1,21)+(k?.18:0),.22):0;if(ind&&p>0){rr(-430,Y-52,860*p,104,6,SAF)}T(n,-400,Y,56,{w:ind?800:600,c:p>.4?WH:ind?INK:'#4A5058'});if(p>.5)T(k?'PICT, Pune':'BIT Mesra',400,Y,40,{w:700,c:WH,al:'right',ls:0})})}
 g.restore();flat();if(two){if(t>w(1,22))key('2 OF 8 STUDIED IN INDIA',1500,{sz:72,bg:SAF})}else{key(t<w(1,14)?'INVENTED BEFORE CHATGPT':'INVENTED AT GOOGLE',1450,{sz:72})}}
/* 3, 4 and 7: the desk. Three columns that gain parts. */
const CX=[210,540,870],NM=['AMERICA','CHINA','INDIA'];
function heads(y,on=[1,1,1]){NM.forEach((n,k)=>{if(!on[k])return;rr(CX[k]-143,y-44,286,88,0,k==2?SAF:INK);T(n,CX[k],y+2,48,{c:WH,w:900,al:'center',max:270})})}
function tile(k,n,x,y,p){if(p<=0)return;g.save();g.translate(x,y);g.scale(mix(1.25,1,p),mix(1.25,1,p));g.globalAlpha=Math.min(1,p*1.6);g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=26;g.shadowOffsetY=12;rr(-140,-150,280,300,22,WH);g.shadowColor='transparent';if(k)logo(k,0,-34,150);else{T('S',0,-34,150,{c:SAF,w:900,al:'center'})}T(n,0,96,42,{w:800,al:'center',max:250,ls:-.5});g.restore()}
S(at(2),(t,a,b)=>{cam(t,a,b,1,1.008);cover('bg_dc');heads(300);tile('openai','ChatGPT',CX[0],560,pop(t,w(2,2)));tile('claude','Claude',CX[0],900,pop(t,w(2,3)));tile('deepseek','DeepSeek',CX[1],560,pop(t,w(2,7)));tile('qwen','Qwen',CX[1],900,pop(t,w(2,8)));tile('kimi','Kimi',CX[1],1240,pop(t,w(2,9)));
 g.save();g.setLineDash([18,14]);g.lineWidth=6;g.strokeStyle=SAF;g.beginPath();g.roundRect(CX[2]-140,410,280,300,22);g.stroke();g.restore();T('?',CX[2],565,190,{c:SAF,w:900,al:'center'});flat()});
function person(x,y,z,c){g.save();g.translate(x,y);g.scale(z,z);g.fillStyle=c;g.beginPath();g.arc(0,-34,26,0,7);g.fill();g.beginPath();g.roundRect(-38,2,76,70,[36,36,4,4]);g.fill();g.restore()}
S(w(2,11),(t,a,b)=>{full('ph_blr',t,a,b,{fx:.6,fy:.4});shade(500,H,.72);const t0=w(2,15)-.05;if(t<t0)key('BENGALURU',1330,{sz:110,bg:SAF});else{big('15',420,520,WH,t,t0,{sh:50});key('PEOPLE',740,{sz:110,bg:SAF});for(let k=0;k<15;k++){const p=pop(t,t0+k*.035,.18);if(p>0)person(204+(k%5)*168,960+Math.floor(k/5)*170,1.12*p,WH)}}
 if(t>w(2,20)-.05)third('Sarvam','AI made in India, by a Bengaluru company',t,w(2,20)-.05,1520);else if(t>=t0)tag('The model team, February 2026',1500)});
const MK=[57,50,18];
function cols(t,a,b,st,o={}){cam(t,a,b,1,o.z||1.008,W/2,900);cover('bg_dc');const base=1330,u=14;g.fillStyle='rgba(18,20,23,.16)';for(let v=0;v<=60;v+=20)g.fillRect(60,base-v*u,960,3);
 if(st)[a-.3,w(3,3)-.05,w(3,6)-.05].forEach((t0,k)=>{const q=pop(t,t0,.22);if(q<=0||t>=st[k])return;g.save();g.globalAlpha=q;g.setLineDash([20,14]);g.lineWidth=7;g.strokeStyle=k==2?SAF:INK;g.strokeRect(CX[k]-122,532,244,796);g.restore();T('?',CX[k],850,mix(300,230,q),{c:k==2?SAF:INK,w:900,al:'center',a:q})});
 MK.forEach((m,k)=>{const p=st?eo(seg(t,st[k],st[k]+.5)):1,h=m*u*p,x=CX[k];if(p>0){g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=26;g.shadowOffsetY=8;const q=I['tx_'+k];g.fillStyle=k==2?SAF:INK;g.fillRect(x-125,base-h,250,h);g.shadowColor='transparent';g.restore();T(String(Math.round(m*p)),x,base-h-86,k==2?190:160,{w:900,al:'center',c:k==2?SAF:INK})}});
 ['gemini','glm',''].forEach((l,k)=>{const q=st?pop(t,a-.3+k*.05,.22):1;if(q<=0)return;g.save();g.translate(CX[k],base-88);g.scale(q,q);g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=18;rr(-68,-68,136,136,20,WH);g.shadowColor='transparent';if(l)logo(l,0,0,88);else T('Sarvam',0,2,34,{c:SAF,w:900,al:'center',ls:-.5});g.restore()});
 g.fillStyle=INK;g.fillRect(60,base,960,8);heads(base+62);T('Gemini 3.1 Pro',CX[0],base+140,34,{w:700,al:'center',ls:0,max:300});T('GLM-5',CX[1],base+140,34,{w:700,al:'center',ls:0});T('Sarvam 105B',CX[2],base+140,34,{w:700,al:'center',ls:0});flat()}
S(at(3),(t,a,b)=>{cols(t,a,b,[w(3,11),w(3,15),w(3,18)]);key(t<w(3,9)?'ONE TEST FOR ALL':'SAME TEST, 3 COUNTRIES',220,{sz:78});tag('Best model per country, April 2026. Artificial Analysis',1600)});
/* 5 */
S(at(4),(t,a,b)=>{full('ph_chip',t,a,b,{});shade(1000,H,.5);key('ONE BIG REASON',250,{sz:84});if(t>w(4,8)-.05)big('CHIPS',1400,270,WH,t,w(4,8)-.05,{sh:36});tag('An older Nvidia chip, shown as an example',1610)});
/* one dot = one chip. 64x64 = 4,096. The wall is 500x500 = 250,000, drawn to scale */
let TI=null;function tiles(){if(TI)return TI;const mk=c=>{const o=new OffscreenCanvas(1024,1024),x=o.getContext('2d');x.fillStyle=c;for(let i=0;i<64;i++)for(let j=0;j<64;j++)x.fillRect(i*16+2,j*16+2,12,12);return o};return TI=[mk(SAF),mk('#23272C')]}
S(w(4,9),(t,a,b)=>{const [S0,K0]=tiles();cam(t,a,b,1,1.005);cover('bg_dc');const z0=w(4,19),z1=w(4,22)+.1,p=ios(seg(t,z0,z1)),n=Math.exp(mix(Math.log(64),Math.log(500),p)),px=mix(860,948,p)/n,X=W/2-mix(430,474,p),Y=mix(470,420,p),sd=500*px;g.save();g.beginPath();g.rect(0,Y,W,Math.min(sd,1010));g.clip();g.beginPath();g.rect(X,Y,Math.min(sd,W),sd);g.clip();g.imageSmoothingQuality='high';
 if(p>0)for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=X+i*64*px,y=Y+j*64*px;if(x<W&&y<H)g.drawImage(K0,x,y,64*px+.5,64*px+.5)}
 g.restore();if(p>0){g.fillStyle='#F1EFEA';g.fillRect(X,Y,64*px+3,64*px+3)}if(px>3)g.drawImage(S0,X,Y,64*px,64*px);else{g.fillStyle=SAF;g.fillRect(X,Y,64*px,64*px)}flat();
 if(t<z0){key('SARVAM GOT',250,{sz:80});big('4,096',1470,200,SAF,t,w(4,11)-.05);tag('Nvidia H100 chips, for six months',1640)}
 else{key('ONE OpenAI DATA CENTRE',250,{sz:76});if(t>w(4,22)-.05)big('250,000',1510,210,INK,t,w(4,22)-.05);T('Sarvam',X,Y-34,44,{c:SAF,w:900,a:seg(p,.7,1)});if(t>w(4,24)-.05)big('60x',Y+500,430,WH,t,w(4,24)-.05);tag('Computing power, in H100 chips. Epoch AI estimate',1660)}});
/* 6 */
S(at(5),(t,a,b)=>page(t,a,b,{k:'pg_lap',bg:'blr',y:760,tag:'lapaasvoice.com, 29 November 2026',mk:[[0.333,0.2802,0.2539,0.083,w(5,1)],[0.0426,0.3517,0.3249,0.083,w(5,1)+.25]]}));
S(w(5,4),(t,a,b)=>{cam(t,a,b,1,1.012);cover('bg_blr');const p=w(5,7);for(let k=0;k<10;k++){const c=k%5,r=k>>1&&Math.floor(k/5),q=k==0?1:pop(t,p-.05+k*.05,.2),x=108+c*176,y=700+(r?196:0);if(k){g.save();g.setLineDash([12,10]);g.lineWidth=4;g.strokeStyle=SAF;g.strokeRect(x+4,y+4,152,152);g.restore()}if(q<=0)continue;g.save();g.translate(x+80,y+80);g.scale(q,q);g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=18;g.shadowOffsetY=8;rr(-80,-80,160,160,12,k?SAF:INK);g.shadowColor='transparent';if(!k)T('NOW',0,0,48,{c:WH,w:900,al:'center'});g.restore()}flat();
 key('SARVAM’S NEXT AI',330,{sz:80});if(t>p-.05)big('ABOUT 10x BIGGER',560,110,INK,t,p-.05);if(t>w(5,11)-.05)key('TARGET: FEBRUARY 2027',1230,{sz:78,bg:SAF});tag('Planned size against today’s Sarvam 105B',1400)});
/* 7 */
S(at(6),(t,a,b)=>{cols(t,a,b,null);const p=pop(t,a+.1,.25);g.save();g.setLineDash([20,14]);g.lineWidth=7;g.strokeStyle=SAF;const y=mix(894,1330-57*14,p);g.strokeRect(CX[2]-125,y,250,898-y);g.restore();T('?',CX[2],715,mix(300,230,p),{c:SAF,w:900,al:'center',a:p});key('FEB 2027: ?',220,{sz:96,bg:SAF});if(t<w(6,6)-.05)tag('Marks: April 2026. Artificial Analysis',1600)});
S(w(6,13),(t,a,b)=>{SCR=t<w(6,19)?'all':'all';phone(t,a,b,()=>{T('?',W/2,350,560,{c:SAF,w:900,al:'center'})});key('YOUR PHONE’S AI:',1510,{sz:66});key('WHICH COUNTRY?',1625,{sz:88,bg:SAF})});
function subscribe(t,a,b){if(t<a||t>b)return;const y=mix(150,0,Math.min(eo(seg(t,a,a+.3)),eo(seg(b-t,0,.25)))),on=t>a+1.25,pr=t>a+1.12&&t<a+1.34?.965:1;g.save();flat();g.beginPath();g.rect(0,0,W,1700);g.clip();g.translate(W/2,1600+y*1.6);g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=26;g.shadowOffsetY=10;rr(-460,-66,920,132,14,WH);g.shadowColor='transparent';T('Uncovered Telugu',-420,2,46,{w:800,max:440});g.translate(255,0);g.scale(pr,pr);rr(-170,-42,340,84,42,on?'#E4E5E7':RED);T(on?'Subscribed':'Subscribe',0,2,40,{c:on?INK:WH,w:700,al:'center'});g.restore();
 const q=ios(seg(t,a+.45,a+1.05)),x=mix(1010,850,q),yy=mix(1740,1622,q);if(t<b-.35){g.save();g.setTransform(1.9,0,0,1.9,x,yy);g.beginPath();[[0,0],[0,25],[6,19.5],[10.2,28.5],[14.4,26.6],[10.3,17.8],[18,17.2]].forEach(([u,v])=>g.lineTo(u,v));g.closePath();g.fillStyle='#111';g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.fill();g.restore()}}
const SUB=[w(6,6),w(6,13)-.05];
window.CUTS=SHOTS.map(s=>s[0]);window.CUES={hit1:w(3,18),hit2:w(4,22)};
window.renderFrame=t=>{flat();g.globalAlpha=1;g.fillStyle='#ECEAE4';g.fillRect(0,0,W,H);let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0]-1e-4)i++;g.save();SHOTS[i][1](t,SHOTS[i][0],SHOTS[i+1]?SHOTS[i+1][0]:TL.T);g.restore();subscribe(t,...SUB);finish(t)};
