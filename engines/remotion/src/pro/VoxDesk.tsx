import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Layout, useLayout } from "../core/layout";
import { EASE_IN_OUT, EASE_OUT } from "../core/motion";
import { list, move, num, objs, ProTemplateProps, str } from "./shared";
import { clamp, color, MONO, obj, SANS, sp, Stage } from "./StudioStyles";

/*
 * Vox data desk (Dec 2026): a matching set of data layouts on cream newsprint, rebuilt from the Vox-style
 * explainer in "Claude Opus 5.5 Is INSANE at Vox-Style Motion Graphics" (YouTube). Original, brand-free,
 * illustrated (no stock), English text, 9:16 + 16:9 from useLayout.
 *
 *  pro_vox_isotype  rows of icons, big per-person number counts up, one icon turns red with a marker circle
 *  pro_vox_stack    illustrated bricks (cash / chip / server) pile up while the number grows
 *  pro_vox_line     red line chart draws, end label, note with a marker word ("And it's speeding up.")
 *  pro_vox_receipt  paper bill prints line by line, one row highlighted, tall red bar rises with a big label
 *  pro_vox_rank     redaction-style black bars grow, the biggest turns red, stamp lands
 *  pro_vox_strike   dark slide: a big word is crossed out in red, the real word types in, hourglass runs
 *
 * Shared props on every desk scene:
 *  title, highlight[] (yellow marker words), source (footnote), dark (bool), paper ("cream" | "grey": grey newsprint + orange edge bars),
 *  corner { label, from, perSec, prefix?, suffix? }  live counter box that keeps ticking (debt-clock look)
 */

export const SERIF = "'Noto Serif', Georgia, serif";
export const DISPLAY = "'Anton', 'Oswald', 'Noto Sans', sans-serif";
export const INK = "#1D1D1B";
export const RED = "#D7261E";
const MARK = "#FFE14D";
const CREAM = "#EEEAE0";

export const fmt = (v: number, dec = 0) => v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
/** Vox motion on twos: poses hold for 2 frames. */
const useTwos = () => Math.floor(useCurrentFrame() / 2) * 2;

export const DeskBg: React.FC<{ dark?: boolean; grey?: boolean }> = ({ dark, grey }) => {
  const L = useLayout();
  const fr = useCurrentFrame();
  const bar = interpolate(fr, [0, 12], [0, 1], { ...clamp, easing: EASE_OUT });
  return (
    <AbsoluteFill style={{ background: dark ? "#141414" : grey ? "#DEDDD8" : CREAM }}>
      {grey && !dark ? (
        <>
          <div style={{ position: "absolute", left: 0, bottom: L.height * 0.06, height: 10 * L.u, width: L.width * 0.28 * bar, background: "#F26A1B" }} />
          <div style={{ position: "absolute", right: 0, top: L.height * 0.06, height: 10 * L.u, width: L.width * 0.22 * bar, background: "#F26A1B" }} />
          <div style={{ position: "absolute", left: 0, bottom: 0, height: 12 * L.u, width: L.width * interpolate(fr, [0, L.durationInFrames], [0.02, 1]), background: "#F26A1B" }} />
        </>
      ) : null}
      <AbsoluteFill style={{ opacity: dark ? 0.15 : 0.22, mixBlendMode: dark ? "screen" : "multiply" }}>
        <svg width="100%" height="100%">
          <filter id="deskNoise"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={7} /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.47  0 0 0 0 0.42  0 0 0 0.45 0" /></filter>
          <rect width="100%" height="100%" filter="url(#deskNoise)" />
        </svg>
      </AbsoluteFill>
      {/* halftone band fading up from the bottom edge */}
      <AbsoluteFill
        style={{
          top: "auto", height: L.height * 0.22,
          backgroundImage: `radial-gradient(${dark ? "#FFFFFF2A" : "#1D1D1B40"} ${2.4 * L.u}px, transparent 0)`,
          backgroundSize: `${14 * L.u}px ${14 * L.u}px`,
          WebkitMaskImage: "linear-gradient(to top, #000 0%, transparent 100%)",
          maskImage: "linear-gradient(to top, #000 0%, transparent 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Italic serif headline; words in `hl` get a yellow highlighter that sweeps in. */
export const SerifHead: React.FC<{ text: string; hl: string[]; size: number; at?: number; dark?: boolean; align?: "center" | "left"; width: number }> = ({ text, hl, size, at = 0, dark, align = "center", width }) => {
  const frame = useTwos();
  const { fps } = useVideoConfig();
  const hs = hl.map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <div style={{ width, display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", columnGap: size * 0.24, rowGap: size * 0.06, fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: size, lineHeight: 1.1, color: dark ? "#F3EFE6" : INK, letterSpacing: "-0.015em" }}>
      {words.map((w, i) => {
        const s0 = at + i * 2;
        const p = sp(frame, fps, s0, { damping: 20, mass: 0.7, stiffness: 160 });
        const on = hs.includes(w.toLowerCase().replace(/[^a-z0-9]/g, ""));
        const sw = interpolate(frame, [s0 + 6, s0 + 14], [0, 1], { ...clamp, easing: EASE_OUT });
        return (
          <span key={i} style={{ position: "relative", display: "inline-block", opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * size * 0.3}px)` }}>
            {on ? <span style={{ position: "absolute", left: -size * 0.08, right: -size * 0.08, top: size * 0.28, bottom: size * 0.02, background: MARK, transformOrigin: "left", transform: `scaleX(${sw}) skewX(-8deg)` }} /> : null}
            <span style={{ position: "relative", color: on && dark ? INK : undefined }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Live counter box (top right), ticking every frame from `from` at `perSec`. */
export const CornerCounter: React.FC<{ c: Record<string, unknown>; dark?: boolean }> = ({ c, dark }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  if (!str(c, "label") && !num(c, "from", 0)) return null;
  const v = num(c, "from", 0) + (frame / fps) * num(c, "perSec", 1);
  const p = sp(frame, fps, 2);
  return (
    <div style={{ position: "absolute", right: L.width - L.safe.right, top: L.safe.top - (L.isVertical ? 60 : 20) * L.u, opacity: p, transform: `translateY(${(1 - p) * -20 * L.u}px)`, border: `${2 * L.u}px solid ${dark ? "#F3EFE6" : INK}`, background: dark ? "#141414" : "#F7F4EC", padding: `${6 * L.u}px ${14 * L.u}px`, textAlign: "right" }}>
      <div style={{ fontFamily: MONO, fontSize: L.type.min * 0.62, letterSpacing: "0.08em", color: dark ? "#BDB8AC" : "#5A5750", textTransform: "uppercase" }}>{str(c, "label", "Live")}</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: L.type.min * 0.95, color: dark ? "#F3EFE6" : INK }}>{str(c, "prefix")}{fmt(Math.floor(v))}{str(c, "suffix")}</div>
    </div>
  );
};

export const Footnote: React.FC<{ text: string; dark?: boolean }> = ({ text, dark }) => {
  const L = useLayout();
  if (!text) return null;
  return <div style={{ position: "absolute", left: L.safe.left, bottom: L.height - L.safe.bottom - 4 * L.u, fontFamily: MONO, fontSize: L.type.min * 0.6, color: dark ? "#8E897E" : "#6E6A61", maxWidth: L.safe.right - L.safe.left }}>{text}</div>;
};

/** Common wrapper: newsprint bg, headline zone, footnote, corner counter. `children` gets the body box. */
const Desk: React.FC<{ props: Record<string, unknown>; debugSafe: boolean; dark?: boolean; children: (box: { top: number; bottom: number; left: number; width: number }, L: Layout) => React.ReactNode; headScale?: number }> = ({ props, debugSafe, dark, children, headScale = 1 }) => {
  const L = useLayout();
  const W = L.safe.right - L.safe.left;
  const title = str(props, "title");
  const hSize = (L.isVertical ? L.type.h1 * 0.82 : L.type.h1 * 0.85) * headScale;
  const headTop = L.safe.top + (L.isVertical ? 30 : 30) * L.u;
  const headH = title ? hSize * 1.15 * (L.isVertical ? Math.min(3, Math.ceil(title.length / 16)) : Math.min(2, Math.ceil(title.length / 30))) + 30 * L.u : 0;
  const box = { top: headTop + headH, bottom: L.safe.bottom - 40 * L.u, left: L.safe.left, width: W };
  return (
    <Stage bg={<DeskBg dark={dark} grey={str(props, "paper") === "grey"} />} move={move(props, "push_in")} debugSafe={debugSafe}>
      {title ? (
        <div style={{ position: "absolute", left: L.safe.left, top: headTop, width: W }}>
          <SerifHead text={title} hl={list(props, "highlight")} size={hSize} dark={dark} width={W} />
        </div>
      ) : null}
      {children(box, L)}
      <Footnote text={str(props, "source")} dark={dark} />
      <CornerCounter c={obj(props, "corner")} dark={dark} />
    </Stage>
  );
};

/* ------------------------------------------------------------------------------------------------
 * pro_vox_isotype
 * props: value, prefix?, suffix?, decimals?, caption? (italic line under the number), icon ("person" | "phone" | "chip"),
 *        rows?, cols?, highlightIndex? (default middle), valueAtSec? (0.6)
 * ---------------------------------------------------------------------------------------------- */
const Icon: React.FC<{ kind: string; c: string }> = ({ kind, c }) => {
  if (kind === "phone") return <svg viewBox="0 0 20 32" width="100%" height="100%"><rect x="2" y="1" width="16" height="30" rx="3" fill={c} /><rect x="4" y="4" width="12" height="21" rx="1" fill="#FFFFFF" opacity="0.35" /><circle cx="10" cy="28" r="1.4" fill="#FFFFFF" opacity="0.6" /></svg>;
  if (kind === "chip") return <svg viewBox="0 0 24 24" width="100%" height="100%"><rect x="5" y="5" width="14" height="14" rx="2" fill={c} />{[8, 12, 16].map((k) => <g key={k} fill={c}><rect x={k - 0.8} y="1.5" width="1.6" height="3" /><rect x={k - 0.8} y="19.5" width="1.6" height="3" /><rect x="1.5" y={k - 0.8} width="3" height="1.6" /><rect x="19.5" y={k - 0.8} width="3" height="1.6" /></g>)}</svg>;
  return <svg viewBox="0 0 20 32" width="100%" height="100%"><circle cx="10" cy="6" r="5" fill={c} /><path d="M2 30 V17 Q2 12 7 12 H13 Q18 12 18 17 V30 Z" fill={c} /></svg>;
};

export const ProVoxIsotype: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useTwos();
  const { fps } = useVideoConfig();
  const V = useLayout().isVertical;
  const rows = Math.max(2, Math.min(12, num(props, "rows", V ? 7 : 4)));
  const cols = Math.max(4, Math.min(24, num(props, "cols", V ? 9 : 16)));
  const hi = Math.max(0, Math.min(rows * cols - 1, num(props, "highlightIndex", Math.floor(rows / 2) * cols + Math.floor(cols / 2))));
  const vAt = Math.round(num(props, "valueAtSec", 0.6) * fps);
  const value = num(props, "value", 117000);
  const dec = num(props, "decimals", 0);
  const icon = str(props, "icon", "person");
  return (
    <Desk props={props} debugSafe={debugSafe}>
      {(box, L) => {
        const numSize = L.type.display * (V ? 1.05 : 0.95);
        const cnt = interpolate(frame, [vAt, vAt + fps * 1.1], [0, value], { ...clamp, easing: EASE_OUT });
        const gridTop = box.top + numSize * 1.05 + (str(props, "caption") ? L.type.body * 1.5 : 0) + 30 * L.u;
        const gridH = box.bottom - gridTop;
        const cell = Math.min(box.width / cols, gridH / rows / 1.35);
        const iw = cell * 0.62;
        const markAt = vAt + fps * 1.0;
        const mk = interpolate(frame, [markAt, markAt + 14], [0, 1], { ...clamp, easing: EASE_OUT });
        const gx = box.left + (box.width - cell * cols) / 2;
        return (
          <>
            <div style={{ position: "absolute", left: box.left, width: box.width, top: box.top, textAlign: "center", opacity: frame >= vAt ? 1 : 0 }}>
              <div style={{ fontFamily: DISPLAY, fontSize: numSize, color: RED, lineHeight: 1 }}>{str(props, "prefix")}{fmt(cnt, dec)}{str(props, "suffix")}</div>
              {str(props, "caption") ? <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: L.type.body, color: INK, marginTop: 6 * L.u }}>{str(props, "caption")}</div> : null}
            </div>
            {Array.from({ length: rows * cols }).map((_, i) => {
              const r = Math.floor(i / cols);
              const c = i % cols;
              const at = 4 + r * 3 + (c % 3);
              const p = sp(frame, fps, at, { damping: 14, mass: 0.6, stiffness: 200 });
              const isHi = i === hi && frame >= markAt;
              return (
                <div key={i} style={{ position: "absolute", left: gx + c * cell + (cell - iw) / 2, top: gridTop + r * cell * 1.35, width: iw, height: iw * 1.6, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 20 * L.u}px) scale(${isHi ? 1 + mk * 0.25 : 1})` }}>
                  <Icon kind={icon} c={isHi ? RED : "#2F3A40"} />
                </div>
              );
            })}
            {mk > 0 ? (
              <svg style={{ position: "absolute", left: gx + (hi % cols) * cell + cell / 2 - cell, top: gridTop + Math.floor(hi / cols) * cell * 1.35 + iw * 0.8 - cell, overflow: "visible" }} width={cell * 2} height={cell * 2} viewBox="0 0 100 100">
                <path d="M50 8 C 82 6 96 32 92 56 C 88 84 58 96 34 90 C 10 84 4 56 10 34 C 16 14 40 6 62 12" fill="none" stroke={RED} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - mk} />
              </svg>
            ) : null}
          </>
        );
      }}
    </Desk>
  );
};

/* ------------------------------------------------------------------------------------------------
 * pro_vox_stack
 * props: value, prefix?, suffix?, label?, item ("cash" | "chip" | "server"), stacks? (5), layers? (6), fillSec? (2.2)
 * ---------------------------------------------------------------------------------------------- */
const Brick: React.FC<{ kind: string; w: number; h: number; d: number }> = ({ kind, w, h, d }) => {
  const pal = kind === "chip" ? { f: "#2E3138", t: "#454A54", s: "#1E2026", band: "#D9B44A" } : kind === "server" ? { f: "#8F98A3", t: "#B8C0C9", s: "#6E7681", band: "#3DDC97" } : { f: "#4C8B5A", t: "#6FAE7C", s: "#356B42", band: "#E9E2C8" };
  return (
    <svg width={w + d} height={h + d} viewBox={`0 0 ${w + d} ${h + d}`} style={{ display: "block", overflow: "visible" }}>
      <polygon points={`0,${d} ${d},0 ${w + d},0 ${w},${d}`} fill={pal.t} />
      <polygon points={`${w},${d} ${w + d},0 ${w + d},${h} ${w},${h + d}`} fill={pal.s} />
      <rect x={0} y={d} width={w} height={h} fill={pal.f} />
      {kind === "cash" ? <rect x={w * 0.42} y={d} width={w * 0.16} height={h} fill={pal.band} /> : null}
      {kind === "chip" ? [0.2, 0.4, 0.6, 0.8].map((k) => <rect key={k} x={w * k - 2} y={d + h - 4} width={4} height={4} fill={pal.band} />) : null}
      {kind === "server" ? [0.12, 0.2].map((k) => <circle key={k} cx={w * k} cy={d + h / 2} r={Math.max(2, h * 0.12)} fill={pal.band} />) : null}
      {kind === "server" ? <rect x={w * 0.35} y={d + h * 0.35} width={w * 0.55} height={h * 0.3} fill="#5D646E" /> : null}
    </svg>
  );
};

export const ProVoxStack: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useTwos();
  const { fps } = useVideoConfig();
  const stacks = Math.max(1, Math.min(9, num(props, "stacks", 5)));
  const layers = Math.max(2, Math.min(14, num(props, "layers", 7)));
  const total = stacks * layers;
  const fill = num(props, "fillSec", 2.2) * fps;
  const shown = Math.floor(interpolate(frame, [6, 6 + fill], [0, total], clamp));
  const value = num(props, "value", 36000000000000);
  const kind = str(props, "item", "cash");
  return (
    <Desk props={props} debugSafe={debugSafe}>
      {(box, L) => {
        const V = L.isVertical;
        const numSize = L.type.display * (V ? 0.8 : 0.75);
        const v = value * (shown / total);
        const bw = Math.min(box.width / (stacks + 1), (V ? 150 : 170) * L.u);
        const bh = bw * 0.36;
        const d = bw * 0.28;
        const baseY = box.bottom - 10 * L.u;
        const gx = box.left + (box.width - stacks * (bw + d * 0.6)) / 2;
        return (
          <>
            <div style={{ position: "absolute", left: box.left, width: box.width, top: box.top, textAlign: "center" }}>
              <div style={{ fontFamily: DISPLAY, fontSize: numSize, color: INK, lineHeight: 1 }}>{str(props, "prefix")}{fmt(v)}{str(props, "suffix")}</div>
              {str(props, "label") ? <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: L.type.body * 0.9, color: "#4A4740", marginTop: 4 * L.u }}>{str(props, "label")}</div> : null}
            </div>
            <div style={{ position: "absolute", left: box.left, width: box.width, top: baseY + d * 0.2, height: 6 * L.u, background: INK, opacity: 0.85 }} />
            {Array.from({ length: total }).map((_, i) => {
              // fill layer by layer, left to right
              const layer = Math.floor(i / stacks);
              const s = i % stacks;
              if (i >= shown) return null;
              const age = (shown - i);
              const drop = age < 2 ? (2 - age) * bh * 1.2 : 0;
              return (
                <div key={i} style={{ position: "absolute", left: gx + s * (bw + d * 0.6), top: baseY - (layer + 1) * bh - d - drop }}>
                  <Brick kind={kind} w={bw} h={bh} d={d} />
                </div>
              );
            })}
          </>
        );
      }}
    </Desk>
  );
};

/* ------------------------------------------------------------------------------------------------
 * pro_vox_line
 * props: data[] (numbers), startLabel?, endLabel?, endTag? (black tag, e.g. "2027"), note? { text, highlight[], atSec? },
 *        drawSec? (1.8), axisLabel?
 * ---------------------------------------------------------------------------------------------- */
export const ProVoxLine: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useTwos();
  const { fps } = useVideoConfig();
  const raw = Array.isArray(props.data) ? (props.data as unknown[]).map(Number).filter(Number.isFinite) : [];
  const data = raw.length >= 2 ? raw : [1, 1.2, 1.3, 1.6, 2, 2.4, 3, 3.8, 5, 6.5, 9];
  const draw = num(props, "drawSec", 1.8) * fps;
  const note = obj(props, "note");
  return (
    <Desk props={props} debugSafe={debugSafe}>
      {(box, L) => {
        const V = L.isVertical;
        const top = box.top + (V ? 80 : 30) * L.u;
        const h = box.bottom - top - 50 * L.u;
        const left = box.left + 20 * L.u;
        const w = box.width - (V ? 60 : 160) * L.u;
        const mx = Math.max(...data);
        const mn = Math.min(0, Math.min(...data));
        const pts = data.map((v, i) => ({ x: left + (i / (data.length - 1)) * w, y: top + h - ((v - mn) / (mx - mn)) * h }));
        const d = pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
        const p = interpolate(frame, [6, 6 + draw], [0, 1], { ...clamp, easing: EASE_IN_OUT });
        const end = pts[pts.length - 1];
        const ep = sp(frame, fps, 6 + draw);
        const nAt = Math.round(num(note, "atSec", (6 + draw) / fps + 0.3) * fps);
        return (
          <>
            <svg width={L.width} height={L.height} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
              <line x1={left} y1={top + h} x2={left + w + 30 * L.u} y2={top + h} stroke={INK} strokeWidth={3 * L.u} />
              <line x1={left} y1={top - 20 * L.u} x2={left} y2={top + h} stroke={INK} strokeWidth={3 * L.u} />
              {[0.25, 0.5, 0.75].map((k) => <line key={k} x1={left} x2={left + w} y1={top + h * k} y2={top + h * k} stroke={INK} strokeOpacity={0.12} strokeWidth={2 * L.u} strokeDasharray={`${8 * L.u} ${8 * L.u}`} />)}
              <path d={d} fill="none" stroke={RED} strokeWidth={7 * L.u} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
              {ep > 0 ? <circle cx={end.x} cy={end.y} r={(12 + Math.sin(frame / 4) * 2) * L.u * ep} fill={RED} /> : null}
            </svg>
            {str(props, "startLabel") ? <div style={{ position: "absolute", left: left + 14 * L.u, top: pts[0].y - L.type.min * 1.8, fontFamily: MONO, fontWeight: 700, fontSize: L.type.min * 0.8, color: INK, background: "#F7F4EC", padding: `${2 * L.u}px ${8 * L.u}px`, border: `${2 * L.u}px solid ${INK}` }}>{str(props, "startLabel")}</div> : null}
            {str(props, "endTag") ? <div style={{ position: "absolute", left: end.x - 140 * L.u, top: end.y + 26 * L.u, opacity: ep, fontFamily: MONO, fontWeight: 700, fontSize: L.type.min * 0.85, color: "#FFF", background: INK, padding: `${4 * L.u}px ${12 * L.u}px` }}>{str(props, "endTag")}</div> : null}
            {str(props, "endLabel") ? <div style={{ position: "absolute", right: L.width - end.x + 24 * L.u, top: end.y - L.type.label * 0.6, opacity: ep, fontFamily: MONO, fontWeight: 700, fontSize: L.type.label, color: RED, textAlign: "right" }}>{str(props, "endLabel")}</div> : null}
            {str(props, "axisLabel") ? <div style={{ position: "absolute", left, top: top + h + 12 * L.u, fontFamily: MONO, fontSize: L.type.min * 0.7, color: "#5A5750" }}>{str(props, "axisLabel")}</div> : null}
            {str(note, "text") && frame >= nAt ? (
              <div style={{ position: "absolute", left: left + w * (V ? 0.02 : 0.08), top: top + h * 0.08 }}>
                <SerifHead text={str(note, "text")} hl={list(note, "highlight")} size={L.type.h2 * (V ? 0.95 : 0.9)} at={nAt} width={w * 0.8} align="left" />
              </div>
            ) : null}
          </>
        );
      }}
    </Desk>
  );
};

/* ------------------------------------------------------------------------------------------------
 * pro_vox_receipt
 * props: header? (receipt title), items[] { label, value }, highlightIndex? (last), total? { label, value },
 *        bar? { label (big red word), height (0-1, 0.9) }, printSec? (0.28 per line)
 * ---------------------------------------------------------------------------------------------- */
export const ProVoxReceipt: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useTwos();
  const { fps } = useVideoConfig();
  const its = objs(props, "items");
  const items = its.length ? its : [{ label: "Defence", value: "$0.9T" }, { label: "Health", value: "$0.9T" }, { label: "Pensions", value: "$1.5T" }, { label: "Interest", value: "$1.0T" }];
  const hi = Math.max(0, Math.min(items.length - 1, num(props, "highlightIndex", items.length - 1)));
  const per = num(props, "printSec", 0.28) * fps;
  const total = obj(props, "total");
  const bar = obj(props, "bar");
  return (
    <Desk props={props} debugSafe={debugSafe}>
      {(box, L) => {
        const V = L.isVertical;
        const rw = box.width * (V ? 0.72 : 0.5);
        const rp = sp(frame, fps, 2, { damping: 18, mass: 0.8, stiffness: 140 });
        const lineAt = (i: number) => 10 + i * per;
        const endAt = lineAt(items.length) + (str(total, "label") ? per : 0);
        const hlP = interpolate(frame, [endAt + 4, endAt + 14], [0, 1], { ...clamp, easing: EASE_OUT });
        const barP = interpolate(frame, [endAt + 10, endAt + 10 + fps * 0.9], [0, 1], { ...clamp, easing: EASE_OUT });
        const fs = V ? L.type.body * 0.78 : L.type.label;
        const barH = (box.bottom - box.top) * Math.max(0.2, Math.min(1, num(bar, "height", 0.85)));
        const barW = (V ? 150 : 190) * L.u;
        const barX = box.left + (V ? box.width - barW - 10 * L.u : box.width * 0.72);
        return (
          <>
            <div style={{ position: "absolute", left: box.left + (V ? 0 : box.width * 0.06), top: box.top + 10 * L.u, width: rw, transform: `translateY(${(1 - rp) * -L.height * 0.5}px) rotate(-2deg)`, filter: `drop-shadow(0 ${12 * L.u}px ${14 * L.u}px rgba(0,0,0,0.22))` }}>
              <div style={{ background: "#FFFEF9", padding: `${26 * L.u}px ${28 * L.u}px ${46 * L.u}px`, clipPath: "polygon(0 0, 100% 0, 100% 97%, 95% 100%, 90% 97%, 85% 100%, 80% 97%, 75% 100%, 70% 97%, 65% 100%, 60% 97%, 55% 100%, 50% 97%, 45% 100%, 40% 97%, 35% 100%, 30% 97%, 25% 100%, 20% 97%, 15% 100%, 10% 97%, 5% 100%, 0 97%)", fontFamily: MONO, fontSize: fs, color: INK }}>
                <div style={{ textAlign: "center", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", borderBottom: `${2 * L.u}px dashed ${INK}`, paddingBottom: 12 * L.u, marginBottom: 14 * L.u }}>{str(props, "header", "Annual bill")}</div>
                {items.map((it, i) => {
                  const on = frame >= lineAt(i);
                  const isHi = i === hi;
                  return (
                    <div key={i} style={{ position: "relative", display: "flex", justifyContent: "space-between", gap: 10 * L.u, padding: `${6 * L.u}px 0`, opacity: on ? 1 : 0, fontWeight: isHi ? 700 : 400 }}>
                      {isHi ? <div style={{ position: "absolute", left: -10 * L.u, right: -10 * L.u, top: 0, bottom: 0, background: MARK, transformOrigin: "left", transform: `scaleX(${hlP})` }} /> : null}
                      <span style={{ position: "relative" }}>{str(it, "label")}</span>
                      <span style={{ position: "relative", flex: 1, borderBottom: `${2 * L.u}px dotted #00000040`, margin: `0 ${6 * L.u}px ${8 * L.u}px` }} />
                      <span style={{ position: "relative" }}>{str(it, "value")}</span>
                    </div>
                  );
                })}
                {str(total, "label") ? (
                  <div style={{ display: "flex", justifyContent: "space-between", borderTop: `${2 * L.u}px dashed ${INK}`, marginTop: 12 * L.u, paddingTop: 12 * L.u, fontWeight: 700, opacity: frame >= lineAt(items.length) ? 1 : 0 }}>
                    <span>{str(total, "label")}</span><span>{str(total, "value")}</span>
                  </div>
                ) : null}
              </div>
            </div>
            {str(bar, "label") ? (
              <>
                <div style={{ position: "absolute", left: barX, width: barW, top: box.bottom - barH * barP, height: barH * barP, background: RED, boxShadow: `inset ${-10 * L.u}px 0 0 #00000022` }} />
                <div style={{ position: "absolute", left: V ? box.left : barX - box.width * 0.25, width: V ? box.width : barW + box.width * 0.5, top: V ? box.bottom - barH * barP - L.type.h1 * 1.2 : box.bottom - barH * barP - L.type.h1 * 1.2, textAlign: V ? "right" : "center", opacity: barP, fontFamily: DISPLAY, fontSize: L.type.h1 * (V ? 0.85 : 0.9), color: RED, lineHeight: 1, textTransform: "uppercase" }}>
                  {str(bar, "label")}
                </div>
              </>
            ) : null}
          </>
        );
      }}
    </Desk>
  );
};

/* ------------------------------------------------------------------------------------------------
 * pro_vox_rank
 * props: items[] { label, value, display? } (3-6), unit? , stamp? ("BIGGEST"), growSec? (1.2)
 * ---------------------------------------------------------------------------------------------- */
export const ProVoxRank: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useTwos();
  const { fps } = useVideoConfig();
  const its = objs(props, "items").slice(0, 6);
  const items = its.length ? its : [{ label: "Social Security", value: 1.5 }, { label: "Medicare", value: 0.9 }, { label: "Defense", value: 0.85 }, { label: "Interest", value: 1.1 }];
  const mx = Math.max(...items.map((it) => num(it, "value", 0)));
  const bigIdx = items.findIndex((it) => num(it, "value", 0) === mx);
  const grow = num(props, "growSec", 1.2) * fps;
  return (
    <Desk props={props} debugSafe={debugSafe}>
      {(box, L) => {
        const V = L.isVertical;
        const gap = 22 * L.u;
        const bh = Math.min((V ? 150 : 90) * L.u, (box.bottom - box.top - 40 * L.u) / items.length - gap);
        const totalH = items.length * (bh + gap);
        const y0 = box.top + Math.max(0, (box.bottom - box.top - totalH) / 2);
        const maxW = box.width * (V ? 0.8 : 0.78);
        const doneAt = 8 + grow + items.length * 3;
        const redP = interpolate(frame, [doneAt, doneAt + 8], [0, 1], clamp);
        const stP = sp(frame, fps, doneAt + 6, { damping: 10, mass: 0.6, stiffness: 220 });
        return (
          <>
            {items.map((it, i) => {
              const at = 8 + i * 3;
              const p = interpolate(frame, [at, at + grow], [0, 1], { ...clamp, easing: EASE_OUT });
              const minW = str(it, "label").length * Math.min(bh * 0.42, L.type.label * (V ? 1.2 : 1)) * 0.66 + 40 * L.u;
              const w = Math.max(minW, (num(it, "value", 0) / mx) * maxW) * p;
              const big = i === bigIdx;
              const fill = big ? `color-mix(in srgb, ${RED} ${redP * 100}%, ${INK})` : INK;
              const disp = str(it, "display", `${fmt(num(it, "value", 0) * p, num(it, "value", 0) % 1 ? 1 : 0)}${str(props, "unit")}`);
              return (
                <div key={i} style={{ position: "absolute", left: box.left, top: y0 + i * (bh + gap), height: bh, display: "flex", alignItems: "center", gap: 16 * L.u }}>
                  <div style={{ width: w, height: bh, background: fill, display: "flex", alignItems: "center", paddingLeft: 18 * L.u, boxSizing: "border-box", overflow: "hidden", clipPath: "polygon(0 4%, 100% 0, 99% 100%, 0.5% 96%)" }}>
                    <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: Math.min(bh * 0.42, L.type.label * (V ? 1.2 : 1)), color: "#FFF", whiteSpace: "nowrap", textTransform: "uppercase", opacity: p > 0.2 ? 1 : 0 }}>{str(it, "label")}</span>
                  </div>
                  <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: Math.min(bh * 0.42, L.type.label * (V ? 1.2 : 1)), color: big && redP > 0.5 ? RED : INK, opacity: p }}>{disp}</span>
                </div>
              );
            })}
            {str(props, "stamp", "BIGGEST") && stP > 0 ? (
              <div style={{ position: "absolute", left: box.left + maxW * 0.55, top: y0 + bigIdx * (bh + gap) - bh * 0.9, transform: `scale(${interpolate(stP, [0, 1], [2, 1])}) rotate(-8deg)`, opacity: Math.min(1, stP * 2), fontFamily: DISPLAY, fontSize: L.type.h2 * 0.9, color: RED, border: `${5 * L.u}px solid ${RED}`, padding: `${2 * L.u}px ${16 * L.u}px`, background: "#F7F4ECE0", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                {str(props, "stamp", "BIGGEST")}
              </div>
            ) : null}
          </>
        );
      }}
    </Desk>
  );
};

/* ------------------------------------------------------------------------------------------------
 * pro_vox_strike
 * props: lead? (small serif line above), word (struck out), replace? (the real word, types in), tail? (line after),
 *        strikeAtSec? (0.9), hourglass? (true)
 * ---------------------------------------------------------------------------------------------- */
const Hourglass: React.FC<{ p: number; size: number; frame: number }> = ({ p, size, frame }) => {
  const topSand = 1 - p;
  return (
    <svg width={size * 0.62} height={size} viewBox="0 0 62 100">
      <rect x="2" y="0" width="58" height="6" rx="2" fill="#C9A66B" />
      <rect x="2" y="94" width="58" height="6" rx="2" fill="#C9A66B" />
      <rect x="4" y="6" width="3" height="88" fill="#8C6B3F" />
      <rect x="55" y="6" width="3" height="88" fill="#8C6B3F" />
      <path d="M10 8 H52 Q52 34 33 48 V52 Q52 66 52 92 H10 Q10 66 29 52 V48 Q10 34 10 8 Z" fill="#FFFFFF" fillOpacity="0.12" stroke="#F3EFE6" strokeWidth="2" />
      {/* top sand (shrinks toward the neck) */}
      <path d={`M${31 - 19 * topSand} ${46 - 34 * topSand} H${31 + 19 * topSand} L33 47 H29 Z`} fill="#E9C46A" />
      {/* stream */}
      {p < 1 ? <rect x="30.4" y="48" width="1.2" height="40" fill="#E9C46A" opacity={0.6 + 0.4 * Math.abs(Math.sin(frame))} /> : null}
      {/* bottom pile */}
      <path d={`M12 91 Q31 ${91 - 30 * p} 50 91 Z`} fill="#E9C46A" />
    </svg>
  );
};

export const ProVoxStrike: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useTwos();
  const { fps } = useVideoConfig();
  const sAt = Math.round(num(props, "strikeAtSec", 0.9) * fps);
  const word = str(props, "word", "FUTURE");
  const rep = str(props, "replace", "PAST");
  return (
    <Desk props={{ ...props, title: "" }} debugSafe={debugSafe} dark>
      {(box, L) => {
        const V = L.isVertical;
        const colW = V ? box.width : box.width * 0.62;
        const big = Math.min(L.type.display * 1.5, (colW / Math.max(4, word.length)) * 1.7);
        const st = interpolate(frame, [sAt, sAt + 8], [0, 1], { ...clamp, easing: EASE_OUT });
        const typed = Math.floor(interpolate(frame, [sAt + 12, sAt + 12 + rep.length * 2.2], [0, rep.length], clamp));
        const sandP = interpolate(frame, [0, L.durationInFrames], [0.05, 0.95]);
        const leadP = sp(frame, fps, 0);
        const tailP = sp(frame, fps, sAt + 14 + rep.length * 2);
        return (
          <>
            <div style={{ position: "absolute", left: box.left, width: colW, top: V ? box.top + 40 * L.u : box.top, bottom: V ? undefined : L.height - box.bottom, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: V ? "center" : "flex-start", gap: 14 * L.u, textAlign: V ? "center" : "left" }}>
              {str(props, "lead") ? <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: L.type.h2 * 0.8, color: "#BDB8AC", opacity: leadP }}>{str(props, "lead")}</div> : null}
              <div style={{ position: "relative", fontFamily: DISPLAY, fontSize: big, lineHeight: 1, color: "#F3EFE6", opacity: interpolate(st, [0, 1], [1, 0.55]), letterSpacing: "0.01em" }}>
                {word}
                <div style={{ position: "absolute", left: -big * 0.05, top: "52%", height: big * 0.11, width: `${110 * st}%`, background: RED, transform: "rotate(-3deg)", transformOrigin: "left" }} />
              </div>
              <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, fontSize: big * 0.62, lineHeight: 1.05, color: MARK, minHeight: big * 0.62 }}>
                {rep.slice(0, typed)}
                {typed > 0 && typed < rep.length ? <span style={{ opacity: Math.floor(frame / 6) % 2 ? 1 : 0 }}>|</span> : null}
              </div>
              {str(props, "tail") ? <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: L.type.body, color: "#BDB8AC", opacity: tailP }}>{str(props, "tail")}</div> : null}
            </div>
            {props.hourglass !== false ? (
              <div style={{ position: "absolute", left: V ? L.width / 2 - (L.height * 0.2 * 0.62) / 2 : box.left + box.width * 0.72, top: V ? box.bottom - L.height * 0.22 : box.top + (box.bottom - box.top) / 2 - L.height * 0.3, transform: `rotate(${Math.sin(frame / 30) * 1.5}deg)` }}>
                <Hourglass p={sandP} size={V ? L.height * 0.2 : L.height * 0.6} frame={frame} />
              </div>
            ) : null}
          </>
        );
      }}
    </Desk>
  );
};
