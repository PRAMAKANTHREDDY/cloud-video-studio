// node stills.mjs storyboard.json outdir sceneId:t1,t2 ...  -> PNG stills via renderStill
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const ROOT = "/home/user/cloud-video-studio";
const require = createRequire(path.join(ROOT, "engines/remotion/package.json"));
const { bundle } = require("@remotion/bundler"); const { renderStill, selectComposition } = require("@remotion/renderer");
const [sbPath, outDir, ...specs] = process.argv.slice(2);
const sb = JSON.parse(fs.readFileSync(sbPath, "utf8")); fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(ROOT, "engines/remotion/src/index.ts"), publicDir: path.join(ROOT, "assets") });
for (const spec of specs) {
  const [id, ts] = spec.split(":"); const scene = sb.scenes.find((s) => s.id === id);
  const inputProps = { meta: sb.meta, scene };
  const browserExecutable = process.env.REMOTION_BROWSER || null;
  const comp = await selectComposition({ serveUrl, id: "SceneRouter", inputProps, browserExecutable });
  for (const t of ts.split(",")) {
    const frame = Math.min(comp.durationInFrames - 1, Math.round(Number(t) * sb.meta.fps));
    await renderStill({ serveUrl, composition: comp, inputProps, frame, output: path.join(outDir, `${id}_${t}.png`), scale: 0.5, browserExecutable });
  }
  console.log("done", id);
}
