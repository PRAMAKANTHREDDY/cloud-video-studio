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

function buildThumbnailHtml(cfg, variant) {
  const isBold = variant === "A";
  const bg = isBold
    ? "radial-gradient(circle at 80% 25%, rgba(250,204,21,0.34), transparent 50%), linear-gradient(135deg, #090D16 0%, #111827 100%)"
    : "radial-gradient(circle at 20% 80%, rgba(56,189,248,0.35), transparent 52%), linear-gradient(135deg, #0F172A 0%, #1E1B4B 100%)";
  const accent = isBold ? "#FACC15" : "#38BDF8";

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0; width: 1280px; height: 720px; overflow: hidden;
      background: ${bg};
      color: #F8FAFC;
      font-family: 'Noto Sans', 'Noto Sans Telugu', 'Noto Sans Devanagari', system-ui, sans-serif;
      display: flex; align-items: center; padding: 64px 76px;
    }
    .wrap { display: flex; flex-direction: column; gap: 22px; max-width: 980px; }
    .badge {
      align-self: flex-start;
      background: ${accent};
      color: #090D16;
      font-size: 28px; font-weight: 900; letter-spacing: 0.14em;
      padding: 10px 22px; border-radius: 10px; text-transform: uppercase;
    }
    h1 {
      margin: 0; font-size: 104px; line-height: 1.02; font-weight: 900;
      letter-spacing: -0.03em; text-shadow: 0 14px 40px rgba(0,0,0,0.65);
    }
    .stat {
      font-size: 44px; font-weight: 800; color: ${accent};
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

  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

  for (const variant of ["A", "B"]) {
    await page.setContent(buildThumbnailHtml(thumbCfg, variant), { waitUntil: "load" });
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
