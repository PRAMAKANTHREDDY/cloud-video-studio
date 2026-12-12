import React, { useMemo } from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { geoMercator, geoPath } from "d3-geo";
import indiaStates from "../../../../assets/maps/india_states.json";
import { TELUGU_FONT_STACK, TELUGU_LINE_HEIGHT, useLayout } from "../core/layout";
import { isVideo, resolveAsset, SmartMedia } from "../core/Media";
import { EASE_IN_OUT, EASE_OUT, enter } from "../core/motion";
import { ProScene } from "../core/ProScene";
import { useFontsReady } from "../core/fonts";
import { list, num, objs, ProTemplateProps, str } from "./shared";

/*
 * Creator-style templates (Dec 2026, round 1 + 2 of the look-dev in previews/).
 * Rules every one of these follows, on the channel owner's request:
 *  - real footage/photos FILL the frame (never a floating card on a blurred copy of itself)
 *  - no subtitles, no stickers, no colour tint (SceneRouter skips the mood grade for these types)
 *  - text is a designed element: one short line, big, placed where the picture is quiet
 *  - motion is purposeful (marker sweeps, a map zoom, a count-up), not a constant Ken Burns
 */

const RED = "#E62429";
const YELLOW = "#FFD600";
const INK = "#181614";
const CREAM = "#ECE2CC";
const DISPLAY = "'Anton', 'Oswald', 'Noto Sans Telugu', sans-serif";
const TYPEWRITER = "'Special Elite', 'Noto Sans Telugu', monospace";
const MARKER = "'Permanent Marker', 'Noto Sans Telugu', sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const sec = (p: Record<string, unknown>, k: string, d: number, fps: number) => Math.round(num(p, k, d) * fps);
const srcOf = (p: Record<string, unknown>) => str(p, "media") || str(p, "video") || str(p, "image");

/** Full-frame footage. Stills get a very slow push (so the frame is never frozen), clips play. */
const Footage: React.FC<{ src: string; focusX?: number; focusY?: number; push?: number; startSec?: number; style?: React.CSSProperties }> = ({ src, focusX = 50, focusY = 40, push = 0.5, startSec = 0, style }) => (
  <AbsoluteFill style={style}>
    <SmartMedia src={src} fit="crop" move="push_in" intensity={push} darken={0} focusX={focusX} focusY={focusY} startSec={startSec} />
  </AbsoluteFill>
);

/** A lens-like fall-off to black at the top or bottom so text reads. Not a colour tint. */
const Shade: React.FC<{ side: "top" | "bottom"; reach?: number; strength?: number }> = ({ side, reach = 45, strength = 0.85 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `linear-gradient(${side === "top" ? "180deg" : "0deg"}, rgba(0,0,0,${strength}) 0%, rgba(0,0,0,${strength * 0.5}) ${reach * 0.5}%, rgba(0,0,0,0) ${reach}%)`,
    }}
  />
);

/** Deterministic jagged edge for torn paper (clip-path polygon). */
function tornClip(seed: number, edges: "tb" | "t" | "b", depthPx: number): string {
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const steps = 48;
  const top: string[] = [];
  const bot: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * 100;
    top.push(`${x}% ${edges.includes("t") ? (rnd() * depthPx).toFixed(1) : 0}px`);
    bot.push(`${100 - x}% calc(100% - ${edges.includes("b") ? (rnd() * depthPx).toFixed(1) : 0}px)`);
  }
  return `polygon(${[...top, ...bot].join(", ")})`;
}

/** Hand-drawn marker ellipse that draws itself (two loose passes). */
const MarkerEllipse: React.FC<{ w: number; h: number; progress: number; color?: string; stroke?: number }> = ({ w, h, progress, color = RED, stroke = 10 }) => {
  const paths = [0, 1].map((pass) => {
    const pts: string[] = [];
    const j = 1 + pass * 0.04;
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2.15 - 0.4 + pass * 0.3;
      const wob = 1 + Math.sin(i * 1.7 + pass) * 0.015;
      pts.push(`${(w / 2 + (w / 2) * j * wob * Math.cos(a)).toFixed(1)},${(h / 2 + (h / 2) * j * wob * Math.sin(a)).toFixed(1)}`);
    }
    return `M${pts.join(" L")}`;
  });
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={color} strokeWidth={stroke - i * 3} strokeLinecap="round" strokeLinejoin="round" pathLength={1}
          strokeDasharray={1} strokeDashoffset={1 - Math.max(0, Math.min(1, progress * 1.15 - i * 0.15))} />
      ))}
    </svg>
  );
};

const BigText: React.FC<{ text: string; size: number; color?: string; font?: string; stroke?: number; style?: React.CSSProperties }> = ({ text, size, color = "#fff", font = TELUGU_FONT_STACK, stroke = 0, style }) => (
  <div
    style={{
      fontFamily: font,
      fontWeight: 900,
      fontSize: size,
      lineHeight: TELUGU_LINE_HEIGHT,
      color,
      WebkitTextStroke: stroke ? `${stroke}px #000` : undefined,
      paintOrder: "stroke fill",
      textShadow: `0 ${size * 0.04}px ${size * 0.18}px rgba(0,0,0,0.7)`,
      whiteSpace: "pre-wrap",
      ...style,
    }}
  >
    {text}
  </div>
);

/** Slam-in: big scale down to 1 with a snappy spring. */
const slam = (frame: number, fps: number, at: number, from = 1.7) => {
  const p = enter(frame - at, fps, 0, true);
  return { opacity: Math.min(1, p * 2), transform: `scale(${interpolate(p, [0, 1], [from, 1])})` };
};

/* ─────────────────────────────────────── 1. pro_cold_open (MrBeast hook) */
/** props: image|video, title, title2 (accent line), tag, focusY, scale (1), skipIntroSec */
export const ProColdOpen: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const size = L.type.display * 1.1 * num(props, "scale", 1); // scale: shrink long titles so they fit the width
  const t2 = str(props, "title2");
  const underline = interpolate(frame, [fps * 0.45, fps * 0.7], [0, 1], { ...clamp, easing: EASE_OUT });
  const tag = str(props, "tag");
  return (
    <ProScene theme={theme} move="none" flash debugSafe={debugSafe}
      background={<><Footage src={srcOf(props)} focusY={num(props, "focusY", 25)} push={1.1} /><Shade side="top" reach={50} /></>}>
      <div style={{ position: "absolute", left: L.safe.left, right: L.width - L.safe.right, top: L.headlineZone.top, textAlign: "center" }}>
        <div style={slam(frame, fps, 0)}><BigText text={str(props, "title")} size={size} stroke={10 * L.u} /></div>
        {t2 ? <div style={slam(frame, fps, Math.round(fps * 0.22))}><BigText text={t2} size={size} color={YELLOW} stroke={10 * L.u} /></div> : null}
        <div style={{ height: 16 * L.u, background: RED, width: `${underline * 70}%`, margin: `${10 * L.u}px auto 0`, transform: "rotate(-1.5deg)" }} />
      </div>
      {tag ? (
        <div style={{ position: "absolute", left: L.safe.left, top: L.headlineZone.top + size * 3.1, ...slam(frame, fps, Math.round(fps * 0.6), 1.4),
          background: RED, color: "#fff", fontFamily: "'Oswald', " + TELUGU_FONT_STACK, fontWeight: 700, fontSize: L.type.label * 1.1, padding: `${8 * L.u}px ${22 * L.u}px`, transformOrigin: "left center" }}>
          {tag}
        </div>
      ) : null}
    </ProScene>
  );
};

/* ─────────────────────────────────────── 2. pro_proof_headline (Dhruv Rathee) */
/** props: image|video (background), kicker, section, headline, highlight (phrase), circle (phrase), body, note */
export const ProProofHeadline: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const headline = str(props, "headline");
  const hl = str(props, "highlight");
  const circ = str(props, "circle");
  const inP = enter(frame, fps, Math.round(fps * 0.15), false);
  const sweep = interpolate(frame, [fps * 0.75, fps * 1.25], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const circleP = interpolate(frame, [fps * 1.35, fps * 1.85], [0, 1], clamp);
  const hSize = L.type.h2 * 0.95;

  // split the headline into plain / highlighted / circled runs
  const runs: { t: string; kind: "plain" | "hl" | "circ" }[] = [];
  let rest = headline;
  while (rest) {
    const iH = hl ? rest.indexOf(hl) : -1;
    const iC = circ ? rest.indexOf(circ) : -1;
    const cands = [iH >= 0 ? { i: iH, t: hl, k: "hl" as const } : null, iC >= 0 ? { i: iC, t: circ, k: "circ" as const } : null].filter(Boolean) as { i: number; t: string; k: "hl" | "circ" }[];
    if (!cands.length) { runs.push({ t: rest, kind: "plain" }); break; }
    const c = cands.sort((a, b) => a.i - b.i)[0];
    if (c.i > 0) runs.push({ t: rest.slice(0, c.i), kind: "plain" });
    runs.push({ t: c.t, kind: c.k });
    rest = rest.slice(c.i + c.t.length);
  }

  return (
    <ProScene theme={theme} move="none" debugSafe={debugSafe}
      background={<Footage src={srcOf(props)} push={0.6} style={{ filter: "brightness(0.72)" }} />}>
      <div style={{ position: "absolute", left: L.safe.left, top: L.headlineZone.top + 20 * L.u, opacity: enter(frame, fps, 0) }}>
        <BigText text={str(props, "kicker")} size={L.type.h1 * 0.9} />
      </div>
      <div
        style={{
          position: "absolute", left: -20 * L.u, right: -20 * L.u, top: L.height * 0.3,
          transform: `translateY(${(1 - inP) * L.height * 0.5}px) rotate(${interpolate(inP, [0, 1], [-6, -2.2])}deg)`,
        }}
      >
        <div style={{ position: "absolute", inset: 0, transform: `translate(${8 * L.u}px, ${22 * L.u}px)`, background: "rgba(0,0,0,0.45)", clipPath: tornClip(9, "tb", 26 * L.u) }} />
        <div style={{ position: "relative", background: "#F6F3EC", clipPath: tornClip(9, "tb", 26 * L.u), padding: `${70 * L.u}px ${90 * L.u}px ${80 * L.u}px` }}>
          <div style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 700, fontSize: L.type.min * 0.85, color: "#962020", letterSpacing: "0.06em" }}>{str(props, "section")}</div>
          <div style={{ height: 3 * L.u, background: "#222", margin: `${14 * L.u}px 0 ${24 * L.u}px` }} />
          <div style={{ fontFamily: "'Noto Serif', Georgia, 'Noto Sans Telugu', serif", fontWeight: 800, fontSize: hSize, lineHeight: 1.22, color: INK }}>
            {runs.map((r, i) =>
              r.kind === "plain" ? <span key={i}>{r.t}</span> : r.kind === "hl" ? (
                <span key={i} style={{ backgroundImage: `linear-gradient(${YELLOW}, ${YELLOW})`, backgroundRepeat: "no-repeat", backgroundSize: `${sweep * 100}% 88%`, backgroundPosition: "0 70%", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", padding: `0 ${6 * L.u}px` }}>{r.t}</span>
              ) : (
                <span key={i} style={{ position: "relative", display: "inline-block" }}>
                  {r.t}
                  <span style={{ position: "absolute", left: -24 * L.u, top: -12 * L.u, right: -24 * L.u, bottom: -14 * L.u }}>
                    <MarkerEllipseFill progress={circleP} stroke={9 * L.u} />
                  </span>
                </span>
              ),
            )}
          </div>
          {str(props, "body") ? <div style={{ fontFamily: TELUGU_FONT_STACK, fontWeight: 600, fontSize: L.type.min, color: "#555", marginTop: 26 * L.u, lineHeight: 1.3 }}>{str(props, "body")}</div> : null}
          {str(props, "note") ? <div style={{ fontFamily: TELUGU_FONT_STACK, fontWeight: 700, fontSize: L.type.min * 0.7, color: "#999", marginTop: 12 * L.u }}>{str(props, "note")}</div> : null}
        </div>
      </div>
    </ProScene>
  );
};

/** Hand-drawn ellipse that stretches to fill its (positioned) parent box; no measuring needed. */
const MarkerEllipseFill: React.FC<{ progress: number; stroke: number; color?: string }> = ({ progress, stroke, color = RED }) => {
  const paths = [0, 1].map((pass) => {
    const pts: string[] = [];
    const j = 1 + pass * 0.04;
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2.15 - 0.4 + pass * 0.3;
      const wob = 1 + Math.sin(i * 1.7 + pass) * 0.015;
      pts.push(`${(50 + 50 * j * wob * Math.cos(a)).toFixed(2)},${(50 + 50 * j * wob * Math.sin(a)).toFixed(2)}`);
    }
    return `M${pts.join(" L")}`;
  });
  return (
    // dash animation is unreliable with non-scaling strokes, so the marker "draws" with a sweeping clip
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none",
      clipPath: `inset(-20% ${(1 - Math.max(0, Math.min(1, progress))) * 120 - 20}% -20% -20%)` }}>
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={color} strokeWidth={stroke - i * 3} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
};

/* ─────────────────────────────────────── 3. pro_atlas_zoom (Johnny Harris) */
type StateFeat = GeoJSON.Feature<GeoJSON.Geometry, { name: string }>;
const STATES = (indiaStates as unknown as GeoJSON.FeatureCollection).features as StateFeat[];

/** Cream paper with the repo's paper texture multiplied over it. */
const Paper: React.FC = () => (
  <AbsoluteFill style={{ background: CREAM }}>
    <Img src={staticFile("images/paper_texture.png")} style={{ width: "100%", height: "100%", objectFit: "cover", mixBlendMode: "multiply", opacity: 0.55 }} />
  </AbsoluteFill>
);

/** props: states[] (filled), focus[] (states the camera ends on; default = states), pin{lon,lat,label,sub},
 *  labels[{name,lon,lat}], title, subtitle, zoomSec */
export const ProAtlasZoom: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const hiNames = list(props, "states");
  const focusNames = list(props, "focus").length ? list(props, "focus") : hiNames;
  const pin = (props.pin ?? null) as { lon?: number; lat?: number; label?: string; sub?: string } | null;
  const panelH = 440 * L.u;
  const mapH = L.height - panelH;
  const zoomP = interpolate(frame, [fps * 0.1, sec(props, "zoomSec", 1.8, fps)], [0, 1], { ...clamp, easing: EASE_IN_OUT });

  const project = useMemo(() => {
    const all: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: STATES };
    const foc: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: STATES.filter((f) => focusNames.includes(f.properties.name)) };
    const pad = 90 * L.u;
    const a = geoMercator().fitExtent([[pad, pad], [L.width - pad, mapH - pad]], all);
    const b = geoMercator().fitExtent([[pad * 2.2, pad * 2.4], [L.width - pad * 2.2, mapH - pad * 1.6]], foc.features.length ? foc : all);
    return { a: { s: a.scale(), t: a.translate() }, b: { s: b.scale(), t: b.translate() } };
  }, [L.width, L.u, mapH, focusNames.join("|")]);
  // interpolate the camera: scale in log space so the zoom feels even
  const s = Math.exp(interpolate(zoomP, [0, 1], [Math.log(project.a.s), Math.log(project.b.s)]));
  const proj0 = geoMercator().scale(project.a.s).translate(project.a.t);
  const proj1 = geoMercator().scale(project.b.s).translate(project.b.t);
  // keep the focus centre moving on a straight line between the two framings
  const c0 = proj0.invert!([L.width / 2, mapH / 2])!;
  const c1 = proj1.invert!([L.width / 2, mapH / 2])!;
  const c = [interpolate(zoomP, [0, 1], [c0[0], c1[0]]), interpolate(zoomP, [0, 1], [c0[1], c1[1]])] as [number, number];
  const proj = geoMercator().scale(s).center(c).translate([L.width / 2, mapH / 2]);
  const path = geoPath(proj);
  const fillP = interpolate(frame, [fps * 1.2, fps * 1.7], [0, 1], clamp);
  const pinXY = pin && Number.isFinite(pin.lon) && Number.isFinite(pin.lat) ? proj([Number(pin.lon), Number(pin.lat)]) : null;
  const pinP = enter(frame, fps, Math.round(fps * 1.7));
  const ring = (frame / fps) % 1.4;
  const labels = objs(props, "labels");

  return (
    <ProScene theme={theme} move="none" debugSafe={debugSafe} background={<Paper />}>
      <svg width={L.width} height={mapH} style={{ position: "absolute", left: 0, top: 0 }}>
        {STATES.map((f, i) => {
          const hi = hiNames.indexOf(f.properties.name);
          const fill = hi === 0 ? `rgba(184,58,44,${0.95 * fillP})` : hi > 0 ? `rgba(206,140,108,${0.95 * fillP})` : "none";
          return <path key={i} d={path(f) ?? ""} fill={fill} stroke="#342C26" strokeWidth={4 * L.u} strokeLinejoin="round" />;
        })}
        {labels.map((lb, i) => {
          const xy = proj([Number(lb.lon), Number(lb.lat)]);
          if (!xy) return null;
          return <text key={i} x={xy[0]} y={xy[1]} textAnchor="middle" style={{ fontFamily: TYPEWRITER, fontSize: 44 * L.u, fill: String(lb.color ?? "#342C26"), opacity: fillP }}>{String(lb.name ?? "")}</text>;
        })}
        {pinXY ? (
          <g opacity={pinP}>
            {[0, 0.45, 0.9].map((o) => {
              const t = ((ring + o) % 1.4) / 1.4;
              return <circle key={o} cx={pinXY[0]} cy={pinXY[1]} r={(30 + 130 * t) * L.u} fill="none" stroke="#FFF5E6" strokeWidth={4 * L.u} opacity={1 - t} />;
            })}
            <circle cx={pinXY[0]} cy={pinXY[1]} r={18 * L.u} fill="#FFF5E6" stroke={INK} strokeWidth={6 * L.u} />
            <text x={pinXY[0]} y={pinXY[1] + 200 * L.u} textAnchor="middle" style={{ fontFamily: TYPEWRITER, fontSize: 64 * L.u, fill: "#FFF5E6", stroke: INK, strokeWidth: 10 * L.u, paintOrder: "stroke" }}>{pin?.label ?? ""}</text>
            <text x={pinXY[0]} y={pinXY[1] + 258 * L.u} textAnchor="middle" style={{ fontFamily: TYPEWRITER, fontSize: 36 * L.u, fill: "#FFF5E6", stroke: INK, strokeWidth: 8 * L.u, paintOrder: "stroke" }}>{pin?.sub ?? ""}</text>
          </g>
        ) : null}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: mapH, height: panelH, background: CREAM, borderTop: `${4 * L.u}px solid ${INK}`, textAlign: "center", paddingTop: 60 * L.u }}>
        <div style={{ opacity: enter(frame, fps, Math.round(fps * 0.4)) }}><BigText text={str(props, "title")} size={L.type.h1} color={INK} style={{ textShadow: "none" }} /></div>
        <div style={{ opacity: enter(frame, fps, Math.round(fps * 0.7)) }}><BigText text={str(props, "subtitle")} size={L.type.body} color="#963226" style={{ textShadow: "none", fontWeight: 700 }} /></div>
      </div>
    </ProScene>
  );
};

/* ─────────────────────────────────────── 4. pro_stat_slam */
/** props: image|video, value, prefix, suffix, decimals, label, sub, focusY */
export const ProStatSlam: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const value = num(props, "value", 100);
  const dec = num(props, "decimals", 0);
  const countP = interpolate(frame, [fps * 0.15, fps * 1.05], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const shown = (value * countP).toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const rule = interpolate(frame, [fps * 0.9, fps * 1.3], [0, 1], { ...clamp, easing: EASE_OUT });
  const numTop = L.height * 0.5;
  return (
    <ProScene theme={theme} move="none" debugSafe={debugSafe}
      background={<><Footage src={srcOf(props)} focusY={num(props, "focusY", 50)} push={0.7} /><Shade side="bottom" reach={62} strength={0.9} /></>}>
      <div style={{ position: "absolute", left: 0, right: 0, top: numTop, textAlign: "center" }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 400 * L.u, lineHeight: 1, color: "#fff", textShadow: `0 ${10 * L.u}px ${40 * L.u}px rgba(0,0,0,0.75)`, fontVariantNumeric: "tabular-nums" }}>
          {str(props, "prefix")}{shown}{str(props, "suffix")}
        </div>
        <div style={{ height: 8 * L.u, background: YELLOW, width: `${rule * 82}%`, margin: `${20 * L.u}px auto ${24 * L.u}px` }} />
        <div style={{ opacity: enter(frame, fps, Math.round(fps * 1.1)), transform: `translateY(${(1 - enter(frame, fps, Math.round(fps * 1.1))) * 30 * L.u}px)` }}>
          <BigText text={str(props, "label")} size={L.type.h1} color={YELLOW} />
          <BigText text={str(props, "sub")} size={L.type.body} style={{ fontWeight: 700 }} />
        </div>
      </div>
    </ProScene>
  );
};

/* ─────────────────────────────────────── 5. pro_then_now (archive split) */
/** props: then{image|video,label,sub,focusY}, now{...}, vs */
export const ProThenNow: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const then = (props.then ?? {}) as Record<string, unknown>;
  const now = (props.now ?? {}) as Record<string, unknown>;
  const half = L.height / 2;
  const nowP = enter(frame, fps, Math.round(fps * 0.35), false);
  const vsP = enter(frame, fps, Math.round(fps * 0.75));
  const sprocketOff = (frame * 6 * L.u) % (64 * L.u);
  const holes = Math.ceil(half / (64 * L.u)) + 2;
  return (
    <ProScene theme={theme} move="none" debugSafe={debugSafe} background={<AbsoluteFill style={{ background: "#000" }} />}>
      <div style={{ position: "absolute", left: 0, right: 0, top: half - 40 * L.u, height: half + 40 * L.u, overflow: "hidden", transform: `translateY(${(1 - nowP) * half}px)` }}>
        <Footage src={srcOf(now)} focusY={num(now, "focusY", 50)} push={0.6} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: half + 40 * L.u, overflow: "hidden", clipPath: tornClip(21, "b", 34 * L.u) }}>
        <Footage src={srcOf(then)} focusY={num(then, "focusY", 35)} push={0.5} style={{ filter: "grayscale(1) contrast(1.25) brightness(0.95) sepia(0.12)" }} />
        {[0, 1].map((side) => (
          <div key={side} style={{ position: "absolute", top: 0, bottom: 0, [side ? "right" : "left"]: 18 * L.u, width: 30 * L.u }}>
            {Array.from({ length: holes }).map((_, i) => (
              <div key={i} style={{ position: "absolute", top: i * 64 * L.u - sprocketOff, width: 30 * L.u, height: 36 * L.u, borderRadius: 6 * L.u, background: "#F0F0F0" }} />
            ))}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 90 * L.u, top: L.safe.top + 10 * L.u, opacity: enter(frame, fps, 4) }}>
        <BigText text={str(then, "label")} size={L.type.display * 0.85} font={TYPEWRITER} color="#FAF6E8" stroke={4 * L.u} />
        <BigText text={str(then, "sub")} size={L.type.body} color="#FAF6E8" stroke={4 * L.u} />
      </div>
      <div style={{ position: "absolute", right: L.width - L.safe.right + 20 * L.u, top: L.safe.bottom - 280 * L.u, textAlign: "right", opacity: nowP }}>
        <BigText text={str(now, "label")} size={L.type.display * 0.7} font={DISPLAY} stroke={2 * L.u} />
        <BigText text={str(now, "sub")} size={L.type.body} stroke={4 * L.u} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: half - 150 * L.u, textAlign: "center", opacity: Math.min(1, vsP * 2), transform: `scale(${interpolate(vsP, [0, 1], [2.2, 1])}) rotate(${interpolate(vsP, [0, 1], [-18, -6])}deg)` }}>
        <span style={{ fontFamily: MARKER, fontSize: 210 * L.u, color: RED, WebkitTextStroke: `${8 * L.u}px #fff`, paintOrder: "stroke fill" }}>{str(props, "vs", "VS")}</span>
      </div>
    </ProScene>
  );
};

/* ─────────────────────────────────────── 6. pro_marker_spotlight */
/** props: image|video, spot{x,y,r} (percent of frame width/height), label (marker font), labelTe, focusX, focusY */
export const ProMarkerSpotlight: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const spot = (props.spot ?? {}) as Record<string, unknown>;
  const cx = (num(spot, "x", 50) / 100) * L.width;
  const cy = (num(spot, "y", 42) / 100) * L.height;
  const r = (num(spot, "r", 28) / 100) * L.width;
  const focusP = interpolate(frame, [fps * 0.2, fps * 0.8], [0, 1], { ...clamp, easing: EASE_OUT });
  const rr = interpolate(focusP, [0, 1], [L.height, r]);
  const circleP = interpolate(frame, [fps * 0.7, fps * 1.2], [0, 1], clamp);
  const arrowP = interpolate(frame, [fps * 1.15, fps * 1.5], [0, 1], clamp);
  const below = cy < L.height * 0.55;
  const ly = below ? cy + r + 300 * L.u : cy - r - 320 * L.u;
  const tip: [number, number] = [cx - r * 0.6, below ? cy + r * 0.85 : cy - r * 0.85];
  const start: [number, number] = [L.safe.left + 160 * L.u, below ? ly - 40 * L.u : ly + 160 * L.u];
  const ctrl: [number, number] = [(start[0] + tip[0]) / 2 + 80 * L.u, (start[1] + tip[1]) / 2];
  const ang = Math.atan2(tip[1] - ctrl[1], tip[0] - ctrl[0]);
  const head = (s: number) => `M${tip[0]},${tip[1]} L${tip[0] + 55 * L.u * Math.cos(ang + Math.PI + s * 0.5)},${tip[1] + 55 * L.u * Math.sin(ang + Math.PI + s * 0.5)}`;
  const mask = `radial-gradient(circle ${rr}px at ${cx}px ${cy}px, #000 0%, #000 82%, transparent 100%)`;
  return (
    <ProScene theme={theme} move="none" debugSafe={debugSafe}
      background={
        <>
          <Footage src={srcOf(props)} focusX={num(props, "focusX", 50)} focusY={num(props, "focusY", 50)} push={0.5} style={{ filter: "grayscale(0.85) brightness(0.45)" }} />
          <AbsoluteFill style={{ WebkitMaskImage: mask, maskImage: mask }}>
            <Footage src={srcOf(props)} focusX={num(props, "focusX", 50)} focusY={num(props, "focusY", 50)} push={0.5} />
          </AbsoluteFill>
        </>
      }>
      <div style={{ position: "absolute", left: cx - r - 10 * L.u, top: cy - r - 10 * L.u, width: 2 * r + 20 * L.u, height: 2 * r + 20 * L.u }}>
        <MarkerEllipse w={2 * r + 20 * L.u} h={2 * r + 20 * L.u} progress={circleP} stroke={12 * L.u} />
      </div>
      <svg width={L.width} height={L.height} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={`M${start[0]},${start[1]} Q${ctrl[0]},${ctrl[1]} ${tip[0]},${tip[1]}`} fill="none" stroke={RED} strokeWidth={11 * L.u} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrowP} />
        {arrowP >= 1 ? [-1, 1].map((s) => <path key={s} d={head(s)} stroke={RED} strokeWidth={11 * L.u} strokeLinecap="round" />) : null}
      </svg>
      <div style={{ position: "absolute", left: L.safe.left + 40 * L.u, top: ly, ...slam(frame, fps, Math.round(fps * 1.4), 1.3), transformOrigin: "left center" }}>
        <BigText text={str(props, "label")} size={L.type.h2} font={MARKER} style={{ fontWeight: 400 }} />
        <BigText text={str(props, "labelTe")} size={L.type.h2 * 0.85} color={YELLOW} />
      </div>
    </ProScene>
  );
};

/* ─────────────────────────────────────── 7. pro_archive_collage (Johnny Harris) */
/** props: items[{image, mono?, label?, focusY?}] (2-3), title, mark ("?") */
export const ProArchiveCollage: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const items = objs(props, "items").slice(0, 3);
  const slots = [
    { x: 60, y: 110, w: 900, h: 640, rot: -3 },
    { x: 150, y: 830, w: 840, h: 520, rot: 2.5 },
    { x: 70, y: 1380, w: 940, h: 330, rot: -1.5 },
  ];
  const drift = interpolate(frame, [0, L.durationInFrames], [0, -30 * L.u]);
  return (
    <ProScene theme={theme} move="none" debugSafe={debugSafe} background={<Paper />}>
      <AbsoluteFill style={{ transform: `translateY(${drift}px)` }}>
        {items.map((it, i) => {
          const s = slots[i];
          const p = enter(frame, fps, Math.round(fps * (0.1 + i * 0.45)), false);
          const src = str(it, "image") || str(it, "video");
          return (
            <div key={i} style={{ position: "absolute", left: s.x * L.u, top: s.y * L.u, width: s.w * L.u, height: s.h * L.u, opacity: Math.min(1, p * 1.5),
              transform: `translateY(${(1 - p) * -120 * L.u}px) rotate(${s.rot + (1 - p) * 8}deg) scale(${interpolate(p, [0, 1], [1.15, 1])})`,
              filter: `drop-shadow(0 ${14 * L.u}px ${18 * L.u}px rgba(50,40,30,0.45))` }}>
              <div style={{ position: "absolute", inset: 0, background: "#F4EEE0", padding: 14 * L.u, clipPath: tornClip(30 + i, i === 1 ? "b" : "tb", 18 * L.u) }}>
                <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
                  <Footage src={src} focusY={num(it, "focusY", 40)} push={0.3} style={it.mono ? { filter: "grayscale(1) contrast(1.2)" } : undefined} />
                </div>
              </div>
              <div style={{ position: "absolute", left: "38%", top: -30 * L.u, width: 220 * L.u, height: 64 * L.u, background: "rgba(232,222,180,0.82)", transform: `rotate(${-18 + i * 14}deg)` }} />
              {str(it, "label") ? <div style={{ position: "absolute", left: 30 * L.u, bottom: -64 * L.u, fontFamily: TYPEWRITER, fontSize: 40 * L.u, color: INK }}>{str(it, "label")}</div> : null}
            </div>
          );
        })}
      </AbsoluteFill>
      {str(props, "mark") ? (
        <div style={{ position: "absolute", right: 60 * L.u, top: 1040 * L.u, ...slam(frame, fps, Math.round(fps * 1.4)) }}>
          <span style={{ fontFamily: MARKER, fontSize: 220 * L.u, color: RED }}>{str(props, "mark")}</span>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70 * L.u, textAlign: "center", opacity: enter(frame, fps, Math.round(fps * 1.5)) }}>
        <BigText text={str(props, "title")} size={L.type.h2 * 0.95} color={INK} style={{ textShadow: "none" }} />
      </div>
    </ProScene>
  );
};

/* ─────────────────────────────────────── 8. pro_poll_ender (CTA) */
/** props: question, question2, yes{image,label}, no{image,label}, prompt */
export const ProPollEnder: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const yes = (props.yes ?? {}) as Record<string, unknown>;
  const no = (props.no ?? {}) as Record<string, unknown>;
  const lp = enter(frame, fps, 0, false);
  const rp = enter(frame, fps, Math.round(fps * 0.15), false);
  const half = L.width / 2;
  const skew = 40 * L.u;
  // YES and NO take turns to light up, so the end card keeps moving while the viewer decides
  const turn = Math.floor(frame / Math.round(fps * 0.8)) % 2;
  const lit = (side: number) => (frame < fps * 1.2 ? 1 : turn === side ? 1 : 0.72);
  return (
    <ProScene theme={theme} move="none" debugSafe={debugSafe} background={<AbsoluteFill style={{ background: "#000" }} />}>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: half + skew, overflow: "hidden", transform: `translateX(${(lp - 1) * half}px)`, filter: `brightness(${lit(0)})` }}>
        <Footage src={srcOf(yes)} push={0.5} />
      </div>
      <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: half + skew, overflow: "hidden", clipPath: `polygon(${skew}px 0, 100% 0, 100% 100%, 0 100%)`, transform: `translateX(${(1 - rp) * half}px)`, filter: `brightness(${lit(1)})` }}>
        <Footage src={srcOf(no)} push={0.5} style={{ filter: "grayscale(1)" }} />
      </div>
      <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0 }}><line x1={half + skew / 2} y1={0} x2={half - skew / 2} y2={L.height} stroke="#fff" strokeWidth={10 * L.u} opacity={rp} /></svg>
      <Shade side="top" reach={30} strength={0.7} />
      <Shade side="bottom" reach={35} strength={0.75} />
      <div style={{ position: "absolute", left: L.safe.left, right: L.width - L.safe.right, top: L.headlineZone.top, textAlign: "center" }}>
        <div style={slam(frame, fps, Math.round(fps * 0.3), 1.4)}><BigText text={str(props, "question")} size={L.type.h1} stroke={8 * L.u} /></div>
        <div style={slam(frame, fps, Math.round(fps * 0.45), 1.4)}><BigText text={str(props, "question2")} size={L.type.h1} color={YELLOW} stroke={8 * L.u} /></div>
      </div>
      <div style={{ position: "absolute", left: 0, width: half, top: L.safe.bottom - 300 * L.u, textAlign: "center", ...slam(frame, fps, Math.round(fps * 0.7)) }}>
        <span style={{ fontFamily: DISPLAY, fontSize: 220 * L.u, color: "#fff", WebkitTextStroke: `${6 * L.u}px #000`, paintOrder: "stroke fill" }}>{str(yes, "label", "YES")}</span>
      </div>
      <div style={{ position: "absolute", right: 0, width: half, top: L.safe.bottom - 300 * L.u, textAlign: "center", ...slam(frame, fps, Math.round(fps * 0.85)) }}>
        <span style={{ fontFamily: DISPLAY, fontSize: 220 * L.u, color: RED, WebkitTextStroke: `${6 * L.u}px #fff`, paintOrder: "stroke fill" }}>{str(no, "label", "NO")}</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: L.safe.bottom - 40 * L.u, textAlign: "center", opacity: enter(frame, fps, Math.round(fps * 1.1)) }}>
        <BigText text={str(props, "prompt")} size={L.type.body} stroke={6 * L.u} />
      </div>
    </ProScene>
  );
};

/* ─────────────────────────────────────── 9. pro_freeze_intro (documentary character intro) */
/** props: image|video, name, role, line, focusX, focusY, freezeSec (video only: when it freezes), subject{x,y,r} % */
export const ProFreezeIntro: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const src = srcOf(props);
  const freezeAt = sec(props, "freezeSec", 0.5, fps);
  const frozen = frame >= freezeAt;
  const subj = (props.subject ?? {}) as Record<string, unknown>;
  const sx = num(subj, "x", 50), sy = num(subj, "y", 38), sr = num(subj, "r", 45);
  const fp = interpolate(frame, [freezeAt, freezeAt + 6], [0, 1], clamp);
  const mask = `radial-gradient(ellipse ${sr}% ${sr * 0.62}% at ${sx}% ${sy}%, #000 55%, transparent 100%)`;
  const url = resolveAsset(src);
  // a clip plays until freezeSec and then holds that frame; a still holds from the start
  const media = (style?: React.CSSProperties) =>
    isVideo(src) ? (
      <AbsoluteFill style={style}><SmartMedia src={src} fit="crop" move="none" darken={0} focusX={num(props, "focusX", 50)} focusY={num(props, "focusY", 30)} speed={frozen ? 0.0001 : 1} /></AbsoluteFill>
    ) : (
      <AbsoluteFill style={style}><Img src={url} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${num(props, "focusX", 50)}% ${num(props, "focusY", 30)}%`, transform: `scale(${1.02 + 0.03 * Math.min(1, frame / Math.max(1, freezeAt))})` }} /></AbsoluteFill>
    );
  const nameP = enter(frame, fps, freezeAt + 3);
  return (
    <ProScene theme={theme} move="none" debugSafe={debugSafe}
      background={
        <>
          {media({ filter: `grayscale(${fp}) brightness(${1 - 0.45 * fp})` })}
          <AbsoluteFill style={{ WebkitMaskImage: mask, maskImage: mask, opacity: fp }}>{media()}</AbsoluteFill>
          <Shade side="bottom" reach={40} strength={0.7 * fp} />
        </>
      }>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 26 * L.u * fp, background: YELLOW }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 26 * L.u * fp, background: YELLOW }} />
      <div style={{ position: "absolute", left: L.safe.left, top: L.safe.top + 30 * L.u, display: "flex", alignItems: "center", gap: 14 * L.u, opacity: fp }}>
        <div style={{ width: 16 * L.u, height: 50 * L.u, background: YELLOW }} />
        <div style={{ width: 16 * L.u, height: 50 * L.u, background: YELLOW }} />
        <span style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 700, fontSize: 48 * L.u, color: YELLOW, marginLeft: 8 * L.u }}>FREEZE</span>
      </div>
      <div style={{ position: "absolute", left: L.safe.left, top: L.safe.bottom - 470 * L.u }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 170 * L.u, lineHeight: 1, color: "#fff", transform: `translateX(${(1 - nameP) * -L.width}px)`, textShadow: "0 8px 30px rgba(0,0,0,0.6)" }}>{str(props, "name")}</div>
        <div style={{ display: "inline-block", marginTop: 14 * L.u, background: RED, padding: `${6 * L.u}px ${20 * L.u}px`, transform: `scaleX(${enter(frame, fps, freezeAt + 9)})`, transformOrigin: "left" }}>
          <BigText text={str(props, "role")} size={L.type.label * 1.2} style={{ textShadow: "none" }} />
        </div>
        <div style={{ marginTop: 18 * L.u, opacity: enter(frame, fps, freezeAt + 16) }}><BigText text={str(props, "line")} size={L.type.body} color={YELLOW} /></div>
      </div>
    </ProScene>
  );
};

/* ─────────────────────────────────────── 10. pro_timeline_scrub (LEMMiNO / ColdFusion) */
/** props: image|video, from, to (years shown on the ruler), marks[{year,label,text,color?,atSec?}] */
export const ProTimelineScrub: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const marks = objs(props, "marks");
  const y0 = num(props, "from", 1925), y1 = num(props, "to", 2030);
  const span = Math.max(1, y1 - y0);
  const rulerY = L.height * 0.69;
  const left = 60 * L.u, right = L.width - 60 * L.u;
  const X = (yr: number) => left + ((yr - y0) / span) * (right - left);
  // the ruler slides in from the right, then the playhead travels mark to mark
  const slide = interpolate(enter(frame, fps, 0, false), [0, 1], [L.width, 0]);
  const times = marks.map((m, i) => Math.round(num(m, "atSec", 0.5 + i * 1.1) * fps));
  let head = marks.length ? X(num(marks[0], "year", y0)) : left;
  for (let i = 1; i < marks.length; i++) {
    const t = interpolate(frame, [times[i] - 12, times[i]], [0, 1], { ...clamp, easing: EASE_IN_OUT });
    head = interpolate(t, [0, 1], [head, X(num(marks[i], "year", y1))]);
  }
  const ticks: number[] = [];
  for (let yr = Math.ceil(y0 / 5) * 5; yr <= y1; yr += 5) ticks.push(yr);
  return (
    <ProScene theme={theme} move="none" debugSafe={debugSafe}
      background={<><Footage src={srcOf(props)} focusY={num(props, "focusY", 45)} push={0.6} /><Shade side="bottom" reach={55} strength={0.92} /></>}>
      <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0, transform: `translateX(${slide}px)` }}>
        <line x1={0} y1={rulerY} x2={L.width} y2={rulerY} stroke="#fff" strokeWidth={3 * L.u} />
        {ticks.map((yr) => {
          const big = yr % 20 === 0;
          return (
            <g key={yr}>
              <line x1={X(yr)} y1={rulerY - (big ? 60 : 28) * L.u} x2={X(yr)} y2={rulerY} stroke="#fff" strokeWidth={(big ? 5 : 3) * L.u} />
              {big ? <text x={X(yr)} y={rulerY - 80 * L.u} textAnchor="middle" style={{ fontFamily: "'Oswald', sans-serif", fontSize: 44 * L.u, fill: "#ddd" }}>{yr}</text> : null}
            </g>
          );
        })}
        {marks.map((m, i) => {
          const x = X(num(m, "year", y0));
          const col = str(m, "color") || (i === 0 ? YELLOW : RED);
          const p = enter(frame, fps, times[i]);
          return (
            <g key={i} opacity={p}>
              <line x1={x} y1={rulerY - 120 * L.u} x2={x} y2={rulerY + 20 * L.u} stroke={col} strokeWidth={8 * L.u} />
              <text x={Math.min(Math.max(x, 130 * L.u), L.width - 130 * L.u)} y={rulerY + 120 * L.u} textAnchor="middle" style={{ fontFamily: DISPLAY, fontSize: 90 * L.u, fill: col }}>{str(m, "label") || String(num(m, "year", 0))}</text>
            </g>
          );
        })}
        <polygon points={`${head - 26 * L.u},${rulerY + 22 * L.u} ${head + 26 * L.u},${rulerY + 22 * L.u} ${head},${rulerY - 14 * L.u}`} fill="#fff" />
      </svg>
      <div style={{ position: "absolute", left: L.safe.left, right: L.width - L.safe.right, top: rulerY + 170 * L.u }}>
        {marks.map((m, i) => (
          <div key={i} style={{ opacity: enter(frame, fps, times[i] + 4), transform: `translateY(${(1 - enter(frame, fps, times[i] + 4)) * 24 * L.u}px)` }}>
            <BigText text={str(m, "text")} size={L.type.body} color={i === marks.length - 1 && marks.length > 1 ? YELLOW : "#fff"} />
          </div>
        ))}
      </div>
    </ProScene>
  );
};

/* ─────────────────────────────────────── 11. pro_redacted (Magnates Media) */
/** props: heading, rows[{key, value, revealSec?}] (rows without revealSec stay redacted), stamp, stampSec, title, note */
export const ProRedacted: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const rows = objs(props, "rows");
  const fs = 46 * L.u;
  const stampAt = sec(props, "stampSec", 2.2, fps);
  const sp = enter(frame, fps, stampAt);
  const pushIn = interpolate(frame, [0, L.durationInFrames], [1, 1.06]);
  return (
    <ProScene theme={theme} move="none" debugSafe={debugSafe} background={<Paper />}>
      <AbsoluteFill style={{ transform: `scale(${pushIn})`, transformOrigin: "40% 40%" }}>
        <div style={{ position: "absolute", left: 90 * L.u, right: 90 * L.u, top: L.safe.top + 40 * L.u }}>
          <div style={{ fontFamily: TYPEWRITER, fontSize: 40 * L.u, color: "#8C1E1E" }}>{str(props, "heading")}</div>
          <div style={{ height: 3 * L.u, background: INK, margin: `${18 * L.u}px 0 ${40 * L.u}px` }} />
          {rows.map((r, i) => {
            const rev = Number.isFinite(Number(r.revealSec)) ? Math.round(Number(r.revealSec) * fps) : null;
            const peel = rev === null ? 0 : interpolate(frame, [rev, rev + 10], [0, 1], { ...clamp, easing: EASE_IN_OUT });
            const typed = enter(frame, fps, 3 + i * 3, false);
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", fontFamily: TYPEWRITER, fontSize: fs, color: INK, height: 110 * L.u, opacity: typed }}>
                <span style={{ width: 430 * L.u, flexShrink: 0 }}>{String(r.key ?? "")}</span>
                <span style={{ position: "relative", display: "inline-block", fontFamily: TYPEWRITER + ", " + TELUGU_FONT_STACK }}>
                  {String(r.value ?? "")}
                  <span style={{ position: "absolute", left: -10 * L.u, top: -8 * L.u, bottom: -10 * L.u, width: `calc(${(1 - peel) * 100}% + ${(1 - peel) * 20 * L.u}px)`, right: "auto", background: "#0C0C0C", minWidth: peel >= 1 ? 0 : 240 * L.u * (1 - peel) }} />
                  {rev !== null ? (
                    <span style={{ position: "absolute", left: -34 * L.u, top: -30 * L.u, right: -34 * L.u, bottom: -30 * L.u }}>
                      <MarkerEllipseFill progress={interpolate(frame, [rev + 10, rev + 22], [0, 1], clamp)} stroke={8 * L.u} />
                    </span>
                  ) : null}
                </span>
              </div>
            );
          })}
        </div>
        {str(props, "stamp") ? (
          <div style={{ position: "absolute", left: 380 * L.u, top: 1130 * L.u, opacity: Math.min(1, sp * 2), transform: `scale(${interpolate(sp, [0, 1], [2.4, 1])}) rotate(12deg)`,
            border: `${10 * L.u}px solid rgba(200,30,30,0.9)`, borderRadius: 18 * L.u, padding: `${10 * L.u}px ${30 * L.u}px`, fontFamily: DISPLAY, fontSize: 110 * L.u, color: "rgba(200,30,30,0.9)", lineHeight: 1.1 }}>
            {str(props, "stamp")}
          </div>
        ) : null}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: L.safe.bottom - 120 * L.u, textAlign: "center", opacity: enter(frame, fps, stampAt + 8) }}>
        <BigText text={str(props, "title")} size={L.type.h2} color={INK} style={{ textShadow: "none" }} />
        {str(props, "note") ? <div style={{ fontFamily: TELUGU_FONT_STACK, fontWeight: 700, fontSize: L.type.min * 0.7, color: "#827868" }}>{str(props, "note")}</div> : null}
      </div>
    </ProScene>
  );
};

/* ─────────────────────────────────────── 12. pro_grid_pick (MrBeast) */
/** props: images[] (up to 9), pick (index), pickSec, title, label */
export const ProGridPick: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const imgs = list(props, "images").slice(0, 9);
  const pick = Math.max(0, Math.min(imgs.length - 1, num(props, "pick", 4)));
  const pickAt = sec(props, "pickSec", 1.0, fps);
  const gw = L.width / 3, gh = L.height / 3;
  const pp = enter(frame, fps, pickAt);
  const pr = Math.floor(pick / 3), pc = pick % 3;
  return (
    <ProScene theme={theme} move="none" debugSafe={debugSafe} background={<AbsoluteFill style={{ background: "#0A0A0A" }} />}>
      {imgs.map((src, i) => {
        const r = Math.floor(i / 3), c = i % 3;
        const ip = enter(frame, fps, i * 2);
        const isPick = i === pick;
        const dim = frame >= pickAt && !isPick ? interpolate(frame, [pickAt, pickAt + 6], [0, 1], clamp) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: c * gw + 3, top: r * gh + 3, width: gw - 6, height: gh - 6, overflow: "hidden", opacity: ip,
            transform: `scale(${interpolate(ip, [0, 1], [0.85, 1]) * (isPick ? 1 + 0.04 * pp : 1)})`, zIndex: isPick ? 2 : 1, filter: `grayscale(${dim}) brightness(${1 - 0.5 * dim})` }}>
            <Img src={resolveAsset(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%" }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: pc * gw - 4, top: pr * gh - 4, width: gw + 8, height: gh + 8, border: `${14 * L.u}px solid ${RED}`, opacity: pp, zIndex: 3, transform: `scale(${(1 + 0.04 * pp) * interpolate(pp, [0, 1], [1.3, 1])})` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: pr * gh - 150 * L.u, textAlign: "center", zIndex: 4, ...slam(frame, fps, pickAt + 4, 1.4) }}>
        <BigText text={str(props, "title")} size={L.type.h2} stroke={7 * L.u} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: (pr + 1) * gh + 10 * L.u, textAlign: "center", zIndex: 4, ...slam(frame, fps, pickAt + 10, 1.6) }}>
        <span style={{ fontFamily: DISPLAY, fontSize: 130 * L.u, color: YELLOW, WebkitTextStroke: `${6 * L.u}px #000`, paintOrder: "stroke fill" }}>{str(props, "label")}</span>
      </div>
    </ProScene>
  );
};

/** Types that must not get the mood colour grade (no tints on creator styles). */
export const CREATOR_TYPES = new Set([
  "pro_cold_open", "pro_proof_headline", "pro_atlas_zoom", "pro_stat_slam", "pro_then_now", "pro_marker_spotlight",
  "pro_archive_collage", "pro_poll_ender", "pro_freeze_intro", "pro_timeline_scrub", "pro_redacted", "pro_grid_pick",
]);
