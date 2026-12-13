const $=id=>document.getElementById(id);
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const eo=x=>{x=cl(x);return x===1?1:1-Math.pow(2,-10*x)};
const ebk=x=>{x=cl(x);const c=1.4;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const eio=x=>{x=cl(x);return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2};
const R=(t,a,b)=>cl((t-a)/(b-a));
let LT=0;
function A(id,o){const e=$(id);if(!e)return;const px=+(e.dataset.px||0);const x=(o.x||0)+px*LT,y=o.y||0;
  e.style.translate=`${x}px ${y}px`;e.style.scale=o.s===undefined?'1':String(o.s);if(o.r!==undefined)e.style.rotate=o.r+'deg';
  e.style.opacity=o.o===undefined?'1':String(o.o)}
function pop(id,t,t0,d=.4,from=1.4){const p=ebk(R(t,t0,t0+d));A(id,{o:t0<=0?1:(t<t0?0:cl((t-t0)/0.08)),s:from+(1-from)*p})}
function slide(id,t,t0,dx,dy,d=.6){const p=eo(R(t,t0,t0+d));A(id,{o:t<t0?0:1,x:dx*(1-p),y:dy*(1-p)})}
function show(id,t){A(id,{})}
function draw(id,t,t0,d){const e=$(id);const p=eio(R(t,t0,t0+d));e.querySelectorAll('path').forEach(q=>{q.setAttribute('pathLength',1);q.style.strokeDasharray='1 1';q.style.strokeDashoffset=String(1-p)})}
const yr=$('f_yr');for(let y=2026;y<=2036;y++){const s=document.createElement('span');s.textContent=y;s.id='y'+y;yr.appendChild(s)}
const S={};
S[1]=(t,d)=>{show('a_t',t);A('a_w',{r:t*32});show('a_f',t);show('a_m1',t);show('a_m2',t);draw('a_arc',t,2.0,0.8);pop('a_m3',t,TL.wheel,.4,1.6)};
S[2]=(t,d)=>{A('b_t',{s:1.12-0.12*eo(R(t,0,.7))});show('b_map',t);pop('b_c',t,0,.4,1.3);pop('b_m',t,0.15,.35,1.4);draw('b_ln',t,0.35,.5);
  A('b_dot',{s:1+0.5*Math.abs(Math.sin(t*5))});slide('b_s',t,0.55,0,-160,.5);slide('b_l',t,0.9,1400,0,1.0)};
S[3]=(t,d)=>{const sl=TL.slam;$('c_line').style.transform=`scaleX(1)`;
  ['c_0','c_1','c_2','c_3'].forEach((id,i)=>A(id,{y:-14*Math.sin(Math.PI*R(t,0.2+i*0.3,0.6+i*0.3))}));['c_l0','c_l1','c_l2','c_l3'].forEach(id=>A(id,{}));
  A('c_q',{o:t<sl?1:0,r:6+3*Math.sin(t*2),s:1+0.04*Math.sin(t*3)});
  pop('c_m',t,0,.5,1.2);
  const p=ebk(R(t,sl,sl+.3));A('c_ai',{o:t<sl?0:1,s:1.6-0.6*p});slide('c_r',t,sl+0.05,0,900,.55);pop('c_s',t,sl+0.4,.35,1.5);
  ['c_0','c_1','c_2','c_3'].forEach(id=>{if(t>sl)$(id).style.filter='sepia(.6) opacity(.75)'; else $(id).style.filter=''})};
S[4]=(t,d)=>{A('d_t',{s:1.15-0.15*eo(R(t,0,.5))});pop('d_m',t,0,.5,1.2);pop('d_p',t,0,.6,1.1);$('d_pi').style.transform=`scale(${1+0.08*t/d})`;
  draw('d_c',t,0.8,2.8);slide('d_s',t,2.2,0,300,.5);pop('d_chip',t,3.4,.4,0.5)};
S[5]=(t,d)=>{A('e_t',{s:1.08-0.08*eo(R(t,0,.6))});slide('e_h',t,0,0,260,.6);slide('e_a',t,0,0,320,.7);slide('e_k',t,0,0,380,.8);
  slide('e_q1',t,1.0,0,300,.45);slide('e_q2',t,1.6,0,300,.45);slide('e_q3',t,2.2,0,300,.45);pop('e_m',t,3.6,.4,1.5)};
S[6]=(t,d)=>{pop('f_t',t,0,.5,1.15);pop('f_y',t,0,.5,1.2);pop('f_p',t,0,.6,1.12);pop('f_m',t,2.6,.4,1.4);
  for(let y=2026;y<=2036;y++){const i=y-2026,a=0.8+i*0.45;const e=$('y'+y);e.style.opacity=t<a?0.12:1;e.style.color=(t>=a&&t<a+0.45)||(y===2036&&t>=a)?'#d3261b':'#221d18'}};
S[7]=(t,d)=>{A('g_t',{s:1.1-0.1*eo(R(t,0,.5))});pop('g_p',t,0,.6,1.1);$('g_pi').style.transform=`scale(${1+0.12*t/d})`;
  const p=eo(R(t,1.0,1.2));A('g_s',{o:t<1.0?0:1,s:2.2-1.2*p})};
S[8]=(t,d)=>{$('h_e').style.transform=`scale(${1+0.25*eio(R(t,0,d))})`;pop('h_a',t,0.1,.35,1.3);pop('h_b',t,0.6,.35,1.5)};
S[9]=(t,d)=>{A('i_t',{s:1.1-0.1*eo(R(t,0,.6))});pop('i_p',t,0,.7,1.1);$('i_pi').style.transform=`scale(${1+0.1*t/d})`;A('i_c',{o:R(t,1.0,1.4)*0.75});
  pop('i_q',t,TL.qpop,.45,2.2);pop('i_tag',t,TL.qpop+0.6,.4,1.4)};
window.seek=function(T){const n=TL.scenes.length;
  for(let i=1;i<=n;i++){const [a,b]=TL.scenes[i-1];const e=$('s'+i);const on=(T>=a&&T<b)||(i===n&&T>=b);e.style.display=on?'block':'none';
    if(on){LT=T-a;const d=b-a;S[i](LT,d);e.querySelector('.cam').style.transform=`scale(${1+0.04*eio(LT/d)})`}}};
window.seek(0);
