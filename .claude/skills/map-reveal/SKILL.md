---
name: map-reveal
description: Spinning real-satellite globe where countries light up with a glowing wave, a dashed arc links cities and portrait pins (card, circle, hexagon, octagon) pop in next to their city. Free, code only, 9:16 and 16:9. Use when a Short needs "country X and country Y", "this person in this country", a Johnny Harris style map with people, or a country highlight.
---

# Map reveal

Full guide and every option: `tools/map_reveal/README.md`.

1. Copy the closest preset from `tools/map_reveal/presets/` (one country one person, one country two people,
   two countries two people, country focus with no people) and edit countries, places, people and times.
2. Preview: `CHROME_PATH=/usr/bin/google-chrome python3 tools/map_reveal/run.py <cfg>.json --format 9:16 --preview`
   (cloud or CI only). Check the three stills it writes. Then the same without `--preview`.
3. Options you will use most: `spin` (deg/s, 0 = off), `look` (`real` / `grey`), per-country `reveal.style`
   (`wave`, `fade`, `outline`, `instant`), `pin_style`, per-person `at`, `anim` (`pop`, `drop`, `fade`,
   `slide`), `side`, `name`, `focus_dim`. Changing people, timing or styles re-runs only the overlay pass.
4. Put `<name>_credits.txt` (EOX Sentinel-2 CC BY 4.0, photo credits) in the DESCRIPTION.
5. On a hook shot (first 3 s) use `look: real`: the grey look is darker than the channel's bright first frame rule.
6. Never India's borders with this tool (refused in code): official boundary via `scripts/build_india_maps.py`.
