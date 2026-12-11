// 3D world for the SpaceX space data centre Short. Everything is a pure function of time.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const W = 1080, H = 1920;
let seed = 11; export const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true, alpha: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(35, W / H, 0.01, 200);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
export const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.9, 0.6, 0.72);
composer.addPass(bloom); composer.addPass(new OutputPass());

const TL = new THREE.TextureLoader();
const tex = (u, srgb = true) => { const t = TL.load(u); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const loading = [];
const ltex = (u, srgb) => { let res; loading.push(new Promise(r => res = r)); const t = TL.load(u, () => res()); if (srgb !== false) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export function ll(lat, lon, r = 1) { // matches SphereGeometry UVs
  const phi = (lon + 180) / 360 * Math.PI * 2, la = lat * Math.PI / 180;
  return new THREE.Vector3(-Math.cos(phi) * Math.cos(la) * r, Math.sin(la) * r, Math.sin(phi) * Math.cos(la) * r);
}

// ---------- stars ----------
const starTex = ltex('tex/night-sky.png');
export const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 64, 32), new THREE.MeshBasicMaterial({ map: starTex, side: THREE.BackSide, color: 0x8899bb }));
scene.add(sky);
{ // extra crisp stars
  const n = 4000, p = new Float32Array(n * 3), s = new Float32Array(n);
  for (let i = 0; i < n; i++) { const v = new THREE.Vector3(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1).normalize().multiplyScalar(60); p.set([v.x, v.y, v.z], i * 3); s[i] = R(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: {}, vertexShader: `attribute float s;varying float vs;void main(){vs=s;gl_PointSize=1.0+s*s*3.0;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying float vs;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.85,.9,1.),(1.-smoothstep(.2,.5,d))*(.35+vs*.65));}` });
  sky.add(new THREE.Points(g, m));
}

// ---------- Earth ----------
export const earth = new THREE.Group(); scene.add(earth);
export const eU = {
  day: { value: ltex('tex/earth_day_4096.jpg') }, night: { value: ltex('tex/earth_night_4096.jpg') }, brc: { value: ltex('tex/earth_bump_roughness_clouds_4096.jpg', false) },
  sun: { value: new THREE.Vector3(1, 0.2, 0.3).normalize() }, blackout: { value: 0 }, bTime: { value: 0 }, redTint: { value: 0 }, lightsBoost: { value: 1 }, cloudRot: { value: 0 }
};
const earthMat = new THREE.ShaderMaterial({
  uniforms: eU,
  vertexShader: `varying vec2 vUv;varying vec3 vN;varying vec3 vW;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform sampler2D day,night,brc;uniform vec3 sun;uniform float blackout,bTime,redTint,lightsBoost,cloudRot;varying vec2 vUv;varying vec3 vN;varying vec3 vW;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 N=normalize(vN);vec3 V=normalize(cameraPosition-vW);float L=dot(N,sun);
   float dm=smoothstep(-0.18,0.28,L);
   vec3 d=texture2D(day,vUv).rgb;vec3 nl=texture2D(night,vUv).rgb;
   vec3 b=texture2D(brc,vUv).rgb;float cl=texture2D(brc,vUv+vec2(cloudRot,0.)).b;
   // blackout: patches of city lights die, flicker red first
   float nz=n2(vUv*vec2(60.,30.)+3.);float off=smoothstep(nz-0.05,nz+0.05,blackout);
   float flick=step(0.5,h(vec2(floor(bTime*14.),floor(nz*40.))));
   vec3 lights=nl*nl*2.6*lightsBoost;
   vec3 lit=mix(lights,lights*vec3(1.6,.25,.2)*flick,clamp(blackout*3.,0.,1.)*(1.-off));
   lit*= (1.-off);
   vec3 col=mix(lit+d*0.02,d*(max(L,0.)*1.25+0.03),dm);
   float spec=pow(max(dot(reflect(-sun,N),V),0.),40.)*(1.-b.g)*dm;col+=vec3(1.,.9,.75)*spec*0.6;
   col=mix(col,vec3(.95)*(max(L,0.)*1.0+0.02),cl*0.7*smoothstep(-0.25,0.2,L));
   float rim=pow(1.-max(dot(N,V),0.),3.0);col+=vec3(.3,.6,1.)*rim*(dm*1.2+.08);
   col=mix(col,col*vec3(1.4,.35,.3)+vec3(.12,0.,0.)*rim,redTint);
   gl_FragColor=vec4(col,1.);}`
});
export const globe = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 80), earthMat); earth.add(globe);
const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.045, 96, 48), new THREE.ShaderMaterial({
  uniforms: { sun: eU.sun, redTint: eU.redTint }, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  vertexShader: `varying vec3 vN;varying vec3 vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform vec3 sun;uniform float redTint;varying vec3 vN;varying vec3 vW;void main(){vec3 V=normalize(cameraPosition-vW);float f=pow(clamp(1.0+dot(normalize(vN),V)*1.0,0.,1.),0.0);float i=pow(max(0.,0.72-dot(-normalize(vN),V)),2.6)*4.0;float s=smoothstep(-0.5,0.6,dot(normalize(vN),sun))*0.85+0.15;vec3 c=mix(vec3(.25,.55,1.),vec3(1.,.15,.12),redTint);gl_FragColor=vec4(c*i*s,i*s);}`
}));
earth.add(atmo);

// ---------- orbit swarm (satellites as points, positions computed on GPU) ----------
function makeSwarm(n, opt) {
  const a = new Float32Array(n * 4), idx = new Float32Array(n), pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = opt.r0 + R() * (opt.r1 - opt.r0);
    const inc = opt.inc ? opt.inc(i) : (R() * 1.9 - 0.95) * Math.PI / 2;
    a.set([r, inc, R() * Math.PI * 2, R() * Math.PI * 2], i * 4); idx[i] = R();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('orb', new THREE.BufferAttribute(a, 4)); g.setAttribute('idx', new THREE.BufferAttribute(idx, 1));
  const u = { t: { value: 0 }, reveal: { value: 1 }, color: { value: new THREE.Color(opt.color || 0xffffff) }, color2: { value: new THREE.Color(opt.color2 || 0xff3b47) }, red: { value: 0 }, size: { value: opt.size || 3 }, speed: { value: opt.speed || 1 }, spread: { value: 0 }, alpha: { value: 1 }, burst: { value: 0 }, origin: { value: new THREE.Vector3() } };
  const m = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 orb;attribute float idx;uniform float t,reveal,size,speed,burst;uniform vec3 origin;varying float vi;varying float vv;
    void main(){float r=orb.x;float w=speed*0.35/pow(r,1.5);float an=orb.w+t*w;vec3 p=vec3(cos(an)*r,0.,sin(an)*r);
     float ci=cos(orb.y),si=sin(orb.y);p=vec3(p.x,-p.z*si,p.z*ci);float cr=cos(orb.z),sr=sin(orb.z);p=vec3(p.x*cr+p.z*sr,p.y,-p.x*sr+p.z*cr);
     vec3 dir=normalize(vec3(fract(sin(idx*91.7)*437.5)-.5,fract(sin(idx*47.3)*917.1)-.5,fract(sin(idx*13.1)*271.9)-.5));
     p=mix(p,origin+dir*burst*(0.2+idx*1.2),step(0.0001,burst));
     vi=idx;vv=step(idx,reveal);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=size*(1.0+fract(idx*7.)*.8)*(4.0/-mv.z)*vv;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform vec3 color,color2;uniform float red,alpha;varying float vi;varying float vv;void main(){if(vv<.5)discard;float d=length(gl_PointCoord-.5);float a=1.-smoothstep(.15,.5,d);vec3 c=mix(color,color2,step(1.-red,fract(vi*13.7)));gl_FragColor=vec4(c*1.4,a*alpha);}`
  });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.userData.u = u; return p;
}
export const swarmToday = makeSwarm(12000, { r0: 1.07, r1: 1.2, color: 0xdfe8ff, size: 3.2 }); earth.add(swarmToday);
export const swarmPlan = makeSwarm(220000, { r0: 1.078, r1: 1.157, color: 0xFFC531, color2: 0xFF3B47, size: 2.4 }); earth.add(swarmPlan);
// a debris burst + a spreading ring around the collision orbit
export const debris = makeSwarm(9000, { r0: 1.12, r1: 1.135, inc: () => 0.9 + (R() - .5) * 0.08, color: 0xFF5A3A, color2: 0xffffff, size: 3.4 });
debris.geometry.attributes.orb.array.forEach((v, i, arr) => { if (i % 4 === 2) arr[i] = 1.2 + (R() - .5) * 0.05; if (i % 4 === 3) arr[i] = (R() - .5) * 0.2; });
earth.add(debris);

// shell ring for altitude
export const shell = new THREE.Mesh(new THREE.SphereGeometry(1.118, 96, 48), new THREE.ShaderMaterial({
  uniforms: { a: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: `varying vec3 vN;varying vec3 vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform float a;varying vec3 vN;varying vec3 vW;void main(){vec3 V=normalize(cameraPosition-vW);float f=pow(1.-abs(dot(normalize(vN),V)),4.);gl_FragColor=vec4(vec3(1.,.77,.2)*f*1.6,f*a);}`
}));
earth.add(shell);

// ---------- hero satellite ----------
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const cellTex = canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#0a1638'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < 16; x++) for (let y = 0; y < 8; y++) {
    const gr = g.createLinearGradient(x * 64, y * 64, x * 64 + 64, y * 64 + 64); gr.addColorStop(0, '#2a5bd8'); gr.addColorStop(.5, '#14307e'); gr.addColorStop(1, '#3a6cf0');
    g.fillStyle = gr; g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58); g.strokeStyle = '#9fb8ff55'; g.lineWidth = 1; g.beginPath(); g.moveTo(x * 64 + 3, y * 64 + 32); g.lineTo(x * 64 + 61, y * 64 + 32); g.stroke();
  }
  g.strokeStyle = '#c9d6ff'; g.lineWidth = 6; g.strokeRect(2, 2, w - 4, h - 4);
});
const foilTex = canvasTex(512, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#f6c55a'); gr.addColorStop(.3, '#a8741c'); gr.addColorStop(.55, '#ffe08a'); gr.addColorStop(.8, '#8a5a12'); gr.addColorStop(1, '#e8b64a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) { g.strokeStyle = `rgba(255,255,255,${R() * .25})`; g.beginPath(); g.moveTo(R() * w, R() * h); g.lineTo(R() * w, R() * h); g.stroke(); }
});
export const sat = new THREE.Group(); scene.add(sat);
export const satU = { heat: 0 };
const busM = new THREE.MeshStandardMaterial({ map: foilTex, metalness: .85, roughness: .32 });
const bus = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.7), busM); sat.add(bus);
const panelM = new THREE.MeshStandardMaterial({ map: cellTex, metalness: .25, roughness: .55, emissive: 0x1a3aa0, emissiveIntensity: .25, side: THREE.DoubleSide });
export const wings = [];
for (const s of [-1, 1]) {
  const pivot = new THREE.Group(); pivot.position.x = s * 0.38; sat.add(pivot);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3), new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: .9, roughness: .3 })); boom.rotation.z = Math.PI / 2; boom.position.x = s * 0.15; pivot.add(boom);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.02, 0.9), panelM); panel.position.x = s * 1.6; pivot.add(panel);
  wings.push({ pivot, panel, s });
}
export const radM = new THREE.MeshStandardMaterial({ color: 0x9aa3b5, metalness: .2, roughness: .7, emissive: new THREE.Color(0xff5a1f), emissiveIntensity: 0 });
export const rads = [];
for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.02), radM); r.position.set(0, s * 0.72, 0); r.rotation.x = 0; sat.add(r); rads.push(r); }
{ const edgeM = new THREE.MeshBasicMaterial({ color: 0x22e1ff }); for (const y of [-0.36, 0.36]) for (const z of [-0.36, 0.36]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.025, 0.025), edgeM); e.position.set(0, y, z); sat.add(e); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 8, 48), edgeM); ring.position.set(0.0, 0, 0.36); sat.add(ring);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshBasicMaterial({ map: canvasTex(256, 128, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#22e1ff'; g.font = 'bold 84px Orb'; g.textAlign = 'center'; g.fillText('AI', 128, 100); }), transparent: true, blending: THREE.AdditiveBlending })); lab.position.set(0.455, 0, 0); lab.rotation.y = Math.PI / 2; sat.add(lab); }
{ const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.02, 0.08, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: .4, roughness: .3 })); dish.position.set(0, 0, 0.3); dish.rotation.x = Math.PI / 2; sat.add(dish); }
// laser link beam (optical links)
export const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 12, 8), new THREE.MeshBasicMaterial({ color: 0x22e1ff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending })); beam.rotation.z = Math.PI / 2; beam.position.x = 6; sat.add(beam);

export const sunLight = new THREE.DirectionalLight(0xfff2dd, 3.2); scene.add(sunLight);
export const amb = new THREE.AmbientLight(0x334466, 0.5); scene.add(amb);
export const rim = new THREE.DirectionalLight(0x22e1ff, 1.2); scene.add(rim);

// sun sprite
const sunTex = canvasTex(512, 512, (g, w) => { const r = g.createRadialGradient(256, 256, 0, 256, 256, 256); r.addColorStop(0, '#ffffff'); r.addColorStop(.08, '#fff6d8'); r.addColorStop(.25, '#ffcf6a88'); r.addColorStop(1, '#ff9a0000'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#fff3'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.save(); g.translate(256, 256); g.rotate(i * Math.PI / 6); g.beginPath(); g.moveTo(-250, 0); g.lineTo(250, 0); g.stroke(); g.restore(); } });
export const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); sunSprite.scale.set(6, 6, 1); scene.add(sunSprite);

// ---------- chips ----------
const dieTex = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#0b0f1a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.fillStyle = `hsl(${200 + R() * 30},70%,${12 + R() * 14}%)`; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
  g.strokeStyle = '#22e1ff'; g.lineWidth = 2;
  for (let k = 0; k < 420; k++) { let x = Math.floor(R() * 32) * 32, y = Math.floor(R() * 32) * 32; g.globalAlpha = .25 + R() * .6; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 4; s++) { if (R() < .5) x += (R() < .5 ? -1 : 1) * 32 * Math.ceil(R() * 4); else y += (R() < .5 ? -1 : 1) * 32 * Math.ceil(R() * 4); g.lineTo(x, y); } g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = '#c9f6ff'; g.font = 'bold 70px Orb'; g.textAlign = 'center'; g.fillText('AI', 512, 540);
});
export const chip = new THREE.Group(); scene.add(chip);
export const chipU = { heat: { v: 0 } };
const subM = new THREE.MeshStandardMaterial({ color: 0x0f3b2a, metalness: .3, roughness: .6 });
chip.add(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 2.4), subM));
export const dieM = new THREE.MeshStandardMaterial({ map: dieTex, emissiveMap: dieTex, emissive: 0xffffff, emissiveIntensity: 1.3, metalness: .7, roughness: .25 });
const die = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 1.4), [subM, subM, dieM, subM, subM, subM]); die.position.y = 0.11; chip.add(die);
{ const pinM = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 1, roughness: .25 }); const pg = new THREE.BoxGeometry(0.05, 0.03, 0.18);
  const pins = new THREE.InstancedMesh(pg, pinM, 4 * 20); let k = 0; const m4 = new THREE.Matrix4();
  for (let s = 0; s < 4; s++) for (let i = 0; i < 20; i++) { const o = -1.0 + i * 0.105; const q = new THREE.Object3D(); if (s < 2) { q.position.set(o, -0.02, (s ? 1 : -1) * 1.27); } else { q.position.set((s == 3 ? 1 : -1) * 1.27, -0.02, o); q.rotation.y = Math.PI / 2; } q.updateMatrix(); pins.setMatrixAt(k++, q.matrix); }
  chip.add(pins); }
export const heatGlow = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, '#ffffff'); r.addColorStop(.4, '#ffffff66'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }), color: 0xff3b1f, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
heatGlow.rotation.x = -Math.PI / 2; heatGlow.position.y = 0.2; chip.add(heatGlow);
// chip field
export const chipField = new THREE.InstancedMesh(new THREE.BoxGeometry(0.8, 0.08, 0.8), new THREE.MeshStandardMaterial({ map: dieTex, emissiveMap: dieTex, emissive: 0xffffff, emissiveIntensity: 1.0, metalness: .6, roughness: .3 }), 61 * 61);
{ let k = 0; const o = new THREE.Object3D(); for (let i = -30; i <= 30; i++) for (let j = -30; j <= 30; j++) { o.position.set(i * 1.0, -0.4, j * 1.0); o.rotation.y = 0; o.updateMatrix(); chipField.setMatrixAt(k, o.matrix); chipField.setColorAt(k, new THREE.Color().setHSL(.53, .6, .35 + R() * .4)); k++; } }
scene.add(chipField);

// ---------- 100x cubes ----------
export const cubes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.86, 0.86, 0.86), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: .2, roughness: .35, emissive: 0xffffff, emissiveIntensity: 0.0 }), 100);
{ const o = new THREE.Object3D(); for (let i = 0; i < 100; i++) { o.position.set((i % 10) - 4.5, Math.floor(i / 10) * -1 + 4.5, 0); o.updateMatrix(); cubes.setMatrixAt(i, o.matrix); cubes.setColorAt(i, new THREE.Color(0x1b2a52)); } }
cubes.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance = vColor.rgb * 0.32;'); };
scene.add(cubes);

// ---------- city + power lines ----------
export const city = new THREE.Group(); scene.add(city);
const winTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#0b1020'; g.fillRect(0, 0, w, h); for (let y = 8; y < h; y += 22) for (let x = 8; x < w; x += 26) { g.fillStyle = R() < .62 ? `hsl(${38 + R() * 15},90%,${55 + R() * 25}%)` : '#121a30'; g.fillRect(x, y, 14, 12); } });
winTex.wrapS = winTex.wrapT = THREE.RepeatWrapping;
export const cityM = new THREE.MeshStandardMaterial({ color: 0x223, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 1.2, map: winTex, roughness: .8 });
{ const n = 900; const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cityM, n); const o = new THREE.Object3D(); let k = 0;
  for (let i = 0; i < n; i++) { const ang = R() * Math.PI * 2, rr = 3 + Math.pow(R(), .7) * 26; const x = Math.cos(ang) * rr, z = Math.sin(ang) * rr - 6; const hgt = 0.6 + Math.pow(R(), 3) * 6 * (1.2 - rr / 30); o.position.set(x, hgt / 2, z); o.scale.set(0.6 + R() * .9, hgt, 0.6 + R() * .9); o.rotation.y = R() * 3; o.updateMatrix(); bm.setMatrixAt(k++, o.matrix); }
  city.add(bm); }
export const dc = new THREE.Mesh(new THREE.BoxGeometry(6, 1.6, 3.4), new THREE.MeshStandardMaterial({ color: 0x1a2340, metalness: .6, roughness: .4, emissive: 0x22e1ff, emissiveIntensity: .15 })); dc.position.set(0, 0.8, 14); city.add(dc);
{ const strip = new THREE.Mesh(new THREE.BoxGeometry(6.05, 0.12, 3.45), new THREE.MeshBasicMaterial({ color: 0x22e1ff })); strip.position.set(0, 1.2, 14); city.add(strip); }
const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x070b16, roughness: .9, metalness: .1 })); ground.rotation.x = -Math.PI / 2; city.add(ground);
export const cables = []; export const cableM = new THREE.MeshBasicMaterial({ color: 0x22e1ff, transparent: true, opacity: .9 });
for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3; const from = new THREE.Vector3(Math.sin(a) * 26, 0.2, -6 - Math.cos(a) * 20); const to = new THREE.Vector3(-2.4 + i * 0.6, 1.2, 12.4);
  const mid = from.clone().lerp(to, .5); mid.y = 6 + R() * 3; const cv = new THREE.QuadraticBezierCurve3(from, mid, to); const tube = new THREE.Mesh(new THREE.TubeGeometry(cv, 64, 0.05, 6), cableM); city.add(tube);
  const pulses = []; for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); city.add(s); pulses.push(s); }
  cables.push({ cv, pulses, ph: R() }); }
export const sparks = makeSparks(); city.add(sparks);
function makeSparks() { const n = 600, a = new Float32Array(n * 3), v = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const c = cables[i % 9].cv.getPoint(0.3 + R() * .4); a.set([c.x, c.y, c.z], i * 3); v.set([(R() - .5) * 4, R() * 5, (R() - .5) * 4], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a.slice(), 3)); g.userData = { a, v };
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffb347, size: 0.18, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); p.frustumCulled = false; return p; }
export function setSparks(t) { const g = sparks.geometry, { a, v } = g.userData, p = g.attributes.position.array; for (let i = 0; i < p.length / 3; i++) { const tt = (t + (i % 7) * 0.13) % 0.9; p[i * 3] = a[i * 3] + v[i * 3] * tt; p[i * 3 + 1] = a[i * 3 + 1] + v[i * 3 + 1] * tt - 6 * tt * tt; p[i * 3 + 2] = a[i * 3 + 2] + v[i * 3 + 2] * tt; } g.attributes.position.needsUpdate = true; }

// ---------- rocket ----------
export const rocket = new THREE.Group(); scene.add(rocket);
{ const m = new THREE.MeshStandardMaterial({ color: 0xb8bec8, metalness: .55, roughness: .4 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 3.2, 48), m); rocket.add(body);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.3, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), m); nose.scale.y = 2.2; nose.position.y = 1.6; rocket.add(nose);
  for (let i = 0; i < 2; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.04), m); f.position.set(0, 1.2 - i * 2.4, 0); f.rotation.y = i * 0.3; rocket.add(f); }
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false })); fl.rotation.x = Math.PI; fl.position.y = -2.7; rocket.add(fl); rocket.userData.flame = fl; }

export function hideAll() { for (const o of [sky, earth, sat, sunSprite, chip, chipField, cubes, city, rocket]) o.visible = false; swarmToday.visible = swarmPlan.visible = debris.visible = shell.visible = false; beam.material.opacity = 0; }
export function render() { composer.render(); }
