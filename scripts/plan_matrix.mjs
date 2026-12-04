#!/usr/bin/env node
/**
 * Dynamic GitHub Actions Matrix Planner with Per-Clip SHA256 Cache Keys.
 *
 * Outputs to GITHUB_OUTPUT (and stdout for local inspection):
 *   - main_matrix:   {"include": [...]} for remotion, map, and batched ffmpeg clips
 *   - manim_matrix:  {"include": [...]} for manim clips (runs in manimcommunity/manim:stable)
 *   - has_main:      "true" | "false"
 *   - has_manim:     "true" | "false"
 *   - aspects_matrix: {"aspect": ["landscape", ...]}
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

function parseArgs(argv) {
  const args = {
    storyboard: "out/storyboard.resolved.json",
    aspect: "landscape",
    clipSlice: "",
  };
  for (let i = 2; i < argv.length; i += 1) {
    const k = argv[i];
    if (k === "--storyboard") args.storyboard = argv[++i];
    else if (k === "--aspect") args.aspect = argv[++i] || "landscape";
    else if (k === "--clip-slice") args.clipSlice = argv[++i] || "";
  }
  return args;
}

function hashFileOrDir(targetPath) {
  const h = crypto.createHash("sha256");
  if (!targetPath || !fs.existsSync(targetPath)) return "none";
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    h.update(fs.readFileSync(targetPath));
    return h.digest("hex").slice(0, 12);
  }
  const walk = (dir) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const ent of entries) {
      if (ent.name === "node_modules" || ent.name === "__pycache__" || ent.name.startsWith(".")) continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else {
        h.update(path.relative(targetPath, full));
        h.update(fs.readFileSync(full));
      }
    }
  };
  walk(targetPath);
  return h.digest("hex").slice(0, 12);
}

const ASSET_EXT_RE = /\.(png|jpe?g|webp|gif|mp4|mov|webm|mkv|m4v|wav|mp3|m4a|flac|svg)$/i;

function collectSceneAssetPaths(value, found = new Set()) {
  if (typeof value === "string") {
    const raw = value.trim().replace(/\\/g, "/");
    if (raw && !/^https?:\/\//i.test(raw) && (raw.startsWith("assets/") || ASSET_EXT_RE.test(raw))) {
      if (fs.existsSync(raw)) {
        found.add(raw);
      } else {
        const underAssets = path.posix.join("assets", raw.replace(/^\/+/, ""));
        if (fs.existsSync(underAssets)) found.add(underAssets);
      }
    }
    return found;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectSceneAssetPaths(item, found);
    return found;
  }
  if (value && typeof value === "object") {
    for (const v of Object.values(value)) collectSceneAssetPaths(v, found);
  }
  return found;
}

function hashSceneAssets(scene) {
  const paths = [...collectSceneAssetPaths(scene)].sort();
  if (paths.length === 0) return "none";
  const h = crypto.createHash("sha256");
  for (const p of paths) {
    h.update(p);
    h.update(fs.readFileSync(p));
  }
  return h.digest("hex").slice(0, 12);
}

function resolveAspects(requested, meta) {
  const req = String(requested || "auto").toLowerCase();
  const baseW = Number(meta.width || 1920);
  const baseH = Number(meta.height || 1080);

  if (req === "both") {
    return [
      { aspect: "landscape", width: 1920, height: 1080 },
      { aspect: "vertical", width: 1080, height: 1920 },
    ];
  }
  if (req === "vertical") {
    return [{ aspect: "vertical", width: 1080, height: 1920 }];
  }
  if (req === "landscape") {
    return [{ aspect: "landscape", width: 1920, height: 1080 }];
  }
  // "auto": follow storyboard.json native dimensions
  return [
    {
      aspect: baseH > baseW ? "vertical" : "landscape",
      width: baseW,
      height: baseH,
    },
  ];
}

function parseSlice(sliceStr, total) {
  if (!sliceStr || !sliceStr.includes("-")) return [0, total - 1];
  const [a, b] = sliceStr.split("-").map((v) => parseInt(v.trim(), 10));
  if (Number.isNaN(a) || Number.isNaN(b)) return [0, total - 1];
  return [Math.max(0, a), Math.min(total - 1, b)];
}

function main() {
  const args = parseArgs(process.argv);
  const sbPath = fs.existsSync(args.storyboard) ? args.storyboard : "storyboard.json";
  const sb = JSON.parse(fs.readFileSync(sbPath, "utf8"));
  const meta = sb.meta || {};
  const scenes = sb.scenes || [];

  const engineHashes = {
    remotion: hashFileOrDir("engines/remotion/src"),
    manim: hashFileOrDir("engines/manim/scenes.py"),
    map: hashFileOrDir("engines/map/render_map.mjs"),
    ffmpeg: hashFileOrDir("engines/ffmpeg/render_single_clip.py"),
  };

  const [sliceStart, sliceEnd] = parseSlice(args.clipSlice, scenes.length);
  const aspects = resolveAspects(args.aspect, meta);

  const mainItems = [];
  const manimItems = [];

  for (const asp of aspects) {
    const ffmpegBucket = [];

    for (let idx = sliceStart; idx <= sliceEnd; idx += 1) {
      const s = scenes[idx];
      if (!s) continue;

      const paddedIndex = String(idx).padStart(3, "0");
      const cutoutHash = hashFileOrDir("assets/cutouts");
      const assetHash = hashSceneAssets(s);
      const keyPayload = JSON.stringify({
        aspect: asp.aspect,
        width: asp.width,
        height: asp.height,
        fps: meta.fps || 30,
        theme: meta.theme || {},
        engineHash: engineHashes[s.engine] || "v1",
        assetHash,
        cutoutHash,
        scene: s,
      });
      const cacheKey = crypto.createHash("sha256").update(keyPayload).digest("hex").slice(0, 16);

      if (s.engine === "manim") {
        manimItems.push({
          index: paddedIndex,
          rawIndex: idx,
          id: s.id,
          engine: "manim",
          sceneClass: s.sceneClass || "DataBarChartScene",
          durationSec: s.durationSec,
          aspect: asp.aspect,
          width: asp.width,
          height: asp.height,
          cacheKey: `${asp.aspect}-${paddedIndex}-${cacheKey}`,
        });
      } else if (s.engine === "ffmpeg") {
        ffmpegBucket.push({ idx, paddedIndex, id: s.id, cacheKey });
      } else {
        mainItems.push({
          index: paddedIndex,
          rawIndex: idx,
          id: s.id,
          engine: s.engine,
          type: s.type || "",
          durationSec: s.durationSec,
          aspect: asp.aspect,
          width: asp.width,
          height: asp.height,
          indices: "",
          cacheKey: `${asp.aspect}-${paddedIndex}-${cacheKey}`,
        });
      }
    }

    if (ffmpegBucket.length > 0) {
      const batchHash = crypto
        .createHash("sha256")
        .update(ffmpegBucket.map((b) => b.cacheKey).join("|"))
        .digest("hex")
        .slice(0, 16);
      mainItems.push({
        index: "batch",
        rawIndex: -1,
        id: "ffmpeg_clips",
        engine: "ffmpeg-batch",
        type: "batch",
        durationSec: 0,
        aspect: asp.aspect,
        width: asp.width,
        height: asp.height,
        indices: ffmpegBucket.map((b) => b.paddedIndex).join(","),
        cacheKey: `${asp.aspect}-ffmpeg-batch-${batchHash}`,
      });
    }
  }

  const outputs = {
    main_matrix: JSON.stringify({ include: mainItems }),
    manim_matrix: JSON.stringify({ include: manimItems }),
    has_main: mainItems.length > 0 ? "true" : "false",
    has_manim: manimItems.length > 0 ? "true" : "false",
    aspects_matrix: JSON.stringify({ include: aspects }),
  };

  if (process.env.GITHUB_OUTPUT) {
    const lines = Object.entries(outputs).map(([k, v]) => `${k}=${v}\n`).join("");
    fs.appendFileSync(process.env.GITHUB_OUTPUT, lines);
  }

  console.log(
    `Planned ${mainItems.length} main jobs + ${manimItems.length} Manim jobs across ${aspects.length} aspect(s).`,
  );
}

main();
