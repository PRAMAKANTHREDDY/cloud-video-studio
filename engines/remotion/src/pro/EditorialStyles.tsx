import React, { useState } from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { TELUGU_FONT_STACK, useLayout } from "../core/layout";
import { isVideo, resolveAsset, SmartMedia, Scrims, useImageAspect, WholePicture } from "../core/Media";
import { EASE_IN_OUT, EASE_OUT } from "../core/motion";
import { ProScene } from "../core/ProScene";
import { useFontsReady } from "../core/fonts";
import { list, num, objs, ProTemplateProps, str } from "./shared";

/*
 * Editorial / documentary styles (Dec 2026): footage stays the hero, text stays small.
 * Pictures arrive as cards that slide in from the sides, news clips sit in a framed window
 * with a lower-third, versus scenes split the screen, numbers ride on a glass card.
 * No full-screen headlines here: the captions carry the words.
 */

type Dir = "left" | "right" | "top" | "bottom";

const springIn = (frame: number, fps: number, at: number, soft = false) =>
  spring({ frame: frame - at, fps, config: soft ? { damping: 18, mass: 0.9, stiffness: 120 } : { damping: 13, mass: 0.7, stiffness: 150 } });

/** Fills its box with a photo or (muted) video with one smooth Ken Burns push (see WholePicture). */
export const Fill: React.FC<{ src: string; focusX?: number; focusY?: number; speed?: number; push?: number; startSec?: number; zoom?: number; boxAspect?: number }> = ({ src, focusX = 50, focusY = 50, speed = 1, push = 0.06, startSec = 0, zoom = 1, boxAspect }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const url = resolveAsset(src);
  const video = isVideo(src);
  const aspect = useImageAspect(url, video);
  void zoom;
  const lin = Math.min(1, frame / Math.max(1, L.durationInFrames));
  const camScale = 1 + Math.min(0.08, push) * (EASE_IN_OUT(lin) * 0.6 + lin * 0.4);
  if (!url) return <div style={{ width: "100%", height: "100%", background: "#1F2937" }} />;
  const render = (style: React.CSSProperties) =>
    video ? <OffthreadVideo src={url} muted style={style} startFrom={Math.round(startSec * L.fps)} playbackRate={Math.max(0.25, Math.min(4, speed))} /> : <Img src={url} style={style} />;
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#0B0E14" }}>
      <WholePicture render={render} cam={{ scale: camScale, x: 0, y: 0, rotate: 0 }} blur={24} video={video} aspect={aspect} boxAspect={boxAspect ?? 16 / 9} focusX={focusX} focusY={focusY} />
    </div>
  );
};

/** Small sticker label (the only text these styles use besides captions). */
export const Sticker: React.FC<{ text: string; bg?: string; color?: string; at?: number; rotate?: number; size?: number; maxWidth?: number }> = ({
  text, bg = "#FACC15", color = "#0B0E14", at = 0, rotate = -2, size, maxWidth,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  text = (text || "").replace(EMOJI_RE, "").trim(); // clean labels, no emoji stickers
  if (!text) return null;
  const p = springIn(frame, fps, at);
  const fs = size ?? L.type.h2 * 0.72;
  return (
    <div
      style={{
        display: "inline-block",
        maxWidth: maxWidth ?? (L.safe.right - L.safe.left) * 0.92,
        fontFamily: TELUGU_FONT_STACK,
        fontWeight: 900,
        fontSize: fs,
        lineHeight: 1.25,
        color,
        background: bg,
        padding: `${fs * 0.16}px ${fs * 0.42}px`,
        borderRadius: fs * 0.16,
        transform: `scale(${interpolate(p, [0, 1], [0.4, 1])}) rotate(${interpolate(p, [0, 1], [rotate - 8, rotate])}deg)`,
        opacity: Math.min(1, p * 2),
        boxShadow: `0 ${10 * L.u}px ${30 * L.u}px rgba(0,0,0,0.45)`,
      }}
    >
      {text}
    </div>
  );
};

const EMOJI_RE = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu;

/**
 * Kinetic word pop: the scene's 2-4 key words, big and bold (white with a dark outline and shadow,
 * the last word in the accent colour). Scales and slides in over 6 frames on the spoken word, then
 * sits still. Use at most one per scene. Emojis are dropped (they look like stickers).
 */
export const Pop: React.FC<{ text: string; at?: number; top?: number; accent?: string; size?: number }> = ({ text, at = 5, top, accent = "#FACC15", size }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  useFontsReady();
  const clean = (text || "").replace(EMOJI_RE, "").replace(/\s+/g, " ").trim();
  if (!clean || frame < at) return null;
  const p = interpolate(frame, [at, at + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const words = clean.split(" ");
  const fs = size ?? Math.max(L.type.h2, Math.min(L.type.h1 * 1.35, (L.safe.right - L.safe.left) / Math.max(3.5, Math.min(11, clean.length * 0.4))));
  return (
    <div style={{ position: "absolute", left: L.safe.left, right: L.width - L.safe.right, top: top ?? L.height * 0.62, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{
        fontFamily: TELUGU_FONT_STACK, fontWeight: 900, fontSize: fs, lineHeight: 1.28, textAlign: "center", color: "#FFFFFF",
        WebkitTextStroke: `${Math.max(2, fs * 0.045)}px rgba(0,0,0,0.85)`, paintOrder: "stroke fill",
        textShadow: `0 ${fs * 0.06}px ${fs * 0.22}px rgba(0,0,0,0.75)`,
        transform: `translateY(${(1 - p) * fs * 0.35}px) scale(${1.14 - 0.14 * p})`, opacity: p,
      }}>
        {words.map((w, i) => (
          <span key={i} style={{ color: i === words.length - 1 && words.length > 1 ? accent : "#FFFFFF" }}>{w}{i < words.length - 1 ? " " : ""}</span>
        ))}
      </div>
    </div>
  );
};

/** Blurred, darkened copy of the media behind cards/windows, plus a faint dot grid. */
export const Bed: React.FC<{ src: string; tint?: string }> = ({ src, tint = "rgba(8,10,16,0.55)" }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const drift = interpolate(frame, [0, L.durationInFrames], [1.25, 1.35]);
  return (
    <AbsoluteFill style={{ background: "#07090D", overflow: "hidden" }}>
      {src ? (
        <AbsoluteFill style={{ transform: `scale(${drift})`, filter: `blur(${34 * L.u}px) saturate(1.25) brightness(0.6)` }}>
          <Fill src={src} push={0} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ background: tint }} />
      <AbsoluteFill
        style={{
          opacity: 0.18,
          backgroundImage: "radial-gradient(rgba(255,255,255,0.55) 1.2px, transparent 0)",
          backgroundSize: `${36 * L.u}px ${36 * L.u}px`,
          backgroundPosition: `${(frame * 0.6) % (36 * L.u)}px 0px`,
        }}
      />
    </AbsoluteFill>
  );
};

/** A framed card that slides in from a side with a spring, settles at a slight angle and drifts. */
const Card: React.FC<{
  src: string; x: number; y: number; w: number; h: number; from: Dir; at: number; rotate: number;
  label?: string; accent: string; border?: number; focusX?: number; focusY?: number; speed?: number; z?: number; startSec?: number;
}> = ({ src, x, y, w, h, from, at, rotate, label, accent, border, focusX, focusY, speed, z = 1, startSec = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const p = springIn(frame, fps, at);
  if (frame < at) return null;
  const far = { left: [-L.width * 1.1, 0], right: [L.width * 1.1, 0], top: [0, -L.height * 0.8], bottom: [0, L.height * 0.8] }[from];
  const dx = interpolate(p, [0, 1], [far[0], 0]);
  const dy = interpolate(p, [0, 1], [far[1], 0]);
  const t = (frame - at) / fps;
  const bob = -t * 4 * L.u; // a slow, steady upward drift (no bobbing)
  const rot = interpolate(p, [0, 1], [rotate + (from === "left" ? -14 : from === "right" ? 14 : 6), rotate]);
  const b = border ?? 10 * L.u;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, width: w, height: h, zIndex: z,
        transform: `translate(${dx}px, ${dy + bob}px) rotate(${rot}deg) scale(${interpolate(p, [0, 1], [0.92, 1])})`,
        background: "#F8FAFC", padding: b, borderRadius: 14 * L.u, boxSizing: "border-box",
        boxShadow: `0 ${26 * L.u}px ${60 * L.u}px rgba(0,0,0,0.6)`,
      }}
    >
      <div style={{ width: "100%", height: "100%", overflow: "hidden", borderRadius: 8 * L.u, background: "#111" }}>
        <Fill src={src} focusX={focusX} focusY={focusY} speed={speed} startSec={startSec} boxAspect={(w - 2 * b) / Math.max(1, h - 2 * b)} />
      </div>
      {label ? (
        <div style={{ position: "absolute", left: b + 14 * L.u, top: b + 14 * L.u, maxWidth: w - 2 * b - 28 * L.u }}>
          <Sticker text={label} bg={accent} at={at + 6} rotate={0} size={L.type.label * 1.05} maxWidth={w - 2 * b - 28 * L.u} />
        </div>
      ) : null}
    </div>
  );
};

/**
 * pro_cards — photos / clips arrive as framed cards sliding in from the sides, one after another.
 * props: items[{ media, label?, from?, atSec?, aspect?, focusX?, focusY? }] (1-3), title?, bg?
 */
export const ProCards: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const L = useLayout();
  const { fps } = useVideoConfig();
  const items = objs(props, "items").slice(0, 3);
  const n = Math.max(1, items.length);
  const title = str(props, "title");
  const top = L.safe.top + (title ? 150 * L.u : 40 * L.u);
  const bottom = L.captionBand.top - 40 * L.u;
  const areaH = bottom - top;
  const W = L.width;
  const sides: Dir[] = ["left", "right", "left"];
  const span = Math.min(1.1, (L.durationInFrames / fps) * 0.55 / n);
  // Cards are centred and stacked with a gap, so no card ever covers another card or its label.
  const gap = 46 * L.u;
  const slots = (i: number, aspect: number) => {
    const w = W * (n === 1 ? 0.88 : 0.84);
    const h = Math.min((areaH - gap * (n - 1)) / n, w / aspect);
    const stackH = h * n + gap * (n - 1);
    const y0 = top + (areaH - stackH) / 2;
    const tilt = n === 1 ? -1 : [-1.5, 1.5, -1][i];
    return { x: (W - w) / 2, y: y0 + i * (h + gap), w, h, r: tilt };
  };
  const first = items[0] ? str(items[0], "media") || str(items[0], "image") : "";
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<Bed src={str(props, "bg") || first} />}>
      {title ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: L.safe.top + 20 * L.u, textAlign: "center" }}>
          <Sticker text={title} bg={theme.accent} at={2} rotate={-1.5} />
        </div>
      ) : null}
      {items.map((it, i) => {
        const src = str(it, "media") || str(it, "image") || str(it, "video");
        const aspect = num(it, "aspect", isVideo(src) ? 16 / 9 : 3 / 2);
        const s = slots(i, aspect);
        const at = Math.round((it.atSec !== undefined ? num(it, "atSec", 0) : i * span) * fps);
        return (
          <Card key={i} src={src} x={s.x} y={s.y} w={s.w} h={s.h} rotate={s.r} from={(str(it, "from") as Dir) || sides[i]} at={at}
            label={str(it, "label")} accent={i % 2 ? theme.accent2 : theme.accent} focusX={num(it, "focusX", 50)} focusY={num(it, "focusY", 50)} startSec={num(it, "startSec", 0)} z={i + 1} />
        );
      })}
    </ProScene>
  );
};

/**
 * pro_window — a news clip in a framed 16:9 window with a lower-third, over its own blurred copy.
 * Optional inset card (photo) slides in from the right later. Best for landscape news footage.
 * props: media, kicker?, label?, inset?{ media, label?, atSec? }, focusX?, speed?
 */
export const ProWindow: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const src = str(props, "media") || str(props, "video") || str(props, "image");
  const w = L.width * 0.94;
  const h = Math.min(w / num(props, "aspect", 16 / 9), L.captionBand.top - 60 * L.u - (L.safe.top + 90 * L.u));
  const x = (L.width - w) / 2;
  // centre the window in the space above the caption band (a 16:9 window would otherwise hug the top)
  const areaTop = L.safe.top + 90 * L.u;
  const areaH = L.captionBand.top - 60 * L.u - areaTop;
  const y = areaTop + Math.max(0, (areaH - h) / 2.4);
  const reveal = interpolate(frame, [0, 10], [35, 100], { extrapolateRight: "clamp", easing: EASE_OUT });
  const p = springIn(frame, fps, 0, true);
  const lt = interpolate(frame, [8, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const inset = (props.inset && typeof props.inset === "object" ? props.inset : null) as Record<string, unknown> | null;
  const label = str(props, "label");
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<Bed src={src} />}>
      <div style={{ position: "absolute", left: x, top: y - 70 * L.u }}>
        <Sticker text={str(props, "kicker")} bg={theme.accent2} color="#fff" at={4} rotate={0} size={L.type.label} />
      </div>
      <div
        style={{
          position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 18 * L.u, overflow: "hidden",
          clipPath: `inset(0 ${100 - reveal}% 0 0 round ${18 * L.u}px)`,
          transform: `scale(${interpolate(p, [0, 1], [1.06, 1])})`,
          boxShadow: `0 ${30 * L.u}px ${70 * L.u}px rgba(0,0,0,0.65)`, border: `${4 * L.u}px solid rgba(255,255,255,0.85)`,
        }}
      >
        <Fill src={src} focusX={num(props, "focusX", 50)} focusY={num(props, "focusY", 45)} speed={num(props, "speed", 1)} push={0.08} startSec={num(props, "startSec", 0)} zoom={1} boxAspect={w / Math.max(1, h)} />
      </div>
      {label ? (
        <div style={{ position: "absolute", left: x + 24 * L.u, top: y + h - 130 * L.u, display: "flex", alignItems: "stretch", transform: `translateX(${interpolate(lt, [0, 1], [-L.width, 0])}px)` }}>
          <div style={{ width: 14 * L.u, background: theme.accent, borderRadius: 4 * L.u, marginRight: 14 * L.u }} />
          <div style={{ fontFamily: TELUGU_FONT_STACK, fontWeight: 900, fontSize: L.type.h2 * 0.7, lineHeight: 1.25, color: "#fff", background: "rgba(10,12,18,0.82)", padding: `${10 * L.u}px ${20 * L.u}px`, borderRadius: 8 * L.u, maxWidth: w - 40 * L.u }}>
            {label}
          </div>
        </div>
      ) : null}
      {inset ? (
        <Card src={str(inset, "media") || str(inset, "image")} x={L.width * 0.52} y={y + h * 0.42} w={L.width * 0.42} h={L.width * 0.42 * 0.8}
          from="right" at={Math.round(num(inset, "atSec", 1.0) * fps)} rotate={3} label={str(inset, "label")} accent={theme.accent} z={3} />
      ) : null}
    </ProScene>
  );
};

/**
 * pro_versus — split screen: side A slides down from the top, side B slides up from the bottom,
 * a VS badge pops in the middle. props: a{ media, label }, b{ media, label }, focusX?
 */
export const ProVersus: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const a = (props.a || props.left || {}) as Record<string, unknown>;
  const b = (props.b || props.right || {}) as Record<string, unknown>;
  const mid = L.height * 0.46;
  const pa = springIn(frame, fps, 0, true);
  const pb = springIn(frame, fps, 6, true);
  const vs = springIn(frame, fps, 12);
  const half = (side: Record<string, unknown>, isTop: boolean, p: number, color: string) => (
    <div style={{
      position: "absolute", left: 0, right: 0, top: isTop ? 0 : mid, height: isTop ? mid : L.height - mid, overflow: "hidden",
      transform: `translateY(${interpolate(p, [0, 1], [isTop ? -mid * 0.3 : (L.height - mid) * 0.3, 0])}px)`, opacity: interpolate(p, [0, 0.35], [0.4, 1], { extrapolateRight: "clamp" }),
      clipPath: isTop ? `polygon(0 0, 100% 0, 100% 92%, 0 100%)` : `polygon(0 8%, 100% 0, 100% 100%, 0 100%)`,
    }}>
      <Fill src={str(side, "media") || str(side, "image")} focusX={num(side, "focusX", 50)} focusY={num(side, "focusY", 50)} push={0.08} startSec={num(side, "startSec", 0)} zoom={num(side, "zoom", 1)} boxAspect={L.width / (isTop ? mid : L.height - mid)} />
      <AbsoluteFill style={{ background: isTop ? "linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0) 45%)" : "linear-gradient(0deg, rgba(0,0,0,0.75), rgba(0,0,0,0) 55%)" }} />
      <div style={{ position: "absolute", left: L.safe.left, top: isTop ? L.safe.top : 90 * L.u }}>
        <Sticker text={str(side, "label")} bg={color} color={color === theme.accent ? "#0B0E14" : "#fff"} at={isTop ? 8 : 14} rotate={isTop ? -2 : 2} />
      </div>
    </div>
  );
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<Bed src={str(a, "media") || str(a, "image")} />}>
      {half(a, true, pa, theme.accent2)}
      {half(b, false, pb, theme.accent)}
      <div style={{
        position: "absolute", left: L.width / 2 - 85 * L.u, top: mid - 85 * L.u, width: 170 * L.u, height: 170 * L.u, borderRadius: "50%",
        background: "#0B0E14", border: `${6 * L.u}px solid #fff`, display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'Noto Sans', sans-serif", fontWeight: 900, fontSize: 70 * L.u, color: "#fff",
        transform: `scale(${interpolate(vs, [0, 1], [0, 1])}) rotate(${interpolate(vs, [0, 1], [-90, 0])}deg)`,
        boxShadow: `0 0 ${50 * L.u}px rgba(0,0,0,0.8)`,
      }}>VS</div>
      {str(props, "prompt") ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: mid - 250 * L.u, textAlign: "center" }}>
          <Sticker text={str(props, "prompt")} bg="#FFFFFF" color="#0B0E14" at={Math.round(num(props, "promptAtSec", 1.2) * fps)} rotate={-1.5} />
        </div>
      ) : null}
    </ProScene>
  );
};

/**
 * pro_fullbleed — the footage fills the whole phone screen (wide clips are cropped on focusX),
 * with one small sticker. props: media, sticker?, kicker?, focusX?, focusY?, speed?, motion?
 */
export const ProFullbleed: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const L = useLayout();
  const src = str(props, "media") || str(props, "video") || str(props, "image");
  // a long scene shows its next picture (props.alts) instead of holding one shot: ~1.2-2 s per shot
  const all = [src, ...list(props, "alts").filter((x) => x && x !== src)];
  const loopTo = str(props, "loopTo"); // loop ending: the last shot is the video's first picture
  const n = Math.max(1, Math.min(all.length + (loopTo ? 1 : 0), Math.floor(L.durationInFrames / (1.2 * L.fps))));
  const shots = loopTo ? [...all.filter((x) => x !== loopTo).slice(0, n - 1), loopTo] : all;
  const per = Math.ceil(L.durationInFrames / n);
  const motion = str(props, "motion") as "push_in";
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe}
      background={<>
        {shots.slice(0, n).map((m, i) => (
          <Sequence key={i} from={i * per} durationInFrames={i === n - 1 ? L.durationInFrames - i * per : per} layout="none">
            <AbsoluteFill>
              <SmartMedia src={m} fit="cover" move={i === 0 && motion ? motion : undefined} shotFrames={per} focusX={num(props, "focusX", 50)} focusY={num(props, "focusY", 50)} speed={num(props, "speed", 1)} startSec={i === 0 ? num(props, "startSec", 0) : 0} darken={0.05} />
            </AbsoluteFill>
          </Sequence>
        ))}
        <Scrims top={0.45} bottom={0.5} /></>}>
      <div style={{ position: "absolute", left: L.safe.left, top: L.safe.top + 10 * L.u }}>
        <Sticker text={str(props, "kicker")} bg={theme.accent2} color="#fff" at={3} rotate={0} size={L.type.label} />
      </div>
      <Pop text={str(props, "sticker") || str(props, "label")} at={Math.round(num(props, "popAtSec", 0.2) * L.fps)} accent={theme.accent} />
    </ProScene>
  );
};

/**
 * pro_stat_card — footage fills the screen, a glass card with a counting number slides in from the side.
 * props: media, value, prefix?, suffix?, label, kicker?, from?("left"|"right"), cardPos?("low"|"high"|"center")
 * The card sits low (just above the caption band) by default so the footage behind it stays clear.
 */
export const ProStatCard: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const src = str(props, "media") || str(props, "image") || str(props, "bgImage");
  const from = str(props, "from") === "right" ? 1 : -1;
  const pos = str(props, "cardPos") || "low";
  const p = springIn(frame, fps, 3);
  const value = num(props, "value", 0);
  const count = interpolate(frame, [6, 6 + fps * 0.9], [0, value], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const shown = Number.isInteger(value) ? Math.round(count).toLocaleString("en-IN") : count.toFixed(1);
  const w = L.width * 0.8;
  // punch: when the number lands, the card kicks to 108% and shakes for a few frames
  const land = 6 + Math.round(fps * 0.9);
  const k = frame - land;
  void k;
  const punch = 1;
  const shake = 0;
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe}
      background={<><SmartMedia src={src} fit="cover" move="push_in" beats={beats} darken={0.1} focusX={num(props, "focusX", 50)} focusY={num(props, "focusY", 50)} startSec={num(props, "startSec", 0)} /><Scrims top={pos === "high" ? 0.4 : 0.15} bottom={pos === "low" ? 0.6 : 0.4} /></>}>
      <div style={{
        position: "absolute", left: (L.width - w) / 2, width: w,
        ...(pos === "high" ? { top: L.safe.top + 40 * L.u } : pos === "center" ? { top: L.height * 0.3 } : { bottom: L.height - L.captionBand.top + 30 * L.u }), padding: `${34 * L.u}px ${40 * L.u}px`, boxSizing: "border-box",
        background: "rgba(12,14,20,0.62)", backdropFilter: `blur(${18 * L.u}px)`, border: `${3 * L.u}px solid rgba(255,255,255,0.25)`, borderRadius: 26 * L.u,
        transform: `translateX(${interpolate(p, [0, 1], [from * L.width, 0]) + shake}px) rotate(${interpolate(p, [0, 1], [from * 8, from * -1.5])}deg) scale(${punch})`,
        boxShadow: `0 ${30 * L.u}px ${70 * L.u}px rgba(0,0,0,0.55)`,
      }}>
        <Sticker text={str(props, "kicker")} bg={theme.accent2} color="#fff" at={6} rotate={0} size={L.type.label} />
        <div style={{ fontFamily: "'Noto Sans', 'Noto Sans Telugu', sans-serif", fontWeight: 900, fontSize: L.type.display * 1.2, lineHeight: 1.05, color: theme.accent, marginTop: 14 * L.u, whiteSpace: "nowrap" }}>
          {str(props, "prefix")}{shown}
          <span style={{ fontSize: L.type.h2, color: "#fff", marginLeft: 12 * L.u }}>{str(props, "suffix")}</span>
        </div>
        <div style={{ fontFamily: TELUGU_FONT_STACK, fontWeight: 800, fontSize: L.type.body, lineHeight: 1.3, color: "rgba(255,255,255,0.92)", marginTop: 8 * L.u }}>
          {str(props, "label")}
        </div>
      </div>
    </ProScene>
  );
};




/**
 * pro_popout — the subject pops OUT of its own photo: the photo dims and softens, the cut-out
 * subject (same framing, from meta.cutouts with keepFrame) grows forward with a coloured glow.
 * props: image, cutout, sticker?, kicker?, glow? (css colour), popAtSec? (default 0.45)
 * If the cut-out is missing (rembg not installed), it falls back to a clean punch-in on the photo.
 */
export const ProPopout: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const image = str(props, "image") || str(props, "media");
  const cutout = str(props, "cutout");
  // a cut-out that fails to load (e.g. rembg output missing) is hidden; the photo gets a punch-in instead
  const [cutFailed, setCutFailed] = useState(false);
  const hasCut = !cutFailed && Boolean(cutout) && cutout !== image && /\.png$/i.test(cutout);
  const glow = str(props, "glow") || String(theme.accent ?? "#F5C518");
  const at = Math.round(num(props, "popAtSec", 0.45) * fps);
  const pop = spring({ frame: frame - at, fps, config: { damping: 12, mass: 0.8, stiffness: 140 } });
  const push = interpolate(frame, [0, L.durationInFrames], [1, 1.05]);
  const imgUrl = resolveAsset(image);
  const cutUrl = hasCut ? resolveAsset(cutout) : "";
  const box: React.CSSProperties = { position: "absolute", left: 0, right: 0, top: L.safe.top + 40 * L.u, bottom: L.height - L.captionBand.top + 40 * L.u };
  const fit: React.CSSProperties = { width: "100%", height: "100%", objectFit: "contain" };
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<Bed src={image} />}>
      <div style={{ ...box, transform: `scale(${push})` }}>
        {/* the photo itself, whole; it dims and softens as the subject pops */}
        <AbsoluteFill style={{ filter: hasCut ? `brightness(${interpolate(pop, [0, 1], [1, 0.42])}) blur(${interpolate(pop, [0, 1], [0, 5]) * L.u}px)` : undefined,
          transform: hasCut ? undefined : `scale(${interpolate(pop, [0, 1], [1, 1.06])})` }}>
          {imgUrl ? <Img src={imgUrl} style={fit} /> : null}
        </AbsoluteFill>
        {hasCut ? (
          <AbsoluteFill style={{
            transform: `scale(${interpolate(pop, [0, 1], [1, 1.12])}) translateY(${interpolate(pop, [0, 1], [0, -14]) * L.u}px)`,
            filter: `drop-shadow(0 0 ${3 * L.u * pop}px #fff) drop-shadow(0 0 ${18 * L.u * pop}px ${glow}) drop-shadow(0 0 ${46 * L.u * pop}px ${glow})`,
          }}>
            <Img src={cutUrl} style={fit} onError={() => setCutFailed(true)} />
          </AbsoluteFill>
        ) : null}
      </div>
      <div style={{ position: "absolute", left: L.safe.left, top: L.safe.top - 10 * L.u }}>
        <Sticker text={str(props, "kicker")} bg={theme.accent2} color="#fff" at={2} rotate={0} size={L.type.label} />
      </div>
      <Pop text={str(props, "sticker")} at={at + 4} top={L.captionBand.top - 260 * L.u} accent={theme.accent} />
    </ProScene>
  );
};
