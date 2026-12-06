#!/usr/bin/env python3
"""Build the small bundled India map files used by pro_map outlines.

Run once (already done; the outputs are committed in assets/maps/). Only needed again
if you want to refresh the data.

Sources (DataMeet India community, https://github.com/datameet/maps, CC BY 4.0):
  india-composite.geojson        India's official outline (Survey of India, incl. J&K + Ladakh)
  States/Admin2.shp              36 current states and UTs (incl. Telangana, Ladakh)
  Districts/Census_2011/2011_Dist.shp   641 districts, 2011 Census boundaries

  python scripts/build_india_maps.py --composite india-composite.geojson \
      --states Admin2.shp --districts 2011_Dist.shp [--neighbours pk_cn.geojson]

Needs: pip install pyshp shapely
"""
import argparse, json, re
from pathlib import Path

import shapefile
from shapely.geometry import shape, mapping
from shapely.geometry.polygon import orient
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "maps"

# 2011 Census still lists these under Andhra Pradesh; they are Telangana since 2014.
TELANGANA_2011 = {"Adilabad", "Hyderabad", "Karimnagar", "Khammam", "Mahbubnagar", "Medak",
                  "Nalgonda", "Nizamabad", "Rangareddy", "Warangal"}
# 2011 J&K districts that are now Ladakh UT.
LADAKH_2011 = {"Leh (ladakh)", "Leh (Ladakh)", "Kargil", "Leh"}
STATE_FIX = {"Arunanchal Pradesh": "Arunachal Pradesh", "Andaman & Nicobar Island": "Andaman & Nicobar",
             "NCT of Delhi": "Delhi"}




def rings(geom, tol):
    from shapely.geometry import MultiPolygon
    x0, y0, x1, y1 = geom.bounds
    tol = min(tol, max(0.0006, max(x1 - x0, y1 - y0) / 180))  # small places keep their detail
    g = geom.buffer(0).simplify(tol, preserve_topology=True)
    polys = [g] if g.geom_type == "Polygon" else [p for p in getattr(g, "geoms", []) if p.geom_type == "Polygon"]
    if not polys:  # tiny islands can vanish when simplified; keep them unsimplified
        polys = [p for p in ([geom] if geom.geom_type == "Polygon" else list(geom.geoms))]
    big = max(p.area for p in polys)
    polys = [orient(p, sign=-1.0) for p in polys if p.area > (tol * 2) ** 2 or p.area == big]
    if not polys:
        return None
    out = mapping(polys[0] if len(polys) == 1 else MultiPolygon(polys))
    return json.loads(json.dumps(out), parse_float=lambda s: round(float(s), 3))


def feat(name, geom, tol, **props):
    gj = rings(geom, tol)
    return None if gj is None else {"type": "Feature", "properties": {"name": name, **props}, "geometry": gj}


def write(name, feats):
    OUT.mkdir(parents=True, exist_ok=True)
    fc = {"type": "FeatureCollection",
          "credit": "India boundaries: DataMeet India community (CC BY 4.0), based on Survey of India",
          "features": [f for f in feats if f]}
    p = OUT / name
    p.write_text(json.dumps(fc, separators=(",", ":"), ensure_ascii=False), encoding="utf-8")
    print(f"{p.relative_to(ROOT)}: {len(fc['features'])} shapes, {p.stat().st_size // 1024} KB")
    if name in {"india_official.json", "neighbours_trimmed.json"}:  # small ones are bundled into the template
        src = ROOT / "engines" / "remotion" / "src" / "data" / name
        src.parent.mkdir(parents=True, exist_ok=True)
        src.write_bytes(p.read_bytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--composite", required=True)
    ap.add_argument("--states", required=True)
    ap.add_argument("--districts", required=True)
    ap.add_argument("--neighbours", help="Pakistan + China GeoJSON taken from world-atlas countries-50m")
    a = ap.parse_args()

    comp = json.loads(Path(a.composite).read_text(encoding="utf-8"))
    india = unary_union([shape(f["geometry"]) for f in comp["features"]])
    write("india_official.json", [feat("India", india, 0.02)])

    if a.neighbours:
        # Natural Earth draws de-facto lines through J&K and Ladakh. Cut India's official
        # territory out of Pakistan and China so their shapes never overlap it.
        nb = json.loads(Path(a.neighbours).read_text(encoding="utf-8"))
        cut = india.buffer(0.01)
        write("neighbours_trimmed.json", [feat(f["properties"]["name"], shape(f["geometry"]).buffer(0).difference(cut), 0.02, id=str(f["id"]))
                                          for f in nb["features"]])

    st = shapefile.Reader(a.states)
    write("india_states.json", [feat(STATE_FIX.get(r.record["ST_NM"], r.record["ST_NM"]), shape(r.shape.__geo_interface__), 0.012)
                                for r in st.iterShapeRecords()])

    ds = shapefile.Reader(a.districts)
    out = []
    for r in ds.iterShapeRecords():
        d, s = r.record["DISTRICT"].strip(), STATE_FIX.get(r.record["ST_NM"], r.record["ST_NM"])
        if s == "Andhra Pradesh" and d in TELANGANA_2011:
            s = "Telangana"
        if s == "Jammu & Kashmir" and d in LADAKH_2011:
            s = "Ladakh"
        out.append(feat(d, shape(r.shape.__geo_interface__), 0.006, state=s))
    write("india_districts_2011.json", out)


if __name__ == "__main__":
    main()
