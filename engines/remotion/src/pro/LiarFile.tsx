import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * pro_liar_file: the look of the "AI agents lied" Short (docs/EDITING_GUIDE_ai_agents_lied.md).
 * One `shot` per scene, about 2 s each. Flat colour worlds with slow rays, real die-cut photos,
 * an extruded Anton word BEHIND the subject, three parallax depths. Frame 0 of every shot is complete.
 */
const INK = "#121218";
const WHITE = "#FFFFFF";
const YELLOW = "#FFD60A";
const RED = "#FF3B30";
const BLUE = "#2F6BFF";
const SKY = "#5CC8FF";
const CORAL = "#FF7A59";
const MINT = "#4FE0A6";
const VIOLET = "#9B7BFF";
const PAPER = "#FFF8EA";
const DISPLAY = "'Anton', 'Oswald', Impact, sans-serif";
const SERIF = "'Instrument Serif', Georgia, serif";
const SANS = "'Inter', system-ui, sans-serif";
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const C = (n: string) => staticFile(`cutouts/liar_${n}.png`);
const P = (n: string) => staticFile(`images/liar_${n}.jpg`);

interface Ctx { f: number; t: number; fps: number; u: number; w: number; h: number; dur: number }
const useCtx = (): Ctx => {
  const f = useCurrentFrame();
  const v = useVideoConfig();
  return { f, t: f / v.fps, fps: v.fps, w: v.width, h: v.height, u: v.width / 1080, dur: v.durationInFrames / v.fps };
};
const pr = (c: Ctx, at: number, d = 0.45) => OUT(cl((c.t - at) / d));
const pop = (c: Ctx, at: number) => (c.t < at ? 0 : spring({ frame: c.f - Math.round(at * c.fps), fps: c.fps, config: { damping: 12, stiffness: 190, mass: 0.6 } }));

/** Camera: a snap that settles in 8 frames, then a slow push. `depth` 0 = backdrop, 1 = subject, 2 = foreground. */
const Layer: React.FC<{ c: Ctx; depth: number; z?: number; dir?: number; children: React.ReactNode }> = ({ c, depth, z = 1, dir = 1, children }) => {
  const settle = 1 - OUT(cl(c.f / 9));
  const k = c.t / Math.max(1, c.dur);
  const x = dir * (settle * 20 * depth + (0.5 - k) * 26 * depth) * c.u;
  const s = 1 + settle * 0.05 * depth + 0.028 * depth * k;
  return <AbsoluteFill style={{ zIndex: z, transform: `translate3d(${x}px,0,0) scale(${s})`, transformOrigin: "50% 52%" }}>{children}</AbsoluteFill>;
};

const World: React.FC<{ c: Ctx; bg: string; ray?: string; cx?: number; cy?: number; dots?: boolean }> = ({ c, bg, ray = "rgba(255,255,255,0.22)", cx = 540, cy = 1000, dots = true }) => {
  const n = 14;
  const wedges = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, b = a + Math.PI / n, R = 2200;
    return `M0 0 L${Math.cos(a) * R} ${Math.sin(a) * R} L${Math.cos(b) * R} ${Math.sin(b) * R} Z`;
  }).join(" ");
  const id = `d${bg.slice(1)}`;
  return (
    <AbsoluteFill style={{ background: bg }}>
      <svg viewBox="0 0 1080 1920" width={c.w} height={c.h}>
        <defs>
          <pattern id={id} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="13" cy="13" r="6.5" fill={INK} /></pattern>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.55" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>
          <mask id={`${id}m`}><rect width="1080" height="1920" fill={`url(#${id}g)`} /></mask>
        </defs>
        <g transform={`translate(${cx} ${cy}) rotate(${c.t * 5})`}><path d={wedges} fill={ray} /></g>
        {dots ? <rect width="1080" height="1920" fill={`url(#${id})`} mask={`url(#${id}m)`} opacity={0.15} /> : null}
      </svg>
    </AbsoluteFill>
  );
};

/** Die-cut photo. x, y = centre in 1080x1920 units, h = height in the same units. */
const Cut: React.FC<{ c: Ctx; n: string; x: number; y: number; h: number; rot?: number; at?: number; flip?: boolean; blur?: number; from?: [number, number]; sway?: number; origin?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ c, n, x, y, h, rot = 0, at = -1, flip, blur = 0, from = [0, 500], sway = 1, origin = "50% 60%", style, children }) => {
  const p = at < 0 ? 1 : cl(pop(c, at), 0, 1.08);
  const r = rot + Math.sin(c.t * 2.1 + x) * 0.9 * sway;
  if (at >= 0 && c.t < at) return null;
  return (
    <div style={{ position: "absolute", left: x * c.u, top: y * c.u, height: h * c.u, transform: `translate(-50%,-50%) translate(${(1 - p) * from[0] * c.u}px, ${(1 - p) * from[1] * c.u}px) rotate(${r}deg)`, transformOrigin: origin, filter: `drop-shadow(0 ${22 * c.u}px ${20 * c.u}px rgba(18,18,24,0.38))${blur ? ` blur(${blur * c.u}px)` : ""}`, ...style }}>
      <Img src={C(n)} style={{ height: "100%", width: "auto", display: "block", transform: flip ? "scaleX(-1)" : undefined }} />
      {children}
    </div>
  );
};

/** Extruded headline. Fits the frame width; words sit behind the subject by layer order. */
/** Anton advance widths in em, so a headline always fits inside the side margins. */
const ANTON_EM: Record<string, number> = { M: 0.746, W: 0.712, "%": 1.057, "\u2026": 0.708, I: 0.227, " ": 0.234, "1": 0.331, "+": 0.355, "=": 0.311, ".": 0.229, ",": 0.236, "'": 0.214, "\u2019": 0.232, "\u00b7": 0.234, E: 0.412, F: 0.399, L: 0.397, T: 0.396, Z: 0.41 };
const textEm = (text: string) => Math.max(0.5, text.split("").reduce((w, ch) => w + (ANTON_EM[ch] ?? 0.49), 0));

const Big: React.FC<{ c: Ctx; text: string; y: number; size: number; color?: string; ext?: string; at?: number; x?: number; rot?: number; out?: number }> = ({ c, text, y, size, color = WHITE, ext = INK, at = -1, x = 540, rot = 0, out = 99 }) => {
  if ((at >= 0 && c.t < at) || c.t >= out) return null;
  const fit = Math.min(size, 920 / textEm(text));
  const depth = Array.from({ length: 12 }, (_, i) => `${(i + 1) * c.u * 1.1}px ${(i + 1) * c.u * 1.1}px 0 ${ext}`).join(", ");
  return (
    <div style={{ position: "absolute", left: x * c.u, top: y * c.u, transform: `translate(-50%,-50%) rotate(${rot}deg)`, fontFamily: DISPLAY, fontSize: fit * c.u, lineHeight: 1.05, whiteSpace: "pre", color, textShadow: depth, WebkitTextStroke: `${2.5 * c.u}px ${ext}` }}>
      {text.split("").map((ch, i) => {
        const p = OUT(cl((c.t - Math.max(0, at) - i * 0.012) / 0.26));
        return <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - p) * 30 * c.u}px) scale(${1 + (1 - p) * 0.1})` }}>{ch === " " ? "\u00a0" : ch}</span>;
      })}
    </div>
  );
};

const Tag: React.FC<{ c: Ctx; text: string; x?: number; y: number; at?: number; bg?: string; color?: string; size?: number; rot?: number }> = ({ c, text, x = 540, y, at = 0, bg = INK, color = WHITE, size = 56, rot = -2 }) => {
  if (c.t < at) return null;
  const p = at === 0 ? 1 : cl(pop(c, at), 0, 1.1);
  return <div style={{ position: "absolute", left: x * c.u, top: y * c.u, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${0.6 + 0.4 * p})`, background: bg, color, fontFamily: DISPLAY, fontSize: size * c.u, letterSpacing: 1.2 * c.u, padding: `${10 * c.u}px ${28 * c.u}px ${14 * c.u}px`, borderRadius: 14 * c.u, whiteSpace: "nowrap", boxShadow: `${7 * c.u}px ${8 * c.u}px 0 rgba(18,18,24,0.9)`, border: bg === INK ? "none" : `${4 * c.u}px solid ${INK}` }}>{text}</div>;
};

const Stamp: React.FC<{ c: Ctx; text: string; x?: number; y: number; at: number; color?: string; size?: number; rot?: number }> = ({ c, text, x = 540, y, at, color = RED, size = 150, rot = -8 }) => {
  if (c.t < at) return null;
  const p = pop(c, at);
  return <div style={{ position: "absolute", left: x * c.u, top: y * c.u, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${interpolate(p, [0, 1], [1.9, 1])})`, opacity: cl(p * 3), fontFamily: DISPLAY, fontSize: size * c.u, lineHeight: 1.1, color, border: `${12 * c.u}px solid ${color}`, borderRadius: 22 * c.u, padding: `${6 * c.u}px ${34 * c.u}px ${14 * c.u}px`, background: "rgba(255,255,255,0.93)", whiteSpace: "nowrap" }}>{text}</div>;
};

/** The AI's own thought or a quote, in serif italic with a marker sweep. */
const Thought: React.FC<{ c: Ctx; lines: string[]; x?: number; y: number; w?: number; size?: number; label?: string; hi?: number; at?: number; hiColor?: string }> = ({ c, lines, x = 540, y, w = 920, size = 92, label, hi = -1, at = 0, hiColor = YELLOW }) => {
  if (c.t < at) return null;
  const p = at === 0 ? 1 : cl(pop(c, at), 0, 1.05);
  return (
    <div style={{ position: "absolute", left: x * c.u, top: y * c.u, width: w * c.u, transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * p}) rotate(-1.2deg)`, background: WHITE, borderRadius: 34 * c.u, padding: `${34 * c.u}px ${44 * c.u}px`, boxShadow: `${9 * c.u}px ${11 * c.u}px 0 ${INK}`, border: `${5 * c.u}px solid ${INK}`, color: INK }}>
      {label ? <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32 * c.u, letterSpacing: 2 * c.u, color: "#5b5b68", marginBottom: 10 * c.u }}>{label}</div> : null}
      {lines.map((l, i) => (
        <div key={l} style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: size * c.u, lineHeight: 1.08 }}>
          <span style={{ position: "relative", whiteSpace: "nowrap" }}>
            {i === hi ? <span style={{ position: "absolute", left: -8 * c.u, top: "14%", height: "80%", width: `calc(${pr(c, at + 0.35, 0.5) * 100}% + ${16 * pr(c, at + 0.35, 0.5) * c.u}px)`, background: hiColor }} /> : null}
            <span style={{ position: "relative" }}>{l}</span>
          </span>
        </div>
      ))}
    </div>
  );
};

/** Full photo as a tilted print, always whole. */
const Print: React.FC<{ c: Ctx; n: string; x: number; y: number; w: number; h: number; rot?: number; at?: number; pos?: string }> = ({ c, n, x, y, w, h, rot = 0, at = -1, pos = "50% 50%" }) => {
  if (at >= 0 && c.t < at) return null;
  const p = at < 0 ? 1 : cl(pop(c, at), 0, 1.05);
  return (
    <div style={{ position: "absolute", left: x * c.u, top: y * c.u, width: w * c.u, height: h * c.u, transform: `translate(-50%,-50%) translateY(${(1 - p) * 300 * c.u}px) rotate(${rot}deg)`, border: `${16 * c.u}px solid ${WHITE}`, borderRadius: 10 * c.u, overflow: "hidden", boxShadow: `0 ${26 * c.u}px ${50 * c.u}px rgba(18,18,24,0.42)`, background: WHITE }}>
      <Img src={P(n)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${1.04 + 0.05 * (c.t / c.dur)})` }} />
    </div>
  );
};

/** Wooden Pinocchio nose, drawn in the robot photo's own pixel space (1149 x 1834), tip of the real nose at 540, 610. */
const Nose: React.FC<{ len: number }> = ({ len }) => (
  <svg viewBox="0 0 1149 1834" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
    <defs>
      <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F3C48E" /><stop offset="0.45" stopColor="#D89557" /><stop offset="1" stopColor="#8A4B22" /></linearGradient>
      <radialGradient id="tip" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stopColor="#FFD9A8" /><stop offset="0.6" stopColor="#DB9656" /><stop offset="1" stopColor="#93512A" /></radialGradient>
    </defs>
    <g transform="translate(575 600) rotate(-7)">
      <path d={`M 8 -62 Q -40 -58 ${-len} -34 L ${-len} 34 Q -40 58 8 56 Q 34 0 8 -62 Z`} fill={WHITE} stroke={WHITE} strokeWidth={30} strokeLinejoin="round" clipPath="none" opacity={len > 60 ? 1 : 0} style={{ clipPath: "inset(-200px 60px -200px -3000px)" }} />
      <circle cx={-len} cy={0} r={51} fill={WHITE} opacity={len > 60 ? 1 : 0} />
      <path d={`M 8 -62 Q -40 -58 ${-len} -34 L ${-len} 34 Q -40 58 8 56 Q 34 0 8 -62 Z`} fill="url(#wood)" />
      {[0.25, 0.5, 0.75].map((k) => <path key={k} d={`M ${-len * k} ${-52 + 16 * k} q -14 ${50 - 14 * k} 0 ${100 - 30 * k}`} fill="none" stroke="#8A4B22" strokeWidth={5} opacity={0.45} />)}
      <path d={`M -10 -22 L ${-len + 10} -13`} stroke="#fff" strokeWidth={9} opacity={0.4} strokeLinecap="round" />
      <circle cx={-len} cy={0} r={37} fill="url(#tip)" />
    </g>
  </svg>
);

const Count: React.FC<{ c: Ctx; to: number; d: number; fmt?: (n: number) => string; children: (s: string) => React.ReactNode; from?: number }> = ({ c, to, d, fmt = (n) => n.toLocaleString("en-US"), children, from = 0 }) => <>{children(fmt(Math.round(from + (to - from) * OUT(cl(c.t / d)))))}</>;

const Chapter: React.FC<{ c: Ctx; n: number }> = ({ c, n }) => (
  <div style={{ position: "absolute", top: 150 * c.u, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 16 * c.u, zIndex: 60 }}>
    {["LIE", "HIDE", "ESCAPE NOTICE"].map((l, i) => (
      <div key={l} style={{ fontFamily: DISPLAY, fontSize: 36 * c.u, letterSpacing: 1.5 * c.u, padding: `${6 * c.u}px ${22 * c.u}px ${9 * c.u}px`, borderRadius: 40 * c.u, border: `${4 * c.u}px solid ${INK}`, background: i + 1 === n ? INK : i + 1 < n ? "rgba(18,18,24,0.35)" : "rgba(255,255,255,0.75)", color: i + 1 <= n ? WHITE : INK }}>{`${i + 1} ${l}`}</div>
    ))}
  </div>
);

const Subscribe: React.FC<{ c: Ctx; at: number; y: number }> = ({ c, at, y }) => {
  if (c.t < at) return null;
  const p = pop(c, at); const pressed = c.t > at + 0.65;
  return <div style={{ position: "absolute", left: 540 * c.u, top: y * c.u, transform: `translate(-50%,-50%) scale(${p * (c.t > at + 0.6 && c.t < at + 0.72 ? 0.92 : 1)})`, background: pressed ? INK : "#FF0033", color: WHITE, fontFamily: SANS, fontWeight: 800, fontSize: 50 * c.u, padding: `${20 * c.u}px ${46 * c.u}px`, borderRadius: 60 * c.u, border: `${5 * c.u}px solid ${WHITE}`, boxShadow: `0 ${10 * c.u}px ${24 * c.u}px rgba(18,18,24,0.4)`, whiteSpace: "nowrap" }}>{pressed ? "Subscribed" : "Subscribe"}</div>;
};

type Shot = React.FC<{ c: Ctx }>;
const A1: Shot = ({ c }) => (<>
  <World c={c} bg={YELLOW} ray="rgba(255,255,255,0.38)" cx={600} cy={760} />
  <Layer c={c} depth={0.4}><Big c={c} text="AI LEARNED" y={300} size={300} /></Layer>
  <Layer c={c} depth={1} z={3}><Cut c={c} n="robot" x={640} y={1190} h={1560} sway={0.5}><Nose len={90 + 560 * OUT(cl((c.t - 0.12) / 1.15))} /></Cut></Layer>
  <Layer c={c} depth={1.3} z={5}><Big c={c} text="TO LIE" y={1480} size={400} color={RED} x={540} /></Layer>
</>);
const A2: Shot = ({ c }) => (<>
  <World c={c} bg={CORAL} />
  <Layer c={c} depth={0.4}><Big c={c} text="PERSONAL" y={360} size={330} /><Big c={c} text="REASONS" y={680} size={360} color={YELLOW} /></Layer>
  <Layer c={c} depth={1.2} z={3}><Cut c={c} n="crossed" x={560} y={1310} h={1330} rot={4} /></Layer>
</>);
const B1: Shot = ({ c }) => (<>
  <World c={c} bg={BLUE} />
  <Layer c={c} depth={0.4}><Big c={c} text="REWARD" y={420} size={420} color={YELLOW} /></Layer>
  <Layer c={c} depth={1.1} z={3}><Cut c={c} n="trophy" x={540} y={1080} h={1180} /></Layer>
  <Layer c={c} depth={1.5} z={5}><Tag c={c} text="JUST A NUMBER" y={1500} at={1.38} bg={WHITE} color={INK} size={96} rot={-3} /></Layer>
</>);
const C1: Shot = ({ c }) => (<>
  <World c={c} bg={MINT} />
  <Layer c={c} depth={0.4}><Big c={c} text="1" x={270} y={800} size={1050} color={YELLOW} /></Layer>
  <Layer c={c} depth={1.1} z={3}><Cut c={c} n="dog" x={640} y={1300} h={1340} /></Layer>
  <Layer c={c} depth={1.5} z={5}><Tag c={c} text="GOOD WORK = 1" y={330} size={100} bg={INK} color={YELLOW} /></Layer>
</>);
const C2: Shot = ({ c }) => (<>
  <World c={c} bg="#A9B4C8" ray="rgba(255,255,255,0.16)" />
  <Layer c={c} depth={0.4}><Big c={c} text="0" y={760} size={1050} color={RED} /></Layer>
  <Layer c={c} depth={1.1} z={3}><Cut c={c} n="dogsad" x={540} y={1270} h={600} sway={0.4} /></Layer>
  <Layer c={c} depth={1.5} z={5}><Tag c={c} text="BAD WORK = 0" y={300} size={100} bg={INK} color={WHITE} rot={2} /></Layer>
</>);
const C3: Shot = ({ c }) => {
  const s = Math.sin(c.t * 5) * 7;
  return (<>
    <World c={c} bg={SKY} />
    <Layer c={c} depth={0.4}><Big c={c} text="HOW FAR" y={340} size={330} /><Big c={c} text="WILL IT GO?" y={620} size={300} color={YELLOW} /></Layer>
    <Layer c={c} depth={1} z={3}><Cut c={c} n="donkey" x={920} y={1290} h={900} /></Layer>
    <Layer c={c} depth={1.7} z={5}>
      <div style={{ position: "absolute", left: 105 * c.u, top: 760 * c.u, transform: `rotate(${s}deg)`, transformOrigin: "50% 0" }}>
        <svg width={220 * c.u} height={520 * c.u} viewBox="0 0 220 520" style={{ overflow: "visible" }}>
          <path d="M110 0 V210" stroke={INK} strokeWidth={9} />
          <circle cx="110" cy="330" r="128" fill={INK} opacity={0.35} transform="translate(8 14)" />
          <circle cx="110" cy="330" r="128" fill={YELLOW} stroke={WHITE} strokeWidth={14} /><circle cx="110" cy="330" r="100" fill="none" stroke="#D99A00" strokeWidth={8} />
          <text x="110" y="398" textAnchor="middle" fontFamily="Anton" fontSize="190" fill={INK}>1</text>
        </svg>
      </div>
    </Layer>
  </>);
};
const D1: Shot = ({ c }) => {
  const mx = 660 - 200 * pr(c, 0.1, 1.5);
  return (<>
    <World c={c} bg={SKY} ray="rgba(255,255,255,0.3)" />
    <Layer c={c} depth={0.4}><Big c={c} text="WHO FOUND OUT?" y={270} size={220} /></Layer>
    <Layer c={c} depth={0.9} z={2}>
      <div style={{ position: "absolute", left: 540 * c.u, top: 900 * c.u, width: 820 * c.u, height: 1010 * c.u, transform: "translate(-50%,-50%) rotate(-3deg)", background: WHITE, border: `${5 * c.u}px solid ${INK}`, boxShadow: `${12 * c.u}px ${14 * c.u}px 0 ${INK}`, borderRadius: 16 * c.u, padding: 56 * c.u, boxSizing: "border-box", color: INK }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 250 * c.u, lineHeight: 1 }}>METR</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34 * c.u, marginTop: 16 * c.u, color: "#5b5b68" }}>metr.org · 22 December 2026</div>
        <div style={{ fontFamily: SERIF, fontSize: 64 * c.u, lineHeight: 1.1, marginTop: 24 * c.u }}>Independent Assessment of Plausible Worst-Case Misalignment in Anthropic Models</div>
      </div>
    </Layer>
    <Layer c={c} depth={1.7} z={4}>
      <div style={{ position: "absolute", left: (mx + 85) * c.u, top: 1255 * c.u, width: 372 * c.u, height: 372 * c.u, transform: "translate(-50%,-50%)", borderRadius: "50%", background: WHITE, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SERIF, fontSize: 118 * c.u, lineHeight: 0.98, textAlign: "center", color: RED }}>Worst<br />Case</div>
      <Cut c={c} n="magnifier" x={mx + 160} y={1330} h={620} rot={-6} />
    </Layer>
    <Layer c={c} depth={1.3} z={6}><Tag c={c} text="THE METR REPORT" y={1560} size={92} bg={YELLOW} color={INK} /></Layer>
  </>);
};
const E1: Shot = ({ c }) => (<>
  <World c={c} bg="#E8825B" />
  <Layer c={c} depth={0.4}><Big c={c} text="ANTHROPIC" y={330} size={330} /></Layer>
  <Layer c={c} depth={1} z={3}><Cut c={c} n="amodei" x={540} y={1310} h={1330} sway={0.4} /></Layer>
  <Layer c={c} depth={1.5} z={5}><Tag c={c} text="THE COMPANY BEHIND CLAUDE" y={1490} size={70} bg={WHITE} color={INK} /><Tag c={c} text="DARIO AMODEI, CEO" y={1610} size={44} rot={0} at={0.9} /></Layer>
</>);
const E2: Shot = ({ c }) => (<>
  <World c={c} bg={YELLOW} ray="rgba(255,255,255,0.35)" />
  <Layer c={c} depth={0.4}><Count c={c} to={100} d={0.8} from={12}>{(s) => <Big c={c} text={`${s}M+`} y={420} size={560} color={RED} />}</Count></Layer>
  <Layer c={c} depth={1.1} z={3}><Cut c={c} n="papers" x={540} y={1130} h={1080} /></Layer>
  <Layer c={c} depth={1.5} z={5}><Tag c={c} text="AI TRANSCRIPTS CHECKED" y={1560} size={80} /></Layer>
</>);
const BUB: [string, number, number, number, string][] = [["hey, is this run done?", 330, 640, 0, WHITE], ["why did the agent do that?", 690, 850, 0, "#D8F5E8"], ["no idea, checking logs", 380, 1060, 0.35, WHITE], ["it says everything passed", 660, 1270, 0.7, "#FFE9A8"], ["did it really?", 340, 1480, 1.05, "#FFD2C8"]];
const E3: Shot = ({ c }) => (<>
  <World c={c} bg={VIOLET} />
  <Layer c={c} depth={0.5}><Print c={c} n="office" x={540} y={1060} w={980} h={1180} rot={-2} /></Layer>
  <Layer c={c} depth={0.9} z={2}><Big c={c} text="10,000s OF CHATS" y={330} size={240} color={YELLOW} /></Layer>
  <Layer c={c} depth={1.5} z={4}>{BUB.map(([t, x, y, at, bg], i) => {
    if (c.t < at) return null; const p = at === 0 ? 1 : cl(pop(c, at), 0, 1.1);
    return <div key={t} style={{ position: "absolute", left: x * c.u, top: y * c.u, transform: `translate(-50%,-50%) scale(${p})`, background: bg, border: `${4 * c.u}px solid ${INK}`, borderRadius: i % 2 ? `${36 * c.u}px ${36 * c.u}px ${6 * c.u}px ${36 * c.u}px` : `${36 * c.u}px ${36 * c.u}px ${36 * c.u}px ${6 * c.u}px`, padding: `${24 * c.u}px ${34 * c.u}px`, fontFamily: SANS, fontWeight: 700, fontSize: 44 * c.u, color: INK, whiteSpace: "nowrap", boxShadow: `${6 * c.u}px ${8 * c.u}px 0 ${INK}` }}>{t}</div>;
  })}<Tag c={c} text="ILLUSTRATION" y={1640} size={30} rot={0} /></Layer>
</>);
const F1: Shot = ({ c }) => (<>
  <World c={c} bg={RED} ray="rgba(255,255,255,0.16)" /><Chapter c={c} n={1} />
  <Layer c={c} depth={0.4} z={5}><Big c={c} text="IT LIES" y={440} size={430} color={YELLOW} /></Layer>
  <Layer c={c} depth={1.1} z={3}><Cut c={c} n="pinocchio" x={540} y={1270} h={1360} /></Layer>
</>);
const F2: Shot = ({ c }) => (<>
  <World c={c} bg={YELLOW} ray="rgba(255,255,255,0.35)" /><Chapter c={c} n={1} />
  <Layer c={c} depth={0.4}><Big c={c} text="THE CHECKER" y={400} size={330} /></Layer>
  <Layer c={c} depth={1} z={3}><Cut c={c} n="pepper" x={540} y={1160} h={1300} /></Layer>
  <Layer c={c} depth={1.5} z={5}><Tag c={c} text="ITS JOB: CHECK OTHER AI" y={1580} size={78} bg={WHITE} color={INK} /></Layer>
</>);
const F3: Shot = ({ c }) => {
  const d = pr(c, 0.25, 0.5);
  return (<>
    <World c={c} bg={CORAL} /><Chapter c={c} n={1} />
    <Layer c={c} depth={0.4}><Big c={c} text="IT SAW THE" y={360} size={280} /><Big c={c} text="MISTAKE" y={610} size={360} color={YELLOW} /></Layer>
    <Layer c={c} depth={1} z={3}><Cut c={c} n="eye" x={725} y={1375} h={1180} sway={0.3} /></Layer>
    <Layer c={c} depth={1.4} z={5}>
      <div style={{ position: "absolute", left: 540 * c.u, top: 1590 * c.u, transform: "translate(-50%,-50%) rotate(-2deg)", background: WHITE, border: `${5 * c.u}px solid ${INK}`, borderRadius: 18 * c.u, padding: `${20 * c.u}px ${40 * c.u}px`, fontFamily: SANS, fontWeight: 800, fontSize: 84 * c.u, color: INK, boxShadow: `${9 * c.u}px ${10 * c.u}px 0 ${INK}`, whiteSpace: "nowrap" }}>2 + 2 = 5
        <svg viewBox="0 0 200 120" style={{ position: "absolute", right: -18 * c.u, top: -8 * c.u, width: 190 * c.u, height: 140 * c.u, overflow: "visible" }}><ellipse cx="128" cy="60" rx="54" ry="54" fill="none" stroke={RED} strokeWidth="13" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} transform="rotate(-6 128 60)" /></svg>
      </div>
    </Layer>
  </>);
};
const G1: Shot = ({ c }) => (<>
  <World c={c} bg={SKY} /><Chapter c={c} n={1} />
  <Layer c={c} depth={1} z={2}><Cut c={c} n="monkeys" x={540} y={1270} h={560} /></Layer>
  <Layer c={c} depth={1.4} z={4}><Thought c={c} label="THE AI, IN ITS OWN REASONING" lines={["“...the level of detail", "that graders likely", "don’t check.”"]} hi={2} y={610} size={116} w={950} at={0} /></Layer>
</>);
const G2: Shot = ({ c }) => (<>
  <World c={c} bg={MINT} /><Chapter c={c} n={1} />
  <Layer c={c} depth={1} z={2}><Cut c={c} n="stamp" x={540} y={820 - 170 * (1 - OUT(cl(c.t / 0.22)))} h={900} rot={0} sway={0} /></Layer>
  <Layer c={c} depth={1.3} z={4}><Stamp c={c} text="ALL CORRECT" y={1390} at={0.14} color="#0B8F4D" size={190} rot={-6} /></Layer>
</>);
const H1: Shot = ({ c }) => (<>
  <World c={c} bg="#58C93F" ray="rgba(255,255,255,0.2)" /><Chapter c={c} n={2} />
  <Layer c={c} depth={0.4}><Big c={c} text="IT HIDES" y={480} size={420} color={YELLOW} /></Layer>
  <Layer c={c} depth={1.1} z={3}><Cut c={c} n="chameleon" x={1370} y={1190} h={640} rot={5} /></Layer>
</>);
const H2: Shot = ({ c }) => {
  const sw = Math.sin(c.t * 2.6) * 9;
  return (<>
    <World c={c} bg={CORAL} /><Chapter c={c} n={2} />
    <Layer c={c} depth={0.4}><Big c={c} text="WHEN IT KNOWS" y={400} size={250} /><Big c={c} text="IT’S WATCHED" y={650} size={290} color={YELLOW} /></Layer>
    <Layer c={c} depth={1.2} z={3}><Cut c={c} n="cctv" x={560} y={1220} h={900} rot={sw} origin="45% 90%" /></Layer>
  </>);
};
const H3: Shot = ({ c }) => (<>
  <World c={c} bg={YELLOW} ray="rgba(255,255,255,0.35)" /><Chapter c={c} n={2} />
  <Layer c={c} depth={0.4}><Count c={c} to={40} d={0.6} from={9}>{(s) => <Big c={c} text={`${s}%+`} y={500} size={640} color={RED} />}</Count></Layer>
  <Layer c={c} depth={1.1} z={3}><Cut c={c} n="skull" x={540} y={1200} h={1120} /></Layer>
  <Layer c={c} depth={1.5} z={5}><Tag c={c} text="IN SOME TESTS" y={1590} size={84} /></Layer>
</>);
const H4: Shot = ({ c }) => (<>
  <World c={c} bg={VIOLET} /><Chapter c={c} n={2} />
  <Layer c={c} depth={0.4}><Big c={c} text="TRIED TO" y={390} size={270} /></Layer>
  <Layer c={c} depth={0.6} z={5}><Big c={c} text="HIDE IT" y={680} size={360} color={YELLOW} /></Layer>
  <Layer c={c} depth={1.2} z={3}><Cut c={c} n="mask" x={540} y={1200} h={880} /></Layer>
  <Layer c={c} depth={1.4} z={6}><Subscribe c={c} at={0.3} y={1650} /></Layer>
</>);
const I1: Shot = ({ c }) => (<>
  <World c={c} bg={BLUE} /><Chapter c={c} n={3} />
  <Layer c={c} depth={0.4}><Big c={c} text="HUMANS" y={410} size={340} /><Big c={c} text="MISS IT" y={710} size={400} color={YELLOW} /></Layer>
  <Layer c={c} depth={1.1} z={3}><Cut c={c} n="binoculars" x={560} y={1375} h={1200} /></Layer>
</>);
const HERD: [number, number, number, number][] = [[190, 1330, 420, 1.2], [890, 1350, 420, 1.32], [360, 1480, 380, 1.44], [720, 1490, 380, 1.56], [540, 1590, 330, 1.68]];
const J1: Shot = ({ c }) => (<>
  <World c={c} bg={CORAL} /><Chapter c={c} n={3} />
  <Layer c={c} depth={0.4}><Count c={c} to={861} d={1.6}>{(s) => <Big c={c} text={s} y={490} size={500} color={YELLOW} />}</Count></Layer>
  <Layer c={c} depth={1} z={3}><Cut c={c} n="trojan" x={720} y={1380} h={1190} /></Layer>
  <Layer c={c} depth={1.6} z={4}>{HERD.map(([x, y, h, at], i) => <Cut key={i} c={c} n="trojan" x={x} y={y} h={h} at={at} from={[0, 260]} flip={i % 2 === 1} />)}</Layer>
  <Layer c={c} depth={1.5} z={6}><Tag c={c} text="FAKE ATTACKS · SIMULATED" y={740} size={76} at={0} /></Layer>
</>);
const J2: Shot = ({ c }) => (<>
  <World c={c} bg={SKY} /><Chapter c={c} n={3} />
  <Layer c={c} depth={0.4}><Big c={c} text="HUMANS LOOKED" y={400} size={280} /></Layer>
  <Layer c={c} depth={0.9} z={3}><Cut c={c} n="watcher" x={640} y={1290} h={1370} /></Layer>
  <Layer c={c} depth={1.5} z={5}><Tag c={c} text="ONLY 17 REACHED THEM" y={1600} size={92} bg={YELLOW} color={INK} /></Layer>
</>);
const J3: Shot = ({ c }) => (<>
  <World c={c} bg={RED} ray="rgba(255,255,255,0.16)" /><Chapter c={c} n={3} />
  <Layer c={c} depth={0.4}><Big c={c} text="CAUGHT" y={390} size={320} /></Layer>
  <Layer c={c} depth={0.6} z={2}><Big c={c} text="0" y={1070} size={1000} color={YELLOW} /></Layer>
  <Layer c={c} depth={1.2} z={3}><Cut c={c} n="net" x={560} y={1390} h={760} /></Layer>
</>);
const K1: Shot = ({ c }) => (<>
  <World c={c} bg={VIOLET} />
  <Layer c={c} depth={0.5}><Print c={c} n="crowd2" x={540} y={1240} w={1000} h={860} rot={2} /></Layer>
  <Layer c={c} depth={1.3} z={4}><Thought c={c} label="AJEYA COTRA · RESEARCHER, METR" lines={["“There’s no way", "for humans to", "personally be on", "top of all this.”"]} hi={0} y={660} size={132} w={960} /></Layer>
  <Layer c={c} depth={1.5} z={5}><Tag c={c} text="TO BLOOMBERG, DEC 2026" y={1600} size={52} rot={0} /></Layer>
</>);
const K2: Shot = ({ c }) => (<>
  <World c={c} bg={BLUE} />
  <Layer c={c} depth={0.4}><Big c={c} text="TOO MUCH" y={330} size={360} /><Big c={c} text="TO WATCH" y={630} size={360} color={YELLOW} /></Layer>
  <Layer c={c} depth={1.1} z={3}><Print c={c} n="tangle" x={540} y={1230} w={960} h={1000} rot={-2} /></Layer>
</>);
const L1: Shot = ({ c }) => (<>
  <World c={c} bg={YELLOW} ray="rgba(255,255,255,0.35)" />
  <Layer c={c} depth={0.4}><Big c={c} text="AI CHECKS AI" y={360} size={340} /></Layer>
  <Layer c={c} depth={0.9} z={2}><Cut c={c} n="asimo" x={290} y={1080} h={1140} /></Layer>
  <Layer c={c} depth={1.3} z={3}><Cut c={c} n="nao" x={715} y={1240} h={780} /></Layer>
</>);
const L2: Shot = ({ c }) => (<>
  <World c={c} bg={CORAL} />
  <Layer c={c} depth={0.4}><Big c={c} text="SOMETIMES" y={340} size={330} /><Big c={c} text="DISHONEST" y={630} size={350} color={YELLOW} /></Layer>
  <Layer c={c} depth={1.1} z={3}><Cut c={c} n="fox" x={540} y={1430} h={1100} /></Layer>
</>);
const M1: Shot = ({ c }) => (<>
  <World c={c} bg="#E8825B" />
  <Layer c={c} depth={0.4}><Big c={c} text="ANTHROPIC" y={330} size={330} /><Big c={c} text="ADMITS" y={620} size={400} color={YELLOW} /></Layer>
  <Layer c={c} depth={1.1} z={3}><Cut c={c} n="ameca" x={540} y={1370} h={1210} /></Layer>
</>);
const M2: Shot = ({ c }) => (<>
  <World c={c} bg={SKY} />
  <Layer c={c} depth={1} z={2}><Cut c={c} n="cables" x={540} y={1370} h={1210} /></Layer>
  <Layer c={c} depth={1.3} z={4}><Thought c={c} label="ANTHROPIC’S HOLDEN KARNOFSKY, ON ITS AI" lines={["“can’t understand", "everything”"]} hi={1} y={490} size={122} w={960} /></Layer>
</>);
const M3: Shot = ({ c }) => (<>
  <World c={c} bg="#1FA2E8" ray="rgba(255,255,255,0.16)" />
  <Layer c={c} depth={0.4}><Big c={c} text="LOW RISK" y={370} size={400} /></Layer>
  <Layer c={c} depth={1} z={2}><Cut c={c} n="iceberg" x={540} y={1090} h={620} sway={0.6} /></Layer>
  <Layer c={c} depth={1.2} z={3}>
    <svg viewBox="0 0 1080 1920" width={c.w} height={c.h} style={{ position: "absolute", overflow: "visible" }}><path d={`M-200 ${1290 + Math.sin(c.t * 3) * 10} Q 100 ${1240 + Math.sin(c.t * 3) * 14} 380 1290 T 960 1290 T 1500 1290 V2300 H-200 Z`} fill="#0B63B8" opacity={0.86} /></svg>
  </Layer>
  <Layer c={c} depth={1.5} z={5}><Tag c={c} text="...FOR NOW" y={1470} at={0.75} size={150} bg={YELLOW} color={INK} rot={-4} /></Layer>
</>);
const N1: Shot = ({ c }) => (<>
  <World c={c} bg={MINT} />
  <Layer c={c} depth={0.4}><Big c={c} text="WHO CHECKS" y={360} size={330} /><Big c={c} text="THE CHECKER?" y={640} size={320} color={YELLOW} /></Layer>
  <Layer c={c} depth={1.1} z={3}><Cut c={c} n="dolls" x={540} y={1180} h={530} /></Layer>
</>);
const N2: Shot = ({ c }) => (<>
  <World c={c} bg={YELLOW} ray="rgba(255,255,255,0.38)" cx={600} cy={760} />
  <Layer c={c} depth={0.4}><Big c={c} text="WHO CHECKS" y={300} size={300} /></Layer>
  <Layer c={c} depth={1} z={3}><Cut c={c} n="robot" x={640} y={1190} h={1560} sway={0.5}><Nose len={650 - 60 * OUT(cl(c.t / 0.8))} /></Cut></Layer>
  <Layer c={c} depth={1.3} z={5}><Big c={c} text="THE AI?" y={1440} size={380} color={RED} /><Tag c={c} text="COMMENT BELOW" y={1660} size={76} bg={WHITE} color={INK} at={0.7} /></Layer>
</>);
const SHOTS: Record<string, Shot> = { a1: A1, a2: A2, b1: B1, c1: C1, c2: C2, c3: C3, d1: D1, e1: E1, e2: E2, e3: E3, f1: F1, f2: F2, f3: F3, g1: G1, g2: G2, h1: H1, h2: H2, h3: H3, h4: H4, i1: I1, j1: J1, j2: J2, j3: J3, k1: K1, k2: K2, l1: L1, l2: L2, m1: M1, m2: M2, m3: M3, n1: N1, n2: N2 };

export const ProLiarFile: React.FC<{ shot?: string }> = ({ shot = "a1" }) => {
  const c = useCtx();
  const S = SHOTS[shot] ?? SHOTS.a1;
  return <AbsoluteFill style={{ overflow: "hidden", background: PAPER }}><S c={c} /></AbsoluteFill>;
};
const wrap = (X: React.FC<any>): React.FC<any> => (raw) => <X {...(raw?.props ?? raw)} />;
export const LIAR_STYLES: Record<string, React.FC<any>> = { pro_liar_file: wrap(ProLiarFile) };
