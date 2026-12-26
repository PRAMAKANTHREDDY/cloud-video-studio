/* The edit. TL.L = start of each spoken line; at(line, seconds into the line). MK = marker boxes (0..1 of the picture), written by hand from the captures. */
const at=(l,s=0)=>TL.L[l]+s-.04;
const light=()=>{g.fillStyle='#E9E9E7';g.fillRect(-60,-60,W+120,H+120)};
const back=k=>{I['bg_'+k]?cover('bg_'+k):light()};
/* logo on white paper, as printed */
function logo(k,y,w,h){const i=I[k];if(!i){T('MISSING '+k,80,y,60,{c:RED});return}const s=Math.min(w/i.width,h/i.height);g.drawImage(i,(W-i.width*s)/2,y-i.height*s/2,i.width*s,i.height*s)}
const bigBox=(y,h)=>{rr(0,y-h/2,W,h,0,WH)};
/* a company: its building, its logo on a white band */
function firm(t,a,b,k,lg,o={}){cam(t,a,b,1.02,1.06);cover(k,o);g.setTransform(1,0,0,1,0,0);const y=o.y||1330;bigBox(y,250);logo(lg,y,o.w||620,o.h||130)}
/* a captured page filmed like a screen. view = [centre x, centre y, width shown] in 0..1 of the page */
function page(k,t,a,b,v0,v1,hl=[]){const i=I[k];g.fillStyle=WH;g.fillRect(0,0,W,H);if(!i){T('MISSING '+k,80,900,60,{c:RED});return}const p=ios(seg(t,a,b)),vw=mix(v0[2],v1[2],p)*i.width,s=W/vw,cx=clamp(mix(v0[0],v1[0],p)*i.width,vw/2+4/s,i.width-vw/2-4/s),cy=Math.max(mix(v0[1],v1[1],p)*i.height,H*.45/s+4/s),dx=Math.sin(t*1.1)*2,dy=Math.cos(t*.9)*2;g.save();g.translate(W/2+dx,H*.45+dy);g.scale(s,s);g.translate(-cx,-cy);g.imageSmoothingQuality='high';g.drawImage(i,0,0);g.globalCompositeOperation='multiply';g.fillStyle='rgba(255,70,70,.52)';for(const [x,y,w,h,t0,d=.35] of hl){const e=eo(seg(t,t0,t0+d));if(e<=0)continue;const X=x*i.width,Y=y*i.height,ww=w*i.width*e,hh=h*i.height,q=i.width/300;g.beginPath();g.moveTo(X-q,Y-q*.4);g.lineTo(X+ww+q*.6,Y-q*.9);g.lineTo(X+ww+q,Y+hh+q*.4);g.lineTo(X-q*.8,Y+hh+q);g.fill()}g.restore()}
const NAMES={lecun:['Yann LeCun','AI pioneer, Turing Award winner','pp_tw_lecun'],coxon:['Jacob Coxon','Left Anthropic, September','pp_tw_coxon'],mccoy:['Vie McCoy','Left OpenAI, December'],chughtai:['Bilal Chughtai','Left Google DeepMind','pp_tw_chughtai'],weinberg:['Gavin Weinberg','Left Anthropic, September','pp_tw_weinberg'],sharma:['Mrinank Sharma','Left Anthropic, February','ph_sharma_1'],engels:['Josh Engels','Left Google DeepMind','ph_engels_1'],nanda:['Neel Nanda','Left Google DeepMind, December','ph_nanda_1']};
/* one person: whole photo, name, real post under it with the words marked */
function person(n,t,a,b,o={}){const [nm,job,p0]=NAMES[n],ph=o.photo||p0;const tw=I['tw_'+n],c=o.c||[0,0,1,1],h=1000*(c[3]*tw.height)/(c[2]*tw.width);cam(t,a,b,1,1.03);ph?back(ph):light();if(ph){const s=photo(ph,W/2,o.py??540,760,o.ph??760,{b:12});}const top=ph?(o.py??540)+(o.ph??760)/2-10:o.top??420;g.save();third(nm,job,t,a-1,top-30);g.restore();ev('tw_'+n,W/2,top+130+h/2,1000,t,{c,hl:o.hl||[],r:o.r||0})}
/* counter in the corner */
function count(t,a){if(t<a)return;rr(60,1480,250,130,0,RED);T('16+',185,1548,110,{c:WH,w:900,al:'center',max:220});rr(310,1480,560,130,0,INK);T('quit or pushed out in 2026',340,1547,42,{c:WH,w:600,ls:0,max:510})}
const FACES=['pp_tw_coxon','pp_tw_weinberg','pp_tw_chughtai','ph_sharma_1','ph_engels_2','pp_tw_nanda'];
function wall(t,a,st){light();FACES.forEach((k,i)=>{if(t>=a+i*st)photo(k,W/2+(i%2?1:-1)*232,340+(i>>1)*462,420,420,{b:9,r:[-.01,.012,.009,-.011,-.008,.01][i]})})}
/* silent subscribe strip: slides up, is pressed once, slides away */
function subscribe(t,a,b){const y=mix(140,0,Math.min(eo(seg(t,a,a+.3)),eo(seg(b-t,0,.25)))),on=t>a+1.25,pr=t>a+1.12&&t<a+1.34?.965:1;if(t<a||t>b)return;g.save();g.setTransform(1,0,0,1,0,0);g.beginPath();g.rect(0,0,W,1660);g.clip();g.translate(W/2,1570+y*1.6);g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=26;g.shadowOffsetY=10;rr(-460,-66,920,132,14,WH);g.shadowColor='transparent';T('More tech stories',-420,2,44,{w:800,max:440});g.translate(255,0);g.scale(pr,pr);rr(-170,-42,340,84,42,on?'#E4E5E7':RED);T(on?'Subscribed':'Subscribe',0,2,40,{c:on?INK:WH,w:700,al:'center'});g.restore();
 const q=ios(seg(t,a+.45,a+1.05)),x=mix(1010,850,q),yy=mix(1760,1592,q);if(t<b-.35){g.save();g.setTransform(1,0,0,1,x,yy);g.scale(1.9,1.9);g.beginPath();[[0,0],[0,25],[6,19.5],[10.2,28.5],[14.4,26.6],[10.3,17.8],[18,17.2]].forEach(([u,v])=>g.lineTo(u,v));g.closePath();g.fillStyle='#111';g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.fill();g.restore()}}
const SHOTS=[];const S=(t0,f)=>SHOTS.push([t0,f]);
const REDUCED=(y=1500)=>src('Safeguards were reduced for this test',y);
/* 1: who left */
S(0,(t,a,b)=>person('coxon',t,a,b,{hl:[[.027,.268,.305,.07,-.12]],c:[0,0,1,.68]}));
S(at(0,0.63),(t,a,b)=>firm(t,a,b,'hq_google_1','lg_google',{fx:.396}));
S(at(0,1.37),(t,a,b)=>firm(t,a,b,'hq_openai_1','lg_openai',{fx:.66}));
S(at(0,2.46),(t,a,b)=>firm(t,a,b,'hq_anthropic_1','lg_anthropic',{fx:.97}));
const P0=at(0,2.94),PD=0.606;
[['mccoy',{top:300,hl:[[.585,.198,.295,.034,-9],[.029,.233,.247,.034,-9]]}],
 ['chughtai',{c:[0,0,1,.73],hl:[[.378,.492,.458,.062,-9]]}],
 ['weinberg',{c:[0,0,1,.73],hl:[[.885,.288,.045,.058,-9],[.029,.354,.565,.062,-9]]}],
 ['sharma',{c:[0,0,1,.39],hl:[[.03,.126,.71,.04,-9]]}],
 ['klingner'],
 ['engels',{c:[0,0,1,.73],hl:[[.026,.216,.61,.062,-9]]}],
 ['nanda',{c:[0,0,1,.7],hl:[[.028,.237,.466,.06,-9]]}]].forEach(([n,o],i)=>S(P0+i*PD,(t,a,b)=>{if(n=='klingner'){page('ar_tc_klingner',t,a,b,[.5,.4,.995],[.5,.4,.97],[[.476,.262,.47,.029,-9],[.476,.292,.465,.027,-9],[.476,.32,.265,.027,-9]]);third('Jeff Klingner','Left Google, December',t,a-1,1290)}else person(n,t,a,b,{py:n=='mccoy'?0:480,ph:680,...o});g.setTransform(1,0,0,1,0,0);count(t,at(0,3.92))}));
S(at(0,7.58),(t,a,b)=>page('ar_techcrunch16',t,a,b,[.5,.42,.995],[.5,.42,.97],[[.474,.444,.40,.025,a+.35],[.474,.472,.465,.026,a+.6],[.474,.499,.115,.029,a+.85]]));
S(at(0,9.12),(t,a,b)=>page('ar_techcrunch16',t,a,b,[.31,.80,.66],[.31,.80,.62],[[.004,.778,.59,.0145,a+.1],[.003,.797,.235,.0145,a+.4],[.338,.816,.222,.0145,at(0,9.69)],[.004,.835,.48,.0145,at(0,10.57)]]));
/* 2: what they wrote */
S(at(1),(t,a,b)=>page('ar_time_coxon',t,a,b,[.5,.5,.98],[.5,.51,.95]));
S(at(1,0.91),(t,a,b)=>{person('coxon',t,a,b,{py:480,ph:680,c:[0,0,1,.68],hl:[[.737,.411,.221,.064,at(1,1.29)],[.029,.486,.062,.058,at(1,1.84)]]});g.setTransform(1,0,0,1,0,0);if(t>at(1,1.29))key('\u201CGAMBLING WITH OUR LIVES\u201D',1400,{sz:64})});
S(at(1,2.77),(t,a,b)=>{person('chughtai',t,a,b,{py:480,ph:680,c:[0,0,1,.73],hl:[[.378,.492,.458,.062,at(1,3.51)]]});g.setTransform(1,0,0,1,0,0);if(t>at(1,3.78))key('\u201CPOTENTIAL TO KILL US ALL\u201D',1500,{sz:64})});
/* 3: Neel Nanda */
S(at(2),(t,a,b)=>firm(t,a,b,'hq_deepmind_1','lg_deepmind',{fx:.62,w:760,y:960}));
S(at(2,1.21),(t,a,b)=>{cam(t,a,b,1,1.05,W/2,500);back('ph_nanda_1');photo('ph_nanda_1',W/2,800,1000,1300,{b:12});g.setTransform(1,0,0,1,0,0);third('Neel Nanda','Led the team that reads AI\u2019s thinking, 3 years',t,a+.35,1400)});
S(at(2,3.83),(t,a,b)=>page('ar_deccan',t,a,b,[.335,.40,.72],[.335,.40,.67],[[.016,.14,.35,.032,a+.1],[.016,.182,.6,.031,a+.35],[.018,.225,.21,.031,a+.6]]));
S(at(2,5.36),(t,a,b)=>person('nanda',t,a,b,{photo:'pp_tw_nanda',c:[0,0,1,.82],hl:[[.028,.237,.466,.06,at(2,5.98)],[.607,.383,.30,.064,at(2,6.35)]]}));
/* 4: why */
S(at(3),(t,a,b)=>{cam(t,a,b,1,1.03);wall(t,a-.5,.16);g.setTransform(1,0,0,1,0,0);if(t>at(3,1.69))key('WHY?',1590,{sz:110,bg:RED})});
/* 5: the hack */
S(at(4),(t,a,b)=>{cam(t,a,b,1.03,1.08);cover('server_room_1',{fx:.4});});
S(at(4,0.74),(t,a,b)=>{cam(t,a,b,1.02,1.07,W/2,700);cover('hq_openai_3',{fx:.42});g.setTransform(1,0,0,1,0,0);key('JULY 2026',1330,{sz:64})});
S(at(4,2.59),(t,a,b)=>{page('ar_fortune_hack',t,a,b,[.5,.40,.99],[.49,.385,.93],[[.622,.287,.30,.024,a+.25],[.036,.311,.27,.026,a+.45],[.385,.311,.21,.026,at(4,3.35)]]);REDUCED()});
S(at(4,4.38),(t,a,b)=>firm(t,a,b,'server_room_2','lg_huggingface',{fx:.85,y:900,w:780,h:200}));
S(at(4,5.16),(t,a,b)=>{page('ar_cnbc_hack',t,a,b,[.44,.43,.86],[.44,.43,.80],[[.612,.415,.105,.028,at(4,5.31)],[.056,.445,.32,.028,at(4,5.66)]]);REDUCED(1650)});
S(at(4,6.35),(t,a,b)=>{cam(t,a,b,1.02,1.07,200,1400);cover('exam_hall_2',{fx:0})});
S(at(4,7.21),(t,a,b)=>{cam(t,a,b,1.02,1.06);cover('office_night_1',{fx:.45})});
S(at(4,7.95),(t,a,b)=>{cam(t,a,b,1.02,1.03);cover('filing_3',{fx:.36})});
S(at(4,8.44),(t,a,b)=>{cam(t,a,b,1.03,1.06);cover('filing_1',{fx:.30})});
/* 6-7: the phone */
S(at(5),(t,a,b)=>phone(t,a,b));
S(at(5,2.72),(t,a,b)=>{page('ar_portside_months',t,a,b,[.5,.31,.86],[.5,.32,.80],[[.342,.27,.425,.0175,at(5,2.88)],[.808,.337,.03,.018,at(5,4.09)],[.131,.36,.63,.018,at(5,4.24)],[.131,.382,.51,.017,at(5,4.82)]]);src('What an AI wrote while thinking, quoted by Neel Nanda',1500)});
S(at(6),(t,a,b)=>phone(t,a,b,1));
S(at(6,2.53),(t,a,b)=>{page('ar_portside_months',t,a,b,MO.v0,MO.v1,MO.hl.map(h=>[...h.slice(0,4),a+h[4]]));src('His estimate. Neel Nanda, The Guardian, December 2026',1500)});
/* 8: the other side */
S(at(7),(t,a,b)=>{cam(t,a,b,1,1.04);back('ph_lecun_2');photo('ph_lecun_2',W/2,840,1000,1180,{b:12});g.setTransform(1,0,0,1,0,0);key('NOT EVERYONE AGREES',1560,{sz:60})});
S(at(7,1.16),(t,a,b)=>{cam(t,a,b,1,1.05,W/2,500);back('ph_lecun_1');photo('ph_lecun_1',W/2,800,1000,1260,{b:12});g.setTransform(1,0,0,1,0,0);third('Yann LeCun','AI pioneer, Turing Award winner',t,a+.3,1400)});
S(at(7,2.61),(t,a,b)=>{person('lecun',t,a,b,{py:480,ph:680,c:[0,0,1,.68],hl:[[.03,.52,.456,.062,at(7,4.18)]]});g.setTransform(1,0,0,1,0,0);if(t>at(7,4.68))key('\u201CMAKE FUN OF THEM NOW\u201D',1440,{sz:64})});
/* 9: the question */
S(at(8),(t,a,b)=>{cam(t,a,b,1,1.03);wall(t,-9,0)});
S(at(8,2.27),(t,a,b)=>{cam(t,a,b,1.02,1.05);cover('empty_chair_2',{fx:.04});g.setTransform(1,0,0,1,0,0);key('WOULD YOU TRUST IT?',330,{sz:72})});
const MO={v0:[.5,.53,.86],v1:[.5,.535,.80],hl:[[.385,.536,.215,.0175,.55],[.131,.559,.56,.0175,1.7]]};
/* a real hand and phone; the text on the glass is ours and the tag says so. mode 1: the words turn into numbers, then nothing */
const THINK=[['The user wants a good','phone under $300.'],['Checking prices and','reviews...'],['Not sure about this one.','I could just guess it.'],['Compare the top three','and give one answer.']];
function phone(t,a,b,mode){const i=I.hand_phone_1;if(!i)return;const k=i.width/1920,p=seg(t,a,b),z=mode?mix(1.76,1.82,p):mix(1.70,1.76,p);g.save();g.translate(545+Math.sin(t*1.1)*3,880+Math.cos(t*.9)*3);g.rotate(-.21+Math.sin(t*.8)*.002);g.scale(z,z);g.translate(-902,-740);g.imageSmoothingQuality='high';g.drawImage(i,0,0,1920,i.height/k);
 g.transform(340.5/360,103/360,-183.5/620,585/620,902,740);g.translate(-180,-310);g.save();g.beginPath();g.rect(2,2,356,616);g.clip();
 const dots='.'.repeat(1+Math.floor((t-a)*2.5)%3);T('Thinking'+dots,24,46,32,{w:700,ls:0,c:INK});g.fillStyle='#D9DBDE';g.fillRect(24,76,312,2);
 const S0=[.35,.95,1.5,2.05],gone=mode?seg(t,a+2.05,a+2.45):0;
 THINK.forEach((L,n)=>{const t0=mode?-1:a+S0[n];if(t<t0)return;const y=124+n*122;L.forEach((s,m)=>{let o=s;if(mode){const c=seg(t,a+.25+n*.16,a+1.2+n*.16);o=[...s].map((ch,q)=>{if(ch==' ')return ' ';const r=((q*7919+n*104729+m*1299)%997)/997;if(r>=c)return ch;return String(Math.floor(Math.abs(Math.sin(q*12.9898+n*78.233+m*37.7+Math.floor(t*7+r*9)*4.1)*43758.5))%10)}).join('')}
  T(o,24,y+m*36,26,{w:500,ls:0,c:'#2A2E33',max:318,a:1-gone})})});
 if(!mode){const e=ios(seg(t,a+2.05,a+2.55));if(e>0){g.beginPath();g.ellipse(178,386,174,57,-.03,-2.6,-2.6+6.6*e);g.strokeStyle=RED;g.lineWidth=5;g.lineCap='round';g.stroke()}}
 g.restore();g.restore();src('Illustration',1560)}
window.CUTS=SHOTS.map(s=>s[0]);
window.renderFrame=t=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#E9E9E7';g.fillRect(0,0,W,H);let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0]-1e-4)i++;g.save();SHOTS[i][1](t,SHOTS[i][0],SHOTS[i+1]?SHOTS[i+1][0]:TL.T);g.restore();subscribe(t,at(4,6.83),at(4,8.92));finish(t)};
