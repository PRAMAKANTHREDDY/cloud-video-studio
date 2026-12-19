import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import US from "../data/us_states_albers.json";

/**
 * pro_case_file: the "AI CASE FILE" look used for the Grok lawsuit Short (docs/EDITING_GUIDE_grok_lawsuit.md).
 * One template, one `shot` per scene. Bright paper-and-ink Vox style: real cut-out photos with a sticker edge,
 * giant Anton keyword BEHIND the subject, parallax drift, halftone grain, light sweep, expo-out entrances.
 * Frame 0 is always complete and bright (no fade, no black).
 */

const INK = "#111114";
const CREAM = "#F4EFE6";
const YELLOW = "#FFD60A";
const RED = "#FF3B2F";
const COBALT = "#2B59FF";
const MINT = "#BFF5D2";
const WHITE = "#FFFFFF";
const DISPLAY = "'Anton', 'Oswald', 'Noto Sans', Impact, sans-serif";
const SERIF = "'Instrument Serif', 'Noto Serif', Georgia, serif";
const SANS = "'Inter', 'Noto Sans', system-ui, sans-serif";

const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const img = (p: string) => staticFile(p.replace(/^assets\//, ""));
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

interface Ctx { f: number; t: number; fps: number; w: number; h: number; u: number; dur: number }
const useCtx = (): Ctx => {
  const f = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  return { f, t: f / fps, fps, w: width, h: height, u: width / 1080, dur: durationInFrames / fps };
};
/** 0..1 progress of an expo-out move that starts at `at` seconds and lasts `d` seconds. */
const pr = (c: Ctx, at: number, d = 0.5) => OUT(cl((c.t - at) / d));
const pop = (c: Ctx, at: number) => spring({ frame: c.f - Math.round(at * c.fps), fps: c.fps, config: { damping: 11, stiffness: 150, mass: 0.7 } });

// ---------------------------------------------------------------- backgrounds
const Paper: React.FC<{ c: Ctx; bg: string; dots?: string; blobs?: [string, string] }> = ({ c, bg, dots = "rgba(17,17,20,0.16)", blobs }) => {
  const drift = Math.sin(c.t * 0.7) * 40 * c.u;
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      {blobs ? (
        <>
          <div style={{ position: "absolute", left: -200 * c.u + drift, top: 150 * c.u, width: 900 * c.u, height: 900 * c.u, borderRadius: "50%", background: blobs[0], opacity: 0.55, filter: `blur(${60 * c.u}px)` }} />
          <div style={{ position: "absolute", right: -260 * c.u - drift, bottom: 80 * c.u, width: 1000 * c.u, height: 1000 * c.u, borderRadius: "50%", background: blobs[1], opacity: 0.5, filter: `blur(${70 * c.u}px)` }} />
        </>
      ) : null}
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${dots} ${1.6 * c.u}px, transparent ${1.8 * c.u}px)`, backgroundSize: `${22 * c.u}px ${22 * c.u}px`, opacity: 0.9 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 45%, rgba(255,255,255,0.35), rgba(0,0,0,0.10) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Colour panel that slides off in the first frames, so every cut gets a bright wipe (never black). */
const Wipe: React.FC<{ c: Ctx; color: string }> = ({ c, color }) => {
  const p = cl(c.f / 9);
  if (p >= 1) return null;
  return <div style={{ position: "absolute", inset: 0, background: color, transform: `translateY(${-OUT(p) * 105}%)`, zIndex: 400 }} />;
};

const SeriesTag: React.FC<{ c: Ctx }> = ({ c }) => (
  <div style={{ position: "absolute", left: 54 * c.u, top: 70 * c.u, background: INK, color: YELLOW, fontFamily: DISPLAY, fontSize: 38 * c.u, letterSpacing: 3 * c.u, padding: `${8 * c.u}px ${20 * c.u}px`, zIndex: 300, transform: "rotate(-2deg)" }}>
    AI CASE FILE
  </div>
);

// ---------------------------------------------------------------- pieces
const Sticker: React.FC<{ c: Ctx; src: string; x: number; y: number; h: number; at?: number; rot?: number; fromY?: number; drift?: number; z?: number; shadow?: boolean; flip?: boolean; scaleTo?: number }> = ({ c, src, x, y, h, at = -1, rot = 0, fromY = 0, drift = 14, z = 20, shadow = true, flip = false, scaleTo = 0.06 }) => {
  const p = at < 0 ? 1 : pr(c, at, 0.7);
  const bob = Math.sin(c.t * 1.3 + x * 7) * drift * c.u;
  const sc = (0.82 + 0.18 * p) * (1 + scaleTo * (c.t / c.dur)) * (flip ? 1 : 1);
  return (
    <Img
      src={img(src)}
      style={{
        position: "absolute", left: `${x * 100}%`, top: `${y * 100}%`, height: h * c.h, width: "auto", zIndex: z,
        transform: `translate(-50%, -50%) translateY(${(1 - p) * fromY * c.u + bob}px) rotate(${rot + (1 - p) * -8}deg) scale(${flip ? -sc : sc}, ${sc})`,
        opacity: at < 0 ? 1 : cl(p * 3),
        filter: shadow ? `drop-shadow(0 ${24 * c.u}px ${28 * c.u}px rgba(17,17,20,0.35))` : undefined,
      }}
    />
  );
};

const Big: React.FC<{ c: Ctx; text: string; y: number; size: number; color?: string; at?: number; z?: number; stroke?: string; sweep?: boolean; rot?: number; x?: number }> = ({ c, text, y, size, color = INK, at = -1, z = 10, stroke, sweep = true, rot = 0, x = 0.5 }) => {
  const p = at < 0 ? 1 : pr(c, at, 0.55);
  const s = Math.min(size * c.u, (0.92 * c.w) / (Math.max(1, text.length) * 0.5));
  const sw = sweep ? cl((c.t - 0.5) / 1.2) : -1;
  return (
    <div style={{ position: "absolute", left: `${x * 100}%`, top: `${y * 100}%`, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${0.7 + 0.3 * p})`, opacity: at < 0 ? 1 : cl(p * 4), zIndex: z, whiteSpace: "nowrap", fontFamily: DISPLAY, fontSize: s, lineHeight: 0.95, letterSpacing: -2 * c.u, color: stroke ? "transparent" : color, WebkitTextStroke: stroke ? `${5 * c.u}px ${stroke}` : undefined, textTransform: "uppercase" }}>
      {text}
      {sweep && sw >= 0 && sw < 1 ? (
        <span style={{ position: "absolute", inset: 0, overflow: "hidden", color: "transparent", pointerEvents: "none" }}>
          <span style={{ position: "absolute", top: 0, bottom: 0, left: `${-30 + sw * 160}%`, width: "22%", background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.7), transparent)", transform: "skewX(-18deg)" }} />
        </span>
      ) : null}
    </div>
  );
};

const Tag: React.FC<{ c: Ctx; text: string; x: number; y: number; at: number; bg?: string; color?: string; size?: number; rot?: number; z?: number; font?: string }> = ({ c, text, x, y, at, bg = INK, color = WHITE, size = 54, rot = 0, z = 100, font = DISPLAY }) => {
  const p = pr(c, at, 0.45);
  return (
    <div style={{ position: "absolute", left: `${x * 100}%`, top: `${y * 100}%`, transform: `translate(-50%, -50%) translateY(${(1 - p) * 60 * c.u}px) rotate(${rot}deg) scale(${0.85 + 0.15 * p})`, opacity: cl(p * 3), zIndex: z, background: bg, color, fontFamily: font, fontSize: size * c.u, letterSpacing: 1.5 * c.u, padding: `${10 * c.u}px ${26 * c.u}px`, borderRadius: 10 * c.u, whiteSpace: "nowrap", boxShadow: `${6 * c.u}px ${6 * c.u}px 0 rgba(17,17,20,0.9)`, textTransform: "uppercase" }}>
      {text}
    </div>
  );
};

const Stamp: React.FC<{ c: Ctx; text: string; x: number; y: number; at: number; color?: string; size?: number; rot?: number }> = ({ c, text, x, y, at, color = RED, size = 120, rot = -8 }) => {
  const p = pop(c, at);
  const visible = c.t >= at;
  if (!visible) return null;
  const shake = c.t - at < 0.18 ? Math.sin((c.t - at) * 90) * 6 * c.u : 0;
  return (
    <div style={{ position: "absolute", left: `${x * 100}%`, top: `${y * 100}%`, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${interpolate(p, [0, 1], [2.4, 1])}) translateX(${shake}px)`, opacity: cl(p * 2), zIndex: 220, fontFamily: DISPLAY, fontSize: size * c.u, color, border: `${8 * c.u}px solid ${color}`, padding: `${4 * c.u}px ${28 * c.u}px`, borderRadius: 14 * c.u, letterSpacing: 4 * c.u, background: "rgba(255,255,255,0.55)", whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
};

const Typing: React.FC<{ c: Ctx; x: number; y: number; at: number; label: string; text?: string; w?: number; tone?: "light" | "dark" }> = ({ c, x, y, at, label, text, w = 520, tone = "light" }) => {
  const p = pr(c, at, 0.5);
  const dots = [0, 1, 2].map((i) => 0.35 + 0.65 * Math.max(0, Math.sin(c.t * 7 - i * 0.9)));
  return (
    <div style={{ position: "absolute", left: `${x * 100}%`, top: `${y * 100}%`, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * p})`, opacity: cl(p * 3), zIndex: 120, width: w * c.u, background: tone === "light" ? WHITE : INK, color: tone === "light" ? INK : WHITE, borderRadius: 34 * c.u, padding: `${22 * c.u}px ${30 * c.u}px`, boxShadow: `0 ${14 * c.u}px ${30 * c.u}px rgba(17,17,20,0.3)`, fontFamily: SANS }}>
      <div style={{ fontSize: 28 * c.u, fontWeight: 700, letterSpacing: 1 * c.u, opacity: 0.6, marginBottom: 8 * c.u }}>{label}</div>
      {text ? <div style={{ fontSize: 44 * c.u, fontWeight: 800 }}>{text}</div> : null}
      <div style={{ display: "flex", gap: 12 * c.u, marginTop: text ? 12 * c.u : 0 }}>
        {dots.map((o, i) => <div key={i} style={{ width: 20 * c.u, height: 20 * c.u, borderRadius: "50%", background: tone === "light" ? INK : WHITE, opacity: o }} />)}
      </div>
    </div>
  );
};

const Card: React.FC<{ c: Ctx; x: number; y: number; w: number; h: number; at: number; rot?: number; bg?: string; z?: number; children?: React.ReactNode; fromX?: number }> = ({ c, x, y, w, h, at, rot = 0, bg = WHITE, z = 90, children, fromX = 0 }) => {
  const p = pr(c, at, 0.6);
  return (
    <div style={{ position: "absolute", left: `${x * 100}%`, top: `${y * 100}%`, width: w * c.u, height: h * c.u, transform: `translate(-50%, -50%) translateX(${(1 - p) * fromX * c.u}px) rotate(${rot + (1 - p) * 10}deg) scale(${0.85 + 0.15 * p})`, opacity: cl(p * 3), zIndex: z, background: bg, borderRadius: 22 * c.u, boxShadow: `${10 * c.u}px ${12 * c.u}px 0 rgba(17,17,20,0.9)`, border: `${4 * c.u}px solid ${INK}`, overflow: "hidden" }}>
      {children}
    </div>
  );
};

const Marker: React.FC<{ c: Ctx; text: string; at: number; color?: string; size?: number }> = ({ c, text, at, color = YELLOW, size = 56 }) => {
  const p = pr(c, at, 0.6);
  return (
    <span style={{ position: "relative", display: "inline-block", fontFamily: SERIF, fontStyle: "italic", fontSize: size * c.u }}>
      <span style={{ position: "absolute", left: 0, top: "12%", bottom: "6%", width: `${p * 100}%`, background: color, zIndex: 0, borderRadius: 6 * c.u }} />
      <span style={{ position: "relative", zIndex: 1 }}>{text}</span>
    </span>
  );
};

const Caption: React.FC<{ c: Ctx; serif: string; sans?: string; y?: number; at?: number; light?: boolean }> = ({ c, serif, sans, y = 0.9, at = 0.2, light = false }) => {
  const p = pr(c, at, 0.6);
  const col = light ? WHITE : INK;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: `${y * 100}%`, transform: `translateY(${(1 - p) * 40 * c.u}px)`, opacity: cl(p * 3), textAlign: "center", zIndex: 250, color: col }}>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 76 * c.u, lineHeight: 1 }}>{serif}</div>
      {sans ? <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32 * c.u, letterSpacing: 6 * c.u, marginTop: 10 * c.u, textTransform: "uppercase" }}>{sans}</div> : null}
    </div>
  );
};

// ---------------------------------------------------------------- US map
interface St { name: string; d: string; c: [number, number] }
const MAP = US as unknown as { w: number; h: number; states: St[]; points: Record<string, [number, number]> };
const UsMap: React.FC<{ c: Ctx; hi: Record<string, string>; camX: number; camY: number; zoom: number; pins?: { key: string; at: number; color: string }[]; arc?: { from: string; to: string; at: number; d: number }; children?: React.ReactNode }> = ({ c, hi, camX, camY, zoom, pins = [], arc, children }) => {
  const k = (c.w / MAP.w) * zoom;
  const a = arc ? cl((c.t - arc.at) / arc.d) : 0;
  const P = (key: string) => MAP.points[key];
  let arcPath = "";
  if (arc) {
    const [x1, y1] = P(arc.from); const [x2, y2] = P(arc.to);
    arcPath = `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.min(y1, y2) - 150} ${x2} ${y2}`;
  }
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: c.w, height: MAP.h * k, transform: `translate(${-camX * k + c.w / 2}px, ${-camY * k + c.h * 0.42}px)`, transformOrigin: "0 0" }}>
      <svg width={MAP.w * k} height={MAP.h * k} viewBox={`0 0 ${MAP.w} ${MAP.h}`} style={{ overflow: "visible" }}>
        <g>
          {MAP.states.map((s) => (
            <path key={s.name} d={s.d} fill={hi[s.name] ?? "#FFFFFF"} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
          ))}
        </g>
        {arc ? (
          <path d={arcPath} fill="none" stroke={RED} strokeWidth={5} strokeLinecap="round" strokeDasharray="14 12" pathLength={1} style={{ strokeDasharray: "0.02 0.015", strokeDashoffset: 0 }} opacity={a > 0 ? 1 : 0} clipPath="none" />
        ) : null}
        {arc && a > 0 ? (
          <circle cx={interpolate(a, [0, 1], [P(arc.from)[0], P(arc.to)[0]])} cy={(() => { const [x1, y1] = P(arc.from); const [x2, y2] = P(arc.to); const my = Math.min(y1, y2) - 150; return (1 - a) * (1 - a) * y1 + 2 * (1 - a) * a * my + a * a * y2; })()} r={9} fill={RED} />
        ) : null}
        {pins.map((pn) => {
          const p = pop(c, pn.at); const [x, y] = P(pn.key);
          if (c.t < pn.at) return null;
          return (
            <g key={pn.key} transform={`translate(${x}, ${y - (1 - cl(p)) * 40}) scale(${cl(p, 0, 1.2)})`}>
              <circle cx={0} cy={0} r={22} fill={pn.color} opacity={0.25 + 0.2 * Math.sin(c.t * 5)} />
              <path d="M0 0 C -12 -22 -16 -30 -16 -38 A16 16 0 1 1 16 -38 C 16 -30 12 -22 0 0 Z" fill={pn.color} stroke={INK} strokeWidth={2.5} />
              <circle cx={0} cy={-38} r={6} fill={WHITE} />
            </g>
          );
        })}
      </svg>
      {children}
    </div>
  );
};

const Silhouette: React.FC<{ u: number }> = ({ u }) => (
  <svg width={300 * u} height={340 * u} viewBox="0 0 300 340">
    <circle cx="150" cy="120" r="72" fill={INK} />
    <path d="M20 340 C 20 230, 80 200, 150 200 C 220 200, 280 230, 280 340 Z" fill={INK} />
  </svg>
);

// ---------------------------------------------------------------- shots
type Shot = React.FC<{ c: Ctx }>;

const S01: Shot = ({ c }) => (
  <>
    <Paper c={c} bg={YELLOW} dots="rgba(17,17,20,0.2)" blobs={["#FFF3A3", "#FF9F1C"]} />
    <Big c={c} text="SUED" y={0.30} size={640} color={INK} />
    <Sticker c={c} src="assets/cutouts/grok_musk.png" x={0.5} y={0.60} h={0.56} drift={10} />
    <Typing c={c} x={0.76} y={0.80} at={0.0} label="GROK · AI CHATBOT" w={470} />
    <Stamp c={c} text="LAWSUIT" x={0.5} y={0.88} at={2.9} size={150} />
    <Tag c={c} text="XAI · ELON MUSK" x={0.30} y={0.17} at={0.0} bg={RED} size={50} rot={-3} />
  </>
);

const S02: Shot = ({ c }) => {
  const mdFill = pr(c, 0.4, 0.6);
  return (
    <>
      <Paper c={c} bg={CREAM} blobs={["#FFE08A", "#B9C8FF"]} />
      <Big c={c} text="27" y={0.30} size={900} color="rgba(255,59,47,0.95)" at={0.0} z={18} />
      <div style={{ position: "absolute", inset: 0, zIndex: 15 }}>
        <UsMap c={c} hi={{ Maryland: mdFill > 0.5 ? RED : "#FFFFFF" }} camX={800} camY={265} zoom={2.1 + 0.12 * (c.t / c.dur)} pins={[{ key: "baltimore", at: 0.9, color: RED }]} />
      </div>
      <Card c={c} x={0.5} y={0.30} w={400} h={460} at={0.15} rot={-3} bg={WHITE} z={60} fromX={-300}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", justifyContent: "center", background: "#E9E4D8" }}><Silhouette u={c.u} /></div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 12 * c.u, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 26 * c.u, letterSpacing: 4 * c.u, color: INK }}>ILLUSTRATION</div>
      </Card>
      <Sticker c={c} src="assets/cutouts/grok_wrench.png" x={0.76} y={0.64} h={0.17} at={0.5} rot={-14} fromY={200} />
      <Tag c={c} text="PLUMBER" x={0.28} y={0.60} at={0.7} bg={INK} size={60} rot={-4} />
      <Tag c={c} text="MARYLAND" x={0.5} y={0.74} at={1.3} bg={RED} size={70} rot={2} />
      <Tag c={c} text="FATHER OF 2" x={0.5} y={0.86} at={2.1} bg={YELLOW} color={INK} size={62} rot={-2} />
    </>
  );
};

const S03: Shot = ({ c }) => {
  const camX = interpolate(OUT(cl((c.t - 0.2) / 1.4)), [0, 1], [800, 500]);
  const camY = interpolate(OUT(cl((c.t - 0.2) / 1.4)), [0, 1], [265, 390]);
  return (
    <>
      <Paper c={c} bg={CREAM} blobs={["#B9C8FF", "#FFE08A"]} />
      <Big c={c} text="DEC 17" y={0.24} size={560} color="rgba(43,89,255,0.92)" at={0.0} z={18} />
      <div style={{ position: "absolute", inset: 0, zIndex: 15 }}>
        <UsMap c={c} hi={{ Maryland: RED, Texas: COBALT }} camX={camX} camY={camY} zoom={1.7} pins={[{ key: "baltimore", at: 0, color: RED }, { key: "wichita_falls", at: 1.6, color: COBALT }]} arc={{ from: "baltimore", to: "wichita_falls", at: 0.3, d: 1.3 }} />
      </div>
      <Card c={c} x={0.27} y={0.62} w={420} h={300} at={1.2} rot={-6} z={70} fromX={-400}>
        <Img src={img("assets/images/grok_court.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Card>
      <Tag c={c} text="FEDERAL COURT · TEXAS" x={0.27} y={0.755} at={1.5} bg={COBALT} size={34} rot={-3} />
      <Card c={c} x={0.67} y={0.72} w={500} h={330} at={1.8} rot={3} z={80} bg="#F2E6C9" fromX={400}>
        <div style={{ padding: `${26 * c.u}px ${30 * c.u}px`, fontFamily: SANS, color: INK }}>
          <div style={{ display: "inline-block", background: RED, color: WHITE, fontWeight: 800, fontSize: 24 * c.u, padding: `${4 * c.u}px ${12 * c.u}px`, letterSpacing: 2 * c.u }}>DEC 17, 2026</div>
          <div style={{ fontFamily: SERIF, fontSize: 70 * c.u, lineHeight: 1, marginTop: 14 * c.u }}>Crum v. <Marker c={c} text="xAI Corp" at={2.4} size={70} /></div>
          <div style={{ fontWeight: 800, fontSize: 28 * c.u, letterSpacing: 3 * c.u, marginTop: 18 * c.u }}>U.S. DISTRICT COURT · N.D. TEXAS</div>
        </div>
      </Card>
      <Tag c={c} text="MOTHER + FIANCÉE SUE" x={0.5} y={0.93} at={2.8} bg={INK} size={52} rot={-1} />
    </>
  );
};

const S04: Shot = ({ c }) => (
  <>
    <Paper c={c} bg="#C9F2FF" dots="rgba(17,17,20,0.14)" blobs={["#FFF3A3", "#7CC8FF"]} />
    <Big c={c} text="BETTING" y={0.20} size={330} color={INK} />
    <Big c={c} text="ANALYST" y={0.33} size={330} color={COBALT} at={0.15} />
    <Sticker c={c} src="assets/cutouts/grok_football.png" x={0.5} y={0.56} h={0.34} rot={-12} fromY={-200} at={0.0} drift={22} />
    <Typing c={c} x={0.30} y={0.76} at={0.5} label="GROK · RECREATION" w={430} />
    <Tag c={c} text="FROM JUNE 2025" x={0.72} y={0.72} at={1.4} bg={INK} size={52} rot={3} />
    <Tag c={c} text="NO GAMBLING HISTORY" x={0.5} y={0.87} at={3.0} bg={YELLOW} color={INK} size={60} rot={-2} />
  </>
);

const Slip: React.FC<{ c: Ctx; x: number; y: number; at: number; rot: number; title: string; rows: string[]; strike?: string }> = ({ c, x, y, at, rot, title, rows, strike }) => (
  <Card c={c} x={x} y={y} w={430} h={360} at={at} rot={rot} bg={WHITE} z={60 + Math.round(x * 10)} fromX={x < 0.5 ? -500 : 500}>
    <div style={{ padding: `${22 * c.u}px ${26 * c.u}px`, fontFamily: SANS, color: INK }}>
      <div style={{ fontFamily: DISPLAY, fontSize: 52 * c.u, letterSpacing: 2 * c.u }}>{title}</div>
      <div style={{ borderTop: `${3 * c.u}px dashed ${INK}`, margin: `${10 * c.u}px 0` }} />
      {rows.map((r) => <div key={r} style={{ fontWeight: 800, fontSize: 32 * c.u, lineHeight: 1.5 }}>{r}</div>)}
      {strike ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: "52%", transform: "rotate(-8deg)", background: RED, color: WHITE, fontFamily: DISPLAY, fontSize: 50 * c.u, textAlign: "center", padding: `${6 * c.u}px 0`, opacity: pr(c, at + 0.9, 0.3) }}>{strike}</div>
      ) : null}
    </div>
  </Card>
);

const S05: Shot = ({ c }) => (
  <>
    <Paper c={c} bg={MINT} blobs={["#FFF3A3", "#7CE0A8"]} />
    <Big c={c} text="EVERY DAY" y={0.17} size={290} color={INK} />
    <Sticker c={c} src="assets/cutouts/grok_chips.png" x={0.5} y={0.66} h={0.34} at={0.0} rot={4} drift={12} z={30} />
    <Slip c={c} x={0.27} y={0.37} at={0.3} rot={-8} title="PARLAY" rows={["TEAM A  +120", "TEAM B  -140", "TEAM C  +210"]} />
    <Slip c={c} x={0.73} y={0.40} at={1.0} rot={7} title="BET SLIP" rows={["GAME 7 · TONIGHT", "STAKE  $200", "ODDS  2.4"]} strike="GAME NEVER HAPPENED" />
    <Tag c={c} text="ALLEGED" x={0.5} y={0.82} at={2.0} bg={RED} size={70} rot={-3} />
    <Tag c={c} text="TIPS ON GAMES THAT NEVER HAPPENED" x={0.5} y={0.90} at={2.6} bg={INK} size={34} rot={1} />
  </>
);

const S06: Shot = ({ c }) => {
  const val = Math.round(interpolate(OUT(cl((c.t - 0.3) / 1.4)), [0, 1], [84000, 0]));
  return (
    <>
      <Paper c={c} bg={YELLOW} blobs={["#FFF3A3", "#FF9F1C"]} />
      <Big c={c} text="$0" y={0.30} size={820} color={RED} />
      <Sticker c={c} src="assets/cutouts/grok_dollars.png" x={0.5} y={0.58} h={0.24} rot={-6} at={0.0} drift={20} />
      <Sticker c={c} src="assets/cutouts/grok_dollars.png" x={0.2 - 0.25 * pr(c, 1.4, 1.2)} y={0.45 + 0.1 * pr(c, 1.4, 1.2)} h={0.12} rot={-30 - 60 * pr(c, 1.4, 1.2)} at={0.0} drift={0} z={25} />
      <Sticker c={c} src="assets/cutouts/grok_dollars.png" x={0.8 + 0.25 * pr(c, 1.4, 1.2)} y={0.70 + 0.1 * pr(c, 1.4, 1.2)} h={0.12} rot={20 + 60 * pr(c, 1.4, 1.2)} at={0.0} drift={0} z={25} />
      <Card c={c} x={0.5} y={0.80} w={640} h={170} at={0.1} rot={0} bg={INK} z={110}>
        <div style={{ textAlign: "center", color: YELLOW, fontFamily: DISPLAY, fontSize: 112 * c.u, lineHeight: `${170 * c.u}px` }}>${val.toLocaleString("en-US")}</div>
      </Card>
      <Tag c={c} text="SAVINGS + 401(K)" x={0.5} y={0.92} at={0.9} bg={RED} size={52} rot={-2} />
    </>
  );
};

const S07: Shot = ({ c }) => {
  const check = pr(c, 1.3, 0.5);
  return (
    <>
      <Paper c={c} bg="#C8F7DC" dots="rgba(17,17,20,0.12)" blobs={["#FFFFFF", "#7CE0A8"]} />
      <Big c={c} text="NO." y={0.28} size={760} color={INK} />
      <Sticker c={c} src="assets/cutouts/grok_handset.png" x={0.5} y={0.54} h={0.36} at={0.0} rot={-4} drift={14} />
      <div style={{ position: "absolute", left: "50%", top: "73%", transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * check})`, opacity: check, zIndex: 130 }}>
        <svg width={260 * c.u} height={300 * c.u} viewBox="0 0 260 300">
          <path d="M130 10 L240 50 V140 C240 215 190 265 130 290 C70 265 20 215 20 140 V50 Z" fill="#22C55E" stroke={INK} strokeWidth="8" />
          <path d="M72 150 L115 195 L190 105" fill="none" stroke={WHITE} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="260" strokeDashoffset={260 * (1 - check)} />
        </svg>
      </div>
      <Tag c={c} text="GROK REFUSED" x={0.5} y={0.88} at={1.0} bg={INK} size={72} rot={-2} />
      <Tag c={c} text="CALL A HELPLINE" x={0.5} y={0.95} at={2.6} bg={"#22C55E"} color={INK} size={52} rot={2} />
    </>
  );
};

const S08: Shot = ({ c }) => {
  const hit = 0.7;
  const after = c.t >= hit;
  const glitch = c.t >= hit && c.t < hit + 0.14;
  const shake = c.t >= hit && c.t < hit + 0.5 ? Math.sin((c.t - hit) * 80) * 10 * c.u * (1 - (c.t - hit) / 0.5) : 0;
  const crack = pr(c, hit, 0.35);
  return (
    <>
      <Paper c={c} bg={after ? "#FFD2CC" : CREAM} blobs={after ? ["#FF8A7A", "#FFE08A"] : ["#FFE08A", "#B9C8FF"]} />
      <Big c={c} text="FAILED" y={0.28} size={500} color={RED} />
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
        <Sticker c={c} src="assets/cutouts/grok_padlock.png" x={0.5} y={0.56} h={0.46} at={0.0} rot={after ? -6 : 0} drift={6} />
        {glitch ? <Img src={img("assets/cutouts/grok_padlock.png")} style={{ position: "absolute", left: "52%", top: "56%", height: 0.46 * c.h, transform: "translate(-50%,-50%)", mixBlendMode: "multiply", filter: "hue-rotate(160deg) saturate(3)", opacity: 0.8, zIndex: 25 }} /> : null}
        {after ? (
          <svg style={{ position: "absolute", left: "50%", top: "56%", transform: "translate(-50%,-50%)", zIndex: 40 }} width={420 * c.u} height={700 * c.u} viewBox="0 0 420 700">
            <path d="M210 120 L180 250 L240 320 L190 420 L250 520 L225 620" fill="none" stroke={RED} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1000" strokeDashoffset={1000 * (1 - crack)} />
            <path d="M240 320 L330 300 M190 420 L100 450" fill="none" stroke={RED} strokeWidth="9" strokeLinecap="round" strokeDasharray="300" strokeDashoffset={300 * (1 - crack)} />
          </svg>
        ) : null}
      </div>
      {after ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: "80%", zIndex: 200, background: RED, color: WHITE, fontFamily: DISPLAY, fontSize: 110 * c.u, textAlign: "center", padding: `${12 * c.u}px 0`, transform: `translateX(${(1 - pr(c, hit, 0.25)) * -1200 * c.u}px) rotate(-2deg)`, boxShadow: `0 ${10 * c.u}px 0 ${INK}`, letterSpacing: 4 * c.u }}>⚠ GUARDRAIL FAILED</div>
      ) : null}
      <Tag c={c} text="ALLEGED" x={0.82} y={0.14} at={1.2} bg={INK} size={56} rot={4} />
      <Tag c={c} text="ASKED DIFFERENTLY" x={0.5} y={0.93} at={0.1} bg={YELLOW} color={INK} size={52} rot={-1} />
    </>
  );
};

const S09: Shot = ({ c }) => (
  <>
    <Paper c={c} bg="#FFE9DC" dots="rgba(17,17,20,0.10)" blobs={["#FFFFFF", "#FFC2A8"]} />
    <Big c={c} text="MAY 4" y={0.27} size={560} color={INK} sweep={false} />
    <Big c={c} text="2026" y={0.42} size={300} color="rgba(17,17,20,0.75)" sweep={false} at={0.3} />
    <Sticker c={c} src="assets/cutouts/grok_lily.png" x={0.5} y={0.68} h={0.30} at={0.2} fromY={260} drift={10} rot={-4} />
    <Tag c={c} text="RICHARD WEBB · 27" x={0.5} y={0.90} at={1.0} bg={INK} size={58} rot={0} />
  </>
);

const Brand: React.FC<{ c: Ctx; x: number; y: number; at: number; name: string; color: string; rot: number; stampAt: number }> = ({ c, x, y, at, name, color, rot, stampAt }) => (
  <>
    <Card c={c} x={x} y={y} w={380} h={170} at={at} rot={rot} bg={color} z={90 + Math.round(x * 10)} fromX={x < 0.5 ? -400 : x > 0.5 ? 400 : 0}>
      <div style={{ textAlign: "center", lineHeight: `${170 * c.u}px`, fontFamily: DISPLAY, fontSize: name.length > 9 ? 56 * c.u : 78 * c.u, color: WHITE, letterSpacing: 2 * c.u }}>{name}</div>
    </Card>
    <Stamp c={c} text="SUED" x={x + 0.12} y={y + 0.07} at={stampAt} size={54} rot={rot + 10} />
  </>
);

const S10: Shot = ({ c }) => (
  <>
    <Paper c={c} bg={CREAM} blobs={["#B9C8FF", "#FFE08A"]} />
    <Big c={c} text="NOT THE FIRST" y={0.18} size={190} color={INK} />
    <Sticker c={c} src="assets/cutouts/grok_files.png" x={0.5} y={0.63} h={0.30} at={0.0} drift={8} />
    <Brand c={c} x={0.28} y={0.37} at={0.2} name="OPENAI" color={INK} rot={-6} stampAt={1.1} />
    <Brand c={c} x={0.72} y={0.40} at={0.5} name="GOOGLE" color={COBALT} rot={5} stampAt={1.6} />
    <Brand c={c} x={0.5} y={0.82} at={0.9} name="CHARACTER.AI" color={RED} rot={-2} stampAt={2.1} />
  </>
);

const S11: Shot = ({ c }) => {
  const push = pr(c, 0.2, 0.9);
  return (
    <>
      <Paper c={c} bg={YELLOW} blobs={["#FFF3A3", "#FF9F1C"]} />
      <Big c={c} text="FIRST?" y={0.26} size={640} color={INK} />
      <Sticker c={c} src="assets/cutouts/grok_mics.png" x={0.5} y={0.64} h={0.26} at={0.0} drift={6} z={30} />
      <Card c={c} x={0.5} y={0.44} w={520} h={200} at={0.2} rot={-3} bg={INK} z={95}>
        <div style={{ textAlign: "center", lineHeight: `${200 * c.u}px`, fontFamily: DISPLAY, fontSize: 120 * c.u, color: WHITE, transform: `scale(${0.9 + 0.1 * push})` }}>GROK</div>
      </Card>
      <Tag c={c} text="PER BLOOMBERG" x={0.3} y={0.79} at={1.4} bg={COBALT} size={46} rot={-3} />
      <Typing c={c} x={0.5} y={0.88} at={2.2} label="XAI RESPONSE" text="No comment yet" w={560} />
    </>
  );
};

const S12: Shot = ({ c }) => {
  const land = 2.4;
  const swing = c.t < land ? interpolate(Easing.in(Easing.cubic)(cl(c.t / land)), [0, 1], [-60, 0]) : 0;
  const bounce = c.t >= land && c.t < land + 0.35 ? Math.sin((c.t - land) * 30) * 8 * (1 - (c.t - land) / 0.35) : 0;
  const shake = c.t >= land && c.t < land + 0.3 ? Math.sin((c.t - land) * 100) * 7 * c.u * (1 - (c.t - land) / 0.3) : 0;
  return (
    <>
      <Paper c={c} bg={CREAM} blobs={["#FFE08A", "#B9C8FF"]} />
      <Big c={c} text="WHO'S" y={0.16} size={330} color={INK} />
      <Big c={c} text="RESPONSIBLE?" y={0.28} size={210} color={RED} at={land - 0.3} />
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shake}px, ${shake / 2}px)` }}>
        <div style={{ position: "absolute", left: "50%", top: "60%", transformOrigin: "50% 90%", transform: `translate(-50%, -50%) rotate(${swing + bounce}deg)`, zIndex: 30 }}>
          <Img src={img("assets/cutouts/grok_gavel.png")} style={{ height: 0.44 * c.h, filter: `drop-shadow(0 ${24 * c.u}px ${26 * c.u}px rgba(17,17,20,0.4))` }} />
        </div>
      </div>
      <Tag c={c} text="ALLEGATIONS, NOT PROVEN" x={0.5} y={0.86} at={0.3} bg={INK} size={50} rot={-2} />
      <Tag c={c} text="THE COURT WILL DECIDE" x={0.5} y={0.93} at={2.8} bg={YELLOW} color={INK} size={46} rot={1} />
    </>
  );
};

const S13: Shot = ({ c }) => {
  const digits = "14416";
  const shown = Math.min(5, Math.floor(c.t / 0.16) + 1);
  return (
    <>
      <Paper c={c} bg={YELLOW} dots="rgba(17,17,20,0.18)" blobs={["#FFF3A3", "#FFFFFF"]} />
      <Big c={c} text="HELP" y={0.18} size={360} color={INK} />
      <Sticker c={c} src="assets/cutouts/grok_handset.png" x={0.5} y={0.44} h={0.30} at={0.0} rot={-6} drift={12} />
      <Big c={c} text={digits.slice(0, shown)} y={0.70} size={330} color={INK} sweep={false} z={60} />
      <Tag c={c} text="TELE-MANAS · INDIA" x={0.5} y={0.82} at={0.6} bg={INK} size={64} rot={-2} />
      <Tag c={c} text="FREE · 24/7" x={0.5} y={0.90} at={1.0} bg={RED} size={64} rot={2} />
      <Tag c={c} text="YOU ARE NOT ALONE" x={0.5} y={0.96} at={1.6} bg={WHITE} color={INK} size={42} rot={0} />
    </>
  );
};

const SHOTS: Record<string, { C: Shot; wipe: string; series?: boolean }> = {
  s01_hook: { C: S01, wipe: "" },
  s02_who: { C: S02, wipe: RED },
  s03_filed: { C: S03, wipe: COBALT },
  s04_analyst: { C: S04, wipe: YELLOW },
  s05_daily: { C: S05, wipe: COBALT },
  s06_gone: { C: S06, wipe: RED },
  s07_refused: { C: S07, wipe: "#22C55E" },
  s08_failed: { C: S08, wipe: RED },
  s09_date: { C: S09, wipe: CREAM },
  s10_others: { C: S10, wipe: COBALT },
  s11_first: { C: S11, wipe: RED },
  s12_who: { C: S12, wipe: YELLOW },
  s13_help: { C: S13, wipe: WHITE },
};

export const ProCaseFile: React.FC<{ shot?: string }> = ({ shot = "s01_hook" }) => {
  const c = useCtx();
  const S = SHOTS[shot] ?? SHOTS.s01_hook;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: CREAM }}>
      <AbsoluteFill style={{ transform: `scale(${1 + 0.035 * (c.t / c.dur)}) rotate(${Math.sin(c.t * 0.9) * 0.25}deg)`, transformOrigin: "50% 55%" }}>
        <S.C c={c} />
      </AbsoluteFill>
      <SeriesTag c={c} />
      {S.wipe ? <Wipe c={c} color={S.wipe} /> : null}
    </AbsoluteFill>
  );
};

const wrap = (C: React.FC<any>): React.FC<any> => (raw) => <C {...(raw?.props ?? raw)} />;
export const CASE_STYLES: Record<string, React.FC<any>> = { pro_case_file: wrap(ProCaseFile) };
