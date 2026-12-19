#!/usr/bin/env node
/**
 * Map reveal, step 1 of 2: render the spinning satellite globe frame by frame and record, for every frame,
 * the exact screen position of every place, country label anchor and country border point.
 * compose.py then draws the country colours, people, arcs and labels on those exact positions, so nothing
 * ever drifts or shakes against the map.
 *
 *   node tools/map_reveal/render_map.mjs --config cfg.json --out out/map_reveal/<name>/frames [--preview]
 *
 * Free sources only: Sentinel-2 cloudless 2016 by EOX (CC BY 4.0), AWS Terrain Tiles (Mapzen), Natural Earth
 * borders via world-atlas (public domain). Cloud or CI only (never the 8 GB laptop, AGENTS.md rule).
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const readJSON = f => JSON.parse(fs.readFileSync(f, "utf8"));
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const topo = require('topojson-client');

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const k = process.argv[i].replace(/^--/, '');
  const v = process.argv[i + 1];
  if (!v || v.startsWith('--')) args[k] = true; else { args[k] = v; i++; }
}
if (!args.config || !args.out) { console.error('usage: render_map.mjs --config cfg.json --out DIR [--preview]'); process.exit(2); }
const cfg = JSON.parse(fs.readFileSync(args.config, 'utf8'));
const OUT = path.resolve(args.out);
fs.mkdirSync(OUT, { recursive: true });

// ---------- defaults ----------
const FMT = cfg.format === '16:9' ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 };
const FPS = cfg.fps || 30;
const DUR = cfg.duration || 6;
const DPR = args.preview ? 1 : (cfg.dpr || 1.5);
const N = Math.round(DUR * FPS);
const CAM = cfg.camera || {};
const ALIAS = { USA: 'United States of America', US: 'United States of America', UK: 'United Kingdom', UAE: 'United Arab Emirates', 'South Korea': 'South Korea', Russia: 'Russia' };

// ---------- base data from world-atlas (Natural Earth 1:10m), cached ----------
const DATA = path.join(HERE, '.cache', 'data');
fs.mkdirSync(DATA, { recursive: true });
const world = require('world-atlas/countries-10m.json');
const landTopo = require('world-atlas/land-10m.json');
const countries = topo.feature(world, world.objects.countries).features;
// ocean tint: world minus land, cut into 30-degree cells so every polygon is valid
// (one world polygon with thousands of holes made MapLibre draw stray bands across land)
const oceanPath = path.join(DATA, 'ocean.json');
if (!fs.existsSync(oceanPath) || !JSON.parse(fs.readFileSync(oceanPath, 'utf8')).properties?.cells) {
  const pc = require('polygon-clipping');
  const land = topo.feature(landTopo, landTopo.objects.land);
  const g = land.geometry || land.features[0].geometry;
  const R = v => Math.round(v * 1e5) / 1e5;
  const polys = (g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates]).map(p => p.map(r => r.map(c => [R(c[0]), R(c[1])])));
  const cells = [];
  for (let x = -180; x < 180; x += 30) for (let y = -85; y < 85; y += 34) {
    const cell = [[[x, y], [x + 30, y], [x + 30, y + 34], [x, y + 34], [x, y]]];
    const near = polys.filter(p => p[0].some(c => c[0] >= x - 1 && c[0] <= x + 31 && c[1] >= y - 1 && c[1] <= y + 35));
    cells.push(...(near.length ? pc.difference(cell, ...near) : [cell]));
  }
  fs.writeFileSync(oceanPath, JSON.stringify({ type: 'Feature', properties: { cells: true }, geometry: { type: 'MultiPolygon', coordinates: cells } }));
  console.log('ocean cells built:', cells.length);
}
// Borders. India, Pakistan and China come from the repo's official files (AGENTS.md "Maps" rule):
// assets/maps/india_official.json (Survey of India outline, with Gilgit-Baltistan and Aksai Chin) and
// assets/maps/neighbours_trimmed.json (Pakistan and China trimmed to match). Natural Earth gives every other border.
const OFFICIAL = { india: readJSON(path.join(ROOT, 'assets/maps/india_official.json')),
                   neighbours: readJSON(path.join(ROOT, 'assets/maps/neighbours_trimmed.json')) };
const bordersPath = path.join(DATA, 'borders.json');
if (!fs.existsSync(bordersPath) || !JSON.parse(fs.readFileSync(bordersPath, 'utf8')).properties?.india_official) {
  const SPECIAL = new Set(['India', 'Pakistan', 'China', 'Siachen Glacier']);
  const rest = topo.mesh(world, world.objects.countries, (a, b) => a !== b && !SPECIAL.has(a.properties.name) && !SPECIAL.has(b.properties.name));
  const outline = f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).flat();
  const lines = [...rest.coordinates, ...OFFICIAL.india.features.flatMap(outline), ...OFFICIAL.neighbours.features.flatMap(outline)];
  fs.writeFileSync(bordersPath, JSON.stringify({ type: 'Feature', properties: { india_official: true }, geometry: { type: 'MultiLineString', coordinates: lines } }));
}
if (!fs.existsSync(path.join(DATA, 'ireland.json'))) {
  const land = topo.feature(landTopo, landTopo.objects.land);
  const g = land.geometry || land.features[0].geometry;
  const polys = g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates];
  fs.writeFileSync(path.join(DATA, 'land.json'), JSON.stringify(land));
  const grat = [];
  for (let lon = -180; lon <= 180; lon += 5) grat.push({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: Array.from({ length: 171 }, (_, i) => [lon, -85 + i]) } });
  for (let lat = -80; lat <= 80; lat += 5) grat.push({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: Array.from({ length: 361 }, (_, i) => [-180 + i, lat]) } });
  fs.writeFileSync(path.join(DATA, 'grat.json'), JSON.stringify({ type: 'FeatureCollection', features: grat }));
  const ire = polys.find(p => { const xs = p[0].map(c => c[0]), ys = p[0].map(c => c[1]);
    return Math.min(...xs) > -11 && Math.max(...xs) < -5 && Math.min(...ys) > 51 && Math.max(...ys) < 56 && p[0].length > 200; });
  fs.writeFileSync(path.join(DATA, 'ireland.json'), JSON.stringify({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: ire || [[[0, 0], [0, 0], [0, 0]]] } }));
}

// ---------- countries: mainland rings + label anchor ----------
const ringArea = r => { let a = 0; for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return Math.abs(a / 2); };
const ringCentroid = r => { const n = r.length; return [r.reduce((s, c) => s + c[0], 0) / n, r.reduce((s, c) => s + c[1], 0) / n]; };
const C = {};
for (const c of cfg.countries || []) {
  const name = ALIAS[c.name] || c.name;
  if (/^india$/i.test(name)) throw new Error('India must come from the official boundary (AGENTS.md "Maps" rule). Use scripts/build_india_maps.py, not map_reveal.');
  const nb = OFFICIAL.neighbours.features.find(f => f.properties.name.toLowerCase() === name.toLowerCase());
  const ft = nb || countries.find(f => f.properties.name.toLowerCase() === name.toLowerCase());
  if (!ft) throw new Error(`country "${c.name}" not found in Natural Earth names (try the English short name, e.g. "Germany", "United States of America")`);
  const polys = ft.geometry.type === 'Polygon' ? [ft.geometry.coordinates] : ft.geometry.coordinates;
  const outer = polys.map(p => p[0]).sort((a, b) => ringArea(b) - ringArea(a));
  const main = ringCentroid(outer[0]);
  const keep = c.include_far_islands ? outer : outer.filter(r => { const q = ringCentroid(r); return Math.hypot(q[0] - main[0], q[1] - main[1]) < (c.keep_within_deg || 15) && r.length > 6; });
  C[c.name] = { rings: keep, label_at: c.label_at || main };
}
// India region guard: borders there are official (above), but India itself is never highlighted or pinned
// here; a shot that needs India goes through scripts/build_india_maps.py.
const placesLL = (cfg.places || []).map(p => p.at);
const allLL = [...placesLL, ...Object.values(C).flatMap(c => c.rings.flat())];
if (!cfg.allow_india_region && allLL.some(([x, y]) => x > 66 && x < 99 && y > 5 && y < 38)) {
  throw new Error('This shot would show India\'s borders. AGENTS.md: India only from the official boundary. Set allow_india_region only if India is far off screen.');
}

// ---------- tiny static server (page + node_modules + cached data) ----------
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(HERE, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(HERE) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const PORT = server.address().port;

const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined;
const launch = { proxy, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] };
if (process.env.CHROME_PATH) launch.executablePath = process.env.CHROME_PATH;
const browser = await chromium.launch(launch);
const page = await (await browser.newContext({ viewport: FMT })).newPage();
page.on('console', m => { const t = m.text(); if (!/WebGL|GPU stall|performance warning|favicon|404/.test(t)) console.log('page:', t.slice(0, 160)); });

// ---------- camera: explicit, or fitted to everything that will be on screen ----------
const pitch = CAM.pitch ?? 45, bearing = CAM.bearing ?? 0;
const q0 = new URLSearchParams({ lng: 0, lat: 30, z: 2, pitch, bearing, dpr: DPR, look: cfg.look || 'real',
  proj: cfg.projection || 'globe', terrain: cfg.terrain ?? 1.5, grat: cfg.graticule ?? 0.10, borders: cfg.borders ?? 0.45 });
await page.goto(`http://127.0.0.1:${PORT}/page.html?${q0}`);
await page.waitForFunction('window.map && map.loaded !== undefined', null, { timeout: 120000 });
let start = { lng: CAM.center?.[0], lat: CAM.center?.[1], zoom: CAM.zoom };
if (start.lng === undefined || start.zoom === undefined) {
  const pts = [...placesLL, ...Object.values(C).flatMap(c => c.rings.flat())];
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const fit = await page.evaluate(({ b, pitch, bearing, pad }) => {
    const c = map.cameraForBounds(b, { padding: pad, pitch, bearing });
    return c ? { lng: c.center.lng, lat: c.center.lat, zoom: c.zoom } : null;
  }, { b: [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], pitch, bearing,
       pad: FMT.width > FMT.height ? { top: 260, bottom: 120, left: 260, right: 260 } : { top: 330, bottom: 280, left: 50, right: 50 } });
  if (!fit) throw new Error('could not fit the camera; set camera.center and camera.zoom');
  start = { lng: start.lng ?? fit.lng, lat: start.lat ?? fit.lat, zoom: start.zoom ?? fit.zoom + (CAM.zoom_offset ?? 0) };
}
const spin = cfg.spin ?? 0.6;            // degrees of longitude per second (negative spins the other way)
const orbit = cfg.orbit ?? 0;            // bearing degrees per second
const introZoom = cfg.intro_zoom ?? 1.08; // camera release from this scale to 1.0 over intro_settle seconds
const settle = (cfg.intro_settle ?? 2) * FPS;
const lng0 = start.lng - spin * DUR / 2;  // centre the drift on the fitted view
console.log('camera', JSON.stringify({ ...start, pitch, bearing, spin, orbit }));
await page.evaluate(c => map.jumpTo(c), { center: [lng0, start.lat], zoom: start.zoom + Math.log2(introZoom), pitch, bearing });
await page.waitForFunction('window.READY===true', null, { timeout: 1500000 });

// ---------- frames ----------
const POINTS = Object.fromEntries([...(cfg.places || []).map(p => [p.name, p.at]), ...Object.entries(C).map(([k, v]) => ['label:' + k, v.label_at])]);
const RINGS = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, v.rings]));
const ease = u => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);
const meta = { fps: FPS, dpr: DPR, css: FMT, camera: { ...start, pitch, bearing, spin, orbit }, points: [], rings: [] };
const t0 = Date.now();
for (let f = 0; f < N; f++) {
  const t = f / FPS, e = ease(f / settle);
  const s = introZoom + (1 - introZoom) * e + (cfg.push ?? 0.02) * Math.max(0, f - settle) / Math.max(1, N - settle);
  const cam = { center: [lng0 + spin * t, start.lat], zoom: start.zoom + Math.log2(s), pitch, bearing: bearing + orbit * t };
  const r = await page.evaluate(async ({ cam, pts, rings }) => {
    map.jumpTo(cam);
    const t1 = performance.now();
    await new Promise(res => { const tick = () => { if ((map.areTilesLoaded() && map.loaded()) || performance.now() - t1 > 20000) res(); else setTimeout(tick, 30); }; setTimeout(tick, 30); });
    await new Promise(res => { map.once('render', res); map.triggerRepaint(); setTimeout(res, 3000); });
    const P = v => { const q = map.project(v); return [Math.round(q.x * 100) / 100, Math.round(q.y * 100) / 100]; };
    return { jpg: map.getCanvas().toDataURL('image/jpeg', 0.95),
             pts: Object.fromEntries(Object.entries(pts).map(([k, v]) => [k, P(v)])),
             rings: Object.fromEntries(Object.entries(rings).map(([k, rs]) => [k, rs.map(r => r.map(P))])) };
  }, { cam, pts: POINTS, rings: RINGS });
  fs.writeFileSync(path.join(OUT, `f${String(f).padStart(4, '0')}.jpg`), Buffer.from(r.jpg.split(',')[1], 'base64'));
  meta.points.push(r.pts); meta.rings.push(r.rings);
  if (f % 15 === 0) console.log(`frame ${f}/${N} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta));
console.log(`done ${N} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${OUT}`);
await browser.close();
server.close();
