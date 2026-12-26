/* The child is only ever this crayon drawing. Lines wobble on twos ("boil"). kid(t,x,y,s,{mood,mouth,phone}) : x,y = feet, s = scale (1 = about 900 px tall). */
function crayon(pts,o={}){const b=o.b||0,w=o.lw||13;g.beginPath();pts.forEach((p,i)=>{const n=i*7.3+b*31.7+(o.sd||0),X=p[0]+(rnd(n)-.5)*7,Y=p[1]+(rnd(n+3.1)-.5)*7;if(!i)g.moveTo(X,Y);else{const q=pts[i-1];g.quadraticCurveTo((q[0]+X)/2+(rnd(n+5)-.5)*6,(q[1]+Y)/2+(rnd(n+8)-.5)*6,X,Y)}});if(o.close)g.closePath();if(o.fill){g.fillStyle=o.fill;g.fill()}if(o.edge){g.strokeStyle='#FFFDF6';g.lineWidth=w+30;g.stroke()}else if(o.c!==0){g.strokeStyle=o.c||'#23303B';g.lineWidth=w;g.stroke()}}
const ring=(x,y,rx,ry,n=18)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.2832)*rx,y+Math.sin(i/n*6.2832)*ry]);
function kid(t,x,y,s,o={}){const b=Math.floor(t*8)%4,tilt=o.tilt||0;g.save();g.translate(x,y);g.scale(s,s);g.lineCap=g.lineJoin='round';
  const body=[[-120,-430],[120,-430],[165,-130],[-165,-130]],legL=[[-80,-135],[-88,-20],[-150,-12]],legR=[[80,-135],[88,-20],[150,-12]],armL=[[-125,-400],[-230,-300],[-250,-190]],armR=[[125,-400],[265,-420],[222,-560]],free=[[125,-400],[235,-300],[250,-190]],head=ring(0,-620,205,195),R=o.phone===0?free:armR;
  g.shadowColor='rgba(8,18,26,.35)';g.shadowBlur=30;g.shadowOffsetY=18;for(const p of[body,head])crayon(p,{edge:1,close:1,b,fill:'#FFFDF6'});for(const p of[legL,legR,armL,R])crayon(p,{edge:1,b,lw:34});g.shadowColor='transparent';
  for(const p of[legL,legR])crayon(p,{b,lw:34,c:'#2E6FD0'});for(const p of[armL,R])crayon(p,{b,lw:34,c:'#E0262E'});
  crayon(body,{b,close:1,fill:'#FF6B5E'});for(let i=0;i<3;i++)crayon([[-128-i*13,-365+i*80],[0,-358+i*80],[128+i*13,-365+i*80]],{b,lw:18,c:'#FFFDF6',sd:i});
  g.save();g.translate(0,-440);g.rotate(tilt);g.translate(0,440);crayon(head,{b,close:1,fill:'#FFD9A8'});
  for(let i=0;i<7;i++)crayon([[-120+i*40,-790+Math.abs(i-3)*14],[-150+i*50,-862+Math.abs(i-3)*20]],{b,lw:20,c:'#8A4B1E',sd:i});
  for(const e of[-72,72])crayon(ring(e,-640,o.blink?16:13,o.blink?3:19,8),{b,close:1,fill:'#23303B',lw:6});
  for(const e of[-125,125]){g.fillStyle='rgba(255,90,90,.35)';g.beginPath();g.arc(e,-575,30,0,7);g.fill()}
  if(o.mouth==='o')crayon(ring(0,-545,20,24,10),{b,close:1,fill:'#7A1E22',lw:8});else if(o.mouth==='flat')crayon([[-46,-545],[0,-543],[46,-545]],{b,lw:12});else crayon([[-70,-568],[-35,-530],[0,-520],[35,-530],[70,-568]],{b,lw:12});
  if(o.phone!==0){crayon([[232,-700],[258,-690],[244,-520],[214,-530]],{b,close:1,edge:1,fill:'#FFFDF6'});crayon([[232,-700],[258,-690],[244,-520],[214,-530]],{b,close:1,fill:'#FFC629',lw:11})}
  g.restore();g.restore()}
/* speech bubble: centre, size, tail tip, k = scale of the pop */
function bubble(x,y,w,h,tx,ty,k=1,o={}){if(k<=0)return;g.save();g.translate(tx,ty);g.scale(k,k);g.translate(-tx,-ty);const r=Math.min(w,h)*.3;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,r);const s=o.up?-1:1,bx=clamp(tx,x-w/2+r+50,x+w/2-r-50),by=y+s*h/2;if(!o.plain){g.moveTo(bx-46,by-s*4);g.lineTo(tx,ty);g.lineTo(bx+46,by-s*4);}g.shadowColor='rgba(8,18,26,.4)';g.shadowBlur=30;g.shadowOffsetY=16;g.fillStyle=o.bg||WH;g.fill();g.restore()}
