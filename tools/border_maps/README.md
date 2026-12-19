# Border maps (Johnny Harris style)

Two free, code-driven map styles for border and territory stories, rendered headless frame by frame to a
1080x1920, 30 fps MP4. They're background layers: the channel look (cut-out photos, the big number behind the
subject, keyword captions) still goes on top in the build.

| Style | File | Look | Render time (cloud CPU) |
| --- | --- | --- | --- |
| **Flat vector** | `flat_border.html` | Dark land, teal water, real hillshade relief, a glowing white line that draws itself, country fills, a fast zoom, pinned pills with pulsing dots | ~6 min for 12 s (2x supersampled) |
| **Slow 3D orbit** | `orbit_3d.html` | Tilted real 3D terrain (Terrarium DEM), the camera turning slowly (~32° in 14 s), the same glowing line, outline and pins | ~18 min for 14 s (WebGL on swiftshader) |

Both are tested on the India–China demo (3,488 km border, Aksai Chin, Depsang / Galwan / Pangong / Demchok).

## India boundary (hard rule)

- India is always `assets/maps/india_official.json`, and China / Pakistan come from
  `assets/maps/neighbours_trimmed.json`. `build_data.mjs` throws an error if any other polygon covers an
  India probe point (Gilgit, Skardu, Aksai Chin, Muzaffarabad, Leh, Siachen).
- **Aksai Chin and Shaksgam are an outline only** (a dotted line with a blue glow and a label such as
  `UNDER CHINESE CONTROL SINCE 1962`). Never fill another colour over India's official area.
- The glowing white line is the **LAC** (the line each side actually holds, from Natural Earth's de facto
  India / China edge). Call it the LAC on screen, not "the border".
- The Natural Earth downloads are deleted after the build, so `scripts/gate/repo_scan.py` stays at 0 errors.
- Pins, the LAC and labels sit inside the J&K / Ladakh protected box that `scripts/gate/india_map.py`
  checks for overlays. A Ladakh border Short needs Ramakanth's OK for that before it goes through the gate.

## Build and render

```bash
cd tools/border_maps
npm install                       # d3, maplibre-gl, mapshaper, topojson, playwright
npx playwright install chromium   # once
node build_data.mjs               # build/data.js: official India + neighbours + LAC + Aksai Chin + rivers/lakes
python3 fetch_dem.py              # build/dem/: Terrarium elevation tiles (AWS open data, free, no key)
python3 hillshade.py              # build/hs_6.png + build/hs_9.png relief layers for the flat style

node render_flat.mjs  --out ../../out/<name>/map_flat.mp4
node render_orbit.mjs --out ../../out/<name>/map_orbit.mp4     # starts serve.mjs itself
# check a few stills first (seconds, comma separated):
node render_flat.mjs  --out ../../out/<name>/map_flat.mp4  --stills 0,3,5.5,9,11.9 --dsf 1
node render_orbit.mjs --out ../../out/<name>/map_orbit.mp4 --stills 0,4.5,7.5,13.9
```

Cloud container or Actions only, never the 8 GB laptop (the orbit style is real WebGL on the CPU).

## How it works

- Each page exposes `window.renderFrame(t)` (t in seconds), which sets the exact state for that moment:
  the camera, the line draw progress, fades and pin pops. The renderer steps `t = frame / 30`, screenshots,
  and FFmpeg stitches the frames, so there are no dropped frames and every run is identical.
- **Flat:** D3 `geoMercator` plus SVG. The relief PNGs are Web-Mercator mosaics placed by their corner
  coordinates. A z6 layer covers the wide shots and a z9 layer (with feathered edges) fades in for close-ups.
  The line glow is an SVG blur filter with a non-scaling stroke. Labels and pills are HTML placed with
  `proj([lon, lat])`, so they never drift during a zoom.
- **Orbit:** MapLibre GL 5 with `raster-dem` terrain (exaggeration 1.45), a `hillshade` layer, GeoJSON fills,
  and a line drawn by stepping `line-gradient` on `line-progress`. `renderFrame` waits for MapLibre's `idle`
  event, so every tile is loaded before the screenshot. Pins use `map.project`, so they sit on the terrain.

## Make a new map

1. Change the countries, colours and the line in `build_data.mjs` (any shared edge works:
   `topojson.mesh(..., (a, b) => a !== b)`), plus the bbox and the DEM regions in `fetch_dem.py` /
   `hillshade.py`.
2. In the HTML, edit the camera keys (`zA0`, `zB`, `zC` in `camAt()`, or `cam()` in the orbit), the big text,
   and the `PINS` list (`[lon, lat]` plus start time).
3. Render stills, read the strip, then render the MP4 and check one contact sheet for jumps and black frames.

Credits: Natural Earth (public domain), Terrarium elevation tiles (AWS Open Data / Mapzen; SRTM, GMTED, ETOPO),
DataMeet `india_official` (CC BY 4.0), MapLibre GL (BSD-3), D3 (ISC).
