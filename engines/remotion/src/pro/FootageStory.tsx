import React from "react";
import { AbsoluteFill, Freeze, Img, interpolate, OffthreadVideo, useCurrentFrame, useVideoConfig } from "remotion";
import { useLayout } from "../core/layout";
import { EASE_IN_OUT, EASE_OUT } from "../core/motion";
import { resolveAsset, isVideo } from "../core/Media";
import { num, objs, ProTemplateProps, str } from "./shared";

/* ------------------------------------------------------------------------------------------------
 * pro_footage_story — cinematic footage-first Short look (reference: premium creator Shorts that
 * let real footage fill the frame, with an elegant two-voice caption: an italic serif phrase over
 * a clean sans phrase, warm film grade and warm light-leak washes on the beats).
 *
 * props:
 *  bg: { video? | image?, startSec?, focusX?, focusY?, freezeAt? (sec into the shot), punch? (scale
 *        after freeze), blur?, darken? (0-1), paper? (colour: plain bright paper instead of media),
 *        grade? ("warm" | "none"), push? (0.05), fill? (0-1: band height; 1 = full-bleed cover), bandY? (0.42) }
 *  big?: { text, at?, color?, y?, size? (px at 1080 wide), opacity? }  // giant serif BEHIND the layers
 *  layers[]: { image (transparent PNG cut-out), x, y, h, at?, in? ("pop"|"rise"|"none"), float?, sticker? (bool, default true) }
 *  caption?: { serif?, sans?, at?, y? (0-1, default 0.70), serifSize?, sansSize?, dark? (dark text for paper) }
 *  tags[]: { text, x, y, at, color?, bg?, size? }     // small pills
 *  stamps[]: { text, x, y, at, color?, rot?, size? }  // FAIL / PASSED rubber stamps
 *  strike?: { from, to, x, y, at, size? }             // a number struck out and replaced
 *  lines[]: { pts: [[x,y],...], at, dur?, color? }    // glowing wires drawn on
 *  terminal?: { title?, lines: string[], at?, y? }    // clean terminal card that types
 *  hex?: { at, x, y }                                 // a stream of hex bytes flowing right
 *  subscribe?: { at, dur?, channel? ("Uncovered Telugu") }                           // on-screen subscribe animation (no voice)
 *  footCredit?: string                                // small bottom-right footage credit (not "credit": the router draws that one top-left)
 *  series?: string                                    // small top-left series tag
 *  leak?: "in" | "out" | "both"; leakColors?: [a, b]  // warm light-leak wash at the cut (beats only)
 * ---------------------------------------------------------------------------------------------- */

const SERIF = "'Instrument Serif', 'Noto Serif', Georgia, serif";
const SANS = "'Inter', 'Noto Sans', system-ui, sans-serif";
const MONO = "'JetBrains Mono', 'DejaVu Sans Mono', Menlo, monospace";
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const n = (v: unknown, d: number) => (Number.isFinite(Number(v)) ? Number(v) : d);
const s = (v: unknown, d = "") => (typeof v === "string" ? v : typeof v === "number" ? String(v) : d);

/** 0..1 entrance progress, expo-out over `dur` seconds starting at `at`. */
const inP = (frame: number, fps: number, at: number, dur = 0.45) =>
  EASE_OUT(interpolate(frame, [at * fps, (at + dur) * fps], [0, 1], C));

/* ---------- background: footage / still / paper with a warm grade and a slow push-in ---------- */
const Background: React.FC<{ bg: Record<string, unknown> }> = ({ bg }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const L = useLayout();
  const paper = s(bg.paper);
  const push = n(bg.push, 0.05);
  const lin = interpolate(frame, [0, durationInFrames], [0, 1], C);
  const freezeAt = bg.freezeAt === undefined ? -1 : n(bg.freezeAt, -1);
  const frozen = freezeAt >= 0 && frame >= freezeAt * fps;
  const punch = frozen ? interpolate(frame, [freezeAt * fps, freezeAt * fps + 8], [1, n(bg.punch, 1)], { ...C, easing: EASE_OUT }) : 1;
  const scale = (1 + push * (EASE_IN_OUT(lin) * 0.6 + lin * 0.4)) * punch;
  const fx = n(bg.focusX, 50);
  const fy = n(bg.focusY, 50);
  if (paper) {
    return (
      <AbsoluteFill style={{ background: paper }}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 60%)" }} />
        <PaperTexture />
      </AbsoluteFill>
    );
  }
  const raw = s(bg.video) || s(bg.image);
  const url = resolveAsset(raw);
  const blur = n(bg.blur, 0) * L.u;
  const darken = n(bg.darken, 0);
  const warm = s(bg.grade, "warm") === "warm";
  const style: React.CSSProperties = {
    width: "100%", height: "100%", objectFit: "cover", objectPosition: `${fx}% ${fy}%`,
    filter: `${blur ? `blur(${blur}px) ` : ""}${warm ? "contrast(1.06) saturate(1.08) sepia(0.08) brightness(1.03)" : ""}`,
  };
  const start = n(bg.startSec, 0);
  // freeze-frame: hold the video on the frame at freezeAt (startFrom pins the clip time)
  const media = isVideo(raw) ? (
    frozen ? (
      <Freeze frame={Math.round(freezeAt * fps)}>
        <OffthreadVideo key="frozen" src={url} muted style={style} startFrom={Math.round(start * fps)} />
      </Freeze>
    ) : (
      <OffthreadVideo key="live" src={url} muted style={style} startFrom={Math.round(start * fps)} />
    )
  ) : (
    <Img src={url} style={style} />
  );
  const fill = n(bg.fill, 1);
  const bandH = fill * L.height;
  const band = fill < 1;
  // band mode: sharp footage in a tall band (more of the 16:9 frame visible) over a blurred copy of itself
  const bandMedia = band
    ? React.cloneElement(media, { style: { ...style, objectFit: "cover", objectPosition: `${fx}% ${fy}%` } })
    : null;
  const blurredBack = band
    ? React.cloneElement(media, { key: "back", style: { ...style, filter: `blur(${40 * L.u}px) brightness(0.55) saturate(1.1)` } })
    : null;
  return (
    <AbsoluteFill style={{ background: "#120E0B", overflow: "hidden" }}>
      {band ? (
        <>
          <AbsoluteFill style={{ transform: "scale(1.2)" }}>{blurredBack}</AbsoluteFill>
          <div style={{
            position: "absolute", left: 0, right: 0, top: `${n(bg.bandY, 0.42) * 100}%`, height: bandH, transform: `translateY(-50%) scale(${scale})`,
            overflow: "hidden", WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 7%, #000 93%, transparent 100%)",
          }}>{bandMedia}</div>
        </>
      ) : (
        <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `${fx}% ${fy}%` }}>{media}</AbsoluteFill>
      )}
      {warm ? (
        <>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,170,110,0.10) 0%, rgba(255,120,90,0.04) 45%, rgba(20,10,5,0.0) 60%)", mixBlendMode: "screen" }} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(10,6,3,0.42) 100%)" }} />
        </>
      ) : null}
      {darken > 0 ? <AbsoluteFill style={{ background: `rgba(10,7,5,${darken})` }} /> : null}
      {/* soft floor so captions read on any footage */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 52%, rgba(8,5,3,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Static fine paper grain (SVG noise; static, never an animated gradient). */
const PaperTexture: React.FC = () => (
  <AbsoluteFill style={{ opacity: 0.18, mixBlendMode: "multiply" }}>
    <svg width="100%" height="100%">
      <filter id="pn">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.3  0 0 0 0.55 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#pn)" />
    </svg>
  </AbsoluteFill>
);

/** Film grain over footage: static noise texture shifted each frame (cheap, no gradients). */
const FilmGrain: React.FC = () => {
  const frame = useCurrentFrame();
  const off = (frame * 53) % 97;
  return (
    <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay", transform: `translate(${-off % 40}px, ${-(off * 3) % 40}px) scale(1.1)` }}>
      <svg width="100%" height="100%">
        <filter id="fg">
          <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="1" seed={frame % 7} stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#fg)" />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- giant serif text behind the cut-outs ---------- */
const Big: React.FC<{ b: Record<string, unknown> }> = ({ b }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const at = n(b.at, 0);
  const p = at <= 0 ? 1 : inP(frame, fps, at, 0.6);
  const size = n(b.size, 520) * L.u;
  return (
    <div style={{
      position: "absolute", left: 0, right: 0, top: `${n(b.y, 0.40) * 100}%`, transform: `translateY(-50%) translateY(${(1 - p) * 60 * L.u}px) scale(${1.04 - 0.04 * p})`,
      textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: size, lineHeight: 0.9, letterSpacing: -0.02 * size,
      color: s(b.color, "#E8622C"), opacity: p * n(b.opacity, 1), whiteSpace: "nowrap", textShadow: b.shadow ? `0 ${8 * L.u}px ${40 * L.u}px rgba(0,0,0,0.55)` : undefined,
    }}>{s(b.text)}</div>
  );
};

/* ---------- cut-out layers with a white sticker edge ---------- */
const Layer: React.FC<{ l: Record<string, unknown>; i: number }> = ({ l, i }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const at = n(l.at, 0);
  const kind = s(l.in, at <= 0 ? "none" : "pop");
  const p = kind === "none" ? 1 : inP(frame, fps, at, 0.55);
  const bob = Math.sin((frame / fps) * 1.6 + i) * n(l.float, 6) * L.u;
  const h = n(l.h, 0.4) * L.height;
  const sticker = l.sticker !== false;
  const edge = 7 * L.u;
  const filt = sticker
    ? `drop-shadow(${edge}px 0 0 #fff) drop-shadow(-${edge}px 0 0 #fff) drop-shadow(0 ${edge}px 0 #fff) drop-shadow(0 -${edge}px 0 #fff) drop-shadow(0 ${26 * L.u}px ${34 * L.u}px rgba(40,20,5,0.35))`
    : `drop-shadow(0 ${26 * L.u}px ${34 * L.u}px rgba(40,20,5,0.35))`;
  const y0 = kind === "rise" ? (1 - p) * 120 * L.u : 0;
  const sc = kind === "pop" ? 0.82 + 0.18 * p : 1;
  return (
    <div style={{
      position: "absolute", left: `${n(l.x, 0.5) * 100}%`, top: `${n(l.y, 0.5) * 100}%`, height: h, width: 0,
      overflow: "visible",
      transform: `translateY(-50%) translateY(${y0 + bob}px) scale(${sc}) rotate(${n(l.rot, 0)}deg)`, opacity: Math.min(1, p * 1.4),
    }}>
      <Img src={resolveAsset(l.image)} style={{ position: "absolute", left: 0, top: 0, transform: "translateX(-50%)", height: "100%", width: "auto", maxWidth: "none", filter: filt, ...(l.fadeBottom ? { WebkitMaskImage: "linear-gradient(180deg, #000 0%, #000 80%, transparent 100%)" } : {}) }} />
    </div>
  );
};

/* ---------- two-voice caption: italic serif + clean sans, words rise in ---------- */
const Caption: React.FC<{ c: Record<string, unknown> }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const at = n(c.at, 0);
  const dark = c.dark === true;
  const col = dark ? "#1B140F" : "#FFFFFF";
  const shadow = dark ? "none" : `0 ${4 * L.u}px ${22 * L.u}px rgba(0,0,0,0.55), 0 0 ${2 * L.u}px rgba(0,0,0,0.35)`;
  const words = [
    ...s(c.serif).split(" ").filter(Boolean).map((w) => ({ w, serif: true })),
    ...s(c.sans).split(" ").filter(Boolean).map((w) => ({ w, serif: false })),
  ];
  const serifN = s(c.serif).split(" ").filter(Boolean).length;
  const word = (w: { w: string; serif: boolean }, k: number) => {
    // frame 1 rule: a caption with at <= 0 is already complete
    const p = at <= 0 && frame < 2 ? 1 : inP(frame, fps, Math.max(0, at) + k * 0.07, 0.45);
    return (
      <span key={k} style={{
        display: "inline-block", marginRight: (w.serif ? 0.22 : 0.26) * (w.serif ? n(c.serifSize, 132) : n(c.sansSize, 66)) * L.u,
        opacity: p, transform: `translateY(${(1 - p) * 26 * L.u}px)`, filter: p < 1 ? `blur(${(1 - p) * 10 * L.u}px)` : undefined,
      }}>{w.w}</span>
    );
  };
  return (
    <div style={{ position: "absolute", left: 60 * L.u, right: 60 * L.u, top: `${n(c.y, 0.70) * 100}%`, transform: "translateY(-50%)", textAlign: "center", color: col, textShadow: shadow }}>
      {serifN ? (
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: n(c.serifSize, 132) * L.u, lineHeight: 1.0, letterSpacing: -0.5 * L.u }}>
          {words.slice(0, serifN).map((w, k) => word(w, k))}
        </div>
      ) : null}
      {words.length > serifN ? (
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: n(c.sansSize, 66) * L.u, lineHeight: 1.15, letterSpacing: 1.5 * L.u, textTransform: "uppercase", marginTop: 6 * L.u }}>
          {words.slice(serifN).map((w, k) => word(w, serifN + k))}
        </div>
      ) : null}
    </div>
  );
};

/* ---------- small pills, stamps, strike, lines ---------- */
const Tag: React.FC<{ t: Record<string, unknown> }> = ({ t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const p = inP(frame, fps, n(t.at, 0), 0.4);
  const size = n(t.size, 46) * L.u;
  return (
    <div style={{
      position: "absolute", left: `${n(t.x, 0.5) * 100}%`, top: `${n(t.y, 0.5) * 100}%`, transform: `translate(-50%, -50%) translateY(${(1 - p) * 18 * L.u}px) scale(${0.9 + 0.1 * p})`,
      opacity: p, fontFamily: SANS, fontWeight: 700, fontSize: size, letterSpacing: 0.5 * L.u, color: s(t.color, "#1B140F"), background: s(t.bg, "rgba(255,250,244,0.94)"),
      padding: `${size * 0.32}px ${size * 0.62}px`, borderRadius: size * 0.6, whiteSpace: "nowrap", boxShadow: `0 ${8 * L.u}px ${24 * L.u}px rgba(0,0,0,0.28)`,
    }}>{s(t.text)}</div>
  );
};

const Stamp: React.FC<{ t: Record<string, unknown> }> = ({ t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const at = n(t.at, 0);
  const p = inP(frame, fps, at, 0.28);
  const size = n(t.size, 120) * L.u;
  const color = s(t.color, "#22A55B");
  return (
    <div style={{
      position: "absolute", left: `${n(t.x, 0.5) * 100}%`, top: `${n(t.y, 0.4) * 100}%`,
      transform: `translate(-50%, -50%) rotate(${n(t.rot, -6)}deg) scale(${1.7 - 0.7 * p})`, opacity: p,
      fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: 4 * L.u, color, border: `${8 * L.u}px solid ${color}`,
      padding: `${size * 0.08}px ${size * 0.28}px`, borderRadius: 18 * L.u, background: "rgba(255,255,255,0.88)", whiteSpace: "nowrap",
    }}>{s(t.text)}</div>
  );
};

const Strike: React.FC<{ t: Record<string, unknown> }> = ({ t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const at = n(t.at, 0.6);
  const line = inP(frame, fps, at, 0.35);
  const swap = inP(frame, fps, at + 0.45, 0.4);
  const size = n(t.size, 170) * L.u;
  return (
    <div style={{ position: "absolute", left: `${n(t.x, 0.5) * 100}%`, top: `${n(t.y, 0.4) * 100}%`, transform: "translate(-50%, -50%)", textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: size, color: "#fff", textShadow: `0 ${6 * L.u}px ${30 * L.u}px rgba(0,0,0,0.6)` }}>
      <div style={{ position: "relative", display: "inline-block", opacity: 1 - 0.55 * swap }}>
        {s(t.from)}
        <div style={{ position: "absolute", left: "-6%", top: "52%", height: 14 * L.u, width: `${112 * line}%`, background: "#FF3B30", borderRadius: 8 * L.u, transform: "rotate(-4deg)" }} />
      </div>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, color: "#FFB38A", fontSize: size * 1.05, opacity: swap, transform: `translateY(${(1 - swap) * 30 * L.u}px)` }}>{s(t.to)}</div>
    </div>
  );
};

const Lines: React.FC<{ items: Record<string, unknown>[] }> = ({ items }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  return (
    <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id="lg" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={6 * L.u} /></filter>
      </defs>
      {items.map((it, i) => {
        const pts = (Array.isArray(it.pts) ? (it.pts as number[][]) : []).map(([x, y]) => `${x * L.width},${y * L.height}`);
        if (pts.length < 2) return null;
        const d = `M ${pts.join(" L ")}`;
        const p = inP(frame, fps, n(it.at, 0), n(it.dur, 0.6));
        const col = s(it.color, "#FFB38A");
        return (
          <g key={i} opacity={p > 0 ? 1 : 0}>
            <path d={d} pathLength={1} stroke={col} strokeWidth={14 * L.u} fill="none" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} filter="url(#lg)" opacity={0.8} />
            <path d={d} pathLength={1} stroke="#FFF6EE" strokeWidth={5 * L.u} fill="none" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
          </g>
        );
      })}
    </svg>
  );
};

const Terminal: React.FC<{ t: Record<string, unknown> }> = ({ t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const at = n(t.at, 0);
  const p = inP(frame, fps, at, 0.45);
  const lines = Array.isArray(t.lines) ? (t.lines as unknown[]).map((x) => String(x)) : [];
  const cps = 38; // characters per second
  let budget = Math.max(0, (frame / fps - at - 0.25) * cps);
  const size = 40 * L.u;
  return (
    <div style={{
      position: "absolute", left: 70 * L.u, right: 70 * L.u, top: `${n(t.y, 0.36) * 100}%`, transform: `translateY(-50%) translateY(${(1 - p) * 40 * L.u}px)`, opacity: p,
      background: "rgba(24,18,14,0.92)", borderRadius: 26 * L.u, boxShadow: `0 ${30 * L.u}px ${80 * L.u}px rgba(0,0,0,0.5)`, border: `${2 * L.u}px solid rgba(255,190,140,0.25)`, overflow: "hidden",
    }}>
      <div style={{ display: "flex", gap: 12 * L.u, padding: `${20 * L.u}px ${26 * L.u}px`, borderBottom: `${2 * L.u}px solid rgba(255,255,255,0.08)`, alignItems: "center" }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 20 * L.u, height: 20 * L.u, borderRadius: 99, background: c }} />)}
        <div style={{ marginLeft: 16 * L.u, fontFamily: SANS, fontWeight: 600, fontSize: 28 * L.u, color: "rgba(255,240,228,0.7)" }}>{s(t.title, "terminal")}</div>
      </div>
      <div style={{ padding: `${26 * L.u}px ${34 * L.u}px ${34 * L.u}px`, fontFamily: MONO, fontSize: size, lineHeight: 1.45, color: "#FFE9D6", minHeight: size * 1.45 * Math.max(2, lines.length) }}>
        {lines.map((ln, i) => {
          const shown = ln.slice(0, Math.max(0, Math.floor(budget)));
          budget -= ln.length + 6;
          const caret = shown.length < ln.length && shown.length > 0 && Math.floor(frame / 8) % 2 === 0;
          return (
            <div key={i} style={{ color: i === 0 ? "#FF9F6B" : "#FFE9D6", whiteSpace: "pre-wrap" }}>
              {shown}{caret ? "▍" : ""}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Hex: React.FC<{ t: Record<string, unknown> }> = ({ t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const at = n(t.at, 0);
  const tt = frame / fps - at;
  if (tt < 0) return null;
  const rows = 9;
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => {
        const bytes = Array.from({ length: 6 }).map((__, k) => ((r * 37 + k * 91 + 13) % 256).toString(16).toUpperCase().padStart(2, "0")).join(" ");
        const x = n(t.x, 0.5) + ((tt * 0.22 + r * 0.11) % 0.6);
        const op = interpolate(x - n(t.x, 0.5), [0, 0.08, 0.45, 0.6], [0, 0.9, 0.6, 0], C);
        return (
          <div key={r} style={{ position: "absolute", left: `${x * 100}%`, top: `${(n(t.y, 0.45) + (r - rows / 2) * 0.022) * 100}%`, fontFamily: MONO, fontSize: 30 * L.u, color: "#FFB38A", opacity: op, whiteSpace: "nowrap", textShadow: `0 0 ${12 * L.u}px rgba(255,150,90,0.8)` }}>{bytes}</div>
        );
      })}
    </>
  );
};

/* ---------- on-screen subscribe animation (no voice) ---------- */
const Subscribe: React.FC<{ t: Record<string, unknown> }> = ({ t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const at = n(t.at, 0);
  const dur = n(t.dur, 2.2);
  const tt = frame / fps - at;
  if (tt < 0 || tt > dur) return null;
  const inn = EASE_OUT(interpolate(tt, [0, 0.4], [0, 1], C));
  const out = EASE_IN_OUT(interpolate(tt, [dur - 0.35, dur], [0, 1], C));
  const tap = interpolate(tt, [0.75, 0.9, 1.0], [1, 0.86, 1], C);
  const done = tt >= 0.9;
  const cx = interpolate(tt, [0.3, 0.75], [1.25, 0.86], { ...C, easing: EASE_OUT });
  const cy = interpolate(tt, [0.3, 0.75], [1.9, 1.0], { ...C, easing: EASE_OUT });
  const h = 104 * L.u;
  return (
    <div style={{ position: "absolute", left: "50%", top: `${0.20 * 100}%`, transform: `translate(-50%, -50%) translateY(${(-1 + inn) * 160 * L.u - out * 160 * L.u}px) scale(1.3)`, opacity: 1 - out }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 * L.u, background: "#FFFFFF", borderRadius: h, padding: `0 ${18 * L.u}px 0 ${18 * L.u}px`, height: h, boxShadow: `0 ${16 * L.u}px ${48 * L.u}px rgba(0,0,0,0.35)`, transform: `scale(${tap})` }}>
        <div style={{ width: 76 * L.u, height: 76 * L.u, borderRadius: 99, background: "linear-gradient(135deg,#FF9F6B,#E8622C)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 50 * L.u, color: "#fff" }}>{(typeof t.channel === "string" && t.channel ? t.channel : "Uncovered Telugu").charAt(0).toLowerCase()}</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38 * L.u, color: "#1B140F", whiteSpace: "nowrap" }}>{typeof t.channel === "string" && t.channel ? t.channel : "Uncovered Telugu"}</div>
        <div style={{ background: done ? "#ECE7E1" : "#E5312B", color: done ? "#1B140F" : "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 34 * L.u, borderRadius: 60 * L.u, padding: `${16 * L.u}px ${30 * L.u}px`, whiteSpace: "nowrap" }}>
          {done ? "Subscribed ✓" : "Subscribe"}
        </div>
      </div>
      {/* cursor */}
      <svg width={54 * L.u} height={54 * L.u} viewBox="0 0 24 24" style={{ position: "absolute", left: `${cx * 100}%`, top: cy * h, transform: `scale(${tap})` }}>
        <path d="M5 2l14 10-6 1.5L16 21l-3 1-3-7.5L5 18z" fill="#fff" stroke="#1B140F" strokeWidth={1.5} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/* ---------- warm light leak at the cut ---------- */
const Leak: React.FC<{ mode: string; colors: string[] }> = ({ mode, colors }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const len = 10;
  let a = 0;
  if ((mode === "in" || mode === "both") && frame < len) a = interpolate(frame, [0, len], [1, 0], C);
  if ((mode === "out" || mode === "both") && frame > durationInFrames - len) a = Math.max(a, interpolate(frame, [durationInFrames - len, durationInFrames], [0, 1], C));
  if (a <= 0) return null;
  const [c1, c2] = colors;
  return (
    <>
      <AbsoluteFill style={{ background: `linear-gradient(120deg, ${c1} 0%, ${c2} 55%, rgba(255,240,220,0.9) 100%)`, opacity: 0.85 * a, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "#FFF3E8", opacity: 0.35 * a }} />
    </>
  );
};

export const ProFootageStory: React.FC<ProTemplateProps> = ({ props }) => {
  const L = useLayout();
  const bg = (props.bg && typeof props.bg === "object" ? props.bg : {}) as Record<string, unknown>;
  const paper = !!s(bg.paper);
  const big = props.big && typeof props.big === "object" ? (props.big as Record<string, unknown>) : null;
  const cap = props.caption && typeof props.caption === "object" ? (props.caption as Record<string, unknown>) : null;
  const strike = props.strike && typeof props.strike === "object" ? (props.strike as Record<string, unknown>) : null;
  const term = props.terminal && typeof props.terminal === "object" ? (props.terminal as Record<string, unknown>) : null;
  const hex = props.hex && typeof props.hex === "object" ? (props.hex as Record<string, unknown>) : null;
  const sub = props.subscribe && typeof props.subscribe === "object" ? (props.subscribe as Record<string, unknown>) : null;
  const leakColors = Array.isArray(props.leakColors) ? (props.leakColors as string[]) : ["#FFB38A", "#FF7AA2"];
  const credit = str(props, "footCredit");
  const series = str(props, "series");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Background bg={bg} />
      {big ? <Big b={big} /> : null}
      {objs(props, "layers").map((l, i) => <Layer key={i} l={l} i={i} />)}
      {objs(props, "lines").length ? <Lines items={objs(props, "lines")} /> : null}
      {hex ? <Hex t={hex} /> : null}
      {term ? <Terminal t={term} /> : null}
      {objs(props, "tags").map((t, i) => <Tag key={i} t={t} />)}
      {strike ? <Strike t={strike} /> : null}
      {objs(props, "stamps").map((t, i) => <Stamp key={i} t={t} />)}
      {cap ? <Caption c={{ dark: paper, ...cap }} /> : null}
      {sub ? <Subscribe t={sub} /> : null}
      {paper ? null : <FilmGrain />}
      {series ? (
        <div style={{ position: "absolute", left: 56 * L.u, top: 120 * L.u, fontFamily: SANS, fontWeight: 700, fontSize: 28 * L.u, letterSpacing: 3 * L.u, color: paper ? "rgba(27,20,15,0.75)" : "rgba(255,255,255,0.85)", textShadow: paper ? "none" : "0 2px 10px rgba(0,0,0,0.5)" }}>{series}</div>
      ) : null}
      {credit ? (
        <div style={{ position: "absolute", right: 40 * L.u, bottom: 330 * L.u, fontFamily: SANS, fontWeight: 600, fontSize: 24 * L.u, color: "rgba(255,255,255,0.72)", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>{credit}</div>
      ) : null}
      <Leak mode={str(props, "leak", "none")} colors={leakColors} />
    </AbsoluteFill>
  );
};

export default ProFootageStory;
void num;
