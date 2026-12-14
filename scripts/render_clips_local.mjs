// Renders every Remotion scene of a resolved storyboard on THIS computer, one scene at a time.
// Bundles once, skips scenes whose clip is already rendered and unchanged (so re-runs are cheap).
// Usage: node scripts/render_clips_local.mjs --storyboard out/storyboard.resolved.json --out out/clips [--concurrency 1] [--only id1,id2]
//        [--scale 0.5]  preview: same layout, rendered at half size (about 3-4x faster); finals always use scale 1
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(ROOT, "engines/remotion/package.json"));
const { bundle } = require("@remotion/bundler");
const { renderMedia, selectComposition } = require("@remotion/renderer");

const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : def;
};
const sbPath = path.resolve(arg("storyboard", "out/storyboard.resolved.json"));
const outDir = path.resolve(arg("out", "out/clips"));
const concurrency = Number(arg("concurrency", "1")) || 1;
const browserExecutable = process.env.REMOTION_BROWSER || null; // optional: use an installed Chrome
const only = (arg("only", "") || "").split(",").filter(Boolean);
const scale = Math.min(1, Math.max(0.25, Number(arg("scale", "1")) || 1));
const jpegQuality = scale < 1 ? 75 : 85;
const sb = JSON.parse(fs.readFileSync(sbPath, "utf8"));
fs.mkdirSync(outDir, { recursive: true });

// fingerprint = scene JSON + render-relevant meta + size/mtime of every asset the scene uses
const assetFingerprint = (obj) => {
  const parts = [];
  const walk = (v) => {
    if (typeof v === "string" && /\.(png|jpe?g|webp|gif|mp4|mov|webm|m4v)$/i.test(v)) {
      const f = path.join(ROOT, v.replace(/\\/g, "/"));
      try { const st = fs.statSync(f); parts.push(`${v}:${st.size}:${st.mtimeMs}`); } catch { parts.push(`${v}:missing`); }
    } else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(obj);
  return parts.join("|");
};
const srcStamp = (() => {
  const files = [];
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p); else files.push(`${p}:${fs.statSync(p).mtimeMs}`);
  });
  walk(path.join(ROOT, "engines/remotion/src"));
  return files.sort().join("|");
})();
const metaKeys = ["width", "height", "fps", "theme", "language", "preview"];
const metaSubset = Object.fromEntries(metaKeys.map((k) => [k, sb.meta[k]]));

let serveUrl = null;
let rendered = 0, skipped = 0;
const t0 = Date.now();
for (const [i, scene] of sb.scenes.entries()) {
  if ((scene.engine || "remotion") !== "remotion") continue;
  if (only.length && !only.includes(scene.id)) continue;
  const file = path.join(outDir, `${String(i).padStart(3, "0")}_${scene.id}.mp4`);
  const hash = crypto.createHash("sha256").update(JSON.stringify({ scene, metaSubset, ...(scale < 1 ? { scale } : {}) }) + assetFingerprint(scene) + srcStamp).digest("hex").slice(0, 16);
  const hashFile = `${file}.hash`;
  if (fs.existsSync(file) && fs.existsSync(hashFile) && fs.readFileSync(hashFile, "utf8") === hash) {
    skipped++;
    continue;
  }
  if (!serveUrl) {
    console.log("[clips] bundling Remotion project (once)...");
    serveUrl = await bundle({ entryPoint: path.join(ROOT, "engines/remotion/src/index.ts"), publicDir: path.join(ROOT, "assets") });
  }
  const inputProps = { meta: sb.meta, scene };
  const comp = await selectComposition({ serveUrl, id: "SceneRouter", inputProps, browserExecutable });
  const s = Date.now();
  await renderMedia({
    serveUrl, composition: comp, inputProps, codec: "h264", outputLocation: file,
    browserExecutable, concurrency, imageFormat: "jpeg", jpegQuality, scale, pixelFormat: "yuv420p", logLevel: "error",
  });
  fs.writeFileSync(hashFile, hash);
  rendered++;
  console.log(`[clips] ${i + 1}/${sb.scenes.length} ${scene.id} rendered in ${((Date.now() - s) / 1000).toFixed(0)}s`);
}
console.log(`[clips] done: ${rendered} rendered, ${skipped} unchanged (reused) in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
