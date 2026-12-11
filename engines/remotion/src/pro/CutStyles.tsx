import React from "react";
import { measureText } from "@remotion/layout-utils";
import { AbsoluteFill, interpolate, interpolateColors, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { TELUGU_FONT_STACK, TELUGU_LINE_HEIGHT, useLayout } from "../core/layout";
import { Scrims, SmartMedia } from "../core/Media";
import { EASE_IN_OUT, EASE_OUT, enter } from "../core/motion";
import { ProScene, ProTheme, Zone } from "../core/ProScene";
import { Headline, Kicker } from "../core/Text";
import { useFontsReady } from "../core/fonts";
import { list, num, objs, ProTemplateProps, str } from "./shared";
import { PagesMatchCut } from "./PagesMatchCut";

/* ────────────────────────────────────────────────────────────────────────────────────────────
 * Shared timing for pro_supercut. scripts/supercut_timing.py mirrors this exactly, so the clip
 * audio that stitch_final.py lays under the scene lands on the same frames as the pictures.
 * ──────────────────────────────────────────────────────────────────────────────────────────── */

export const SUPERCUT_MAX_CLIP_SEC = 0.5;
export const SUPERCUT_MIN_CLIP_SEC = 0.12;

export interface SupercutSlot {
  start: number; // frame
  end: number; // frame (exclusive)
}

/**
 * Cut points for a supercut.
 *  - beats[] (seconds) wins: every beat is a cut. Use it to cut on the music.
 *  - else bpm (+ beatsPerClip, default 0.5 = every half beat) or clipSec (default 0.32 s).
 *  - accelerate: every clip is 8% shorter than the one before (floor 0.12 s) — speeds into the title.
 * The end card (title) starts when the last clip ends and runs to the end of the scene.
 */
export function supercutSlots(n: number, fps: number, totalFrames: number, p: Record<string, unknown>): SupercutSlot[] {
  const beats = Array.isArray(p.beats) ? (p.beats as unknown[]).map(Number).filter((t) => Number.isFinite(t) && t >= 0) : [];
  const starts: number[] = [];
  if (beats.length >= n) {
    for (let i = 0; i < n; i++) starts.push(beats[i]);
    const last = beats.length > n ? beats[n] : beats[n - 1] + Math.min(SUPERCUT_MAX_CLIP_SEC, beats[n - 1] - (beats[n - 2] ?? 0) || 0.32);
    starts.push(last);
  } else {
    const bpm = num(p, "bpm", 0);
    const base = bpm > 0 ? (60 / bpm) * num(p, "beatsPerClip", 0.5) : num(p, "clipSec", 0.32);
    const clamped = Math.max(SUPERCUT_MIN_CLIP_SEC, Math.min(SUPERCUT_MAX_CLIP_SEC, base));
    const accel = p.accelerate ? 0.92 : 1;
    let t = num(p, "startSec", 0);
    for (let i = 0; i < n; i++) {
      starts.push(t);
      t += Math.max(SUPERCUT_MIN_CLIP_SEC, clamped * Math.pow(accel, i));
    }
    starts.push(t);
  }
  const slots: SupercutSlot[] = [];
  for (let i = 0; i < n; i++) {
    const s = Math.round(starts[i] * fps);
    const e = Math.round(starts[i + 1] * fps);
    if (s >= totalFrames) break;
    slots.push({ start: s, end: Math.max(s + 1, Math.min(totalFrames, e)) });
  }
  return slots;
}

/* ──────────────────────────────── original speaker illustrations ──────────────────────────────── */

const SKIN = ["#8D5524", "#C68642", "#E0AC69", "#F1C27D", "#6B4226", "#B57B4A", "#D9A066"];
const SHIRT = ["#1D4ED8", "#DC2626", "#0F766E", "#7C3AED", "#EA580C", "#111827", "#DB2777", "#15803D"];
const HAIR = ["#111111", "#3B2416", "#5A3A1E", "#1F1F1F", "#7A7A7A", "#2B1B10"];
const BACKDROPS = ["#FACC15", "#F97316", "#38BDF8", "#F43F5E", "#A3E635", "#F5F0E6", "#C084FC", "#22D3EE"];
const DISPLAY_FONTS = [
  "'Anton', 'Noto Sans', sans-serif",
  "'Oswald', 'Noto Sans', sans-serif",
  "'Permanent Marker', 'Noto Sans', sans-serif",
  TELUGU_FONT_STACK,
  "'Special Elite', 'Noto Sans', monospace",
];

const pick = <T,>(arr: T[], i: number, salt: number): T => arr[Math.abs((i * 7 + salt * 3 + ((i * salt) % 5)) % arr.length)];

/** Flat, original "talking person" illustration (no stock). Mouth opens/closes so it reads as speaking. */
export const Speaker: React.FC<{ i: number; size: number; talking: boolean; outline?: boolean }> = ({ i, size, talking, outline = true }) => {
  const skin = pick(SKIN, i, 1);
  const shirt = pick(SHIRT, i, 2);
  const hair = pick(HAIR, i, 3);
  const style = i % 6;
  const glasses = i % 4 === 1;
  const w = size;
  const h = size * 1.25;
  return (
    <svg width={w} height={h} viewBox="0 0 400 500" style={{ overflow: "visible", filter: outline ? `drop-shadow(0 0 ${size * 0.012}px #fff) drop-shadow(0 0 ${size * 0.012}px #fff) drop-shadow(0 ${size * 0.03}px ${size * 0.05}px rgba(0,0,0,0.35))` : undefined }}>
      {style === 1 ? <path d="M95 230 C80 120 140 95 200 95 C260 95 320 120 305 230 L320 360 L80 360 Z" fill={hair} /> : null}
      <path d="M30 500 C30 385 110 340 200 340 C290 340 370 385 370 500 Z" fill={shirt} />
      <path d="M160 340 L200 400 L240 340 Z" fill="rgba(255,255,255,0.85)" />
      <rect x={172} y={290} width={56} height={62} rx={18} fill={skin} />
      <ellipse cx={200} cy={215} rx={88} ry={104} fill={skin} />
      {style === 0 ? <path d="M112 200 C108 120 160 100 205 102 C255 104 296 130 290 200 C270 160 240 150 200 152 C160 152 130 165 112 200 Z" fill={hair} /> : null}
      {style === 1 ? <path d="M112 190 C115 125 160 106 200 106 C245 106 288 130 288 190 C250 150 160 140 112 190 Z" fill={hair} /> : null}
      {style === 2 ? (
        <>
          <circle cx={200} cy={92} r={40} fill={hair} />
          <path d="M114 190 C114 130 160 112 200 112 C245 112 286 130 286 190 C250 160 150 160 114 190 Z" fill={hair} />
        </>
      ) : null}
      {style === 3 ? <path d="M125 245 C135 320 170 330 200 330 C230 330 265 320 275 245 C255 280 230 290 200 290 C170 290 145 280 125 245 Z" fill={hair} /> : null}
      {style === 4 ? [130, 160, 195, 230, 265].map((x, k) => <circle key={k} cx={x} cy={k % 2 ? 128 : 140} r={34} fill={hair} />) : null}
      {style === 5 ? (
        <>
          <path d="M108 170 C110 105 160 92 200 92 C245 92 292 105 292 170 Z" fill={shirt} />
          <rect x={200} y={158} width={120} height={22} rx={11} fill={shirt} />
        </>
      ) : null}
      <ellipse cx={168} cy={212} rx={9} ry={11} fill="#111" />
      <ellipse cx={232} cy={212} rx={9} ry={11} fill="#111" />
      {glasses ? (
        <g fill="none" stroke="#111" strokeWidth={7}>
          <circle cx={168} cy={212} r={26} />
          <circle cx={232} cy={212} r={26} />
          <line x1={194} y1={212} x2={206} y2={212} />
        </g>
      ) : null}
      <path d="M150 190 Q168 180 186 190 M214 190 Q232 180 250 190" stroke="#111" strokeWidth={6} fill="none" strokeLinecap="round" />
      {talking ? <ellipse cx={200} cy={268} rx={26} ry={20} fill="#3A0D0D" /> : <path d="M176 266 Q200 276 224 266" stroke="#3A0D0D" strokeWidth={8} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Halftone / stripes / grid patterns so the flat backdrops have print texture (Vox look). */
const Pattern: React.FC<{ kind: number; color: string }> = ({ kind, color }) => {
  const bg =
    kind === 0
      ? `radial-gradient(${color} 22%, transparent 24%)`
      : kind === 1
        ? `repeating-linear-gradient(135deg, ${color} 0 14px, transparent 14px 40px)`
        : kind === 2
          ? `linear-gradient(${color} 2px, transparent 2px), linear-gradient(90deg, ${color} 2px, transparent 2px)`
          : `radial-gradient(circle at 50% 120%, ${color} 0 30%, transparent 31%)`;
  const size = kind === 0 ? "26px 26px" : kind === 2 ? "64px 64px" : kind === 3 ? "100% 100%" : "auto";
  return <AbsoluteFill style={{ backgroundImage: bg, backgroundSize: size, opacity: 0.35 }} />;
};

/** The word in a speech bubble / caption, styled differently on every card. */
const WordMark: React.FC<{ word: string; i: number; L: ReturnType<typeof useLayout>; accent: string; local: number }> = ({ word, i, L, accent, local }) => {
  const font = isAscii(word) ? DISPLAY_FONTS[i % DISPLAY_FONTS.length] : TELUGU_FONT_STACK;
  const variant = i % 4;
  // hard-cut style: the word is on screen from the first frame of the clip, it only settles
  const p = interpolate(local, [0, 3], [0, 1], { extrapolateRight: "clamp", easing: EASE_OUT });
  const fs = L.type.display * (variant === 2 ? 1.6 : 1.35) * (isAscii(word) ? 1 : 0.8);
  const rot = [-6, 4, -2, 7][i % 4];
  const common: React.CSSProperties = {
    fontFamily: font,
    fontWeight: font === TELUGU_FONT_STACK ? 900 : font.startsWith("'Oswald'") ? 700 : 400,
    fontSize: fs,
    lineHeight: TELUGU_LINE_HEIGHT,
    padding: `${fs * 0.08}px ${fs * 0.32}px`,
    transform: `rotate(${rot}deg) scale(${1.12 - 0.12 * p})`,
    whiteSpace: "nowrap",
  };
  if (variant === 0)
    return <div style={{ ...common, background: "#fff", color: "#0B0E14", borderRadius: fs * 0.45, boxShadow: `${8 * L.u}px ${8 * L.u}px 0 #0B0E14`, border: `${6 * L.u}px solid #0B0E14` }}>{word}</div>;
  if (variant === 1) return <div style={{ ...common, background: accent, color: "#0B0E14" }}>{word}</div>;
  if (variant === 2)
    return <div style={{ ...common, color: "#fff", WebkitTextStroke: `${Math.max(3, fs * 0.05)}px #0B0E14`, paintOrder: "stroke fill", textShadow: `0 ${fs * 0.06}px 0 #0B0E14` }}>{word}</div>;
  return <div style={{ ...common, background: "#0B0E14", color: "#fff", borderRadius: fs * 0.12, borderBottom: `${10 * L.u}px solid ${accent}` }}>{word}</div>;
};

/** One fallback card: an original illustrated speaker in one of six framings, saying the word. */
const SpeakerCard: React.FC<{ i: number; word: string; label: string; local: number; theme: ProTheme }> = ({ i, word, label, local, theme }) => {
  const L = useLayout();
  const layout = i % 6;
  const bg = pick(BACKDROPS, i, 4);
  const dark = layout === 0 || layout === 3;
  const talking = Math.floor(local / 2) % 2 === 0;
  const fig = Math.min(L.width * 0.62, L.height * 0.36);
  const drift = interpolate(local, [0, 15], [1.06, 1.0], { extrapolateRight: "clamp" });
  const tiltX = [0, -1, 1, 0, 1, -1][layout] * 18 * L.u;
  const figure = <Speaker i={i} size={fig} talking={talking} outline={layout !== 3} />;
  const frameBox = (children: React.ReactNode, style: React.CSSProperties) => (
    <div style={{ position: "absolute", overflow: "hidden", ...style }}>{children}</div>
  );
  const centerTop = L.height * 0.24;
  return (
    <AbsoluteFill style={{ background: dark ? "#0B0E14" : bg, overflow: "hidden" }}>
      <Pattern kind={i % 4} color={dark ? "rgba(255,255,255,0.18)" : "rgba(11,14,20,0.22)"} />
      <AbsoluteFill style={{ transform: `scale(${drift}) translateX(${tiltX * (1 - (drift - 1) / 0.06)}px)` }}>
        {layout === 0 /* TV news frame with LIVE bug */ ? (
          frameBox(
            <>
              <AbsoluteFill style={{ background: `linear-gradient(160deg, ${bg} 0%, #1E293B 100%)` }} />
              <div style={{ position: "absolute", left: "50%", bottom: 0, transform: "translateX(-50%)" }}>{figure}</div>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "14%", background: theme.accent2, display: "flex", alignItems: "center", paddingLeft: 30 * L.u }}>
                <span style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 700, fontSize: L.type.label, color: "#fff", letterSpacing: "0.06em" }}>{label || "LIVE"}</span>
              </div>
            </>,
            { left: L.width * 0.07, right: L.width * 0.07, top: centerTop, height: L.height * 0.42, borderRadius: 24 * L.u, border: `${14 * L.u}px solid #1F2937`, boxShadow: `0 ${30 * L.u}px ${60 * L.u}px rgba(0,0,0,0.5)` },
          )
        ) : layout === 1 /* video-call tile */ ? (
          frameBox(
            <>
              <AbsoluteFill style={{ background: "#E5E7EB" }} />
              <div style={{ position: "absolute", left: "50%", bottom: -fig * 0.1, transform: "translateX(-50%)" }}>{figure}</div>
              <div style={{ position: "absolute", left: 24 * L.u, bottom: 24 * L.u, background: "rgba(11,14,20,0.8)", color: "#fff", borderRadius: 999, padding: `${6 * L.u}px ${20 * L.u}px`, fontFamily: TELUGU_FONT_STACK, fontWeight: 700, fontSize: L.type.min }}>{label || `Guest ${i + 1}`}</div>
              <div style={{ position: "absolute", inset: 0, border: `${8 * L.u}px solid #22C55E`, borderRadius: 36 * L.u }} />
            </>,
            { left: L.width * 0.1, right: L.width * 0.1, top: centerTop, height: L.height * 0.4, borderRadius: 36 * L.u, boxShadow: `0 ${24 * L.u}px ${50 * L.u}px rgba(0,0,0,0.35)` },
          )
        ) : layout === 2 /* podcast: ring light + mic */ ? (
          <>
            <div style={{ position: "absolute", left: "50%", top: centerTop - fig * 0.05, width: fig * 1.25, height: fig * 1.25, transform: "translateX(-50%)", borderRadius: "50%", border: `${26 * L.u}px solid #fff`, boxShadow: `0 0 ${80 * L.u}px rgba(255,255,255,0.8)` }} />
            <div style={{ position: "absolute", left: "50%", top: centerTop + fig * 0.1, transform: "translateX(-50%)" }}>{figure}</div>
            <svg width={fig * 0.4} height={fig * 0.7} viewBox="0 0 100 180" style={{ position: "absolute", left: L.width / 2 + fig * 0.18, top: centerTop + fig * 0.95 }}>
              <rect x={30} y={0} width={40} height={70} rx={20} fill="#111" />
              <rect x={46} y={70} width={8} height={110} fill="#111" />
            </svg>
          </>
        ) : layout === 3 /* stage spotlight */ ? (
          <>
            <AbsoluteFill style={{ background: `conic-gradient(from 160deg at 50% -10%, transparent 0deg, rgba(255,240,200,0.55) 18deg, transparent 38deg)` }} />
            <div style={{ position: "absolute", left: "50%", top: centerTop + fig * 0.15, transform: "translateX(-50%)" }}>{figure}</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: centerTop + fig * 1.38, height: L.height, background: "#3F2A1D" }} />
          </>
        ) : layout === 4 /* selfie phone with REC dot */ ? (
          frameBox(
            <>
              <AbsoluteFill style={{ background: `linear-gradient(180deg, ${bg}, #fff)` }} />
              <div style={{ position: "absolute", left: "50%", bottom: -fig * 0.05, transform: "translateX(-50%)" }}>{figure}</div>
              <div style={{ position: "absolute", top: 28 * L.u, left: 28 * L.u, display: "flex", alignItems: "center", gap: 10 * L.u }}>
                <div style={{ width: 22 * L.u, height: 22 * L.u, borderRadius: "50%", background: "#EF4444", opacity: Math.floor(local / 4) % 2 ? 0.3 : 1 }} />
                <span style={{ fontFamily: "'Oswald', sans-serif", fontWeight: 700, fontSize: L.type.min, color: "#0B0E14" }}>REC</span>
              </div>
            </>,
            { left: L.width * 0.2, right: L.width * 0.2, top: L.height * 0.17, height: L.height * 0.5, borderRadius: 60 * L.u, border: `${16 * L.u}px solid #0B0E14`, boxShadow: `0 ${30 * L.u}px ${60 * L.u}px rgba(0,0,0,0.4)` },
          )
        ) : (
          /* torn paper collage */
          <>
            <div style={{ position: "absolute", left: L.width * 0.08, right: L.width * 0.08, top: centerTop, height: L.height * 0.42, background: "#F5F0E6", transform: "rotate(-2deg)", clipPath: "polygon(0 3%, 8% 0, 22% 2%, 40% 0, 61% 3%, 80% 0, 100% 2%, 98% 97%, 84% 100%, 63% 97%, 41% 100%, 20% 97%, 2% 100%)" }}>
              <Pattern kind={0} color="rgba(11,14,20,0.16)" />
            </div>
            <div style={{ position: "absolute", left: "50%", top: centerTop + fig * 0.1, transform: "translateX(-50%)", filter: "grayscale(1) contrast(1.2)" }}>{figure}</div>
            <div style={{ position: "absolute", left: L.width * 0.14, top: centerTop + fig * 1.05, width: L.width * 0.5, height: 34 * L.u, background: theme.accent, transform: "rotate(-3deg)" }} />
          </>
        )}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: L.height * 0.63, display: "flex", justifyContent: "center" }}>
        <WordMark word={word} i={i} L={L} accent={theme.accent} local={local} />
      </div>
    </AbsoluteFill>
  );
};

/* ──────────────────────────────────────── pro_supercut ──────────────────────────────────────── */

/**
 * pro_supercut — hook made of many very short clips (0.12-0.5 s each) of different people saying
 * the same word ("AI, AI, AI…"), hard-cut on the beat, then a title lands.
 *
 * props:
 *   word            the repeated word (shown on fallback cards; on real clips only if showWord)
 *   words[]         optional per-clip variants ("AI", "ఏఐ", "A.I.?") — falls back to word
 *   clips[]         pluggable inputs: "assets/videos/x.mp4" or { src, startSec, label, focusX, focusY, word }
 *                   Empty / missing src -> an original illustrated speaker card is drawn instead.
 *   count           number of fallback cards when clips[] is empty (default 12)
 *   clipSec | bpm (+beatsPerClip) | beats[]   cut timing (see supercutSlots)
 *   accelerate      each clip 8% shorter than the last
 *   clipAudio       true: stitch_final lays each clip's own audio under the scene (the real "AI AI AI")
 *   showWord        draw the word stamp over real clips too (default false)
 *   counter         show a running "AI ×7" tally (default true)
 *   title, highlight[], kicker   end card after the last clip
 */
export const ProSupercut: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const word = str(props, "word", "AI");
  const variants = list(props, "words");
  const rawClips = Array.isArray(props.clips) ? (props.clips as unknown[]) : [];
  const clips = rawClips.map((c) => (typeof c === "string" ? { src: c } : c && typeof c === "object" ? (c as Record<string, unknown>) : {}));
  const n = clips.length || Math.max(3, Math.round(num(props, "count", 12)));
  const slots = supercutSlots(n, fps, durationInFrames, props);
  const lastEnd = slots.length ? slots[slots.length - 1].end : 0;
  let idx = -1;
  for (let k = 0; k < slots.length; k++) if (frame >= slots[k].start && frame < slots[k].end) idx = k;
  const title = str(props, "title");
  const onEnd = frame >= lastEnd && idx < 0;
  const showWordOnClips = Boolean(props.showWord);
  const counter = props.counter !== false;
  const clip = idx >= 0 ? clips[idx] ?? {} : {};
  const src = typeof clip.src === "string" ? clip.src : "";
  const wordFor = (k: number) => (typeof clips[k]?.word === "string" ? String(clips[k].word) : variants.length ? variants[k % variants.length] : word);
  const local = idx >= 0 ? frame - slots[idx].start : 0;
  const tally = onEnd ? slots.length : idx + 1;

  return (
    <ProScene theme={theme} move="none" beats={slots.map((s) => s.start)} debugSafe={debugSafe} background={<AbsoluteFill style={{ background: "#0B0E14" }} />}>
      {idx >= 0 ? (
        <Sequence key={idx} from={slots[idx].start} durationInFrames={slots[idx].end - slots[idx].start} layout="none">
          <AbsoluteFill>
            {src ? (
              <>
                <SmartMedia src={src} fit="cover" move={idx % 2 ? "pan_left" : "push_in"} darken={0.05} startSec={num(clip, "startSec", 0)} focusX={num(clip, "focusX", 50)} focusY={num(clip, "focusY", 45)} shotFrames={slots[idx].end - slots[idx].start} />
                <Scrims top={0.25} bottom={0.45} />
                {showWordOnClips ? (
                  <div style={{ position: "absolute", left: 0, right: 0, top: L.height * 0.63, display: "flex", justifyContent: "center" }}>
                    <WordMark word={wordFor(idx)} i={idx} L={L} accent={theme.accent} local={local} />
                  </div>
                ) : null}
                {typeof clip.label === "string" && clip.label ? (
                  <div style={{ position: "absolute", left: L.safe.left, top: L.height * 0.56, background: "rgba(11,14,20,0.8)", color: "#fff", padding: `${6 * L.u}px ${18 * L.u}px`, borderLeft: `${8 * L.u}px solid ${theme.accent}`, fontFamily: TELUGU_FONT_STACK, fontWeight: 700, fontSize: L.type.min }}>{String(clip.label)}</div>
                ) : null}
              </>
            ) : (
              <SpeakerCard i={idx} word={wordFor(idx)} label={typeof clip.label === "string" ? String(clip.label) : ""} local={local} theme={theme} />
            )}
          </AbsoluteFill>
        </Sequence>
      ) : null}
      {onEnd ? <SupercutEnd word={word} title={title} highlight={list(props, "highlight")} kicker={str(props, "kicker")} start={lastEnd} theme={theme} count={slots.length} /> : null}
      {counter && tally > 0 && !onEnd ? (
        <div style={{ position: "absolute", left: L.safe.left, top: L.safe.top, display: "flex", alignItems: "baseline", gap: 10 * L.u, background: "rgba(11,14,20,0.85)", padding: `${6 * L.u}px ${20 * L.u}px`, borderRadius: 12 * L.u, border: `${3 * L.u}px solid ${theme.accent}` }}>
          <span style={{ fontFamily: "'Anton', sans-serif", fontSize: L.type.label, color: "#fff" }}>{word}</span>
          <span style={{ fontFamily: "'Anton', sans-serif", fontSize: L.type.label * 1.2, color: theme.accent }}>×{tally}</span>
        </div>
      ) : null}
    </ProScene>
  );
};

/** End card: the word fills the frame in rows (a visual echo of the supercut), then the title lands. */
const SupercutEnd: React.FC<{ word: string; title: string; highlight: string[]; kicker: string; start: number; theme: ProTheme; count: number }> = ({ word, title, highlight, kicker, start, theme, count }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const f = frame - start;
  const rows = 9;
  const rowH = L.height / rows;
  return (
    <AbsoluteFill style={{ background: theme.background }}>
      {Array.from({ length: rows }).map((_, r) => {
        const dir = r % 2 ? -1 : 1;
        const x = dir * ((f * 9 * L.u + r * 140 * L.u) % (L.width * 0.5));
        const p = 0.7 + 0.3 * enter(frame, fps, start + r);
        return (
          <div key={r} style={{ position: "absolute", top: r * rowH, left: -L.width * 0.5, width: L.width * 2, height: rowH, display: "flex", alignItems: "center", gap: 40 * L.u, transform: `translateX(${x}px)`, opacity: 0.16 + (r === 4 ? 0 : 0.0), whiteSpace: "nowrap" }}>
            {Array.from({ length: 10 }).map((__, k) => (
              <span key={k} style={{ fontFamily: "'Anton', sans-serif", fontSize: rowH * 0.8 * p, color: (k + r) % 3 === 0 ? theme.accent : theme.text, lineHeight: 1 }}>{word}</span>
            ))}
          </div>
        );
      })}
      <Zone top={L.height * 0.36} align="center">
        {kicker ? <Kicker text={kicker.replace("{n}", String(count))} bg={theme.accent2} delay={start} /> : null}
        {title ? <Headline text={title} size="display" maxLines={3} highlight={highlight} accent={theme.accent} delay={start + 2} /> : null}
      </Zone>
    </AbsoluteFill>
  );
};

/* ───────────────────────────────────── pro_text_match_cut ───────────────────────────────────── */

type Side = Record<string, unknown>;

const FONT_FOR: Record<string, string> = {
  anton: "'Anton', 'Noto Sans Telugu', sans-serif",
  oswald: "'Oswald', 'Noto Sans Telugu', sans-serif",
  marker: "'Permanent Marker', 'Noto Sans Telugu', sans-serif",
  typewriter: "'Special Elite', 'Noto Sans Telugu', monospace",
  telugu: TELUGU_FONT_STACK,
};

const isAscii = (s: string) => /^[\x20-\x7E₹$€%]*$/.test(s);

function graphemes(text: string, unit: "letter" | "word"): string[] {
  if (unit === "word") return text.split(/(\s+)/).filter((x) => x.length);
  try {
    const Seg = (Intl as unknown as { Segmenter?: new (l: string, o: { granularity: string }) => { segment: (t: string) => Iterable<{ segment: string }> } }).Segmenter;
    if (Seg) return Array.from(new Seg("te", { granularity: "grapheme" }).segment(text)).map((s) => s.segment);
  } catch {
    /* fall through */
  }
  return Array.from(text);
}

/** Longest-common-subsequence pairs (indexA, indexB) over graphemes, case-insensitive. */
function lcsPairs(a: string[], b: string[]): Array<[number, number]> {
  const key = (s: string) => s.toLowerCase();
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) dp[i][j] = key(a[i]) === key(b[j]) && a[i].trim() ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: Array<[number, number]> = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (key(a[i]) === key(b[j]) && a[i].trim()) {
      out.push([i, j]);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return out;
}

interface GlyphLayout {
  parts: string[];
  x: number[]; // left edge of each part (px)
  w: number[];
  size: number;
  cy: number; // vertical centre (px)
  font: string;
  weight: number;
  color: string;
  left: number;
  width: number;
}

function layoutSide(side: Side, unit: "letter" | "word", L: ReturnType<typeof useLayout>, defaultColor: string): GlyphLayout {
  const text = str(side, "text", "");
  const font = FONT_FOR[str(side, "font", isAscii(text) ? "anton" : "telugu")] ?? TELUGU_FONT_STACK;
  const weight = font === TELUGU_FONT_STACK ? 900 : font.startsWith("'Oswald'") ? 700 : 400;
  const parts = graphemes(text, unit);
  const sizeKey = str(side, "size", "mega");
  const target = (sizeKey === "mega" ? L.type.display * 2.6 : sizeKey === "display" ? L.type.display : L.type.h1) * num(side, "scale", 1);
  const ref = 100;
  const widths = parts.map((p) => {
    try {
      return measureText({ text: p, fontFamily: font, fontSize: ref, fontWeight: String(weight), validateFontIsLoaded: false }).width;
    } catch {
      return ref * 0.6 * p.length;
    }
  });
  const total = widths.reduce((s, w) => s + w, 0) || 1;
  const maxW = (L.safe.right - L.safe.left) * 0.96;
  const size = Math.max(L.type.min, Math.min(target, (maxW / total) * ref));
  const k = size / ref;
  const width = total * k;
  const cx = num(side, "x", 0.5) * L.width;
  const left = Math.max(L.safe.left, Math.min(L.safe.right - width, cx - width / 2));
  const x: number[] = [];
  let acc = left;
  for (const w of widths) {
    x.push(acc);
    acc += w * k;
  }
  return { parts, x, w: widths.map((w) => w * k), size, cy: num(side, "y", 0.42) * L.height, font, weight, color: str(side, "color", defaultColor), left, width };
}

/** Illustrated (non-stock) backdrop for a side, or its picture/clip when one is given. */
const SideBackdrop: React.FC<{ side: Side; theme: ProTheme; shotFrames: number }> = ({ side, theme, shotFrames }) => {
  const L = useLayout();
  const media = str(side, "video") || str(side, "image");
  if (media) {
    return (
      <AbsoluteFill>
        <SmartMedia src={media} fit="auto" move={side.motion === "pan_left" ? "pan_left" : "push_in"} darken={0.25} shotFrames={shotFrames} />
        <Scrims top={0.35} bottom={0.4} />
      </AbsoluteFill>
    );
  }
  const bg = str(side, "bg", "ink");
  const base = bg === "paper" ? "#F5F0E6" : bg === "accent" ? theme.accent : bg === "red" ? theme.accent2 : bg === "ink" ? "#0B0E14" : bg;
  const ink = bg === "paper" || bg === "accent" ? "rgba(11,14,20,0.18)" : "rgba(255,255,255,0.10)";
  return (
    <AbsoluteFill style={{ background: base }}>
      {bg === "paper" ? <Pattern kind={0} color={ink} /> : bg === "accent" ? <Pattern kind={1} color={ink} /> : <Pattern kind={2} color={ink} />}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.10), rgba(0,0,0,${bg === "paper" || bg === "accent" ? 0.12 : 0.35}) 100%)` }} />
    </AbsoluteFill>
  );
};

const defaultInk = (side: Side, theme: ProTheme) => {
  const bg = str(side, "bg", "ink");
  return bg === "paper" || bg === "accent" ? "#0B0E14" : theme.text;
};

const GlyphRow: React.FC<{ g: GlyphLayout; shadow: boolean; opacity?: number }> = ({ g, shadow, opacity = 1 }) => (
  <>
    {g.parts.map((p, k) => (
      <span key={k} style={{ position: "absolute", left: g.x[k], top: g.cy - g.size * 0.62, fontFamily: g.font, fontWeight: g.weight, fontSize: g.size, lineHeight: 1.24, color: g.color, opacity, whiteSpace: "pre", textShadow: shadow ? `0 ${g.size * 0.04}px ${g.size * 0.16}px rgba(0,0,0,0.45)` : undefined }}>
        {p}
      </span>
    ))}
  </>
);

/**
 * pro_text_match_cut — the on-screen text of shot A becomes the text (or shape) of shot B.
 *
 * props:
 *   from / to   { text, image|video (optional; otherwise an illustrated backdrop), bg ("ink" | "paper" |
 *               "accent" | "red" | "#hex"), font ("anton" | "oswald" | "marker" | "typewriter" | "telugu"),
 *               size ("mega" | "display" | "h1"), scale, x, y (0-1 centre), color, kicker }
 *   to.shape    for mode "shape": "circle" | "box" | "bar" | "underline"; to.shapeSize [w, h] (0-1 of width)
 *   mode        "morph" (letters shared by both words glide into place, the rest dissolve) — default
 *               "align" (A's word slides/scales onto B's word, the picture cuts underneath, A dissolves into B)
 *               "shape" (A's word collapses into a solid block that becomes B's shape, B's text lands on it)
 *   unit        "letter" | "word" (default: letter for Latin/number text, word for Telugu)
 *   matchAtSec  when the match starts (default 40% of the scene); matchSec its length (default 0.45 s)
 *   cut         background change: "cut" (hard cut at the midpoint, default) | "mask" (B grows out of the text)
 */
export const ProTextMatchCut: React.FC<ProTemplateProps> = (p) =>
  p.props.mode === "pages" ? <PagesMatchCut {...p} /> : <TextMatchCutWord {...p} />;

/** morph / align / shape: one word in shot A becomes the word (or shape) of shot B. */
const TextMatchCutWord: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const A = (props.from && typeof props.from === "object" ? props.from : {}) as Side;
  const B = (props.to && typeof props.to === "object" ? props.to : {}) as Side;
  const mode = str(props, "mode", "morph");
  const ta = str(A, "text");
  const tb = str(B, "text");
  const unit = (str(props, "unit") as "letter" | "word") || (isAscii(ta) && isAscii(tb) ? "letter" : "word");
  const ga = layoutSide(A, unit, L, defaultInk(A, theme));
  const gb = layoutSide(B, unit, L, defaultInk(B, theme));
  const m0 = Math.round(num(props, "matchAtSec", (durationInFrames / fps) * 0.4) * fps);
  const mLen = Math.max(4, Math.round(num(props, "matchSec", mode === "align" ? 0.35 : 0.45) * fps));
  const m1 = m0 + mLen;
  const mid = Math.round((m0 + m1) / 2);
  const t = interpolate(frame, [m0, m1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IN_OUT });
  const cutMode = str(props, "cut", "cut");
  const showB = cutMode === "mask" ? frame >= m0 : frame >= mid;
  const maskR = interpolate(frame, [m0, m1 + 4], [0, Math.hypot(L.width, L.height)], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IN_OUT });
  const enterA = enter(frame, fps, 0);
  const kickerA = str(A, "kicker");
  const kickerB = str(B, "kicker");

  // ---- text layer ----
  let textLayer: React.ReactNode = null;
  if (frame < m0) {
    // shot A: word slams in, then breathes
    const s = interpolate(enterA, [0, 1], [1.15, 1]) * (1 + 0.02 * (frame / Math.max(1, m0)));
    textLayer = (
      <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `50% ${ga.cy}px`, opacity: Math.min(1, 0.6 + enterA) }}>
        <GlyphRow g={ga} shadow={!str(A, "bg") || str(A, "bg") === "ink" || !!str(A, "image")} />
      </AbsoluteFill>
    );
  } else if (frame >= m1) {
    const land = enter(frame, fps, m1);
    const s = (1.06 - 0.06 * land) * (1 + 0.025 * ((frame - m1) / Math.max(1, durationInFrames - m1)));
    textLayer = (
      <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `50% ${gb.cy}px` }}>
        {mode === "shape" ? <ShapeBlock side={B} g={gb} t={1} from={ga} theme={theme} /> : null}
        <GlyphRow g={gb} shadow={mode !== "shape"} />
      </AbsoluteFill>
    );
  } else if (mode === "morph") {
    const pairs = lcsPairs(ga.parts, gb.parts);
    const matchedA = new Set(pairs.map((p) => p[0]));
    const matchedB = new Set(pairs.map((p) => p[1]));
    const size = interpolate(t, [0, 1], [ga.size, gb.size]);
    const cy = interpolate(t, [0, 1], [ga.cy, gb.cy]);
    const color = interpolateColors(t, [0, 1], [ga.color, gb.color]);
    const out = interpolate(t, [0, 0.55], [1, 0], { extrapolateRight: "clamp" });
    const inn = interpolate(t, [0.45, 1], [0, 1], { extrapolateLeft: "clamp" });
    textLayer = (
      <AbsoluteFill>
        {pairs.map(([i, j]) => (
          <span key={`m${i}`} style={{ position: "absolute", left: interpolate(t, [0, 1], [ga.x[i], gb.x[j]]), top: cy - size * 0.62, fontFamily: t < 0.5 ? ga.font : gb.font, fontWeight: t < 0.5 ? ga.weight : gb.weight, fontSize: size, lineHeight: 1.24, color, whiteSpace: "pre" }}>
            {t < 0.5 ? ga.parts[i] : gb.parts[j]}
          </span>
        ))}
        {ga.parts.map((p, i) =>
          matchedA.has(i) ? null : (
            <span key={`a${i}`} style={{ position: "absolute", left: ga.x[i], top: ga.cy - ga.size * 0.62 - t * ga.size * 0.4, fontFamily: ga.font, fontWeight: ga.weight, fontSize: ga.size * (1 - 0.3 * t), lineHeight: 1.24, color: ga.color, opacity: out, filter: `blur(${t * 18 * L.u}px)`, whiteSpace: "pre" }}>
              {p}
            </span>
          ),
        )}
        {gb.parts.map((p, j) =>
          matchedB.has(j) ? null : (
            <span key={`b${j}`} style={{ position: "absolute", left: gb.x[j], top: gb.cy - gb.size * 0.62 + (1 - inn) * gb.size * 0.4, fontFamily: gb.font, fontWeight: gb.weight, fontSize: gb.size, lineHeight: 1.24, color: gb.color, opacity: inn, filter: `blur(${(1 - inn) * 18 * L.u}px)`, whiteSpace: "pre" }}>
              {p}
            </span>
          ),
        )}
      </AbsoluteFill>
    );
  } else if (mode === "align") {
    // A's whole word travels onto B's box (centre + scale), then dissolves into B.
    const sx = gb.width / Math.max(1, ga.width);
    const dx = gb.left + gb.width / 2 - (ga.left + ga.width / 2);
    const dy = gb.cy - ga.cy;
    const move = interpolate(t, [0, 0.7], [0, 1], { extrapolateRight: "clamp" });
    const blend = interpolate(t, [0.55, 1], [0, 1], { extrapolateLeft: "clamp" });
    textLayer = (
      <AbsoluteFill>
        <AbsoluteFill style={{ transform: `translate(${dx * move}px, ${dy * move}px) scale(${1 + (sx - 1) * move})`, transformOrigin: `${ga.left + ga.width / 2}px ${ga.cy}px`, opacity: 1 - blend }}>
          <GlyphRow g={ga} shadow={false} />
        </AbsoluteFill>
        <GlyphRow g={gb} shadow={false} opacity={blend} />
      </AbsoluteFill>
    );
  } else {
    // shape: A collapses into a solid block (first half), the block becomes B's shape (second half)
    const collapse = interpolate(t, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
    const textIn = interpolate(t, [0.75, 1], [0, 1], { extrapolateLeft: "clamp" });
    textLayer = (
      <AbsoluteFill>
        <AbsoluteFill style={{ opacity: 1 - collapse, transform: `scaleY(${1 - 0.6 * collapse})`, transformOrigin: `50% ${ga.cy}px` }}>
          <GlyphRow g={ga} shadow={false} />
        </AbsoluteFill>
        <ShapeBlock side={B} g={gb} t={interpolate(t, [0, 1], [0, 1])} from={ga} theme={theme} />
        <GlyphRow g={gb} shadow={false} opacity={textIn} />
      </AbsoluteFill>
    );
  }

  return (
    <ProScene theme={theme} move="none" debugSafe={debugSafe} background={<AbsoluteFill style={{ background: "#000" }} />}>
      <AbsoluteFill>
        <SideBackdrop side={A} theme={theme} shotFrames={mid} />
      </AbsoluteFill>
      {showB ? (
        <AbsoluteFill style={cutMode === "mask" && frame < m1 + 4 ? { clipPath: `circle(${maskR}px at ${gb.left + gb.width / 2}px ${gb.cy}px)` } : undefined}>
          <Sequence from={cutMode === "mask" ? m0 : mid} layout="none">
            <SideBackdrop side={B} theme={theme} shotFrames={durationInFrames - mid} />
          </Sequence>
        </AbsoluteFill>
      ) : null}
      {textLayer}
      {kickerA && frame < m0 ? (
        <Zone top={L.headlineZone.top}>
          <Kicker text={kickerA} bg={theme.accent2} />
        </Zone>
      ) : null}
      {kickerB && frame >= m1 ? (
        <Zone top={L.headlineZone.top}>
          <Kicker text={kickerB} bg={theme.accent2} delay={m1} />
        </Zone>
      ) : null}
    </ProScene>
  );
};

/** Solid block that grows from word A's bounding box into B's shape (circle / box / bar / underline). */
const ShapeBlock: React.FC<{ side: Side; g: GlyphLayout; t: number; from: GlyphLayout; theme: ProTheme }> = ({ side, g, t, from, theme }) => {
  const L = useLayout();
  const shape = str(side, "shape", "box");
  const sz = Array.isArray(side.shapeSize) ? (side.shapeSize as unknown[]).map(Number) : [];
  const pad = g.size * 0.35;
  let tw = g.width + pad * 2;
  let th = g.size * 1.25;
  let tcy = g.cy;
  if (shape === "circle") tw = th = Math.max(g.width, g.size) + pad * 2;
  if (shape === "bar") th = g.size * 0.5;
  if (shape === "underline") {
    th = g.size * 0.16;
    tcy = g.cy + g.size * 0.62;
  }
  if (sz.length === 2 && sz.every(Number.isFinite)) {
    tw = sz[0] * L.width;
    th = sz[1] * L.width;
  }
  const fw = from.width + pad;
  const fh = from.size * 1.1;
  const a = interpolate(t, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }); // block appears over A
  const b = interpolate(t, [0.35, 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IN_OUT });
  const w = interpolate(b, [0, 1], [fw, tw]);
  const h = interpolate(b, [0, 1], [fh * a, th]);
  const cx = interpolate(b, [0, 1], [from.left + from.width / 2, g.left + g.width / 2]);
  const cy = interpolate(b, [0, 1], [from.cy, tcy]);
  const radius = shape === "circle" ? interpolate(b, [0, 1], [fh * 0.12, tw / 2]) : interpolate(b, [0, 1], [fh * 0.12, Math.min(th / 2, 18 * L.u)]);
  const color = str(side, "shapeColor", theme.accent);
  if (a <= 0) return null;
  return <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: radius, background: color, boxShadow: `0 ${14 * L.u}px ${40 * L.u}px rgba(0,0,0,0.35)` }} />;
};

/** Helper for docs/tests: how a supercut scene will be cut (seconds). */
export function describeSupercut(props: Record<string, unknown>, fps: number, durationSec: number): Array<{ startSec: number; endSec: number }> {
  const n = objs(props, "clips").length || (Array.isArray(props.clips) ? (props.clips as unknown[]).length : 0) || Math.max(3, Math.round(num(props, "count", 12)));
  return supercutSlots(n, fps, Math.round(durationSec * fps), props).map((s) => ({ startSec: s.start / fps, endSec: s.end / fps }));
}
