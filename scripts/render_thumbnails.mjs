#!/usr/bin/env node
/**
 * Lightweight CI Thumbnail Generator (Playwright HTML -> 1280x720 PNG).
 * Renders 2 high-CTR A/B thumbnail variants from storyboard.json `meta.thumbnail`.
 */

import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const mapPlaywrightPath = path.resolve("engines/map/node_modules/playwright");
const { chromium } = require(fs.existsSync(mapPlaywrightPath) ? mapPlaywrightPath : "playwright");

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildThumbnailHtml(cfg, variant, bgDataUri) {
  const isBold = variant === "A";
  const accent = isBold ? "#EF4444" : "#FACC15";
  const bgLayer = bgDataUri
    ? `linear-gradient(90deg, rgba(7,9,15,0.92) 0%, rgba(7,9,15,0.72) 55%, rgba(7,9,15,0.28) 100%), url("${bgDataUri}") center/cover no-repeat`
    : isBold
      ? "radial-gradient(circle at 80% 25%, rgba(250,204,21,0.34), transparent 50%), linear-gradient(135deg, #090D16 0%, #111827 100%)"
      : "radial-gradient(circle at 20% 80%, rgba(56,189,248,0.35), transparent 52%), linear-gradient(135deg, #0F172A 0%, #1E1B4B 100%)";

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0; width: 1280px; height: 720px; overflow: hidden;
      background: ${bgLayer};
      color: #F8FAFC;
      font-family: 'Noto Sans Telugu', 'Noto Sans', 'Noto Sans Devanagari', system-ui, sans-serif;
      display: flex; align-items: center; padding: 64px 76px;
    }
    .wrap { display: flex; flex-direction: column; gap: 22px; max-width: 920px; }
    .badge {
      align-self: flex-start;
      background: ${accent};
      color: ${isBold ? "#FFFFFF" : "#090D16"};
      font-size: 28px; font-weight: 900; letter-spacing: 0.12em;
      padding: 10px 22px; border-radius: 10px; text-transform: uppercase;
    }
    h1 {
      margin: 0; font-size: 92px; line-height: 1.08; font-weight: 900;
      letter-spacing: -0.02em; text-shadow: 0 14px 40px rgba(0,0,0,0.85);
    }
    .stat {
      font-size: 40px; font-weight: 800; color: #FACC15;
      text-shadow: 0 6px 24px rgba(0,0,0,0.9);
    }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="badge">${escapeHtml(cfg.badge || "DEEP DIVE")}</div>
    <h1>${escapeHtml(cfg.headline || "ZERO-LOAD CLOUD RENDERING")}</h1>
    <div class="stat">${escapeHtml(cfg.stat || "12x FASTER • 100% FREE CI")}</div>
  </div>
</body>
</html>`;
}

async function main() {
  const sbPath = process.argv[2] || "storyboard.json";
  const outDir = process.argv[3] || "out/thumbnails";
  const sb = JSON.parse(fs.readFileSync(sbPath, "utf8"));
  const meta = sb.meta || {};
  const thumbCfg = meta.thumbnail || {
    badge: "CLOUD STUDIO",
    headline: meta.title || "Parallel Cloud Video",
    stat: `${(sb.scenes || []).length} Parallel Scenes`,
  };

  let bgDataUri = "";
  if (thumbCfg.image && fs.existsSync(thumbCfg.image)) {
    const ext = path.extname(thumbCfg.image).toLowerCase() === ".png" ? "image/png" : "image/jpeg";
    const b64 = fs.readFileSync(thumbCfg.image).toString("base64");
    bgDataUri = `data:${ext};base64,${b64}`;
  }

  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

  for (const variant of ["A", "B"]) {
    await page.setContent(buildThumbnailHtml(thumbCfg, variant, bgDataUri), { waitUntil: "load" });
    const outFile = path.join(outDir, `thumbnail_${variant}.png`);
    await page.screenshot({ path: outFile, type: "png" });
    console.log(`Rendered thumbnail: ${outFile}`);
  }

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
