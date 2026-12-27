/* The edit. TL.L = start of each spoken line, TL.W[l][n] = start of word n in line l. CL = real clips as frames. */
const w=(l,n)=>TL.W[l][n]-.04,at=(l,s=0)=>TL.L[l]+s-.04;
const SHOTS=[];const S=(t0,f)=>SHOTS.push([t0,f]);
const flat=()=>g.setTransform(1,0,0,1,0,0),CY='#0B7A75',GR='#0E8A4A';
const tag=(s,y=1650)=>src(s,y);
const FILM='Film: Huawei / Maextro',ROOM='Footage: CARVIEW, YouTube';
function big(s,y,sz,o={}){sz*=.72;const mx=o.max||690;g.save();g.font=`900 ${sz}px Inter`;g.letterSpacing=-sz*.045+'px';let W0=g.measureText(s).width;if(W0>mx){sz*=mx/W0;g.font=`900 ${sz}px Inter`;g.letterSpacing=-sz*.045+'px'}g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=o.c||INK;g.globalAlpha=o.a??1;g.fillText(s,W/2+(o.dx||0)-sz*.02,y);g.restore()}
function cut(k,x,y,wd,t,o={}){const i=I[k];if(!i)return T('MISSING '+k,80,y-60,50,{c:RED});let p=1;if(o.t0!=null){const q=seg(t,o.t0,o.t0+.32);if(q<=0)return;p=1+.12*Math.sin(q*Math.PI)*(1-q)*2-(1-eo(q))*.25}const h=i.height*wd/i.width;g.save();g.translate(x,y);g.scale(p*(o.flip?-1:1),p);g.shadowColor='rgba(0,0,0,.42)';g.shadowBlur=40;g.shadowOffsetY=18;g.imageSmoothingQuality='high';g.drawImage(i,-wd/2,-h,wd,h);g.restore();return h}
const bg=(k,t,a,b)=>{cam(t,a,b,1.02,1.06);cover('bg_'+k);flat()};
/* a real clip in a white-edged frame. K = [[film time, frame number], ...], so a gesture can be timed to its word */
function clip(k,y,t,a,b,K,o={}){const [n,cw,ch]=CL[k];let f=K[0][1];for(let i=0;i+1<K.length;i++)if(t>=K[i][0])f=mix(K[i][1],K[i+1][1],seg(t,K[i][0],K[i+1][0]));f=clamp(Math.round(f),1,n);const im=I[`${k}_${f}`];if(!im)return T('MISSING '+k+f,80,900,50,{c:RED});
 const wd=o.w||1010,h=o.h||wd*ch/cw,s=Math.max(wd/cw,h/ch)*(o.z||1),fx=o.fx??.5,fy=o.fy??.5;cam(t,a,b,1,o.push||1.025,W/2,y);g.save();g.translate(W/2,y);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=50;g.shadowOffsetY=24;rr(-wd/2-12,-h/2-12,wd+24,h+24,22,WH);g.shadowColor='transparent';g.beginPath();g.roundRect(-wd/2,-h/2,wd,h,14);g.clip();g.imageSmoothingQuality='high';const X=mix(-wd/2,wd/2-cw*s,fx),Y=mix(-h/2,h/2-ch*s,fy);g.drawImage(im,X,Y,cw*s,ch*s);g.restore();flat();return (u,v)=>[W/2+X+u*cw*s,y+Y+v*ch*s]}
/* full-screen real clip: vw = width of the view in film pixels, cx = its centre 0..1 (both can move). Where the view is
   shorter than the phone screen, the clip melts into a blurred copy of itself above and below */
let oc,og;
function hero(k,t,a,b,f0,f1,o={}){const [n,cw,ch]=CL[k],q=seg(t,a,b),im=I[`${k}_${clamp(Math.round(mix(f0,f1,q)),1,n)}`];if(!im)return T('MISSING '+k,80,900,50,{c:RED});
 if(!oc){oc=document.createElement('canvas');og=oc.getContext('2d');oc.width=W;oc.height=H}
 const m=v=>Array.isArray(v)?mix(v[0],v[1],q):v,vw=m(o.vw),x=clamp(m(o.cx)*cw-vw/2,0,cw-vw),h=ch*W/vw,y=(o.y??(H-h)*.45);g.save();
 if(h<H){g.filter='blur(70px)';const s=H*1.3/ch,bw=W*1.3/s;g.drawImage(im,clamp(m(o.cx)*cw-bw/2,0,cw-bw),0,bw,ch,-W*.15,-H*.15,W*1.3,H*1.3);g.filter='none'}
 og.globalCompositeOperation='source-over';og.clearRect(0,0,W,H);og.imageSmoothingQuality='high';og.drawImage(im,x,0,vw,ch,0,y,W,h);
 if(h<H){og.globalCompositeOperation='destination-in';const e=170/h,d=og.createLinearGradient(0,y,0,y+h);d.addColorStop(0,'rgba(0,0,0,0)');d.addColorStop(e,'#000');d.addColorStop(1-e,'#000');d.addColorStop(1,'rgba(0,0,0,0)');og.fillStyle=d;og.fillRect(0,0,W,H)}
 g.drawImage(oc,0,0);g.restore()}
/* stamp: drops on, stays */
function stamp(s,x,y,sz,t,t0,c=RED,r=-.09){const p=seg(t,t0,t0+.16);if(p<=0)return;const z=mix(1.7,1,eo(p));g.save();g.translate(x,y);g.rotate(r);g.scale(z,z);g.globalAlpha=Math.min(1,p*2);g.font=`900 ${sz}px Inter`;g.letterSpacing=-sz*.02+'px';const m=g.measureText(s).width;g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=24;g.shadowOffsetY=10;rr(-m/2-38,-sz*.7,m+76,sz*1.4,14,WH);g.shadowColor='transparent';g.lineWidth=sz*.075;g.strokeStyle=c;g.beginPath();g.roundRect(-m/2-26,-sz*.6,m+52,sz*1.2,10);g.stroke();T(s,-sz*.01,sz*.03,sz,{c,w:900,al:'center',max:900});g.restore()}
function ring(x,y,rx,ry,t,t0,c=RED){const p=eo(seg(t,t0,t0+.4));if(p<=0)return;g.save();g.lineCap='round';for(const [lw,col] of [[20,WH],[11,c]]){g.lineWidth=lw;g.strokeStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,-.1,-2.2,-2.2+Math.PI*2*p);g.stroke()}g.restore()}
/* page card: hl in px of the 440 px wide page */
function page(k,t,a,b,o={}){const i=I[k],ph=i.height/3;cam(t,a,b,1,1.03,W/2,o.y||800);ev(k,W/2,o.y||800,o.w||980,t,{hc:'rgba(215,20,26,.34)',rad:14,hl:(o.hl||[]).map(([r,t0,d])=>[r[0]/440,r[1]/ph,r[2]/440,r[3]/ph,t0,d||.3])});flat()}
/* full photo in a frame, cropped to the part that matters: cx, cy = centre 0..1, z = zoom */
function shot(k,y,wd,h,t,a,b,cx,cy,z,o={}){const i=I[k],s=Math.max(wd/i.width,h/i.height)*z*mix(1,o.push||1.05,seg(t,a,b));const X=clamp(-cx*i.width*s,wd/2-i.width*s,-wd/2),Y=clamp(-cy*i.height*s,h/2-i.height*s,-h/2);g.save();g.translate(W/2,y);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=50;g.shadowOffsetY=24;rr(-wd/2-12,-h/2-12,wd+24,h+24,22,WH);g.shadowColor='transparent';g.beginPath();g.roundRect(-wd/2,-h/2,wd,h,14);g.clip();g.imageSmoothingQuality='high';g.drawImage(i,X,Y,i.width*s,i.height*s);g.restore();return (u,v)=>[W/2+X+u*i.width*s,y+Y+v*i.height*s]}
/* 1: the ban. Full-screen film, one small label, nothing over the car */
S(0,(t,a,b)=>{const m=a+.86;t<m?hero('ring',t,a,m,12,40,{vw:[980,860],cx:[.5,.53]}):hero('gold',t,m,b,10,36,{vw:[940,900],cx:[.5,.46]});key('AMERICA IS BANNING IT',1500,{sz:62,bg:RED});tag(FILM)});
S(w(0,5),(t,a,b)=>{const m=a+1.12;t<m?hero('road',t,a,m,14,60,{vw:[600,564],cx:.5}):hero('side',t,m,b,10,31,{vw:[1330,1300],cx:[.45,.47]});key("CAN'T COMPETE?",1500,{sz:62});tag('What many people say. '+FILM)});
S(w(0,13),(t,a,b)=>{bg('cap',t,a,b);big('15 YEARS',372,250,{c:RED});page('pg_tnw',t,a,b,{y:885,w:960,hl:[[[45,10,350,37],a+.15,.3],[[62,50,314,37],a+.5,.3]]});key('BAN OUT OF FEAR?',1440,{sz:70});tag('Many people say so. News: The Next Web, 20 Dec')});
/* 2: the hand wave */
S(at(1),(t,a,b)=>{hero('city',t,a,b,11,60,{vw:[1240,1180],cx:.5});key('WHAT CAN IT DO?',1500,{sz:62,bg:CY});tag(FILM)});
S(w(1,5),(t,a,b)=>{bg('tan',t,a,b);big('PARKED',372,250);const P=clip('wave',860,t,a,b,[[a,1],[w(1,9),4],[b,42]],{h:900,fx:0});key(t<w(1,10)?'STAND FAR AWAY':'JUST WAVE',1420,{sz:t<w(1,10)?66:86,bg:t<w(1,10)?INK:CY});tag(FILM)});
S(w(1,13),(t,a,b)=>{bg('tan',t,a,b);big('IT COMES OUT',372,190,{c:CY});clip('drive',880,t,a,b,[[a,8],[b,136]],{h:960});key('BY ITSELF',1470,{sz:91,bg:CY});tag(FILM)});
S(w(1,17),(t,a,b)=>{hero('pass',t,a,b,8,58,{vw:1010,cx:[.72,.42]});key('MAEXTRO S800',1500,{sz:62,bg:CY});tag(FILM)});
S(w(1,23),(t,a,b)=>{bg('tan',t,a,b);big('PHONE MAKER',372,190);clip('huawei',860,t,a,b,[[a,34],[b,72]],{h:860});key('HUAWEI',1400,{sz:99,bg:RED});tag(FILM)});
S(w(1,28),(t,a,b)=>{bg('tan',t,a,b);cam(t,a,b,1,1.04,W/2,900);big('HUAWEI',430,250,{c:RED});big('+ JAC',600,250);cut('co_s800',W/2,1330,960,t);flat();key('MADE TOGETHER',1450,{sz:70});tag('JAC: Chinese car company')});
/* 3: door and glass */
S(at(2),(t,a,b)=>{bg('tan',t,a,b);big('THE DOOR',372,240);clip('door',870,t,a,b,[[a,3],[w(2,7),32],[w(2,9),64],[b,150]],{h:930});key(t<w(2,8)?'DO NOT PULL IT':'WAVE, IT SHUTS',1440,{sz:72,bg:t<w(2,8)?INK:CY});tag(FILM)});
S(w(2,12),(t,a,b)=>{bg('tan',t,a,b);big('CLEAR GLASS',372,200);clip('glass0',860,t,a,b,[[a,4],[b,62]],{h:840,fx:.35});key('PEOPLE CAN SEE YOU',1400,{sz:62});tag(FILM)});
S(w(2,17),(t,a,b)=>{bg('tan',t,a,b);const d=t>w(2,23)+.1;big(d?'DARK GLASS':'WAVE AT IT',372,210,{c:d?INK:CY});clip('glass',860,t,a,b,[[a,1],[w(2,22),50],[w(2,23),82],[b,119]],{h:840,fx:.35});key(d?'NOBODY SEES INSIDE':'HAND NEAR THE GLASS',1400,{sz:62,bg:d?INK:CY});tag(FILM)});
/* 4: the van */
S(at(3),(t,a,b)=>{bg('blue',t,a,b);big('V800',385,340,{c:CY});clip('van',880,t,a,b,[[a,24],[b,118]],{h:900});key('SAME COMPANY, BIG VAN',1440,{sz:62});tag(ROOM)});
S(w(3,10),(t,a,b)=>{bg('blue',t,a,b);big('COFFEE',372,280);t<a+.45?clip('coffee1',880,t,a,a+.45,[[a,6],[a+.45,26]],{h:920}):clip('coffee2',880,t,a,b,[[a+.45,28],[b,80]],{h:920});key('MACHINE IN THE CAR',1440,{sz:62,bg:CY});tag(ROOM+'. Optional extra')});
S(w(3,14),(t,a,b)=>{bg('blue',t,a,b);big('SHOE BOX',372,240);const P=shot('ph_shoe',870,1010,900,t,a,b,.55,.6,1.05);ring(...P(.6,.66),330,150,t,w(3,17),CY);key(t<w(3,19)?'UNDER THE SEAT':'SHOES GO HERE',1430,{sz:70,bg:CY});tag('Photo: V800 owner, Weibo')});
S(w(3,23),(t,a,b)=>{bg('blue',t,a,b);big('NO SMELL',372,240,{c:CY});shot('ph_shoe',870,1010,900,t,a,b,.72,.6,1.7);key('IT CLEANS THE SMELL',1430,{sz:62});tag('Company claim. Photo: V800 owner, Weibo')});
S(w(3,27),(t,a,b)=>{bg('blue',t,a,b);big('CAR OR HOUSE?',372,190);shot('fg_tan',880,1010,940,t,a,b,.55,.55,1);key('ABBO!',1460,{sz:99,bg:CY});tag('Photo: V800 cabin, CarNewsChina')});
/* 5: the screen */
S(at(4),(t,a,b)=>{bg('tan',t,a,b);big('BIG SCREEN',372,220);clip('show',860,t,a,b,[[a,12],[b,46]],{h:860});key('AT THE BACK SEAT',1400,{sz:68});tag(FILM+' (S800)')});
S(w(4,5),(t,a,b)=>{bg('tan',t,a,b);big('RELAX',372,300);clip('face',870,t,a,b,[[a,1],[b,32]],{h:900});key('LEAN BACK',1430,{sz:84});tag(FILM)});
S(w(4,9),(t,a,b)=>{bg('tan',t,a,b);big('THEATRE',372,250,{c:CY});clip('show2',870,t,a,b,[[a,12],[b,52]],{h:900,fx:.2});key('MOVIE ON THE WAY',1430,{sz:67});tag(FILM)});
/* 6: the recall */
S(at(5),(t,a,b)=>{bg('blue',t,a,b);big('BUT',560,560,{c:RED});cam(t,a,b,1,1.03,W/2,900);cut('co_s800',W/2,1330,960,t);flat();key('ONE TRUTH',1450,{sz:84});tag(FILM)});
S(w(5,5),(t,a,b)=>{bg('blue',t,a,b);big('BRAKE PEDAL',372,200,{c:RED});const P=shot('ph_pedal',870,1010,900,t,a,b,.338,.775,4.2);ring(...P(.3385,.782),175,120,t,w(5,7),RED);key('DESIGN FLAW FOUND',1430,{sz:65,bg:RED});tag('Real V800 pedal. Photo: Autohome')});
S(w(5,15),(t,a,b)=>{bg('blue',t,a,b);big('25,321',372,330,{c:RED});page('pg_cnc',t,a,b,{y:930,w:960,hl:[[[238,171,158,36],a+.15,.3],[[93,251,266,36],a+.45,.35],[[14,291,282,36],a+.9,.35]]});key('CARS CALLED BACK',1450,{sz:68});tag('Source: CarNewsChina, 19 Dec 2026')});
S(w(5,23),(t,a,b)=>{bg('blue',t,a,b);big('FREE',720,480,{c:GR});cam(t,a,b,1,1.03,W/2,900);cut('co_v800',W/2,1190,1020,t);flat();key('NEW PART, NO COST',1380,{sz:68,bg:GR});tag('S800 and vans. Photo: Autohome')});
/* 7: one steady scene that gains parts */
S(at(6),(t,a,b)=>{const t1=w(6,7),t2=w(6,12),t3=w(6,19);cam(t,a,b,1.0,1.05,W/2,500);g.save();const i=I.fg_cap,s=1150/i.height*1.06;g.fillStyle='#DDE6EC';g.fillRect(-40,-40,W+80,H+80);g.drawImage(i,W/2-i.width*s*.49,-40,i.width*s,i.height*s);g.restore();flat();g.save();const gd=g.createLinearGradient(0,900,0,1180);gd.addColorStop(0,'rgba(233,233,231,0)');gd.addColorStop(1,'#E9E9E7');g.fillStyle=gd;g.fillRect(0,900,W,290);g.fillStyle='#E9E9E7';g.fillRect(0,1178,W,800);g.restore();
 key(t<t1?'AMERICA SAYS':t<t2?'ALWAYS ONLINE':t<t3?'REASON 1: SPYING':'REASON 2: JOBS',250,{sz:74,bg:t<t2?INK:RED});
 if(t>t1)for(let k=0;k<3;k++){const p=((t-t1)*.7+k/3)%1;g.save();g.globalAlpha=(1-p)*.95;g.lineCap='round';for(const [lw,c] of [[22,WH],[12,t>t2?RED:BLUE]]){g.lineWidth=lw;g.strokeStyle=c;g.beginPath();g.arc(W/2,990,90+p*330,-Math.PI*.8,-Math.PI*.2);g.stroke()}g.restore()}
 cut('co_s800',W/2,1440,800,t);stamp('SECURITY',300,1535,58,t,t2,RED,-.03);stamp('US JOBS',780,1535,58,t,t3+.5,RED,.03);tag('US leaders gave both reasons. Photo: Capitol',1650)});
/* 8: price */
S(at(7),(t,a,b)=>{bg('blue',t,a,b);big('₹1 CRORE',372,330,{c:GR});clip('city',880,t,a,b,[[a,14],[b,60]],{h:900});key('PRICE IN CHINA, ABOUT',1430,{sz:62});tag('S800 from about ₹1.03 crore')});
S(w(7,6),(t,a,b)=>{bg('blue',t,a,b);big('INDIA',520,400);cam(t,a,b,1,1.03,W/2,900);cut('co_s800',W/2,1290,980,t);flat();key('NOT SOLD HERE YET',1430,{sz:74,bg:RED});tag(FILM)});
/* 9: the question, back to the wave and the ban */
S(at(8),(t,a,b)=>{bg('tan',t,a,b);big('IF IT COMES?',372,200);clip('drive',880,t,a,b,[[a,60],[b,136]],{h:940});key('TO INDIA',1460,{sz:91});tag(FILM)});
S(w(8,5),(t,a,b)=>{bg('cap',t,a,b);const n=w(8,7),q=t>n;big(q?'BANNED?':'LET IT IN?',470,300,{c:q?RED:GR});cam(t,a,b,1,1.04,W/2,900);cut('co_s800',W/2,1290,1000,t);flat();
 const A=eo(seg(t,a,a+.25)),B=eo(seg(t,n,n+.25));g.save();g.globalAlpha=A;rr(60,1390,465,170,18,GR);T('YES',292,1478,110,{a:A,c:WH,w:900,al:'center'});g.restore();g.save();g.globalAlpha=B;rr(555,1390,465,170,18,RED);T('NO',787,1478,110,{a:B,c:WH,w:900,al:'center'});g.restore();tag(FILM)});
window.CUTS=SHOTS.map(s=>s[0]);window.CUES={stamp:.02,door:w(2,11)+.3,low:at(5),back:w(5,15)};
window.renderFrame=t=>{flat();g.globalAlpha=1;g.fillStyle='#E9E9E7';g.fillRect(0,0,W,H);let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0]-1e-4)i++;g.save();SHOTS[i][1](t,SHOTS[i][0],SHOTS[i+1]?SHOTS[i+1][0]:TL.T);g.restore();finish(t)};
