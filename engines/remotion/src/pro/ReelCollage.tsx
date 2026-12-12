import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_IN_OUT, EASE_OUT } from "../core/motion";
import { useLayout } from "../core/layout";
import { isVideo, resolveAsset } from "../core/Media";
import { ProScene } from "../core/ProScene";
import { list, num, objs, ProTemplateProps, str } from "./shared";

/**
 * Viral documentary "reel collage" styles (docs/STUDIO_STYLES.md, round 5), rebuilt from
 * "I Made This Viral Reel Using ONLY Remotion & Claude Code" (MoSidd). Brand-free and generic:
 * pass your own photos / transparent PNG cut-outs.
 *
 *  - FilmLook: the shared aged-film engine (12 fps stepped time, gate weave, scan lines, grain,
 *    vignette, warm grade). Every reel template uses it; any pro_* scene can opt in with
 *    `props.filmLook: true` (wired in ProRouter).
 *  - pro_reel_portal       gold picture frame on a paper wall, camera flies through the frame
 *  - pro_reel_offer        red sunburst, props slide in inside dashed diamonds, slot-reel number, hero rises, invert flicker
 *  - pro_reel_clippings    newspaper clippings slam onto a dark wood desk
 *  - pro_reel_ground_punch 2.5D grounded parallax punch with a skewed cast shadow and hand-drawn underline
 *  - pro_reel_lamp         swinging pendulum lamp lights a dark photo, hold-keyframe flicker, oval-marked word
 */

const SERIF = "'Playfair Display', 'DM Serif Display', Georgia, 'Times New Roman', serif";
const SANS = "'Anton', 'Oswald', 'Bebas Neue', 'Noto Sans', Impact, sans-serif";

/** Posterize time: the frame rounded down to a `stepFps` grid (stop-motion feel). */
export const stepped = (frame: number, fps: number, stepFps = 12): number => {
  const step = Math.max(1, Math.round(fps / stepFps));
  return Math.floor(frame / step) * step;
};

/** Deterministic pseudo-random in [-1, 1]. */
const rnd = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

/** Cut-out "boil": tiny rotation / offset that changes on an 8 fps grid. */
const boil = (frame: number, fps: number, seed: number, amount = 1): string => {
  const t = Math.floor(frame / Math.max(1, Math.round(fps / 8)));
  return `translate(${rnd(t + seed) * 1.6 * amount}px, ${rnd(t + seed * 3.1) * 1.6 * amount}px) rotate(${rnd(t * 1.7 + seed) * 0.6 * amount}deg)`;
};

const GRADES: Record<string, string> = {
  base: "saturate(0.86) contrast(1.08) sepia(0.16) brightness(0.95)",
  sombre: "saturate(0.62) contrast(1.12) sepia(0.06) brightness(0.94)",
  warm: "saturate(0.95) contrast(1.06) sepia(0.22) brightness(0.98)",
  none: "none",
};

/** The shared aged-film wrapper. */
export const FilmLook: React.FC<{ grade?: string; weave?: boolean; children: React.ReactNode }> = ({
  grade = "base",
  weave = true,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = Math.floor(frame / Math.max(1, Math.round(fps / 12)));
  const wx = weave ? rnd(t * 0.91) * 2.5 : 0;
  const wy = weave ? rnd(t * 1.37 + 9) * 2.5 : 0;
  const filter = GRADES[grade] ?? grade;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${wx}px, ${wy}px) scale(1.012)`, filter }}>{children}</AbsoluteFill>
      {/* grain (procedural, re-seeded on the 12 fps grid) */}
      <AbsoluteFill style={{ opacity: 0.22, mixBlendMode: "multiply", pointerEvents: "none" }}>
        <svg width="100%" height="100%">
          <filter id={`reelgrain${t % 6}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={t % 6} />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="1" />
            </feComponentTransfer>
          </filter>
          <rect width="100%" height="100%" filter={`url(#reelgrain${t % 6})`} />
        </svg>
      </AbsoluteFill>
      {/* vertical scan lines */}
      <AbsoluteFill
        style={{
          opacity: 0.16,
          pointerEvents: "none",
          backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,1) 0px, rgba(0,0,0,1) 1.6px, transparent 1.6px, transparent 8px)",
          filter: "blur(0.7px)",
        }}
      />
      {/* vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: "radial-gradient(92% 82% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

const useFilm = (props: Record<string, unknown>, grade: string) => ({
  on: props.film !== false,
  grade: str(props, "grade", grade),
});

const Wrap: React.FC<{ props: Record<string, unknown>; grade: string; children: React.ReactNode }> = ({ props, grade, children }) => {
  const f = useFilm(props, grade);
  return f.on ? <FilmLook grade={f.grade}>{children}</FilmLook> : <AbsoluteFill>{children}</AbsoluteFill>;
};

const Media: React.FC<{ src: string; style?: React.CSSProperties; fit?: "cover" | "contain" }> = ({ src, style, fit = "cover" }) => {
  const url = resolveAsset(src);
  if (!url) return null;
  const s: React.CSSProperties = { width: "100%", height: "100%", objectFit: fit, ...style };
  return isVideo(src) ? <OffthreadVideo src={url} muted style={s} /> : <Img src={url} style={s} />;
};

/** Serif-italic caption line with optional marker highlight words. */
const SerifLine: React.FC<{
  text: string;
  size: number;
  color?: string;
  highlight?: string[];
  mark?: "oval" | "underline" | "none";
  markP?: number;
  accent?: string;
  style?: React.CSSProperties;
}> = ({ text, size, color = "#F2F2F2", highlight = [], mark = "none", markP = 1, accent = "#E6B830", style }) => {
  const words = text.split(" ");
  const hl = new Set(highlight.map((w) => w.toLowerCase()));
  return (
    <div
      style={{
        fontFamily: SERIF,
        fontStyle: "italic",
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.05,
        color,
        textShadow: "0 4px 18px rgba(0,0,0,0.55)",
        ...style,
      }}
    >
      {words.map((w, i) => {
        const on = hl.has(w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""));
        return (
          <span key={i} style={{ position: "relative", display: "inline-block", marginRight: "0.25em" }}>
            {on && mark === "oval" ? (
              <svg
                viewBox="0 0 100 50"
                preserveAspectRatio="none"
                style={{ position: "absolute", left: "-14%", top: "-12%", width: "128%", height: "124%", overflow: "visible" }}
              >
                <ellipse
                  cx="50"
                  cy="25"
                  rx="48"
                  ry="22"
                  fill="none"
                  stroke={accent}
                  strokeWidth={4}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - markP}
                  transform="rotate(-4 50 25)"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            ) : null}
            {on && mark === "underline" ? (
              <svg viewBox="0 0 100 10" preserveAspectRatio="none" style={{ position: "absolute", left: 0, bottom: "-0.12em", width: "100%", height: "0.22em", overflow: "visible" }}>
                <path
                  d="M2 6 C 25 2, 55 9, 98 4"
                  fill="none"
                  stroke={accent}
                  strokeWidth={6}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - markP}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            ) : null}
            <span style={{ position: "relative", color: on && mark === "none" ? accent : color }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

type Cap = { text: string; atSec: number; highlight: string[] };
const caps = (props: Record<string, unknown>, key: string, startSec: number, gap: number): Cap[] =>
  objs(props, key).length
    ? objs(props, key).map((c, i) => ({ text: str(c, "text"), atSec: num(c, "atSec", startSec + i * gap), highlight: list(c, "highlight") }))
    : list(props, key).map((t, i) => ({ text: t, atSec: startSec + i * gap, highlight: [] }));

/* ------------------------------------------------------------------ */
/* 1. pro_reel_portal                                                  */
/* ------------------------------------------------------------------ */
export const ProReelPortal: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const f = stepped(frame, fps);
  const image = str(props, "image");
  const bg = str(props, "bg") || image;
  const zoomAt = num(props, "zoomAtSec", 0.8) * fps;
  const zoomLen = Math.max(1, num(props, "zoomSec", 1.3) * fps);
  const z = interpolate(f, [zoomAt, zoomAt + zoomLen], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IN_OUT });
  const frameW = L.width * 0.62;
  const frameH = frameW * 1.28;
  const cx = L.width / 2;
  const cy = L.height * 0.42;
  // fly-through: the wall scales until the frame opening covers the viewport
  const cover = Math.max(L.width / (frameW * 0.82), L.height / (frameH * 0.84)) * 1.08;
  const wallScale = interpolate(z, [0, 1], [1, cover]);
  const wallOpacity = interpolate(z, [0.75, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const inner = interpolate(z, [0, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const drift = (f / fps) * 18 * L.u;
  const plaque = str(props, "plaque");
  const list_ = caps(props, "captions", num(props, "zoomAtSec", 0.8) + num(props, "zoomSec", 1.3) * 0.6, 0.7);
  const wall = str(props, "wall", "#DAD6CD");
  return (
    <ProScene
      theme={theme}
      move="none"
      beats={beats}
      debugSafe={debugSafe}
      background={
        <Wrap props={props} grade="base">
          {/* the scene behind the frame (revealed by the fly-through) */}
          <AbsoluteFill style={{ background: "#8DB8D8" }}>
            {bg ? (
              <div style={{ position: "absolute", inset: 0, transform: `scale(${interpolate(z, [0, 1], [1.25, 1.04])})` }}>
                <Media src={bg} style={{ filter: `grayscale(${inner}) contrast(1.05)` }} />
              </div>
            ) : (
              <>
                <div style={{ position: "absolute", left: -200 * L.u + drift, top: L.height * 0.12, width: 420 * L.u, height: 120 * L.u, borderRadius: 999, background: "rgba(255,255,255,0.85)", filter: "blur(6px)" }} />
                <div style={{ position: "absolute", right: -160 * L.u + drift * 0.6, top: L.height * 0.24, width: 360 * L.u, height: 100 * L.u, borderRadius: 999, background: "rgba(255,255,255,0.75)", filter: "blur(6px)" }} />
              </>
            )}
          </AbsoluteFill>
          {/* paper wall with a hole where the frame is */}
          <AbsoluteFill style={{ transformOrigin: `${cx}px ${cy}px`, transform: `scale(${wallScale})`, opacity: wallOpacity }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `radial-gradient(120% 90% at 30% 20%, rgba(255,255,255,0.35), rgba(0,0,0,0.12)), ${wall}`,
                clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 ${cy - frameH * 0.42}px, ${cx - frameW * 0.41}px ${cy - frameH * 0.42}px, ${cx - frameW * 0.41}px ${cy + frameH * 0.42}px, ${cx + frameW * 0.41}px ${cy + frameH * 0.42}px, ${cx + frameW * 0.41}px ${cy - frameH * 0.42}px, 0 ${cy - frameH * 0.42}px)`,
              }}
            >
              <AbsoluteFill
                style={{
                  opacity: 0.35,
                  mixBlendMode: "multiply",
                  backgroundImage:
                    "repeating-linear-gradient(17deg, rgba(0,0,0,0.05) 0 2px, transparent 2px 40px), repeating-linear-gradient(-31deg, rgba(0,0,0,0.04) 0 3px, transparent 3px 70px)",
                }}
              />
            </div>
            {/* inner portrait (sits in the opening until the camera passes through) */}
            {image && image !== bg ? (
              <div
                style={{
                  position: "absolute",
                  left: cx - frameW * 0.41,
                  top: cy - frameH * 0.42,
                  width: frameW * 0.82,
                  height: frameH * 0.84,
                  overflow: "hidden",
                  opacity: inner,
                }}
              >
                <Media src={image} style={{ filter: "grayscale(1) contrast(1.1)" }} />
              </div>
            ) : null}
            {/* ornate gold frame */}
            <div
              style={{
                position: "absolute",
                left: cx - frameW / 2,
                top: cy - frameH / 2,
                width: frameW,
                height: frameH,
                boxSizing: "border-box",
                border: `${frameW * 0.09}px solid transparent`,
                borderImage: "linear-gradient(135deg, #F3D27A, #B88A3B 30%, #8C621D 55%, #E9C46A 75%, #7A5418) 1",
                boxShadow: "0 30px 60px rgba(0,0,0,0.45), inset 0 0 0 6px rgba(60,40,10,0.6), inset 0 0 40px rgba(0,0,0,0.6)",
                transform: boil(frame, fps, 3, 0.6),
              }}
            />
            {plaque ? (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: cy + frameH / 2 + 34 * L.u,
                  textAlign: "center",
                  fontFamily: SERIF,
                  fontStyle: "italic",
                  fontSize: L.type.h2,
                  color: "#3A3832",
                }}
              >
                {plaque}
              </div>
            ) : null}
          </AbsoluteFill>
          {/* captions after the fly-through */}
          {list_.map((c, i) => {
            const at = c.atSec * fps;
            const next = list_[i + 1] ? list_[i + 1].atSec * fps : Infinity;
            if (f < at || f >= next) return null;
            const p = spring({ frame: f - at, fps, config: { damping: 18, stiffness: 160 } });
            return (
              <div key={i} style={{ position: "absolute", left: L.safe.left, width: L.safe.right - L.safe.left, top: L.height * 0.62, textAlign: "center", opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
                <SerifLine text={c.text} size={L.type.h1} highlight={c.highlight} accent={theme.accent} />
              </div>
            );
          })}
        </Wrap>
      }
    >
      <></>
    </ProScene>
  );
};

/* ------------------------------------------------------------------ */
/* 2. pro_reel_offer                                                   */
/* ------------------------------------------------------------------ */
export const ProReelOffer: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const f = stepped(frame, fps);
  const left = (props.left && typeof props.left === "object" ? props.left : {}) as Record<string, unknown>;
  const right = (props.right && typeof props.right === "object" ? props.right : {}) as Record<string, unknown>;
  const counterAt = num(props, "counterAtSec", 1.7) * fps;
  const flickerAt = num(props, "flickerAtSec", -1) * fps;
  const beat2 = f >= counterAt;
  const sunRot = (f / fps) * 6;
  const sun = (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #A01218 0%, #7C0D12 45%, #58080C 100%)" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "45%",
          width: L.height * 1.6,
          height: L.height * 1.6,
          marginLeft: -L.height * 0.8,
          marginTop: -L.height * 0.8,
          opacity: 0.18,
          transform: `rotate(${sunRot}deg)`,
          background: "repeating-conic-gradient(from 0deg, rgba(255,210,180,0.9) 0deg 4deg, transparent 4deg 15deg)",
          maskImage: "radial-gradient(circle, black 10%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(circle, black 10%, transparent 70%)",
        }}
      />
    </AbsoluteFill>
  );

  const Diamond: React.FC<{ side: "left" | "right"; at: number; o: Record<string, unknown>; seed: number }> = ({ side, at, o, seed }) => {
    const p = spring({ frame: f - at, fps, config: { damping: 15, stiffness: 120 } });
    const size = L.width * 0.46;
    const x = side === "left" ? interpolate(p, [0, 1], [-size, L.width * 0.06]) : interpolate(p, [0, 1], [L.width, L.width * 0.48]);
    const y = side === "left" ? L.height * 0.26 : L.height * 0.44;
    const draw = interpolate(f - at, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const img = str(o, "image");
    return (
      <div style={{ position: "absolute", left: x, top: y, width: size, height: size, transform: boil(frame, fps, seed, 1.2) }}>
        <svg width={size} height={size} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <rect
            x={size * 0.15}
            y={size * 0.15}
            width={size * 0.7}
            height={size * 0.7}
            fill="none"
            stroke="rgba(255,240,230,0.85)"
            strokeWidth={3}
            strokeDasharray="14 10"
            transform={`rotate(45 ${size / 2} ${size / 2})`}
            pathLength={100}
            style={{ strokeDashoffset: (1 - draw) * 100 }}
          />
        </svg>
        {img ? (
          <div style={{ position: "absolute", inset: size * 0.12 }}>
            <Media src={img} fit="contain" style={{ filter: "grayscale(1) contrast(1.15) drop-shadow(0 14px 18px rgba(0,0,0,0.5))" }} />
          </div>
        ) : null}
        {str(o, "label") ? (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: -L.type.label * 0.6, textAlign: "center", fontFamily: SANS, fontSize: L.type.h2 * 0.7, color: "#fff", letterSpacing: "0.02em" }}>
            {str(o, "label")}
          </div>
        ) : null}
      </div>
    );
  };

  // slot reel: spins through decoy words, slams on the real unit
  const reel = list(props, "reel").length ? list(props, "reel") : ["BILLION", "DOLLARS", "TRILLION"];
  const unit = str(props, "unit", "MILLION");
  const spinLen = Math.round(0.35 * fps);
  const spinIdx = Math.floor((f - counterAt) / 2);
  const reelWord = f - counterAt < spinLen ? reel[((spinIdx % reel.length) + reel.length) % reel.length] : unit;
  const slam = spring({ frame: f - counterAt - spinLen, fps, config: { damping: 9, stiffness: 220 } });
  const heroAt = counterAt + spinLen + 2;
  const heroP = spring({ frame: f - heroAt, fps, config: { damping: 13, stiffness: 110 } });
  const punch = interpolate(f, [heroAt + 12, heroAt + 32], [1, 1.09], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const sway = Math.sin(frame / 14) * 0.8;
  const hero = str(props, "hero");
  const smoke = str(props, "smoke");
  const invert = flickerAt >= 0 && frame >= flickerAt && frame < flickerAt + 3;
  const mono = flickerAt >= 0 && frame >= flickerAt + 3;
  const caption = str(props, "caption");

  return (
    <ProScene
      theme={theme}
      move="none"
      beats={beats}
      debugSafe={debugSafe}
      background={
        <Wrap props={props} grade="base">
          <AbsoluteFill style={{ filter: invert ? "invert(1) hue-rotate(180deg)" : mono ? "grayscale(1) contrast(1.2)" : undefined }}>
            {sun}
            {!beat2 ? (
              <>
                <Diamond side="left" at={num(left, "atSec", 0.3) * fps} o={left} seed={11} />
                <Diamond side="right" at={num(right, "atSec", 0.8) * fps} o={right} seed={23} />
                {str(props, "word") ? (
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: L.height * 0.76,
                      textAlign: "center",
                      fontFamily: SANS,
                      fontSize: L.type.display * 1.25,
                      color: "#FFFFFF",
                      textShadow: "0 8px 0 #4A070A",
                      transform: `scale(${spring({ frame: f - 1.1 * fps, fps, config: { damping: 10, stiffness: 200 } })})`,
                    }}
                  >
                    {str(props, "word")}
                  </div>
                ) : null}
              </>
            ) : (
              <>
                <div style={{ position: "absolute", left: 0, right: 0, top: L.height * 0.14, textAlign: "center", fontFamily: SANS, color: "#fff", lineHeight: 0.9 }}>
                  <div style={{ fontSize: L.type.display * 1.6 }}>{str(props, "value", "50")}</div>
                  <div
                    style={{
                      fontSize: L.type.display * 1.05,
                      transform: `scale(${f - counterAt < spinLen ? 1 : interpolate(slam, [0, 1], [1.35, 1])})`,
                      filter: f - counterAt < spinLen ? "blur(2px)" : undefined,
                      opacity: f - counterAt < spinLen ? 0.75 : 1,
                    }}
                  >
                    {reelWord}
                  </div>
                </div>
                {hero ? (
                  <div
                    style={{
                      position: "absolute",
                      left: L.width * 0.08,
                      right: L.width * 0.08,
                      bottom: 0,
                      height: L.height * 0.58,
                      transformOrigin: "50% 100%",
                      transform: `translateY(${(1 - heroP) * L.height * 0.5}px) scale(${punch}) rotate(${sway}deg)`,
                    }}
                  >
                    <Media src={hero} fit="contain" style={{ objectPosition: "50% 100%", filter: "grayscale(1) contrast(1.15)" }} />
                    {smoke ? (
                      <div
                        style={{
                          position: "absolute",
                          left: `${num(props, "smokeX", 0.62) * 100}%`,
                          top: `${num(props, "smokeY", 0.38) * 100}%`,
                          width: "70%",
                          height: "90%",
                          transform: "translate(-50%, -100%)",
                          mixBlendMode: "screen",
                          maskImage: "linear-gradient(to top, black 60%, transparent)",
                          WebkitMaskImage: "linear-gradient(to top, black 60%, transparent)",
                        }}
                      >
                        <Media src={smoke} style={{ filter: "grayscale(1) contrast(1.6) brightness(0.9)" }} />
                      </div>
                    ) : null}
                    {mono ? (
                      <>
                        {[0.43, 0.55].map((x, i) => (
                          <div
                            key={i}
                            style={{
                              position: "absolute",
                              left: `${x * 100}%`,
                              top: `${num(props, "eyesY", 0.2) * 100}%`,
                              width: 18 * L.u,
                              height: 18 * L.u,
                              borderRadius: 999,
                              background: "#FF2A1A",
                              boxShadow: `0 0 ${30 * L.u}px ${12 * L.u}px rgba(255,42,26,0.7)`,
                            }}
                          />
                        ))}
                      </>
                    ) : null}
                  </div>
                ) : null}
                {caption ? (
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: L.height * 0.72,
                      textAlign: "center",
                      opacity: heroP,
                    }}
                  >
                    <span style={{ display: "inline-block", padding: `${8 * L.u}px ${22 * L.u}px`, background: "#E8A825", color: "#1A1208", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: L.type.h2 }}>
                      {caption}
                    </span>
                  </div>
                ) : null}
              </>
            )}
          </AbsoluteFill>
        </Wrap>
      }
    >
      <></>
    </ProScene>
  );
};

/* ------------------------------------------------------------------ */
/* 3. pro_reel_clippings                                               */
/* ------------------------------------------------------------------ */
export const ProReelClippings: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const f = stepped(frame, fps);
  const items = objs(props, "clippings").length
    ? objs(props, "clippings")
    : [{ headline: "NO STORES" }, { headline: "CUSTOMER FIRST" }];
  const gap = num(props, "gapSec", 0.45) * fps;
  const startAt = num(props, "atSec", 0.2) * fps;
  const caption = str(props, "caption");
  const lastAt = startAt + gap * items.length;
  return (
    <ProScene
      theme={theme}
      move="none"
      beats={beats}
      debugSafe={debugSafe}
      background={
        <Wrap props={props} grade="warm">
          {/* dark wood desk */}
          <AbsoluteFill
            style={{
              background:
                "repeating-linear-gradient(92deg, rgba(0,0,0,0.18) 0 3px, transparent 3px 22px), repeating-linear-gradient(88deg, rgba(255,200,140,0.05) 0 1px, transparent 1px 9px), linear-gradient(180deg, #2B1E14, #1E150F)",
            }}
          />
          {items.map((c, i) => {
            const at = startAt + i * gap;
            if (f < at) return null;
            const p = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 260, mass: 0.7 } });
            const rot = num(c, "rotate", (i % 2 ? 1 : -1) * (4 + (i % 3) * 3));
            const yPos = num(c, "y", 0.18 + (i * 0.6) / Math.max(1, items.length));
            const xOff = (i % 2 ? 1 : -1) * L.width * 0.05;
            const img = str(c, "image");
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: L.width * 0.09 + xOff,
                  width: L.width * 0.82,
                  top: L.height * yPos,
                  transform: `scale(${interpolate(p, [0, 1], [1.7, 1])}) rotate(${rot}deg) ${boil(frame, fps, 40 + i, 0.6)}`,
                  opacity: Math.min(1, p * 2),
                  background: "#DED5C3",
                  boxShadow: "0 24px 40px rgba(0,0,0,0.55)",
                  padding: `${22 * L.u}px ${26 * L.u}px`,
                  color: "#1A1815",
                }}
              >
                <div style={{ fontFamily: SERIF, fontSize: L.type.label * 0.75, letterSpacing: "0.12em", borderBottom: "2px solid #1A1815", paddingBottom: 6 * L.u, marginBottom: 10 * L.u, display: "flex", justifyContent: "space-between" }}>
                  <span>{str(c, "paper", "THE DAILY RECORD")}</span>
                  <span>{str(c, "date")}</span>
                </div>
                <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: L.type.h1, lineHeight: 0.95, textTransform: "uppercase" }}>{str(c, "headline")}</div>
                {img ? (
                  <div style={{ marginTop: 12 * L.u, height: L.width * 0.36, overflow: "hidden" }}>
                    <Media src={img} style={{ filter: "grayscale(1) contrast(1.25)" }} />
                  </div>
                ) : (
                  <div style={{ marginTop: 12 * L.u, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 * L.u }}>
                    {[0, 1, 2].map((k) => (
                      <div key={k}>
                        {[0, 1, 2, 3].map((r) => (
                          <div key={r} style={{ height: 6 * L.u, marginBottom: 6 * L.u, background: "rgba(26,24,21,0.35)", width: `${70 + ((k + r) % 3) * 12}%` }} />
                        ))}
                      </div>
                    ))}
                  </div>
                )}
                {str(c, "sub") ? <div style={{ marginTop: 10 * L.u, fontFamily: SERIF, fontStyle: "italic", fontSize: L.type.label }}>{str(c, "sub")}</div> : null}
              </div>
            );
          })}
          {caption && f >= lastAt ? (
            <div style={{ position: "absolute", left: L.safe.left, width: L.safe.right - L.safe.left, top: L.height * 0.78, textAlign: "center" }}>
              <SerifLine text={caption} size={L.type.h1 * 0.85} highlight={list(props, "highlight")} mark="underline" markP={interpolate(f - lastAt, [4, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} accent={theme.accent} />
            </div>
          ) : null}
        </Wrap>
      }
    >
      <></>
    </ProScene>
  );
};

/* ------------------------------------------------------------------ */
/* 4. pro_reel_ground_punch                                            */
/* ------------------------------------------------------------------ */
export const ProReelGroundPunch: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const f = stepped(frame, fps);
  const intro = (props.intro && typeof props.intro === "object" ? props.intro : null) as Record<string, unknown> | null;
  const introLen = intro ? num(intro, "sec", 0.8) * fps : 0;
  const g = f - introLen;
  const bg = str(props, "bg");
  const person = str(props, "person");
  const feetX = num(props, "feetX", 0.62) * L.width;
  const feetY = num(props, "feetY", 0.88) * L.height;
  const bgScale = interpolate(g, [8, 80], [1, 1.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const pScale = interpolate(g, [0, 58], [1, num(props, "punch", 1.7)], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const lines = list(props, "lines");
  const rightText = str(props, "right");
  const slideAt = num(props, "slideAtSec", rightText ? 1.9 : 999) * fps;
  const slide = interpolate(g, [slideAt, slideAt + 8], [0, -235 * L.u], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IN_OUT });
  const sliding = g >= slideAt && g < slideAt + 8;
  const leftFade = interpolate(g, [slideAt, slideAt + 8], [1, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ulP = interpolate(g, [slideAt + 10, slideAt + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const icon = str(props, "icon");
  const iconAfter = num(props, "iconAfter", 1);
  const personH = L.height * num(props, "personHeight", 0.62);

  if (intro && f < introLen) {
    const p = spring({ frame: f, fps, config: { damping: 12, stiffness: 140 } });
    const glow = 0.6 + 0.4 * Math.sin(frame / 3);
    return (
      <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={
        <Wrap props={props} grade="none">
          <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 46%, #2A0606 0%, #080202 60%)", alignItems: "center", justifyContent: "center" }}>
            <div style={{ transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`, filter: `drop-shadow(0 0 ${40 * glow * L.u}px ${str(intro, "color", "#E50914")})` }}>
              {str(intro, "image") ? (
                <div style={{ width: L.width * 0.5, height: L.width * 0.5 }}>
                  <Media src={str(intro, "image")} fit="contain" />
                </div>
              ) : (
                <div style={{ fontFamily: SANS, fontSize: L.type.display * 2.2, color: str(intro, "color", "#E50914") }}>{str(intro, "text", "N")}</div>
              )}
            </div>
          </AbsoluteFill>
        </Wrap>
      }>
        <></>
      </ProScene>
    );
  }

  return (
    <ProScene
      theme={theme}
      move="none"
      beats={beats}
      debugSafe={debugSafe}
      background={
        <Wrap props={props} grade={rightText ? "sombre" : "base"}>
          <AbsoluteFill style={{ transform: `scale(${bgScale})`, background: "#1E1E1E" }}>
            {bg ? <Media src={bg} style={{ filter: "brightness(0.55) saturate(0.7)" }} /> : null}
          </AbsoluteFill>
          {/* person anchored at the feet + self-cast skewed shadow */}
          {person ? (
            <div style={{ position: "absolute", left: feetX + slide, top: feetY, width: 0, height: 0 }}>
              <div
                style={{
                  position: "absolute",
                  left: -personH * 0.3,
                  top: 0,
                  width: personH * 0.6,
                  height: personH,
                  transformOrigin: "50% 0%",
                  transform: `scale(${pScale}) scaleY(-0.55) skewX(-53deg)`,
                  filter: "brightness(0) blur(7px)",
                  opacity: 0.55,
                }}
              >
                <Media src={person} fit="contain" style={{ objectPosition: "50% 100%" }} />
              </div>
              <div
                style={{
                  position: "absolute",
                  left: -personH * 0.3,
                  top: -personH,
                  width: personH * 0.6,
                  height: personH,
                  transformOrigin: "50% 100%",
                  transform: `scale(${pScale}) ${boil(frame, fps, 71, 0.5)}`,
                  filter: sliding ? "blur(6px)" : undefined,
                }}
              >
                <Media src={person} fit="contain" style={{ objectPosition: "50% 100%" }} />
              </div>
            </div>
          ) : null}
          {/* left stack, one line every ~6 frames */}
          <div style={{ position: "absolute", left: L.safe.left, top: L.height * 0.2, width: L.width * 0.5, opacity: leftFade }}>
            {lines.map((t, i) => {
              const at = 6 + i * 6;
              if (g < at) return null;
              const p = interpolate(g - at, [0, 4], [0, 1], { extrapolateRight: "clamp" });
              return (
                <React.Fragment key={i}>
                  <div style={{ opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
                    <SerifLine text={t} size={/^\d/.test(t) ? L.type.display * 1.1 : L.type.h1} />
                  </div>
                  {icon && i + 1 === iconAfter ? (
                    <div style={{ width: L.width * 0.22, height: L.width * 0.22, margin: `${8 * L.u}px 0`, transform: `rotate(-8deg) ${boil(frame, fps, 88, 1)}` }}>
                      <Media src={icon} fit="contain" />
                    </div>
                  ) : null}
                </React.Fragment>
              );
            })}
          </div>
          {/* right reveal with the hand-drawn underline + focus vignette */}
          {rightText && g >= slideAt + 6 ? (
            <>
              <AbsoluteFill style={{ background: "radial-gradient(60% 30% at 72% 46%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.45) 100%)", opacity: ulP }} />
              <div style={{ position: "absolute", right: L.width - L.safe.right, top: L.height * 0.36, width: L.width * 0.56, textAlign: "right" }}>
                <SerifLine text={rightText} size={L.type.h1 * 0.88} highlight={list(props, "underline").length ? list(props, "underline") : rightText.split(" ")} mark="underline" markP={ulP} accent={str(props, "underlineColor", "#E6B830")} />
              </div>
            </>
          ) : null}
        </Wrap>
      }
    >
      <></>
    </ProScene>
  );
};

/* ------------------------------------------------------------------ */
/* 5. pro_reel_lamp                                                    */
/* ------------------------------------------------------------------ */
export const ProReelLamp: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const f = stepped(frame, fps);
  const image = str(props, "image");
  const swing = Math.sin((frame / fps) * Math.PI * 2 * num(props, "swingHz", 0.45)) * num(props, "swingDeg", 14);
  const lampX = num(props, "lampX", 0.5) * L.width;
  const lampY = num(props, "lampY", 0.16) * L.height;
  const cord = lampY;
  const rad = (swing * Math.PI) / 180;
  const bulbX = lampX + Math.sin(rad) * cord * 0.4;
  const bulbY = lampY + (Math.cos(rad) - 1) * cord * 0.4;
  const flick = (props.flicker && typeof props.flicker === "object" ? props.flicker : null) as Record<string, unknown> | null;
  // hold-keyframe blink pattern (instant on/off, no fades)
  const pattern = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 1];
  const flickOn = flick ? pattern[Math.floor(frame / 2) % pattern.length] === 1 && frame >= num(flick, "atSec", 0.6) * fps : false;
  const lines = caps(props, "lines", 0.3, 0.35);
  const markAt = num(props, "markAtSec", 1.2) * fps;
  const markP = interpolate(f, [markAt, markAt + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <ProScene
      theme={theme}
      move="none"
      beats={beats}
      debugSafe={debugSafe}
      background={
        <Wrap props={props} grade="warm">
          <AbsoluteFill style={{ background: "#1D1813" }}>
            {image ? <Media src={image} style={{ filter: "brightness(0.42) saturate(0.85)" }} /> : null}
          </AbsoluteFill>
          {/* code-drawn light: cone + pool + ambient, all following the swing */}
          <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
            <div
              style={{
                position: "absolute",
                left: bulbX - L.width * 0.6,
                top: bulbY,
                width: L.width * 1.2,
                height: L.height * 0.9,
                transformOrigin: "50% 0%",
                transform: `rotate(${-swing}deg)`,
                background: "linear-gradient(180deg, rgba(232,197,135,0.55), rgba(232,197,135,0.12) 70%, transparent)",
                clipPath: "polygon(46% 0, 54% 0, 100% 100%, 0 100%)",
                filter: "blur(18px)",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `radial-gradient(45% 30% at ${(bulbX / L.width) * 100 + swing * -1.2}% 62%, rgba(232,197,135,0.45), transparent 70%)`,
              }}
            />
            <div style={{ position: "absolute", inset: 0, background: `radial-gradient(70% 50% at ${(bulbX / L.width) * 100}% ${(bulbY / L.height) * 100}%, rgba(232,197,135,0.18), transparent 70%)` }} />
          </AbsoluteFill>
          {/* flicker region: duplicate of the photo, recoloured chartreuse, clipped to a box */}
          {flick && image && flickOn ? (
            <AbsoluteFill
              style={{
                clipPath: `inset(${num(flick, "y", 0.7) * 100}% ${(1 - num(flick, "x", 0.2) - num(flick, "w", 0.6)) * 100}% ${(1 - num(flick, "y", 0.7) - num(flick, "h", 0.2)) * 100}% ${num(flick, "x", 0.2) * 100}%)`,
              }}
            >
              <Media src={image} style={{ filter: "sepia(1) saturate(5) hue-rotate(18deg) brightness(1.1)" }} />
            </AbsoluteFill>
          ) : null}
          {/* lamp: cord + shade + bulb glow */}
          <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0 }}>
            <line x1={lampX} y1={0} x2={bulbX} y2={bulbY} stroke="#111" strokeWidth={4 * L.u} />
            <g transform={`translate(${bulbX} ${bulbY}) rotate(${-swing})`}>
              <path d={`M ${-70 * L.u} ${60 * L.u} L ${-26 * L.u} 0 L ${26 * L.u} 0 L ${70 * L.u} ${60 * L.u} Z`} fill="#2A2420" stroke="#5A4A3A" strokeWidth={2} />
              <ellipse cx={0} cy={60 * L.u} rx={30 * L.u} ry={12 * L.u} fill="#FFE7B0" style={{ filter: `drop-shadow(0 0 ${40 * L.u}px #FFD27A)` }} />
            </g>
          </svg>
          {/* headline */}
          <div style={{ position: "absolute", left: L.safe.left, width: L.safe.right - L.safe.left, top: L.height * 0.3, textAlign: "center" }}>
            {lines.map((c, i) => {
              const at = c.atSec * fps;
              if (f < at) return null;
              const p = spring({ frame: f - at, fps, config: { damping: 16, stiffness: 170 } });
              return (
                <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
                  <SerifLine text={c.text} size={L.type.h1 * 1.05} highlight={c.highlight.length ? c.highlight : list(props, "highlight")} mark="oval" markP={markP} accent={str(props, "markColor", "#D9D026")} />
                </div>
              );
            })}
          </div>
        </Wrap>
      }
    >
      <></>
    </ProScene>
  );
};

export const REEL_TEMPLATES: Record<string, React.FC<ProTemplateProps>> = {
  pro_reel_portal: ProReelPortal,
  pro_reel_offer: ProReelOffer,
  pro_reel_clippings: ProReelClippings,
  pro_reel_ground_punch: ProReelGroundPunch,
  pro_reel_lamp: ProReelLamp,
};
