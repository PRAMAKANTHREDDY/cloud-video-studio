import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Layout, useLayout } from "../core/layout";
import { resolveAsset } from "../core/Media";
import { cameraMove, CameraMove, EASE_IN_OUT, EASE_OUT } from "../core/motion";
import { useFontsReady } from "../core/fonts";
import { list, move, num, objs, ProTemplateProps, str } from "./shared";

/*
 * Studio styles (Dec 2026), picked from the "remotion styles" YouTube trend and rebuilt as
 * original, brand-free templates for a tech channel. Each one works in 9:16 and 16:9 (sizes come
 * from useLayout, never raw px) and keeps moving every frame. English / Tenglish text only.
 *
 *  pro_studio_white   Apple-keynote white: floating device mock, keyword pill, checklist slides in
 *  pro_benchmark      A vs B race: two terminal cards, bars + live timers, winner stamp
 *  pro_terminal       neon-lime dev look: dot grid, code types itself, keywords boxed in lime
 *  pro_app_flow       app explainer ad: search types, result cards pop, progress run, logo card
 *  pro_paper_diorama  layered paper world (parallax waves / hills), hero sandwiched, motion on twos
 *  pro_pixel          8-bit pixel scene with an in-house 5x7 pixel font and score counter
 *
 * Full prop reference: docs/STUDIO_STYLES.md
 */

export const SANS = "'Noto Sans', 'Noto Sans Telugu', system-ui, sans-serif";
export const MONO = "'DejaVu Sans Mono', 'Menlo', 'Consolas', monospace";
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const sp = (frame: number, fps: number, at: number, cfg = { damping: 15, mass: 0.7, stiffness: 170 }) =>
  spring({ frame: frame - at, fps, config: cfg });
export const fsec = (p: Record<string, unknown>, k: string, d: number, fps: number) => Math.round(num(p, k, d) * fps);
export const obj = (p: Record<string, unknown>, k: string): Record<string, unknown> =>
  p[k] && typeof p[k] === "object" && !Array.isArray(p[k]) ? (p[k] as Record<string, unknown>) : {};
export const color = (p: Record<string, unknown>, k: string, d: string) => (typeof p[k] === "string" && p[k] ? String(p[k]) : d);

/** Light-friendly scene wrapper: background + one smooth camera move on the content, no dark vignette. */
export const Stage: React.FC<{
  bg: React.ReactNode;
  move?: CameraMove;
  intensity?: number;
  debugSafe?: boolean;
  children: React.ReactNode;
}> = ({ bg, move: mv = "push_in", intensity = 0.5, debugSafe = false, children }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const cam = cameraMove(mv, frame, L.durationInFrames, L.u, intensity);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {bg}
      <AbsoluteFill style={{ transform: `translate(${cam.x * 0.4}px, ${cam.y * 0.4}px) scale(${1 + (cam.scale - 1) * 0.35})` }}>
        {children}
      </AbsoluteFill>
      {debugSafe ? <SafeBox L={L} /> : null}
    </AbsoluteFill>
  );
};

const SafeBox: React.FC<{ L: Layout }> = ({ L }) => (
  <div
    style={{
      position: "absolute", left: L.safe.left, top: L.safe.top, width: L.safe.right - L.safe.left, height: L.safe.bottom - L.safe.top,
      border: `${3 * L.u}px dashed rgba(0,200,120,0.9)`, pointerEvents: "none",
    }}
  />
);

/** Words reveal one by one; words in `hl` get a coloured pill that sweeps in behind them. */
export const WordLine: React.FC<{
  text: string;
  size: number;
  color: string;
  hl?: string[];
  hlBg: string;
  hlColor: string;
  at: number;
  stagger?: number;
  align?: "center" | "left";
  width: number;
  font?: string;
  weight?: number;
  box?: "pill" | "box";
}> = ({ text, size, color: c, hl = [], hlBg, hlColor, at, stagger = 3, align = "center", width, font = SANS, weight = 900, box = "pill" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  useFontsReady();
  const hs = hl.map((h) => h.toLowerCase());
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <div style={{ width, display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", columnGap: size * 0.26, rowGap: size * 0.1, fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.12, color: c, letterSpacing: "-0.02em" }}>
      {words.map((w, i) => {
        const st = at + i * stagger;
        const p = sp(frame, fps, st);
        const isHl = hs.some((h) => w.toLowerCase().replace(/[^a-z0-9%$.×x+-]/g, "").includes(h.replace(/[^a-z0-9%$.×x+-]/g, "")) && h.length > 0);
        const sweep = interpolate(frame, [st + 4, st + 12], [0, 1], { ...clamp, easing: EASE_OUT });
        return (
          <span key={i} style={{ position: "relative", display: "inline-block", opacity: Math.min(1, p * 1.5), transform: `translateY(${interpolate(p, [0, 1], [size * 0.5, 0])}px)` }}>
            {isHl ? (
              <span
                style={{
                  position: "absolute", left: -size * 0.14, right: -size * 0.14, top: size * 0.04, bottom: size * 0.0,
                  background: hlBg, borderRadius: box === "pill" ? size * 0.5 : size * 0.08, transformOrigin: "left center", transform: `scaleX(${sweep})`,
                }}
              />
            ) : null}
            <span style={{ position: "relative", color: isHl && sweep > 0.5 ? hlColor : c }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------------------------------------
 * 1. pro_studio_white
 * props: kicker?, title, highlight[], items[] (checklist), itemsAtSec? (first item, default 1.1),
 *        itemGap? (s, default 0.45), device ("phone" | "laptop", default phone on 9:16, laptop on 16:9),
 *        screen { label, value, prefix?, suffix?, decimals?, caption?, bars?[] (0-1) }, accent?, image? (screen picture)
 * ---------------------------------------------------------------------------------------------- */
export const ProStudioWhite: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const accent = color(props, "accent", "#2563EB");
  const ink = "#0B0B0F";
  const title = str(props, "title", "Motion design that works the way your brain does");
  const kicker = str(props, "kicker");
  const items = list(props, "items");
  const firstItem = fsec(props, "itemsAtSec", 1.1, fps);
  const itemGap = Math.round(num(props, "itemGap", 0.45) * fps);
  const device = str(props, "device", L.isVertical ? "phone" : "laptop");
  const screen = obj(props, "screen");
  const W = L.safe.right - L.safe.left;

  const bg = (
    <AbsoluteFill style={{ background: "#F3F3F1" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${30 + Math.sin(frame / 50) * 8}% ${24 + Math.cos(frame / 60) * 6}%, ${accent}22 0%, transparent 38%), radial-gradient(circle at ${76 - Math.sin(frame / 70) * 8}% 78%, #F9731622 0%, transparent 40%)`,
        }}
      />
      <AbsoluteFill style={{ opacity: 0.5, backgroundImage: `radial-gradient(#0B0B0F14 ${1.6 * L.u}px, transparent 0)`, backgroundSize: `${36 * L.u}px ${36 * L.u}px` }} />
    </AbsoluteFill>
  );

  const titleSize = L.type.h1;
  const textW = L.isVertical ? W : W * 0.5;
  const textBlock = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: L.isVertical ? "center" : "flex-start", gap: 26 * L.u }}>
      {kicker ? (
        <div style={{ opacity: sp(frame, fps, 0), fontFamily: SANS, fontWeight: 700, fontSize: L.type.label, color: "#55575F", letterSpacing: "0.02em" }}>{kicker}</div>
      ) : null}
      <WordLine text={title} size={titleSize} color={ink} hl={list(props, "highlight")} hlBg={accent} hlColor="#FFFFFF" at={2} width={textW} align={L.isVertical ? "center" : "left"} />
      {items.length ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 18 * L.u, marginTop: 14 * L.u }}>
          {items.map((it, i) => {
            const at = firstItem + i * itemGap;
            const p = sp(frame, fps, at);
            const tick = sp(frame, fps, at + 5, { damping: 10, mass: 0.6, stiffness: 220 });
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 20 * L.u, opacity: Math.min(1, p * 1.6), transform: `translateX(${interpolate(p, [0, 1], [-60 * L.u, 0])}px)` }}>
                <div style={{ width: L.type.body * 0.95, height: L.type.body * 0.95, borderRadius: "50%", background: ink, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.4 + tick * 0.6})` }}>
                  <svg width="60%" height="60%" viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="#FFF" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={24 * (1 - tick)} /></svg>
                </div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: L.type.body, color: "#1C1D22" }}>{it}</div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );

  const dp = sp(frame, fps, 6, { damping: 18, mass: 0.9, stiffness: 110 });
  const bob = Math.sin(frame / 22) * 10 * L.u;
  const tilt = interpolate(dp, [0, 1], [14, 0]) + Math.sin(frame / 40) * 1.5;
  const devW = device === "phone" ? (L.isVertical ? 430 : 330) * L.u : (L.isVertical ? 760 : 820) * L.u;
  const devH = device === "phone" ? devW * 2.05 : devW * 0.64;
  const dev = (
    <div style={{ transform: `translateY(${interpolate(dp, [0, 1], [L.height * 0.35, 0]) + bob}px) perspective(${1800 * L.u}px) rotateX(${tilt * 0.5}deg) rotateY(${L.isVertical ? 0 : -tilt}deg)` }}>
      <DeviceMock kind={device === "phone" ? "phone" : "laptop"} w={devW} h={devH} accent={accent} screen={screen} image={str(props, "image")} />
    </div>
  );

  return (
    <Stage bg={bg} move={move(props, "push_in")} debugSafe={debugSafe}>
      {L.isVertical ? (
        <div style={{ position: "absolute", left: L.safe.left, width: W, top: L.safe.top + 10 * L.u, bottom: L.height - L.safe.bottom, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
          {textBlock}
          {dev}
        </div>
      ) : (
        <div style={{ position: "absolute", left: L.safe.left, width: W, top: L.safe.top, bottom: L.height - L.safe.bottom, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {textBlock}
          {dev}
        </div>
      )}
    </Stage>
  );
};

/** Clean device mock: phone or laptop, soft shadow, an animated app card on screen (or a picture). */
const DeviceMock: React.FC<{ kind: "phone" | "laptop"; w: number; h: number; accent: string; screen: Record<string, unknown>; image?: string }> = ({ kind, w, h, accent, screen, image }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const url = resolveAsset(image);
  const value = num(screen, "value", 2.4);
  const dec = num(screen, "decimals", value % 1 ? 1 : 0);
  const cnt = interpolate(frame, [12, 12 + fps * 1.4], [0, value], { ...clamp, easing: EASE_OUT });
  const bars = Array.isArray(screen.bars) ? (screen.bars as unknown[]).map(Number).filter(Number.isFinite) : [0.35, 0.55, 0.42, 0.7, 0.9];
  const pad = kind === "phone" ? 14 * L.u : 18 * L.u;
  const sw = w - pad * 2;
  const content = url ? (
    <Img src={url} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  ) : (
    <div style={{ width: "100%", height: "100%", background: `linear-gradient(160deg, ${accent} 0%, #0F172A 120%)`, display: "flex", flexDirection: "column", justifyContent: kind === "phone" ? "center" : "space-between", padding: sw * 0.08, boxSizing: "border-box", gap: sw * 0.05 }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: Math.max(L.type.min * 0.8, sw * 0.07), color: "#FFFFFFCC" }}>{str(screen, "label", "Render time")}</div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: sw * (kind === "phone" ? 0.24 : 0.14), color: "#FFF", letterSpacing: "-0.03em", lineHeight: 1 }}>
        {str(screen, "prefix")}{cnt.toFixed(dec)}{str(screen, "suffix", "s")}
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: sw * 0.03, height: sw * (kind === "phone" ? 0.42 : 0.18) }}>
        {bars.map((b, i) => {
          const g = interpolate(frame, [16 + i * 3, 16 + i * 3 + fps * 0.6], [0, 1], { ...clamp, easing: EASE_OUT });
          return <div key={i} style={{ flex: 1, height: `${Math.max(4, b * 100 * g)}%`, borderRadius: sw * 0.02, background: i === bars.length - 1 ? "#FFFFFF" : "#FFFFFF55" }} />;
        })}
      </div>
      {str(screen, "caption") ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: Math.max(L.type.min * 0.7, sw * 0.055), color: "#FFFFFFB0" }}>{str(screen, "caption")}</div> : null}
    </div>
  );
  if (kind === "phone") {
    return (
      <div style={{ width: w, height: h, borderRadius: w * 0.16, background: "#FBFBFB", padding: pad, boxSizing: "border-box", boxShadow: `0 ${50 * L.u}px ${90 * L.u}px rgba(15,23,42,0.22), 0 ${8 * L.u}px ${20 * L.u}px rgba(15,23,42,0.12), inset 0 0 0 ${2 * L.u}px #E2E2E2` }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.12, overflow: "hidden" }}>
          <div style={{ position: "absolute", zIndex: 2, left: "50%", top: 12 * L.u, width: w * 0.3, height: w * 0.075, marginLeft: -w * 0.15, borderRadius: 99, background: "#0B0B0F" }} />
          {content}
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: w, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: w, height: h, borderRadius: 26 * L.u, background: "#1B1C20", padding: pad, boxSizing: "border-box", boxShadow: `0 ${50 * L.u}px ${90 * L.u}px rgba(15,23,42,0.25)` }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 10 * L.u, overflow: "hidden" }}>{content}</div>
      </div>
      <div style={{ width: w * 1.14, height: h * 0.05, borderRadius: `0 0 ${30 * L.u}px ${30 * L.u}px`, background: "linear-gradient(180deg, #E5E7EB 0%, #B9BCC3 100%)", boxShadow: `0 ${20 * L.u}px ${40 * L.u}px rgba(15,23,42,0.2)` }} />
    </div>
  );
};

/* ------------------------------------------------------------------------------------------------
 * 2. pro_benchmark
 * props: kicker?, title, a { name, time, cmd?, color? }, b { ... }, unit? ("s"), lowerIsBetter? (true),
 *        raceAtSec? (0.8), raceSec? (2.4, the slower bar), stamp? (auto "2.0× FASTER"), winnerLabel?
 * ---------------------------------------------------------------------------------------------- */
export const ProBenchmark: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const a = obj(props, "a");
  const b = obj(props, "b");
  const unit = str(props, "unit", "s");
  const lower = props.lowerIsBetter !== false;
  const ta = Math.max(0.01, num(a, "time", 7.2));
  const tb = Math.max(0.01, num(b, "time", 3.6));
  const slow = Math.max(ta, tb);
  const raceAt = fsec(props, "raceAtSec", 0.8, fps);
  const raceLen = num(props, "raceSec", 2.4) * fps;
  const aWins = lower ? ta <= tb : ta >= tb;
  const ratio = lower ? slow / Math.min(ta, tb) : Math.max(ta, tb) / Math.min(ta, tb);
  const winnerName = str(aWins ? a : b, "name", aWins ? "A" : "B");
  const stamp = str(props, "stamp", `${winnerName} ${ratio.toFixed(1)}× ${lower ? "FASTER" : "MORE"}`);
  const doneAt = raceAt + raceLen + 6;
  const title = str(props, "title", "Same task. Two tools.");
  const W = L.safe.right - L.safe.left;

  const bg = (
    <AbsoluteFill style={{ background: "#EEF0F5" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${80 + Math.sin(frame / 60) * 6}% 85%, #FDBA7455 0%, transparent 42%), radial-gradient(circle at 12% 12%, #93C5FD44 0%, transparent 40%)` }} />
    </AbsoluteFill>
  );

  const cardW = L.isVertical ? W : (W - 50 * L.u) / 2;
  const row = (side: Record<string, unknown>, t: number, wins: boolean, idx: number, fallbackColor: string) => {
    const c = color(side, "color", fallbackColor);
    const enterP = sp(frame, fps, 4 + idx * 5);
    const runFrames = raceLen * (t / slow);
    const prog = interpolate(frame, [raceAt, raceAt + runFrames], [0, 1], clamp);
    const shown = prog * t;
    const done = prog >= 1;
    const cmd = str(side, "cmd", `$ run --task same`);
    const typed = Math.floor(interpolate(frame, [6 + idx * 5, 6 + idx * 5 + 18], [0, cmd.length], clamp));
    const win = done && frame > doneAt ? sp(frame, fps, doneAt) : 0;
    return (
      <div key={idx} style={{ width: cardW, opacity: Math.min(1, enterP * 1.5), transform: `translateY(${interpolate(enterP, [0, 1], [70 * L.u, 0])}px) scale(${1 + win * 0.03})`, borderRadius: 26 * L.u, background: "#0E1117", boxShadow: wins && win > 0 ? `0 0 0 ${4 * L.u}px ${c}, 0 ${30 * L.u}px ${60 * L.u}px rgba(15,23,42,0.3)` : `0 ${30 * L.u}px ${60 * L.u}px rgba(15,23,42,0.25)`, padding: (L.isVertical ? 40 : 30) * L.u, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 20 * L.u, filter: !wins && win > 0 ? `saturate(${1 - win * 0.6})` : undefined }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 * L.u, padding: `${8 * L.u}px ${18 * L.u}px`, borderRadius: 99, background: `${c}26` }}>
            <div style={{ width: 16 * L.u, height: 16 * L.u, borderRadius: "50%", background: c }} />
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: L.isVertical ? L.type.body * 0.85 : L.type.body * 0.9, color: "#F8FAFC" }}>{str(side, "name", idx ? "B" : "A")}</div>
          </div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: L.isVertical ? L.type.h2 * 0.85 : L.type.h2 * 0.8, color: done ? "#0E1117" : "#F8FAFC", background: done ? c : "transparent", padding: `${4 * L.u}px ${16 * L.u}px`, borderRadius: 12 * L.u }}>
            {shown.toFixed(1)}{unit}
          </div>
        </div>
        <div style={{ fontFamily: MONO, fontSize: L.type.label, color: "#94A3B8", whiteSpace: "nowrap", overflow: "hidden" }}>
          {cmd.slice(0, typed)}<span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0, color: c }}>▍</span>
        </div>
        <div style={{ height: (L.isVertical ? 28 : 24) * L.u, borderRadius: 99, background: "#1F2937", overflow: "hidden" }}>
          <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${c}AA, ${c})` }} />
        </div>
      </div>
    );
  };

  const stP = sp(frame, fps, doneAt + 4, { damping: 11, mass: 0.7, stiffness: 200 });
  return (
    <Stage bg={bg} move={move(props, "push_in")} debugSafe={debugSafe}>
      <div style={{ position: "absolute", left: L.safe.left, width: W, top: L.safe.top + 10 * L.u, bottom: L.height - L.safe.bottom, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: (L.isVertical ? 60 : 44) * L.u }}>
        {str(props, "kicker") ? <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: L.type.label, color: "#64748B", opacity: sp(frame, fps, 0) }}>{str(props, "kicker")}</div> : null}
        <WordLine text={title} size={L.type.h1 * (L.isVertical ? 0.9 : 1.0)} color="#0B0B0F" hl={list(props, "highlight")} hlBg="#0B0B0F" hlColor="#FFFFFF" at={0} width={W} box="box" />
        <div style={{ display: "flex", flexDirection: L.isVertical ? "column" : "row", gap: (L.isVertical ? 34 : 50) * L.u }}>
          {row(a, ta, aWins, 0, "#3B82F6")}
          {row(b, tb, !aWins, 1, "#F97316")}
        </div>
        <div style={{ transform: `scale(${interpolate(stP, [0, 1], [2.2, 1])}) rotate(${-4 * stP}deg)`, opacity: Math.min(1, stP * 2), fontFamily: SANS, fontWeight: 900, fontSize: L.type.h2, color: "#0B0B0F", background: "#FACC15", padding: `${10 * L.u}px ${30 * L.u}px`, borderRadius: 14 * L.u, letterSpacing: "-0.01em", boxShadow: `0 ${14 * L.u}px ${30 * L.u}px rgba(0,0,0,0.18)` }}>
          {stamp}
        </div>
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------------------------------------
 * 3. pro_terminal
 * props: title?, highlight[] (boxed in lime, in title AND code), lines[] (typed one by one), cps? (38),
 *        typeAtSec? (0.5), prompt? ("$"), result? { text, atSec? }, accent? (#C6FF3D), file? (window title)
 * ---------------------------------------------------------------------------------------------- */
export const ProTerminal: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const lime = color(props, "accent", "#C6FF3D");
  const lines = list(props, "lines").length ? list(props, "lines") : ["npx remotion render", "rendering 900 frames...", "done in 3.6s"];
  const hl = list(props, "highlight").map((h) => h.toLowerCase());
  const cps = num(props, "cps", 38);
  const startF = fsec(props, "typeAtSec", 0.5, fps);
  const prompt = str(props, "prompt", "$");
  const result = obj(props, "result");
  const W = L.safe.right - L.safe.left;

  // typing schedule: chars appear at cps, each new line after a short beat
  let t = startF;
  const sched = lines.map((ln) => {
    const s = t;
    t += (ln.length / cps) * fps + fps * 0.22;
    return { s, e: s + (ln.length / cps) * fps };
  });
  const resAt = Math.round(num(result, "atSec", t / fps + 0.15) * fps);

  const grid = 34 * L.u;
  const bg = (
    <AbsoluteFill style={{ background: "#060807" }}>
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(#FFFFFF1F ${1.5 * L.u}px, transparent 0)`, backgroundSize: `${grid}px ${grid}px`, backgroundPosition: `0 ${(frame * 0.4 * L.u) % grid}px` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${50 + Math.sin(frame / 50) * 14}% ${40 + Math.cos(frame / 70) * 8}%, ${lime}1E 0%, transparent 45%)` }} />
    </AbsoluteFill>
  );

  const codeSize = Math.max(L.type.min, (L.isVertical ? 48 : 44) * L.u);
  const renderCode = (ln: string, n: number) => {
    const parts = ln.slice(0, n).split(/(\s+)/);
    return parts.map((pt, i) => {
      const on = pt.trim() && hl.some((h) => pt.toLowerCase().includes(h));
      return (
        <span key={i} style={on ? { background: lime, color: "#060807", borderRadius: 6 * L.u, padding: `0 ${6 * L.u}px` } : undefined}>
          {pt}
        </span>
      );
    });
  };

  const winP = sp(frame, fps, 2, { damping: 17, mass: 0.8, stiffness: 140 });
  const rP = sp(frame, fps, resAt, { damping: 12, mass: 0.6, stiffness: 190 });
  return (
    <Stage bg={bg} move={move(props, "push_in")} debugSafe={debugSafe}>
      <div style={{ position: "absolute", left: L.safe.left, width: W, top: L.safe.top + 10 * L.u, bottom: L.height - L.safe.bottom, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 60 * L.u }}>
        {str(props, "title") ? (
          <WordLine text={str(props, "title")} size={L.type.h1 * (L.isVertical ? 0.92 : 0.95)} color="#F4F4F5" hl={list(props, "highlight")} hlBg={lime} hlColor="#060807" at={0} width={W} box="box" />
        ) : null}
        <div style={{ width: L.isVertical ? W : W * 0.8, borderRadius: 22 * L.u, background: "#0D100E", border: `${2 * L.u}px solid #FFFFFF1A`, boxShadow: `0 ${30 * L.u}px ${80 * L.u}px rgba(0,0,0,0.6), 0 0 ${60 * L.u}px ${lime}14`, overflow: "hidden", opacity: Math.min(1, winP * 1.4), transform: `translateY(${interpolate(winP, [0, 1], [80 * L.u, 0])}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 * L.u, padding: `${18 * L.u}px ${24 * L.u}px`, borderBottom: `${2 * L.u}px solid #FFFFFF12` }}>
            {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 18 * L.u, height: 18 * L.u, borderRadius: "50%", background: c }} />)}
            <div style={{ marginLeft: 14 * L.u, fontFamily: MONO, fontSize: L.type.min * 0.85, color: "#71717A" }}>{str(props, "file", "~/studio — zsh")}</div>
          </div>
          <div style={{ padding: `${26 * L.u}px ${30 * L.u}px ${34 * L.u}px`, display: "flex", flexDirection: "column", gap: 16 * L.u, fontFamily: MONO, fontSize: codeSize, lineHeight: 1.35, color: "#E4E4E7" }}>
            {lines.map((ln, i) => {
              const s = sched[i];
              if (frame < s.s) return null;
              const n = Math.floor(interpolate(frame, [s.s, s.e], [0, ln.length], clamp));
              const typing = frame < s.e + fps * 0.22 || i === lines.length - 1;
              const isCmd = i === 0 || ln.startsWith(prompt);
              return (
                <div key={i} style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                  {isCmd && !ln.startsWith(prompt) ? <span style={{ color: lime }}>{prompt} </span> : null}
                  {renderCode(ln, n)}
                  {typing ? <span style={{ color: lime, opacity: Math.floor(frame / 7) % 2 ? 1 : 0.15 }}>▍</span> : null}
                </div>
              );
            })}
          </div>
        </div>
        {str(result, "text") ? (
          <div style={{ opacity: Math.min(1, rP * 2), transform: `scale(${interpolate(rP, [0, 1], [0.6, 1])})`, fontFamily: SANS, fontWeight: 900, fontSize: L.type.h2, color: "#060807", background: lime, padding: `${12 * L.u}px ${34 * L.u}px`, borderRadius: 99, boxShadow: `0 0 ${50 * L.u * rP}px ${lime}66` }}>
            {str(result, "text")}
          </div>
        ) : null}
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------------------------------------
 * 4. pro_app_flow
 * props: brand? (#FFD60A), ink? (#111), title?, query, results[] { label, sub?, color? } (or strings),
 *        status { label, done? } , logo { text, tagline? }, vehicle? ("drone" | "scooter"),
 *        at? { type, results, progress, logo } (seconds; default spread over the scene)
 * ---------------------------------------------------------------------------------------------- */
export const ProAppFlow: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: D } = useVideoConfig();
  const L = useLayout();
  const brand = color(props, "brand", "#FFD60A");
  const ink = color(props, "ink", "#111111");
  const green = color(props, "accent", "#15803D");
  const at = obj(props, "at");
  const tType = Math.round(num(at, "type", 0.2) * fps);
  const tRes = Math.round(num(at, "results", Math.max(1.3, D / fps * 0.22)) * fps);
  const tProg = Math.round(num(at, "progress", D / fps * 0.48) * fps);
  const tLogo = Math.round(num(at, "logo", D / fps - 1.7) * fps);
  const query = str(props, "query", "fastest chip in 2026?");
  const rawRes = Array.isArray(props.results) ? (props.results as unknown[]) : ["Chip A", "Chip B", "Chip C"];
  const results = rawRes.map((r) => (typeof r === "string" ? { label: r } : (r as Record<string, unknown>)));
  const status = obj(props, "status");
  const logo = obj(props, "logo");
  const vehicle = str(props, "vehicle", "drone");
  const W = L.safe.right - L.safe.left;
  const cx = L.width / 2;

  // phases slide the whole UI up and out as the next one comes in
  const outA = interpolate(frame, [tProg - 4, tProg + 8], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const outB = interpolate(frame, [tLogo - 4, tLogo + 8], [0, 1], { ...clamp, easing: EASE_IN_OUT });

  const bg = (
    <AbsoluteFill style={{ background: brand }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${30 + Math.sin(frame / 40) * 6}%, #FFFFFF55 0%, transparent 55%)` }} />
    </AbsoluteFill>
  );

  // search phase
  const barP = sp(frame, fps, tType);
  const typed = Math.floor(interpolate(frame, [tType + 8, tType + 8 + query.length * 1.6], [0, query.length], clamp));
  const cardW = L.isVertical ? (W - 40 * L.u) / 3 : Math.min(300 * L.u, (W * 0.7 - 60 * L.u) / 3);
  const searchW = L.isVertical ? W : W * 0.7;
  const title = str(props, "title", "What do you need?");

  const phaseA = (
    <div style={{ position: "absolute", left: cx - searchW / 2, width: searchW, top: L.isVertical ? L.height * 0.24 : L.height * 0.18, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 * L.u, transform: `translateY(${-outA * L.height * 0.6}px)`, opacity: 1 - outA }}>
      <WordLine text={title} size={L.type.h1 * 0.82} color={ink} hl={[]} hlBg={ink} hlColor={brand} at={tType} width={searchW} />
      <div style={{ width: searchW, transform: `scale(${interpolate(barP, [0, 1], [0.7, 1])})`, opacity: Math.min(1, barP * 1.5), display: "flex", alignItems: "center", gap: 20 * L.u, background: "#FFFFFF", borderRadius: 99, padding: `${22 * L.u}px ${32 * L.u}px`, boxShadow: `0 ${18 * L.u}px ${40 * L.u}px rgba(0,0,0,0.14)`, boxSizing: "border-box" }}>
        <svg width={L.type.body} height={L.type.body} viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke={ink} strokeWidth="2.6" /><path d="M15.5 15.5L21 21" stroke={ink} strokeWidth="2.6" strokeLinecap="round" /></svg>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: L.type.body, color: ink, whiteSpace: "nowrap", overflow: "hidden" }}>
          {query.slice(0, typed)}
          <span style={{ opacity: frame < tRes && Math.floor(frame / 8) % 2 ? 1 : 0 }}>|</span>
        </div>
      </div>
      <div style={{ display: "flex", gap: 20 * L.u, justifyContent: "center" }}>
        {results.slice(0, 3).map((r, i) => {
          const p = sp(frame, fps, tRes + i * 4, { damping: 12, mass: 0.6, stiffness: 190 });
          const c = color(r, "color", ["#2563EB", "#DB2777", "#7C3AED"][i % 3]);
          return (
            <div key={i} style={{ width: cardW, transform: `translateY(${interpolate(p, [0, 1], [80 * L.u, 0])}px) scale(${interpolate(p, [0, 1], [0.6, 1])})`, opacity: Math.min(1, p * 1.6), background: "#FFFFFF", borderRadius: 26 * L.u, padding: 18 * L.u, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 14 * L.u, boxShadow: `0 ${16 * L.u}px ${30 * L.u}px rgba(0,0,0,0.12)` }}>
              <div style={{ height: cardW * 0.75, borderRadius: 18 * L.u, background: `linear-gradient(150deg, ${c} 0%, ${c}88 100%)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="46%" height="46%" viewBox="0 0 40 40"><rect x="8" y="8" width="24" height="24" rx="4" fill="#FFFFFF" opacity="0.95" /><rect x="14" y="14" width="12" height="12" rx="2" fill={c} />{[0, 1, 2].map((k) => <g key={k}><rect x={12 + k * 7} y="3" width="3" height="5" fill="#FFF" /><rect x={12 + k * 7} y="32" width="3" height="5" fill="#FFF" /><rect x="3" y={12 + k * 7} width="5" height="3" fill="#FFF" /><rect x="32" y={12 + k * 7} width="5" height="3" fill="#FFF" /></g>)}</svg>
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: L.type.min, color: ink, textAlign: "center", lineHeight: 1.15 }}>{str(r, "label")}</div>
              {str(r, "sub") ? <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: L.type.min * 0.8, color: green, textAlign: "center" }}>{str(r, "sub")}</div> : null}
            </div>
          );
        })}
      </div>
    </div>
  );

  // progress phase: flat skyline, a vehicle crossing, status card with filling bar
  const inB = interpolate(frame, [tProg, tProg + 12], [1, 0], { ...clamp, easing: EASE_OUT });
  const prog = interpolate(frame, [tProg + 6, tLogo - 6], [0, 1], { ...clamp, easing: EASE_IN_OUT });
  const groundY = L.isVertical ? L.height * 0.62 : L.height * 0.72;
  const vehX = interpolate(prog, [0, 1], [L.width * 0.08, L.width * 0.82]);
  const phaseB = frame >= tProg - 2 ? (
    <AbsoluteFill style={{ transform: `translateY(${inB * L.height * 0.7 - outB * L.height * 0.8}px)`, opacity: 1 - outB }}>
      <svg width={L.width} height={L.height} style={{ position: "absolute", left: 0, top: 0 }}>
        {Array.from({ length: 14 }).map((_, i) => {
          const bw = L.width / 10;
          const x = ((i * bw * 0.95 - frame * 1.2 * L.u) % (L.width + bw * 2) + L.width + bw * 2) % (L.width + bw * 2) - bw;
          const h = (160 + ((i * 97) % 5) * 60) * L.u;
          return (
            <g key={i}>
              <rect x={x} y={groundY - h} width={bw * 0.82} height={h} rx={8 * L.u} fill="#FFFFFF" opacity={0.42} />
              {Array.from({ length: Math.max(0, Math.floor(h / (46 * L.u)) - 1) }).map((__, r) => <rect key={r} x={x + bw * 0.2} y={groundY - h + (24 + r * 46) * L.u} width={bw * 0.42} height={14 * L.u} rx={4 * L.u} fill={ink} opacity={0.08} />)}
            </g>
          );
        })}
        <rect x={0} y={groundY} width={L.width} height={L.height - groundY} fill="#FFFFFF" opacity={0.6} />
        <line x1={0} x2={L.width} y1={groundY + 40 * L.u} y2={groundY + 40 * L.u} stroke={ink} strokeOpacity={0.25} strokeWidth={6 * L.u} strokeDasharray={`${40 * L.u} ${30 * L.u}`} strokeDashoffset={frame * 6 * L.u} />
      </svg>
      <div style={{ position: "absolute", transform: `scale(${L.isVertical ? 2 : 1.6})`, transformOrigin: "50% 100%", left: vehX - 90 * L.u, top: groundY - (vehicle === "drone" ? 300 : 150) * L.u + (vehicle === "drone" ? Math.sin(frame / 6) * 8 * L.u : Math.abs(Math.sin(frame / 3)) * -4 * L.u) }}>
        {vehicle === "drone" ? <Drone u={L.u} frame={frame} ink={ink} brand={brand} /> : <Scooter u={L.u} frame={frame} ink={ink} brand={brand} />}
      </div>
      <div style={{ position: "absolute", left: cx - Math.min(W, 760 * L.u) / 2, width: Math.min(W, 760 * L.u), top: L.isVertical ? L.height * 0.24 : L.safe.top + 20 * L.u, background: "#FFFFFF", borderRadius: 30 * L.u, padding: `${28 * L.u}px ${34 * L.u}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 20 * L.u, boxShadow: `0 ${20 * L.u}px ${40 * L.u}px rgba(0,0,0,0.12)` }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: L.type.h2 * 0.8, color: ink }}>{prog >= 1 ? str(status, "done", "Done!") : str(status, "label", "On the way")}</div>
        <div style={{ height: 22 * L.u, borderRadius: 99, background: "#E5E7EB", overflow: "hidden" }}>
          <div style={{ width: `${prog * 100}%`, height: "100%", background: green, borderRadius: 99 }} />
        </div>
      </div>
    </AbsoluteFill>
  ) : null;

  // logo phase
  const lp = sp(frame, fps, tLogo + 2, { damping: 12, mass: 0.7, stiffness: 170 });
  const tg = sp(frame, fps, tLogo + 10);
  const tile = (L.isVertical ? 300 : 240) * L.u;
  const phaseC = frame >= tLogo ? (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 40 * L.u }}>
      <div style={{ width: tile, height: tile, borderRadius: tile * 0.24, background: ink, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${lp}) rotate(${(1 - lp) * -20}deg)`, boxShadow: `0 ${30 * L.u}px ${60 * L.u}px rgba(0,0,0,0.25)` }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: tile * 0.26, color: brand, letterSpacing: "-0.04em" }}>{str(logo, "text", "app")}</div>
      </div>
      {str(logo, "tagline") ? (
        <div style={{ opacity: tg, transform: `translateY(${(1 - tg) * 30 * L.u}px)`, fontFamily: SANS, fontWeight: 900, fontSize: L.type.h2, color: ink, textAlign: "center", maxWidth: W }}>{str(logo, "tagline")}</div>
      ) : null}
    </AbsoluteFill>
  ) : null;

  return (
    <Stage bg={bg} move={move(props, "none")} debugSafe={debugSafe}>
      {frame < tProg + 10 ? phaseA : null}
      {phaseB}
      {phaseC}
    </Stage>
  );
};

const Drone: React.FC<{ u: number; frame: number; ink: string; brand: string }> = ({ u, frame, ink, brand }) => {
  const spin = Math.abs(Math.cos(frame * 1.3));
  return (
    <svg width={180 * u} height={130 * u} viewBox="0 0 180 130">
      {[30, 150].map((x) => (
        <g key={x}>
          <rect x={x - 3} y={22} width={6} height={24} fill={ink} />
          <ellipse cx={x} cy={20} rx={30 * spin + 4} ry={4} fill={ink} opacity={0.75} />
        </g>
      ))}
      <rect x={24} y={40} width={132} height={14} rx={7} fill={ink} />
      <rect x={58} y={36} width={64} height={34} rx={14} fill={ink} />
      <circle cx={90} cy={53} r={7} fill={brand} />
      <line x1={90} y1={70} x2={90} y2={86} stroke={ink} strokeWidth={3} />
      <rect x={66} y={86} width={48} height={38} rx={6} fill="#FFFFFF" stroke={ink} strokeWidth={4} />
      <rect x={66} y={98} width={48} height={6} fill={ink} />
    </svg>
  );
};

const Scooter: React.FC<{ u: number; frame: number; ink: string; brand: string }> = ({ u, frame, ink, brand }) => (
  <svg width={180 * u} height={150 * u} viewBox="0 0 180 150">
    <rect x={20} y={40} width={56} height={52} rx={10} fill="#FFFFFF" stroke={ink} strokeWidth={5} />
    <path d="M40 120 L130 120 L150 70" fill="none" stroke={ink} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M140 60 L160 56" stroke={ink} strokeWidth={8} strokeLinecap="round" />
    <circle cx={96} cy={44} r={16} fill={ink} />
    <path d="M90 60 L104 100 L82 102" fill="none" stroke={ink} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    {[42, 140].map((x) => (
      <g key={x} transform={`rotate(${frame * 18} ${x} 126)`}>
        <circle cx={x} cy={126} r={18} fill={ink} />
        <circle cx={x} cy={126} r={7} fill={brand} />
        <rect x={x - 2} y={110} width={4} height={10} fill={brand} />
      </g>
    ))}
  </svg>
);

/* ------------------------------------------------------------------------------------------------
 * 5. pro_paper_diorama
 * props: world? ("sea" | "hills"), hero? ("ship" | "rocket" | "satellite"), image? (transparent PNG hero),
 *        title?, tag? { text, sub?, atSec? } (price-tag sticker), sky?, palette? [back..front colours],
 *        onTwos? (true: everything moves every 2nd frame, the stop-motion paper feel)
 * ---------------------------------------------------------------------------------------------- */
export const ProPaperDiorama: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const raw = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const frame = props.onTwos === false ? raw : Math.floor(raw / 2) * 2;
  const world = str(props, "world", "sea");
  const hero = str(props, "hero", world === "sea" ? "ship" : "rocket");
  const img = resolveAsset(props.image);
  const sky = color(props, "sky", world === "sea" ? "#8ED3E6" : "#F6C89F");
  const defPal = world === "sea" ? ["#5FB3C9", "#2E86A8", "#1F6A8C", "#164E6B"] : ["#E79C6B", "#C9734A", "#8E4E3A", "#5B3328"];
  const pal = Array.isArray(props.palette) && (props.palette as unknown[]).length >= 2 ? (props.palette as unknown[]).map(String) : defPal;
  const W = L.width;
  const H = L.height;
  const baseY = H * (L.isVertical ? 0.6 : 0.62);
  const amp = (world === "sea" ? 26 : 70) * L.u;
  const waveLen = (world === "sea" ? 360 : 900) * L.u;

  const layerPath = (i: number, n: number) => {
    const y0 = baseY + i * (L.isVertical ? 90 : 70) * L.u;
    const phase = frame / (world === "sea" ? 10 : 40) * (i % 2 ? -1 : 1) + i * 1.7;
    const drift = (frame * (0.6 + i * 0.5) * L.u) * (world === "sea" ? 1 : 0.4);
    const pts: string[] = [];
    const step = 24 * L.u;
    for (let x = -step; x <= W + step; x += step) {
      const y = y0 + Math.sin((x + drift) / waveLen * Math.PI * 2 + phase) * amp * (1 - i * 0.08) + (world === "hills" ? Math.sin((x + i * 300) / (waveLen * 0.37)) * amp * 0.4 : 0);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    void n;
    return `M${-step},${H + 10} L${pts.join(" L")} L${W + step},${H + 10} Z`;
  };
  const n = pal.length;
  const heroIndex = Math.max(1, Math.floor(n / 2)); // hero sits between layers (the "sandwich")
  const hp = spring({ frame: frame - 4, fps, config: { damping: 16, mass: 0.9, stiffness: 100 } });
  const heroW = (L.isVertical ? 620 : 520) * L.u;
  const heroX = W / 2 - heroW / 2 + (world === "sea" ? interpolate(raw, [0, L.durationInFrames], [-40, 40]) * L.u : 0);
  const rise = hero === "rocket" ? interpolate(frame, [fps * 0.6, L.durationInFrames], [0, -H * 0.18], { ...clamp, easing: EASE_IN_OUT }) : 0;
  const rock = world === "sea" ? Math.sin(frame / 10) * 3 : 0;
  const heroTop = baseY + heroIndex * (L.isVertical ? 90 : 70) * L.u - heroW * (hero === "rocket" ? 1.05 : 0.55) + interpolate(hp, [0, 1], [H * 0.3, 0]) + rise + (world === "sea" ? Math.sin(frame / 10 + 1) * 8 * L.u : 0);
  const paperShadow = `drop-shadow(0 ${-6 * L.u}px ${10 * L.u}px rgba(0,0,0,0.22))`;

  const tag = obj(props, "tag");
  const tagAt = Math.round(num(tag, "atSec", 0.9) * fps);
  const tp = spring({ frame: frame - tagAt, fps, config: { damping: 10, mass: 0.6, stiffness: 200 } });
  const title = str(props, "title");
  const tw = L.safe.right - L.safe.left;

  return (
    <Stage bg={<AbsoluteFill style={{ background: `linear-gradient(180deg, ${sky} 0%, #FFF4DD 100%)` }} />} move={move(props, "none")} debugSafe={debugSafe}>
      <PaperGrain />
      {/* sun + clouds (paper cut-outs) */}
      <div style={{ position: "absolute", left: W * (L.isVertical ? 0.62 : 0.76), top: H * (L.isVertical ? 0.36 : 0.3) - interpolate(raw, [0, L.durationInFrames], [0, 30]) * L.u, width: 200 * L.u, height: 200 * L.u, borderRadius: "50%", background: "#FFB238", filter: paperShadow.replace("-6", "6") }} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", top: H * (0.3 + i * 0.07) + (L.isVertical ? 0 : -H * 0.12), left: ((i * 0.37 * W + frame * (0.8 + i * 0.4) * L.u) % (W + 400 * L.u)) - 300 * L.u, filter: "drop-shadow(0 6px 6px rgba(0,0,0,0.12))" }}>
          <svg width={260 * L.u} height={100 * L.u} viewBox="0 0 260 100"><path d="M20 90 Q20 55 60 60 Q70 20 115 30 Q140 0 175 30 Q230 25 235 65 Q258 70 250 90 Z" fill="#FFFFFF" /></svg>
        </div>
      ))}
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        {pal.slice(0, heroIndex).map((c, i) => <path key={i} d={layerPath(i, n)} fill={c} style={{ filter: paperShadow }} />)}
      </svg>
      <div style={{ position: "absolute", left: heroX, top: heroTop, width: heroW, transform: `rotate(${rock}deg)`, filter: "drop-shadow(0 10px 12px rgba(0,0,0,0.25))" }}>
        {img ? <Img src={img} style={{ width: "100%" }} /> : hero === "rocket" ? <PaperRocket frame={frame} /> : hero === "satellite" ? <PaperSatellite frame={frame} /> : <PaperShip />}
      </div>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        {pal.slice(heroIndex).map((c, i) => <path key={i} d={layerPath(i + heroIndex, n)} fill={c} style={{ filter: paperShadow }} />)}
      </svg>
      {title ? (
        <div style={{ position: "absolute", left: L.safe.left, width: tw, top: L.safe.top + 10 * L.u, display: "flex", justifyContent: "center" }}>
          <div style={{ background: "#FFF8E7", padding: `${14 * L.u}px ${30 * L.u}px`, transform: `rotate(-2deg) translateY(${(1 - spring({ frame, fps, config: { damping: 14 } })) * -120 * L.u}px)`, boxShadow: `0 ${8 * L.u}px ${16 * L.u}px rgba(0,0,0,0.2)`, clipPath: "polygon(1% 4%, 99% 0, 100% 92%, 0 100%)" }}>
            <div style={{ fontFamily: "'Anton', 'Oswald', sans-serif", fontSize: L.type.h1 * (L.isVertical ? 0.85 : 0.75), color: "#1B1B1B", textTransform: "uppercase", letterSpacing: "0.01em", lineHeight: 1.05, textAlign: "center", maxWidth: tw * 0.9 }}>{title}</div>
          </div>
        </div>
      ) : null}
      {str(tag, "text") ? (
        <div style={{ position: "absolute", left: L.isVertical ? W * 0.5 : W * 0.62, top: L.isVertical ? H * 0.3 : H * 0.3, transform: `scale(${tp}) rotate(${8 - tp * 4}deg)` }}>
          <div style={{ background: "#FFD43B", border: `${6 * L.u}px solid #1B1B1B`, borderRadius: 18 * L.u, padding: `${10 * L.u}px ${26 * L.u}px`, boxShadow: `${8 * L.u}px ${8 * L.u}px 0 #1B1B1B`, textAlign: "center" }}>
            <div style={{ fontFamily: "'Anton', 'Oswald', sans-serif", fontSize: L.type.display * 0.75, color: "#1B1B1B", lineHeight: 1 }}>{str(tag, "text")}</div>
            {str(tag, "sub") ? <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: L.type.label, color: "#1B1B1B" }}>{str(tag, "sub")}</div> : null}
          </div>
        </div>
      ) : null}
    </Stage>
  );
};

const PaperGrain: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.35, mixBlendMode: "multiply" }}>
    <svg width="100%" height="100%">
      <filter id="paperNoise"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} /><feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.5  0 0 0 0 0.42  0 0 0 0.5 0" /></filter>
      <rect width="100%" height="100%" filter="url(#paperNoise)" />
    </svg>
  </AbsoluteFill>
);

const PaperShip: React.FC = () => (
  <svg viewBox="0 0 300 160" width="100%">
    <path d="M10 100 L290 100 L260 150 L40 150 Z" fill="#C0392B" />
    <rect x="10" y="96" width="280" height="10" fill="#1B1B1B" />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={40 + i * 30} y={70 - (i % 2) * 18} width="26" height={26 + (i % 2) * 18} fill={["#2E86DE", "#F39C12", "#27AE60", "#8E44AD"][i % 4]} stroke="#1B1B1B" strokeWidth="2" />)}
    <rect x="225" y="38" width="44" height="58" fill="#F5F0E6" stroke="#1B1B1B" strokeWidth="3" />
    <rect x="233" y="48" width="28" height="9" fill="#1B1B1B" />
    <rect x="248" y="14" width="10" height="24" fill="#1B1B1B" />
  </svg>
);

const PaperRocket: React.FC<{ frame: number }> = ({ frame }) => (
  <svg viewBox="0 0 120 260" width="60%" style={{ marginLeft: "20%" }}>
    <path d={`M45 200 Q60 ${245 + Math.sin(frame) * 10} 75 200 Z`} fill="#FF8A00" />
    <path d={`M52 200 Q60 ${228 + Math.cos(frame) * 6} 68 200 Z`} fill="#FFE066" />
    <path d="M60 10 Q100 60 92 200 L28 200 Q20 60 60 10 Z" fill="#F5F0E6" stroke="#1B1B1B" strokeWidth="4" />
    <circle cx="60" cy="95" r="18" fill="#4DABF7" stroke="#1B1B1B" strokeWidth="4" />
    <path d="M28 150 L5 205 L30 200 Z M92 150 L115 205 L90 200 Z" fill="#E03131" stroke="#1B1B1B" strokeWidth="4" />
  </svg>
);

const PaperSatellite: React.FC<{ frame: number }> = ({ frame }) => (
  <svg viewBox="0 0 300 160" width="100%" style={{ transform: `rotate(${Math.sin(frame / 20) * 6}deg)` }}>
    {[0, 1].map((s) => <g key={s}>{[0, 1, 2].map((i) => <rect key={i} x={s ? 190 + i * 34 : 10 + i * 34} y="55" width="30" height="50" fill="#1C7ED6" stroke="#1B1B1B" strokeWidth="3" />)}</g>)}
    <rect x="114" y="45" width="72" height="70" rx="8" fill="#FAB005" stroke="#1B1B1B" strokeWidth="4" />
    <path d="M150 45 L150 20 M135 20 Q150 0 165 20 Z" stroke="#1B1B1B" strokeWidth="4" fill="#F5F0E6" />
  </svg>
);

/* ------------------------------------------------------------------------------------------------
 * 6. pro_pixel
 * props: title, sub?, stat? { value, label?, prefix?, suffix?, atSec? }, sprite? ("robot" | "chip" | "rocket"),
 *        palette? { sky, ground, ink, accent }
 * Everything is drawn on a coarse pixel grid (crisp edges) with an in-house 5x7 font (A-Z 0-9 . , ! ? : % $ + - x / ').
 * ---------------------------------------------------------------------------------------------- */
const FONT5x7: Record<string, string> = {
  A: "01110100011000111111100011000110001", B: "11110100011000111110100011000111110", C: "01110100011000010000100001000101110",
  D: "11110100011000110001100011000111110", E: "11111100001000011110100001000011111", F: "11111100001000011110100001000010000",
  G: "01110100011000010111100011000101111", H: "10001100011000111111100011000110001", I: "01110001000010000100001000010001110",
  J: "00111000100001000010000101001001100", K: "10001100101010011000101001001010001", L: "10000100001000010000100001000011111",
  M: "10001110111010110101100011000110001", N: "10001100011100110101100111000110001", O: "01110100011000110001100011000101110",
  P: "11110100011000111110100001000010000", Q: "01110100011000110001101011001001101", R: "11110100011000111110101001001010001",
  S: "01111100001000001110000010000111110", T: "11111001000010000100001000010000100", U: "10001100011000110001100011000101110",
  V: "10001100011000110001100010101000100", W: "10001100011000110101101011010101010", X: "10001100010101000100010101000110001",
  Y: "10001100010101000100001000010000100", Z: "11111000010001000100010001000011111",
  "0": "01110100011001110101110011000101110", "1": "00100011000010000100001000010001110", "2": "01110100010000100010001000100011111",
  "3": "11111000100010000010000011000101110", "4": "00010001100101010010111110001000010", "5": "11111100001111000001000011000101110",
  "6": "00110010001000011110100011000101110", "7": "11111000010001000100010000100001000", "8": "01110100011000101110100011000101110",
  "9": "01110100011000101111000010001001100", ".": "00000000000000000000000000110001100", ",": "00000000000000000000001100010001000",
  "!": "00100001000010000100001000000000100", "?": "01110100010000100010001000000000100", ":": "00000011000110000000011000110000000",
  "%": "11000110010001000100010000100110011", $: "00100011111010001110001011111000100", "+": "00000001000010011111001000010000000",
  "-": "00000000000000011111000000000000000", "/": "00001000010001000100010001000010000", "'": "00100001000100000000000000000000000",
  " ": "00000000000000000000000000000000000",
};

const PixelText: React.FC<{ text: string; x: number; y: number; s: number; fill: string; shadow?: string; chars?: number }> = ({ text, x, y, s, fill, shadow, chars }) => {
  const rects: React.ReactNode[] = [];
  const t = text.toUpperCase();
  const lim = chars ?? t.length;
  for (let k = 0; k < Math.min(lim, t.length); k++) {
    const g = FONT5x7[t[k]] ?? FONT5x7["?"];
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) {
      if (g[r * 5 + c] !== "1") continue;
      const px = x + (k * 6 + c) * s;
      const py = y + r * s;
      if (shadow) rects.push(<rect key={`s${k}-${r}-${c}`} x={px + s} y={py + s} width={s} height={s} fill={shadow} />);
      rects.push(<rect key={`f${k}-${r}-${c}`} x={px} y={py} width={s} height={s} fill={fill} />);
    }
  }
  return <g>{rects}</g>;
};

const SPRITES: Record<string, { rows: string[]; colors: Record<string, string> }> = {
  robot: {
    rows: ["....aa....", "....aa....", ".bbbbbbbb.", ".bwwbbwwb.", ".bwkbbwkb.", ".bbbbbbbb.", ".bbrrrrbb.", "..bbbbbb..", "bbbbbbbbbb", "b.bbbbbb.b", "b.bbbbbb.b", "..bb..bb..", "..bb..bb.."],
    colors: { a: "#FF4D6D", b: "#9AA5B1", w: "#FFFFFF", k: "#111111", r: "#FF4D6D" },
  },
  chip: {
    rows: [".g.g.g.g.", "ggggggggg", ".bbbbbbb.", "gbyyyyybg", ".byyyyyb.", "gbyykyybg", ".byyyyyb.", "gbyyyyybg", ".bbbbbbb.", "ggggggggg", ".g.g.g.g."],
    colors: { g: "#C9CED6", b: "#2B2F3A", y: "#3DDC97", k: "#0B3D2E" },
  },
  rocket: {
    rows: ["....w....", "...www...", "...wbw...", "..wwbww..", "..wwwww..", "..wwwww..", ".rwwwwwr.", "rr.www.rr", "r..ooo..r", "....y....", "....o...."],
    colors: { w: "#F1F3F5", b: "#4DABF7", r: "#FF4D6D", o: "#FF922B", y: "#FFE066" },
  },
};

export const ProPixel: React.FC<ProTemplateProps> = ({ props, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const pal = { sky: "#1B1F3B", ground: "#2E7D32", ink: "#FFFFFF", accent: "#FFD43B", ...(obj(props, "palette") as Record<string, string>) };
  const P = 10 * L.u; // one pixel = 10 design px at 1080
  const cols = Math.round(L.width / P);
  const rows = Math.round(L.height / P);
  const step = Math.floor(frame / 3); // pixel art moves in steps (every 3rd frame)
  const title = str(props, "title", "LEVEL UP");
  const sub = str(props, "sub");
  const stat = obj(props, "stat");
  const sprite = SPRITES[str(props, "sprite", "robot")] ?? SPRITES.robot;

  const sl = Math.round(L.safe.left / P);
  const sr = Math.round(L.safe.right / P);
  const st = Math.round(L.safe.top / P);
  const sw = sr - sl;
  // wrap the title into lines that fit at scale s
  const fitLines = (txt: string, maxW: number, s: number) => {
    const words = txt.toUpperCase().split(/\s+/);
    const out: string[] = [];
    let cur = "";
    for (const w of words) {
      const cand = cur ? `${cur} ${w}` : w;
      if (cand.length * 6 * s - s > maxW && cur) { out.push(cur); cur = w; } else cur = cand;
    }
    if (cur) out.push(cur);
    return out;
  };
  const maxL = L.isVertical ? 4 : 3;
  // 16:9: sprite on the left third, text on the right; 9:16: text on top, sprite below
  const tx = L.isVertical ? sl : Math.round(sl + sw * 0.36);
  const tw = L.isVertical ? sw : sr - tx;
  const subLines = sub ? fitLines(sub, tw, 1) : [];
  const statRoom = str(stat, "label") || num(stat, "value", 0) ? 18 + 7 * 3 : 0;
  const groundRow0 = Math.round(rows * (L.isVertical ? 0.74 : 0.78));
  const sprH0 = SPRITES[str(props, "sprite", "robot")]?.rows.length ?? 13;
  const roomRows = groundRow0 - (L.isVertical ? sprH0 * 3 + 6 : 4) - (st + 2) - subLines.length * 9 - statRoom;
  let s = 3;
  let tl = fitLines(title, tw, s);
  while (s > 1 && (tl.some((l) => l.length * 6 * s - s > tw) || tl.length > maxL || tl.length * 9 * s > roomRows)) { s -= 1; tl = fitLines(title, tw, s); }
  const totalChars = Math.floor(interpolate(frame, [4, 4 + title.length * 1.5], [0, title.length], clamp));

  const groundRow = Math.round(rows * (L.isVertical ? 0.74 : 0.78));
  const sprScale = 3;
  const sprW = sprite.rows[0].length * sprScale;
  const sprH = sprite.rows.length * sprScale;
  const hop = [0, 1, 2, 2, 1, 0][step % 6] * sprScale;
  const sprX = Math.round(L.isVertical ? cols / 2 - sprW / 2 : sl + sw * 0.17 - sprW / 2);
  const sprY = groundRow - sprH - hop;

  const value = num(stat, "value", 0);
  const sAt = Math.round(num(stat, "atSec", 1.0) * fps);
  const shownV = Math.round(interpolate(frame, [sAt, sAt + fps * 1.2], [0, value], clamp));
  const statTxt = `${str(stat, "prefix")}${shownV}${str(stat, "suffix")}`;
  let ss = 3;
  while (ss > 1 && statTxt.length * 6 * ss > tw) ss -= 1;

  const stars = Array.from({ length: 40 }).map((_, i) => ({ x: (i * 37) % cols, y: (i * 53) % Math.max(1, groundRow - 10), on: (i + step) % 7 !== 0 }));
  const titleTop = st + 2;
  const lineH = 9 * s;

  return (
    <Stage bg={<AbsoluteFill style={{ background: pal.sky }} />} move={move(props, "none")} debugSafe={debugSafe}>
      <svg width={L.width} height={L.height} viewBox={`0 0 ${cols} ${rows}`} shapeRendering="crispEdges" style={{ position: "absolute", left: 0, top: 0 }}>
        {/* banded sky */}
        {[0, 1, 2, 3].map((b) => <rect key={b} x={0} y={groundRow - 8 - b * 6} width={cols} height={6} fill={pal.accent} opacity={0.05 + b * 0.0} />)}
        {stars.map((p, i) => (p.on ? <rect key={i} x={p.x} y={p.y} width={1} height={1} fill="#FFFFFF" opacity={0.6} /> : null))}
        {/* clouds step left one pixel at a time */}
        {[0, 1].map((c) => {
          const cx = ((c * 61 - step) % (cols + 30) + cols + 30) % (cols + 30) - 15;
          const cy = Math.round(groundRow - (L.isVertical ? 40 : 30) - c * 8);
          return <g key={c} fill="#FFFFFF" opacity={0.85}><rect x={cx} y={cy} width={14} height={3} /><rect x={cx + 3} y={cy - 2} width={7} height={2} /></g>;
        })}
        {/* ground: grass + dirt with scrolling tiles */}
        <rect x={0} y={groundRow} width={cols} height={rows - groundRow} fill="#6D4C41" />
        <rect x={0} y={groundRow} width={cols} height={3} fill={pal.ground} />
        {Array.from({ length: Math.ceil(cols / 6) + 2 }).map((_, i) => (
          <rect key={i} x={((i * 6 - step) % (cols + 12) + cols + 12) % (cols + 12) - 6} y={groundRow + 6 + (i % 2) * 4} width={2} height={1} fill="#4E342E" />
        ))}
        {/* sprite */}
        {sprite.rows.map((r, y) => r.split("").map((ch, x) => (ch === "." ? null : <rect key={`${x}-${y}`} x={sprX + x * sprScale} y={sprY + y * sprScale} width={sprScale} height={sprScale} fill={sprite.colors[ch] ?? "#FFF"} />)))}
        {/* title, typed one letter at a time */}
        {(() => {
          let used = 0;
          return tl.map((line, i) => {
            const chars = Math.max(0, Math.min(line.length, totalChars - used));
            used += line.length + 1;
            const w = line.length * 6 * s - s;
            return <PixelText key={i} text={line} x={Math.round(tx + (tw - w) / 2)} y={titleTop + i * lineH} s={s} fill={i === tl.length - 1 ? pal.accent : pal.ink} shadow="#000000" chars={chars} />;
          });
        })()}
        {subLines.map((ln, i) => <PixelText key={`sub${i}`} text={ln} x={Math.round(tx + (tw - (ln.length * 6 - 1)) / 2)} y={titleTop + tl.length * lineH + 3 + i * 9} s={1} fill="#C5CAE9" chars={frame > 20 ? ln.length : 0} />)}
        {str(stat, "label") || value ? (
          <g opacity={frame >= sAt ? 1 : 0}>
            <PixelText text={str(stat, "label", "SCORE")} x={Math.round(tx + (tw - (str(stat, "label", "SCORE").length * 6 - 1)) / 2)} y={titleTop + tl.length * lineH + subLines.length * 9 + 8} s={1} fill="#C5CAE9" />
            <PixelText text={statTxt} x={Math.round(tx + (tw - (statTxt.length * 6 * ss - ss)) / 2)} y={titleTop + tl.length * lineH + subLines.length * 9 + 18} s={ss} fill={pal.accent} shadow="#000000" />
          </g>
        ) : null}
      </svg>
      {/* CRT scanlines, very light */}
      <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.1, backgroundImage: `repeating-linear-gradient(0deg, #000 0 ${2 * L.u}px, transparent ${2 * L.u}px ${5 * L.u}px)` }} />
    </Stage>
  );
};

void objs;
