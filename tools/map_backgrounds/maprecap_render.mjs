// Render a cinematic route-map clip with MapRecap (maprecap.com) in headless Chrome.
// Free, no sign-up, no watermark. The MP4 is a BACKGROUND layer: cut-outs, big numbers and
// captions go on top in our own build (see README.md in this folder).
//
// Usage:
//   node tools/map_backgrounds/maprecap_render.mjs --out out/map.mp4 \
//     --stop "Hsinchu|Taiwan" --stop "San Jose|United States" \
//     [--style Satellite] [--aspect 9:16] [--fps 30] [--quality Standard] [--mode plane] [--shot out/map.png]
//
// --stop is "Place|Country" exactly as MapRecap's search list shows it (country picks between
// same-name places). Styles: Classic, Sea chart, Light, Stylized, Satellite, Terrain, Night lights,
// Retrowave, Blueprint (others are Pro). --mode sets every leg: plane, train, car, bike, walk, boat.
// Needs playwright-core and /usr/bin/google-chrome. Hosts (cloud allowlist): maprecap.com,
// assets.maprecap.com, and for Satellite tiles.maps.eox.at + a./b./c.tiles.maps.eox.at.
// Free-text search outside MapRecap's built-in place list needs nominatim.openstreetmap.org.
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const opt = { stop: [], style: 'Satellite', aspect: '9:16', fps: '30', quality: 'Standard', mode: '' };
for (let i = 0; i < args.length; i++) {
  const k = args[i].replace(/^--/, ''), v = args[++i];
  if (k === 'stop') opt.stop.push(v); else opt[k] = v;
}
if (!opt.out || opt.stop.length < 2) {
  console.error('need --out and at least two --stop "Place|Country"');
  process.exit(2);
}
const MODES = { plane: '✈️', train: '🚂', car: '🚗', bike: '🏍️', walk: '🚶', boat: '🚢' };

const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;
const b = await chromium.launch({
  executablePath: '/usr/bin/google-chrome', proxy,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true });
const p = await ctx.newPage();
const sleep = ms => new Promise(r => setTimeout(r, ms));
// MapRecap pops up tour / "route is ready" dialogs; close any before each click.
const clearPopups = async () => {
  for (let i = 0; i < 3; i++) {
    const d = p.locator('[role=dialog][aria-modal=true]:visible');
    if (!(await d.count())) return;
    const txt = (await d.first().innerText()).replace(/\s+/g, ' ').slice(0, 120);
    const skip = d.first().getByRole('button', { name: /no thanks|not now|later|skip|keep editing|close|cancel|got it/i });
    console.log(`popup: ${txt}`);
    if (await skip.count()) await skip.first().click(); else await p.keyboard.press('Escape');
    await sleep(800);
  }
};
const btn = async (name, exact = true) => {
  await clearPopups();
  const l = p.getByRole('button', { name, exact });
  if (await l.count()) { await l.first().click(); return true; }
  return false;
};

await p.goto('https://maprecap.com/travel-map-animation/', { waitUntil: 'networkidle', timeout: 90000 });
// Dismiss the "New here?" tour toast (it appears a few seconds after load) and any confirm popup.
const noThanks = p.getByRole('button', { name: 'No thanks', exact: true }).first();
await noThanks.waitFor({ state: 'visible', timeout: 15000 }).then(() => noThanks.click()).catch(() => {});
await sleep(1000);
if (await p.locator('[role=dialog]:visible').count()) await p.keyboard.press('Escape');
// The stop search box changes its placeholder ("Search a city or place…", "Where it starts, e.g. Paris",
// ...), so find it as the last empty-ish text input of the route list instead of by its wording.
const markSearch = () => p.evaluate(() => {
  document.querySelectorAll('[data-cvs-search]').forEach(e => e.removeAttribute('data-cvs-search'));
  const ins = [...document.querySelectorAll('input')].filter(i =>
    (i.type === 'text' || i.type === 'search' || !i.getAttribute('type')) && i.placeholder &&
    /city|place|starts|e\.g\.|where|destination/i.test(i.placeholder));
  const el = ins[ins.length - 1];
  if (el) el.setAttribute('data-cvs-search', '1');
  return !!el;
});
for (let i = 0; i < 30 && !(await markSearch()); i++) await sleep(1000);

for (let i = 0; i < opt.stop.length; i++) {
  const [place, country] = opt.stop[i].split('|');
  if (i > 0) { await btn('Add stop', false); await sleep(600); }
  if (!(await markSearch())) { console.error('stop search box not found'); await b.close(); process.exit(1); }
  const input = p.locator('[data-cvs-search]');
  // The real <input> sits under a styled overlay, so focus it directly and type.
  await input.evaluate(el => { el.focus(); el.select?.(); });
  await p.keyboard.type(place, { delay: 40 });
  await sleep(2500);
  const want = country ? `${place}\n${country}` : place;
  const hit = p.locator('[role=option], li').filter({ hasText: place })
    .filter({ has: country ? p.getByText(country, { exact: true }) : p.locator('*') });
  if (!(await hit.count())) { console.error(`stop not found: ${want}`); await b.close(); process.exit(1); }
  await clearPopups();
  await hit.first().click();
  await sleep(2500);
}

if (opt.mode) {
  const m = MODES[opt.mode];
  const legs = p.getByRole('button', { name: m, exact: true });
  await clearPopups();
  for (let i = 0; i < await legs.count(); i++) await legs.nth(i).click();
}

await btn(opt.aspect);
await btn('Map'); await sleep(800);
await btn(opt.style); await sleep(8000);

// Export tab (the left-panel one), then frame rate + quality, then render.
await clearPopups();
await p.getByRole('button', { name: 'Export', exact: true }).nth(1).click(); await sleep(800);
await btn(`${opt.fps} fps`); await btn(opt.quality);
if (opt.shot) await p.locator('canvas').first().screenshot({ path: opt.shot });
await btn(/^Render video/, false);

const t0 = Date.now();
let last = '';
while (true) {
  await sleep(10000);
  const txt = await p.evaluate(() => document.body.innerText);
  if (/Your video is ready|Save video/.test(txt)) break;
  const m = txt.match(/Frame \d+ of \d+[^\n]*/);
  if (m && m[0] !== last) { last = m[0]; console.log(last); }
  if (Date.now() - t0 > 30 * 60 * 1000) { console.error('render timed out'); process.exit(1); }
}
await clearPopups();
const dl = p.waitForEvent('download', { timeout: 60000 });
await p.getByRole('button', { name: /^Save video/ }).first().click();
fs.mkdirSync(path.dirname(path.resolve(opt.out)), { recursive: true });
await (await dl).saveAs(opt.out);
console.log(`saved ${opt.out} in ${Math.round((Date.now() - t0) / 1000)} s`);
await b.close();
