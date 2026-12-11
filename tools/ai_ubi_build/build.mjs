import * as d3 from 'd3-geo';
import { feature } from 'topojson-client';
import fs from 'fs';
const TIM = JSON.parse(fs.readFileSync('timing.json','utf8'));
const world = JSON.parse(fs.readFileSync('/home/user/sf/node_modules/world-atlas/countries-110m.json'));
const countries = feature(world, world.objects.countries).features;

// ---------- maps (precomputed SVG) ----------
function mapSvg(id, rotate, hl, extra) {
  const W = 1500, H = 1000;
  const proj = d3.geoNaturalEarth1().rotate(rotate).fitExtent([[20, 20], [W - 20, H - 20]], { type: 'Sphere' });
  const path = d3.geoPath(proj);
  let m = `<svg id="${id}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><filter id="g_${id}"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <path d="${path({ type: 'Sphere' })}" fill="#0d1733" stroke="#22E1FF44" stroke-width="3"/><path d="${path(d3.geoGraticule10())}" fill="none" stroke="#22E1FF" stroke-opacity=".08"/>`;
  for (const f of countries) { const h = hl[f.properties.name]; m += `<path d="${path(f) || ''}" fill="${h ? h + '66' : '#1b2a52'}" stroke="${h || '#3a5aa0'}" stroke-width="${h ? 4 : 1}" ${h ? `filter="url(#g_${id})"` : ''}/>`; }
  return { svg: m + (extra ? extra(proj, id) : '') + '</svg>', proj };
}
const us = mapSvg('usmap', [100, -10], { 'United States of America': '#4C7DFF' });
// USA zoomed: use a conic projection fitted to the US instead
const usProj = d3.geoAlbersUsa().fitExtent([[380, 200], [1150, 900]], countries.find(c => c.properties.name === 'United States of America'));
const usPath = d3.geoPath(usProj);
const usOnly0 = `<svg width="1500" height="1000"><defs><filter id="gu"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<path d="${usPath(countries.find(c => c.properties.name === 'United States of America'))}" fill="#4C7DFF33" stroke="#4C7DFF" stroke-width="5" filter="url(#gu)"/>__LINES__</svg>`;
const pins = [[-122.42, 37.77], [-122.08, 37.39], [-121.96, 37.35], [-97.74, 30.27]].map(p => usProj(p)); // OpenAI SF, Google MV, Nvidia Santa Clara, Tesla Austin
const offs=[[ 120,-430],[ 400,-330],[ 360,-150],[ 260,-60]]; const chips=pins.map((p,i)=>[p[0]+offs[i][0],p[1]+offs[i][1]]);
const usOnly = usOnly0.replace('__LINES__', pins.map((p,i)=>`<line class="lead" data-i="${i}" x1="${p[0]}" y1="${p[1]}" x2="${chips[i][0]}" y2="${chips[i][1]}" stroke="#fff" stroke-width="4" stroke-dasharray="10 8"/><circle cx="${p[0]}" cy="${p[1]}" r="14" fill="#FFC531"/>`).join(''));
const ind = mapSvg('inmap', [-10, 0], { 'India': '#FF9933', 'United States of America': '#4C7DFF' }, (proj) => {
  const a = proj([78.5, 17.4]), b = proj([-98, 39]); const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 260;
  return `<path id="arc" d="M${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}" fill="none" stroke="#FFC531" stroke-width="12" stroke-linecap="round" stroke-dasharray="40 18" pathLength="1000"/>
  <circle cx="${a[0]}" cy="${a[1]}" r="18" fill="#22E1FF"/><circle cx="${b[0]}" cy="${b[1]}" r="18" fill="#FFC531"/>`;
});
const inA = ind.proj([78.5, 17.4]);

// ---------- shatter shards ----------
let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const N = 22, cx = 540, cy = 900; const ang = Array.from({ length: N }, (_, i) => i / N * Math.PI * 2 + R() * 0.25);
let shards = '';
for (let i = 0; i < N; i++) {
  const a1 = ang[i], a2 = ang[(i + 1) % N] + (i == N - 1 ? Math.PI * 2 : 0), r1 = 40 + R() * 60, r2 = 1500;
  const p = [[cx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1], [cx + Math.cos(a1) * r2, cy + Math.sin(a1) * r2], [cx + Math.cos(a2) * r2, cy + Math.sin(a2) * r2], [cx + Math.cos(a2) * r1, cy + Math.sin(a2) * r1]];
  const mid = (a1 + a2) / 2;
  shards += `<polygon class="shard" data-dx="${Math.cos(mid)}" data-dy="${Math.sin(mid)}" data-r="${(R() - .5) * 20}" points="${p.map(q => q.join(',')).join(' ')}" fill="url(#gls)" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>`;
}

const F = 'file:///home/user/fonts/', I = 'file:///home/user/pv/cut/';
const html = `<!doctype html><meta charset=utf-8><style>
@font-face{font-family:Tel;src:url(${F}NotoSansTelugu.ttf)}@font-face{font-family:Anek;src:url(${F}AnekTelugu.ttf)}
@font-face{font-family:Anton;src:url(${F}Anton.ttf)}@font-face{font-family:Inter;src:url(${F}Inter.ttf)}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;overflow:hidden;background:#0A0F1F;color:#fff;font-family:Inter;position:relative}
.s{position:absolute;inset:0;display:none;overflow:hidden}.a{position:absolute}
#grid{position:absolute;inset:-200px;background-image:linear-gradient(#22E1FF14 2px,transparent 2px),linear-gradient(90deg,#22E1FF14 2px,transparent 2px);background-size:90px 90px}
#glow{position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,#1b2a6b88,transparent 60%)}
.punch{font:400 150px/1 Anton;color:#FFD000;text-align:center;left:0;right:0;text-shadow:0 8px 0 #0008,0 0 40px #FFD00055;letter-spacing:1px}
.punch span{display:inline-block;padding:0 .12em}
.band{background:linear-gradient(180deg,#0A0F1Fee,#0A0F1Fcc);padding:20px 0}
.cut{filter:drop-shadow(0 0 0 #fff) drop-shadow(6px 0 0 #fff) drop-shadow(-6px 0 0 #fff) drop-shadow(0 6px 0 #fff) drop-shadow(0 -6px 0 #fff) drop-shadow(0 30px 40px #000c)}
.card{border-radius:28px;overflow:hidden;box-shadow:0 40px 80px #000c,0 0 0 6px #ffffff22}
.card img{width:100%;height:100%;object-fit:cover}
#sub{position:absolute;left:0;right:0;bottom:400px;text-align:center;font:700 58px Tel;text-shadow:0 0 8px #000,0 4px 0 #0A0F1F,3px 0 0 #0A0F1F,-3px 0 0 #0A0F1F;z-index:50}
#fx{position:absolute;inset:0;background:#fff;opacity:0;z-index:60;pointer-events:none}
.vig{position:absolute;inset:0;box-shadow:inset 0 0 260px 40px #000;z-index:55;pointer-events:none}
.phone{width:470px;height:900px;border-radius:70px;background:linear-gradient(170deg,#1b2a6b,#05070f 60%);border:12px solid #2a2f45;box-shadow:0 60px 120px #000c,0 0 90px #FFC53133}
.notif{margin:40px 22px 0;padding:26px;border-radius:30px;background:#ffffff20;border:1px solid #ffffff40}
</style><body>
<div id="grid"></div><div id="glow"></div>

<div class="s" id="s1">
 <img class="a cut" id="h2" src="${I}H2c.png" style="height:1020px;left:50%;top:380px">
 <div class="a" id="stamp" style="left:110px;top:900px;border:12px solid #FF3B47;color:#FF3B47;font:400 120px Anton;padding:0 30px;background:#ffffffe8;transform:rotate(-12deg)">JOB LOST</div>
 <div class="a punch" id="p1" style="top:220px"><span>NO</span><span>JOB</span><span>=</span></div>
</div>

<div class="s" id="s2">
 <div class="a phone" id="ph" style="left:305px;top:400px;transform-origin:50% 0;zoom:1.15"><div style="text-align:center;font:200 120px Inter;margin-top:80px">9:41</div>
  <div class="notif" id="nt"><div style="font:600 26px Inter;color:#aab">BANK · ఇప్పుడే</div><div style="font:800 76px Inter;color:#FFC531;text-shadow:0 0 30px #FFC53199">₹50,000</div><div style="font:700 36px Inter">Credited from Govt</div></div>
  <div style="text-align:center;font:500 24px Tel;color:#889;margin-top:18px">ఉదాహరణ</div></div>
 <div class="a burst" data-i="0" style="width:110px;height:110px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe58a,#FFC531 50%,#b37f00);color:#7a5200;font:900 40px Inter;display:flex;align-items:center;justify-content:center;opacity:0">₹</div><div class="a burst" data-i="1" style="width:110px;height:110px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe58a,#FFC531 50%,#b37f00);color:#7a5200;font:900 40px Inter;display:flex;align-items:center;justify-content:center;opacity:0">₹</div><div class="a burst" data-i="2" style="width:110px;height:110px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe58a,#FFC531 50%,#b37f00);color:#7a5200;font:900 40px Inter;display:flex;align-items:center;justify-content:center;opacity:0">₹</div><div class="a burst" data-i="3" style="width:110px;height:110px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe58a,#FFC531 50%,#b37f00);color:#7a5200;font:900 40px Inter;display:flex;align-items:center;justify-content:center;opacity:0">₹</div><div class="a burst" data-i="4" style="width:110px;height:110px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe58a,#FFC531 50%,#b37f00);color:#7a5200;font:900 40px Inter;display:flex;align-items:center;justify-content:center;opacity:0">₹</div><div class="a burst" data-i="5" style="width:110px;height:110px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe58a,#FFC531 50%,#b37f00);color:#7a5200;font:900 40px Inter;display:flex;align-items:center;justify-content:center;opacity:0">₹</div><div class="a burst" data-i="6" style="width:110px;height:110px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe58a,#FFC531 50%,#b37f00);color:#7a5200;font:900 40px Inter;display:flex;align-items:center;justify-content:center;opacity:0">₹</div><div class="a burst" data-i="7" style="width:110px;height:110px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe58a,#FFC531 50%,#b37f00);color:#7a5200;font:900 40px Inter;display:flex;align-items:center;justify-content:center;opacity:0">₹</div><div class="a burst" data-i="8" style="width:110px;height:110px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe58a,#FFC531 50%,#b37f00);color:#7a5200;font:900 40px Inter;display:flex;align-items:center;justify-content:center;opacity:0">₹</div><div class="a burst" data-i="9" style="width:110px;height:110px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe58a,#FFC531 50%,#b37f00);color:#7a5200;font:900 40px Inter;display:flex;align-items:center;justify-content:center;opacity:0">₹</div><div class="a punch" id="p2" style="top:200px;font-size:140px"><span>FREE</span> <span>SALARY?</span></div>
</div>

<div class="s" id="s3">
 <div class="a" style="inset:0;background:radial-gradient(circle at 50% 50%,#2a3570,#0A0F1F 70%)"></div>
 <div class="a" id="mt" style="top:240px;left:0;right:0;text-align:center;font:400 330px/0.92 Anton;color:#FFD000;letter-spacing:-3px;text-shadow:0 0 60px #FFD00044">ELON<br>MUSK</div>
 <img class="a" id="m4" src="${I}M4c.png" style="height:1100px;left:50%;top:880px;filter:drop-shadow(0 30px 50px #000)">
 <div class="a" id="chip" style="left:60px;top:1240px;background:#fff;color:#0A0F1F;padding:14px 28px;font:800 44px Tel;border-radius:14px">X పోస్ట్ · ఏప్రిల్ 2026</div>
</div>

<div class="s" id="s4">
 <div class="a" id="news" style="left:70px;right:70px;top:560px;background:#fff;color:#111;border-radius:24px;padding:50px;box-shadow:0 50px 100px #000c">
  <div style="font:700 30px Inter;color:#666;letter-spacing:3px">IMF · JANUARY 2024</div>
  <div style="font:800 74px/1.15 Inter;margin-top:20px">AI will affect almost <span style="position:relative;display:inline-block"><span id="hl" style="position:absolute;left:-6px;bottom:6px;height:60%;background:#FFD000;width:0;z-index:0"></span><span style="position:relative">40% of jobs</span></span> worldwide</div>
  <div style="font:500 30px Inter;color:#888;margin-top:26px">Kristalina Georgieva, IMF Managing Director</div></div>
 <div class="a punch" id="p4" style="top:240px;font-size:104px;color:#FF3B47"><span>40%</span><span style="color:#FFD000">JOBS</span><span style="color:#FFD000">AFFECTED</span></div>
</div>

<div class="s" id="s5">
 <div class="a" id="cnt" style="top:300px;left:0;right:0;text-align:center;font:400 330px/1 Anton;color:#FF3B47;text-shadow:0 0 60px #FF3B47aa">0%</div>
 <div class="a" id="ppl" style="top:760px;left:0;right:0;display:grid;grid-template-columns:repeat(10,78px);gap:16px;justify-content:center">
 ${Array.from({ length: 50 }, (_, i) => `<svg class="pp" data-i="${i}" width="78" height="78" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4.4" fill="#4C7DFF"/><path d="M3.5 22c0-5.2 3.8-8.2 8.5-8.2s8.5 3 8.5 8.2z" fill="#4C7DFF"/></svg>`).join('')}</div>
</div>

<div class="s" id="s6">
 <div class="a" id="wait" style="top:700px;left:0;right:0;text-align:center;font:800 170px/1.25 Anek;font-stretch:75%">ఒక్క<br>నిమిషం</div>
</div>

<div class="s" id="s7">
 <div class="a" id="bld" style="left:300px;top:560px;width:480px;height:420px;transform:scale(1.35);transform-origin:50% 0">
  <svg width="480" height="420"><path d="M60 170 Q240 20 420 170Z" fill="#ffffff18" stroke="#fff" stroke-width="5"/><rect x="40" y="170" width="400" height="30" fill="#fff"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${70 + i * 64}" y="210" width="26" height="150" fill="#ffffffcc"/>`).join('')}<rect x="20" y="365" width="440" height="34" fill="#fff"/></svg>
  <div style="text-align:center;font:800 40px Tel;margin-top:10px">ప్రభుత్వం</div></div>
 <div class="a" id="meter" style="left:820px;top:560px;width:50px;height:380px;border-radius:25px;border:4px solid #fff4;overflow:hidden"><div id="mf" style="position:absolute;bottom:0;left:0;right:0;background:#FFC531;height:0"></div></div>
 ${Array.from({ length: 5 }, (_, i) => `<svg class="a" style="left:${110 + i * 190}px;top:1300px" width="90" height="90" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4.4" fill="#4C7DFF"/><path d="M3.5 22c0-5.2 3.8-8.2 8.5-8.2s8.5 3 8.5 8.2z" fill="#4C7DFF"/></svg>`).join('')}
 ${Array.from({ length: 12 }, (_, i) => `<div class="a coin" data-i="${i}" style="width:70px;height:70px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe58a,#FFC531 50%,#b37f00);color:#7a5200;font:900 40px Inter;display:flex;align-items:center;justify-content:center">₹</div>`).join('')}
 <div class="a" style="top:240px;left:0;right:0;text-align:center;font:800 80px Tel">మన ట్యాక్సులే</div>
</div>

<div class="s" id="s8">
 <div class="a card" id="e2" style="left:90px;top:430px;width:900px;height:1050px"><img src="${I}E2.jpg" style="filter:saturate(.4) brightness(.75)"></div>
 <div class="a" id="q" style="left:0;right:0;top:560px;text-align:center;font:400 600px/1 Anton;color:#FF3B47;text-shadow:0 0 80px #FF3B47,0 20px 0 #0008">?</div>
 <div class="a punch" id="p8" style="top:170px;font-size:120px"><span>NO</span><span>JOBS</span><span>=</span><span>NO</span><span style="color:#FF3B47">TAX?</span></div>
</div>

<div class="s" id="s9">
 <div class="a" style="inset:0;background:radial-gradient(circle at 30% 62%,#3a2c06 0,#0A0F1F00 55%)"></div>
 ${Array.from({length:8},(_,i)=>`<div class="a fl" data-i="${i}" style="width:${40+(i%3)*22}px;height:${40+(i%3)*22}px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe58a,#FFC531 50%,#b37f00);opacity:.5"></div>`).join('')}
 <div class="a" id="m9wrap" style="left:-90px;top:700px;width:820px;height:1230px;perspective:1400px">
  <div id="m9" style="position:absolute;inset:0;transform-origin:30% 100%">
   <img src="${I}M4c.png" style="position:absolute;height:1230px;left:0;top:0;filter:drop-shadow(0 0 2px #22E1FF) drop-shadow(0 0 22px #22E1FFaa) drop-shadow(0 40px 60px #000)">
   <div id="sweep" style="position:absolute;left:0;top:0;width:820px;height:1230px;-webkit-mask-image:url(${I}M4c.png);-webkit-mask-size:auto 1230px;-webkit-mask-repeat:no-repeat;background:linear-gradient(110deg,transparent 40%,#ffffffaa 50%,transparent 60%);background-size:300% 100%;mix-blend-mode:screen"></div>
  </div></div>
 <div class="a" id="bub" style="left:380px;top:300px;width:660px;height:440px;transform-origin:10% 100%">
  <svg width="660" height="520" style="position:absolute;left:0;top:0"><path d="M60 0 H600 Q660 0 660 60 V340 Q660 400 600 400 H200 L70 500 L110 400 H60 Q0 400 0 340 V60 Q0 0 60 0Z" fill="#fff" filter="drop-shadow(0 30px 40px #000c)"/></svg>
  <div id="ubi" style="position:absolute;left:0;right:0;top:50px;text-align:center;font:400 250px/1 Anton;color:#0A0F1F"></div></div>
 <div class="a" id="ubi2" style="top:840px;left:470px;right:30px;text-align:center;font:800 56px/1.2 Inter;color:#FFC531;text-shadow:0 0 30px #FFC53166"></div>
</div>

<div class="s" id="s10">
 <div class="a" id="pg" style="left:50%;top:50%;display:grid;grid-template-columns:repeat(7,150px);gap:26px;transform-origin:50% 50%">
 ${Array.from({ length: 49 }, (_, i) => `<div class="mp" data-i="${i}" style="width:150px;height:290px;border-radius:26px;background:#0b1022;border:5px solid #2a2f45;display:flex;align-items:center;justify-content:center;font:800 30px Inter;color:#0b1022">+₹</div>`).join('')}</div>
 <div class="a punch band" id="p10" style="top:180px;font-size:112px;z-index:5"><span>UBI</span><span>=</span><span>MONTHLY</span><br><span>FREE</span><span style="color:#FFC531">MONEY</span></div>
</div>

<div class="s" id="s11">
 <div class="a card" id="rL" style="left:0;top:0;width:540px;height:1920px;border-radius:0"><img src="${I}R3.jpg" style="filter:hue-rotate(160deg) saturate(.7) brightness(.85)"></div>
 <div class="a" id="rR" style="left:540px;top:0;width:540px;height:1920px;background:#141d3d;overflow:hidden"><img src="${I}X2c.png" style="position:absolute;width:520px;left:10px;top:700px"></div>
 <div class="a" id="split" style="left:534px;top:0;width:12px;height:1920px;background:#FFD000;box-shadow:0 0 30px #FFD000"></div>
 <div class="a" style="left:40px;top:540px;font:800 54px Tel;color:#22E1FF;background:#0A0F1Fcc;padding:6px 16px;border-radius:10px">రోబోట్లు పని</div><div class="a" style="left:580px;top:540px;font:800 54px Tel;color:#FFC531;background:#0A0F1Fcc;padding:6px 16px;border-radius:10px">మనిషి రిలాక్స్</div>
 <div class="a punch band" id="p11" style="top:200px;font-size:140px"><span>WORK</span><span>=</span><br><span>OPTIONAL</span></div>
</div>

<div class="s" id="s12">
 <div class="a" id="usw" style="left:-210px;top:620px;width:1500px;height:1000px">${usOnly}
 ${['L1', 'L2', 'L3', 'L4'].map((l, i) => `<div class="a logo" data-i="${i}" style="left:${chips[i][0] - 130}px;top:${chips[i][1] - 130}px;width:260px;height:130px;background:#fff;border-radius:22px;display:flex;align-items:center;justify-content:center;padding:14px;box-shadow:0 20px 40px #000a;transform-origin:50% 100%"><img src="${I}${l}.png" style="max-width:100%;max-height:100%"></div>`).join('')}</div>
 <div class="a punch" id="p12" style="top:220px;font-size:120px"><span>AI</span><span>COMPANIES</span><br><span>=</span><span style="color:#4C7DFF">IN</span><span style="color:#4C7DFF">USA</span></div>
</div>

<div class="s" id="s13">
 <div class="a card" id="cap" style="left:240px;top:520px;width:600px;height:420px"><img src="${I}U1.jpg"></div>
 <div class="a" style="left:240px;top:960px;width:600px;text-align:center;font:800 44px Tel">అమెరికా గవర్నమెంట్</div>
 ${Array.from({ length: 10 }, (_, i) => `<div class="a bill" data-i="${i}" style="width:150px;height:70px;border-radius:8px;background:linear-gradient(135deg,#9fd8a5,#3f8f4c);border:4px solid #d9f2dc;color:#123d18;font:900 44px Inter;display:flex;align-items:center;justify-content:center">$</div>`).join('')}
 <div class="a punch" id="p13" style="top:230px;font-size:120px"><span>TAXES</span><span>=</span><span style="color:#4C7DFF">US</span><span style="color:#4C7DFF">GOVT</span></div>
</div>

<div class="s" id="s14">
 <div class="a" id="redbg" style="inset:0;background:radial-gradient(circle at 50% 47%,#ff2a3a 0,#8a0613 28%,#1a0207 62%,#06070d 100%)"></div>
 <svg class="a" style="inset:0" width="1080" height="1920"><defs><linearGradient id="gls" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#ff8a95" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient></defs>${shards}</svg>
 <div class="a" id="tw" style="top:620px;left:0;right:0;text-align:center">
  <div style="font:400 230px/1 Anton;color:#fff;text-shadow:-10px 0 0 #00e5ffaa,10px 0 0 #ff1e3cdd,0 20px 0 #5a0010,0 0 70px #ff3b47">THE TWIST!</div>
  <div style="font:900 120px/1.3 Anek;font-stretch:75%;color:#ffd0d4;margin-top:20px">ట్విస్ట్!</div></div>
 <div class="a" id="blk" style="inset:0;background:#000"></div>
</div>

<div class="s" id="s15">
 <div class="a" id="iph" style="inset:0"><img src="${I}I2.jpg" style="width:100%;height:100%;object-fit:cover;filter:saturate(1.15) contrast(1.05)"><div style="position:absolute;inset:0;background:linear-gradient(180deg,#0A0F1Fcc,#FF993322 40%,#0A0F1Fee)"></div></div>
 <svg class="a" id="gsvg" style="left:0;top:0" width="1080" height="1920"><defs>
  <radialGradient id="oc2" cx="40%" cy="35%"><stop offset="0" stop-color="#1a2b5c"/><stop offset="1" stop-color="#050913"/></radialGradient>
  <filter id="gg"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <circle id="gatm" cx="540" cy="1020" r="470" fill="none" stroke="#22E1FF" stroke-opacity=".25" stroke-width="50" filter="url(#gg)"/>
  <circle cx="540" cy="1020" r="440" fill="url(#oc2)"/>
  <path id="ggrat" fill="none" stroke="#22E1FF" stroke-opacity=".12"/><path id="gland" fill="#1d2d58" stroke="#3a5aa0" stroke-width="1"/>
  <path id="gind" fill="#FF993377" stroke="#FF9933" stroke-width="4" filter="url(#gg)"/><path id="gus" fill="#4C7DFF55" stroke="#4C7DFF" stroke-width="4" filter="url(#gg)"/>
  <circle id="ring" fill="none" stroke="#FF9933" stroke-width="5"/>
  <path id="garc" fill="none" stroke="#FFC531" stroke-width="10" stroke-linecap="round" filter="url(#gg)"/>
  <g id="travel"></g></svg>
 <div class="a gl" id="lin" style="font:800 40px Tel;color:#FF9933;background:#0A0F1Fdd;padding:8px 18px;border-radius:12px;border:2px solid #FF9933">ఉద్యోగాలు పోయేది ఇక్కడ</div>
 <div class="a gl" id="lus" style="font:800 40px Tel;color:#9db6ff;background:#0A0F1Fdd;padding:8px 18px;border-radius:12px;border:2px solid #4C7DFF">ట్యాక్స్ వెళ్ళేది అక్కడ</div>
 <div class="a punch" id="p15" style="top:200px;font-size:110px"><span>JOBS:</span><span style="color:#FF9933">INDIA</span><br><span>TAX:</span><span style="color:#4C7DFF">USA</span></div>
</div>

<div class="s" id="s16">
 <div class="a" id="wal" style="left:290px;top:640px;width:500px;height:340px;border-radius:40px;background:linear-gradient(160deg,#6b4a2b,#3b2716);box-shadow:0 40px 80px #000c;display:flex;align-items:center;justify-content:center;font:900 140px Inter;color:#FF3B47">₹0</div>
 <div class="a" id="cr" style="top:760px;left:0;right:0;text-align:center;font:400 250px/1 Anton;color:#FFD000;text-shadow:0 0 60px #FFD00077">140 CRORE</div>
 <div class="a punch" id="p16" style="top:230px;font-size:120px"><span>WHERE</span><span>IS</span><span>THE</span><br><span style="color:#FFC531">MONEY?</span></div>
</div>

<div class="s" id="s17">
 <div class="a" style="top:240px;left:0;right:0;text-align:center;font:400 120px/1.05 Anton;color:#FFD000">INDIA LO UBI<br>SADHYAMA?</div>
 <div class="a" id="yes" style="top:640px;left:80px;width:430px;height:520px;border-radius:44px;background:linear-gradient(160deg,#2fe37a,#0f8a45);display:flex;align-items:center;justify-content:center;font:400 170px Anton;box-shadow:0 0 80px #22C55E88">YES</div>
 <div class="a" id="no" style="top:640px;right:80px;width:430px;height:520px;border-radius:44px;background:linear-gradient(200deg,#ff5d66,#b3121d);display:flex;align-items:center;justify-content:center;font:400 170px Anton;box-shadow:0 0 80px #FF3B4788">NO</div>
 <img class="a cut" id="loopw" src="${I}H2c.png" style="height:1020px;left:50%;top:380px;opacity:0">
 <div class="a" id="arw" style="top:1220px;left:0;right:0;text-align:center;font:800 60px Inter;color:#FFD000">COMMENT YES OR NO 👇</div>
</div>

<div id="sub"></div><div id="fx"></div><div class="vig"></div>
<script src="file:///home/user/sf/node_modules/d3-array/dist/d3-array.min.js"></script><script src="file:///home/user/sf/node_modules/d3-geo/dist/d3-geo.min.js"></script><script src="file:///home/user/sf/node_modules/topojson-client/dist/topojson-client.min.js"></script>
<script>const WORLD=${JSON.stringify(world)};</script>
<script>
const $=id=>document.getElementById(id), cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const eo=x=>1-Math.pow(1-cl(x),3), back=x=>{x=cl(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const shots=${JSON.stringify(TIM.shots)};
const subs=${JSON.stringify(TIM.subs)};
function pops(id,lt,start=0.05,step=0.16){[...$(id).querySelectorAll('span')].forEach((s,i)=>{const k=(lt-start-i*step)/0.22;s.style.opacity=k>0?1:0;s.style.transform='scale('+(k>0?back(k)*1:0.4)+')'})}
window.seek=function(t){
 $('grid').style.transform='translate('+(-(t*18)%90)+'px,'+(-(t*30)%90)+'px)';
 let shake=0, flash=0;
 shots.forEach(([a,b],i)=>{const el=$('s'+(i+1));const on=t>=a&&t<b;el.style.display=on?'block':'none';if(!on)return;const lt=t-a,d=b-a;
  // generic entrance: zoom-through
  let sc=1+0.18*(1-eo(lt/0.2)); if(i!==13){for(let k=1;k*1.8<d-0.4;k++) sc+=0.045*eo((lt-k*1.8)/0.12);} sc+=0.012*lt;
  const blur=lt<0.1?(1-lt/0.1)*14:0; el.style.transform='scale('+sc+') translateY('+(-120*(1-eo(lt/0.15)))+'px)'; el.style.filter=blur?'blur('+blur+'px)':''; el.style.opacity=1;
  const f=window['f'+(i+1)]; if(f){const r=f(lt+(i===13?0:0.3),d+0.3)||{};shake=Math.max(shake,r.shake||0);flash=Math.max(flash,r.flash||0)}});
 const s=subs.find(([a,b])=>t>=a&&t<b); $('sub').textContent=s?s[2]:'';
 $('fx').style.opacity=flash; document.body.style.transform=shake?'translate('+(Math.sin(t*90)*shake)+'px,'+(Math.cos(t*77)*shake)+'px)':'';
};
window.f1=(lt)=>{const sc=lt<0.3?1.5-0.5*eo(lt/0.3):1+0.04*(lt-0.3);$('h2').style.transform='translateX(-50%) scale('+sc+')';$('h2').style.transformOrigin='50% 30%';
 const k=(lt-0.9)/0.15;$('stamp').style.opacity=k>0?1:0;$('stamp').style.transform='rotate(-12deg) scale('+(k>0?2.2-1.2*eo(k):2)+')';pops('p1',lt,0.1,0.2);return {shake:(lt>0.9&&lt<1.2)?14:0,flash:(lt>0.9&&lt<1.0)?0.5:0}};
window.f2=(lt)=>{$('ph').style.transform='translateY('+(500*(1-eo(lt/0.35)))+'px) rotate('+(-6+6*eo(lt/0.5))+'deg)';document.querySelectorAll('.burst').forEach(c=>{const i=+c.dataset.i;const k=cl((lt-0.7)/0.9);const a=i/10*6.283;c.style.left=(540+Math.cos(a)*520*eo(k)-35)+'px';c.style.top=(1000+Math.sin(a)*620*eo(k)+400*k*k-35)+'px';c.style.opacity=k>0&&k<1?1:0;c.style.transform='rotate('+(k*400)+'deg)'});const k=(lt-0.45)/0.25;$('nt').style.transform='translateY('+(-80*(1-eo(k)))+'px) scale('+(k>0?back(k):0.6)+')';$('nt').style.opacity=cl(k*3);pops('p2',lt,0.8,0.25)};
window.f3=(lt)=>{$('mt').style.transform='scale('+(1.15-0.15*eo(lt/0.4)+0.02*lt)+')';$('m4').style.transform='translateX(-50%) translateY('+(700*(1-eo((lt-0.15)/0.35)))+'px) scale('+(1+0.025*lt)+')';$('chip').style.transform='translateX('+(-700*(1-eo((lt-0.9)/0.3)))+'px) rotate(-3deg)'};
window.f4=(lt)=>{$('news').style.transform='perspective(1200px) rotateX('+(20-20*eo(lt/0.4))+'deg) translateY('+(300*(1-eo(lt/0.4)))+'px) scale('+(1+0.03*lt)+')';$('hl').style.width=(cl((lt-0.6)/0.5)*105)+'%';pops('p4',lt,0.9,0.15)};
window.f5=(lt)=>{const v=Math.round(40*eo((lt-0.2)/1.2));$('cnt').textContent=v+'%';document.querySelectorAll('.pp').forEach(p=>{const i=+p.dataset.i;const red=i<20&&lt>0.3+i*0.055;p.querySelectorAll('*').forEach(e=>e.setAttribute('fill',red?'#FF3B47':'#4C7DFF'));p.style.transform=red&&lt<0.45+i*0.055?'scale(1.3)':'scale(1)'});return {shake:(lt>1.4&&lt<1.6)?10:0}};
window.f6=(lt)=>{document.getElementById('grid').style.filter='grayscale(1)';const k=lt/0.15;$('wait').style.transform='scale('+(k<1?2-eo(k):1)+') rotate(-3deg)';return {flash:lt<0.08?0.6:0}};
window.f7=(lt)=>{document.getElementById('grid').style.filter='';document.querySelectorAll('.coin').forEach(c=>{const i=+c.dataset.i;const k=cl((lt-0.1-i*0.1)/0.7);const sx=150+(i%5)*190,sy=1300,ex=510,ey=700;c.style.left=(sx+(ex-sx)*k)+'px';c.style.top=(sy+(ey-sy)*k-300*Math.sin(k*Math.PI))+'px';c.style.opacity=k>0&&k<1?1:0});$('mf').style.height=(cl((lt-0.6)/1.3)*100)+'%'};
window.f8=(lt,d)=>{$('e2').style.transform='scale('+(1.0+0.05*lt)+')';const k=(lt-0.9)/0.3;$('q').style.opacity=k>0?1:0;$('q').style.transform='scale('+(k>0?back(k):0.3)+') rotate('+(Math.sin(lt*6)*4)+'deg)';pops('p8',lt,1.2,0.14);return {shake:(lt>0.9&&lt<1.1)?10:0}};
window.f9=(lt)=>{const k=eo((lt-0.3)/0.45);
 $('m9').style.transform='translateX('+(-700*(1-k))+'px) rotateY('+(40*(1-k))+'deg) scale('+(1.12-0.12*k+0.015*Math.sin(lt*2.2))+')';
 $('m9').style.filter=lt<0.75?'blur('+(8*(1-k))+'px)':'';
 $('sweep').style.backgroundPosition=(120-140*cl((lt-0.8)/0.7))+'% 0';
 const kb=(lt-0.75)/0.25;$('bub').style.opacity=kb>0?1:0;$('bub').style.transform='scale('+(kb>0?back(kb):0.2)+') rotate('+(-2+Math.sin(lt*3)*1.2)+'deg)';
 const a='U.B.I.';$('ubi').textContent=a.slice(0,Math.floor(cl((lt-0.95)/0.7)*a.length+0.001));
 const b='Universal\\nBasic Income';$('ubi2').style.whiteSpace='pre-line';$('ubi2').textContent=b.slice(0,Math.floor(cl((lt-1.7)/0.9)*b.length));
 document.querySelectorAll('.fl').forEach(c=>{const i=+c.dataset.i;const sp=60+(i%4)*45;c.style.left=(640+(i*97)%400+Math.sin(lt*1.5+i)*30)+'px';c.style.top=(1920-((lt*sp+i*140)%2100))+'px';c.style.transform='rotate('+(lt*90+i*30)+'deg)'});
 return {shake:(lt>0.7&&lt<0.85)?8:0}};
window.f10=(lt)=>{const s=1.9-0.9*eo((lt-0.3)/3);$('pg').style.transform='translate(-50%,-42%) scale('+s+')';document.querySelectorAll('.mp').forEach(p=>{const i=+p.dataset.i;const dd=Math.hypot(i%7-3,Math.floor(i/7)-3);const on=lt>0.3+dd*0.35;p.style.background=on?'radial-gradient(circle,#FFC531,#b37f00)':'#0b1022';p.style.color=on?'#3a2a00':'#0b1022';p.style.boxShadow=on?'0 0 40px #FFC53188':'none'});pops('p10',lt,0.2,0.18)};
window.f11=(lt)=>{const k=eo(lt/0.5);$('rL').style.transform='translateX('+(-540*(1-k))+'px)';$('rR').style.transform='translateX('+(540*(1-k))+'px)';$('split').style.transform='scaleY('+k+')';$('rL').querySelector('img').style.transform='scale('+(1.1+0.04*lt)+')';pops('p11',lt,0.6,0.2)};
window.f12=(lt)=>{$('usw').style.transform='scale('+(0.85+0.15*eo(lt/0.6)+0.01*lt)+')';document.querySelectorAll('.logo').forEach(l=>{const i=+l.dataset.i;const k=(lt-0.6-i*0.4)/0.25;l.style.opacity=k>0?1:0;l.style.transform='scale('+(k>0?back(k):0.2)+')'});document.querySelectorAll('.lead').forEach(l=>{l.style.opacity=(lt-0.6-l.dataset.i*0.4)>0?1:0});pops('p12',lt,0.2,0.15)};
window.f13=(lt)=>{$('cap').style.transform='scale('+(1+0.04*lt)+')';document.querySelectorAll('.bill').forEach(b=>{const i=+b.dataset.i;const k=cl((lt-0.2-i*0.22)/0.9);const sx=(i%2?-200:1080),sy=1500-(i%4)*120,ex=470,ey=700;b.style.left=(sx+(ex-sx)*k)+'px';b.style.top=(sy+(ey-sy)*k-250*Math.sin(k*Math.PI))+'px';b.style.transform='rotate('+(k*360+i*30)+'deg)';b.style.opacity=k>0&&k<1?1:0});pops('p13',lt,0.3,0.15)};
window.f14=(lt)=>{$('blk').style.opacity=lt<0.35?1:0;const k=cl((lt-0.35)/0.6);document.querySelectorAll('.shard').forEach(s=>{const p=eo(k)*120;s.setAttribute('transform','translate('+(s.dataset.dx*p)+','+(s.dataset.dy*p)+') rotate('+(s.dataset.r*k)+' 540 900)')});$('tw').style.transform='scale('+(lt<0.35?3:1+1.5*(1-eo((lt-0.35)/0.15)))+') rotate(-4deg)';$('tw').style.opacity=lt<0.35?0:1;return {shake:(lt>0.35&&lt<0.8)?22:0,flash:(lt>0.35&&lt<0.42)?1:0}};
const W110=WORLD, LAND=topojson.feature(W110,W110.objects.land), CTRY=topojson.feature(W110,W110.objects.countries).features;
const INDIA=CTRY.find(c=>c.properties.name==='India'), USA=CTRY.find(c=>c.properties.name==='United States of America');
const PA=[78.5,17.4], PB=[-98,39], GI=d3.geoInterpolate(PA,PB), MID=GI(0.5);
window.f15=(lt)=>{
 const ph=cl((lt-0.9)/0.3); $('iph').style.opacity=1-ph; $('iph').style.transform='scale('+(1.05+0.06*lt+ph*0.8)+')';
 $('gsvg').style.opacity=ph; $('gsvg').style.transform='scale('+(0.6+0.4*eo(ph))+')'; $('gsvg').style.transformOrigin='540px 1020px';
 const rk=eo(cl((lt-1.9)/1.1)); const c=[78.5+(262-78.5)*rk,25];
 const speed=Math.abs(eo(cl((lt-1.9+0.04)/1.1))-eo(cl((lt-1.9-0.04)/1.1)))*30; $('gsvg').style.filter=speed>0.5?'blur('+Math.min(6,speed*2)+'px)':'';
 const proj=d3.geoOrthographic().rotate([-c[0],-c[1]]).scale(440).translate([540,1020]).clipAngle(90); const P=d3.geoPath(proj);
 $('ggrat').setAttribute('d',P(d3.geoGraticule10())); $('gland').setAttribute('d',P(LAND)); $('gind').setAttribute('d',P(INDIA)||''); $('gus').setAttribute('d',P(USA)||'');
 const vis=(p)=>d3.geoDistance(p,c)<1.5;
 const ip=proj(PA); const rr=(lt*1.4)%1; $('ring').setAttribute('cx',ip[0]); $('ring').setAttribute('cy',ip[1]); $('ring').setAttribute('r',20+rr*90); $('ring').setAttribute('stroke-opacity',vis(PA)?1-rr:0);
 const ak=eo(cl((lt-1.5)/1.6)); const pts=[];for(let j=0;j<=80;j++){pts.push(GI(ak*j/80))}
 $('garc').setAttribute('d',ak>0?P({type:'LineString',coordinates:pts}):'');
 let tv='';
 for(let j=0;j<6;j++){const q=cl((lt-1.2-j*0.08)/0.6);if(q<=0||q>=1||!vis(PA))continue;const p=[ip[0]+(j-2.5)*34,ip[1]-q*220];
  tv+='<g opacity="'+(1-q)+'"><circle cx="'+p[0]+'" cy="'+(p[1]-10)+'" r="12" fill="#22E1FF"/><path d="M'+(p[0]-19)+' '+(p[1]+24)+' q19 -36 38 0z" fill="#22E1FF"/></g>';}
 const up=proj(PB);
 for(let j=0;j<7;j++){const q=cl((lt-3.0-j*0.12)/0.5);if(q<=0||!vis(PB))continue;const x=up[0]+(j-3)*44, y=up[1]-260*(1-eo(q));
  tv+='<g opacity="'+(q<1?1:Math.max(0,1-(lt-3.5-j*0.12)*2))+'"><circle cx="'+x+'" cy="'+y+'" r="26" fill="#FFC531" stroke="#fff3" stroke-width="3"/><text x="'+x+'" y="'+(y+11)+'" font-size="32" font-weight="900" text-anchor="middle" fill="#5a3d00">$</text></g>';}
 $('travel').innerHTML=tv;
 const sc=0.6+0.4*eo(ph); const tr=(p)=>[540+(p[0]-540)*sc,1020+(p[1]-1020)*sc];
 const li=tr(ip); $('lin').style.left=(li[0]-210)+'px'; $('lin').style.top=(li[1]-330)+'px'; $('lin').style.opacity=(lt>1.2&&lt<1.95)?1:0;
 const lu=tr(up); $('lus').style.left=(lu[0]-200)+'px'; $('lus').style.top=(lu[1]-360)+'px'; $('lus').style.opacity=(vis(PB)&&lt>3.1)?1:0;
 pops('p15',lt,0.15,0.18);
};
window.f16=(lt)=>{const w=lt<1.6;$('wal').style.display=w?'flex':'none';$('wal').style.transform='rotate('+(Math.sin(lt*40)*(lt>0.4?4:0))+'deg) scale('+back(lt/0.3)+')';$('cr').style.display=w?'none':'block';const k=(lt-1.6)/0.5;$('cr').style.transform='scale('+(k>0?0.2+0.8*eo(k)+0.03*(lt-2.1):0)+')';$('cr').textContent=Math.round(140*eo(k))+' CRORE';pops('p16',lt,2.2,0.15);return {shake:(lt>1.6&&lt<1.9)?12:0}};
window.f17=(lt,d)=>{const pl=1+0.05*Math.sin(lt*7);$('yes').style.transform='scale('+pl*back((lt-0.1)/0.3)+')';$('no').style.transform='scale('+(2-pl)*back((lt-0.25)/0.3)+')';$('arw').style.transform='translateY('+(Math.abs(Math.sin(lt*5))*20)+'px)';const k=cl((lt-(d-0.45))/0.45);$('loopw').style.opacity=k;$('loopw').style.transform='translateX(-50%) scale('+(0.3+1.2*eo(k))+')';return {}};
</script>`;
fs.writeFileSync('preview.html', html);
console.log('written', html.length);
