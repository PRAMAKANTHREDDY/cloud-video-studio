// Designer babies Short: one HTML timeline, window.seek(t). Build: node build.mjs -> preview.html
import fs from 'fs';
const maps = JSON.parse(fs.readFileSync('/home/user/pv/maps.json'));
const KN = fs.existsSync('/home/user/pv/knots.json') ? JSON.parse(fs.readFileSync('/home/user/pv/knots.json')) : null;
const F = 'file:///home/user/fonts/', C = 'file:///home/user/pv/cut/', I = 'file:///home/user/pv/img/';

// ---------- DNA helix rungs (positions computed in JS each frame) ----------
const NR = 30;
let helix = '';
for (let i = 0; i < NR; i++) helix += `<line class="rung" data-i="${i}" stroke-linecap="round"/>`;
for (let i = 0; i < NR; i++) helix += `<circle class="ba" data-i="${i}"/><circle class="bb" data-i="${i}"/>`;
const helixSvg = (id) => `<svg id="${id}" class="helix" width="1080" height="1920" viewBox="0 0 1080 1920">${helix}</svg>`;

// jail bars
let bars = '';
for (let i = 0; i < 8; i++) bars += `<div class="bar" style="left:${30 + i * 140}px"></div>`;

// coins
let coins = '';
for (let i = 0; i < 28; i++) coins += `<div class="coin" data-i="${i}"><b>₹</b></div>`;

// ladder rungs
let rungs = '';
for (let i = 0; i < 9; i++) rungs += `<div class="lrung" style="top:${i * 120}px"></div>`;

// sparkles
const spark = (x, y, s, c = '#F2B705') => `<svg class="a spk" style="left:${x}px;top:${y}px" width="${s}" height="${s}" viewBox="0 0 40 40"><path d="M20 0 L24 16 L40 20 L24 24 L20 40 L16 24 L0 20 L16 16Z" fill="${c}"/></svg>`;

const babyIcon = `<svg viewBox="0 0 120 120" width="100%"><circle cx="60" cy="60" r="58" fill="#FFE4C8"/><path d="M30 40 Q60 0 90 40 Q78 28 60 30 Q42 28 30 40Z" fill="#6B4A2E"/><circle cx="44" cy="62" r="6" fill="#2A1C12"/><circle cx="76" cy="62" r="6" fill="#2A1C12"/><path d="M48 84 Q60 94 72 84" stroke="#C0563C" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="34" cy="78" r="8" fill="#FFB4A0" opacity=".6"/><circle cx="86" cy="78" r="8" fill="#FFB4A0" opacity=".6"/></svg>`;

const scissors = `<svg viewBox="0 0 300 160" width="100%"><g id="bladeA"><path d="M150 80 L290 40 L296 52 Z" fill="#D9DEE3" stroke="#222" stroke-width="4"/><circle cx="70" cy="40" r="34" fill="none" stroke="#E5383B" stroke-width="18"/><path d="M98 52 L150 80" stroke="#E5383B" stroke-width="18" stroke-linecap="round"/></g><g id="bladeB"><path d="M150 80 L290 120 L296 108 Z" fill="#C5CBD1" stroke="#222" stroke-width="4"/><circle cx="70" cy="120" r="34" fill="none" stroke="#E5383B" stroke-width="18"/><path d="M98 108 L150 80" stroke="#E5383B" stroke-width="18" stroke-linecap="round"/></g><circle cx="150" cy="80" r="8" fill="#222"/></svg>`;

const crown = `<svg viewBox="0 0 200 130" width="100%"><path d="M10 120 L20 30 L65 75 L100 10 L135 75 L180 30 L190 120 Z" fill="#F2B705" stroke="#8A5A00" stroke-width="6" stroke-linejoin="round"/><circle cx="100" cy="10" r="10" fill="#E5383B"/><circle cx="20" cy="30" r="9" fill="#14B8A6"/><circle cx="180" cy="30" r="9" fill="#14B8A6"/><rect x="10" y="104" width="180" height="16" fill="#D99A00"/></svg>`;

const leaf = (x, y, s, r) => `<svg class="a leaf" style="left:${x}px;top:${y}px;transform:rotate(${r}deg)" width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M10 90 Q10 10 90 10 Q90 90 10 90Z" fill="#22A559"/><path d="M10 90 L70 30" stroke="#0E6B35" stroke-width="5"/></svg>`;

const html = `<!doctype html><meta charset=utf-8><style>
@font-face{font-family:Anton;src:url(${F}Anton-Regular.ttf)}@font-face{font-family:Inter;src:url(${F}Inter.ttf)}
@font-face{font-family:Mark;src:url(${F}PermanentMarker.ttf)}@font-face{font-family:Arch;src:url(${F}ArchivoBlack-Regular.ttf)}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;background:#E7E3DA;font-family:Inter;color:#151515;position:relative}
.a{position:absolute}
#cam{position:absolute;inset:0;transform-origin:540px 900px}
.s{position:absolute;inset:0;display:none;overflow:hidden;transform-origin:540px 900px}
.paper{position:absolute;inset:-60px;background:#E7E3DA}
.paper::before{content:"";position:absolute;inset:0;background:radial-gradient(circle,#00000014 1.6px,transparent 2px) 0 0/16px 16px;opacity:.55}
.paper::after{content:"";position:absolute;inset:0;background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/><feColorMatrix values='0 0 0 0 .3  0 0 0 0 .25  0 0 0 0 .2  0 0 0 .22 0'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>");mix-blend-mode:multiply}
.H{font-family:Anton;line-height:.92;letter-spacing:1px;white-space:nowrap}
.stk{filter:drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(-14px -6px 0 #F26A1B) drop-shadow(0 26px 30px rgba(0,0,0,.28))}
.stkw{filter:drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(0 22px 26px rgba(0,0,0,.3))}
.bw{filter:grayscale(1) contrast(1.15) drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(-14px -6px 0 #F26A1B) drop-shadow(0 26px 30px rgba(0,0,0,.28))}
.edge{position:absolute;top:0;bottom:0;width:16px;background:#F26A1B;z-index:70}
#prog{position:absolute;left:0;bottom:0;height:14px;background:#F26A1B;z-index:70}
.chip{display:inline-block;background:#151515;color:#fff;font:800 40px Inter;padding:14px 26px;border-radius:14px;white-space:nowrap}
.stamp{font-family:Anton;color:#E5383B;border:12px solid #E5383B;border-radius:18px;padding:10px 34px;font-size:110px;line-height:1;background:#ffffffcc;white-space:nowrap;mix-blend-mode:multiply}
.card{background:#ffffffee;border-radius:34px;box-shadow:0 30px 60px rgba(0,0,0,.18),0 0 0 4px #fff;padding:30px 36px}
#cap{position:absolute;left:0;right:0;top:1440px;text-align:center;z-index:80;font-family:Anton;font-size:96px;line-height:1;color:#fff;
 -webkit-text-stroke:0;text-shadow:0 0 0 #000,5px 5px 0 #151515,-5px -5px 0 #151515,5px -5px 0 #151515,-5px 5px 0 #151515,0 7px 0 #151515,0 -7px 0 #151515,7px 0 0 #151515,-7px 0 0 #151515,0 14px 20px rgba(0,0,0,.35)}
#cap span{display:inline-block;margin:0 .14em}
#cap .k{color:#FFD400}
#flash{position:absolute;inset:0;background:#fff;opacity:0;z-index:90;pointer-events:none}
.rung{stroke-width:14}
/* scene 1 */
#rays{left:-460px;top:-500px;width:2000px;height:2000px;border-radius:50%;background:repeating-conic-gradient(#F7D9B8 0 8deg,#EFE6D8 8deg 16deg);opacity:.9}
#pod{left:190px;top:1410px;width:700px;height:200px;border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#fff 0,#F2D58A 40%,#C99A2E 75%,#8A6418 100%);box-shadow:0 30px 50px rgba(0,0,0,.25)}
#tag{left:620px;top:1020px;width:400px;transform-origin:215px -60px}
#tag .t{background:repeating-linear-gradient(45deg,#8E1B3A 0 18px,#A8274A 18px 36px);border:10px solid #E2B33C;border-radius:26px 26px 26px 26px;padding:22px 26px;color:#fff;text-align:center;box-shadow:0 20px 30px rgba(0,0,0,.25)}
#tag .t small{display:block;font:800 30px Inter;color:#FFE7A3;letter-spacing:2px}
#tag .t b{font:400 64px Anton;letter-spacing:1px}
#tag .str{position:absolute;left:210px;top:-120px;width:6px;height:124px;background:#7a5a2a}
#tag .hole{position:absolute;left:198px;top:-2px;width:30px;height:30px;border-radius:50%;background:#E7E3DA;border:6px solid #E2B33C}
/* scene 2 */
.opt{left:520px;width:520px}
.opt h4{font:900 34px Inter;letter-spacing:3px;color:#666}
.opt .v{font:400 84px Anton;color:#151515}
.trk{height:22px;border-radius:11px;background:#DDD6CA;margin-top:14px;overflow:hidden}.trk i{display:block;height:100%;background:linear-gradient(90deg,#F26A1B,#FFB347);border-radius:11px}
.sw{display:inline-block;width:76px;height:76px;border-radius:50%;margin:16px 14px 0 0;box-shadow:inset 0 -8px 0 rgba(0,0,0,.2)}
#ring{width:96px;height:96px;border-radius:50%;border:8px solid #151515;top:0}
#selbtn{left:520px;top:1220px;width:520px;height:130px;border-radius:65px;background:#151515;color:#fff;font:400 72px Anton;text-align:center;line-height:130px;letter-spacing:2px}
#cursor{width:90px}
/* scene 3 */
#film{left:-100px;top:420px;width:1300px;height:330px;background:#151515;transform-origin:650px 165px}
#film .holes{position:absolute;left:0;right:0;height:34px;background:repeating-linear-gradient(90deg,transparent 0 22px,#E7E3DA 22px 52px,transparent 52px 74px)}
#film .fr{position:absolute;top:60px;width:300px;height:210px;background:linear-gradient(160deg,#3B4A7A,#141A33);border-radius:8px;color:#9FB4FF;font:400 70px Anton;text-align:center;line-height:210px}
#strike{left:40px;top:560px;height:40px;background:#E5383B;border-radius:20px;transform:rotate(-8deg);transform-origin:0 50%}
#usmap{left:50px;top:700px;width:980px}
#pin{width:70px;height:70px;border-radius:50%;background:#E5383B;border:8px solid #fff;box-shadow:0 10px 20px rgba(0,0,0,.3)}
#pinr{width:70px;height:70px;border-radius:50%;border:8px solid #E5383B}
/* scene 4 */
#lens{left:430px;top:430px;width:640px;height:640px;border-radius:50%;overflow:hidden;border:26px solid #2B2F36;box-shadow:0 0 0 10px #9AA3AE,0 40px 70px rgba(0,0,0,.35),inset 0 0 60px rgba(0,0,0,.4)}
#lens img{position:absolute;left:-480px;top:-140px;height:860px}
#lens .x{position:absolute;inset:0;background:linear-gradient(#fff6 0 0) center/2px 100% no-repeat,linear-gradient(#fff6 0 0) center/100% 2px no-repeat}
#scan{left:0;right:0;height:10px;background:#14B8A6;box-shadow:0 0 30px 10px #14B8A688}
/* scene 5 */
.row{left:40px;width:1000px;height:200px}
.row .emb{position:absolute;left:0;top:10px;width:180px;height:180px}
.row .num{position:absolute;left:150px;top:0;font:400 50px Anton;color:#fff;background:#151515;border-radius:30px;width:60px;height:60px;text-align:center;line-height:60px}
.row .bars{position:absolute;left:220px;top:28px;width:560px}
.row .bl{display:flex;align-items:center;height:48px}
.row .bl span{width:190px;font:900 26px Inter;letter-spacing:1px;color:#333}
.row .bl .tk{flex:1;height:26px;background:#D7D0C3;border-radius:13px;overflow:hidden}.row .bl .tk i{display:block;height:100%;border-radius:13px}
.row .sc{position:absolute;right:0;top:30px;width:190px;height:140px;border-radius:26px;background:#fff;box-shadow:0 12px 24px rgba(0,0,0,.15);font:400 96px Anton;text-align:center;line-height:140px}
#crownW{width:300px}
/* scene 7 */
.helix{position:absolute;left:0;top:0}
#scis{width:420px}
/* scene 8 */
.odo{display:inline-block;height:300px;overflow:hidden;vertical-align:top}
.odo div{font:400 300px/300px Anton;color:#151515}
#cnmap{left:-10px;top:520px;width:640px}
#print8{left:560px;top:470px;width:470px;background:#fff;padding:18px 18px 70px;box-shadow:0 30px 50px rgba(0,0,0,.3)}#print8 img{width:100%;display:block;filter:contrast(1.05) saturate(1.1)}#print8 p{font:800 26px Inter;margin-top:12px;color:#333}
.tape{position:absolute;width:150px;height:46px;background:#FFE58Acc;top:-20px}
#clip{left:70px;top:1080px;width:940px;background:#F8F5EC;padding:34px 40px 40px;box-shadow:0 30px 50px rgba(0,0,0,.25);border-radius:6px}
#clip .mast{font:italic 900 30px Georgia,serif;letter-spacing:4px;border-bottom:4px double #151515;padding-bottom:12px;color:#151515}
#clip .hd{font:900 76px/1.05 Georgia,serif;margin-top:18px;color:#151515}
#clip .hl{background:linear-gradient(#FFD400,#FFD400) no-repeat 0 80%/0% 60%}
/* scene 9 */
.bar{position:absolute;top:0;width:58px;height:1920px;background:linear-gradient(90deg,#3A3F47,#AEB6C1 35%,#5B626C 60%,#22262B);box-shadow:10px 0 24px rgba(0,0,0,.35)}
#xbar{left:0;right:0;height:60px;background:linear-gradient(#AEB6C1,#3A3F47);box-shadow:0 12px 24px rgba(0,0,0,.3)}
/* scene 10 */
#ptag{left:150px;top:560px;width:780px;transform-origin:390px -200px}
#ptag .t{background:linear-gradient(160deg,#FFE27A,#F2B705 50%,#C98A00);border-radius:40px;padding:60px 40px;text-align:center;box-shadow:0 40px 60px rgba(0,0,0,.3),inset 0 0 0 10px #fff6}
#ptag .t small{display:block;font:900 40px Inter;letter-spacing:6px;color:#5A3A00}
#ptag .t b{display:block;font:400 190px/1 Anton;color:#151515}
#ptag .str{position:absolute;left:386px;top:-220px;width:8px;height:226px;background:#151515}
.coin{position:absolute;width:150px;height:56px;border-radius:50%;background:radial-gradient(ellipse at 50% 40%,#FFE27A,#E0A800 70%,#9A6B00);border:4px solid #8A5A00;box-shadow:0 8px 0 #8A5A00;text-align:center}
.coin b{font:400 34px/50px Anton;color:#6B4500}
/* scene 11 */
#halo{left:40px;top:180px;width:1000px;height:1000px;border-radius:50%;background:radial-gradient(circle,#FFF4C2 0,#FFD45A 35%,#F2B70500 70%)}
#hrays{left:-210px;top:-70px;width:1500px;height:1500px;border-radius:50%;background:repeating-conic-gradient(#FFE08A88 0 6deg,transparent 6deg 18deg);-webkit-mask:radial-gradient(circle,#000 30%,transparent 70%)}
.badge{width:190px;height:190px;border-radius:50%;background:#fff;border:10px solid #F2B705;box-shadow:0 16px 30px rgba(0,0,0,.2);text-align:center;display:flex;align-items:center;justify-content:center;flex-direction:column;font:900 26px/1.05 Inter;color:#151515}
.badge b{font:400 64px/1 Anton;color:#F26A1B}
/* scene 12 */
#L12{left:0;top:0;width:540px;height:1920px;background:#CFCAC0;overflow:hidden}
#R12{left:540px;top:0;width:540px;height:1920px;background:linear-gradient(180deg,#FFE7A0,#F6C945);overflow:hidden}
.lad{position:absolute;width:300px;height:1080px}
.lad::before,.lad::after{content:"";position:absolute;top:0;bottom:0;width:22px;background:#7A5230;border-radius:11px}
.lad::after{right:0}.lad::before{left:0}
.lrung{position:absolute;left:0;right:0;height:18px;background:#9A6A3E;border-radius:9px}
#q{font:400 420px/1 Anton;color:#E5383B;-webkit-text-stroke:10px #fff;paint-order:stroke}
/* scene 13 */
#L13{left:0;top:0;width:540px;height:1920px;background:#BFEDE6;overflow:hidden}
#R13{left:540px;top:0;width:540px;height:1920px;background:#CDEFC9;overflow:hidden}
.pl{font:400 120px/1 Anton;text-align:center;width:540px;left:0}
#loopmask{position:absolute;inset:0;z-index:85;display:none}
</style>
<div id="cam">
<!-- S1 hook -->
<div class="s" id="s1"><div class="paper"></div><div class="a" id="rays"></div>
 <div class="a H" id="t1a" style="left:0;width:1080px;text-align:center;top:270px;font-size:215px;color:#151515">DESIGNER</div>
 <div class="a H" id="t1b" style="left:0;width:1080px;text-align:center;top:460px;font-size:300px;color:#F26A1B;-webkit-text-stroke:8px #151515;paint-order:stroke">BABIES</div>
 <div class="a" id="pod"></div>
 <img class="a stk" id="baby1" src="${C}baby.png">
 <div class="a" id="tag"><div class="str"></div><div class="t"><div class="hole"></div><small>LIKE DESIGNER</small><b>SAREES...</b></div></div>
 ${spark(860, 300, 70)}${spark(120, 980, 54, '#F26A1B')}${spark(930, 1060, 46, '#14B8A6')}
</div>
<!-- S2 configurator -->
<div class="s" id="s2"><div class="paper"></div>
 <div class="a" style="inset:0;background:linear-gradient(#0000000d 2px,transparent 2px) 0 0/80px 80px,linear-gradient(90deg,#0000000d 2px,transparent 2px) 0 0/80px 80px"></div>
 <div class="a H" id="t2" style="left:40px;top:120px;font-size:150px">BUILD YOUR <span style="color:#F26A1B">BABY</span></div>
 <img class="a stk" id="baby2" src="${C}baby.png">
 <div class="a card opt" id="o1" style="top:420px"><h4>HEIGHT</h4><div class="v" id="hv">4'10"</div><div class="trk"><i id="hbar"></i></div></div>
 <div class="a card opt" id="o2" style="top:690px"><h4>EYE COLOUR</h4><div style="position:relative"><span class="sw" style="background:#3B82F6"></span><span class="sw" style="background:#22A559"></span><span class="sw" style="background:#7B4A26"></span><span class="sw" style="background:#9CA3AF"></span><div class="a" id="ring"></div></div></div>
 <div class="a card opt" id="o3" style="top:960px"><h4>IQ</h4><div class="v" id="iqv">100</div><div class="trk"><i id="iqbar" style="background:linear-gradient(90deg,#14B8A6,#5EEAD4)"></i></div></div>
 <div class="a" id="selbtn">SELECT ✓</div>
 <svg class="a" id="cursor" viewBox="0 0 60 80"><path d="M4 4 L4 64 L20 50 L32 76 L42 72 L30 46 L52 46 Z" fill="#fff" stroke="#151515" stroke-width="5" stroke-linejoin="round"/></svg>
</div>
<!-- S3 not a movie -->
<div class="s" id="s3"><div class="paper"></div>
 <div class="a H" id="t3" style="left:0;width:1080px;text-align:center;top:140px;font-size:190px">NOT A <span style="color:#E5383B">MOVIE.</span></div>
 <svg class="a" id="usmap" viewBox="0 0 980 680"><defs><pattern id="ht" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="4.2" fill="#1D3B8F"/></pattern></defs><path d="${maps.usPath}" fill="url(#ht)" stroke="#151515" stroke-width="5" stroke-linejoin="round"/></svg>
 <div class="a" id="pinr"></div><div class="a" id="pin"></div>
 <img class="a stk" id="par3" src="${C}parents.png">
 <div class="a H" id="usa" style="left:50px;top:1060px;font-size:190px;color:#fff;-webkit-text-stroke:10px #151515;paint-order:stroke">USA</div>
 <div class="a" id="film"><div class="holes" style="top:10px"></div><div class="holes" style="bottom:10px"></div>
   <div class="fr" style="left:30px">SCI-FI</div><div class="fr" style="left:350px">MOVIE</div><div class="fr" style="left:670px">2099?</div><div class="fr" style="left:990px">SCI-FI</div></div>
 <div class="a" id="strike"></div>
 <div class="a stamp" id="st3" style="left:40px;top:1290px;font-size:64px;z-index:5">ALREADY STARTED</div>
</div>
<!-- S4 lab -->
<div class="s" id="s4"><div class="paper"></div>
 <div class="a H" id="t4" style="left:40px;top:110px;font-size:150px">LAB-MADE<br><span style="color:#14B8A6">EMBRYOS</span></div>
 <img class="a stk" id="sci" src="${C}scientist.png">
 <div class="a" id="lens"><img id="icsi" src="${I}icsi.jpg"><div class="x"></div><div class="a" id="scan"></div></div>
 <div class="a chip" id="c4" style="left:560px;top:1130px;background:#14B8A6">DNA CHECK ✓</div>
</div>
<!-- S5/S6 scorecard -->
<div class="s" id="s5"><div class="paper"></div>
 <div class="a H" id="t5" style="left:40px;top:100px;font-size:130px">EMBRYO <span style="color:#F26A1B">SCORECARD</span></div>
 ${[0, 1, 2, 3, 4].map(i => `<div class="a row" id="r${i}"><img class="emb stkw" src="${C}embryo${i}.png" style="border-radius:50%"><div class="num">${i + 1}</div><div class="bars">
  <div class="bl"><span>NO DISEASE</span><div class="tk"><i style="background:#14B8A6"></i></div></div>
  <div class="bl"><span>HEIGHT</span><div class="tk"><i style="background:#F26A1B"></i></div></div>
  <div class="bl"><span>IQ</span><div class="tk"><i style="background:#6D4AFF"></i></div></div></div><div class="sc">0</div></div>`).join('')}
 <div class="a" id="crownW">${crown}</div>
 <img class="a stk" id="baby6" src="${C}baby.png">
 <div class="a stamp" id="st6" style="left:200px;top:1180px">SELECTED</div>
 <div class="a H" id="t6" style="left:0;width:1080px;text-align:center;top:120px;font-size:170px">TOP <span style="color:#F26A1B">SCORE</span></div>
</div>
<!-- S7 DNA cut -->
<div class="s" id="s7"><div class="paper"></div><div class="a" style="inset:0;background:radial-gradient(circle at 50% 50%,#ffffffaa,transparent 60%)"></div>
 <div class="a" id="hx7" style="inset:0">${helixSvg('h7')}</div>
 <div class="a" id="scis">${scissors}</div>
 <div class="a H" id="w1" style="left:50px;top:140px;font-size:210px">CUT.</div>
 <div class="a H" id="w2" style="left:560px;top:140px;font-size:210px;color:#14B8A6">EDIT.</div>
 <div class="a H" id="w3" style="left:300px;width:780px;text-align:center;top:1150px;font-size:300px;color:#fff;-webkit-text-stroke:12px #151515;paint-order:stroke">DNA</div>
 <img class="a stk" id="sci7" src="${C}scientist.png">
 <div class="a chip" id="c7" style="left:640px;top:820px;background:#E5383B">CRISPR</div>
</div>
<!-- S8 2018 China -->
<div class="s" id="s8"><div class="paper"></div>
 <div class="a" id="yr" style="left:0;width:1080px;text-align:center;top:150px"><span class="odo"><div>2</div></span><span class="odo"><div>0</div></span><span class="odo"><div>1</div></span><span class="odo" id="odo4"><div>5</div><div>6</div><div>7</div><div>8</div></span></div>
 <svg class="a" id="cnmap" viewBox="0 0 980 800"><defs><pattern id="htr" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="4.4" fill="#E5383B"/></pattern></defs><path d="${maps.cnPath}" fill="url(#htr)" stroke="#151515" stroke-width="5" stroke-linejoin="round"/></svg>
 <div class="a" id="print8"><div class="tape" style="left:160px;transform:rotate(-4deg)"></div><img src="${I}hjk_summit.jpg"><p>HONG KONG SUMMIT · NOV 2018</p></div>
 <div class="a H" id="cnl" style="left:90px;top:760px;font-size:140px;color:#fff;-webkit-text-stroke:10px #151515;paint-order:stroke">CHINA</div>
 <div class="a" id="clip"><div class="mast">THE SCIENCE DAILY · 2018</div><div class="hd" id="hd8"></div></div>
</div>
<!-- S9 He Jiankui -->
<div class="s" id="s9"><div class="paper"></div>
 <div class="a H" id="t9a" style="left:0;width:1080px;text-align:center;top:170px;font-size:300px;color:#151515">HE</div>
 <div class="a H" id="t9b" style="left:0;width:1080px;text-align:center;top:420px;font-size:250px;color:#F26A1B;-webkit-text-stroke:8px #151515;paint-order:stroke">JIANKUI</div>
 <img class="a bw" id="hjk" src="${C}hejiankui.png">
 <div class="a chip" id="c9" style="left:60px;top:1060px">SCIENTIST · CHINA</div>
 <div class="a stkw" id="tw1" style="width:230px">${babyIcon}</div><div class="a stkw" id="tw2" style="width:230px">${babyIcon}</div>
 <div class="a chip" id="c9b" style="left:790px;top:720px;background:#F26A1B">TWINS</div>
 <div class="a" id="bars">${bars}<div class="a" id="xbar" style="top:330px"></div><div class="a" id="xbar2" style="left:0;right:0;height:60px;top:1250px;background:linear-gradient(#AEB6C1,#3A3F47)"></div></div>
 <div class="a stamp" id="st9" style="left:110px;top:1140px">3 YEARS JAIL</div>
</div>
<!-- S10 crores -->
<div class="s" id="s10"><div class="paper"></div><div class="a" id="v10" style="inset:0;box-shadow:inset 0 0 220px 40px #E5383B55"></div>
 <div class="a H" id="t10" style="left:0;width:1080px;text-align:center;top:120px;font-size:200px">NOT <span style="color:#E5383B">FREE.</span></div>
 <div class="a" id="ptag"><div class="str"></div><div class="t"><small>PRICE</small><b id="crv">₹ 0</b></div></div>
 <div class="a" id="coins">${coins}</div>
 <img class="a stk" id="par10" src="${C}parents.png">
</div>
<!-- S11 rich kid -->
<div class="s" id="s11"><div class="paper"></div><div class="a" id="hrays"></div><div class="a" id="halo"></div>
 <div class="a H" id="t11a" style="left:0;width:1080px;text-align:center;top:180px;font-size:300px;color:#151515">BORN</div>
 <div class="a H" id="t11b" style="left:0;width:1080px;text-align:center;top:430px;font-size:330px;color:#F2B705;-webkit-text-stroke:10px #151515;paint-order:stroke">RICH</div>
 <div class="a badge" id="b1"><b>0%</b>DISEASE</div><div class="a badge" id="b2"><b>IQ↑</b>SUPER SMART</div><div class="a badge" id="b3"><b>6'1"</b>TALL</div>
 <img class="a stk" id="rich" src="${C}richkid.png">
 ${spark(110, 380, 70)}${spark(900, 700, 60)}${spark(860, 300, 40)}
</div>
<!-- S12 compete -->
<div class="s" id="s12"><div class="a" id="L12"><div class="a lad" id="lad1" style="left:120px;top:420px">${rungs}</div><img class="a stkw" id="mid" src="${C}midkid.png"></div>
 <div class="a" id="R12"><div class="a lad" style="left:120px;top:420px">${rungs}</div><img class="a stk" id="rich12" src="${C}richkid.png"></div>
 <div class="a" id="div12" style="left:530px;top:0;width:20px;height:1920px;background:#151515"></div>
 <div class="a chip" id="lm" style="left:40px;top:330px">MIDDLE CLASS</div><div class="a chip" id="lr" style="left:620px;top:330px;background:#F2B705;color:#151515">RICH</div>
 <div class="a H" id="t12" style="left:0;width:1080px;text-align:center;top:120px;font-size:118px">CAN THEY <span style="color:#E5383B">COMPETE?</span></div>
 <div class="a" id="q" style="left:400px;top:700px">?</div>
</div>
<!-- S13 poll -->
<div class="s" id="s13"><div class="a" id="L13"><div class="a" id="hx13" style="left:-270px;top:-80px;transform:scale(.55);transform-origin:540px 960px">${helixSvg('h13')}</div>
  <div class="a pl H" style="top:1150px;color:#0F766E;z-index:3;-webkit-text-stroke:8px #fff;paint-order:stroke">EDIT<br>DNA</div></div>
 <div class="a" id="R13">${leaf(40, 340, 170, -20)}${leaf(330, 260, 150, 30)}${leaf(380, 820, 120, 60)}<img class="a stk" id="baby13" src="${C}baby.png"><div class="a pl H" style="top:1150px;color:#166534;z-index:3;-webkit-text-stroke:8px #fff;paint-order:stroke">NATURE</div></div>
 <div class="a" id="div13" style="left:530px;top:0;width:20px;height:1920px;background:#151515"></div>
 <div class="a H" id="vs" style="left:430px;top:820px;width:220px;height:220px;border-radius:50%;background:#151515;color:#FFD400;font-size:110px;text-align:center;line-height:220px">OR</div>
 <div class="a" id="cm" style="left:0;width:1080px;text-align:center;top:150px"><span class="chip" style="font-size:52px;padding:20px 34px;background:#F26A1B">COMMENT cheyyandi ↓</span></div>
</div>
</div>
<div class="edge" style="left:0"></div><div class="edge" style="right:0"></div><div id="prog"></div>
<div id="cap"></div><div id="flash"></div>
<script>
const maps=${JSON.stringify({pin:maps.pin,sz:maps.sz})};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const EO=x=>x>=1?1:1-Math.pow(2,-10*x), EI=x=>x*x*x, IO=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const BO=x=>{const c1=2.2,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const k=(t,a,b,e=EO)=>e(cl((t-a)/(b-a)));
const L=(a,b,p)=>a+(b-a)*p;
const tf=(el,o)=>{if(typeof el==='string')el=$(el);if(!el)return;const {x=0,y=0,s=1,r=0,o:op=1,sx,sy,blur=0}=o;
 el.style.transform=\`translate(\${x}px,\${y}px) rotate(\${r}deg) scale(\${sx??s},\${sy??s})\`;el.style.opacity=op;if(o.blur!==undefined)el.style.filter=blur>0.3?\`blur(\${blur}px)\`:'';};
const place=(el,l,t,w)=>{el=$(el);el.style.left=l+'px';el.style.top=t+'px';if(w)el.style.width=w+'px';};
const shakeAt=(t,t0,amp=26,d=.35)=>{const p=(t-t0)/d;if(p<0||p>1)return[0,0];const a=amp*(1-p);return[Math.sin(t*95)*a,Math.cos(t*77)*a];};
const W=1080;
// ---------- scene timeline ----------
const S=[[0,2.6],[2.6,6.0],[6.0,8.6],[8.6,11.2],[11.2,17.0],[17.0,20.6],[20.6,23.6],[23.6,27.0],[27.0,31.0],[31.0,35.6],[35.6,40.0],[40.0,44.0]];
const ids=['s1','s2','s3','s4','s5','s7','s8','s9','s10','s11','s12','s13'];
// transition into scene i (index>0): type
const TR={1:'whip',2:'whip',3:'zoom',4:'zoomlens',5:'flash',6:'whipv',7:'whip',8:'flash',9:'whip',10:'wipe',11:'whip'};
const TD=.32;
// captions [t0,t1,words, key]
const CAP=[[0,1.3,'DESIGNER BABIES','BABIES'],[1.3,2.6,'TECH VACHESINDI','TECH'],[2.6,4.4,'HEIGHT · EYES','EYES'],[4.4,6.0,'IQ KUDA SELECT','SELECT'],
[6.0,7.3,'NOT A MOVIE','NOT'],[7.3,8.6,'USA LO ALREADY','ALREADY'],[8.6,9.9,'LAB EMBRYOS','LAB'],[9.9,11.2,'DNA CHECK','DNA'],
[11.2,12.9,'NO DISEASE?','DISEASE?'],[12.9,14.6,'HEIGHT · IQ MARKS','MARKS'],[14.6,17.0,'TOP SCORE BABY','TOP SCORE'],
[17.0,18.8,'INKA SHOCKING','SHOCKING'],[18.8,20.6,'DNA CUT & EDIT','CUT'],[20.6,23.6,'2018 · CHINA','2018'],
[23.6,25.3,'EDITED TWINS','TWINS'],[25.3,27.0,'DIRECT JAIL','JAIL'],[27.0,28.8,'ASALU BHAYAM','BHAYAM'],[28.8,31.0,'COSTS CRORES','CRORES'],
[31.0,33.3,'RICH KIDS','RICH'],[33.3,35.6,'SUPER SMART','SMART'],[35.6,37.8,'MIDDLE CLASS?','MIDDLE'],[37.8,40.0,'POTI PADAGALARA?','POTI'],
[40.0,42.0,'DNA EDIT?','EDIT?'],[42.0,43.4,'LEKA NATURE?','NATURE?'],[43.4,44.01,'DESIGNER BABIES','BABIES']];
let lastCap=-1;
function caps(t){const i=CAP.findIndex(c=>t>=c[0]&&t<c[1]);const el=$('#cap');if(i<0){el.innerHTML='';return;}
 if(i!==lastCap){const c=CAP[i];const ks=c[3].split(' ');el.innerHTML=c[2].split(' ').map(w=>\`<span class="\${ks.includes(w)?'k':''}">\${w}</span>\`).join(' ');lastCap=i;}
 const lt=t-CAP[i][0];const sp=$$('#cap span');sp.forEach((s,j)=>{const p=(i===0||i===CAP.length-1)?1:k(lt,j*.07,j*.07+.22,BO);s.style.transform=\`translateY(\${(1-p)*40}px) scale(\${.6+.4*p})\`;s.style.opacity=cl(p*2);});}
// ---------- helix ----------
function helixDraw(svg,t,o){const {cx=540,top=200,bot=1700,R=230,spin=1.6,tilt=-18,cut=null,newIn=0,out=0}=o;
 const rungs=svg.querySelectorAll('.rung'),A=svg.querySelectorAll('.ba'),B=svg.querySelectorAll('.bb');
 const th=tilt*Math.PI/180;
 for(let i=0;i<${NR};i++){const y0=top+(bot-top)*i/(${NR}-1);const ph=i*.42+t*spin;const c=Math.cos(ph),s=Math.sin(ph);
  let xa=cx+R*c,xb=cx-R*c;let ya=y0,yb=y0;let dx=0,dy=0,rr=0,col=i%2?'#14B8A6':'#F26A1B',op=1;
  if(cut&&i>=cut[0]&&i<=cut[1]){ if(out>0){dx=-out*700-(i-cut[0])*40*out;dy=out*(i-cut[0]-1.5)*80;col='#E5383B';op=1-cl(out-0.6)*2.5;} if(newIn>0){dx=(1-newIn)*800;col='#FFD400';op=1;} }
  const rot=(x,y)=>{const X=x-cx,Y=y-960;return[cx+X*Math.cos(th)-Y*Math.sin(th)+dx,960+X*Math.sin(th)+Y*Math.cos(th)+dy];};
  const [ax,ay]=rot(xa,ya),[bx,by]=rot(xb,yb);
  const r=rungs[i];r.setAttribute('x1',ax);r.setAttribute('y1',ay);r.setAttribute('x2',bx);r.setAttribute('y2',by);r.setAttribute('stroke',col);r.setAttribute('opacity',op*(.55+.45*Math.abs(c)));
  const za=(1+s)/2,zb=(1-s)/2;
  A[i].setAttribute('cx',ax);A[i].setAttribute('cy',ay);A[i].setAttribute('r',16+14*za);A[i].setAttribute('fill',\`hsl(215,30%,\${18+30*(1-za)}%)\`);A[i].setAttribute('opacity',op);
  B[i].setAttribute('cx',bx);B[i].setAttribute('cy',by);B[i].setAttribute('r',16+14*zb);B[i].setAttribute('fill',\`hsl(215,30%,\${18+30*(1-zb)}%)\`);B[i].setAttribute('opacity',op);}}
// ---------- per-scene renderers (lt = local time, d = duration) ----------
const R={};
R.s1=(lt,d,abs)=>{const cam=lt<0.34&&abs<1?L(1.1,1,k(lt,0,.34)):1+0.04*cl(lt/d);
 tf('#s1',{s:cam});$('#rays').style.transform=\`rotate(\${lt*8}deg)\`;
 place('#baby1',280,700,520);tf('#baby1',{y:Math.sin(lt*2.2)*8,s:1+0.01*Math.sin(lt*3)});
 tf('#t1a',{y:-lt*10});tf('#t1b',{y:-lt*16,s:1+0.015*Math.sin(lt*4)});
 tf('#tag',{r:Math.sin(lt*4.2)*10*Math.exp(-lt*.8)+4});
 $$('#s1 .spk').forEach((e,i)=>tf(e,{r:lt*90+i*40,s:.8+.25*Math.sin(lt*5+i)}));};
R.s2=(lt,d)=>{place('#baby2',20,560,500);tf('#baby2',{y:Math.sin(lt*2)*8,x:L(-80,0,k(lt,0,.5))});
 tf('#t2',{x:L(-60,0,k(lt,0,.5)),o:k(lt,0,.25)});
 ['#o1','#o2','#o3'].forEach((o,i)=>{const p=k(lt,.12+i*.14,.62+i*.14,BO);tf(o,{x:(1-p)*600,r:(1-p)*8,o:cl(p*3)});});
 const hp=k(lt,.5,1.8,IO);$('#hbar').style.width=(20+80*hp)+'%';const inch=58+Math.round(15*hp);$('#hv').textContent=Math.floor(inch/12)+"'"+(inch%12)+'"';
 const rs=[0,0,1,2];const ri=lt<1.0?0:lt<1.5?1:lt<2.0?2:1;const rp=k(lt%0.5,0,.2,BO);
 const rx=[-10,80,170,260][ri];tf('#ring',{x:rx,y:6,s:.8+.2*rp});
 const ip=k(lt,.8,2.2,IO);$('#iqbar').style.width=(30+70*ip)+'%';$('#iqv').textContent=Math.round(100+60*ip);
 tf('#selbtn',{o:k(lt,.9,1.2),y:(1-k(lt,.9,1.3,BO))*120,s:lt>2.55&&lt<2.75?.92:1});
 $('#selbtn').style.background=lt>2.7?'#FFD400':'#151515';$('#selbtn').style.color=lt>2.7?'#151515':'#fff';
 const cp=k(lt,1.9,2.55,IO);tf('#cursor',{x:L(1000,760,cp),y:L(1700,1270,cp),o:k(lt,1.8,1.95),s:lt>2.55&&lt<2.75?.85:1});
 $('#baby2').style.filter=lt>2.7?'drop-shadow(0 0 40px #FFD400) drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(-14px -6px 0 #F26A1B)':'';};
R.s3=(lt,d,abs)=>{tf('#t3',{s:L(1.3,1,k(lt,0,.4)),o:k(lt,0,.15)});
 const tear=k(lt,.75,1.35,EI);tf('#film',{x:L(0,-200,tear)+(-lt*120),y:tear*1900,r:-6-tear*25});
 const sp=k(lt,.35,.7);$('#strike').style.width=(1000*sp)+'px';tf('#strike',{r:-8,y:tear*1900,o:1-tear});
 tf('#usmap',{s:L(.9,1,k(lt,.6,1.4)),o:1});
 const px=50+maps.pin[0]*980/980-35,py=700+maps.pin[1]*980/980-35;place('#pin',px,py);place('#pinr',px,py);
 tf('#pin',{s:k(lt,1.1,1.4,BO)});const rp=((lt-1.2)%0.8)/0.8;tf('#pinr',{s:1+rp*2.5,o:lt>1.2?1-rp:0});
 tf('#usa',{s:k(lt,1.0,1.3,BO),o:k(lt,1.0,1.1)});place('#par3',520,880,520);tf('#par3',{y:L(900,0,k(lt,.75,1.25))+Math.sin(lt*2)*5,x:-lt*6});
 const sp3=k(lt,1.6,1.8);tf('#st3',{s:L(2.4,1,sp3),r:-6,o:sp3});};
R.s4=(lt,d)=>{place('#sci',-60,520,620);tf('#sci',{x:L(-400,0,k(lt,0,.5))+lt*14,y:Math.sin(lt*2)*6});
 tf('#t4',{x:L(-80,0,k(lt,0,.45)),o:k(lt,0,.2)});
 tf('#lens',{s:k(lt,.15,.6,BO),r:(1-k(lt,.15,.6))*-20});
 tf('#icsi',{s:1+lt*.06,x:-lt*20});tf('#scan',{y:((lt*0.9)%1)*640});
 tf('#c4',{s:k(lt,1.2,1.45,BO),o:k(lt,1.2,1.3)});};
// scorecard + selection (s5 spans 11.2-17.0, d=5.8)
const SC=[71,94,63,82,58];const VALS=[[80,60,72],[98,92,95],[55,70,64],[90,75,80],[62,50,60]];
R.s5=(lt,d)=>{const sel=lt-3.4; // selection phase starts at 14.6
 tf('#t5',{o:sel<0?k(lt,0,.2):1-k(sel,0,.25),x:L(-80,0,k(lt,0,.45))});
 tf('#t6',{o:k(sel,.5,.7),s:L(1.4,1,k(sel,.5,.8))});
 const order=[1,3,0,2,4];
 for(let i=0;i<5;i++){const r=$('#r'+i);const y0=360+i*205;const yS=360+order.indexOf(i)*205;
  const sortP=k(sel,0,.5,IO);let y=L(y0,yS,sortP);let x=(1-k(lt,i*.1,.5+i*.1,EO))*1100;let o=1,s=1;
  if(i!==1){const dp=k(sel,.6,1.1,EI);y+=dp*1400;o=1-dp*.6;r.style.filter=\`grayscale(\${k(sel,.5,.7)})\`;}
  else{const up=k(sel,.6,1.1,IO);y=L(y,560,up);s=1;o=1-k(sel,1.5,1.8);const fb=1-k(sel,.5,.8);r.querySelector('.bars').style.opacity=fb;r.querySelector('.sc').style.opacity=fb;r.querySelector('.num').style.opacity=fb;}
  r.style.top=y+'px';tf(r,{x,o,s});
  const bars=r.querySelectorAll('.tk i');bars.forEach((b,j)=>{b.style.width=(VALS[i][j]*k(lt,.6+j*.15+i*.05,2.2+j*.15,IO))+'%';});
  r.querySelector('.sc').textContent=Math.round(SC[i]*k(lt,.6,2.6,IO));
  r.querySelector('.sc').style.background=(i===1&&lt>2.6)?'#FFD400':'#fff';if(i===1&&lt>2.6)r.querySelector('.sc').style.transform=\`scale(\${1+0.08*Math.abs(Math.sin((lt-2.6)*5))})\`;}
 // winner embryo grows
 const g=k(sel,.6,1.2,BO);const r1=$('#r1 .emb');r1.style.transform=\`scale(\${1+g*1.6}) translate(\${g*120}px,\${g*40}px)\`;
 place('#crownW',360,330);tf('#crownW',{y:L(-700,0,k(sel,1.0,1.3,BO)),r:-8,o:sel>1.0&&sel<1.9?1:0});
 const sp=k(sel,1.25,1.4);tf('#st6',{s:L(2.4,1,sp),r:-8,o:sel>1.25?(1-k(sel,1.8,1.95)):0});
 // morph to baby
 place('#baby6',300,540,480);const bp=k(sel,1.75,2.2,BO);tf('#baby6',{s:.2+.8*bp,o:sel>1.75?1:0,y:Math.sin(lt*2)*6});};
R.s7=(lt,d)=>{const cut=[12,16];const out=k(lt,1.05,1.9,EO),ni=k(lt,1.9,2.5,BO);
 helixDraw($('#h7'),lt,{cut,out:lt>1.05&&lt<1.9?out:(lt>=1.9?1.6:0),newIn:lt>=1.9?ni:0,R:250,tilt:-16,spin:1.4});
 tf('#hx7',{s:L(1.25,1,k(lt,0,.5))});place('#sci7',-40,1180,420);tf('#sci7',{x:L(-500,0,k(lt,.1,.6))+lt*8,y:Math.sin(lt*2)*5});
 tf('#w1',{s:L(2,1,k(lt,.15,.4)),o:k(lt,.15,.25)});tf('#w2',{s:L(2,1,k(lt,1.9,2.15)),o:k(lt,1.9,2.0)});tf('#w3',{s:L(.3,1,k(lt,2.5,2.8,BO)),o:k(lt,2.5,2.6)});
 const sc=k(lt,.4,.95,IO);place('#scis',L(1100,420,sc),780);const snap=lt<1.0?Math.sin(lt*22)*10:L(18,0,k(lt,1,1.08));
 $('#bladeA').setAttribute('transform',\`rotate(\${-snap} 150 80)\`);$('#bladeB').setAttribute('transform',\`rotate(\${snap} 150 80)\`);
 tf('#scis',{o:1-k(lt,1.5,1.8),r:-16});
 tf('#c7',{s:k(lt,1.2,1.45,BO),o:k(lt,1.2,1.3)*(1-k(lt,2.4,2.6))});
 $('#s7').style.filter=(lt>1.05&&lt<1.2)?'drop-shadow(10px 0 0 rgba(255,0,60,.55)) drop-shadow(-10px 0 0 rgba(0,220,255,.55))':'';};
R.s8=(lt,d)=>{const op=k(lt,.1,1.0,IO);$('#odo4').firstElementChild.parentElement.querySelectorAll('div').forEach((e,i)=>e.style.transform=\`translateY(\${-op*900}px)\`);
 tf('#yr',{s:lt>1.0&&lt<1.3?L(1.15,1,k(lt,1.0,1.3)):1});
 tf('#cnmap',{s:L(.85,1,k(lt,.3,1.0)),o:k(lt,.3,.5)});tf('#cnl',{s:k(lt,.8,1.05,BO),o:k(lt,.8,.9)});
 tf('#clip',{y:(1-k(lt,1.1,1.6,EO))*900,r:2.5});tf('#print8',{x:(1-k(lt,.45,.9,EO))*700,r:L(18,5,k(lt,.45,.9))+Math.sin(lt*1.5)*1});
 const txt='World\\'s first <span class="hl">GENE-EDITED TWINS</span> born';const plain="World's first GENE-EDITED TWINS born";
 const n=Math.floor(plain.length*k(lt,1.5,2.4,x=>x));let out='',c=0;const parts=["World's first ","GENE-EDITED TWINS"," born"];
 parts.forEach((p,i)=>{const take=Math.max(0,Math.min(p.length,n-c));const seg=p.slice(0,take);c+=p.length;out+=i===1?\`<span class="hl" id="hl8">\${seg}</span>\`:seg;});
 $('#hd8').innerHTML=out;const h=$('#hl8');if(h)h.style.backgroundSize=(100*k(lt,2.3,2.7))+'% 60%';};
R.s9=(lt,d)=>{place('#hjk',170,560,760);tf('#hjk',{y:L(900,0,k(lt,0,.5))+Math.sin(lt*2)*5,s:1+lt*.01});
 tf('#t9a',{s:L(1.3,1,k(lt,0,.4)),o:k(lt,0,.15)});tf('#t9b',{s:L(1.3,1,k(lt,.1,.5)),o:k(lt,.1,.25)});
 tf('#c9',{x:(1-k(lt,.5,.8))*-600});
 place('#tw1',780,820);place('#tw2',820,1060);tf('#tw1',{s:k(lt,.9,1.15,BO),r:Math.sin(lt*3)*6});tf('#tw2',{s:k(lt,1.05,1.3,BO),r:-Math.sin(lt*3)*6});
 tf('#c9b',{s:k(lt,1.2,1.4,BO)});
 const bp=k(lt,2.0,2.3,BO);tf('#bars',{y:L(-1920,0,bp)});
 const sp=k(lt,2.35,2.5);tf('#st9',{s:L(2.4,1,sp),r:-6,o:sp});
 $('#hjk').style.filter=lt>2.1?'grayscale(1) contrast(1.3) brightness(.8)':'';};
R.s10=(lt,d)=>{place('#par10',320,1080,440);tf('#par10',{y:L(700,0,k(lt,.2,.7))+Math.sin(lt*2)*5,s:lt>2.4&&lt<2.6?1.03:1});tf('#t10',{s:L(1.4,1,k(lt,0,.35)),o:k(lt,0,.15)});
 $('#v10').style.opacity=.6+.4*Math.abs(Math.sin(lt*3.2));
 const sw=k(lt,.6,1.0,EO);tf('#ptag',{y:L(-1200,0,sw),r:sw>=1?Math.sin((lt-1)*3.5)*9*Math.exp(-(lt-1)*.9):L(-30,0,sw)});
 const cr=k(lt,1.0,2.4,IO);$('#crv').textContent=cr>=1?'₹ 1 CR+':'₹ '+Math.round(cr*99)+' L';tf('#crv',{s:cr>=1?L(1.35,1,k(lt,2.4,2.65,BO)):1});
 $$('.coin').forEach((c,i)=>{const col=i%4,j=Math.floor(i/4);const x=[10,170,800,930][col],yb=1400-j*40-[0,60,20,80][col];const t0=1.1+i*.05;const p=k(lt,t0,t0+.35,BO);
  c.style.left=x+'px';c.style.top=(L(-300,yb,p))+'px';c.style.opacity=lt>t0?1:0;c.style.zIndex=100+j;});};
R.s11=(lt,d)=>{place('#rich',230,640,620);tf('#rich',{y:L(900,0,k(lt,0,.55))+Math.sin(lt*2)*6});
 tf('#t11a',{s:L(1.3,1,k(lt,0,.4)),o:k(lt,0,.15)});tf('#t11b',{s:L(1.3,1,k(lt,.15,.55)),o:k(lt,.15,.3)});
 $('#hrays').style.transform=\`rotate(\${lt*10}deg)\`;tf('#halo',{s:.95+.05*Math.sin(lt*3)});
 ['#b1','#b2','#b3'].forEach((b,i)=>{const a=lt*1.1+i*2.094;const p=k(lt,.8+i*.25,1.1+i*.25,BO);const x=540+Math.cos(a)*400-95,y=900+Math.sin(a)*160-95;
  const el=$(b);el.style.left=x+'px';el.style.top=y+'px';el.style.zIndex=Math.sin(a)>0?5:1;tf(el,{s:p*(0.85+0.15*(Math.sin(a)+1)/2)});});
 $('#rich').style.zIndex=3;$$('#s11 .spk').forEach((e,i)=>tf(e,{r:lt*90+i*40,s:.8+.25*Math.sin(lt*5+i)}));};
R.s12=(lt,d)=>{const w=k(lt,0,.45,EO);tf('#L12',{x:(1-w)*-540});tf('#R12',{x:(1-w)*540});
 tf('#t12',{s:L(1.3,1,k(lt,.1,.45)),o:k(lt,.1,.2)});tf('#lm',{y:(1-k(lt,.3,.6,BO))*-300});tf('#lr',{y:(1-k(lt,.4,.7,BO))*-300});
 const climb=Math.min(2,Math.floor(cl(lt-.9)/0.8))+k((lt-.9)%0.8,0,.35,BO)*(lt>.9&&lt<2.5?1:0);
 place('#mid',40,1000,420);tf('#mid',{y:-climb*120+Math.abs(Math.sin(lt*7))*-8});
 place('#rich12',40,250,440);tf('#rich12',{y:Math.sin(lt*2)*6,s:.95});
 const qp=k(lt,3.0,3.35,BO);tf('#q',{y:L(-1200,0,qp),o:lt>3.0?1:0,r:L(-30,8,qp)});};
R.s13=(lt,d)=>{helixDraw($('#h13'),lt,{R:230,tilt:-10,spin:1.6});
 place('#baby13',60,560,420);tf('#baby13',{y:Math.sin(lt*2)*6});
 const ph=Math.floor(lt/0.7)%2;const pp=k(lt%0.7,0,.25);
 $('#L13').style.filter=\`saturate(\${ph===0?1.3:0.5}) brightness(\${ph===0?1.05:.85})\`;$('#R13').style.filter=\`saturate(\${ph===1?1.3:0.5}) brightness(\${ph===1?1.05:.85})\`;
 tf('#vs',{s:k(lt,.2,.5,BO)*(1+.06*Math.sin(lt*8)),r:Math.sin(lt*2)*6});tf('#cm',{y:(1-k(lt,.6,.9,BO))*-300});
 $$('#R13 .leaf').forEach((e,i)=>{e.style.transform=\`rotate(\${-20+i*40+Math.sin(lt*2+i)*8}deg)\`;});};
// ---------- master seek ----------
const KN=${JSON.stringify(KN)};
function toDesign(t){if(!KN)return t;const a=KN.a,d=KN.d;if(t<=a[0])return d[0];for(let i=1;i<a.length;i++){if(t<=a[i])return d[i-1]+(d[i]-d[i-1])*(t-a[i-1])/(a[i]-a[i-1]);}return d[d.length-1];}
window.DUR=KN?KN.a[KN.a.length-1]:44;
window.seek=(ta)=>{const t=Math.min(toDesign(ta),43.999);let cx=0,cy=0;
 ids.forEach((id,i)=>{const [a,b]=S[i];const el=$('#'+id);const tr=TR[i+1],trIn=TR[i];
  const vis=t>=a-(i>0?0:0)&&t<b+(tr?TD/2:0);el.style.display=vis?'block':'none';if(!vis)return;
  const lt=t-a;R[id](lt,b-a,t);
  let x=0,y=0,s=null,bl=0;
  // outgoing
  if(tr&&t>b-TD/2){const p=cl((t-(b-TD/2))/TD);
   if(tr==='whip'){x=-W*EI(p*2>1?1:p*2)*.9;bl=30*p;}
   if(tr==='whipv'){y=-1920*EI(cl(p*2));bl=30*p;}
   if(tr==='zoom'||tr==='zoomlens'){s=1+EI(cl(p*2))*(tr==='zoomlens'?5:1.2);bl=20*p;}
   if(tr==='flash'){}
   if(tr==='wipe'){}
  }
  // incoming
  if(trIn&&t<a+TD/2){const p=cl((t-(a-TD/2))/TD);const q=cl(p*2-1);
   if(trIn==='whip'){x=W*(1-EO(q))*.9;bl=30*(1-q);}
   if(trIn==='whipv'){y=1920*(1-EO(q));bl=30*(1-q);}
   if(trIn==='zoom'||trIn==='zoomlens'){s=L(1.6,1,EO(q));bl=24*(1-q);}
  }
  if(t>=b)el.style.zIndex=1;else el.style.zIndex=2;
  const base=el.style.transform||'';
  if(x||y||s!==null){el.style.transform=\`translate(\${x}px,\${y}px) scale(\${s??1}) \`+(id==='s1'?'':'');}
  else if(id==='s5')el.style.transform=\`scale(\${1+0.012*lt})\`;
  else if(id!=='s1')el.style.transform='';
  el.style.filter=bl>0.5?\`blur(\${bl}px)\`:(id==='s7'?el.style.filter:'');
 });
 // camera shakes on beats
 [[15.85,24],[18.05,30],[25.6,34],[25.95,20],[38.6,18]].forEach(([t0,a])=>{const [sx,sy]=shakeAt(t,t0,a);cx+=sx;cy+=sy;});
 $('#cam').style.transform=\`translate(\${cx}px,\${cy}px)\`;
 // flash frames
 let f=0;[[18.05,.75],[14.6+1.25,.5],[17.0,.35],[23.6,.35],[25.6,.4]].forEach(([t0,a])=>{const p=(t-t0)/.12;if(p>=0&&p<1)f=Math.max(f,a*(1-p));});
 $('#flash').style.opacity=f;
 $('#prog').style.width=(t/44*1080)+'px';
 // loop: last 0.6 s collapses into frame 1
 if(t>=43.4){const p=k(t,43.4,44.0,IO);const s1=$('#s1');s1.style.display='block';s1.style.zIndex=5;R.s1(0,2.6,0);s1.style.transform='scale(1.1)';
  s1.style.clipPath=\`circle(\${p*1300}px at 540px 900px)\`;} else $('#s1').style.clipPath='';
 caps(t);};
window.seek(0);
</script>`;
fs.writeFileSync('/home/user/pv/preview.html', html);
console.log('ok', html.length);
