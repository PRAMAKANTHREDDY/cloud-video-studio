---
name: map-backgrounds
description: Free cinematic route-map clips (Johnny Harris / GEOlayers look) from MapRecap, rendered headless to a 1080x1920 MP4 and used as a background layer under cut-outs and big numbers. Use when a Short needs a route, a journey, "from X to Y", a supply chain, a flight path or a satellite globe shot.
---

# Map backgrounds

Full guide: `tools/map_backgrounds/README.md`.

1. Render: `node tools/map_backgrounds/maprecap_render.mjs --out out/<name>/map.mp4 --stop "A|Country" --stop "B|Country" --style Satellite --aspect 9:16 --mode plane` (cloud or CI only, never the laptop).
2. Trim the first ~1.2 s (small globe on flat sky) so frame 1 is bright and shows the payoff.
3. Brighten the dark satellite oceans, keep the EOX/Copernicus credit visible or put it in the DESCRIPTION.
4. Layer it: map, then the big number (behind), then a real cut-out with a sticker outline (front), then keyword captions. Keep the route, plane and km counter uncovered.
5. Google Earth Studio is manual only (needs Ramakanth's sign-in and approval). Never draw India's borders with it or MapRecap; use the official boundary.
6. For borders, disputed areas or pins on a region (not a route), use the `border-maps` skill instead.
7. For a country lighting up with the people who belong to it (portrait pins on a spinning globe), use the `map-reveal` skill.
