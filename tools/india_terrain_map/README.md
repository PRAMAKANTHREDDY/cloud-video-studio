# India terrain map (free sunlit-Earth zoom, 9:16)

One continuous 3D camera: dark starry space, a sunlit globe, a dive into India, a zoom to a city pin (Hyderabad
in the demo), then a tilt and slow orbit with nearby city labels. No joins and no layer switching: the image
detail sharpens per pixel as the camera gets closer. Background layer for the channel look (cut-outs, big
number behind the subject, captions go on top in the build). Pure Python (numpy + Pillow + ffmpeg), no GPU.

Free sources: NASA GIBS Blue Marble (public domain, host `gibs.earthdata.nasa.gov`), EOX Sentinel-2 cloudless
for the closest zoom (CC BY, keep the credit "Sentinel-2 cloudless by EOX / Copernicus Sentinel data"),
Terrarium elevation tiles (AWS Open Data) for the relief.

```bash
cd tools/india_terrain_map           # work files go to out/india_terrain_map (or $INDIA_MAP_WORK)
python3 fetch.py                     # EOX z9 tiles + elevation tiles
python3 fetch_gibs.py BlueMarble_NextGeneration
python3 base.py                      # builds shaded, colour-graded mosaics (z3, z5, z7, z8, z9)
python3 render3.py --stills 0,4,8,12 out/stills.jpg     # check stills first
python3 render3.py --video out/india.mp4                # 14 s, 540x960 half-size preview, ~1.5 min on 4 cores
```

`render2.py` holds the shared overlay pieces (labels, pin, clouds) and the older flat/globe options.
Change the target city and the camera in `render3.py` (`params()`, `HYD_LL` in `render2.py`).

## India boundary (hard rule)

Border, states and neighbours come from `assets/maps/` (official boundary: J&K, Ladakh, Aksai Chin,
Gilgit-Baltistan). `render2.py` asserts at import that every label sits inside the right country or state and
outside the protected J&K / Ladakh box. Nothing is drawn over India's official area.

## Known gaps vs. a hand-made look

- The deepest close-up is soft (free imagery stops around 10 m per pixel).
- Clouds are generated in code, not photo cut-outs.
- Text labels are billboards (they do not tilt with the ground).
