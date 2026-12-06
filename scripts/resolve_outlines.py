#!/usr/bin/env python3
"""Fill in real outline shapes for pro_map scenes (country, state, district, city, area).

pro_map scenes can ask for outlines by name:

  "outlines": [{"name": "Telangana", "kind": "state", "label": "తెలంగాణ", "atSec": 0.8},
               {"name": "Hyderabad", "kind": "district", "state": "Telangana", "atSec": 2.4},
               {"name": "Gachibowli", "kind": "area", "near": "Hyderabad"}]

Where the shapes come from:
  * India, its states and districts: bundled DataMeet India files (official Survey of India
    outline incl. J&K and Ladakh; districts are 2011 Census boundaries).
  * Countries: drawn by the template from Natural Earth (world-atlas). India / Pakistan / China
    always use the official India outline and the trimmed neighbour shapes.
  * Cities, areas, new districts, anything else: OpenStreetMap via Nominatim, looked up once on
    this computer (1 request a second), then cached in assets/maps/osm/.

Writes the shapes into the scene props and adds the data credits to credits.txt.

  python scripts/resolve_outlines.py --storyboard out/storyboard.resolved.json --credits out/credits.txt
"""
import argparse, json, re, time, unicodedata, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MAPS = ROOT / "assets" / "maps"
OSM_CACHE = MAPS / "osm"
# Nominatim asks for an identifying User-Agent; keep it generic (no personal details).
UA = "video-map-outline-resolver/1.0 (offline cache, 1 req/s)"

CREDIT_INDIA = "India boundaries: DataMeet India community, based on Survey of India (CC BY 4.0)"
CREDIT_OSM = "Map data © OpenStreetMap contributors (ODbL)"
CREDIT_NE = "Natural Earth (public domain)"

_cache: dict[str, dict] = {}


def load(name):
    if name not in _cache:
        _cache[name] = json.loads((MAPS / name).read_text(encoding="utf-8"))
    return _cache[name]


def norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", str(s)).lower().replace("&", "and")
    s = re.sub(r"\(.*?\)|\b(district|state|city|ut|union territory|nct of)\b", " ", s)
    return re.sub(r"[^a-z0-9]+", "", s)


ALIASES = {"bengaluru": "bangalore", "rangareddi": "rangareddy", "mahabubnagar": "mahbubnagar", "leh": "leh", "ladakh": "ladakh",
           "orissa": "odisha", "pondicherry": "puducherry", "bombay": "mumbai", "gurgaon": "gurugram",
           "kashmir": "jammuandkashmir", "jandk": "jammuandkashmir", "andaman": "andamanandnicobar"}


def find(features, name, state=None):
    want = ALIASES.get(norm(name), norm(name))
    hits = [f for f in features if norm(f["properties"]["name"]) == want]
    if not hits:
        hits = [f for f in features if want and (norm(f["properties"]["name"]).startswith(want) or want.startswith(norm(f["properties"]["name"])))]
    if state and len(hits) > 1:
        st = norm(state)
        hits = [f for f in hits if norm(f["properties"].get("state", "")) == st] or hits
    return hits[0] if hits else None


def ring_points(geom):
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"] if geom["type"] == "MultiPolygon" else []
    return [poly[0] for poly in polys if poly]


def inside(lon, lat, geom) -> bool:
    for ring in ring_points(geom):
        hit = False
        for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
            if (y1 > lat) != (y2 > lat) and lon < (x2 - x1) * (lat - y1) / ((y2 - y1) or 1e-12) + x1:
                hit = not hit
        if hit:
            return True
    return False


def bbox(geom):
    pts = [p for ring in ring_points(geom) for p in ring]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


def near(target, feats, grow=1.2):
    """Only the neighbours that can be on screen while zoomed on `target` (keeps the file small)."""
    x0, y0, x1, y1 = bbox(target)
    dx, dy = (x1 - x0) * grow + 0.3, (y1 - y0) * grow + 0.3
    out = []
    for f in feats:
        a0, b0, a1, b1 = bbox(f["geometry"])
        if a1 >= x0 - dx and a0 <= x1 + dx and b1 >= y0 - dy and b0 <= y1 + dy:
            out.append({"type": "Feature", "properties": {}, "geometry": f["geometry"]})
    return out


def rnd(geom):
    def r(c):
        return [round(c[0], 4), round(c[1], 4)] if isinstance(c[0], (int, float)) else [r(x) for x in c]
    return {"type": geom["type"], "coordinates": r(geom["coordinates"])}


def clockwise(geom):
    """d3-geo wants exterior rings clockwise; OSM/GeoJSON gives counter-clockwise."""
    def area(ring):
        return sum((x2 - x1) * (y2 + y1) for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]))
    def fix(poly):
        out = []
        for i, ring in enumerate(poly):
            cw = area(ring) > 0
            out.append(ring if cw == (i == 0) else ring[::-1])
        return out
    if geom["type"] == "Polygon":
        return {"type": "Polygon", "coordinates": fix(geom["coordinates"])}
    if geom["type"] == "MultiPolygon":
        return {"type": "MultiPolygon", "coordinates": [fix(p) for p in geom["coordinates"]]}
    return geom


_last = [0.0]


def nominatim(query: str):
    slug = re.sub(r"[^a-z0-9]+", "-", query.lower()).strip("-")[:80] or "place"
    f = OSM_CACHE / f"{slug}.json"
    if f.exists():
        return json.loads(f.read_text(encoding="utf-8"))
    wait = 1.1 - (time.time() - _last[0])
    if wait > 0:
        time.sleep(wait)
    q = urllib.parse.urlencode({"q": query, "format": "jsonv2", "polygon_geojson": 1, "polygon_threshold": 0.002,
                                "limit": 3, "addressdetails": 1})
    req = urllib.request.Request(f"https://nominatim.openstreetmap.org/search?{q}", headers={"User-Agent": UA, "Accept-Language": "en"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            res = json.loads(r.read().decode("utf-8"))
    except Exception as exc:  # offline, blocked, rate limited
        print(f"[outlines] OpenStreetMap lookup failed for '{query}': {exc}")
        return None
    finally:
        _last[0] = time.time()
    best = next((x for x in res if x.get("geojson", {}).get("type") in {"Polygon", "MultiPolygon"}), None)
    if not best:
        print(f"[outlines] OpenStreetMap has no outline for '{query}'")
        return None
    out = {"name": best.get("name") or query, "display": best.get("display_name", ""),
           "country": (best.get("address") or {}).get("country_code", ""),
           "lon": float(best["lon"]), "lat": float(best["lat"]), "geometry": rnd(clockwise(best["geojson"]))}
    OSM_CACHE.mkdir(parents=True, exist_ok=True)
    f.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return out


def resolve(o: dict, credits: set):
    """Returns (geometry or None, context FeatureCollection or None, note)."""
    name, kind = str(o.get("name", "")).strip(), str(o.get("kind", "")).lower()
    if not name or o.get("geometry"):
        return o.get("geometry"), None, "given"
    if kind in {"", "country"}:
        if norm(name) in {"india", "bharat"}:
            credits.add(CREDIT_INDIA)
            return None, None, "india"  # template uses the bundled official outline
        if kind == "country":
            credits.add(CREDIT_NE)
            return None, None, "country"
    states = load("india_states.json")["features"]
    dists = load("india_districts_2011.json")["features"]
    if kind in {"state", ""}:
        f = find(states, name)
        if f:
            credits.add(CREDIT_INDIA)
            ctx = near(f["geometry"], [s for s in states if s is not f])
            return f["geometry"], {"type": "FeatureCollection", "features": ctx}, f"India state: {f['properties']['name']}"
    if kind in {"district", ""}:
        f = find(dists, name, o.get("state"))
        if f and not o.get("osm"):
            credits.add(CREDIT_INDIA)
            st = f["properties"].get("state")
            ctx = near(f["geometry"], [d for d in dists if d is not f], grow=2.5)
            return f["geometry"], {"type": "FeatureCollection", "features": ctx}, f"India district (2011 boundary): {f['properties']['name']}, {st}"
    if not kind:
        credits.add(CREDIT_NE)
        return None, None, "country"
    # city / area / anything else: OpenStreetMap
    q = ", ".join(str(x) for x in [name, o.get("near"), o.get("state"), o.get("countryName")] if x)
    hit = nominatim(q)
    if not hit:
        return None, None, "not found"
    india = load("india_official.json")["features"][0]["geometry"]
    if hit["country"] in {"pk", "cn"} and inside(hit["lon"], hit["lat"], india):
        print(f"[outlines] skipped '{q}': OSM places it in {hit['country'].upper()}, but it is inside India's official boundary")
        return None, None, "skipped (boundary rule)"
    credits.add(CREDIT_OSM)
    return hit["geometry"], None, f"OpenStreetMap: {hit['display'][:80]}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--storyboard", required=True)
    ap.add_argument("--credits", default="")
    a = ap.parse_args()
    p = Path(a.storyboard)
    sb = json.loads(p.read_text(encoding="utf-8"))
    credits: set = set()
    n = 0
    for sc in sb.get("scenes", []):
        props = sc.get("props") or {}
        if sc.get("type") != "pro_map":
            continue
        credits.add(CREDIT_NE)
        outs = props.get("outlines") or []
        for o in outs:
            if not isinstance(o, dict):
                continue
            geom, ctx, note = resolve(o, credits)
            if geom is not None:
                o["geometry"] = geom
            if ctx and o.get("context", True):
                o["_context"] = ctx  # faint neighbouring states / districts while this one is on screen
            n += 1
            print(f"[outlines] {sc.get('id')}: {o.get('name')} -> {note}")
    p.write_text(json.dumps(sb, ensure_ascii=False, indent=1 if n else 2), encoding="utf-8")
    if a.credits and credits:
        cp = Path(a.credits)
        old = cp.read_text(encoding="utf-8") if cp.exists() else ""
        add = [c for c in sorted(credits) if c not in old]
        if add:
            cp.write_text(old.rstrip("\n") + ("\n\n" if old else "") + "Map data\n" + "\n".join(add) + "\n", encoding="utf-8")
    print(f"[outlines] {n} outline(s) resolved")


if __name__ == "__main__":
    main()
