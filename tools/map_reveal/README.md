# Map reveal (spinning satellite globe, country colours, people pins)

A free, code-only version of the documentary map shot: a real satellite globe turning very slowly, countries
lighting up one by one with a glowing wave, a dashed arc between cities, and portrait pins (photo cards,
circles, hexagons, octagons) right next to their city. Works for 9:16 Shorts and 16:9.

Tested 19 Dec 2026 on the cloud container: France + Italy, 16:9 and 9:16, 6 s at 30 fps. About 2 s per frame
at full quality (6-8 min per clip, plus 3-20 min for the first tile download), about 1 s per frame in
`--preview`. Cloud or CI only, never the 8 GB laptop (AGENTS.md).

```bash
cd tools/map_reveal && npm install && cd ../..        # once (maplibre-gl, world-atlas, playwright)
npx playwright install chromium                       # once on CI; on the cloud box set CHROME_PATH=/usr/bin/google-chrome
python3 tools/map_reveal/run.py tools/map_reveal/presets/two_countries_two_people.json --format 9:16 --preview
python3 tools/map_reveal/run.py tools/map_reveal/presets/two_countries_two_people.json --format 16:9
python3 tools/map_reveal/run.py single_country_single_person --preview   # a bare preset name works too
python3 tools/map_reveal/run.py my_shot.json --set spin=1.2 --set pin_style=hexagon --set look=grey
```

Output: `out/map_reveal/<name>/<name>.mp4`, three stills next to it and `<name>_credits.txt` (put the
credits in the DESCRIPTION). The globe frames are cached under `out/map_reveal/_frames/<hash>`: changing
people, timing, labels, pin style, reveal style or sound only re-runs `compose.py` (seconds). Changing the
camera, spin, look, format or countries re-renders the map.

## How it works

1. `render_map.mjs` renders the globe with MapLibre GL in headless Chrome (Sentinel-2 cloudless imagery,
   AWS terrain for 3D relief and hillshade, Natural Earth borders) and, for every frame, records the exact
   screen position of every place, country label anchor and country border point.
2. `compose.py` draws the country colours, people, arcs, dots and labels on those exact positions with
   sub-pixel placement, so nothing shakes or drifts while the globe spins, then writes the MP4 with a
   synthesised sound bed (`sfx.py`).
3. `pins.py` builds the portrait pins from any photo or rembg cut-out.

## Presets (`presets/`)

| Preset | What it shows |
| --- | --- |
| `single_country_single_person` | France lights up from Paris, one card (de Gaulle) pops in next to Paris, rest of the map dimmed a little. |
| `single_country_two_people` | USA lights up, Altman (San Francisco) and Musk (Austin) drop in as circle pins, arc between them. Colour cut-outs. |
| `two_countries_two_people` | The blueprint shot: France then Italy, arc Paris to Rome, de Gaulle and Einaudi cards. |
| `country_focus_no_people` | Germany, grey map, no spin but a slow orbit, outline-then-fill reveal, strong focus dim, solid arc Munich to Berlin. |

Copy a preset and change it. Every time below is in seconds from the start of the clip.

## Config reference

Top level (map pass):

| Key | Default | Meaning |
| --- | --- | --- |
| `format` | `"9:16"` | `"9:16"` (1080x1920) or `"16:9"` (1920x1080). |
| `duration`, `fps` | `6`, `30` | Clip length. |
| `look` | `"real"` | `"real"` (muted natural colour) or `"grey"` (desaturated documentary look). |
| `projection` | `"globe"` | `"globe"` (curved Earth, thin blue atmosphere, navy space with faint stars) or `"mercator"` (flat). |
| `spin` | `0.6` | Globe spin in degrees of longitude per second. `0` off, `0.3` barely moving, `1.5` clear drift, negative = other way. |
| `orbit` | `0` | Camera turns around the view in degrees per second (combine with or instead of spin). |
| `camera` | auto | `{"center": [lng, lat], "zoom": z, "pitch": 45, "bearing": 0, "zoom_offset": 0}`. Leave out center/zoom to fit everything automatically. |
| `intro_zoom`, `intro_settle` | `1.08`, `2` | Opening camera release (scale to 1.0 over N seconds). |
| `terrain` | `1.5` | 3D relief exaggeration (`0` flat). |
| `graticule`, `borders` | `0.10`, `0.45` | Opacity of lat/long grid and country borders. |

Countries (`countries: [...]`):

| Key | Meaning |
| --- | --- |
| `name` | Natural Earth English name (`"France"`, `"United States of America"`; `USA`, `UK`, `UAE` also work). India is refused (official boundary rule). |
| `color` | Fill colour (hex). The outline, glow and hatch are derived from it. |
| `label` | Text on the country (default the name in capitals), `false` for none. |
| `label_at`, `label_angle` | Label position `[lng, lat]` (default: centre of the mainland) and angle (`"auto"` follows long countries like Italy or Chile). |
| `reveal` | `{"style": "wave" \| "fade" \| "outline" \| "instant", "at": s, "dur": s, "from": "<place>"}`. `wave` = glowing wave spreading out from a place; `outline` = border draws first, then the fill. |

Top-level shortcuts: `reveal_style`, `reveal_start` (0.3), `reveal_dur` (0.8), `reveal_stagger` (0.45).

Places (`places: [...]`): `name`, `at` `[lng, lat]`, `country` (dot colour), `dot` (true), `dot_at` (0),
`label` (true, false or custom text), `label_side` (`auto`, `below`, `above`, `left`, `right`). With `auto`, the name picks a side that stays on screen and clear of portraits and country names; a name above or below a dot near the frame edge slides inward.

People (`people: [...]`), as many per country or place as you like:

| Key | Meaning |
| --- | --- |
| `photo` | Photo or rembg cut-out PNG (path from the repo root). Cut-outs sit on a dark tinted backdrop. |
| `place` | Place name the card sits next to. |
| `side` | `auto` (default: picks the free side, avoiding the screen edge, other cards, dots and labels) or `tl`, `tr`, `bl`, `br`, `above`, `below`, `left`, `right`. |
| `at`, `anim`, `anim_dur` | Entrance time, `pop` (overshoot), `drop` (falls and bounces), `fade` or `slide`, and its length (0.35). |
| `style`, `size` | `card`, `circle`, `hexagon`, `octagon`, `rounded`; size multiplier (1.0). |
| `name` | Optional name tag under the picture (`"DE GAULLE"`). |
| `crop`, `focus`, `bw` | Crop box in source pixels, fit focus `[x, y]` (0.5, 0.3), black and white (true). |
| `credit` | Goes into `<name>_credits.txt`. |

Top-level shortcuts: `pin_style` (`card`), `pin_size` (px, 300 vertical / 215 wide), `pin_gap`,
`people_anim` (`pop`), `people_stagger` (0.15).

Arcs (`arcs: [...]`): `from`, `to` (place names), `at`, `dur`, `style` (`dashed` or `solid`), `bulge` (0.22),
`color`.

Editorial: `labels: {"countries_at": s, "places_at": s, "scale": 1.0}`, `focus_dim` (0-0.6, darkens
everything outside the highlighted countries after they light up), `focus_at`, `vignette` (0.16),
`sound: {"enabled": true, "swell": true, "hum": true, "thumps": true}` (one sub-thump per person
touch-down, one soft paper swell on the opening; no sound on every change).

When a time is left out, the timeline is automatic: country reveals staggered from 0.3 s, arcs after the
reveals, people after the arcs, names after the people.

## Channel rules

- Frame 1 is the plain natural-colour globe (bright, no black, no fade). If the hook needs the payoff on
  frame 1, start the first reveal at `0` with `"style": "instant"`.
- Real photos only (Commons with a licence, or our rembg cut-outs), credits in the DESCRIPTION.
- Never India's borders from this tool (refused in code). Use `scripts/build_india_maps.py`.
- Imagery credit (CC BY 4.0) must be in the DESCRIPTION: copy `<name>_credits.txt`.
