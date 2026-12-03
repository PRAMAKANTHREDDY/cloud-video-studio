#!/usr/bin/env node
/**
 * Free MapLibre GL + Playwright 3D Map Flyover Engine (Vox / Johnny Harris style).
 *
 * Uses free public vector tiles (Carto Dark Matter / Voyager / OpenFreeMap Positron)
 * with zero API keys required. Renders frame-by-frame into an FFmpeg pipe for crisp,
 * jitter-free H.264 MP4 output on headless GitHub Actions runners.
 *
 * Usage:
 *   node engines/map/render_map.mjs --props out/current_clip.json --out out/clips/002_map.mp4
 */

import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i += 1) {
    const key = argv[i];
    if (key.startsWith("--")) {
      args[key.slice(2)] = argv[i + 1];
      i += 1;
    }
  }
  return args;
}

const STYLE_URLS = {
  dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
  voyager: "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json",
  positron: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
};

function buildHtml({ styleUrl, title, subtitle, accent, markers, route }) {
  const safeMarkers = JSON.stringify(markers ?? []);
  const safeRoute = JSON.stringify(route ?? []);
  const safeTitle = JSON.stringify(title ?? "");
  const safeSubtitle = JSON.stringify(subtitle ?? "");
  const safeAccent = JSON.stringify(accent ?? "#FACC15");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <link href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" rel="stylesheet" />
  <script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
  <style>
    * { box-sizing: border-box; }
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #0B0E14; overflow: hidden; }
    .maplibregl-ctrl-attrib, .maplibregl-ctrl-logo { display: none !important; }
    .hud {
      position: fixed;
      top: 48px;
      left: 56px;
      z-index: 10;
      background: rgba(11, 14, 20, 0.82);
      backdrop-filter: blur(8px);
      border-left: 6px solid ${accent ?? "#FACC15"};
      padding: 18px 28px;
      border-radius: 10px;
      color: #F8FAFC;
      font-family: 'Noto Sans Telugu', 'Noto Sans', system-ui, sans-serif;
      max-width: 72%;
      box-shadow: 0 20px 50px rgba(0,0,0,0.45);
    }
    .hud-title { font-size: 36px; font-weight: 900; margin: 0 0 6px 0; letter-spacing: -0.02em; }
    .hud-sub { font-size: 22px; color: #CBD5E1; margin: 0; }
    .pin {
      display: flex;
      align-items: center;
      gap: 10px;
      transform: translate(-12px, -12px);
    }
    .pin-dot {
      width: 22px;
      height: 22px;
      border-radius: 999px;
      background: ${accent ?? "#FACC15"};
      border: 4px solid #0B0E14;
      box-shadow: 0 0 24px ${accent ?? "#FACC15"};
    }
    .pin-label {
      background: rgba(11, 14, 20, 0.88);
      color: #F8FAFC;
      border: 1px solid rgba(255,255,255,0.2);
      padding: 6px 14px;
      border-radius: 8px;
      font-family: 'Noto Sans Telugu', 'Noto Sans', system-ui, sans-serif;
      font-size: 20px;
      font-weight: 800;
      white-space: nowrap;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <div id="hud" class="hud" style="display:none">
    <div id="hud-title" class="hud-title"></div>
    <div id="hud-sub" class="hud-sub"></div>
  </div>
  <script>
    const TITLE = ${safeTitle};
    const SUBTITLE = ${safeSubtitle};
    const ACCENT = ${safeAccent};
    const MARKERS = ${safeMarkers};
    const ROUTE = ${safeRoute};

    if (TITLE) {
      document.getElementById("hud").style.display = "block";
      document.getElementById("hud-title").textContent = TITLE;
      document.getElementById("hud-sub").textContent = SUBTITLE;
    }

    const map = new maplibregl.Map({
      container: "map",
      style: ${JSON.stringify(styleUrl)},
      center: [0, 20],
      zoom: 2,
      pitch: 35,
      bearing: 0,
      interactive: false,
      fadeDuration: 0,
      preserveDrawingBuffer: true
    });

    window.__mapReady = false;
    map.on("load", () => {
      if (ROUTE.length >= 2) {
        map.addSource("route", {
          type: "geojson",
          data: {
            type: "Feature",
            geometry: { type: "LineString", coordinates: [ROUTE[0], ROUTE[0]] }
          }
        });
        map.addLayer({
          id: "route-glow",
          type: "line",
          source: "route",
          paint: { "line-color": ACCENT, "line-width": 12, "line-opacity": 0.28, "line-blur": 6 }
        });
        map.addLayer({
          id: "route-line",
          type: "line",
          source: "route",
          paint: { "line-color": ACCENT, "line-width": 5, "line-opacity": 0.96 }
        });
      }

      for (const m of MARKERS) {
        const el = document.createElement("div");
        el.className = "pin";
        el.innerHTML = '<div class="pin-dot"></div><div class="pin-label"></div>';
        el.querySelector(".pin-label").textContent = m.label || "";
        new maplibregl.Marker({ element: el, anchor: "left" })
          .setLngLat([m.lng, m.lat])
          .addTo(map);
      }
      window.__mapReady = true;
    });

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function sampleRoute(coords, progress) {
      if (coords.length < 2) return coords;
      const totalSegs = coords.length - 1;
      const scaled = Math.max(0, Math.min(1, progress)) * totalSegs;
      const idx = Math.min(totalSegs - 1, Math.floor(scaled));
      const localT = scaled - idx;
      const result = coords.slice(0, idx + 1);
      const p0 = coords[idx];
      const p1 = coords[idx + 1];
      result.push([lerp(p0[0], p1[0], localT), lerp(p0[1], p1[1], localT)]);
      return result;
    }

    window.__setFrame = async (cfg, rawProgress) => {
      const t = easeInOutCubic(Math.max(0, Math.min(1, rawProgress)));
      map.jumpTo({
        center: [lerp(cfg.fromLng, cfg.toLng, t), lerp(cfg.fromLat, cfg.toLat, t)],
        zoom: lerp(cfg.fromZoom, cfg.toZoom, t),
        pitch: lerp(cfg.fromPitch, cfg.toPitch, t),
        bearing: lerp(cfg.fromBearing, cfg.toBearing, t)
      });
      if (ROUTE.length >= 2 && map.getSource("route")) {
        map.getSource("route").setData({
          type: "Feature",
          geometry: { type: "LineString", coordinates: sampleRoute(ROUTE, t) }
        });
      }
      await new Promise((resolve) => {
        if (map.loaded() && map.areTilesLoaded()) {
          map.once("render", resolve);
          map.triggerRepaint();
        } else {
          const timeout = setTimeout(resolve, 600);
          map.once("idle", () => {
            clearTimeout(timeout);
            resolve();
          });
        }
      });
    };
  </script>
</body>
</html>`;
}

async function main() {
  const args = parseArgs(process.argv);
  const propsPath = args.props || "out/current_clip.json";
  const outPath = args.out || "out/clips/map_clip.mp4";

  const payload = JSON.parse(fs.readFileSync(propsPath, "utf8"));
  const meta = payload.meta || {};
  const scene = payload.scene || {};
  const props = scene.props || {};

  const width = Math.round(Number(meta.width || 1920));
  const height = Math.round(Number(meta.height || 1080));
  const fps = Math.round(Number(meta.fps || 30));
  const durationSec = Math.max(1, Number(scene.durationSec || 5));
  const totalFrames = Math.max(1, Math.round(durationSec * fps));

  const styleKey = String(props.style || "dark");
  const styleUrl = STYLE_URLS[styleKey] || styleKey;

  const from = Array.isArray(props.from) ? props.from : [78.4867, 17.385, 4.5];
  const to = Array.isArray(props.to) ? props.to : [85.1376, 25.5941, 6.2];
  const cameraCfg = {
    fromLng: Number(from[0] ?? 78.4867),
    fromLat: Number(from[1] ?? 17.385),
    fromZoom: Number(from[2] ?? 4.5),
    toLng: Number(to[0] ?? from[0] ?? 78.4867),
    toLat: Number(to[1] ?? from[1] ?? 17.385),
    toZoom: Number(to[2] ?? from[2] ?? 6.2),
    fromPitch: Number(props.fromPitch ?? 30),
    toPitch: Number(props.toPitch ?? 48),
    fromBearing: Number(props.fromBearing ?? -8),
    toBearing: Number(props.toBearing ?? 14),
  };

  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  });

  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  const html = buildHtml({
    styleUrl,
    title: props.title || "",
    subtitle: props.subtitle || "",
    accent: props.accent || meta.theme?.accent || "#FACC15",
    markers: props.markers || [],
    route: props.route || [],
  });

  await page.setContent(html, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__mapReady === true, { timeout: 45000 });

  const ffmpeg = spawn(
    "ffmpeg",
    [
      "-y",
      "-f",
      "image2pipe",
      "-vcodec",
      "png",
      "-r",
      String(fps),
      "-i",
      "-",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-preset",
      "veryfast",
      "-crf",
      "18",
      "-movflags",
      "+faststart",
      outPath,
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );

  for (let frameIdx = 0; frameIdx < totalFrames; frameIdx += 1) {
    const progress = totalFrames <= 1 ? 1 : frameIdx / (totalFrames - 1);
    await page.evaluate(
      ([cfg, p]) => window.__setFrame(cfg, p),
      [cameraCfg, progress],
    );
    const pngBuffer = await page.screenshot({ type: "png" });
    if (!ffmpeg.stdin.write(pngBuffer)) {
      await new Promise((resolve) => ffmpeg.stdin.once("drain", resolve));
    }
  }

  ffmpeg.stdin.end();
  await new Promise((resolve, reject) => {
    ffmpeg.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}`));
    });
  });

  await browser.close();
  console.log(`Rendered map clip: ${outPath} (${totalFrames} frames @ ${fps}fps)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
