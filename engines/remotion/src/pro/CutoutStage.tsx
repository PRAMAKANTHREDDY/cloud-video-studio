import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useLayout } from "../core/layout";
import { EASE_IN_OUT, EASE_OUT } from "../core/motion";
import { useFontsReady } from "../core/fonts";
import { resolveAsset } from "../core/Media";
import { num, objs, ProTemplateProps, str } from "./shared";
import { clamp } from "./StudioStyles";

/* ------------------------------------------------------------------------------------------------
 * pro_cutout_stage — a layered cut-out motion-graphics stage (the "premium explainer" look):
 * real background-removed subjects with sticker outlines, keyframed moves, depth parallax and blur,
 * glow + pulse rings, ghost trails, text BEHIND or in front of subjects, and animated meters.
 * Everything is positioned in fractions of the frame, so it works in 9:16 and 16:9.
 *
 * props:
 *  bg: { colors: [top, bottom], rays?: color, spot?: color, grid?: bool, dots?: bool, image? }
 *  layers[]: {
 *    id?, image (transparent PNG), x, y (centre, 0-1), h (height as a fraction of frame height),
 *    z (0 = front .. 1 = far; parallax + blur), flip?, glow? (colour), glowPulse? (bool),
 *    rings? (colour: radar pulse rings), float? (px of idle bob, default 8), shadow? (bool, default true),
 *    in? ("pop" | "rise" | "drop" | "left" | "right" | "zoom" | "none"), at? (sec), order? (z-order, default index*10),
 *    keys?: [{ t, x?, y?, s?, r?, o? }]  // seconds; eased (expo-out) between keys; s = scale multiplier
 *    trail?: number (ghost copies while moving), holo? (AI hologram tint + scan beam), holoHue? (150 = cyan),
 *    circuits? (colour: circuit traces with light pulses), circuitCount? (12)
 *  }
 *  texts[]: { text, x, y, size (px at 1080 wide), color?, stroke?, font? ("anton" | "sans"),
 *             order? (put it below a layer's order to sit BEHIND it), at?, in? ("slam" | "type" | "rise"),
 *             box? (background colour), rotate?, keys? (same as layers), tracking? }
 *  meters[]: { label, x, y, w, from (0-100), to, at, dur, color?, side? }
 *  flashAt?: [sec]   // a white impact flash (use on a beat)
 *  shakeAt?: [sec]
 * ---------------------------------------------------------------------------------------------- */

const ANTON = "'Anton', 'Oswald', Impact, sans-serif";
const SANS = "'Noto Sans', system-ui, sans-serif";

type Key = { t: number; x?: number; y?: number; s?: number; r?: number; o?: number };

const keyed = (keys: Key[], fps: number, frame: number, base: Required<Omit<Key, "t">>) => {
  if (!keys.length) return base;
  const out = { ...base };
  (["x", "y", "s", "r", "o"] as const).forEach((k) => {
    // collect the keys that set this channel; before the first key the base value holds
    const pts = keys.filter((kk) => kk[k] !== undefined).map((kk) => ({ f: kk.t * fps, v: kk[k] as number }));
    if (!pts.length) return;
    let v = base[k];
    let prevF = -1e9;
    let prevV = base[k];
    for (const p of pts) {
      if (frame >= p.f) { v = p.v; prevF = p.f; prevV = p.v; continue; }
      // moving from prev to p: each key segment is 0.55 s long (or less if keys are closer)
      const segStart = Math.max(prevF, p.f - Math.round(fps * 0.55));
      v = interpolate(frame, [segStart, p.f], [prevV, p.v], { ...clamp, easing: EASE_IN_OUT });
      break;
    }
    out[k] = v;
  });
  return out;
};

const entrance = (kind: string, p: number, H: number, W: number) => {
  switch (kind) {
    case "none": return { dx: 0, dy: 0, s: 1, o: 1 };
    case "rise": return { dx: 0, dy: (1 - p) * H * 0.35, s: 1, o: Math.min(1, p * 1.6) };
    case "drop": return { dx: 0, dy: -(1 - p) * H * 0.4, s: 1, o: Math.min(1, p * 1.6) };
    case "left": return { dx: -(1 - p) * W * 0.8, dy: 0, s: 1, o: 1 };
    case "right": return { dx: (1 - p) * W * 0.8, dy: 0, s: 1, o: 1 };
    case "zoom": return { dx: 0, dy: 0, s: 0.4 + 0.6 * p, o: Math.min(1, p * 2) };
    default: return { dx: 0, dy: 0, s: 0.55 + 0.45 * p, o: Math.min(1, p * 2.5) }; // pop
  }
};

export const ProCutoutStage: React.FC<ProTemplateProps> = ({ props }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const W = L.width, H = L.height, u = W / 1080;
  const bg = (props.bg ?? {}) as Record<string, unknown>;
  const colors = Array.isArray(bg.colors) ? (bg.colors as string[]) : ["#38BDF8", "#E0F7FF"];
  const t = frame / fps;

  // camera: a slow push + tiny drift across the whole scene; layers parallax by depth
  const camS = interpolate(frame, [0, durationInFrames], [1.0, 1.06]);
  const camX = Math.sin(frame / 70) * 10 * u;
  const camY = Math.cos(frame / 90) * 8 * u;
  const shakeAt = Array.isArray(props.shakeAt) ? (props.shakeAt as number[]) : [];
  let shx = 0, shy = 0;
  shakeAt.forEach((s) => {
    const d = frame - s * fps;
    if (d >= 0 && d < 10) { const a = (1 - d / 10) * 8 * u; shx += Math.sin(d * 2.7) * a; shy += Math.cos(d * 3.1) * a; }
  });
  const flashAt = Array.isArray(props.flashAt) ? (props.flashAt as number[]) : [];
  const flash = flashAt.reduce((m, s) => Math.max(m, interpolate(frame - s * fps, [0, 1, 7], [0, 0.45, 0], clamp)), 0);

  const layers = objs(props, "layers");
  const texts = objs(props, "texts");
  const meters = objs(props, "meters");

  type Item = { order: number; node: React.ReactNode };
  const items: Item[] = [];

  layers.forEach((ly, i) => {
    const at = Math.round(num(ly, "at", 0) * fps);
    const kind = str(ly, "in", "pop");
    const p = kind === "none" ? 1 : interpolate(frame, [at, at + 16], [0, 1], { ...clamp, easing: EASE_OUT });
    if (frame < at && kind !== "none") return;
    const z = num(ly, "z", 0);
    const keys = (Array.isArray(ly.keys) ? ly.keys : []) as Key[];
    const base = { x: num(ly, "x", 0.5), y: num(ly, "y", 0.6), s: 1, r: num(ly, "rotate", 0), o: 1 };
    const pose = (f: number) => keyed(keys, fps, f, base);
    const k = pose(frame);
    const e = entrance(kind, p, H, W);
    const hPx = num(ly, "h", 0.4) * H;
    const bob = Math.sin((frame + i * 23) / 22) * num(ly, "float", 8) * u;
    const par = (1 - z * 0.6);
    const glow = str(ly, "glow");
    const glowA = ly.glowPulse ? 0.55 + 0.45 * Math.sin(frame / 6) : 1;
    const flip = ly.flip ? -1 : 1;
    const holo = !!ly.holo;
    const holoHue = num(ly, "holoHue", 150);
    const scan = ((frame * 2.2) % 140) - 20;
    const shadow = ly.shadow === false ? "" : `drop-shadow(0 ${18 * u}px ${26 * u}px rgba(0,0,0,0.28))`;
    const filt = [shadow, glow ? `drop-shadow(0 0 ${28 * u * glowA}px ${glow}) drop-shadow(0 0 ${60 * u * glowA}px ${glow})` : "", z > 0.05 ? `blur(${z * 7 * u}px)` : ""].join(" ").trim();
    const place = (kk: { x: number; y: number; s: number; r: number; o: number }, extraO = 1, key?: string) => (
      <div key={key} style={{
        position: "absolute", left: kk.x * W + e.dx + camX * par, top: kk.y * H + e.dy + bob + camY * par, height: hPx,
        transform: `translate(-50%, -50%) scale(${kk.s * e.s * flip}, ${kk.s * e.s}) rotate(${kk.r}deg)`,
        opacity: kk.o * e.o * extraO, filter: filt || undefined,
      }}>
        <Img src={resolveAsset(str(ly, "image"))} style={{ height: "100%", width: "auto", display: "block", filter: holo ? `grayscale(1) sepia(1) hue-rotate(${holoHue}deg) saturate(3.5) brightness(1.15) contrast(1.1)` : undefined }} />
        {holo ? (
          <div style={{ position: "absolute", inset: 0, WebkitMaskImage: `url(${resolveAsset(str(ly, "image"))})`, maskImage: `url(${resolveAsset(str(ly, "image"))})`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%",
            background: `linear-gradient(180deg, transparent ${scan - 12}%, rgba(255,255,255,0.85) ${scan}%, transparent ${scan + 12}%), repeating-linear-gradient(0deg, rgba(255,255,255,0.16) 0 ${3 * u}px, transparent ${3 * u}px ${9 * u}px)` }} />
        ) : null}
      </div>
    );
    const order = num(ly, "order", i * 10);
    // circuit traces with travelling light pulses (the "AI brain" look)
    const circ = str(ly, "circuits");
    if (circ) {
      const cx = k.x * W + camX * par, cy = k.y * H + bob + camY * par, R = hPx * k.s * 0.55;
      const n = num(ly, "circuitCount", 12);
      items.push({
        order: order - 2,
        node: (
          <svg key={`c${i}`} width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: p * k.o }}>
            {Array.from({ length: n }).map((_, j) => {
              const a = (j / n) * Math.PI * 2 + 0.2;
              const len1 = R * (1.15 + ((j * 37) % 5) * 0.12), len2 = R * (1.7 + ((j * 53) % 4) * 0.22);
              const bend = a + (j % 2 ? 0.35 : -0.35);
              const x1 = cx + Math.cos(a) * R * 0.7, y1 = cy + Math.sin(a) * R * 0.7;
              const x2 = cx + Math.cos(a) * len1, y2 = cy + Math.sin(a) * len1;
              const x3 = x2 + Math.cos(bend) * (len2 - len1), y3 = y2 + Math.sin(bend) * (len2 - len1);
              const draw = interpolate(frame, [at + j * 1.5, at + j * 1.5 + 14], [0, 1], { ...clamp, easing: EASE_OUT });
              const ph = ((frame * 1.6 + j * 17) % 60) / 60;
              const seg = ph < 0.5 ? ph * 2 : (ph - 0.5) * 2;
              const px = ph < 0.5 ? x1 + (x2 - x1) * seg : x2 + (x3 - x2) * seg;
              const py = ph < 0.5 ? y1 + (y2 - y1) * seg : y2 + (y3 - y2) * seg;
              const total = Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2);
              return (
                <g key={j}>
                  <path d={`M${x1} ${y1} L${x2} ${y2} L${x3} ${y3}`} fill="none" stroke={circ} strokeWidth={4 * u} strokeOpacity={0.75} strokeDasharray={total} strokeDashoffset={total * (1 - draw)} strokeLinecap="round" />
                  <circle cx={x3} cy={y3} r={9 * u * draw} fill="none" stroke={circ} strokeWidth={4 * u} />
                  {draw > 0.95 ? <circle cx={px} cy={py} r={8 * u} fill="#FFFFFF" style={{ filter: `drop-shadow(0 0 ${10 * u}px ${circ})` }} /> : null}
                </g>
              );
            })}
          </svg>
        ),
      });
    }
    // radar rings behind the layer
    const rings = str(ly, "rings");
    if (rings) {
      items.push({
        order: order - 1,
        node: (
          <div key={`r${i}`} style={{ position: "absolute", left: k.x * W + camX * par, top: k.y * H + bob + camY * par, opacity: p }}>
            {[0, 1, 2].map((j) => {
              const ph = ((frame + j * 14) % 42) / 42;
              const r = hPx * (0.45 + ph * 0.9) * k.s;
              return <div key={j} style={{ position: "absolute", left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: "50%", border: `${5 * u}px solid ${rings}`, opacity: (1 - ph) * 0.8 }} />;
            })}
          </div>
        ),
      });
    }
    const trail = num(ly, "trail", 0);
    if (trail > 0) {
      for (let g = trail; g >= 1; g--) {
        const kg = pose(frame - g * 2);
        const moving = Math.hypot(kg.x - k.x, kg.y - k.y) > 0.004;
        if (moving) items.push({ order: order - 0.5, node: <div key={`tw${i}_${g}`} style={{ filter: `blur(${(4 + g * 3) * u}px)` }}>{place(kg, 0.35 * (1 - g / (trail + 1)), `t${i}_${g}`)}</div> });
      }
    }
    items.push({ order, node: place(k, 1, `l${i}`) });
  });

  texts.forEach((tx, i) => {
    const at = Math.round(num(tx, "at", 0) * fps);
    const kind = str(tx, "in", "slam");
    const keys = (Array.isArray(tx.keys) ? tx.keys : []) as Key[];
    const k = keyed(keys, fps, frame, { x: num(tx, "x", 0.5), y: num(tx, "y", 0.2), s: 1, r: num(tx, "rotate", 0), o: 1 });
    const size = num(tx, "size", 150) * u;
    const text = str(tx, "text");
    const font = str(tx, "font", "anton") === "sans" ? SANS : ANTON;
    const color = str(tx, "color", "#FFFFFF");
    const stroke = num(tx, "stroke", 0) * u;
    const box = str(tx, "box");
    const pp = interpolate(frame, [at, at + 12], [0, 1], { ...clamp, easing: EASE_OUT });
    if (frame < at && kind !== "none") return;
    let shown = text;
    let sc = 1, dy = 0, op = 1;
    if (kind === "type") shown = text.slice(0, Math.ceil(text.length * interpolate(frame, [at, at + text.length * 1.6], [0, 1], clamp)));
    else if (kind === "rise") { dy = (1 - pp) * 60 * u; op = pp; }
    else if (kind === "slam") { sc = interpolate(pp, [0, 1], [1.6, 1]); op = Math.min(1, pp * 2); }
    items.push({
      order: num(tx, "order", 1000 + i),
      node: (
        <div key={`x${i}`} style={{
          position: "absolute", left: k.x * W + camX * 0.5, top: k.y * H + dy + camY * 0.5, transform: `translate(-50%, -50%) scale(${sc * k.s}) rotate(${k.r}deg)`,
          opacity: op * k.o, whiteSpace: "pre", textAlign: "center",
          fontFamily: font, fontWeight: font === SANS ? 900 : 400, fontSize: size, lineHeight: 0.95, color, letterSpacing: `${num(tx, "tracking", 0)}em`,
          WebkitTextStroke: stroke ? `${stroke}px ${str(tx, "strokeColor", "#0F172A")}` : undefined, paintOrder: "stroke fill",
          background: box || undefined, padding: box ? `${10 * u}px ${28 * u}px` : undefined, borderRadius: box ? 14 * u : undefined,
          textShadow: box ? undefined : `0 ${8 * u}px ${24 * u}px rgba(0,0,0,0.25)`,
        }}>{shown}</div>
      ),
    });
  });

  meters.forEach((m, i) => {
    const at = num(m, "at", 0), dur = num(m, "dur", 1.2);
    const v = interpolate(t, [at, at + dur], [num(m, "from", 0), num(m, "to", 100)], { ...clamp, easing: EASE_OUT });
    const appear = interpolate(t, [at - 0.3, at], [0, 1], clamp);
    const w = num(m, "w", 0.36) * W;
    const c = str(m, "color", "#FACC15");
    items.push({
      order: num(m, "order", 2000 + i),
      node: (
        <div key={`m${i}`} style={{ position: "absolute", left: num(m, "x", 0.5) * W - w / 2, top: num(m, "y", 0.8) * H, width: w, opacity: appear, transform: `translateY(${(1 - appear) * 30 * u}px)` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: ANTON, color: "#fff", fontSize: 44 * u, textShadow: `0 ${3 * u}px ${10 * u}px rgba(0,0,0,0.45)` }}>
            <span>{str(m, "label")}</span><span style={{ color: c }}>{Math.round(v)}</span>
          </div>
          <div style={{ height: 26 * u, borderRadius: 999, background: "rgba(15,23,42,0.55)", border: `${3 * u}px solid rgba(255,255,255,0.9)`, overflow: "hidden", marginTop: 8 * u }}>
            <div style={{ width: `${v}%`, height: "100%", borderRadius: 999, background: `linear-gradient(90deg, ${c}, #FFFFFF)`, boxShadow: `0 0 ${20 * u}px ${c}` }} />
          </div>
        </div>
      ),
    });
  });

  items.sort((a, b) => a.order - b.order);

  const rays = str(bg, "rays");
  const spot = str(bg, "spot");
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: `linear-gradient(180deg, ${colors[0]} 0%, ${colors[1] ?? colors[0]} 100%)` }}>
      {str(bg, "image") ? <AbsoluteFill><Img src={resolveAsset(str(bg, "image"))} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 + (camS - 1)})` }} /></AbsoluteFill> : null}
      {rays ? (
        // static SVG wedges in one rotating group (a huge animated conic-gradient corrupted frames in Chrome)
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
          <g transform={`translate(${W / 2} ${H * num(bg, "raysY", 55) / 100}) rotate(${frame * 0.12})`}>
            {Array.from({ length: 16 }).map((_, j) => {
              const a0 = (j / 16) * Math.PI * 2, a1 = a0 + (Math.PI * 2) / 16 * 0.42, R = H * 1.3;
              return <path key={j} d={`M0 0 L${Math.cos(a0) * R} ${Math.sin(a0) * R} L${Math.cos(a1) * R} ${Math.sin(a1) * R}Z`} fill={rays} />;
            })}
          </g>
        </svg>
      ) : null}
      {spot ? <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${num(bg, "spotY", 55)}%, ${spot} 0%, transparent 55%)` }} /> : null}
      {bg.dots ? <AbsoluteFill style={{ backgroundImage: `radial-gradient(rgba(255,255,255,0.22) ${2.4 * u}px, transparent ${2.6 * u}px)`, backgroundSize: `${40 * u}px ${40 * u}px`, backgroundPosition: `0 ${-frame * 0.5}px` }} /> : null}
      {bg.grid ? <AbsoluteFill style={{ backgroundImage: `linear-gradient(rgba(125,249,255,0.12) ${2 * u}px, transparent ${2 * u}px), linear-gradient(90deg, rgba(125,249,255,0.12) ${2 * u}px, transparent ${2 * u}px)`, backgroundSize: `${90 * u}px ${90 * u}px`, backgroundPosition: `0 ${frame * 1.2}px` }} /> : null}
      <AbsoluteFill style={{ transform: `translate(${shx}px, ${shy}px) scale(${camS})`, transformOrigin: "50% 55%" }}>
        {items.map((it) => it.node)}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(0,0,0,0.18) 100%)", pointerEvents: "none" }} />
      {flash > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: flash }} /> : null}
    </AbsoluteFill>
  );
};
