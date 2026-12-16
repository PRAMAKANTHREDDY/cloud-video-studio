#!/usr/bin/env node
/**
 * Studio Editor preview worker. Bundles the Remotion project ONCE, then renders one still per request.
 * Protocol: one JSON job per line on stdin  {meta, scene, frame, out, scale}
 *           one result line on stdout: "@@RESULT " + {ok, frame, ms} | {ok:false, error}
 * Started by studio.py only when a frame preview is asked for; stopped by it after 5 idle minutes.
 */
import path from "node:path";
import readline from "node:readline";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REMOTION_DIR = path.join(ROOT, "engines/remotion");
const require = createRequire(path.join(REMOTION_DIR, "package.json"));
const { bundle } = require("@remotion/bundler");
const { renderStill, selectComposition } = require("@remotion/renderer");

const log = (...a) => console.error("[preview]", ...a);
// Remotion prints progress to stdout; keep stdout for results only (prefixed lines)
const out = process.stdout.write.bind(process.stdout);
console.log = console.info = (...a) => console.error(...a);
process.stdout.write = (chunk, ...rest) => process.stderr.write(chunk, ...rest);
let serveUrl = null;
// Optional: use an installed Chrome instead of Remotion's own download (STUDIO_BROWSER=path)
const browserExecutable = process.env.STUDIO_BROWSER || null;
process.on("unhandledRejection", (e) => log("unhandled:", e?.message || e));

async function ensureBundle() {
  if (serveUrl) return serveUrl;
  log("bundling the Remotion project once (first preview takes ~30-60 s) ...");
  serveUrl = await bundle({
    entryPoint: path.join(REMOTION_DIR, "src/index.ts"),
    publicDir: path.join(ROOT, "assets"),
  });
  log("bundle ready");
  return serveUrl;
}

async function handle(job) {
  const t0 = Date.now();
  const url = await ensureBundle();
  const inputProps = { meta: job.meta, scene: job.scene };
  const comp = await selectComposition({ serveUrl: url, id: "SceneRouter", inputProps, browserExecutable });
  const frame = Math.max(0, Math.min(comp.durationInFrames - 1, job.frame | 0));
  await renderStill({
    serveUrl: url,
    composition: comp,
    inputProps,
    frame,
    output: job.out,
    imageFormat: "jpeg",
    jpegQuality: 82,
    scale: job.scale || 0.4,
    chromiumOptions: { gl: "swangle" },
    browserExecutable,
  });
  return { ok: true, frame, ms: Date.now() - t0 };
}

const rl = readline.createInterface({ input: process.stdin });
let queue = Promise.resolve();
rl.on("line", (line) => {
  queue = queue.then(async () => {
    let res;
    try {
      res = await handle(JSON.parse(line));
    } catch (e) {
      log(e?.stack || e);
      res = { ok: false, error: String(e?.message || e).split("\n")[0] };
    }
    out("@@RESULT " + JSON.stringify(res) + "\n");
  });
});
rl.on("close", () => process.exit(0));
