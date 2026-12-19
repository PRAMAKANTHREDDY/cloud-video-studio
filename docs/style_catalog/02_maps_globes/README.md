# Maps, globes and borders

Flat border maps, satellite globe, pins with portraits, state/constituency maps.

Pick by number (`"style": "S027"` in a shot list) or by type name. Stills are real renders of the style with sample content.

### X01 `Flat glowing border map (border-maps skill)`

![Flat glowing border map (border-maps skill)](img/X01_flat_glowing_border_map_border.jpg)

- **What it is:** Disputed borders / "where is X" with relief map; tools/border_maps render_flat.mjs
- **Use when:** see look
- **Code:** .claude/skills/border-maps

### X02 `3D terrain orbit with flashpoint pins (border-maps skill)`

![3D terrain orbit with flashpoint pins (border-maps skill)](img/X02_3d_terrain_orbit_with_flashpoi.jpg)

- **What it is:** Slow orbit over contested terrain; tools/border_maps render_orbit.mjs
- **Use when:** see look
- **Code:** .claude/skills/border-maps

### X03 `Satellite globe, country glow + portrait pins (map-reveal skill)`

![Satellite globe, country glow + portrait pins (map-reveal skill)](img/X03_satellite_globe_country_glow_p.jpg)

- **What it is:** "This person in this country"; tools/map_reveal
- **Use when:** see look
- **Code:** .claude/skills/map-reveal

### X04 `Route map + big number over satellite globe (map-backgrounds skill)`

![Route map + big number over satellite globe (map-backgrounds skill)](img/X04_route_map_big_number_over_sate.jpg)

- **What it is:** Supply chain / flight path / "from X to Y"
- **Use when:** see look
- **Code:** .claude/skills/map-backgrounds

### X05 `Single country highlight with city arc (map-reveal skill)`

![Single country highlight with city arc (map-reveal skill)](img/X05_single_country_highlight_with_.jpg)

- **What it is:** One country + two cities, no people
- **Use when:** see look
- **Code:** .claude/skills/map-reveal

### X06 `Spinning globe (ai_ubi build)`

![Spinning globe (ai_ubi build)](img/X06_spinning_globe_ai_ubi_build_.jpg)

- **What it is:** Opening "world" shot, countries lighting up
- **Use when:** see look
- **Code:** tools/ai_ubi_build

### S027 `pro_map`

![pro_map](img/S027_pro_map.jpg)

- **What it is:** Paper globe flies in, real outline (official India) draws + glows, pins, routes, rings
- **Use when:** place
- **Code:** pro/MapStyles.tsx

### S028 `pro_atlas_zoom`

![pro_atlas_zoom](img/S028_pro_atlas_zoom.jpg)

- **What it is:** Johnny Harris map zoom: states shaded, pin + label
- **Use when:** place
- **Code:** pro/CreatorStyles.tsx

### S029 `pro_vox_flagmap`

![pro_vox_flagmap](img/S029_pro_vox_flagmap.jpg)

- **What it is:** 3D extruded country map in flag stripes + headline stat
- **Use when:** place
- **Code:** pro/VoxStage.tsx

### S069 `cinematic_map`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Board map with routes drawn on the word (official India via make_map.py)
- **Use when:** place
- **Code:** .claude/skills/cinematic-film

### S090 `map_flyover_3d`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** MapLibre 3D flyover with markers and route (dark / voyager / positron)
- **Use when:** place, space, travel
- **Code:** engines/map/render_map.mjs

### S091 `tool_threejs_globe`

_No still yet (rendered by an engine or skill, see code)._

- **What it is:** Real-texture 3D Earth, satellites / orbits, DOM overlays
- **Use when:** space
- **Code:** tools/spacex_space_dc (Three.js)

### S154 `vox_geo_battle_map`

![vox_geo_battle_map](img/S154_vox_geo_battle_map.jpg)

- **What it is:** Johnny Harris Historical Geopolitical Territory & Octagon Medallion Map
- **Use when:** war
- **Code:** templates/VoxGeoOctagonMap.tsx

### S186 `pol_sanctions_embargo`

![pol_sanctions_embargo](img/S186_pol_sanctions_embargo.jpg)

- **What it is:** Geopolitical Sanctions & Chokepoint Embargo Board
- **Use when:** sanctions_ban
- **Code:** templates/PolSanctionsEmbargo.tsx

### S193 `pol_alliance_radar`

![pol_alliance_radar](img/S193_pol_alliance_radar.jpg)

- **What it is:** Global Alliance Bloc Sonar Radar
- **Use when:** deal_summit
- **Code:** templates/PolAllianceRadar.tsx

### S204 `doc_territory_glow_map`

![doc_territory_glow_map](img/S204_doc_territory_glow_map.jpg)

- **What it is:** Ref 83 & Ref 96 — Glowing Regional Territory Map + Optional Circular Portrait Medallion
- **Use when:** place
- **Code:** templates/DocTerritoryGlowMap.tsx

### S210 `pol_state_constituency_map`

![pol_state_constituency_map](img/S210_pol_state_constituency_map.jpg)

- **What it is:** Dark Atmospheric State Constituency Map
- **Use when:** election, place
- **Code:** templates/PolStateConstituencyMap.tsx
