import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, useCurrentFrame } from "remotion";
import { TELUGU_FONT_STACK, useLayout } from "../core/layout";
import { resolveAsset, SmartMedia } from "../core/Media";
import { impactShake } from "../core/motion";
import { ProScene } from "../core/ProScene";
import { list, num, objs, ProTemplateProps, str } from "./shared";

/*
 * vox_skill — Vox-style layer stack over real footage, built from the installed skills:
 *  - vox-explainer: paper grain + halftone, torn-paper kinetic type strips, marker call-out circle,
 *    dot grid, stamp, motion on twos (every pose held 2 frames), no typewriter, no glow.
 *  - motion-effects: #09 masked type (word rises out of a mask), #14 glass focus panel, #15 flowing paths (threads).
 *  - animated-chart: counter and bar whose values never change, only the motion does.
 * Layers are optional; one idea per shot. Text stays out of the caption band.
 *
 * props:
 *  media|video|image, speed, focusX, focusY, darken, grayscaleAtSec (desaturate footage)
 *  punch: [{ atSec, scale }]          punch-in on key words (eases, then holds)
 *  iris: true                         opens on a circle iris (match cut from a round object)
 *  strips: [{ text, atSec, color?, highlight? }]  torn-paper kinetic type, slam in, stacked from y=stripTop
 *  stripTop (0-1 of height, default 0.14)
 *  masked: { text, atSec, sub? }      masked type reveal (TELEPATHY)
 *  circle: { x, y, r, atSec, label? } marker circle drawn round a point (0-1 coords)
 *  threads: { x, y, count, atSec, retractAtSec?, keep? } flowing paths out of a point; retract leaves `keep` (0-1)
 *  counter: { value, atSec, label, suffix? } glass-focus counter
 *  bar: { from, to, atSec, label, color? } bar that drops/rises, labels fixed
 *  stamp: { text, atSec, sub? } rotated stamp slam with shake
 *  grid: { rows, cols, atSec, fadeSec, label? } dot grid fading row by row
 *  split: { left, right, atSec }       two answers split screen
 */

const PAPER = "#FBF7EE";
const NAVY = "#14213D";
const RED = "#B8312A";
const YELLOW = "#F2C230";

const twos = (f: number) => f - (f % 2);
const pt = (o: Record<string, unknown> | undefined, k: string, d: number) => (o ? num(o, k, d) : d);

const Grain: React.FC<{ frame: number }> = ({ frame }) => {
  const seed = Math.floor(twos(frame) / 2) % 8;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", opacity: 0.22 }}>
      <svg width="100%" height="100%">
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
        <pattern id="ht" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="4.5" cy="4.5" r="1.4" fill="#000" opacity="0.35" />
        </pattern>
        <rect width="100%" height="100%" fill="url(#ht)" opacity="0.35" />
      </svg>
    </AbsoluteFill>
  );
};

const TornStrip: React.FC<{ text: string; color: string; ink: string; size: number; u: number; p: number; highlight: string[]; seed: number }> = ({ text, color, ink, size, u, p, highlight, seed }) => {
  const teeth = Array.from({ length: 24 }, (_, i) => ((Math.sin(i * 12.9898 + seed) * 43758.5453) % 1 + 1) % 1);
  const path = (top: boolean) =>
    teeth.map((t, i) => `${(i / 23) * 100}% ${top ? t * 9 : 100 - t * 9}%`).join(",");
  const words = text.split(" ");
  return (
    <div
      style={{
        transform: `translateX(${(1 - p) * -120}%) rotate(${-1.6 + seed % 3}deg) scale(${interpolate(p, [0, 0.8, 1], [1.25, 0.97, 1])})`,
        opacity: p > 0 ? 1 : 0,
        alignSelf: "center",
        filter: `drop-shadow(0 ${6 * u}px ${10 * u}px rgba(0,0,0,0.45))`,
      }}
    >
      <div
        style={{
          background: color,
          padding: `${22 * u}px ${44 * u}px`,
          clipPath: `polygon(${path(true)}, ${path(false).split(",").reverse().join(",")})`,
          fontFamily: TELUGU_FONT_STACK,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1.3,
          color: ink,
          maxWidth: "88vw",
          textAlign: "center",
        }}
      >
        {words.map((w, i) => (
          <span key={i} style={highlight.some((h) => w.includes(h)) ? { background: YELLOW, color: NAVY, padding: `0 ${8 * u}px` } : undefined}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const VoxSkill: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const raw = useCurrentFrame();
  const frame = twos(raw); // motion on twos
  const L = useLayout();
  const fps = L.fps;
  const W = L.width;
  const H = L.height;
  const u = L.u;
  const at = (s: number) => Math.round(s * fps);
  const prog = (startSec: number, durSec = 0.35) =>
    interpolate(frame, [at(startSec), at(startSec + durSec)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });

  const src = str(props, "media") || str(props, "video") || str(props, "image");

  // punch-ins
  let scale = 1 + 0.04 * (raw / Math.max(1, L.durationInFrames)); // slow drift so frames never sit still
  for (const pch of objs(props, "punch")) scale *= 1 + (num(pch, "scale", 1.18) - 1) * prog(num(pch, "atSec", 0), 0.18);
  const gAt = props.grayscaleAtSec !== undefined ? num(props, "grayscaleAtSec", 0) : -1;
  const gray = gAt >= 0 ? prog(gAt, 0.8) : 0;
  const iris = props.iris ? interpolate(raw, [0, 6], [12, 75], { extrapolateRight: "clamp", easing: Easing.bezier(0.65, 0, 0.35, 1) }) : 100;

  // strips
  const strips = objs(props, "strips");
  const stripTop = num(props, "stripTop", 0.14) * H;
  const stripSize = L.type.h1 * 0.92;

  // shake on stamp / strips landing
  const shakeAt = props.stamp ? at(pt(props.stamp as Record<string, unknown>, "atSec", 0.4)) : strips.length ? at(num(strips[0], "atSec", 0.1)) : -99;
  const shake = impactShake(raw, shakeAt + 2, u, 12);

  const circle = props.circle as Record<string, unknown> | undefined;
  const threads = props.threads as Record<string, unknown> | undefined;
  const counter = props.counter as Record<string, unknown> | undefined;
  const bar = props.bar as Record<string, unknown> | undefined;
  const stamp = props.stamp as Record<string, unknown> | undefined;
  const grid = props.grid as Record<string, unknown> | undefined;
  const masked = props.masked as Record<string, unknown> | undefined;
  const split = props.split as Record<string, unknown> | undefined;
  const bottomLimit = L.captionBand.top - 30 * u;

  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<AbsoluteFill style={{ background: props.cutout ? PAPER : NAVY }} />}>
      <AbsoluteFill style={{ clipPath: `circle(${iris}% at 50% 50%)`, transform: `translate(${shake.x}px, ${shake.y}px)` }}>
        {/* footage, the hero */}
        <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `${num(props, "focusX", 50)}% ${num(props, "focusY", 45)}%`, filter: `grayscale(${gray}) contrast(${1 + gray * 0.15})` }}>
          {src ? (
            <SmartMedia src={src} fit={(str(props, "fit") as "cover") || "cover"} move="none" darken={num(props, "darken", 0.12)} speed={num(props, "speed", 1)} focusX={num(props, "focusX", 50)} focusY={num(props, "focusY", 50)} />
          ) : (
            <AbsoluteFill style={{ background: NAVY }} />
          )}
        </AbsoluteFill>

        {/* collage mode (vox-explainer cut-out): newsprint paper, B&W cut-out with white sticker edge, dashed arrow, doodles */}
        {str(props, "cutout") ? (() => {
          const bob = Math.sin(frame / fps * 1.4) * 6 * u;
          const inP = interpolate(raw, [0, 8], [0.35, 1], { extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
          const arrowP = prog(num(props, "arrowAtSec", 0.9), 0.6);
          const lines = Array.from({ length: 34 }, (_, i) => i);
          return (
            <AbsoluteFill style={{ background: PAPER }}>
              {/* newsprint columns + grid */}
              <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.5 }}>
                <pattern id="grid" width={40 * u} height={40 * u} patternUnits="userSpaceOnUse"><path d={`M ${40 * u} 0 L 0 0 0 ${40 * u}`} fill="none" stroke="#d8cfbd" strokeWidth={1} /></pattern>
                <rect width={W} height={H} fill="url(#grid)" />
                {lines.map((i) => (
                  <g key={i} opacity={0.55}>
                    <rect x={40 * u} y={H * 0.36 + i * 26 * u} width={W * 0.36 - ((i * 53) % 90) * u} height={7 * u} fill="#b9ae99" />
                    <rect x={W * 0.6} y={H * 0.08 + i * 22 * u} width={W * 0.34 - ((i * 31) % 70) * u} height={6 * u} fill="#c9bfab" />
                  </g>
                ))}
                <circle cx={W * 0.83} cy={H * 0.30} r={70 * u} fill="none" stroke={NAVY} strokeWidth={3 * u} strokeDasharray={`${8 * u} ${10 * u}`} />
                <path d={`M ${W * 0.08} ${H * 0.30} q ${30 * u} ${-40 * u} ${60 * u} 0 t ${60 * u} 0 t ${60 * u} 0`} fill="none" stroke={RED} strokeWidth={5 * u} />
                <circle cx={W * 0.16} cy={H * 0.62} r={52 * u} fill={RED} opacity={0.85} />
                <circle cx={W * 0.9} cy={H * 0.66} r={34 * u} fill={YELLOW} />
              </svg>
              {/* the cut-out */}
              <div style={{ position: "absolute", right: W * 0.02, bottom: H - (L.captionBand.top - 10 * u), height: H * num(props, "cutoutHeight", 0.5), display: "flex", justifyContent: "flex-end", alignItems: "flex-end", maxWidth: W * 0.96,
                transform: `translateY(${(1 - inP) * 160 * u + bob}px) rotate(${(1 - inP) * 4}deg)`, opacity: inP > 0 ? 1 : 0 }}>
                <Img src={resolveAsset(str(props, "cutout"))} style={{ height: "100%", width: "auto", maxWidth: W * 0.96, objectFit: "contain", display: "block",
                  filter: `drop-shadow(0 ${10 * u}px ${16 * u}px rgba(0,0,0,0.35))` }} />
              </div>
              {/* dashed arrow from the headline to the person */}
              <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
                <path d={`M ${W * 0.22} ${H * 0.30} C ${W * 0.18} ${H * 0.42}, ${W * 0.26} ${H * 0.48}, ${W * 0.42} ${H * 0.50}`} fill="none" stroke={RED}
                  strokeWidth={6 * u} strokeDasharray={`${16 * u} ${12 * u}`} pathLength={1000} style={{ strokeDashoffset: 0 }}
                  opacity={arrowP} />
                <path d={`M ${W * 0.42} ${H * 0.50} l ${-30 * u} ${-18 * u} M ${W * 0.42} ${H * 0.50} l ${-24 * u} ${24 * u}`} stroke={RED} strokeWidth={6 * u} strokeLinecap="round" opacity={arrowP} />
              </svg>
            </AbsoluteFill>
          );
        })() : null}
        {/* top scrim so the paper strips read */}
        <AbsoluteFill style={{ opacity: str(props, "cutout") ? 0 : 1, background: `linear-gradient(180deg, rgba(10,14,28,0.55) 0%, rgba(10,14,28,0) 32%, rgba(10,14,28,0) 62%, rgba(10,14,28,0.45) 100%)` }} />

        {/* flowing paths: threads out of the chip (motion-effects #15) */}
        {threads ? (() => {
          const cx = pt(threads, "x", 0.5) * W, cy = pt(threads, "y", 0.5) * H;
          const n = Math.max(4, Math.min(64, pt(threads, "count", 64)));
          const grow = prog(pt(threads, "atSec", 0.3), 1.4);
          const rAt = threads.retractAtSec !== undefined ? pt(threads, "retractAtSec", 99) : 99;
          const retract = prog(rAt, 1.2);
          const keep = pt(threads, "keep", 0.15);
          return (
            <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: n }, (_, i) => {
                const a = Math.PI * (0.15 + 0.7 * (i / (n - 1)));
                const len = (380 + ((i * 37) % 140)) * u * pt(threads, "len", 1);
                const ex = cx + Math.cos(a) * len * 0.75, ey = cy + Math.sin(a) * len;
                const c1x = cx + Math.cos(a) * 60 * u, c1y = cy + 140 * u;
                const lost = i / n >= keep; // 85% of threads retract
                const k = Math.max(0, grow - (lost ? retract : 0));
                const d = `M ${cx} ${cy} Q ${c1x} ${c1y} ${ex} ${ey}`;
                return (
                  <path key={i} d={d} fill="none" stroke={lost && retract > 0 ? RED : YELLOW} strokeWidth={3 * u} strokeLinecap="round"
                    pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} opacity={0.9} />
                );
              })}
              <circle cx={cx} cy={cy} r={34 * u} fill={PAPER} stroke={NAVY} strokeWidth={5 * u} opacity={grow > 0 ? 1 : 0} />
            </svg>
          );
        })() : null}

        {/* marker call-out circle (vox-explainer) */}
        {circle ? (() => {
          const p = prog(pt(circle, "atSec", 0.4), 0.5);
          const cx = pt(circle, "x", 0.5) * W, cy = pt(circle, "y", 0.5) * H, r = pt(circle, "r", 0.12) * W;
          const label = str(circle, "label");
          return (
            <>
              <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
                <ellipse cx={cx} cy={cy} rx={r * 1.15} ry={r} fill="none" stroke={YELLOW} strokeWidth={10 * u} strokeLinecap="round"
                  pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} transform={`rotate(-8 ${cx} ${cy})`} />
              </svg>
              {label ? (
                <div style={{ position: "absolute", left: Math.min(W - 420 * u, cx + r * 0.6), top: Math.max(L.safe.top, cy - r - 110 * u), opacity: prog(pt(circle, "atSec", 0.4) + 0.35, 0.2),
                  background: YELLOW, color: NAVY, fontFamily: TELUGU_FONT_STACK, fontWeight: 900, fontSize: L.type.h2 * 0.8, padding: `${6 * u}px ${18 * u}px`, transform: "rotate(-3deg)" }}>
                  {label}
                </div>
              ) : null}
            </>
          );
        })() : null}

        {/* glass focus counter (motion-effects #14 + animated-chart counter) */}
        {counter ? (() => {
          const p = prog(pt(counter, "atSec", 0.3), 1.2);
          const v = Math.round(pt(counter, "value", 0) * p);
          return (
            <div style={{ position: "absolute", left: W * 0.1, right: W * 0.1, top: H * 0.40, padding: `${26 * u}px`, borderRadius: 28 * u,
              background: "rgba(251,247,238,0.18)", backdropFilter: `blur(${18 * u}px)`, border: `${2 * u}px solid rgba(255,255,255,0.45)`,
              textAlign: "center", opacity: Math.min(1, p * 3), transform: `scale(${interpolate(p, [0, 0.3, 1], [0.9, 1.04, 1])})` }}>
              <div style={{ fontFamily: "'Noto Sans', sans-serif", fontWeight: 900, fontSize: L.type.display * 1.5, color: YELLOW, lineHeight: 1, textShadow: `0 ${4 * u}px ${18 * u}px rgba(0,0,0,0.6)` }}>
                {v.toLocaleString("en-US")}{str(counter, "suffix")}
              </div>
              <div style={{ fontFamily: TELUGU_FONT_STACK, fontWeight: 800, fontSize: L.type.h2, color: PAPER, marginTop: 10 * u }}>{str(counter, "label")}</div>
            </div>
          );
        })() : null}

        {/* bar drop (animated-chart) */}
        {bar ? (() => {
          const p = prog(pt(bar, "atSec", 0.6), 1.1);
          const from = pt(bar, "from", 100), to = pt(bar, "to", 15);
          const val = from + (to - from) * p;
          const col = str(bar, "color") || RED;
          return (
            <div style={{ position: "absolute", left: W * 0.09, right: W * 0.09, top: H * 0.43, background: PAPER, padding: `${28 * u}px ${30 * u}px`, borderRadius: 6 * u,
              boxShadow: `0 ${10 * u}px ${30 * u}px rgba(0,0,0,0.5)`, transform: "rotate(-1deg)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: TELUGU_FONT_STACK, color: NAVY }}>
                <span style={{ fontWeight: 800, fontSize: L.type.h2 * 0.85 }}>{str(bar, "label")}</span>
                <span style={{ fontFamily: "'Noto Sans', sans-serif", fontWeight: 900, fontSize: L.type.display, color: col }}>{Math.round(val)}%</span>
              </div>
              <div style={{ height: 46 * u, background: "#d9d2c3", marginTop: 14 * u, position: "relative" }}>
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${val}%`, background: p > 0.02 ? col : NAVY }} />
              </div>
            </div>
          );
        })() : null}

        {/* dot grid (vox-explainer grid) */}
        {grid ? (() => {
          const rows = pt(grid, "rows", 15), cols = pt(grid, "cols", 10);
          const a0 = pt(grid, "atSec", 0.8), fade = pt(grid, "fadeSec", 2.4);
          const cell = (W * 0.8) / cols;
          return (
            <div style={{ position: "absolute", left: W * 0.1, top: H * 0.33, width: W * 0.8, display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 0, opacity: prog(a0 - 0.3, 0.3) }}>
              {Array.from({ length: rows * cols }, (_, i) => {
                const r = Math.floor(i / cols);
                const off = prog(a0 + (fade * r) / rows, 0.25);
                return <div key={i} style={{ height: cell * 0.62, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ width: cell * 0.42, height: cell * 0.42, borderRadius: "50%", background: off > 0.5 ? "rgba(251,247,238,0.18)" : PAPER, border: `${2 * u}px solid ${off > 0.5 ? RED : "transparent"}` }} />
                </div>;
              })}
              {str(grid, "label") ? <div style={{ gridColumn: `1 / span ${cols}`, textAlign: "center", marginTop: 14 * u, fontFamily: TELUGU_FONT_STACK, fontWeight: 800, fontSize: L.type.label, color: PAPER }}>{str(grid, "label")}</div> : null}
            </div>
          );
        })() : null}

        {/* stamp slam */}
        {stamp ? (() => {
          const p = prog(pt(stamp, "atSec", 0.4), 0.22);
          return (
            <div style={{ position: "absolute", left: 0, right: 0, top: H * 0.40, display: "flex", flexDirection: "column", alignItems: "center", opacity: p > 0 ? 1 : 0,
              transform: `rotate(-9deg) scale(${interpolate(p, [0, 1], [2.4, 1])})` }}>
              <div style={{ border: `${10 * u}px solid ${RED}`, color: RED, background: "rgba(251,247,238,0.92)", padding: `${10 * u}px ${36 * u}px`, borderRadius: 14 * u,
                fontFamily: "'Noto Sans', sans-serif", fontWeight: 900, fontSize: L.type.display * 1.25, letterSpacing: 4 * u }}>
                {str(stamp, "text")}
              </div>
              {str(stamp, "sub") ? <div style={{ marginTop: 18 * u, background: NAVY, color: PAPER, fontFamily: TELUGU_FONT_STACK, fontWeight: 800, fontSize: L.type.h2, padding: `${6 * u}px ${20 * u}px` }}>{str(stamp, "sub")}</div> : null}
            </div>
          );
        })() : null}

        {/* masked type (motion-effects #09) */}
        {masked ? (() => {
          const p = prog(pt(masked, "atSec", 0.3), 0.6);
          return (
            <div style={{ position: "absolute", left: 0, right: 0, top: H * 0.40, textAlign: "center" }}>
              <div style={{ overflow: "hidden", display: "inline-block", background: NAVY, padding: `${8 * u}px ${30 * u}px`, opacity: p > 0 ? 1 : 0, clipPath: `inset(0 ${(1 - Math.min(1, p * 2.5)) * 50}% 0 ${(1 - Math.min(1, p * 2.5)) * 50}%)` }}>
                <div style={{ transform: `translateY(${(1 - p) * 110}%)`, fontFamily: "'Noto Sans', sans-serif", fontWeight: 900, fontSize: L.type.display * 1.1, color: YELLOW, letterSpacing: 6 * u }}>
                  {str(masked, "text")}
                </div>
              </div>
              {str(masked, "sub") ? <div style={{ marginTop: 14 * u, opacity: prog(pt(masked, "atSec", 0.3) + 0.5, 0.3), fontFamily: TELUGU_FONT_STACK, fontWeight: 800, fontSize: L.type.h2, color: PAPER, textShadow: "0 2px 12px rgba(0,0,0,0.8)" }}>{str(masked, "sub")}</div> : null}
            </div>
          );
        })() : null}

        {/* split answers */}
        {split ? (() => {
          const p = prog(pt(split, "atSec", 0.3), 0.4);
          const box = (t: string, c: string, dir: number) => (
            <div style={{ flex: 1, background: c, color: c === YELLOW ? NAVY : PAPER, display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: TELUGU_FONT_STACK, fontWeight: 900, fontSize: L.type.h1, padding: `${20 * u}px 0`, transform: `translateX(${(1 - p) * dir * 110}%)` }}>{t}</div>
          );
          return (
            <div style={{ position: "absolute", left: 0, right: 0, top: H * 0.50, display: "flex", gap: 8 * u }}>
              {box(str(split, "left"), YELLOW, -1)}
              {box(str(split, "right"), RED, 1)}
            </div>
          );
        })() : null}

        {/* torn-paper kinetic strips (vox-explainer kinetic statement) */}
        <div style={{ position: "absolute", left: 0, right: 0, top: stripTop, display: "flex", flexDirection: "column", gap: 18 * u, maxHeight: bottomLimit - stripTop }}>
          {strips.map((s, i) => (
            <TornStrip key={i} text={str(s, "text")} color={str(s, "color") || (i % 2 ? PAPER : YELLOW)} ink={NAVY} size={stripSize} u={u}
              p={prog(num(s, "atSec", 0.1 + i * 0.5), 0.28)} highlight={list(s, "highlight")} seed={i + 3} />
          ))}
        </div>
      </AbsoluteFill>
      <Grain frame={raw} />
    </ProScene>
  );
};
