/* The edit. TL.L = start of each spoken line; at(line, seconds into the line). BX = marker boxes measured on the live pages by capture.mjs. */
const at=(l,s=0)=>TL.L[l]+s-.04;
const light=()=>{g.fillStyle='#E9E9E7';g.fillRect(-60,-60,W+120,H+120)};
const SHOTS=[];const S=(t0,f)=>SHOTS.push([t0,f]);
const flat=()=>g.setTransform(1,0,0,1,0,0);
/* a real page on a pale blurred photo; c = part shown, hl = [[words, time], ...] */
function card(k,bg,t,a,b,o={}){cam(t,a,b,1,1.035,W/2,o.y||800);cover('bg_'+bg);const hl=[];for(const [q,t0] of o.hl||[]){const L=Array.isArray(q)?q:BX[k].q[q];L.forEach((r,i)=>hl.push([r[0],r[1],r[2],r[3],t0+i*.3,.35]))}ev(k,W/2,o.y||800,o.w||964,t,{c:o.c,hl});flat()}
function full(k,t,a,b,o={}){cam(t,a,b,1.02,1.065,W*(o.cx??.5),H*.42);cover(k,o);flat()}
/* two short words lines, white on black, lower third of the picture */
const tag=(s,y=1560)=>src(s,y);
/* a real hand and phone. The bank app on the glass is ours and the tag says so. */
const INR=n=>'\u20B9'+n;
function phone(t,a,b,mode){const i=I.hand_phone_3;if(!i)return;const p=seg(t,a,b),z=mode==2?mix(2.35,2.5,p):mix(2.3,2.38,p);g.save();g.translate(W/2+Math.sin(t*1.1)*3,790+Math.cos(t*.9)*3);g.rotate(Math.sin(t*.8)*.002);g.scale(z,z);g.translate(-958,-640);g.imageSmoothingQuality='high';g.drawImage(i,0,0,1920,1280);
 g.save();g.beginPath();g.rect(798.5,351,319,564);g.clip();g.translate(798.5,351);g.fillStyle='#F7F7F6';g.fillRect(0,0,320,565);
 g.fillStyle=INK;g.fillRect(0,0,320,64);T('My Bank',20,34,23,{c:WH,w:700,ls:0});T('Savings',300,34,16,{c:'#B9BDC2',w:500,ls:0,al:'right'});
 T('Account balance',20,104,17,{c:'#5B6168',w:500,ls:0});
 let bal=INR('48,250');if(mode==1){const q=seg(t,a+1.0,a+1.75);bal=INR([...'48,250'].map((c,n)=>c==','?c:q>=(n+1)/6?'-':q>0?String((+c+Math.floor(t*14)+n*3)%10):c).join(''))}
 T(bal,20,148,52,{w:800,ls:-1});
 if(mode==2){const e=eo(seg(t,a+1.1,a+1.45));g.fillStyle=RED;g.fillRect(20,178,190*e,5)}
 g.fillStyle='#DADCDE';g.fillRect(20,202,280,1.5);
 [['Salary','+ 32,000'],['Electricity bill','- 1,840'],['Groceries','- 620']].forEach(([x,y],n)=>{T(x,20,234+n*40,17,{w:500,ls:0,c:'#2A2E33'});T(y,300,234+n*40,17,{w:600,ls:0,al:'right',c:'#2A2E33'});g.fillStyle='#E7E8EA';g.fillRect(20,254+n*40,280,1)});
 const pr=mode==2?t-(a+3.0):-1,off=pr>.14,sc=pr>0&&pr<.14?.96:1;g.save();g.translate(160,400);g.scale(sc,sc);rr(-140,-29,280,58,10,off?'#C9CCD0':INK);T('Send money',0,1,22,{c:off?'#8A9097':WH,w:700,ls:0,al:'center'});g.restore();
 if(pr>.35){rr(20,446,280,92,8,'#FBE9E9');g.fillStyle=RED;g.fillRect(20,446,5,92);T('Transfers not available',40,476,19,{c:RED,w:700,ls:0});T('Please try again later',40,506,16,{c:'#5B6168',w:500,ls:0})}
 g.restore();g.restore();tag('Illustration',1660)}
function subscribe(t,a,b){const y=mix(140,0,Math.min(eo(seg(t,a,a+.3)),eo(seg(b-t,0,.25)))),on=t>a+1.25,pr=t>a+1.12&&t<a+1.34?.965:1;if(t<a||t>b)return;g.save();g.setTransform(1,0,0,1,0,0);g.beginPath();g.rect(0,0,W,1660);g.clip();g.translate(W/2,1570+y*1.6);g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=26;g.shadowOffsetY=10;rr(-460,-66,920,132,14,WH);g.shadowColor='transparent';T('Uncovered Telugu',-420,2,44,{w:800,max:440});g.translate(255,0);g.scale(pr,pr);rr(-170,-42,340,84,42,on?'#E4E5E7':RED);T(on?'Subscribed':'Subscribe',0,2,40,{c:on?INK:WH,w:700,al:'center'});g.restore();
 const q=ios(seg(t,a+.45,a+1.05)),x=mix(1010,850,q),yy=mix(1760,1592,q);if(t<b-.35){g.save();g.setTransform(1,0,0,1,x,yy);g.scale(1.9,1.9);g.beginPath();[[0,0],[0,25],[6,19.5],[10.2,28.5],[14.4,26.6],[10.3,17.8],[18,17.2]].forEach(([u,v])=>g.lineTo(u,v));g.closePath();g.fillStyle='#111';g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.fill();g.restore()}}
const PH={rupee:{fy:.4},ecb:{},riks:{fx:.4},upi1:{fx:.5},upi2:{fx:.5},cash:{fx:.35},hand:{fx:.93}}; /* framing of each photo: fx, fy, z */
/* a wide photo shown whole on its own soft backdrop, so the sign on the building stays readable */
function whole(k,t,a,b,y=760){cam(t,a,b,1,1.045,W/2,y);cover('bg_'+k);photo(k,W/2,y,972,1200);flat()}
function CAN(t,a,b){full(I.ph_macklem?'ph_macklem':'hq_boc',t,a,b,{fy:.3});third('Tiff Macklem','Governor, Bank of Canada',t,a+.1,1400)}
/* 1 */
S(0,(t,a,b)=>{phone(t,a,b,0);key('IS YOUR MONEY SAFE?',1500,{sz:84,bg:RED})});
S(at(0,1.74),(t,a,b)=>card('ar_fortune_a','hq_boc',t,a,b,{y:790,w:940,c:[0,.195,1,.76],hl:[['urging people to have enough cash handy',at(0,2.35)]]}));
S(at(0,3.465),(t,a,b)=>card('ar_korea_a','hq_ecb',t,a,b,{y:800,hl:[['Keep cash at home',a+.15]]}));
S(at(0,4.505),(t,a,b)=>full('ph_rupee',t,a,b,PH.rupee));
/* 2: Canada */
S(at(1),(t,a,b)=>{CAN(t,a,b)});
S(at(1,1.38),(t,a,b)=>{card('ar_fortune_b','hq_boc',t,a,b,{y:800,hl:[['Bank of Canada Governor Tiff Macklem',a-9],['keep some cash on hand',at(1,1.7)]]})});
S(at(1,2.55),(t,a,b)=>{card('ar_bt_a','server_room_1',t,a,b,{y:800,c:[0,.17,1,.83],hl:[[[[.522,.225,.415,.09]],at(1,3.1)],[[[.045,.325,.805,.09]],at(1,3.75)]]});if(t>at(1,4.05))key('CYBER ATTACKS WITH AI',1400,{sz:72})});
/* 3: Sweden */
S(at(2),(t,a,b)=>{full('hq_riks',t,a,b,PH.riks);key('SWEDEN',1400,{sz:84});tag('Former Riksbank building, Nyk\u00F6ping',1530)});
S(at(2,1.08),(t,a,b)=>{card('ar_riks_b','hq_riks',t,a,b,{y:800,c:[0,0,1,.70],hl:[['SEK 1,000 in cash per adult',at(2,1.5)]]});tag('Advice for any crisis, not only cyber attacks',1330)});
S(at(2,2.95),(t,a,b)=>{card('ar_riks_a','hq_riks',t,a,b,{y:750,w:880,c:[0,.13,1,.87],hl:[['around SEK 1,000 in cash per adult',a+.25]]});key('1,000 KRONOR EACH',1530,{sz:78})});
/* 4: 45 to 90 */
S(at(3),(t,a,b)=>{full('hq_ecb',t,a,b,PH.ecb);third('European Central Bank','Frankfurt, Germany',t,a-.1,1400)});
S(at(3,1.67),(t,a,b)=>{card('ar_ecb_b','hq_ecb',t,a,b,{y:760,hl:[['has doubled in 2026',at(3,1.9)],['rising from 45 to 90',at(3,2.8)]]});if(t>at(3,3.6))key('45 TO 90',1400,{sz:120,bg:RED});tag('Cyber incidents reported by banks. Not all are thefts',1560)});
/* 5: will it vanish */
S(at(4),(t,a,b)=>{phone(t,a,b,1);key('WILL IT DISAPPEAR?',1500,{sz:80})});
S(at(4,2.02),(t,a,b)=>{card('ar_ecb_c','hq_ecb',t,a,b,{y:800,hl:[['no need for people to fear their money will disappear',at(4,2.2)]]})});
S(at(4,3.23),(t,a,b)=>{card('ar_ecb_a','hq_ecb',t,a,b,{y:800,c:[0,.045,1,.955],hl:[['Anneli Tuominen',at(4,3.4)]]})});
/* 6: the real problem, one steady phone */
S(at(4,4.62),(t,a,b)=>{phone(t,a,b,2);if(t>at(5,.8)&&t<at(5,2.1))key('MONEY: STILL THERE',1500,{sz:80});if(t>=at(5,2.9))key('ACCESS: BLOCKED',1500,{sz:84,bg:RED})});
/* 7: Bank of India */
S(at(6),(t,a,b)=>{whole('hq_boi',t,a,b);key('24 DECEMBER 2026',1400,{sz:78})});
S(at(6,1.54),(t,a,b)=>card('ar_news24_a','hq_boi',t,a,b,{y:790,w:920,c:[0,.018,1,.925],hl:[['suspends online fund transfers',at(6,2.2)]]}));
S(at(6,3.56),(t,a,b)=>{card('ar_news24_b','hq_boi2',t,a,b,{y:700,hl:[['can still access their accounts',at(6,3.95)],['transaction facilities on the application have been temporarily disabled',at(6,5.5)]]});if(t>at(6,4.1))key('BALANCE: VISIBLE',1080,{sz:76});if(t>at(6,6.1))key('SENDING: STOPPED',1230,{sz:76,bg:RED})});
/* 8: India */
S(at(7),(t,a,b)=>{full('ph_upi1',t,a,b,PH.upi1);if(t>at(7,.3))key('82 CRORE UPI PAYMENTS A DAY',1300,{sz:64})});
S(at(7,1.7),(t,a,b)=>{full('ph_upi2',t,a,b,PH.upi2);key('82 CRORE UPI PAYMENTS A DAY',1300,{sz:64})});
S(at(7,2.8),(t,a,b)=>{whole('hq_rbi',t,a,b);if(t>at(7,3.6))key('RBI: NO SUCH ADVICE SO FAR',1400,{sz:66})});
S(at(7,5.03),(t,a,b)=>{full('ph_cashroom',t,a,b,PH.cash);if(t>at(7,5.3))key('DON\u2019T PANIC',1400,{sz:96})});
/* 9 */
S(at(8),(t,a,b)=>{phone(t,a,b,0);if(t>at(8,.95))key('SAFE IN THE BANK',1500,{sz:84})});
S(at(8,2.6),(t,a,b)=>{full('ph_hand',t,a,b,PH.hand);if(t>at(8,3.2))key('IN YOUR HAND?',1400,{sz:92,bg:RED})});
window.CUTS=SHOTS.map(s=>s[0]);
window.renderFrame=t=>{flat();g.globalAlpha=1;g.fillStyle='#E9E9E7';g.fillRect(0,0,W,H);let i=0;while(i+1<SHOTS.length&&t>=SHOTS[i+1][0]-1e-4)i++;g.save();SHOTS[i][1](t,SHOTS[i][0],SHOTS[i+1]?SHOTS[i+1][0]:TL.T);g.restore();subscribe(t,at(7,.15),at(7,2.75));finish(t)};
