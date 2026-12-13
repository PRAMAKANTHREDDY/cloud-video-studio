"""India map check (raised 3 times: AI/UBI 11 Dec, AI awareness intro 13 Dec twice).

Natural Earth / world-atlas India stops at the Line of Control: Gilgit-Baltistan, Aksai Chin and
part of Ladakh are missing, and Pakistan / China polygons are drawn over them. India's official
boundary (assets/maps/india_official.json, Survey of India) includes all of them.

Checks any GeoJSON / TopoJSON (or a list of [lon, lat] rings) used in a video:
  1. every feature named India contains the probe points below (official boundary, not world-atlas)
  2. no OTHER feature (Pakistan, China, ...) covers any probe point (map drawn over J&K / Ladakh)
  3. overlays (routes, labels, pins given as [lon, lat]) never enter the protected J&K + Ladakh box
  4. a projected map (map_<name>.json from cinematic-film make_map.py) keeps India taller than wide
     (the flat projection in the awareness intro squashed the north so J&K "looked incomplete")
Standard library only.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Iterable

from . import Finding, err, info, warn

# [lon, lat] points that are inside India's official boundary and outside the Natural Earth one
PROBES = {
    "Gilgit (Gilgit-Baltistan)": (74.31, 35.92),
    "Skardu (Gilgit-Baltistan)": (75.63, 35.30),
    "Aksai Chin": (79.30, 35.20),
    "Muzaffarabad (PoK)": (73.47, 34.37),
    "Leh (Ladakh)": (77.58, 34.16),
    "Siachen": (77.10, 35.40),
}
# no route / label / arrow may be drawn inside this box (lon_min, lat_min, lon_max, lat_max)
PROTECTED_BOX = (72.5, 32.4, 80.4, 37.1)
INDIA_NAMES = {"india", "republic of india", "bharat", "ind", "356"}


def _point_in_ring(x: float, y: float, ring: list) -> bool:
    inside = False
    n = len(ring)
    j = n - 1
    for i in range(n):
        xi, yi = ring[i][0], ring[i][1]
        xj, yj = ring[j][0], ring[j][1]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / ((yj - yi) or 1e-12) + xi:
            inside = not inside
        j = i
    return inside


def _point_in_polygon(x: float, y: float, poly: list) -> bool:
    if not poly or not _point_in_ring(x, y, poly[0]):
        return False
    return not any(_point_in_ring(x, y, hole) for hole in poly[1:])


def _polys(geom: dict) -> list:
    t = (geom or {}).get("type")
    if t == "Polygon":
        return [geom["coordinates"]]
    if t == "MultiPolygon":
        return list(geom["coordinates"])
    if t == "GeometryCollection":
        return [p for g in geom.get("geometries", []) for p in _polys(g)]
    return []


def contains(geom: dict, lon: float, lat: float) -> bool:
    return any(_point_in_polygon(lon, lat, p) for p in _polys(geom))


def _topo_to_features(topo: dict) -> list[dict]:
    """Minimal TopoJSON decoder (quantized or not) for Polygon / MultiPolygon objects."""
    tr = topo.get("transform")
    arcs_out = []
    for arc in topo.get("arcs", []):
        pts, x, y = [], 0, 0
        for p in arc:
            if tr:
                x, y = x + p[0], y + p[1]
                pts.append([x * tr["scale"][0] + tr["translate"][0], y * tr["scale"][1] + tr["translate"][1]])
            else:
                pts.append([p[0], p[1]])
        arcs_out.append(pts)

    def ring(idx: list[int]) -> list:
        out: list = []
        for a in idx:
            seq = arcs_out[a] if a >= 0 else arcs_out[~a][::-1]
            out.extend(seq if not out else seq[1:])
        return out

    feats = []
    for obj in topo.get("objects", {}).values():
        geoms = obj.get("geometries", [obj])
        for g in geoms:
            if g.get("type") == "Polygon":
                geom = {"type": "Polygon", "coordinates": [ring(r) for r in g["arcs"]]}
            elif g.get("type") == "MultiPolygon":
                geom = {"type": "MultiPolygon", "coordinates": [[ring(r) for r in p] for p in g["arcs"]]}
            else:
                continue
            feats.append({"properties": dict(g.get("properties") or {}, id=g.get("id")), "geometry": geom})
    return feats


def load_features(path: str | Path) -> list[dict]:
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    if data.get("type") == "Topology":
        return _topo_to_features(data)
    if data.get("type") == "FeatureCollection":
        return list(data.get("features", []))
    if data.get("type") == "Feature":
        return [data]
    return []


def _name(props: dict | None) -> str:
    props = props or {}
    for k in ("name", "NAME", "ADMIN", "name_en", "NAME_EN", "id"):
        if props.get(k) not in (None, ""):
            return str(props[k])
    return ""


def is_india(props: dict | None) -> bool:
    return _name(props).strip().lower() in INDIA_NAMES


def check_features(feats: list[dict], label: str, require_india: bool = False) -> list[Finding]:
    out: list[Finding] = []
    india = [f for f in feats if is_india(f.get("properties"))]
    if not india:
        if require_india:
            out.append(err("india_map", f"{label}: no feature named India"))
        return out
    for f in india:
        missing = [n for n, (lo, la) in PROBES.items() if not contains(f.get("geometry"), lo, la)]
        if missing:
            out.append(err("india_map", f"{label}: India outline is NOT the official boundary, it leaves out "
                                        f"{', '.join(missing)}. Use assets/maps/india_official.json (world-atlas / Natural Earth India is banned)"))
    for f in feats:
        if is_india(f.get("properties")):
            continue
        covered = [n for n, (lo, la) in PROBES.items() if contains(f.get("geometry"), lo, la)]
        if covered:
            out.append(err("india_map", f"{label}: '{_name(f.get('properties')) or 'a neighbour'}' is drawn over Indian territory "
                                        f"({', '.join(covered)}). Use assets/maps/neighbours_trimmed.json for Pakistan / China"))
    if not out:
        out.append(info("india_map", f"{label}: India = official boundary, nothing drawn over J&K / Ladakh"))
    return out


def check_overlays(points: Iterable[Iterable[float]], label: str) -> list[Finding]:
    x0, y0, x1, y1 = PROTECTED_BOX
    bad = [p for p in points if x0 <= p[0] <= x1 and y0 <= p[1] <= y1]
    if bad:
        return [err("india_map", f"{label}: {len(bad)} route / label / pin point(s) inside J&K + Ladakh "
                                 f"(first at lon {bad[0][0]}, lat {bad[0][1]}). Nothing may be drawn over the north; route lines go out to sea")]
    return []


def check_projected(data: dict, label: str) -> list[Finding]:
    """cinematic-film make_map.py output: {"regions": [{"name", "rings": [[[x, y], ...]]}], ...} or similar."""
    regions = data.get("regions") or {}
    if isinstance(regions, dict):  # cinematic-film make_map.py: {"regions": {name: [rings]}, "neighbors": {...}}
        regions = [{"name": n, "rings": r} for n, r in list(regions.items()) + list((data.get("neighbors") or {}).items())]
    for r in regions:
        if not is_india(r):
            continue
        pts = [p for ring in r.get("rings", []) for p in ring]
        if not pts:
            continue
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        w, h = max(xs) - min(xs), max(ys) - min(ys)
        if w and h / w < 0.95:
            return [err("india_map", f"{label}: projected India is squashed (height/width {h / w:.2f}, need >= 0.95). "
                                     "Use albers or mercator centred on India, never plain equirect on a wide frame")]
    return []


def check_map_entry(entry: dict | str, base: Path) -> list[Finding]:
    if isinstance(entry, str):
        entry = {"file": entry}
    p = (base / entry["file"]) if not Path(entry["file"]).is_absolute() else Path(entry["file"])
    if not p.exists():
        return [err("india_map", f"map file not found: {p}")]
    data = json.loads(p.read_text(encoding="utf-8"))
    out: list[Finding] = []
    if data.get("type") in ("Topology", "FeatureCollection", "Feature"):
        out += check_features(load_features(p), p.name, require_india=bool(entry.get("shows_india", True)))
    else:
        out += check_projected(data, p.name)
    out += check_overlays(entry.get("overlays", []), p.name)
    return out
