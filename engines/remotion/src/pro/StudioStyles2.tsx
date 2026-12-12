import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useLayout } from "../core/layout";
import { EASE_IN_OUT, EASE_OUT } from "../core/motion";
import { list, move, num, objs, ProTemplateProps, str } from "./shared";
import { clamp, color, MONO, obj, SANS, sp, Stage, WordLine } from "./StudioStyles";

/*
 * Studio styles, round 2 (Dec 2026). Same rules as StudioStyles.tsx: original, brand-free,
 * 9:16 + 16:9 from useLayout, always moving, English / Tenglish text only.
 *
 *  pro_node_flow         prompt pill -> glowing connectors -> node cards -> one lit output node
 *  pro_editorial_serif   cream paper, italic serif headline, two outlined cards whose points tick in
 *  pro_number_stack      3 big numbers rolling up like slot counters, labels, last one in accent
 *  pro_keynote_glow      near-black keynote statement, letters blur in, light sweep across the type
 *  pro_particle_network  drifting particles link into a network, key nodes light up, label lands
 *  pro_ai_chat           chat window: prompt types and sends, thinking shimmer, answer streams, result card
 */

const SERIF = "'Noto Serif', Georgia, serif";

/** Deterministic pseudo-random in [0,1). */
const rnd = (i: number, k = 1) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ------------------------------------------------------------------------------------------------
 * 7. pro_node_flow
 * props: prompt, nodes[] { label, sub? } (2-4, or strings), output { label, sub? }, accent? (#8B5CF6),
 *        nodesAtSec? (0.8), outputAtSec? (auto), kicker?
 * ---------------------------------------------------------------------------------------------- */
export const ProNodeFlow: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: D } = useVideoConfig();
  const L = useLayout();
  const accent = color(props, "accent", "#8B5CF6");
  const prompt = str(props, "prompt", "Make me a video about chips");
  const rawNodes = Array.isArray(props.nodes) && (props.nodes as unknown[]).length ? (props.nodes as unknown[]) : ["Script", "Voice", "Visuals"];
  const nodes = rawNodes.slice(0, 4).map((n) => (typeof n === "string" ? { label: n } : (n as Record<string, unknown>)));
  const output = obj(props, "output");
  const nAt = Math.round(num(props, "nodesAtSec", 0.8) * fps);
  const oAt = Math.round(num(props, "outputAtSec", Math.min(D / fps - 1.2, nAt / fps + 0.5 + nodes.length * 0.25)) * fps);
  const V = L.isVertical;
  const W = L.width;
  const H = L.height;

  // positions (centres)
  const pPos = V ? { x: W / 2, y: L.safe.top + 120 * L.u } : { x: L.safe.left + 230 * L.u, y: H / 2 };
  const oPos = V ? { x: W / 2, y: L.safe.bottom - 170 * L.u } : { x: L.safe.right - 220 * L.u, y: H / 2 };
  const nPos = nodes.map((_, i) => {
    const t = nodes.length === 1 ? 0.5 : i / (nodes.length - 1);
    return V
      ? { x: L.safe.left + 120 * L.u + t * (L.safe.right - L.safe.left - 240 * L.u), y: H * 0.5 }
      : { x: W / 2, y: L.safe.top + 110 * L.u + t * (L.safe.bottom - L.safe.top - 220 * L.u) };
  });
  const curve = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const c1 = V ? { x: a.x, y: (a.y + b.y) / 2 } : { x: (a.x + b.x) / 2, y: a.y };
    const c2 = V ? { x: b.x, y: (a.y + b.y) / 2 } : { x: (a.x + b.x) / 2, y: b.y };
    return { d: `M${a.x},${a.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${b.x},${b.y}`, pt: (t: number) => {
      const m = 1 - t;
      return { x: m * m * m * a.x + 3 * m * m * t * c1.x + 3 * m * t * t * c2.x + t * t * t * b.x, y: m * m * m * a.y + 3 * m * m * t * c1.y + 3 * m * t * t * c2.y + t * t * t * b.y };
    } };
  };
  const len = (V ? H * 0.3 : W * 0.3) * 1.3;

  const orbs = [accent, "#3B82F6", "#EC4899"];
  const bg = (
    <AbsoluteFill style={{ background: "#060816" }}>
      {orbs.map((c, i) => (
        <div key={i} style={{ position: "absolute", width: 700 * L.u, height: 700 * L.u, borderRadius: "50%", background: c, opacity: 0.22, filter: `blur(${140 * L.u}px)`, left: W * (0.1 + 0.35 * i) + Math.sin(frame / (50 + i * 13) + i) * 80 * L.u - 350 * L.u, top: H * (0.25 + 0.25 * (i % 2)) + Math.cos(frame / (60 + i * 11)) * 80 * L.u - 350 * L.u }} />
      ))}
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(#FFFFFF14 ${1.4 * L.u}px, transparent 0)`, backgroundSize: `${40 * L.u}px ${40 * L.u}px` }} />
    </AbsoluteFill>
  );

  const typed = Math.floor(interpolate(frame, [2, 2 + prompt.length * 0.9], [0, prompt.length], clamp));
  const pp = sp(frame, fps, 0);
  const op = sp(frame, fps, oAt + 6, { damping: 12, mass: 0.7, stiffness: 170 });
  const glow = interpolate(frame, [oAt + 6, oAt + 20], [0, 1], clamp);
  const nodeW = V ? Math.min(250 * L.u, (L.safe.right - L.safe.left) / nodes.length - 24 * L.u)   : 380 * L.u;

  const lineIn = (i: number) => {
    const s = nAt + i * 6;
    const c = curve(pPos, nPos[i]);
    const p = interpolate(frame, [s, s + 14], [0, 1], { ...clamp, easing: EASE_OUT });
    return { c, p, s };
  };
  const lineOut = (i: number) => {
    const s = oAt - 8 + i * 2;
    const c = curve(nPos[i], oPos);
    const p = interpolate(frame, [s, s + 12], [0, 1], { ...clamp, easing: EASE_OUT });
    return { c, p };
  };

  return (
    <Stage bg={bg} move={move(props, "push_in")} debugSafe={debugSafe}>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <filter id="nfGlow"><feGaussianBlur stdDeviation={6 * L.u} /></filter>
        </defs>
        {nodes.map((_, i) => {
          const a = lineIn(i);
          const b = lineOut(i);
          const pulse = ((frame - a.s - 14) / 30) % 1;
          const dot = a.p >= 1 ? a.c.pt(pulse < 0 ? 0 : pulse) : null;
          return (
            <g key={i}>
              <path d={a.c.d} stroke={accent} strokeWidth={4 * L.u} fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - a.p)} opacity={0.85} />
              <path d={a.c.d} stroke={accent} strokeWidth={10 * L.u} fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - a.p)} opacity={0.35} filter="url(#nfGlow)" />
              <path d={b.c.d} stroke="#F8FAFC" strokeWidth={3 * L.u} fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - b.p)} opacity={0.6} />
              {dot ? <circle cx={dot.x} cy={dot.y} r={7 * L.u} fill="#FFFFFF" opacity={0.9} /> : null}
            </g>
          );
        })}
      </svg>
      {/* prompt pill */}
      <div style={{ position: "absolute", left: pPos.x, top: pPos.y, transform: `translate(-50%, -50%) scale(${pp})`, maxWidth: V ? L.safe.right - L.safe.left : 420 * L.u, background: `${accent}33`, border: `${2.5 * L.u}px solid ${accent}`, borderRadius: 999, padding: `${18 * L.u}px ${30 * L.u}px`, fontFamily: SANS, fontWeight: 700, fontSize: L.type.label, color: "#F8FAFC", textAlign: "center", boxShadow: `0 0 ${40 * L.u}px ${accent}55` }}>
        “{prompt.slice(0, typed)}”
      </div>
      {nodes.map((n, i) => {
        const s = nAt + i * 6 + 10;
        const p = sp(frame, fps, s, { damping: 13, mass: 0.6, stiffness: 180 });
        return (
          <div key={i} style={{ position: "absolute", left: nPos[i].x, top: nPos[i].y, width: nodeW, transform: `translate(-50%, -50%) scale(${p})`, opacity: Math.min(1, p * 1.5), background: "rgba(15,18,36,0.86)", border: `${2 * L.u}px solid #FFFFFF2A`, borderRadius: 22 * L.u, padding: `${20 * L.u}px ${18 * L.u}px`, boxSizing: "border-box", textAlign: "center", boxShadow: `0 ${20 * L.u}px ${40 * L.u}px rgba(0,0,0,0.45)` }}>
            <div style={{ fontFamily: MONO, fontSize: L.type.min * 0.8, color: accent, marginBottom: 6 * L.u }}>{String(i + 1).padStart(2, "0")}</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: V ? L.type.label : L.type.body, color: "#F8FAFC", lineHeight: 1.15 }}>{str(n, "label")}</div>
            {str(n, "sub") ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: L.type.min * 0.8, color: "#94A3B8", marginTop: 6 * L.u }}>{str(n, "sub")}</div> : null}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: oPos.x, top: oPos.y, transform: `translate(-50%, -50%) scale(${op})`, background: `linear-gradient(135deg, ${accent} 0%, #3B82F6 100%)`, borderRadius: 30 * L.u, padding: `${26 * L.u}px ${44 * L.u}px`, textAlign: "center", boxShadow: `0 0 ${(30 + glow * 70 + Math.sin(frame / 6) * 10 * glow) * L.u}px ${accent}AA` }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: L.type.h2, color: "#FFFFFF", lineHeight: 1.05 }}>{str(output, "label", "Video ready")}</div>
        {str(output, "sub") ? <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: L.type.label * 0.9, color: "#FFFFFFCC", marginTop: 8 * L.u }}>{str(output, "sub")}</div> : null}
      </div>
      {str(props, "kicker") ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: V ? L.safe.top - 40 * L.u : L.safe.top, textAlign: "center", fontFamily: MONO, fontSize: L.type.min, color: "#94A3B8", opacity: sp(frame, fps, 0) }}>{str(props, "kicker")}</div>
      ) : null}
    </Stage>
  );
};

/* ------------------------------------------------------------------------------------------------
 * 8. pro_editorial_serif
 * props: kicker?, title, highlight[] (coloured + underlined), cards[] { tag, title?, points[], color? } (1-2),
 *        footer?, accent? (#E4572E)
 * ---------------------------------------------------------------------------------------------- */
export const ProEditorialSerif: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const accent = color(props, "accent", "#E4572E");
  const ink = "#1A1A1A";
  const W = L.safe.right - L.safe.left;
  const title = str(props, "title", "Vanilla or a framework?");
  const hl = list(props, "highlight").map((h) => h.toLowerCase());
  const cards = objs(props, "cards").slice(0, 2);
  const cs = cards.length ? cards : [{ tag: "Option A", points: ["Fast to start", "Fewer files"] }, { tag: "Option B", points: ["Scales better", "More control"] }];
  const V = L.isVertical;
  const tSize = V ? L.type.h1 * 0.95 : L.type.h1 * 1.05;

  const bg = (
    <AbsoluteFill style={{ background: "#F6F1E7" }}>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(#1A1A1A0A ${1 * L.u}px, transparent ${1 * L.u}px)`, backgroundSize: `100% ${48 * L.u}px` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${85 + Math.sin(frame / 60) * 5}% 90%, ${accent}22 0%, transparent 35%)` }} />
    </AbsoluteFill>
  );

  const words = title.split(/\s+/);
  let ptsStart = 18;
  return (
    <Stage bg={bg} move={move(props, "push_in")} debugSafe={debugSafe}>
      <div style={{ position: "absolute", left: L.safe.left, width: W, top: L.safe.top + 10 * L.u, bottom: L.height - L.safe.bottom, display: "flex", flexDirection: "column", justifyContent: "center", gap: (V ? 56 : 40) * L.u }}>
        {str(props, "kicker") ? (
          <div style={{ display: "flex", alignItems: "center", gap: 14 * L.u, opacity: sp(frame, fps, 0), fontFamily: MONO, fontSize: L.type.min * 0.9, color: "#5B5B5B", letterSpacing: "0.06em", textTransform: "uppercase" }}>
            <div style={{ width: 16 * L.u, height: 16 * L.u, borderRadius: "50%", background: accent }} />
            {str(props, "kicker")}
          </div>
        ) : null}
        <div style={{ display: "flex", flexWrap: "wrap", columnGap: tSize * 0.24, rowGap: tSize * 0.05, fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: tSize, lineHeight: 1.08, color: ink, letterSpacing: "-0.02em" }}>
          {words.map((w, i) => {
            const p = sp(frame, fps, 2 + i * 3, { damping: 20, mass: 0.8, stiffness: 140 });
            const on = hl.some((h) => w.toLowerCase().replace(/[^a-z0-9]/g, "") === h.replace(/[^a-z0-9]/g, ""));
            const ul = interpolate(frame, [10 + i * 3, 24 + i * 3], [0, 1], { ...clamp, easing: EASE_OUT });
            return (
              <span key={i} style={{ position: "relative", display: "inline-block", color: on ? accent : ink, opacity: p, transform: `translateY(${(1 - p) * tSize * 0.4}px)`, filter: `blur(${(1 - p) * 8 * L.u}px)` }}>
                {w}
                {on ? (
                  <svg style={{ position: "absolute", left: 0, bottom: -tSize * 0.12, width: "100%", height: tSize * 0.22, overflow: "visible" }} viewBox="0 0 100 20" preserveAspectRatio="none">
                    <path d="M2 14 Q 30 4 55 11 T 98 8" stroke={accent} strokeWidth={4} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ul} vectorEffect="non-scaling-stroke" style={{ strokeWidth: 6 * L.u }} />
                  </svg>
                ) : null}
              </span>
            );
          })}
        </div>
        <div style={{ display: "flex", flexDirection: V ? "column" : "row", gap: 30 * L.u }}>
          {cs.map((c, ci) => {
            const cc = color(c, "color", ci ? "#2F6FED" : accent);
            const p = sp(frame, fps, 12 + ci * 6, { damping: 18, mass: 0.8, stiffness: 140 });
            const pts = list(c, "points");
            const start = ptsStart;
            ptsStart += pts.length * 7 + 4;
            return (
              <div key={ci} style={{ flex: 1, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60 * L.u}px)`, border: `${3 * L.u}px solid ${cc}`, borderRadius: 22 * L.u, background: "#FFFDF8", padding: `${26 * L.u}px ${30 * L.u}px`, display: "flex", flexDirection: "column", gap: 16 * L.u, boxShadow: `${8 * L.u}px ${8 * L.u}px 0 ${cc}33` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 * L.u }}>
                  <div style={{ background: cc, color: "#FFF", fontFamily: MONO, fontWeight: 700, fontSize: L.type.min * 0.85, padding: `${4 * L.u}px ${14 * L.u}px`, borderRadius: 8 * L.u, textTransform: "uppercase" }}>{str(c, "tag", `Option ${ci + 1}`)}</div>
                  {str(c, "title") ? <div style={{ fontFamily: SERIF, fontWeight: 800, fontSize: L.type.body * 0.85, color: ink }}>{str(c, "title")}</div> : null}
                </div>
                {pts.map((pt, pi) => {
                  const q = sp(frame, fps, start + pi * 7);
                  return (
                    <div key={pi} style={{ display: "flex", alignItems: "baseline", gap: 14 * L.u, opacity: q, transform: `translateX(${(1 - q) * -30 * L.u}px)`, fontFamily: SANS, fontWeight: 600, fontSize: V ? L.type.body * 0.9 : L.type.body * 0.85, color: "#2B2B2B", lineHeight: 1.25 }}>
                      <span style={{ color: cc, fontWeight: 900 }}>→</span>
                      {pt}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
        {str(props, "footer") ? <div style={{ fontFamily: MONO, fontSize: L.type.min * 0.85, color: "#6B6B6B", opacity: sp(frame, fps, ptsStart + 4) }}>{str(props, "footer")}</div> : null}
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------------------------------------
 * 9. pro_number_stack
 * props: title?, items[] { value, label, prefix?, suffix?, decimals? } (2-4), accent? (#F97316), dark? (false)
 * ---------------------------------------------------------------------------------------------- */
const RollDigit: React.FC<{ d: string; size: number; at: number; dur: number; spins: number }> = ({ d, size, at, dur, spins }) => {
  const frame = useCurrentFrame();
  if (!/[0-9]/.test(d)) return <span style={{ display: "inline-block", lineHeight: 1 }}>{d}</span>;
  const target = Number(d) + spins * 10;
  const p = interpolate(frame, [at, at + dur], [0, 1], { ...clamp, easing: EASE_OUT });
  const pos = p * target;
  return (
    <span style={{ display: "inline-block", height: size, overflow: "hidden", lineHeight: 1, verticalAlign: "top" }}>
      <span style={{ display: "flex", flexDirection: "column", transform: `translateY(${-(pos % 10) * size}px)` }}>
        {Array.from({ length: 11 }).map((_, k) => <span key={k} style={{ height: size, display: "block" }}>{k % 10}</span>)}
      </span>
    </span>
  );
};

export const ProNumberStack: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const accent = color(props, "accent", "#F97316");
  const dark = props.dark === true;
  const ink = dark ? "#F8FAFC" : "#141414";
  const muted = dark ? "#94A3B8" : "#6B6B6B";
  const its = objs(props, "items").slice(0, 4);
  const items = its.length ? its : [{ value: 28, label: "frames per idea" }, { value: 9, label: "scenes" }, { value: 7, label: "seconds to render" }];
  const W = L.safe.right - L.safe.left;
  const V = L.isVertical;
  const numSize = Math.round((V ? 230 : 250) * L.u * (items.length > 3 ? 0.8 : 1));

  const bg = (
    <AbsoluteFill style={{ background: dark ? "#0C0D10" : "#FAF7F2" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${20 + Math.sin(frame / 70) * 6}% 20%, ${accent}1F 0%, transparent 40%)` }} />
    </AbsoluteFill>
  );
  return (
    <Stage bg={bg} move={move(props, "push_in")} debugSafe={debugSafe}>
      <div style={{ position: "absolute", left: L.safe.left, width: W, top: L.safe.top, bottom: L.height - L.safe.bottom, display: "flex", flexDirection: "column", justifyContent: "center", gap: 10 * L.u }}>
        {str(props, "title") ? (
          <div style={{ marginBottom: 30 * L.u }}>
            <WordLine text={str(props, "title")} size={L.type.h2} color={ink} hl={list(props, "highlight")} hlBg={accent} hlColor="#FFFFFF" at={0} width={W} align="left" box="box" />
          </div>
        ) : null}
        {items.map((it, i) => {
          const at = 6 + i * 9;
          const last = i === items.length - 1;
          const v = num(it, "value", 0);
          const dec = num(it, "decimals", 0);
          const txt = `${str(it, "prefix")}${v.toFixed(dec)}${str(it, "suffix")}`;
          const p = sp(frame, fps, at);
          const line = interpolate(frame, [at, at + 18], [0, 1], { ...clamp, easing: EASE_IN_OUT });
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: 6 * L.u }}>
              <div style={{ display: "flex", flexDirection: V ? "column" : "row", alignItems: V ? "flex-start" : "center", gap: (V ? 0 : 40) * L.u, opacity: Math.min(1, p * 2) }}>
                <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: numSize, height: numSize, lineHeight: 1, color: last ? accent : ink, letterSpacing: "-0.05em", display: "flex", minWidth: V ? undefined : numSize * 1.6 }}>
                  {txt.split("").map((ch, k) => <RollDigit key={k} d={ch} size={numSize} at={at + k * 2} dur={Math.round(fps * 0.9)} spins={1 + (k % 2)} />)}
                </div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: V ? L.type.body : L.type.body * 1.1, color: muted, transform: `translateX(${(1 - p) * 40 * L.u}px)`, marginTop: V ? 6 * L.u : 0 }}>{str(it, "label")}</div>
              </div>
              {!last ? <div style={{ height: 3 * L.u, width: `${line * 100}%`, background: dark ? "#FFFFFF22" : "#14141422", margin: `${16 * L.u}px 0` }} /> : null}
            </div>
          );
        })}
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------------------------------------
 * 10. pro_keynote_glow
 * props: lines[] (1-3 short lines; the last gets the accent gradient), kicker?, sub?, accent? (#FF7A18), accent2? (#AF002D)
 * ---------------------------------------------------------------------------------------------- */
export const ProKeynoteGlow: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const a1 = color(props, "accent", "#FF7A18");
  const a2 = color(props, "accent2", "#D6246E");
  const given = list(props, "lines").length ? list(props, "lines") : ["Think bigger.", "Build faster."];
  // on 9:16, long lines break into one word per line so the type can be huge; the accent stays on the last given line
  const split = L.isVertical && given.some((l) => l.length > 9);
  const lines = split ? given.flatMap((l) => l.split(/\s+/)) : given;
  const accentFrom = split ? lines.length - given[given.length - 1].split(/\s+/).length : lines.length - 1;
  const W = L.safe.right - L.safe.left;
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(L.type.display * (L.isVertical ? 1.05 : 1.2), (W / Math.max(4, longest)) * 1.75);
  const sweep = interpolate(frame, [8, L.durationInFrames], [-60, 160]);
  const bg = (
    <AbsoluteFill style={{ background: "#040405" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% ${110 - interpolate(frame, [0, L.durationInFrames], [0, 15])}%, ${a1}2E 0%, transparent 55%)` }} />
    </AbsoluteFill>
  );
  let k = 0;
  return (
    <Stage bg={bg} move={move(props, "push_in")} intensity={0.8} debugSafe={debugSafe}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 18 * L.u, padding: `0 ${L.safe.left}px` }}>
        {str(props, "kicker") ? <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: L.type.label, color: "#A1A1AA", letterSpacing: "0.18em", textTransform: "uppercase", opacity: sp(frame, fps, 0), marginBottom: 20 * L.u }}>{str(props, "kicker")}</div> : null}
        {lines.map((ln, li) => {
          const last = li >= accentFrom && given.length > 1;
          const grad = last
            ? `linear-gradient(100deg, ${a1} 0%, ${a2} 100%)`
            : `linear-gradient(100deg, #8A8A90 ${sweep - 40}%, #FFFFFF ${sweep}%, #8A8A90 ${sweep + 40}%)`;
          return (
            <div key={li} style={{ fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: "-0.045em", textAlign: "center", whiteSpace: "nowrap" }}>
              {ln.split("").map((ch, ci) => {
                const at = 3 + li * 10 + (k++) * 1.1;
                const p = interpolate(frame, [at, at + 12], [0, 1], { ...clamp, easing: EASE_OUT });
                return (
                  <span key={ci} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, filter: `blur(${(1 - p) * 18 * L.u}px)`, transform: `translateY(${(1 - p) * size * 0.18}px)`, backgroundImage: grad, backgroundSize: `${ln.length * 100}% 100%`, backgroundPosition: `${(ci / Math.max(1, ln.length - 1)) * 100}% 0`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
                    {ch}
                  </span>
                );
              })}
            </div>
          );
        })}
        {str(props, "sub") ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: L.type.body * 0.9, color: "#A1A1AA", marginTop: 30 * L.u, opacity: sp(frame, fps, 3 + k * 1.1 + 6), textAlign: "center" }}>{str(props, "sub")}</div> : null}
      </AbsoluteFill>
    </Stage>
  );
};

/* ------------------------------------------------------------------------------------------------
 * 11. pro_particle_network
 * props: title?, label?, count? (64), accent? (#22D3EE), lights? (number of nodes that light up, 5),
 *        stat? { value, suffix?, prefix?, label? }
 * ---------------------------------------------------------------------------------------------- */
export const ProParticleNetwork: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const accent = color(props, "accent", "#22D3EE");
  const n = Math.max(20, Math.min(110, num(props, "count", L.isVertical ? 70 : 80)));
  const W = L.width;
  const H = L.height;
  const maxD = (L.isVertical ? 210 : 220) * L.u;
  const pts = Array.from({ length: n }).map((_, i) => {
    const bx = rnd(i, 1) * W;
    const by = rnd(i, 2) * H;
    const sx = (rnd(i, 3) - 0.5) * 1.2 * L.u;
    const sy = (rnd(i, 4) - 0.5) * 1.2 * L.u;
    const wob = Math.sin(frame / (30 + rnd(i, 5) * 30) + i) * 18 * L.u;
    // assemble: particles start pulled toward the centre and spread out
    const k = interpolate(frame, [0, 24], [0.25, 1], { ...clamp, easing: EASE_OUT });
    return { x: W / 2 + (bx + sx * frame + wob - W / 2) * k, y: H / 2 + (by + sy * frame + wob * 0.6 - H / 2) * k };
  });
  const lights = Math.max(0, Math.min(12, num(props, "lights", 5)));
  const litIdx = Array.from({ length: lights }).map((_, i) => Math.floor(rnd(i, 9) * n));
  const linkIn = interpolate(frame, [6, 30], [0, 1], clamp);
  const links: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const dx = pts[i].x - pts[j].x;
    const dy = pts[i].y - pts[j].y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < maxD) links.push(<line key={`${i}-${j}`} x1={pts[i].x} y1={pts[i].y} x2={pts[j].x} y2={pts[j].y} stroke={accent} strokeWidth={1.6 * L.u} opacity={(1 - d / maxD) * 0.55 * linkIn} />);
  }
  const title = str(props, "title");
  const stat = obj(props, "stat");
  const tp = sp(frame, fps, 14, { damping: 16, mass: 0.8, stiffness: 140 });
  const sv = interpolate(frame, [18, 18 + fps * 1.2], [0, num(stat, "value", 0)], { ...clamp, easing: EASE_OUT });
  return (
    <Stage bg={<AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #0B1A2E 0%, #03050C 75%)" }} />} move={move(props, "push_in")} debugSafe={debugSafe}>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs><filter id="pnGlow"><feGaussianBlur stdDeviation={5 * L.u} /></filter></defs>
        {links}
        {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={(2.5 + rnd(i, 6) * 3) * L.u} fill="#E0F2FE" opacity={0.85} />)}
        {litIdx.map((idx, i) => {
          const at = 20 + i * 8;
          const q = (frame - at) / 40;
          if (q < 0) return null;
          const ring = q % 1;
          const p = pts[idx];
          return (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={16 * L.u} fill={accent} filter="url(#pnGlow)" opacity={0.9} />
              <circle cx={p.x} cy={p.y} r={8 * L.u} fill="#FFFFFF" />
              <circle cx={p.x} cy={p.y} r={(10 + ring * 60) * L.u} fill="none" stroke={accent} strokeWidth={3 * L.u} opacity={1 - ring} />
            </g>
          );
        })}
      </svg>
      {title || str(stat, "label") ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ transform: `scale(${interpolate(tp, [0, 1], [0.85, 1])})`, opacity: tp, background: "rgba(3,8,20,0.62)", backdropFilter: `blur(${10 * L.u}px)`, border: `${2 * L.u}px solid ${accent}55`, borderRadius: 34 * L.u, padding: `${30 * L.u}px ${46 * L.u}px`, textAlign: "center", maxWidth: L.safe.right - L.safe.left, boxShadow: `0 0 ${60 * L.u}px ${accent}33` }}>
            {str(stat, "label") || num(stat, "value", 0) ? (
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: L.type.display, color: accent, lineHeight: 1, letterSpacing: "-0.03em" }}>
                {str(stat, "prefix")}{Math.round(sv).toLocaleString("en-US")}{str(stat, "suffix")}
              </div>
            ) : null}
            {title ? <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: L.type.h2 * 0.85, color: "#F8FAFC", marginTop: 10 * L.u, lineHeight: 1.12 }}>{title}</div> : null}
            {str(stat, "label") ? <div style={{ fontFamily: MONO, fontSize: L.type.min * 0.9, color: "#94A3B8", marginTop: 10 * L.u }}>{str(stat, "label")}</div> : null}
          </div>
        </AbsoluteFill>
      ) : null}
    </Stage>
  );
};

/* ------------------------------------------------------------------------------------------------
 * 12. pro_ai_chat
 * props: prompt, answer, highlight[] (answer words in accent bold), result? { value, label }, name? ("Assistant"),
 *        accent? (#7C3AED), sendAtSec? (auto from prompt length), thinkSec? (0.8), wps? (11 words per second)
 * ---------------------------------------------------------------------------------------------- */
export const ProAiChat: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const accent = color(props, "accent", "#7C3AED");
  const prompt = str(props, "prompt", "Which chip is the fastest?");
  const answer = str(props, "answer", "The newest 2 nm chips are about 15% faster at the same power.");
  const hl = list(props, "highlight").map((h) => h.toLowerCase());
  const result = obj(props, "result");
  const V = L.isVertical;
  const W = L.safe.right - L.safe.left;
  const typeEnd = 6 + prompt.length * 1.2;
  const sendAt = Math.round(num(props, "sendAtSec", (typeEnd + 6) / fps) * fps);
  const thinkEnd = sendAt + Math.round(num(props, "thinkSec", 0.8) * fps);
  const wps = num(props, "wps", 11);
  const aw = answer.split(/\s+/);
  const ansEnd = thinkEnd + (aw.length / wps) * fps;
  const resAt = Math.round(ansEnd + 4);
  const winW = V ? W : Math.min(W * 0.72, 1100 * L.u);
  const bodySize = V ? L.type.body * 1.1 : L.type.body;

  const bg = (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, #EDE9FE 0%, #F8FAFC 50%, #E0F2FE 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${70 + Math.sin(frame / 60) * 8}% 20%, ${accent}26 0%, transparent 40%)` }} />
    </AbsoluteFill>
  );
  const wp = sp(frame, fps, 0, { damping: 18, mass: 0.8, stiffness: 150 });
  const typed = frame < sendAt ? Math.floor(interpolate(frame, [6, typeEnd], [0, prompt.length], clamp)) : 0;
  const ub = sp(frame, fps, sendAt, { damping: 14, mass: 0.6, stiffness: 190 });
  const shownWords = Math.floor(interpolate(frame, [thinkEnd, ansEnd], [0, aw.length], clamp));
  const rp = sp(frame, fps, resAt, { damping: 12, mass: 0.6, stiffness: 190 });
  const avatar = (c: string, t: string) => <div style={{ width: 56 * L.u, height: 56 * L.u, flexShrink: 0, borderRadius: "50%", background: c, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 26 * L.u, color: "#FFF" }}>{t}</div>;

  return (
    <Stage bg={bg} move={move(props, "push_in")} debugSafe={debugSafe}>
      <div style={{ position: "absolute", left: (L.width - winW) / 2, width: winW, top: L.safe.top + 10 * L.u, bottom: L.height - L.safe.bottom - 10 * L.u, display: "flex", alignItems: "center" }}>
        <div style={{ width: "100%", height: V ? "88%" : "92%", background: "#FFFFFF", borderRadius: 34 * L.u, boxShadow: `0 ${40 * L.u}px ${80 * L.u}px rgba(30,27,75,0.18)`, display: "flex", flexDirection: "column", overflow: "hidden", opacity: wp, transform: `translateY(${(1 - wp) * 80 * L.u}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 * L.u, padding: `${22 * L.u}px ${30 * L.u}px`, borderBottom: `${2 * L.u}px solid #F1F5F9` }}>
            <div style={{ width: 22 * L.u, height: 22 * L.u, borderRadius: "50%", background: `conic-gradient(${accent}, #38BDF8, ${accent})`, transform: `rotate(${frame * 4}deg)` }} />
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: L.type.label, color: "#0F172A" }}>{str(props, "name", "Assistant")}</div>
          </div>
          <div style={{ flex: 1, padding: `${30 * L.u}px ${30 * L.u}px`, display: "flex", flexDirection: "column", gap: 28 * L.u }}>
            {frame >= sendAt ? (
              <div style={{ alignSelf: "flex-end", maxWidth: "82%", background: accent, color: "#FFF", fontFamily: SANS, fontWeight: 600, fontSize: bodySize, lineHeight: 1.3, padding: `${18 * L.u}px ${26 * L.u}px`, borderRadius: `${30 * L.u}px ${30 * L.u}px ${8 * L.u}px ${30 * L.u}px`, transform: `scale(${ub}) translateY(${(1 - ub) * 40 * L.u}px)`, transformOrigin: "100% 100%" }}>{prompt}</div>
            ) : null}
            {frame >= sendAt + 4 ? (
              <div style={{ display: "flex", gap: 18 * L.u, alignItems: "flex-start" }}>
                {avatar(`linear-gradient(135deg, ${accent}, #38BDF8)`, "AI")}
                <div style={{ flex: 1, fontFamily: SANS, fontWeight: 500, fontSize: bodySize, lineHeight: 1.4, color: "#1E293B", paddingTop: 6 * L.u }}>
                  {frame < thinkEnd ? (
                    <span style={{ fontWeight: 700, backgroundImage: `linear-gradient(90deg, #94A3B8 ${((frame * 4) % 200) - 60}%, #0F172A ${((frame * 4) % 200) - 30}%, #94A3B8 ${(frame * 4) % 200}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>Thinking…</span>
                  ) : (
                    aw.slice(0, shownWords).map((w, i) => {
                      const on = hl.some((h) => w.toLowerCase().includes(h));
                      return <span key={i} style={{ fontWeight: on ? 900 : 500, color: on ? accent : undefined }}>{w} </span>;
                    })
                  )}
                  {frame >= thinkEnd && shownWords < aw.length ? <span style={{ display: "inline-block", width: 14 * L.u, height: 14 * L.u, borderRadius: "50%", background: accent, marginLeft: 4 * L.u }} /> : null}
                </div>
              </div>
            ) : null}
            {str(result, "value") && frame >= resAt ? (
              <div style={{ alignSelf: "center", marginTop: 10 * L.u, transform: `scale(${rp})`, opacity: Math.min(1, rp * 2), background: "#0F172A", borderRadius: 26 * L.u, padding: `${22 * L.u}px ${40 * L.u}px`, textAlign: "center" }}>
                <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: L.type.h1 * 0.85, color: "#FFFFFF", lineHeight: 1, letterSpacing: "-0.03em" }}>{str(result, "value")}</div>
                {str(result, "label") ? <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: L.type.min, color: "#A5B4FC", marginTop: 8 * L.u }}>{str(result, "label")}</div> : null}
              </div>
            ) : null}
          </div>
          <div style={{ margin: `0 ${24 * L.u}px ${24 * L.u}px`, display: "flex", alignItems: "center", gap: 16 * L.u, border: `${2 * L.u}px solid ${frame < sendAt ? accent : "#E2E8F0"}`, borderRadius: 999, padding: `${16 * L.u}px ${24 * L.u}px` }}>
            <div style={{ flex: 1, fontFamily: SANS, fontWeight: 500, fontSize: bodySize * 0.9, color: typed ? "#0F172A" : "#94A3B8", whiteSpace: "nowrap", overflow: "hidden" }}>
              {typed ? prompt.slice(0, typed) : "Ask anything"}
              {frame < sendAt ? <span style={{ color: accent, opacity: Math.floor(frame / 8) % 2 ? 1 : 0 }}>|</span> : null}
            </div>
            <div style={{ width: 52 * L.u, height: 52 * L.u, borderRadius: "50%", background: frame >= typeEnd ? accent : "#CBD5E1", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${frame >= sendAt - 3 && frame < sendAt + 3 ? 0.85 : 1})` }}>
              <svg width="50%" height="50%" viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" stroke="#FFF" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          </div>
        </div>
      </div>
    </Stage>
  );
};
