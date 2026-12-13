import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import countries50 from "world-atlas/countries-50m.json";
import indiaOfficial from "../data/india_official.json";
import neighboursTrimmed from "../data/neighbours_trimmed.json";
import { useLayout } from "../core/layout";
import { resolveAsset } from "../core/Media";
import { EASE_OUT } from "../core/motion";
import { list, move, num, objs, ProTemplateProps, str } from "./shared";
import { clamp, obj, SANS, sp, Stage } from "./StudioStyles";
import { CornerCounter, DeskBg, DISPLAY, Footnote, INK } from "./VoxDesk";

/*
 * Vox stage presets (Dec 2026), grey-paper look from "I Made Vox-Style Motion Graphics Using Only Claude Code &
 * Remotion" (YouTube). Works with your own transparent PNG cut-outs (props.image) or, with none, original
 * illustrated stand-ins, so no stock photos are needed.
 *
 *  pro_vox_stage    a landmark sits low in frame; people rise from behind it one after another, left then right,
 *                   each with an orange offset sticker outline; comic speech bubbles pop; optional halftone sea
 *                   with a hero (ship) and a stat tag
 *  pro_vox_flagmap  bold headline over a 3D extruded country map filled with flag stripes, sub-stat below,
 *                   optional cut-outs either side
 * Both default to paper "grey" (orange edge bars + an orange progress bar along the bottom edge).
 */

const ORANGE = "#F26A1B";
/** Sticker outline that follows the PNG alpha: an orange offset copy plus a thin white edge. */
const stickerFilter = (u: number, off = 10) =>
  `drop-shadow(${2 * u}px 0 0 #FFF) drop-shadow(-${2 * u}px 0 0 #FFF) drop-shadow(0 ${2 * u}px 0 #FFF) drop-shadow(-${off * u}px ${-off * 0.4 * u}px 0 ${ORANGE}) drop-shadow(0 ${14 * u}px ${18 * u}px rgba(0,0,0,0.25))`;

/** Illustrated stand-in person (suit, tie or hard hat), greyscale like a halftone cut-out. */
const Figure: React.FC<{ kind: string; flip?: boolean }> = ({ kind, flip }) => (
  <svg viewBox="0 0 200 260" width="100%" style={{ transform: flip ? "scaleX(-1)" : undefined, display: "block" }}>
    <path d="M20 260 Q22 170 70 150 L130 150 Q178 170 180 260 Z" fill={kind === "worker" ? "#6E7378" : "#2E3135"} />
    {kind === "worker" ? <path d="M70 150 L130 150 L124 260 L76 260 Z" fill="#E86A1C" opacity="0.85" /> : <path d="M88 150 L100 200 L112 150 Z" fill="#F2F2F2" />}
    {kind !== "worker" ? <path d="M96 160 L104 160 L106 215 L100 225 L94 215 Z" fill="#8A1E1E" /> : null}
    <rect x="86" y="118" width="28" height="36" rx="10" fill="#B8B2AA" />
    <ellipse cx="100" cy="88" rx="40" ry="48" fill="#C9C2B8" />
    {kind === "worker" ? <path d="M56 78 Q100 22 144 78 Z" fill="#F4F4F2" stroke="#9A9A9A" strokeWidth="3" /> : <path d="M60 70 Q70 36 100 38 Q134 38 142 72 Q128 54 100 56 Q74 56 60 70 Z" fill="#3A3734" />}
    <ellipse cx="84" cy="92" rx="4" ry="3" fill="#3A3734" /><ellipse cx="116" cy="92" rx="4" ry="3" fill="#3A3734" />
    <path d="M88 116 Q100 122 112 116" stroke="#6B5F55" strokeWidth="3" fill="none" strokeLinecap="round" />
  </svg>
);

/** Generic illustrated landmarks (no real building). */
const Landmark: React.FC<{ kind: string }> = ({ kind }) => {
  if (kind === "gate") {
    return (
      <svg viewBox="0 0 600 260" width="100%" style={{ display: "block" }}>
        <rect x="40" y="170" width="520" height="90" fill="#B23A2E" />
        {[0, 1, 2].map((i) => <path key={i} d={`M${150 + i * 120} 260 V215 Q${190 + i * 120} 185 ${230 + i * 120} 215 V260 Z`} fill="#5B1E18" />)}
        <rect x="60" y="150" width="480" height="24" fill="#D9A441" />
        <path d="M20 150 Q300 92 580 150 Z" fill="#7D2A22" />
        <rect x="150" y="100" width="300" height="50" fill="#B23A2E" />
        <path d="M110 104 Q300 40 490 104 Z" fill="#7D2A22" />
        {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={160 + i * 24} y="110" width="8" height="40" fill="#5B1E18" />)}
      </svg>
    );
  }
  if (kind === "datacenter") {
    return (
      <svg viewBox="0 0 600 260" width="100%" style={{ display: "block" }}>
        <rect x="30" y="90" width="540" height="170" fill="#C9CDD2" />
        <rect x="30" y="80" width="540" height="16" fill="#9EA4AB" />
        {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={60 + i * 86} y="40" width="50" height="42" fill="#7D848C" />)}
        {Array.from({ length: 4 }).map((_, r) => Array.from({ length: 14 }).map((__, c) => <rect key={`${r}-${c}`} x={50 + c * 37} y={110 + r * 34} width="26" height="18" fill={(r + c) % 5 ? "#5D646E" : "#3DDC97"} />))}
      </svg>
    );
  }
  // default: columned civic building (generic, white)
  return (
    <svg viewBox="0 0 600 260" width="100%" style={{ display: "block" }}>
      <rect x="20" y="140" width="560" height="120" fill="#F3F1EC" />
      <rect x="20" y="130" width="560" height="12" fill="#D6D2CA" />
      <path d="M190 132 L300 70 L410 132 Z" fill="#ECE9E2" stroke="#C9C4BA" strokeWidth="3" />
      {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={205 + i * 30} y="138" width="12" height="90" fill="#FFFFFF" stroke="#CFCAC0" strokeWidth="2" />)}
      {Array.from({ length: 2 }).map((_, s) => Array.from({ length: 4 }).map((__, i) => <rect key={`${s}-${i}`} x={(s ? 430 : 40) + i * 36} y="160" width="20" height="30" fill="#8C97A6" />))}
      <rect x="296" y="30" width="3" height="42" fill="#555" /><rect x="299" y="30" width="22" height="13" fill={ORANGE} />
      <rect x="20" y="228" width="560" height="32" fill="#E4E0D8" />
    </svg>
  );
};

/** Halftone-ish sea band (procedural, no photo): layered dark waves with dot texture and moving swell. */
const Sea: React.FC<{ top: number }> = ({ top }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const h = L.height - top;
  const wave = (i: number) => {
    const pts: string[] = [];
    for (let x = 0; x <= L.width + 40; x += 30 * L.u) pts.push(`${x},${top + i * h * 0.18 + Math.sin(x / (120 * L.u) + frame / 14 + i) * 8 * L.u}`);
    return `M0,${L.height} L${pts.join(" L")} L${L.width},${L.height} Z`;
  };
  return (
    <AbsoluteFill>
      <svg width={L.width} height={L.height} style={{ position: "absolute" }}>
        {["#6C7680", "#4F5963", "#39424B", "#2A3138"].map((c, i) => <path key={i} d={wave(i)} fill={c} />)}
      </svg>
      <AbsoluteFill style={{ top, backgroundImage: `radial-gradient(#FFFFFF33 ${1.6 * L.u}px, transparent 0)`, backgroundSize: `${9 * L.u}px ${9 * L.u}px`, mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

const Ship: React.FC = () => (
  <svg viewBox="0 0 600 140" width="100%" style={{ display: "block" }}>
    <path d="M10 70 L590 70 L560 130 L40 130 Z" fill="#23272B" />
    <rect x="10" y="64" width="580" height="8" fill="#4B5157" />
    {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={70 + i * 44} y="52" width="36" height="12" fill="#3A3F45" />)}
    <rect x="470" y="14" width="70" height="52" fill="#D8D8D4" /><rect x="478" y="22" width="54" height="8" fill="#23272B" />
    <rect x="512" y="0" width="12" height="16" fill="#23272B" />
  </svg>
);

/** Comic speech bubble with tail; pops in. */
const Bubble: React.FC<{ text: string; at: number; side: "left" | "right" }> = ({ text, at, side }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const p = sp(frame, fps, at, { damping: 10, mass: 0.5, stiffness: 220 });
  if (frame < at) return null;
  return (
    <div style={{ position: "relative", transform: `scale(${p}) rotate(${side === "left" ? -4 : 4}deg)`, transformOrigin: side === "left" ? "80% 100%" : "20% 100%", background: "#FFFFFF", border: `${4 * L.u}px solid ${INK}`, borderRadius: 999, padding: `${14 * L.u}px ${26 * L.u}px`, fontFamily: "'Permanent Marker', 'Anton', sans-serif", fontSize: L.type.label, color: INK, textAlign: "center", lineHeight: 1.1, maxWidth: (L.isVertical ? 380 : 360) * L.u, boxShadow: `${5 * L.u}px ${5 * L.u}px 0 ${INK}` }}>
      {text}
      <div style={{ position: "absolute", bottom: -22 * L.u, [side === "left" ? "right" : "left"]: 40 * L.u, width: 0, height: 0, borderLeft: `${14 * L.u}px solid transparent`, borderRight: `${14 * L.u}px solid transparent`, borderTop: `${24 * L.u}px solid ${INK}` }} />
    </div>
  );
};

/** Big pop-in stat tag with an icon box (like "$116 per barrel"). */
const StatTag: React.FC<{ t: Record<string, unknown>; x: number; y: number; fps: number }> = ({ t, x, y, fps }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const at = Math.round(num(t, "atSec", 0.9) * fps);
  const p = sp(frame, fps, at, { damping: 11, mass: 0.6, stiffness: 200 });
  if (!str(t, "text") || frame < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${p})`, transformOrigin: "left center", display: "flex", alignItems: "center", gap: 14 * L.u }}>
      <div style={{ width: L.type.h1 * 0.7, height: L.type.h1 * 0.95, background: ORANGE, borderRadius: 6 * L.u, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontSize: L.type.label, color: "#FFF" }}>{str(t, "icon", "◆")}</div>
      <div>
        <div style={{ fontFamily: DISPLAY, fontSize: L.type.h1, color: INK, lineHeight: 0.95 }}>{str(t, "text")}</div>
        {str(t, "sub") ? <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: L.type.min * 0.8, color: INK, letterSpacing: "0.12em", textTransform: "uppercase" }}>{str(t, "sub")}</div> : null}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------------------------------------
 * pro_vox_stage
 * props: landmark ("civic" | "gate" | "datacenter" | "none") or landmarkImage (PNG), sea? (bool), hero? ("ship" | image path),
 *        people[] { image?, kind? ("suit" | "worker"), side ("left" | "right"), atSec?, bubble? }, tag? { text, sub, icon, atSec },
 *        title?, paper? ("grey" default), corner?, source?
 * ---------------------------------------------------------------------------------------------- */
export const ProVoxStage: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const V = L.isVertical;
  const paperGrey = str(props, "paper", "grey") === "grey";
  const sea = props.sea === true;
  const lmKind = str(props, "landmark", sea ? "none" : "civic");
  const lmImg = resolveAsset(props.landmarkImage);
  const people = objs(props, "people").slice(0, 4);
  const lmW = V ? L.width * 0.95 : L.width * 0.56;
  const lmBottom = V ? L.safe.bottom - 40 * L.u : L.height - 10 * L.u;
  const lmP = sp(frame, fps, 0, { damping: 18, mass: 0.9, stiffness: 120 });
  const personW = (V ? 400 : 360) * L.u;
  const title = str(props, "title");

  return (
    <Stage bg={<DeskBg grey={paperGrey} />} move={move(props, "push_in")} debugSafe={debugSafe}>
      {title ? <div style={{ position: "absolute", left: L.safe.left, right: L.width - L.safe.right, top: L.safe.top + 20 * L.u, textAlign: "center", fontFamily: DISPLAY, fontSize: L.type.h1, color: INK, lineHeight: 1, opacity: sp(frame, fps, 0) }}>{title}</div> : null}
      {sea ? <Sea top={V ? L.height * 0.58 : L.height * 0.68} /> : null}
      {/* people sit BEHIND the landmark and rise up from it, one after another */}
      {people.map((pp, i) => {
        const side = str(pp, "side", i % 2 ? "right" : "left");
        const at = Math.round(num(pp, "atSec", 0.35 + i * 0.45) * fps);
        const p = sp(frame, fps, at, { damping: 15, mass: 0.8, stiffness: 140 });
        const img = resolveAsset(pp.image);
        const x = side === "left" ? L.width / 2 - lmW * (V ? 0.42 : 0.4) : L.width / 2 + lmW * (V ? 0.42 : 0.4) - personW;
        const restTop = lmBottom - lmW * 0.43 - personW * 1.05;
        const bubble = str(pp, "bubble");
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x, top: restTop + (1 - p) * personW * 1.1, width: personW, filter: stickerFilter(L.u), opacity: frame >= at ? 1 : 0 }}>
              {img ? <Img src={img} style={{ width: "100%", display: "block" }} /> : <Figure kind={str(pp, "kind", "suit")} flip={side === "right"} />}
            </div>
            {bubble ? (
              <div style={{ position: "absolute", left: side === "left" ? x - 40 * L.u : x + personW * 0.35, top: restTop - L.type.label * 2.6 }}>
                <Bubble text={bubble} at={at + Math.round(fps * 0.5)} side={side === "left" ? "left" : "right"} />
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
      {lmKind !== "none" || lmImg ? (
        <div style={{ position: "absolute", left: L.width / 2 - lmW / 2, width: lmW, top: lmBottom - lmW * 0.43, transform: `translateY(${(1 - lmP) * 120 * L.u}px)`, filter: `drop-shadow(0 ${10 * L.u}px ${14 * L.u}px rgba(0,0,0,0.2))` }}>
          {lmImg ? <Img src={lmImg} style={{ width: "100%", display: "block" }} /> : <Landmark kind={lmKind} />}
        </div>
      ) : null}
      {sea ? (
        <div style={{ position: "absolute", left: L.width * (V ? 0.05 : 0.12) + interpolate(frame, [0, L.durationInFrames], [0, 40 * L.u]), width: V ? L.width * 0.85 : L.width * 0.55, top: (V ? L.height * 0.58 : L.height * 0.68) - (V ? L.width * 0.85 : L.width * 0.55) * 0.2, transform: `rotate(${Math.sin(frame / 18) * 0.8}deg)` }}>
          {/\.(png|webp|jpe?g|svg)$/i.test(str(props, "hero")) ? <Img src={resolveAsset(props.hero)} style={{ width: "100%" }} /> : <Ship />}
        </div>
      ) : null}
      <StatTag t={obj(props, "tag")} x={V ? L.safe.left + 40 * L.u : L.width * 0.62} y={V ? L.height * 0.3 : L.height * 0.25} fps={fps} />
      <Footnote text={str(props, "source")} />
      <CornerCounter c={obj(props, "corner")} />
    </Stage>
  );
};

/* ------------------------------------------------------------------------------------------------
 * pro_vox_flagmap
 * props: country ("India" default, or any world-atlas name), stripes[] (flag colours top to bottom; default by country),
 *        headline (big, e.g. "$39 TRILLION"), sub? (e.g. "Interest: $1 trillion"), depth? (extrusion, 18),
 *        people[] { image?, kind?, side } (optional cut-outs either side), paper?, corner?, source?
 * ---------------------------------------------------------------------------------------------- */
type Topo = Topology<{ countries: GeometryCollection<{ name: string }> }>;
const TOPO = countries50 as unknown as Topo;
const INDIA = (indiaOfficial as unknown as GeoJSON.FeatureCollection).features[0];
const FLAG: Record<string, string[]> = {
  india: ["#FF9933", "#FFFFFF", "#138808"],
  "united states of america": ["#B22234", "#FFFFFF", "#B22234", "#FFFFFF", "#B22234", "#FFFFFF", "#B22234"],
  china: ["#DE2910", "#DE2910"],
  japan: ["#FFFFFF", "#FFFFFF"],
  russia: ["#FFFFFF", "#0039A6", "#D52B1E"],
  germany: ["#000000", "#DD0000", "#FFCE00"],
};
function countryFeature(name: string): GeoJSON.Feature | undefined {
  const n = name.toLowerCase();
  if (n === "india" || n === "bharat") return INDIA as GeoJSON.Feature;
  // Pakistan / China from world-atlas include Gilgit-Baltistan, PoK and Aksai Chin: always use the trimmed shapes
  const trimmed = (neighboursTrimmed as unknown as GeoJSON.FeatureCollection).features.find((x) => String((x.properties as Record<string, unknown>)?.name ?? "").toLowerCase() === n);
  if (trimmed) return trimmed;
  const fc = feature(TOPO, TOPO.objects.countries) as unknown as GeoJSON.FeatureCollection;
  return fc.features.find((f) => String((f.properties as Record<string, unknown>)?.name ?? "").toLowerCase() === (n === "usa" || n === "us" ? "united states of america" : n));
}

export const ProVoxFlagmap: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const V = L.isVertical;
  const country = str(props, "country", "India");
  const f = React.useMemo(() => countryFeature(country), [country]);
  const stripes = list(props, "stripes").length ? list(props, "stripes") : FLAG[country.toLowerCase()] ?? FLAG[(country.toLowerCase() === "usa" ? "united states of america" : "")] ?? ["#2563EB", "#FFFFFF"];
  const mapW = V ? L.width * 0.86 : L.width * 0.5;
  const mapH = V ? L.height * 0.3 : L.height * 0.5;
  const depth = num(props, "depth", 18) * L.u;
  const proj = React.useMemo(() => (f ? geoMercator().fitSize([mapW, mapH], f as GeoJSON.Feature) : null), [f, mapW, mapH]);
  const d = f && proj ? geoPath(proj)(f as GeoJSON.Feature) ?? "" : "";
  const p = sp(frame, fps, 6, { damping: 16, mass: 0.8, stiffness: 130 });
  const ext = interpolate(frame, [10, 26], [0, 1], { ...clamp, easing: EASE_OUT });
  const hp = sp(frame, fps, 0);
  const sub = str(props, "sub");
  const sP = sp(frame, fps, 22);
  const mapTop = V ? L.height * 0.33 : L.height * 0.27;
  const people = objs(props, "people").slice(0, 2);
  const personW = (V ? 330 : 300) * L.u;
  const id = `fm${country.replace(/\W/g, "")}`;
  return (
    <Stage bg={<DeskBg grey={str(props, "paper", "grey") === "grey"} />} move={move(props, "push_in")} debugSafe={debugSafe}>
      {people.map((pp, i) => {
        const side = str(pp, "side", i ? "right" : "left");
        const at = Math.round(num(pp, "atSec", 0.5 + i * 0.35) * fps);
        const q = sp(frame, fps, at, { damping: 15, mass: 0.8, stiffness: 140 });
        const img = resolveAsset(pp.image);
        const x = side === "left" ? (V ? L.safe.left - 30 * L.u : L.width * 0.12) : (V ? L.safe.right - personW + 30 * L.u : L.width * 0.88 - personW);
        return (
          <div key={i} style={{ position: "absolute", left: x + (1 - q) * (side === "left" ? -1 : 1) * personW, bottom: V ? L.height - L.safe.bottom : 0, width: personW, filter: stickerFilter(L.u), opacity: frame >= at ? 1 : 0 }}>
            {img ? <Img src={img} style={{ width: "100%", display: "block" }} /> : <Figure kind={str(pp, "kind", "worker")} flip={side === "right"} />}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: mapTop - L.type.display * 1.15, textAlign: "center", fontFamily: DISPLAY, fontSize: L.type.display * (V ? 0.9 : 0.85), color: INK, lineHeight: 1, transform: `translateY(${(1 - hp) * -40 * L.u}px)`, opacity: hp }}>{str(props, "headline", "$39 TRILLION")}</div>
      {d ? (
        <svg width={mapW + depth} height={mapH + depth} style={{ position: "absolute", left: (L.width - mapW) / 2, top: mapTop, overflow: "visible", transform: `scale(${0.7 + p * 0.3}) rotate(${(1 - p) * -6}deg)`, opacity: Math.min(1, p * 1.6), filter: `drop-shadow(0 ${24 * L.u}px ${22 * L.u}px rgba(0,0,0,0.25))` }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              {stripes.map((c, i) => [<stop key={`a${i}`} offset={i / stripes.length} stopColor={c} />, <stop key={`b${i}`} offset={(i + 1) / stripes.length} stopColor={c} />])}
            </linearGradient>
          </defs>
          {/* extrusion: stacked darker copies */}
          {Array.from({ length: 10 }).map((_, k) => <path key={k} d={d} fill="#4A4A48" transform={`translate(${(depth * ext * (10 - k)) / 10 * 0.6}, ${(depth * ext * (10 - k)) / 10})`} />)}
          <path d={d} fill={`url(#${id})`} stroke="#FFFFFF" strokeWidth={2 * L.u} />
        </svg>
      ) : null}
      {sub ? <div style={{ position: "absolute", left: 0, right: 0, top: mapTop + mapH + depth + 30 * L.u, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: L.type.body, color: INK, opacity: sP, transform: `translateY(${(1 - sP) * 20 * L.u}px)` }}>{sub}</div> : null}
      <Footnote text={str(props, "source")} />
      <CornerCounter c={obj(props, "corner")} />
    </Stage>
  );
};
