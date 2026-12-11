import * as THREE from 'three';
import * as Wd from './world.js';
const { camera, earth, eU, swarmToday, swarmPlan, debris, shell, sat, wings, rads, radM, sunLight, rim, amb, sunSprite, chip, chipField, dieM, heatGlow, cubes, city, cableM, cables, sparks, setSparks, rocket, sky, ll, bloom, beam, cityM } = Wd;

// ---------- helpers ----------
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const k = (t, a, b) => cl((t - a) / (b - a));
const eo = x => 1 - Math.pow(1 - x, 3), eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eexp = x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
const back = x => { const c1 = 1.9, c3 = c1 + 1; return x <= 0 ? 0 : x >= 1 ? 1 : 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a, b, x) => a + (b - a) * x;
const $ = s => document.querySelector(s);
const ui = $('#ui'), stage = $('#stage'), flash = $('#flash'), sub = $('#sub'), grid = $('#grid'), gglow = $('#gridglow');
function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
function pop(e, t, t0, from = .55, dur = .22) { const x = k(t, t0, t0 + dur); e.style.opacity = t < t0 ? 0 : 1; e.style.transform = (e.dataset.base || '') + ` scale(${lerp(from, 1, back(x))})`; }
function words(e, t, t0, gap = .12) { [...e.querySelectorAll('span')].forEach((s, i) => { const x = k(t, t0 + i * gap, t0 + i * gap + .2); s.style.opacity = t < t0 + i * gap ? 0 : 1; s.style.transform = `translateY(${(1 - eo(x)) * 40}px) scale(${lerp(.5, 1, back(x))})`; }); }
const punch = (txt, top, cls = '') => `<div class="punch ${cls}" style="top:${top}px">${txt.split(' ').map(w => `<span>${w}</span>`).join(' ')}</div>`;
const indian = n => { n = Math.round(n); const s = String(n); if (s.length <= 3) return s; const last3 = s.slice(-3); return s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3; };
function setCam(p, look, fov = 35, roll = 0) { camera.position.copy(p); camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(look); camera.fov = fov; camera.updateProjectionMatrix(); }
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function spaceBase() { Wd.hideAll(); sky.visible = true; earth.visible = true; eU.blackout.value = 0; eU.redTint.value = 0; eU.lightsBoost.value = 1; bloom.strength = .9; bloom.threshold = .72; }
function gridBg(on) { grid.style.display = gglow.style.display = on ? 'block' : 'none'; }
const INDIA = ll(21, 79).normalize();
const HOOKSUN = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), INDIA).normalize().multiplyScalar(-1).add(INDIA.clone().multiplyScalar(-0.12)).add(new THREE.Vector3(0, .2, 0)).normalize();

// ---------- shots ----------
// [start, end, subtitle pages [[t, text]], beats (punch-ins), build(), frame(lt, d, els)]
const S = [];
function shot(start, end, subs, beats, html, frame, opts = {}) { const e = el(`<div class="s">${html}</div>`); ui.appendChild(e); S.push({ start, end, subs, beats, e, frame, opts }); }

// 1 HOOK: Earth at night, the lights die
shot(0, 2.3, [[0, 'భూమి మీద కరెంటు,'], [1.1, 'నీళ్లు సరిపోవట్లేదని…']], [1.1], `
 ${punch('NO POWER.', 260, 'red')}${punch('NO WATER.', 420, 'cyan')}
 <div class="a hud" style="left:70px;top:1390px" id="h1hud">⚠ GRID LOAD 100%</div>`,
 (t, d, e) => {
  spaceBase(); eU.sun.value.copy(HOOKSUN);
  const z = lerp(2.1, 3.1, eo(k(t, 0, 2.3))); const p = INDIA.clone().multiplyScalar(z).add(V(0, -0.18, 0));
  setCam(p, INDIA.clone().multiplyScalar(0.2).add(V(0, .12, 0)), 35, lerp(-.08, .02, t / 2.3));
  eU.blackout.value = eio(k(t, 0.45, 2.1)); eU.bTime.value = t; eU.lightsBoost.value = 1.4;
  const [a, b] = e.querySelectorAll('.punch'); words(a, t + .12, 0.0); words(b, t, 1.05);
  const h = e.querySelector('#h1hud'); h.style.opacity = (Math.floor(t * 8) % 2) ? 1 : .35; h.style.color = '#FF3B47';
 }, { hardIn: true });

// 2 Musk + AI data centre in SPACE (text behind subject, 3D swing-in with cyan rim)
shot(2.3, 4.7, [[0, 'ఎలాన్ మస్క్ ఏకంగా'], [1.1, 'స్పేస్లోనే AI డేటా సెంటర్!']], [1.1], `
 <div class="a" id="bigSpace" style="left:0;right:0;top:300px;text-align:center;font:400 330px/1 Anton;color:transparent;-webkit-text-stroke:4px #22E1FF;text-shadow:0 0 60px #22E1FF66;letter-spacing:6px">SPACE</div>
 <div class="a" id="bigSpace2" style="left:0;right:0;top:300px;text-align:center;font:400 330px/1 Anton;color:#22E1FF;letter-spacing:6px;opacity:.0">SPACE</div>
 <img class="a" id="musk" src="img/musk.png" style="height:1250px;left:50%;top:560px;filter:drop-shadow(0 0 3px #22E1FF) drop-shadow(-14px 0 18px #22E1FFaa) drop-shadow(0 40px 60px #000)">
 ${punch('AI DATA CENTRE', 150, '')}
 <div class="a chip" id="m2chip" style="left:620px;top:1270px">🚀 SpaceX</div>`,
 (t, d, e) => {
  spaceBase(); eU.sun.value.set(0.6, 0.35, 0.7).normalize(); setCam(V(0.2, -1.2, 2.6 - t * .05), V(0, -2.3, 0), 35, .12);
  const m = e.querySelector('#musk'); const x = back(k(t, 0, .45));
  m.style.transform = `translateX(${-50 + (1 - x) * -120}%) perspective(1400px) rotateY(${(1 - eo(k(t, 0, .5))) * 75}deg) scale(${lerp(.8, 1, x) + t * .02})`; m.style.opacity = t > 0 ? 1 : 0;
  const s1 = e.querySelector('#bigSpace'), s2 = e.querySelector('#bigSpace2'); const f = k(t, .35, .7);
  s1.style.transform = `scale(${lerp(1.5, 1, eo(f))})`; s1.style.opacity = f > 0 ? 1 : 0; s2.style.opacity = k(t, 1.05, 1.2) * .9; s2.style.transform = s1.style.transform;
  words(e.querySelector('.punch'), t, 1.1, .1); pop(e.querySelector('#m2chip'), t, .55);
 });

// 3 10 lakh satellites wrap the Earth
shot(4.7, 6.8, [[0, 'ఏకంగా 10 లక్షల'], [1.0, 'శాటిలైట్లతో!']], [1.0], `
 <div class="a" style="left:0;right:0;top:190px;text-align:center"><div id="cnt" style="font:400 210px/1 Anton;color:#FFC531;text-shadow:0 0 60px #FFC53188,0 8px 0 #000a">1</div>
 <div style="font:400 92px Anton;color:#fff;letter-spacing:4px;margin-top:6px">SATELLITES</div></div>`,
 (t, d, e) => {
  spaceBase(); eU.sun.value.set(.8, .3, .6).normalize(); const a = t * .25;
  setCam(V(Math.sin(a) * 3.6, .5, Math.cos(a) * 3.6).multiplyScalar(lerp(1.15, 1, eo(k(t, 0, 2)))), V(0, -.35, 0), 35);
  swarmPlan.visible = true; const r = Math.pow(k(t, .15, 1.7), 2.2); const u = swarmPlan.userData.u; u.reveal.value = Math.max(r, 0.00002); u.t.value = 40 + t; u.red.value = 0; u.size.value = 1.7; u.alpha.value = .55;
  const n = t < .15 ? 1 : 1 + 999999 * r; e.querySelector('#cnt').textContent = indian(n);
  pop(e.querySelector('#cnt'), t, 0.0, .7);
 });

// 4 100x: 100 blocks
shot(6.8, 9.7, [[0, 'ఇప్పుడు ఆకాశంలో ఉన్న'], [1.0, 'మొత్తం శాటిలైట్లకంటే'], [2.0, 'దాదాపు 100 రెట్లు!']], [1.0, 2.0], `
 <div class="a" id="lab1" style="left:90px;top:330px;font:700 44px Tel;color:#22E1FF">⬤ ఇప్పుడు ఆకాశంలో ఉన్నవన్నీ = 1 బ్లాక్</div>
 <div class="a" id="x100" style="left:0;right:0;top:120px;text-align:center;font:400 260px/1 Anton;color:#FFC531;text-shadow:0 0 70px #FFC531aa,0 10px 0 #000a">100X</div>
 <div class="a" id="lab2" style="left:0;right:0;top:1420px;text-align:center;font:400 80px Anton;color:#fff">SPACEX PLAN = <span style="color:#FFC531">100 BLOCKS</span></div>`,
 (t, d, e) => {
  Wd.hideAll(); sky.visible = true; cubes.visible = true; gridBg(false);
  sunLight.position.set(3, 5, 8); amb.intensity = .6; bloom.strength = .7; bloom.threshold = .7;
  const a = lerp(-.22, .18, eio(t / d)); const zz = lerp(33, 28, eo(t / d)); setCam(V(Math.sin(a) * zz, 4 - t * .8, Math.cos(a) * zz), V(0, -1.2, 0), 40);
  const c = new THREE.Color(); 
  for (let i = 0; i < 100; i++) { const row = Math.floor(i / 10), col = i % 10; const tt = .95 + (row + col) * .045;
    if (i === 0) c.set(t > .15 ? 0x22E1FF : 0x1b2a52); else c.set(t > tt ? 0xFFC531 : 0x16213f); if (i === 0 && t > .15 && t < .35) c.multiplyScalar(1.5); cubes.setColorAt(i, c); }
  cubes.instanceColor.needsUpdate = true;
  pop(e.querySelector('#lab1'), t, .2, .8); e.querySelector('#lab1').style.opacity = t < .2 ? 0 : (t > 1.9 ? 1 - k(t, 1.9, 2.1) : 1);
  pop(e.querySelector('#x100'), t, 1.95, .3, .25); pop(e.querySelector('#lab2'), t, 1.2, .8);
 });

// 5 USA says yes (FCC)
shot(9.7, 11.9, [[0, 'దీనికి అమెరికా గవర్నమెంట్'], [1.0, 'గ్రీన్ సిగ్నల్ ఇచ్చేసింది.']], [.9], `
 <div class="a" id="doc" style="left:150px;top:420px;width:780px;height:960px;background:#f4f1ea;border-radius:18px;box-shadow:0 50px 100px #000c;color:#1b1f2e;padding:56px 54px;font-family:Inter">
  <div style="font:800 30px Inter;letter-spacing:2px;color:#5a6178">FEDERAL COMMUNICATIONS COMMISSION</div>
  <div style="height:4px;background:#1b1f2e;margin:22px 0 30px"></div>
  <div style="font:800 54px/1.1 Inter">SpaceX orbital<br>AI data centres</div>
  <div style="font:600 34px/1.5 Inter;margin-top:26px;color:#3a4160">Satellites: <b style="color:#000">1,000,000</b><br>Altitude: 500 – 1,000 km<br>Decision: 25 Nov 2026</div>
  ${'<div style="height:16px;background:#d9d4c7;border-radius:8px;margin-top:26px"></div>'.repeat(5)}
 </div>
 <div class="a" id="stamp" style="left:260px;top:960px;border:14px solid #16a34a;color:#16a34a;font:400 150px/1 Anton;padding:14px 40px;border-radius:22px;background:#ffffffcc;letter-spacing:4px">APPROVED</div>
 ${punch('USA SAYS YES', 170, 'green')}`,
 (t, d, e) => {
  Wd.hideAll(); gridBg(true); grid.style.transform = `translateY(${-t * 60}px)`; 
  const doc = e.querySelector('#doc'); const x = eo(k(t, 0, .45)); doc.style.transform = `perspective(1600px) rotateX(${(1 - x) * 50}deg) rotateZ(${(1 - x) * -6 - 2}deg) translateY(${(1 - x) * 300}px) scale(${1 + t * .03})`; doc.style.opacity = t > 0 ? 1 : 0;
  const s = e.querySelector('#stamp'); const sx = k(t, .85, 1.0); s.style.opacity = t < .85 ? 0 : 1; s.style.transform = `rotate(-14deg) scale(${lerp(2.6, 1, eo(sx))})`;
  words(e.querySelector('.punch'), t, 1.0);
 }, { shakeAt: [.97], flashAt: [.97] });

// 6 Why space?
shot(11.9, 13.9, [[0, 'అసలు స్పేస్కి'], [.9, 'ఎందుకు వెళ్లాలి?']], [.9], `
 <div class="a" id="why" style="left:0;right:0;top:300px;text-align:center;font:400 300px/0.9 Anton;color:#FFD000;text-shadow:0 0 70px #FFD00066,0 10px 0 #000a">WHY</div>
 <div class="a" id="why2" style="left:0;right:0;top:580px;text-align:center;font:400 240px/0.9 Anton;color:#22E1FF;text-shadow:0 0 70px #22E1FF88,0 10px 0 #000a">SPACE?</div>`,
 (t, d, e) => {
  spaceBase(); eU.sun.value.set(.5, .4, .8).normalize(); const z = lerp(1.25, 4.2, eexp(k(t, 0, 1.6)));
  setCam(V(.3, -.2, 1).normalize().multiplyScalar(z).add(V(0, -.9, 0)), V(0, -.9 - (z - 1.25) * .25, 0), 35, lerp(.3, 0, eo(k(t, 0, 1))));
  pop(e.querySelector('#why'), t, .05, .4); pop(e.querySelector('#why2'), t, .9, .4);
 });

// 7 ChatGPT-like AI -> zoom into the phone
shot(13.9, 16.5, [[0, 'మనం వాడే ChatGPT లాంటి'], [1.2, 'AI నడవాలంటే,']], [1.2], `
 <div class="a" id="ph" style="left:255px;top:330px;width:570px;height:1120px;border-radius:80px;background:#0b0f1d;border:14px solid #2b3150;box-shadow:0 60px 120px #000d,0 0 120px #22E1FF33;overflow:hidden;transform-origin:50% 60%">
   <div style="font:700 30px Inter;color:#9aa3c7;text-align:center;margin-top:44px">AI Chat</div>
   <div id="q" style="margin:60px 34px 0 120px;padding:26px 30px;border-radius:30px 30px 6px 30px;background:#2a5bd8;font:600 36px/1.35 Inter"></div>
   <div id="ans" style="margin:34px 120px 0 34px;padding:26px 30px;border-radius:30px 30px 30px 6px;background:#1a2138;font:500 32px/1.45 Inter;color:#dfe6ff;min-height:80px"></div>
   <div id="dots" style="margin:24px 34px;font:700 40px Inter;color:#22E1FF"></div>
 </div>
 ${punch('EVERY ANSWER = CHIPS', 160)}`,
 (t, d, e) => {
  Wd.hideAll(); gridBg(true); grid.style.transform = `translateY(${-t * 60}px)`;
  const ph = e.querySelector('#ph'); const zin = eexp(k(t, 1.85, 2.6)); ph.style.transform = `perspective(1600px) rotateY(${(1 - eo(k(t, 0, .4))) * -40}deg) scale(${(1 + t * .03) * (1 + zin * 7)})`; ph.style.opacity = 1 - k(t, 2.3, 2.6);
  const q = 'Explain how rockets reach orbit 🚀'; e.querySelector('#q').textContent = q.slice(0, Math.floor(k(t, .1, .7) * q.length));
  const ans = 'Rockets burn fuel to push up fast, then tilt sideways so they keep falling around the Earth…'; e.querySelector('#ans').textContent = ans.slice(0, Math.floor(k(t, .8, 2.0) * ans.length));
  e.querySelector('#dots').textContent = t > .7 && t < 2 ? '●'.repeat(1 + Math.floor(t * 6) % 3) : '';
  words(e.querySelector('.punch'), t, 1.2, .1); e.querySelector('.punch').style.opacity = 1 - k(t, 2.0, 2.2);
 });

// 8 lakhs of chips, 24/7
shot(16.5, 19.3, [[0, 'లక్షల కంప్యూటర్ చిప్స్'], [1.4, '24 గంటలూ ఆగకుండా!']], [1.0, 1.9], `
 <div class="a" id="c247" style="right:70px;top:230px;width:330px;height:330px">
  <svg width="330" height="330" viewBox="0 0 330 330"><circle cx="165" cy="165" r="140" fill="#0A0F1Fcc" stroke="#22E1FF33" stroke-width="18"/><circle id="ring" cx="165" cy="165" r="140" fill="none" stroke="#22E1FF" stroke-width="18" stroke-linecap="round" stroke-dasharray="880" stroke-dashoffset="880" transform="rotate(-90 165 165)"/></svg>
  <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:400 120px Anton;color:#fff">24/7</div></div>
 ${punch('NON-STOP', 1300, 'cyan')}
 <div class="a" id="lakh" style="left:70px;top:260px;font:400 110px/1 Anton;color:#FFD000;text-shadow:0 8px 0 #000a">LAKHS OF<br>AI CHIPS</div>`,
 (t, d, e) => {
  Wd.hideAll(); chip.visible = true; chipField.visible = true; amb.intensity = .4; sunLight.position.set(-4, 6, 3); sunLight.intensity = 2.6; rim.position.set(4, 2, -4);
  bloom.strength = 1.1; bloom.threshold = .5;
  const pull = eio(k(t, .3, 2.6)); setCam(V(lerp(.6, 3.5, pull), lerp(1.6, 9, pull), lerp(2.2, 9, pull)), V(0, 0, lerp(0, -2, pull)), lerp(30, 40, pull));
  chip.rotation.y = t * .25; dieM.emissiveIntensity = 1.1 + Math.sin(t * 20) * .2; heatGlow.material.opacity = 0;
  const c = new THREE.Color(); for (let i = 0; i < 61 * 61; i++) { const ph = Math.sin(t * 6 + (i % 61) * .4 + Math.floor(i / 61) * .3); c.setHSL(.52, .7, .25 + .2 * (ph * .5 + .5)); chipField.setColorAt(i, c); } chipField.instanceColor.needsUpdate = true;
  e.querySelector('#ring').style.strokeDashoffset = 880 * (1 - (t % 1)); pop(e.querySelector('#c247'), t, 1.3, .5);
  words(e.querySelector('.punch'), t, 1.9); pop(e.querySelector('#lakh'), t, .1, .7);
 });

// 9 power of whole cities
shot(19.3, 22.2, [[0, 'వాటికి పెద్ద పెద్ద నగరాలకు'], [1.4, 'సరిపడా కరెంటు కావాలి…']], [1.1, 2.0], `
 <div class="a card" id="dcp" style="left:110px;top:420px;width:860px;height:1000px"><img src="img/dc.jpg" style="object-position:50% 50%"></div>
 <div class="a chip" id="dctag" style="left:150px;top:1340px">ఇది ఒక డేటా సెంటర్</div>
 ${punch('POWER OF A', 140)}${punch('WHOLE CITY ⚡', 290)}`,
 (t, d, e) => {
  Wd.hideAll(); sky.visible = false; city.visible = t > 1.05; amb.intensity = .25; sunLight.intensity = .4; bloom.strength = .9; bloom.threshold = .75;
  cityM.emissiveIntensity = .55; cableM.color.set(0x22e1ff); sparks.visible = false;
  const c = e.querySelector('#dcp'); const x = eo(k(t, 0, .35)); c.style.transform = `perspective(1500px) rotateY(${(1 - x) * 35 + 8}deg) scale(${(1.05 + t * .05) * (1 + eexp(k(t, .95, 1.2)) * .0)})`; c.style.opacity = t < 1.1 ? 1 : 0;
  e.querySelector('#dctag').style.opacity = t > .3 && t < 1.1 ? 1 : 0;
  gridBg(t < 1.1);
  const a = lerp(.9, .5, eio(k(t, 1.05, d))); setCam(V(Math.sin(a) * 24, lerp(14, 9, eio(k(t, 1.05, d))), 14 + Math.cos(a) * 24 - 10), V(0, 0, 6), 40);
  for (const cb of cables) cb.pulses.forEach((p, i) => { const u = ((t * .7 + i / 4 + cb.ph) % 1); p.position.copy(cb.cv.getPoint(u)); p.material.color.set(0xffffff); });
  const [a1, a2] = e.querySelectorAll('.punch'); words(a1, t, 1.15); words(a2, t, 1.5);
 });

// 10 crores of litres of water
shot(22.2, 25.6, [[0, 'ఆ చిప్స్ వేడెక్కకుండా కూల్ చేయడానికి'], [1.6, 'కోట్ల లీటర్ల నీళ్లు కావాలి.']], [1.0, 1.6, 2.6], `
 <div class="a" id="tank" style="left:150px;top:560px;width:780px;height:780px;border-radius:60px;border:8px solid #22E1FF;overflow:hidden;background:#0A0F1Fcc;box-shadow:0 0 90px #22E1FF55,inset 0 0 60px #22E1FF22">
   <div id="water" style="position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(180deg,#7fe3ff,#0a6dd8 40%,#063a8a)">
     <svg id="wave" style="position:absolute;left:0;top:-38px" width="2400" height="40" viewBox="0 0 2400 40"><path d="M0 20 Q 75 0 150 20 T 300 20 T 450 20 T 600 20 T 750 20 T 900 20 T 1050 20 T 1200 20 T 1350 20 T 1500 20 T 1650 20 T 1800 20 T 1950 20 T 2100 20 T 2250 20 T 2400 20 V40 H0Z" fill="#7fe3ff"/></svg></div>
   <div id="lit" style="position:absolute;left:0;right:0;top:300px;text-align:center;font:400 130px Anton;color:#fff;text-shadow:0 8px 0 #000a"></div>
   <div style="position:absolute;left:0;right:0;top:450px;text-align:center;font:700 46px Tel;color:#dff8ff">లీటర్ల నీళ్లు / రోజుకు</div></div>
 ${'<div class="a drp" style="font-size:90px">💧</div>'.repeat(8)}
 ${punch('CRORES OF LITRES', 200, 'cyan')}
 <div class="a" id="hot" style="left:0;right:0;top:250px;text-align:center;font:400 200px Anton;color:#FF3B47;text-shadow:0 0 80px #FF3B47">HOT 🔥</div>`,
 (t, d, e) => {
  const chipPart = t < 1.0; Wd.hideAll(); chip.visible = chipPart; gridBg(!chipPart);
  amb.intensity = .4; sunLight.position.set(-4, 6, 3); sunLight.intensity = 2.0; bloom.strength = 1.3; bloom.threshold = .4;
  setCam(V(.2, 3.2 - t, 2.6), V(0, 0, 0), 30); chip.rotation.y = .4 + t * .2; heatGlow.material.opacity = eo(k(t, 0, .8)) * .95; dieM.emissive.setRGB(1, lerp(1, .3, k(t, 0, .8)), lerp(1, .2, k(t, 0, .8)));
  const hot = e.querySelector('#hot'); pop(hot, t, .15, .5); hot.style.display = chipPart ? 'block' : 'none';
  const tank = e.querySelector('#tank'); tank.style.display = chipPart ? 'none' : 'block'; tank.dataset.base = ''; pop(tank, t, 1.0, .7);
  const lv = eio(k(t, 1.2, 3.2)); e.querySelector('#water').style.height = (lv * 100) + '%'; e.querySelector('#wave').style.transform = `translateX(${-(t * 400) % 300}px)`;
  const liters = lv * 50000000; e.querySelector('#lit').textContent = t < 1.2 ? '' : (liters < 1e7 ? indian(liters) : (liters / 1e7).toFixed(1) + ' కోట్లు');
  e.querySelector('#lit').style.fontFamily = liters >= 1e7 ? 'Anton, Tel' : 'Anton';
  [...e.querySelectorAll('.drp')].forEach((dp, i) => { const ph = ((t * 1.3 + i * .37) % 1); dp.style.display = chipPart ? 'none' : 'block'; dp.style.left = (190 + i * 95) + 'px'; dp.style.top = (380 + ph * 300) + 'px'; dp.style.opacity = t > 1.1 ? (1 - ph) : 0; });
  const p = e.querySelector('.punch'); p.style.display = chipPart ? 'none' : 'block'; words(p, t, 1.6, .1);
 });

// 11 grids can't take it
shot(25.6, 28.4, [[0, 'ఇంత లోడ్ని భూమి మీద'], [1.3, 'పవర్ గ్రిడ్స్ తట్టుకోలేకపోతున్నాయి!']], [1.3, 2.1], `
 <div class="a" id="meter" style="left:90px;top:1130px;width:900px">
   <div style="font:600 36px Orb;letter-spacing:4px;color:#fff;margin-bottom:14px">GRID LOAD <span id="pct" style="float:right"></span></div>
   <div style="height:54px;border-radius:27px;background:#ffffff18;overflow:hidden;border:3px solid #ffffff44"><div id="bar" style="height:100%;width:0;background:linear-gradient(90deg,#22C55E,#FFC531 55%,#FF3B47)"></div></div></div>
 ${punch('GRID OVERLOAD', 200, 'red')}`,
 (t, d, e) => {
  Wd.hideAll(); city.visible = true; gridBg(false); amb.intensity = .2; sunLight.intensity = .3; bloom.strength = 1.0; bloom.threshold = .7;
  const over = k(t, .6, 1.4); const fl = over > 0 && (Math.floor(t * 12) % 3 === 0);
  cityM.emissiveIntensity = over > .99 ? (fl ? .08 : .4) : .55; cableM.color.set(over > .5 ? (fl ? 0x550000 : 0xFF3B47) : 0x22e1ff);
  sparks.visible = over > .5; setSparks(t);
  for (const cb of cables) cb.pulses.forEach((p, i) => { const u = ((t * (.7 + over * 1.6) + i / 4 + cb.ph) % 1); p.position.copy(cb.cv.getPoint(u)); p.material.color.set(over > .5 ? 0xff5a3a : 0xffffff); });
  const a = .2 + t * .08; setCam(V(Math.sin(a) * 16, 7, 18), V(0, 1, 4), 40, Math.sin(t * 40) * .01 * over);
  const pc = Math.round(lerp(72, 138, eio(k(t, 0, 1.6)))); e.querySelector('#pct').textContent = pc + '%'; e.querySelector('#pct').style.color = pc > 100 ? '#FF3B47' : '#fff';
  e.querySelector('#bar').style.width = Math.min(100, pc / 1.38) + '%'; pop(e.querySelector('#meter'), t, 0, .9);
  words(e.querySelector('.punch'), t, 1.3);
 }, { shakeAt: [1.35], redPulse: [1.3, 2.8] });

// 12 the crazy plan (blueprint)
shot(28.4, 30.4, [[0, 'అందుకే SpaceX'], [.9, 'ఒక క్రేజీ ప్లాన్ వేసింది.']], [.9], `
 <div class="a" style="inset:0;background:#0b3a8a;background-image:linear-gradient(#ffffff22 2px,transparent 2px),linear-gradient(90deg,#ffffff22 2px,transparent 2px);background-size:60px 60px"></div>
 <svg class="a" id="bp" style="left:90px;top:520px" width="900" height="700" viewBox="0 0 900 700" fill="none" stroke="#e8f1ff" stroke-width="5" stroke-linecap="round">
  <rect x="380" y="270" width="140" height="160" pathLength="1"/><rect x="40" y="300" width="300" height="100" pathLength="1"/><rect x="560" y="300" width="300" height="100" pathLength="1"/>
  <path d="M340 350H380M520 350H560M115 300V400M190 300V400M265 300V400M635 300V400M710 300V400M785 300V400" pathLength="1"/>
  <path d="M450 270V170M410 170A40 40 0 0 1 490 170" pathLength="1"/><path d="M400 430l-40 90h180l-40-90" pathLength="1"/>
  <circle cx="450" cy="350" r="250" stroke-dasharray="6 14" stroke-width="3" pathLength="1"/>
 </svg>
 <div class="a" style="left:80px;top:1240px;font:600 34px Orb;color:#cfe0ff;letter-spacing:3px">SOLAR · AI CHIPS · RADIATORS</div>
 ${punch('THE CRAZY PLAN', 200, 'white')}
 <img class="a" id="m12" src="img/musk.png" style="height:560px;right:-40px;top:1330px;filter:drop-shadow(0 0 3px #fff) drop-shadow(0 30px 40px #000)">`,
 (t, d, e) => {
  Wd.hideAll(); gridBg(false);
  const sv = e.querySelector('#bp'); [...sv.children].forEach((p, i) => { const x = eo(k(t, .05 + i * .1, .5 + i * .1)); p.style.strokeDasharray = i == 6 ? '0.01 0.02' : '1 1'; p.style.strokeDashoffset = i == 6 ? -t * .05 : 1 - x; p.style.opacity = i == 6 ? k(t, .6, .9) : 1; });
  sv.style.transform = `scale(${1 + t * .05}) rotate(${t * -1}deg)`;
  const p = e.querySelector('.punch'); words(p, t, .9, .1); p.querySelectorAll('span').forEach((s, i) => { if (i == 1) s.style.color = '#FFD000'; });
  const m = e.querySelector('#m12'); const x = back(k(t, .3, .7)); m.style.transform = `translateX(${(1 - x) * 500}px) rotate(${(1 - x) * 20}deg)`;
 });

// 13 hundreds of km up
shot(30.4, 33.0, [[0, 'భూమికి వందల కిలోమీటర్ల'], [1.2, 'ఎత్తులో,']], [1.2], `
 <div class="a" id="ruler" style="left:820px;top:420px;width:200px;height:900px">
  <div style="position:absolute;left:40px;top:0;bottom:0;width:6px;background:#ffffff55;border-radius:3px"></div>
  <div id="rfill" style="position:absolute;left:40px;bottom:0;width:6px;background:#FFC531;border-radius:3px;box-shadow:0 0 20px #FFC531"></div>
  ${[0, 250, 500, 750, 1000].map((v, i) => `<div style="position:absolute;left:30px;bottom:${i * 225 - 3}px;width:26px;height:6px;background:#fff"></div><div class="km" data-v="${v}" style="position:absolute;left:70px;bottom:${i * 225 - 22}px;font:700 36px Orb;color:#fff">${v}</div>`).join('')}
  <div style="position:absolute;left:66px;top:-70px;font:700 30px Orb;color:#FFC531">KM</div></div>
 <div class="a" id="alt" style="left:80px;top:220px;font:400 190px/1 Anton;color:#FFD000;text-shadow:0 0 60px #FFD00066,0 8px 0 #000a">0 KM</div>
 <div class="a" id="band" style="left:80px;top:430px;font:700 46px Tel;color:#FFC531">ఆర్బిట్: 500 – 1,000 కి.మీ.</div>`,
 (t, d, e) => {
  spaceBase(); eU.sun.value.set(.9, .25, -.35).normalize(); bloom.threshold = .9; shell.visible = t > 1.2; shell.material.uniforms.a.value = k(t, 1.2, 1.8);
  const up = eio(k(t, 0, 2.2)); const p = V(0, lerp(1.07, 1.6, up), lerp(.25, 1.25, up)); setCam(p, V(0, lerp(1.0, .55, up), lerp(-1.5, -.6, up)), 40);
  const km = Math.round(lerp(0, 1000, eio(k(t, .1, 2.0)))); e.querySelector('#alt').textContent = indian(km) + ' KM';
  e.querySelector('#rfill').style.height = (km / 1000 * 900) + 'px'; pop(e.querySelector('#ruler'), t, 0, .8); pop(e.querySelector('#band'), t, 1.2, .7);
 });

// 14 launch 10 lakh AI satellites
shot(33.0, 35.7, [[0, 'ఏకంగా 10 లక్షల AI శాటిలైట్లను'], [1.4, 'లాంచ్ చేయబోతోంది.']], [1.0, 1.9], `
 <div class="a card" id="rk" style="left:150px;top:300px;width:780px;height:1150px"><img src="img/rocket.jpg" style="object-position:50% 30%"></div>
 <div class="a chip" id="rkc" style="left:190px;top:1370px">Starship · SpaceX</div>
 ${punch('10 LAKH', 160, 'gold')}${punch('AI SATELLITES', 310)}`,
 (t, d, e) => {
  const photo = t < 1.0; spaceBase(); if (photo) { Wd.hideAll(); gridBg(true); } else gridBg(false);
  const rk = e.querySelector('#rk'); rk.style.display = photo ? 'block' : 'none'; rk.style.transform = `translateY(${-t * 120}px) scale(${1.04 + t * .1}) rotate(${Math.sin(t * 50) * .4}deg)`; e.querySelector('#rkc').style.display = photo ? 'block' : 'none';
  eU.sun.value.set(.8, .3, .6).normalize(); const a = 1 + t * .3; setCam(V(Math.sin(a) * 3.3, 1.1, Math.cos(a) * 3.3), V(0, -.2, 0), 38);
  swarmPlan.visible = !photo; const u = swarmPlan.userData.u; u.reveal.value = Math.max(.0001, Math.pow(k(t, 1.0, 2.5), 1.6)); u.t.value = 80 + t * 2; u.red.value = 0; u.size.value = 1.7; u.alpha.value = .55;
  const [a1, a2] = e.querySelectorAll('.punch'); words(a1, t, .1); words(a2, t, .35);
 });

// 15 24h sun = free solar power
shot(35.7, 38.5, [[0, 'అక్కడ 24 గంటలూ ఎండ!'], [1.4, 'ఫ్రీగా సోలార్ పవర్…']], [1.0, 1.9], `
 ${punch('24H SUN', 170, 'gold')}${punch('= FREE POWER', 320)}
 <div class="a chip" id="sunc" style="left:80px;top:1260px;border-color:#FFC531">☀ ఎప్పుడూ ఎండ = ఎప్పుడూ కరెంట్</div>`,
 (t, d, e) => {
  spaceBase(); sat.visible = true; sunSprite.visible = true; earth.position.set(0, -6.6, -4); earth.scale.setScalar(4.2);
  eU.sun.value.set(-.6, .5, -.6).normalize(); sunLight.position.set(-6, 3, 4); sunLight.intensity = 2.6; amb.intensity = .35; rim.position.set(4, 1, 3); rim.intensity = 1;
  sunSprite.position.set(-7, 6, -12); const fl = 1 + Math.sin(t * 3) * .05; sunSprite.scale.set(7 * fl, 7 * fl, 1);
  const un = eo(k(t, .1, 1.3)); wings.forEach(w => { w.panel.scale.x = Math.max(.02, un); w.panel.position.x = w.s * (0.25 + 1.35 * un); });
  radM.emissiveIntensity = 0; sat.rotation.set(.3, -.6 + t * .25, .1); sat.position.set(0, .3, 0);
  setCam(V(lerp(5.2, 6.2, t / d), 1.6, lerp(6.4, 7.4, t / d)), V(0, .2, 0), 38);
  panelGlint(t); bloom.strength = .7; bloom.threshold = .85;
  const [a1, a2] = e.querySelectorAll('.punch'); words(a1, t, .2); words(a2, t, 1.4); pop(e.querySelector('#sunc'), t, 1.9, .7);
 });
function panelGlint(t) { wings.forEach(w => { w.panel.material.emissiveIntensity = .25 + Math.max(0, Math.sin(t * 2.2 - 1)) * .6; }); }

// 16 zero water, chips cool themselves
shot(38.5, 41.4, [[0, 'పైగా చుక్క నీళ్లు కూడా వాడకుండా,'], [1.5, 'స్పేస్లోనే చిప్స్ కూల్!']], [1.1, 2.0], `
 <div class="a" id="drop" style="left:110px;top:1040px;width:260px;height:260px">
   <div style="font-size:210px;line-height:1;text-align:center;filter:drop-shadow(0 0 30px #22E1FF)">💧</div>
   <div id="xmark" style="position:absolute;left:-10px;right:-10px;top:110px;height:30px;background:#FF3B47;border-radius:15px;transform:rotate(-35deg);box-shadow:0 0 30px #FF3B47"></div></div>
 <div class="a" id="zl" style="left:400px;top:1100px;font:400 150px/1 Anton;color:#fff">0 LITRES</div>
 ${punch('ZERO WATER', 170, 'cyan')}
 <div class="a chip" id="radc" style="left:560px;top:690px;border-color:#22E1FF">వేడి → స్పేస్లోకి</div>`,
 (t, d, e) => {
  spaceBase(); sat.visible = true; earth.position.set(0, -6.6, -4); earth.scale.setScalar(4.2); eU.sun.value.set(-.6, .5, -.6).normalize();
  sunLight.position.set(-6, 3, 4); sunLight.intensity = 2.4; amb.intensity = .35; wings.forEach(w => { w.panel.scale.x = 1; w.panel.position.x = w.s * 1.6; });
  const cool = eio(k(t, .9, 2.3)); radM.emissive.setRGB(lerp(1, .13, cool), lerp(.35, .88, cool), lerp(.12, 1, cool)); radM.emissiveIntensity = lerp(1.0, .6, cool) * (1 + Math.sin(t * 9) * .08);
  sat.rotation.set(.1, 1.1 + t * .18, .05); sat.position.set(0, .2, 0); setCam(V(lerp(3.2, 3.8, t / d), .9, lerp(4.6, 5.2, t / d)), V(0, .2, 0), 38); bloom.strength = .8; bloom.threshold = .8;
  words(e.querySelector('.punch'), t, .15); pop(e.querySelector('#drop'), t, .3, .5); pop(e.querySelector('#zl'), t, .55, .6); pop(e.querySelector('#radc'), t, 1.4, .7);
  e.querySelector('#xmark').style.transform = `rotate(-35deg) scaleX(${eo(k(t, .55, .8))})`;
 });

// 17 TWIST: danger (<= 1.4 s)
shot(41.4, 42.8, [[0, 'కానీ ఇక్కడే ఒక పెద్ద డేంజర్!']], [.35], `
 <div class="a" id="rbg" style="inset:0;background:radial-gradient(circle at 50% 45%,#ff1f2f,#4a0008 55%,#0a0002)"></div>
 <div class="a" id="dg1" style="left:0;right:0;top:640px;text-align:center;font:400 290px/1 Anton;color:#00f0ff;opacity:.8">DANGER</div>
 <div class="a" id="dg2" style="left:0;right:0;top:640px;text-align:center;font:400 290px/1 Anton;color:#ff0040;opacity:.8">DANGER</div>
 <div class="a" id="dg" style="left:0;right:0;top:640px;text-align:center;font:400 290px/1 Anton;color:#fff;text-shadow:0 12px 0 #000a">DANGER</div>
 <div class="a" id="warn" style="left:0;right:0;top:420px;text-align:center;font-size:190px">⚠️</div>
 <div class="a" id="bars" style="inset:0;background:repeating-linear-gradient(0deg,#0000 0 6px,#0004 6px 9px)"></div>`,
 (t, d, e) => {
  Wd.hideAll(); gridBg(false);
  const on = t > .05; e.querySelector('#rbg').style.opacity = on ? 1 : 0;
  ['#dg', '#dg1', '#dg2', '#warn'].forEach(s => e.querySelector(s).style.display = on ? 'block' : 'none');
  const g = Math.max(0, 1 - k(t, .15, .6)) * 26; const j = (Math.floor(t * 30) % 2 ? 1 : -1);
  e.querySelector('#dg1').style.transform = `translate(${-g * j}px,${g * .3}px) scale(${lerp(1.6, 1, eo(k(t, .05, .25)))})`;
  e.querySelector('#dg2').style.transform = `translate(${g * j}px,${-g * .3}px) scale(${lerp(1.6, 1, eo(k(t, .05, .25)))})`;
  e.querySelector('#dg').style.transform = `scale(${lerp(1.6, 1, eo(k(t, .05, .25))) + t * .05})`;
  pop(e.querySelector('#warn'), t, .3, .4); e.querySelector('#rbg').style.filter = `brightness(${.8 + .4 * (Math.floor(t * 8) % 2)})`;
 }, { shakeAt: [.07], flashAt: [.05], hardIn: true });

// 18 thousands already orbiting
shot(42.8, 45.4, [[0, 'ఇప్పటికే భూమి చుట్టూ'], [1.2, 'వేల శాటిలైట్లు తిరుగుతున్నాయి.']], [1.2], `
 <div class="a card" id="tr" style="left:520px;top:1120px;width:470px;height:360px;transform:rotate(3deg)"><img src="img/train.jpg" style="object-position:30% 30%"></div>
 <div class="a chip" id="trc" style="left:540px;top:1495px;font-size:26px">నిజమైన ఫోటో: శాటిలైట్ల వరుస</div>
 ${punch('ALREADY', 170, 'white')}${punch('THOUSANDS UP THERE', 320)}`,
 (t, d, e) => {
  spaceBase(); gridBg(false); eU.sun.value.set(.7, .3, .6).normalize(); const a = -.6 + t * .18; setCam(V(Math.sin(a) * 3.4, .9, Math.cos(a) * 3.4), V(0, -.25, 0), 36);
  swarmToday.visible = true; const u = swarmToday.userData.u; u.t.value = 10 + t * 1.5; u.reveal.value = .7; u.size.value = 2.4; u.alpha.value = .9;
  const tr = e.querySelector('#tr'); tr.dataset.base = 'rotate(3deg)'; pop(tr, t, 1.2, .5); e.querySelector('#trc').style.opacity = t > 1.4 ? 1 : 0;
  const [a1, a2] = e.querySelectorAll('.punch'); words(a1, t, .1); words(a2, t, .4, .1);
 });

// 19 + 10 lakh more
shot(45.4, 47.4, [[0, 'ఇప్పుడు ఇంకో 10 లక్షలు'], [1.0, 'పంపితే…']], [1.0], `
 <div class="a" id="plus" style="left:0;right:0;top:190px;text-align:center;font:400 230px/1 Anton;color:#FF3B47;text-shadow:0 0 80px #FF3B47aa,0 10px 0 #000a">+0</div>
 <div class="a" style="left:0;right:0;top:420px;text-align:center;font:400 86px Anton;color:#fff">MORE SATELLITES?</div>`,
 (t, d, e) => {
  spaceBase(); eU.sun.value.set(.7, .3, .6).normalize(); const a = -.13 + t * .2; const z = lerp(3.4, 2.7, eo(k(t, 0, 2)));
  setCam(V(Math.sin(a) * z, .9 * z / 3.4, Math.cos(a) * z), V(0, -.25, 0), 36);
  swarmToday.visible = true; swarmToday.userData.u.t.value = 14 + t * 1.5;
  swarmPlan.visible = true; const u = swarmPlan.userData.u; u.reveal.value = Math.max(.0001, eo(k(t, .1, 1.5))); u.t.value = 120 + t * 2; u.red.value = .55; u.size.value = 1.7; u.alpha.value = .55;
  eU.redTint.value = k(t, .8, 1.8) * .5;
  e.querySelector('#plus').textContent = '+' + indian(eo(k(t, .1, 1.5)) * 1000000); pop(e.querySelector('#plus'), t, 0, .7);
 });

// 20 space traffic jam -> collision
shot(47.4, 49.6, [[0, 'స్పేస్లోనే ఒక పెద్ద'], [.9, 'ట్రాఫిక్ జామ్!']], [.9], `
 ${punch('SPACE TRAFFIC JAM', 170, 'red')}
 <div class="a hud" id="cw" style="left:0;right:0;top:1250px;text-align:center;color:#FF3B47;font-size:44px">⚠ COLLISION ALERT</div>
 <div class="a" id="sA" style="width:34px;height:34px;border-radius:50%;background:#fff;box-shadow:0 0 30px 10px #FFC531"></div>
 <div class="a" id="sB" style="width:34px;height:34px;border-radius:50%;background:#fff;box-shadow:0 0 30px 10px #FF3B47"></div>
 <div class="a" id="ring" style="left:540px;top:820px;width:10px;height:10px;border-radius:50%;border:10px solid #FF6a3a"></div>
 <div class="a" id="boom" style="left:540px;top:820px;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle,#fff,#ffb34799 25%,#ff3b4700 65%)"></div>
 ${Array.from({ length: 22 }, (_, i) => `<div class="a frag" data-a="${i / 22 * 6.283 + Math.sin(i * 7) * .3}" data-v="${300 + (i * 97) % 260}" style="width:${10 + (i * 13) % 16}px;height:${6 + (i * 7) % 8}px;background:${i % 3 ? '#ff7a4a' : '#fff'};box-shadow:0 0 12px #ff5a3a"></div>`).join('')}`,
 (t, d, e) => {
  spaceBase(); eU.sun.value.set(.6, .4, .6).normalize(); eU.redTint.value = .35;
  const cp = V(0, 0, 0); // collision point near camera target
  setCam(V(-.15, 1.55, 1.35), V(.15, 1.05, .2), 40, .15 + t * .03);
  swarmPlan.visible = true; const u = swarmPlan.userData.u; u.reveal.value = 1; u.t.value = 140 + t * 3; u.red.value = .55; u.size.value = 1.6; u.alpha.value = .7;
  debris.visible = t > .95; const du = debris.userData.u; du.t.value = 3 + t * .4; du.size.value = 2.2; du.burst.value = 0;
  words(e.querySelector('.punch'), t, .9, .1);
  const hit = .95, m = eio(k(t, .1, hit)); const A = e.querySelector('#sA'), B = e.querySelector('#sB'); [A, B].forEach(x => x.style.display = t < hit ? 'block' : 'none');
  A.style.left = lerp(60, 523, m) + 'px'; A.style.top = lerp(1000, 803, m) + 'px'; B.style.left = lerp(990, 523, m) + 'px'; B.style.top = lerp(640, 803, m) + 'px';
  const bx = k(t, hit, hit + .5); const rg = e.querySelector('#ring'), bm = e.querySelector('#boom');
  rg.style.display = bm.style.display = t >= hit ? 'block' : 'none'; const rr = 10 + eo(bx) * 700; rg.style.width = rg.style.height = rr + 'px'; rg.style.transform = 'translate(-50%,-50%)'; rg.style.borderWidth = lerp(14, 2, bx) + 'px'; rg.style.opacity = 1 - bx; bm.style.transform = `translate(-50%,-50%) scale(${1 + eo(k(t, hit, hit + .2)) * 16})`; bm.style.opacity = 1 - k(t, hit + .1, hit + .6);
  e.querySelectorAll('.frag').forEach(f => { const a = +f.dataset.a, v = +f.dataset.v, tt = Math.max(0, t - hit); f.style.display = t >= hit ? 'block' : 'none'; f.style.left = (540 + Math.cos(a) * v * tt * 1.6) + 'px'; f.style.top = (820 + Math.sin(a) * v * tt * 1.6) + 'px'; f.style.transform = `rotate(${a * 50 + tt * 900}deg)`; f.style.opacity = 1 - k(tt, .6, 1.2); });
  const cw = e.querySelector('#cw'); cw.style.opacity = t > .2 ? ((Math.floor(t * 8) % 2) ? 1 : .3) : 0;
 }, { shakeAt: [.95], flashAt: [.95] });

// 21 launching rockets becomes risky
shot(49.6, 52.5, [[0, 'భవిష్యత్తులో రాకెట్లు ఎగరేయడమే'], [1.5, 'ప్రమాదంగా మారొచ్చు!']], [1.0, 1.9], `
 ${punch('LAUNCH', 170, 'white')}${punch('= RISK', 320, 'red')}
 <div class="a" id="hz" style="left:0;right:0;top:820px;height:240px;background:repeating-linear-gradient(-45deg,#FF3B4733 0 30px,#0000 30px 60px);border-top:4px solid #FF3B47;border-bottom:4px solid #FF3B47"></div>
 <div class="a hud" id="dz" style="left:70px;top:770px;color:#FF3B47">DEBRIS ZONE</div>`,
 (t, d, e) => {
  spaceBase(); rocket.visible = true; eU.sun.value.set(.5, .5, .7).normalize(); eU.redTint.value = .25;
  earth.position.set(0, -3.4, -1.5); earth.scale.setScalar(2.6);
  debris.visible = true; const du = debris.userData.u; du.t.value = 6 + t; du.size.value = 3.2;
  swarmPlan.visible = true; const u = swarmPlan.userData.u; u.reveal.value = .5; u.t.value = 170 + t * 3; u.red.value = .7; u.size.value = 2.0; u.alpha.value = .7;
  const ry = lerp(-2.4, -.4, eo(k(t, 0, 2.6))); rocket.position.set(0, ry, 0); rocket.rotation.set(0, t * .8, Math.sin(t * 30) * .01); rocket.scale.setScalar(.3);
  rocket.userData.flame.scale.set(1, 1 + Math.sin(t * 60) * .15, 1);
  sunLight.position.set(3, 3, 4); sunLight.intensity = 2.4; amb.intensity = .4;
  setCam(V(1.0, ry - .3, 3.6), V(0, ry + .25, 0), 40, -.06);
  const [a1, a2] = e.querySelectorAll('.punch'); words(a1, t, .15); words(a2, t, 1.5);
  e.querySelector('#hz').style.opacity = k(t, .4, .7) * (Math.floor(t * 6) % 2 ? 1 : .6); e.querySelector('#dz').style.opacity = k(t, .4, .7);
 }, { shakeAt: [1.55], redPulse: [1.5, 2.9] });

// 22 scientists warn
shot(52.5, 54.6, [[0, 'అని సైంటిస్టులు'], [.9, 'వార్నింగ్ ఇస్తున్నారు!']], [.9], `
 ${punch('SCIENTISTS WARN ⚠', 170)}
 <div class="a" id="q1" style="left:80px;top:470px;width:920px;padding:40px 44px;border-radius:26px;background:#f4f1ea;color:#1b1f2e;box-shadow:0 40px 90px #000c">
  <div style="font:800 30px Inter;color:#b4232f;letter-spacing:2px">AMERICAN ASTRONOMICAL SOCIETY</div>
  <div style="font:800 52px/1.2 Inter;margin-top:16px">Asked the FCC to <span style="background:linear-gradient(transparent 55%,#FF3B4788 55%)">deny</span> the plan</div></div>
 <div class="a" id="q2" style="left:80px;top:860px;width:920px;padding:40px 44px;border-radius:26px;background:#f4f1ea;color:#1b1f2e;box-shadow:0 40px 90px #000c">
  <div style="font:800 30px Inter;color:#b4232f;letter-spacing:2px">SECURE WORLD FOUNDATION</div>
  <div style="font:800 52px/1.2 Inter;margin-top:16px">A <span style="background:linear-gradient(transparent 55%,#FF3B4788 55%)">“qualitative shift”</span> in scale</div></div>
 <div class="a" style="left:80px;top:1250px;font:600 28px Inter;color:#9aa3c7">FCC record, 2026</div>`,
 (t, d, e) => {
  Wd.hideAll(); gridBg(true); grid.style.transform = `translateY(${-t * 60}px)`;
  words(e.querySelector('.punch'), t, .05, .1);
  const q1 = e.querySelector('#q1'), q2 = e.querySelector('#q2');
  [[q1, .2], [q2, .9]].forEach(([q, t0]) => { const x = back(k(t, t0, t0 + .3)); q.style.opacity = t < t0 ? 0 : 1; q.style.transform = `perspective(1400px) rotateX(${(1 - x) * 60}deg) translateY(${(1 - x) * 80}px) scale(${1 + (t - t0) * .02})`; });
 });

// 23 masterstroke or danger?
shot(54.6, 56.7, [[0, 'మరి మస్క్ ప్లాన్…'], [.9, 'మాస్టర్ స్ట్రోకా? డేంజరా?']], [.9, 1.5], `
 <div class="a" id="L" style="left:0;top:0;width:540px;height:1920px;background:linear-gradient(160deg,#5a3d00,#1a1200 60%)"></div>
 <div class="a" id="Rr" style="left:540px;top:0;width:540px;height:1920px;background:linear-gradient(200deg,#6b0010,#1a0004 60%)"></div>
 <div class="a" style="left:528px;top:0;width:24px;height:1920px;background:#fff;box-shadow:0 0 40px #fff" id="sl"></div>
 <img class="a" id="m23" src="img/musk.png" style="height:1150px;left:50%;top:700px;filter:drop-shadow(0 0 3px #fff) drop-shadow(0 40px 60px #000)">
 <div class="a" id="ms" style="left:20px;width:520px;top:300px;text-align:center;font:400 112px/1 Anton;color:#FFC531;text-shadow:0 0 50px #FFC53188,0 8px 0 #000a">MASTER<br>STROKE?</div>
 <div class="a" id="dn" style="left:540px;width:520px;top:300px;text-align:center;font:400 112px/1 Anton;color:#FF3B47;text-shadow:0 0 50px #FF3B4788,0 8px 0 #000a">DANGER?</div>
`,
 (t, d, e) => {
  Wd.hideAll(); gridBg(false);
  const sx = eo(k(t, 0, .35)); e.querySelector('#L').style.transform = `translateX(${(1 - sx) * -540}px)`; e.querySelector('#Rr').style.transform = `translateX(${(1 - sx) * 540}px)`;
  e.querySelector('#sl').style.transform = `scaleY(${sx})`;
  const m = e.querySelector('#m23'); const x = back(k(t, .15, .55)); m.style.transform = `translateX(-50%) translateY(${(1 - x) * 600}px) scale(${1 + t * .03})`;
  pop(e.querySelector('#ms'), t, .9, .5); pop(e.querySelector('#dn'), t, 1.45, .5);
 });

// 24 comment + loop back to frame 1
shot(56.7, 58.6, [[0, 'కామెంట్ చేయండి 👇']], [.7], `
 <div class="a" style="left:0;right:0;top:300px;text-align:center;font:400 120px/1.05 Anton;color:#FFD000;text-shadow:0 8px 0 #000a">MASTERSTROKE<br><span style="color:#fff">OR</span> <span style="color:#FF3B47">DANGER?</span></div>
 <div class="a" id="b1" style="left:90px;top:760px;width:430px;height:230px;border-radius:40px;background:linear-gradient(180deg,#ffd35a,#d99a00);display:flex;align-items:center;justify-content:center;font:400 92px Anton;color:#2a1a00;box-shadow:0 0 70px #FFC53199">💪 1</div>
 <div class="a" id="b2" style="left:560px;top:760px;width:430px;height:230px;border-radius:40px;background:linear-gradient(180deg,#ff5a63,#c4101c);display:flex;align-items:center;justify-content:center;font:400 92px Anton;color:#fff;box-shadow:0 0 70px #FF3B4799">⚠ 2</div>
 <div class="a" id="cm" style="left:0;right:0;top:1060px;text-align:center;font:400 96px Anton;color:#fff">COMMENT <span style="color:#FFD000">1</span> OR <span style="color:#FF3B47">2</span> 👇</div>`,
 (t, d, e) => {
  const loop = k(t, d - .55, d); spaceBase(); gridBg(false);
  eU.sun.value.copy(HOOKSUN);
  const z = lerp(4.5, 2.1, eexp(loop)); setCam(INDIA.clone().multiplyScalar(z).add(V(0, -.18, 0)), INDIA.clone().multiplyScalar(.2).add(V(0, .12, 0)), 35, -.08 * loop); eU.lightsBoost.value = 1.4;
  swarmPlan.visible = loop < .5; const u = swarmPlan.userData.u; u.reveal.value = 1; u.red.value = .3; u.t.value = 200 + t; u.size.value = 1.5; u.alpha.value = .3 * (1 - loop * 2);
  e.style.opacity = 1 - k(loop, 0, .5);
  [['#b1', .1], ['#b2', .25]].forEach(([s, t0]) => { const b = e.querySelector(s); pop(b, t, t0, .5); if (t > t0 + .25) b.style.transform = `scale(${1 + Math.sin((t - t0) * 9) * .04})`; });
  pop(e.querySelector('#cm'), t, .6, .7);
 });

// ---------- timeline ----------
export let DUR = S[S.length - 1].end;
let lastShot = -1;
let TM = null; try { if (location.search.includes('final')) TM = await fetch('timing.json').then(r => r.json()); } catch (e) { }
window.seek = (T) => {
  let i, t, d;
  if (TM) { i = TM.shots.findIndex(x => T >= x[0] && T < x[1]); if (i < 0) i = TM.shots.length - 1; const [a, b] = TM.shots[i]; const s0 = S[i]; d = s0.end - s0.start; t = Math.max(0, T - a) * d / (b - a); }
  else { i = S.findIndex(s => T >= s.start && T < s.end); if (i < 0) i = S.length - 1; t = T - S[i].start; d = S[i].end - S[i].start; }
  const s = S[i];
  S.forEach((x, j) => x.e.style.display = j === i ? 'block' : 'none');
  s.e.style.opacity = 1;
  earth.position.set(0, 0, 0); earth.scale.setScalar(1); sunLight.intensity = 3.2; amb.intensity = .5; rim.intensity = 1.2; grid.style.transform = '';
  for (const sw of [swarmToday, swarmPlan, debris]) sw.userData.u.alpha.value = 1;
  gridBg(false);
  s.frame(t, d, s.e);
  $('#gl').style.visibility = grid.style.display === 'block' ? 'hidden' : 'visible';
  // subtitles
  let txt = ''; if (TM) { for (const [a, b, tx] of TM.subs) if (T >= a && T < b) txt = tx; } else for (const [t0, tx] of s.subs) if (t >= t0) txt = tx; sub.textContent = txt;
  // camera-ish punch-ins on the whole stage: slow push + step punch on each beat + whip-in at the start
  let sc = 1 + t * .012; for (const b of s.beats) sc += .045 * eo(k(t, b, b + .12));
  const w = 1 - eo(k(t, 0, .16)); const dir = (i % 2 ? 1 : -1);
  let tx = s.opts.hardIn ? 0 : w * 260 * dir, blur = s.opts.hardIn ? 0 : w * 18;
  let shake = 0; for (const a of (s.opts.shakeAt || [])) shake = Math.max(shake, Math.max(0, 1 - (t - a) / .35) * (t >= a ? 1 : 0));
  const sx = shake * 26 * Math.sin(t * 95), sy = shake * 20 * Math.cos(t * 83);
  stage.style.transform = `translate(${tx + sx}px,${sy}px) scale(${sc + shake * .03})`; stage.style.filter = blur > .5 ? `blur(${blur}px)` : '';
  let fl = 0; for (const a of (s.opts.flashAt || [])) if (t >= a) fl = Math.max(fl, 1 - (t - a) / .12); flash.style.opacity = Math.max(0, fl) * .85;
  flash.style.background = s.opts.flashAt && i >= 16 ? '#ff2a3a' : '#fff';
  const rp = s.opts.redPulse; $('#vig').style.boxShadow = rp && t > rp[0] ? `inset 0 0 ${300 + 80 * Math.sin(t * 10)}px 80px #b0001888` : 'inset 0 0 280px 60px #000';
  Wd.render();
};
window.DUR = TM ? TM.end : DUR;
await document.fonts.ready; await Promise.all(Wd.loading);
window.ready = true;
