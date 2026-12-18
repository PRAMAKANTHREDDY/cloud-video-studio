# Map backgrounds (free cinematic route maps)

A free stand-in for After Effects + GEOlayers: a satellite globe, a route line that draws itself, a moving
plane/car/boat icon and a live km counter, rendered as a 1080x1920 MP4. Use it as a **background layer**. The
channel look (cut-out photos, the big number behind the subject, keyword captions) still goes on top in our build.

Tested 18 Dec 2026: Hsinchu (TSMC) to San Jose, 9:16, Satellite, 30 fps, 10.8 s, no watermark, about 6 min to
render on the cloud container (CPU only, swiftshader).

## Tools compared

| Tool | Result | Use it? |
| --- | --- | --- |
| **MapRecap** (maprecap.com) | Works headless with `maprecap_render.mjs`. No sign-up, no watermark, real Sentinel-2 satellite imagery on a 3D globe. | **Yes**, default. |
| Google Earth Studio | Needs a Google sign-in plus an approved preview account, and has no commercial licence. Can't be automated from the cloud. | Only by hand, on Ramakanth's own Chrome, for a single hero shot. |
| MapAnim | Host allowed, not tested yet. | Fallback. |
| Mult.dev | Free tier adds a watermark and caps exports at 60 s. | No. |

## Render

```bash
npm i --no-save playwright-core    # once, in the repo root
node tools/map_backgrounds/maprecap_render.mjs --out out/<name>/map.mp4 \
  --stop "Hsinchu|Taiwan" --stop "San Jose|United States" \
  --style Satellite --aspect 9:16 --fps 30 --quality Standard --mode plane --shot out/<name>/map.png
```

- `--stop "Place|Country"` uses the place exactly as MapRecap's search list shows it. Two or more stops are allowed.
- Free styles are Classic, Sea chart, Light, Stylized, Satellite, Terrain, Night lights, Retrowave and Blueprint.
  Satellite is the documentary look.
- Cloud network allowlist: `maprecap.com`, `assets.maprecap.com`, plus `tiles.maps.eox.at` and
  `a.`/`b.`/`c.tiles.maps.eox.at` for Satellite. Searching for places outside MapRecap's built-in list also
  needs `nominatim.openstreetmap.org`, which is **not** allowed yet. Big cities and tech hubs are already in the
  built-in list.
- Render in the cloud or CI, never on the 8 GB laptop (AGENTS.md rule 1). On the laptop, use the website by hand
  in the browser instead (Standard quality, 30 fps, 3D mountains off).

## Channel rules for map clips (check them before using a clip)

1. **Trim the first ~1.2 s.** MapRecap opens on a small globe against flat blue sky, which breaks the
   "payoff in frame 1" rule. Start where the first label is on screen (`-ss 1.2`).
2. **Brighten.** Satellite oceans are dark. Use `eq=brightness=0.06:saturation=1.25:contrast=1.05`, and check
   that frame 1 is bright.
3. **Keep the imagery credit.** The credit "Sentinel-2 cloudless by EOX / Copernicus Sentinel data" is CC BY.
   Keep it fully on screen, which means no crop drift that clips the bottom-right corner, or put it in the
   DESCRIPTION.
4. **Layer, don't replace.** Stack map, then a big number/keyword (behind), then a real cut-out photo with a
   sticker outline (front), then captions. Keep the route line, plane and km counter clear of all layers:
   numbers go at the top, cut-outs at the lower right above the caption zone.
5. The map is never India-specific. For any shot showing India's borders, use the official boundary
   (`scripts/build_india_maps.py`), never a MapRecap globe at a zoom where those borders are visible.

## Layer recipe (ffmpeg, the reference mock)

```bash
ffmpeg -ss 1.2 -t 7 -i map.mp4 -loop 1 -i L_text.png -loop 1 -i L_cutout.png -loop 1 -i L_caption.png \
  -filter_complex "[0:v]scale=1188:2112,eq=brightness=0.06:saturation=1.25:contrast=1.05,crop=1080:1920:'54-30*t/7':192[bg];
  [bg][1:v]overlay=x=0:y='-60+10*t':shortest=1[a];
  [a][2:v]overlay=x='680+5*sin(t*1.6)':y='1150-12*t+8*sin(t*2.1)'[b];
  [b][3:v]overlay=0:0,format=yuv420p[v]" -map '[v]' -r 30 -c:v libx264 -crf 20 mock.mp4
```

The text and cut-out layers move at different speeds, which gives the parallax. In a real Short, feed the clip
into the storyboard as footage instead (`pro_footage_story` / `cinematic_board`) so the gates still run.
