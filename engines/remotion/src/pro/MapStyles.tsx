import React, { useMemo } from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { geoBounds, geoCentroid, geoCircle, geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import { feature, mesh } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import countries50 from "world-atlas/countries-50m.json";
import indiaOfficial from "../data/india_official.json";
import neighboursTrimmed from "../data/neighbours_trimmed.json";
import { TELUGU_FONT_STACK, useLayout } from "../core/layout";
import { ProScene } from "../core/ProScene";
import { useFontsReady } from "../core/fonts";
import { Sticker } from "./EditorialStyles";
import { num, ProTemplateProps, str } from "./shared";

/*
 * pro_map — paper-look animated map (documentary style), drawn as SVG in the browser:
 * no map tiles, no internet, no GPU. Natural Earth 1:50m data from the `world-atlas` package.
 *
 *  camera: [{ lon, lat, zoom, atSec }]   globe (zoom 1) -> country (zoom ~4-8) -> region (zoom ~15)
 *  highlight: [{ country: "Japan" | iso numeric, color?, label? , atSec? }]
 *  pins:   [{ lon, lat, label?, atSec? }]
 *  routes: [{ from:[lon,lat], to:[lon,lat], atSec?, durSec?, color?, label? }]  (glowing arc + arrow)
 *  rings:  [{ lon, lat, km, label?, atSec?, color? }]                       (range circles)
 *  outlines: [{ name, kind: country|state|district|city|area, label?, color?, atSec?, fit?, geometry? }]
 *          the real shape draws itself in, fills with a glow and everything else dims.
 *          scripts/resolve_outlines.py fills in `geometry` for states/districts/cities before render.
 *  kicker?, sticker?, look?: "paper" (default) | "dark"
 *
 * India map rule: Natural Earth draws de-facto lines in Jammu & Kashmir and Ladakh, so India,
 * Pakistan and China are never drawn from it. India uses the official outline (DataMeet, based on
 * Survey of India, CC BY 4.0) and Pakistan/China use shapes with India's territory cut out.
 */

type Topo = Topology<{ countries: GeometryCollection<{ name: string }> }>;
const TOPO = countries50 as unknown as Topo;
const GUARDED = new Set(["356", "586", "156"]); // India, Pakistan, China: drawn from the official / trimmed shapes

const LOOKS = {
  paper: { ocean: "#C9DCD8", land: "#F1E6CF", border: "rgba(90,60,30,0.55)", coast: "rgba(70,50,30,0.7)", grat: "rgba(80,90,90,0.12)", text: "#2B2118", glow: "rgba(255,240,200,0.0)" },
  dark: { ocean: "#0E1724", land: "#22303F", border: "rgba(180,200,220,0.35)", coast: "rgba(200,220,240,0.55)", grat: "rgba(200,220,255,0.07)", text: "#F8FAFC", glow: "rgba(56,189,248,0.35)" },
};

type Cam = { lon: number; lat: number; zoom: number; at: number };
type Feat = GeoJSON.Feature<GeoJSON.Geometry, Record<string, unknown>>;
const INDIA = (indiaOfficial as unknown as GeoJSON.FeatureCollection).features[0] as Feat;
const NEIGHBOURS = (neighboursTrimmed as unknown as GeoJSON.FeatureCollection).features as Feat[];
const SPECIAL: Record<string, Feat | undefined> = {
  "356": INDIA, india: INDIA, bharat: INDIA,
  "586": NEIGHBOURS.find((f) => f.properties?.id === "586"), pakistan: NEIGHBOURS.find((f) => f.properties?.id === "586"),
  "156": NEIGHBOURS.find((f) => f.properties?.id === "156"), china: NEIGHBOURS.find((f) => f.properties?.id === "156"),
};

/** camera that frames a shape: centre of its bounds, zoom so it fills ~`fill` of the screen width */
function fitCam(f: GeoJSON.Feature | GeoJSON.Geometry, at: number, base: number, width: number, height: number, fill = 0.58): Cam {
  const [[x0, y0], [x1, y1]] = geoBounds(f as GeoJSON.Feature);
  const spanX = x1 >= x0 ? x1 - x0 : x1 + 360 - x0;
  const midLat = (y0 + y1) / 2;
  const wDeg = Math.max(0.02, spanX * Math.cos((midLat * Math.PI) / 180));
  const hDeg = Math.max(0.02, y1 - y0);
  const rad = Math.PI / 180;
  const zoom = Math.min((width * fill) / (base * wDeg * rad), (height * 0.5) / (base * hDeg * rad));
  const c = geoCentroid(f as GeoJSON.Feature);
  return { lon: spanX > 300 ? c[0] : x0 + spanX / 2, lat: midLat, zoom: Math.max(0.8, Math.min(zoom, 900)), at };
}

const ease = Easing.bezier(0.45, 0, 0.2, 1);

function camAt(cams: Cam[], t: number): Cam {
  if (cams.length === 1 || t <= cams[0].at) return cams[0];
  for (let i = 1; i < cams.length; i++) {
    const a = cams[i - 1], b = cams[i];
    if (t <= b.at) {
      const k = ease((t - a.at) / Math.max(0.01, b.at - a.at));
      // zoom moves in log space so the fly-in feels even
      const z = Math.exp(Math.log(a.zoom) + (Math.log(b.zoom) - Math.log(a.zoom)) * k);
      return { lon: a.lon + (b.lon - a.lon) * k, lat: a.lat + (b.lat - a.lat) * k, zoom: z, at: t };
    }
  }
  return cams[cams.length - 1];
}

const arr = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? (v.filter((x) => x && typeof x === "object") as Record<string, unknown>[]) : []);
const pt = (v: unknown): [number, number] | null => (Array.isArray(v) && v.length === 2 ? [Number(v[0]), Number(v[1])] : null);

export const ProMap: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const t = frame / fps;
  const look = LOOKS[(str(props, "look") as "paper" | "dark") || "paper"] ?? LOOKS.paper;
  const accent = String(theme.accent ?? "#F5C518");
  const red = String(theme.accent2 ?? "#DC2626");

  const geo = useMemo(() => {
    const all = feature(TOPO, TOPO.objects.countries) as unknown as GeoJSON.FeatureCollection<GeoJSON.Geometry, { name: string }>;
    const borders = mesh(TOPO, TOPO.objects.countries, (a, b) => a !== b && !GUARDED.has(String(a.id)) && !GUARDED.has(String(b.id)));
    const coast = mesh(TOPO, TOPO.objects.countries, (a, b) => a === b);
    const lookup = (key: string): Feat | undefined => {
      const k = key.toLowerCase().trim();
      if (SPECIAL[k]) return SPECIAL[k];
      const f = all.features.find((x) => String(x.id) === key || x.properties?.name?.toLowerCase() === k);
      return f && (SPECIAL[String(f.id)] ?? (f as unknown as Feat));
    };
    return { all, borders, coast, grat: geoGraticule10(), lookup };
  }, []);

  const cx = L.width / 2;
  const cy = L.safe.top + (L.captionBand.top - L.safe.top) * 0.5;
  const base = L.width * 0.44;

  // outlines: real shapes (resolved geometry, or a country by name)
  const outlines = arr(props.outlines).map((o, i) => {
    const g = o.geometry as GeoJSON.Geometry | undefined;
    const f: Feat | undefined = g && typeof g === "object" && "type" in g ? { type: "Feature", properties: {}, geometry: g } : geo.lookup(str(o, "name"));
    return { o, f, at: num(o, "atSec", 0.9 + i * 1.4), i };
  }).filter((x) => x.f) as { o: Record<string, unknown>; f: Feat; at: number; i: number }[];

  const camsRaw = arr(props.camera);
  let cams: Cam[] = camsRaw.map((c) => ({ lon: num(c, "lon", 78), lat: num(c, "lat", 22), zoom: Math.max(0.6, num(c, "zoom", 1)), at: num(c, "atSec", 0) }));
  const fits = outlines.filter((x) => x.o.fit === true || (!camsRaw.length && x.o.fit !== false));
  if (fits.length) {
    // fly from the globe (or the given camera) to each outline, arriving just as it draws in
    const start = cams[0] ?? (() => { const c = geoCentroid(fits[0].f); return { lon: c[0] + 25, lat: Math.max(-40, Math.min(40, c[1] - 8)), zoom: 1, at: 0 }; })();
    const keep = cams.filter((c) => c.at < fits[0].at - 1.2);
    const arrive = fits.map((x, k) => fitCam(x.f, Math.max(0.1, x.at - (k === 0 ? 0.15 : 0.3)), base, L.width, L.height));
    // hold on each place until shortly before the next one, so every outline gets its moment
    const holds = arrive.slice(0, -1).map((c, k) => ({ ...c, at: Math.max(c.at + 0.3, arrive[k + 1].at - 0.95) }));
    cams = [...(keep.length ? keep : [start]), ...arrive, ...holds];
    cams.sort((a, b) => a.at - b.at);
  }
  if (!cams.length) cams = [{ lon: 78, lat: 22, zoom: 1, at: 0 }];
  const cam = camAt(cams, t);
  const pad = 60 * L.u;
  // clipExtent drops everything off-screen: keeps deep zooms (districts, cities) fast on a laptop
  const proj = geoOrthographic().rotate([-cam.lon, -cam.lat]).scale(base * cam.zoom).translate([cx, cy]).clipAngle(90)
    .clipExtent([[-pad, -pad], [L.width + pad, L.height + pad]]).precision(0.6);
  const path = geoPath(proj);
  const visible = (lon: number, lat: number) => geoDistance([lon, lat], [cam.lon, cam.lat]) < Math.PI / 2 - 0.02;

  const drawIn = interpolate(frame, [4, 4 + fps * 1.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fs = L.type.label;

  const hl = arr(props.highlight).map((h) => ({ f: geo.lookup(String(h.country ?? "")), h })).filter((x) => x.f);
  const live = outlines.filter((x) => frame >= (x.at - 0.6) * fps && x.o._context);
  const ctx = live.length ? (live[live.length - 1].o._context as GeoJSON.FeatureCollection) : null;
  const dimTo = num(props, "dim", 0.5);
  const firstOut = outlines.length ? outlines[0].at * fps : 1e6;
  // the newest outline is the focus: only it stays bright, earlier ones fade to a thin line
  const cur = outlines.filter((x) => frame >= x.at * fps).pop();
  const dim = interpolate(frame, [firstOut, firstOut + 14], [0, dimTo], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe}
      background={<AbsoluteFill style={{ background: look === LOOKS.paper ? "#D9CBB0" : "#05080D" }} />}>
      <svg width={L.width} height={L.height} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <filter id="glow" filterUnits="userSpaceOnUse" x={-pad} y={-pad} width={L.width + 2 * pad} height={L.height + 2 * pad}>
            <feGaussianBlur stdDeviation={6 * L.u} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="oglow" filterUnits="userSpaceOnUse" x={-pad} y={-pad} width={L.width + 2 * pad} height={L.height + 2 * pad}>
            <feGaussianBlur stdDeviation={10 * L.u} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <mask id="dimmask" maskUnits="userSpaceOnUse" x={0} y={0} width={L.width} height={L.height}>
            <rect x={0} y={0} width={L.width} height={L.height} fill="#fff" />
            {cur ? <path d={path(cur.f) ?? ""} fill="#000" /> : null}
          </mask>
          <radialGradient id="shade" cx="40%" cy="35%" r="70%">
            <stop offset="60%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(40,20,0,0.35)" />
          </radialGradient>
        </defs>
        {/* sphere + ocean */}
        <path d={path({ type: "Sphere" }) ?? ""} fill={look.ocean} stroke={look.coast} strokeWidth={2 * L.u} />
        <path d={path(geo.grat) ?? ""} fill="none" stroke={look.grat} strokeWidth={1.2 * L.u} />
        {/* land */}
        <path d={path(geo.all) ?? ""} fill={look.land} stroke="none" />
        {/* highlighted countries */}
        {hl.map(({ f, h }, i) => {
          const at = num(h, "atSec", 0.6 + i * 0.4) * fps;
          const o = interpolate(frame, [at, at + 10], [0, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return <path key={i} d={path(f!) ?? ""} fill={str(h, "color") || red} fillOpacity={o} stroke={str(h, "color") || red} strokeWidth={3 * L.u} strokeOpacity={o} />;
        })}
        {/* borders draw themselves in */}
        <path d={path(geo.coast) ?? ""} fill="none" stroke={look.coast} strokeWidth={1.6 * L.u} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - drawIn} />
        <path d={path(geo.borders) ?? ""} fill="none" stroke={look.border} strokeWidth={1.3 * L.u} strokeDasharray={`${6 * L.u} ${4 * L.u}`} opacity={drawIn} />
        {/* India's official outline + Pakistan/China with India's territory cut out */}
        {[INDIA, ...NEIGHBOURS].map((f, i) => (
          <path key={`nb${i}`} d={path(f) ?? ""} fill="none" stroke={look.border} strokeWidth={(i === 0 ? 1.8 : 1.3) * L.u} strokeDasharray={`${6 * L.u} ${4 * L.u}`} opacity={drawIn} />
        ))}
        {/* neighbouring states / districts as faint lines once we are zoomed in */}
        {ctx ? <path d={path(ctx) ?? ""} fill="none" stroke={look.border} strokeWidth={1.1 * L.u} opacity={interpolate(cam.zoom, [3, 6], [0, 0.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /> : null}
        {/* dim everything except the outlined places */}
        {outlines.length ? <rect x={0} y={0} width={L.width} height={L.height} fill="#0B0704" opacity={dim} mask="url(#dimmask)" /> : null}
        {outlines.map(({ o, f, at, i }) => {
          const a = at * fps;
          if (frame < a - 1) return null;
          const c = str(o, "color") || (i === 0 ? accent : red);
          const draw = interpolate(frame, [a, a + fps * 1.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
          const nxt = outlines.find((y) => y.at > at);
          const fade = nxt ? interpolate(frame, [(nxt.at - 1.2) * fps, (nxt.at - 0.4) * fps], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
          const fill = interpolate(frame, [a + fps * 0.6, a + fps * 1.1], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * fade;
          const pulse = 1 + 0.25 * Math.sin(((frame - a) / fps) * Math.PI * 1.2) * (draw >= 1 ? 1 : 0);
          const d = path(f) ?? "";
          if (!d) return null;
          return (
            <g key={`o${i}`} opacity={0.55 + 0.45 * fade}>
              {fill > 0.001 ? <path d={d} fill={c} fillOpacity={fill} stroke="none" /> : null}
              <path d={d} fill="none" stroke={c} strokeWidth={(3 + 4 * fade) * L.u * pulse} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} filter={fade > 0.05 ? "url(#oglow)" : undefined} />
              <path d={d} fill="none" stroke="#FFFDF5" strokeWidth={2 * L.u} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
            </g>
          );
        })}
        {/* range rings */}
        {arr(props.rings).map((r, i) => {
          const at = num(r, "atSec", 0.8) * fps;
          const p = spring({ frame: frame - at, fps, config: { damping: 16 } });
          if (frame < at) return null;
          const deg = (num(r, "km", 500) / 111.32) * p;
          const circle = geoCircle().center([num(r, "lon", 0), num(r, "lat", 0)]).radius(Math.max(0.01, deg))();
          const c = str(r, "color") || red;
          return (
            <g key={`r${i}`}>
              <path d={path(circle) ?? ""} fill={c} fillOpacity={0.14} stroke={c} strokeWidth={4 * L.u} strokeDasharray={`${14 * L.u} ${8 * L.u}`} filter="url(#glow)" />
            </g>
          );
        })}
        {/* routes: glowing great-circle arcs with an arrow head */}
        {arr(props.routes).map((r, i) => {
          const a = pt(r.from), b = pt(r.to);
          if (!a || !b) return null;
          const at = num(r, "atSec", 0.8) * fps, dur = num(r, "durSec", 1.2) * fps;
          const p = interpolate(frame, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
          if (p <= 0) return null;
          const ip = geoInterpolate(a, b);
          const m = 48;
          const coords = Array.from({ length: m + 1 }, (_, k) => ip((k / m) * p));
          const line: GeoJSON.LineString = { type: "LineString", coordinates: coords };
          const head = proj(coords[coords.length - 1]);
          const prev = proj(coords[Math.max(0, coords.length - 3)]);
          const c = str(r, "color") || accent;
          const ang = head && prev ? (Math.atan2(head[1] - prev[1], head[0] - prev[0]) * 180) / Math.PI : 0;
          return (
            <g key={`t${i}`} filter="url(#glow)">
              <path d={path(line) ?? ""} fill="none" stroke={c} strokeWidth={7 * L.u} strokeLinecap="round" />
              {head ? <polygon points={`0,${-14 * L.u} ${30 * L.u},0 0,${14 * L.u}`} fill={c} transform={`translate(${head[0]},${head[1]}) rotate(${ang})`} /> : null}
            </g>
          );
        })}
        <path d={path({ type: "Sphere" }) ?? ""} fill="url(#shade)" stroke="none" />
      </svg>
      {/* pins + labels (HTML, so Telugu shapes correctly) */}
      {arr(props.pins).map((p, i) => {
        const lon = num(p, "lon", 0), lat = num(p, "lat", 0);
        if (!visible(lon, lat)) return null;
        const xy = proj([lon, lat]);
        if (!xy) return null;
        const at = num(p, "atSec", 0.9 + i * 0.35) * fps;
        const s = spring({ frame: frame - at, fps, config: { damping: 9, mass: 0.6 } });
        if (frame < at) return null;
        return (
          <div key={`p${i}`} style={{ position: "absolute", left: xy[0], top: xy[1], transform: `translate(-50%,-100%) scale(${s})`, transformOrigin: "50% 100%", textAlign: "center" }}>
            {str(p, "label") ? (
              <div style={{ fontFamily: TELUGU_FONT_STACK, fontWeight: 900, fontSize: fs, color: "#fff", background: "rgba(20,14,8,0.85)", padding: `${6 * L.u}px ${14 * L.u}px`, borderRadius: 8 * L.u, marginBottom: 8 * L.u, whiteSpace: "nowrap" }}>{str(p, "label")}</div>
            ) : null}
            <div style={{ width: 30 * L.u, height: 30 * L.u, margin: "0 auto", borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", background: red, border: `${4 * L.u}px solid #fff`, boxShadow: `0 0 ${18 * L.u}px ${red}` }} />
          </div>
        );
      })}
      {/* ring + highlight labels */}
      {[...arr(props.rings), ...hl.map((x) => { const c = geoCentroid(x.f!); return { ...x.h, lon: c[0], lat: c[1], km: 0 }; }),
        ...outlines.map((x) => { const c = geoCentroid(x.f); return { label: str(x.o, "label"), atSec: x.at + 0.35, lon: num(x.o, "labelLon", c[0]), lat: num(x.o, "labelLat", c[1]), km: 0 }; })].map((r, i) => {
        const label = str(r, "label");
        if (!label) return null;
        const lon = num(r, "lon", 0), lat = num(r, "lat", 0) - num(r, "km", 0) / 111.32;
        if (!visible(lon, lat)) return null;
        const xy = proj([lon, lat]);
        if (!xy) return null;
        return (
          <div key={`l${i}`} style={{ position: "absolute", left: xy[0], top: xy[1] + 10 * L.u, transform: "translateX(-50%)" }}>
            <Sticker text={label} at={num(r, "atSec", 0.8) * fps + 10} rotate={0} size={fs} />
          </div>
        );
      })}
      {/* paper texture over everything for the hand-made look */}
      {look === LOOKS.paper ? <Img src={staticFile("images/paper_texture.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "multiply", opacity: 0.35 }} /> : null}
      <div style={{ position: "absolute", left: L.safe.left, top: L.safe.top - 10 * L.u }}>
        <Sticker text={str(props, "kicker")} bg={red} color="#fff" at={2} rotate={0} size={L.type.label} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: L.captionBand.top - 150 * L.u, textAlign: "center" }}>
        <Sticker text={str(props, "sticker")} at={Math.round(fps * 0.8)} rotate={-2} />
      </div>
    </ProScene>
  );
};
