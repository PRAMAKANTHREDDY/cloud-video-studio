#!/usr/bin/env node
/**
 * Cheap visual preview: renders 3 still frames per Remotion scene (start / middle / end) at low
 * resolution and tiles them into one contact sheet. No video encoding, so it takes seconds per
 * scene instead of minutes. Used by the "preview" CI job; can also run on the laptop with
 * --scale 0.33 if you want (one bundled Chromium, ~300 MB RAM).
 *
 * Usage:
 *   node scripts/preview_stills.mjs --storyboard storyboard.json --out out/preview [--scale 0.5]
 *        [--only id1,id2] [--safe-areas] [--browser /path/to/chrome]
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const REMOTION_DIR = path.join(ROOT, "engines/remotion");
const require = createRequire(path.join(REMOTION_DIR, "package.json"));

function args() {
  const a = { storyboard: "storyboard.json", out: "out/preview", scale: 0.5, only: "", safe: false, browser: "" };
  for (let i = 2; i < process.argv.length; i += 1) {
    const k = process.argv[i];
    if (k === "--storyboard") a.storyboard = process.argv[++i];
    else if (k === "--out") a.out = process.argv[++i];
    else if (k === "--scale") a.scale = Number(process.argv[++i]);
    else if (k === "--only") a.only = process.argv[++i];
    else if (k === "--safe-areas") a.safe = true;
    else if (k === "--browser") a.browser = process.argv[++i];
  }
  return a;
}

async function main() {
  const a = args();
  const { bundle } = require("@remotion/bundler");
  const { renderStill, selectComposition } = require("@remotion/renderer");
  const sb = JSON.parse(fs.readFileSync(a.storyboard, "utf8"));
  const meta = { ...sb.meta, preview: { ...(sb.meta.preview || {}), safeAreas: a.safe } };
  const only = new Set(a.only.split(",").filter(Boolean));
  fs.mkdirSync(a.out, { recursive: true });

  console.log("Bundling Remotion project once ...");
  const serveUrl = await bundle({
    entryPoint: path.join(REMOTION_DIR, "src/index.ts"),
    publicDir: path.join(ROOT, "assets"),
  });

  const tiles = [];
  for (const [i, scene] of (sb.scenes || []).entries()) {
    if (scene.engine !== "remotion") continue;
    if (only.size && !only.has(scene.id)) continue;
    const inputProps = { meta, scene };
    const comp = await selectComposition({ serveUrl, id: "SceneRouter", inputProps, browserExecutable: a.browser || null });
    const n = comp.durationInFrames;
    const frames = [Math.min(n - 1, 8), Math.floor(n / 2), Math.max(0, n - 4)];
    for (const [j, f] of frames.entries()) {
      const file = path.join(a.out, `${String(i).padStart(3, "0")}_${scene.id}_${j}.jpg`);
      await renderStill({
        serveUrl,
        composition: comp,
        inputProps,
        frame: f,
        output: file,
        imageFormat: "jpeg",
        jpegQuality: 80,
        scale: a.scale,
        browserExecutable: a.browser || null,
        chromiumOptions: { gl: "swangle" },
      });
      tiles.push(file);
    }
    console.log(`  [${String(i).padStart(3, "0")}] ${scene.id} (${scene.type}) -> 3 stills`);
  }

  if (tiles.length) {
    const sheet = path.join(a.out, "preview_sheet.jpg");
    const cols = 6;
    const inputs = tiles.flatMap((t) => ["-i", t]);
    const rows = Math.ceil(tiles.length / cols);
    const layout = tiles.map((_, k) => `${(k % cols) === 0 ? "0" : Array.from({ length: k % cols }, (_, c) => `w${c}`).join("+")}_${Math.floor(k / cols) === 0 ? "0" : Array.from({ length: Math.floor(k / cols) }, (_, r) => `h${r * cols}`).join("+")}`).join("|");
    try {
      execFileSync("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", `xstack=inputs=${tiles.length}:layout=${layout}:fill=black,scale=iw*min(1\\,2400/iw):-2`, "-frames:v", "1", "-q:v", "4", sheet]);
      console.log(`Preview sheet: ${sheet} (${rows} rows x ${cols})`);
    } catch (e) {
      console.warn("Could not build preview sheet (ffmpeg missing?). Individual stills are in", a.out);
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
