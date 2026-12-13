import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_IN_OUT, EASE_OUT } from "../core/motion";
import { useLayout } from "../core/layout";
import { isVideo, resolveAsset } from "../core/Media";
import { ProScene } from "../core/ProScene";
import { num, objs, ProTemplateProps, str } from "./shared";

const DISPLAY = "'Anton', 'Oswald', 'Noto Sans', Impact, sans-serif";
const SANS = "'Noto Sans', system-ui, sans-serif";

const MediaEl: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => {
  const url = resolveAsset(src);
  if (!url) return null;
  const s: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", ...style };
  return isVideo(src) ? <OffthreadVideo src={url} muted style={s} /> : <Img src={url} style={s} />;
};

/* ------------------------------------------------------------------ */
/* 1. pro_bento_grid — Apple/Cleo-Abram glassmorphism spec dashboard  */
/* ------------------------------------------------------------------ */
export const ProBentoGrid: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const L = useLayout();
  const dark = props.dark !== false;
  const bg = dark ? "radial-gradient(85% 75% at 50% 35%, #131B2E 0%, #070A10 100%)" : "#F4F6FA";
  const fg = dark ? "#F8FAFC" : "#0F172A";
  const kicker = str(props, "kicker", "TECH SPECS");
  const title = str(props, "title");
  const hero = str(props, "image") || str(props, "media");
  const tiles = objs(props, "tiles").length
    ? objs(props, "tiles")
    : [
        { value: "400 KM", label: "DAILY RANGE", accent: "#2F6BFF" },
        { value: "10 HRS", label: "FLIGHT TIME", accent: "#F5B82E" },
        { value: "SOLAR", label: "POWER SOURCE", accent: "#22C55E" },
        { value: "GPS + AI", label: "ONBOARD SUITE", accent: "#F97316" },
      ];
  const focusIdx = Math.floor((frame / Math.max(1, durationInFrames)) * tiles.length);

  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<AbsoluteFill style={{ background: bg }} />}>
      <div style={{ position: "absolute", left: L.safe.left, width: L.safe.right - L.safe.left, top: L.safe.top + 10 * L.u }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: L.type.label * 0.85, letterSpacing: "0.2em", color: theme.accent, textTransform: "uppercase" }}>
          {kicker}
        </div>
        {title ? (
          <div style={{ marginTop: 8 * L.u, fontFamily: DISPLAY, fontSize: L.type.h1 * 1.05, lineHeight: 1.0, color: fg, textTransform: "uppercase" }}>
            {title}
          </div>
        ) : null}
      </div>

      {/* Hero visual bento tile */}
      {hero ? (
        <div
          style={{
            position: "absolute",
            left: L.safe.left,
            width: L.safe.right - L.safe.left,
            top: L.height * 0.21,
            height: L.height * 0.28,
            borderRadius: 26 * L.u,
            overflow: "hidden",
            border: `2px solid ${dark ? "rgba(255,255,255,0.16)" : "rgba(15,23,42,0.12)"}`,
            boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
          }}
        >
          <MediaEl src={hero} style={{ transform: `scale(${interpolate(frame, [0, durationInFrames], [1.0, 1.07], { easing: EASE_OUT })})` }} />
        </div>
      ) : null}

      {/* 2x2 Glassmorphism Spec Tiles */}
      <div
        style={{
          position: "absolute",
          left: L.safe.left,
          width: L.safe.right - L.safe.left,
          top: hero ? L.height * 0.52 : L.height * 0.25,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 20 * L.u,
        }}
      >
        {tiles.slice(0, 4).map((t, i) => {
          const p = spring({ frame: frame - i * 5, fps, config: { damping: 16, stiffness: 160 } });
          const active = i === focusIdx;
          const col = str(t, "accent", theme.accent);
          return (
            <div
              key={i}
              style={{
                borderRadius: 24 * L.u,
                padding: `${26 * L.u}px ${24 * L.u}px`,
                background: dark
                  ? active ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.05)"
                  : active ? "#FFFFFF" : "rgba(255,255,255,0.75)",
                border: `2.5px solid ${active ? col : dark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.10)"}`,
                boxShadow: active ? `0 18px 42px ${col}33` : "0 10px 24px rgba(0,0,0,0.16)",
                transform: `scale(${interpolate(p, [0, 1], [0.9, active ? 1.03 : 0.99])})`,
                opacity: Math.min(1, p * 1.6),
              }}
            >
              <div style={{ fontFamily: DISPLAY, fontSize: L.type.h1 * 1.1, lineHeight: 1.0, color: active ? col : fg }}>{str(t, "value")}</div>
              <div style={{ marginTop: 10 * L.u, fontFamily: SANS, fontWeight: 700, fontSize: L.type.label * 0.82, letterSpacing: "0.08em", color: dark ? "rgba(248,250,252,0.7)" : "rgba(15,23,42,0.65)", textTransform: "uppercase" }}>
                {str(t, "label")}
              </div>
            </div>
          );
        })}
      </div>
    </ProScene>
  );
};

/* ------------------------------------------------------------------ */
/* 2. pro_xray_scan — glowing laser cutaway scan across a subject     */
/* ------------------------------------------------------------------ */
export const ProXrayScan: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const L = useLayout();
  const src = str(props, "image") || str(props, "media");
  const xraySrc = str(props, "xrayImage") || src;
  const title = str(props, "title");
  const scanColor = str(props, "scanColor", "#38BDF8");
  const pins = objs(props, "pins");

  // Laser sweeps smoothly top -> bottom (or oscillates once)
  const scanPct = interpolate(frame, [4, Math.max(12, durationInFrames * 0.78)], [8, 92], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN_OUT,
  });

  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<AbsoluteFill style={{ background: "#050B16" }} />}>
      {/* Normal photo layer */}
      <AbsoluteFill>
        <MediaEl src={src} style={{ transform: `scale(${interpolate(frame, [0, durationInFrames], [1.0, 1.06], { easing: EASE_OUT })})` }} />
      </AbsoluteFill>

      {/* X-Ray / Blueprint cutaway layer revealed above the scan line */}
      <AbsoluteFill style={{ clipPath: `inset(0 0 ${100 - scanPct}% 0)` }}>
        <MediaEl
          src={xraySrc}
          style={{
            transform: `scale(${interpolate(frame, [0, durationInFrames], [1.0, 1.06], { easing: EASE_OUT })})`,
            filter: xraySrc === src ? "grayscale(1) invert(0.88) sepia(1) hue-rotate(175deg) saturate(3.8) contrast(1.35)" : "contrast(1.15)",
          }}
        />
        <AbsoluteFill
          style={{
            opacity: 0.24,
            backgroundImage:
              "linear-gradient(rgba(56,189,248,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.6) 1px, transparent 1px)",
            backgroundSize: `${44 * L.u}px ${44 * L.u}px`,
          }}
        />
      </AbsoluteFill>

      {/* Glowing Laser Scan Bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${scanPct}%`,
          height: 5 * L.u,
          background: "#FFFFFF",
          boxShadow: `0 0 ${28 * L.u}px ${8 * L.u}px ${scanColor}`,
          pointerEvents: "none",
        }}
      />

      {/* Callout Pins revealed as the laser passes their Y coordinate */}
      {pins.map((pin, i) => {
        const px = num(pin, "x", 0.5) * L.width;
        const py = num(pin, "y", 0.4 + i * 0.15) * L.height;
        const revealed = scanPct >= num(pin, "y", 0.4) * 100;
        if (!revealed) return null;
        const p = spring({ frame: frame - i * 4, fps, config: { damping: 16, stiffness: 180 } });
        return (
          <div key={i} style={{ position: "absolute", left: px, top: py, transform: "translate(-50%, -50%)", opacity: p }}>
            <div style={{ width: 18 * L.u, height: 18 * L.u, borderRadius: "50%", background: scanColor, boxShadow: `0 0 ${18 * L.u}px ${scanColor}`, border: "3px solid #fff" }} />
            <div
              style={{
                position: "absolute",
                left: 26 * L.u,
                top: -16 * L.u,
                whiteSpace: "nowrap",
                padding: `${6 * L.u}px ${16 * L.u}px`,
                borderRadius: 8 * L.u,
                background: "rgba(5,11,22,0.88)",
                border: `2px solid ${scanColor}`,
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: L.type.label * 0.85,
                color: "#FFFFFF",
              }}
            >
              {str(pin, "label")}
            </div>
          </div>
        );
      })}

      {title ? (
        <div style={{ position: "absolute", left: L.safe.left, width: L.safe.right - L.safe.left, bottom: L.height * 0.16, textAlign: "center" }}>
          <span style={{ display: "inline-block", padding: `${10 * L.u}px ${26 * L.u}px`, borderRadius: 12 * L.u, background: "rgba(5,11,22,0.85)", border: `2px solid ${scanColor}`, fontFamily: DISPLAY, fontSize: L.type.h1, color: "#FFFFFF", textTransform: "uppercase" }}>
            {title}
          </span>
        </div>
      ) : null}
    </ProScene>
  );
};

/* ------------------------------------------------------------------ */
/* 3. pro_text_portal — live video inside giant word, zooms through   */
/* ------------------------------------------------------------------ */
export const ProTextPortal: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const L = useLayout();
  const word = str(props, "word", str(props, "title", "AI"));
  const sub = str(props, "sub");
  const src = str(props, "video") || str(props, "image") || str(props, "media");
  const bg = str(props, "bg", "#F5F2EB");

  // Phase 1 (0..45%): giant masked word holds with video inside; Phase 2 (45..85%): zooms right through!
  const zoomP = interpolate(frame, [durationInFrames * 0.42, durationInFrames * 0.84], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN_OUT,
  });
  const maskScale = interpolate(zoomP, [0, 1], [1, 14]);
  const overlayOp = interpolate(zoomP, [0.72, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<AbsoluteFill style={{ background: "#06080C" }} />}>
      {/* Full-bleed video/image underneath */}
      <AbsoluteFill style={{ transform: `scale(${interpolate(frame, [0, durationInFrames], [1.08, 1.0], { easing: EASE_OUT })})` }}>
        <MediaEl src={src} />
      </AbsoluteFill>

      {/* Bright matte mask with punched-out giant word using SVG mask */}
      {overlayOp > 0.01 ? (
        <AbsoluteFill style={{ opacity: overlayOp, transformOrigin: "50% 48%", transform: `scale(${maskScale})` }}>
          <svg width={L.width} height={L.height} viewBox={`0 0 ${L.width} ${L.height}`}>
            <defs>
              <mask id="portalWordMask">
                <rect width={L.width} height={L.height} fill="#FFFFFF" />
                <text
                  x="50%"
                  y="49%"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#000000"
                  fontFamily={DISPLAY}
                  fontWeight={900}
                  fontSize={Math.min(L.width * 0.42, (L.width * 1.25) / Math.max(2, word.length))}
                  letterSpacing="-0.02em"
                >
                  {word.toUpperCase()}
                </text>
              </mask>
            </defs>
            <rect width={L.width} height={L.height} fill={bg} mask="url(#portalWordMask)" />
          </svg>
          {sub ? (
            <div
              style={{
                position: "absolute",
                left: L.safe.left,
                width: L.safe.right - L.safe.left,
                top: L.height * 0.64,
                textAlign: "center",
                fontFamily: SANS,
                fontWeight: 900,
                fontSize: L.type.h2 * 0.8,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#141210",
              }}
            >
              {sub}
            </div>
          ) : null}
        </AbsoluteFill>
      ) : null}
    </ProScene>
  );
};

export const TECH_STYLES: Record<string, React.FC<ProTemplateProps>> = {
  pro_bento_grid: ProBentoGrid,
  pro_xray_scan: ProXrayScan,
  pro_text_portal: ProTextPortal,
};
