---
name: border-maps
description: Johnny Harris style border / territory map clips (flat glowing vector map or a slow 3D terrain orbit), rendered free and headless to a 1080x1920 MP4 from tools/border_maps. Use when a Short shows a border, a disputed area, a line of control, "where is X", flashpoints or pins on a region.
---

# Border maps

Full guide: `tools/border_maps/README.md`.

1. Pick the style. **Flat** (`flat_border.html`): fast zooms, a glowing line that draws itself, pinned pills,
   real hillshade relief, ~6 min to render. **Orbit** (`orbit_3d.html`): a very slow 3D terrain orbit for a
   hero shot, ~18 min. Cloud or CI only, never the laptop.
2. India is always `assets/maps/india_official.json`, China / Pakistan are `neighbours_trimmed.json`, and a
   disputed area is an outline only, never a fill over India. `node build_data.mjs` refuses anything else.
3. Edit the camera keys, big text and `PINS` in the HTML. Render `--stills` first, then the MP4, then check
   one contact sheet (no jumps, no black or fade frames, frame 1 bright with the payoff).
4. Layer it like `map-backgrounds`: map, then the big number (behind), then a real cut-out with a sticker
   outline (front), then keyword captions. Keep the line, the pins and the labels uncovered.
5. Pins or lines inside J&K / Ladakh hit the `india_map` overlay check: get Ramakanth's OK first.
