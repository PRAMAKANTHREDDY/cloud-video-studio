# SpaceX space data centre Short: silent preview build

Three.js (r170) + DOM overlays, one seekable page (`window.seek(t)`), rendered frame by frame with headless Chrome (SwiftShader WebGL) by `render.mjs`.
Assets expected next to index.html: `three/` (npm three@0.170.0), `tex/` (three.js planet textures: earth_day_4096, earth_night_4096, earth_bump_roughness_clouds_4096; three-globe night-sky.png), `fonts/` (Anton, Inter, Noto Sans Telugu, Orbitron), `img/` (musk.png cut-out from M1 via rembg isnet-general-use; rocket.jpg R1; dc.jpg D2; train.jpg S1; see media_lists/spacex_space_dc_candidates.json).
Run: `python3 -m http.server 8765` in that folder, then `node render.mjs out fps30 0 1`.
