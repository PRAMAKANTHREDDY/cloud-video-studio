import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_OUT } from "../core/motion";
import { useLayout } from "../core/layout";
import { resolveAsset } from "../core/Media";
import { ProScene } from "../core/ProScene";
import { num, ProTemplateProps, str } from "./shared";

type Annotation = {
  text: string;
  x: number; // 0-1
  y: number; // 0-1
  targetX: number; // 0-1
  targetY: number; // 0-1
  atSec?: number;
};

/**
 * pro_editorial_collage — After Effects mixed-media motion-graphics style:
 * warm paper or dark charcoal canvas, halftone dot-screen, hairline divider,
 * chamfered/circular/floating media with deep drop shadow, optional rotating radar wedge,
 * and curved SVG pointer arrows with bold geometric labels.
 */
export const ProEditorialCollage: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();

  const tone = str(props, "tone") === "dark" ? "dark" : "paper";
  const bg = tone === "dark" ? "#0E1014" : "#E6E3DD";
  const fg = tone === "dark" ? "#F8FAFC" : "#141619";
  const dividerColor = tone === "dark" ? "rgba(255,255,255,0.16)" : "rgba(20,22,25,0.18)";

  const shape = (str(props, "shape") || "chamfer") as "chamfer" | "circle" | "float";
  const src = str(props, "media") || str(props, "image");
  const url = resolveAsset(src);

  const zoomFrom = num(props, "zoomFrom", 1.18);
  const zoomTo = num(props, "zoomTo", 1.0);
  const lin = Math.min(1, frame / Math.max(1, L.durationInFrames));
  const camScale = interpolate(lin, [0, 1], [zoomFrom, zoomTo], { easing: EASE_OUT });

  const enterP = spring({ frame, fps, config: { damping: 14, mass: 0.8, stiffness: 140 } });
  const cardW = L.width * (shape === "circle" ? 0.62 : 0.72);
  const cardH = shape === "circle" ? cardW : cardW * 1.18;
  const cx = L.width / 2;
  const cy = L.height * 0.46;

  const clip =
    shape === "chamfer"
      ? "polygon(10% 0%, 90% 0%, 100% 8%, 100% 92%, 90% 100%, 10% 100%, 0% 92%, 0% 8%)"
      : shape === "circle"
        ? "circle(50% at 50% 50%)"
        : undefined;

  const showRadar = Boolean(props.radar);
  const radarAngle = interpolate(frame, [0, L.durationInFrames], [-35, 165]);

  const anns = Array.isArray(props.annotations) ? (props.annotations as Annotation[]) : [];

  return (
    <ProScene
      theme={theme}
      move="none"
      beats={beats}
      debugSafe={debugSafe}
      background={
        <AbsoluteFill style={{ background: bg }}>
          {/* Tactile paper grain */}
          <AbsoluteFill
            style={{
              opacity: tone === "dark" ? 0.14 : 0.28,
              mixBlendMode: tone === "dark" ? "screen" : "multiply",
              backgroundImage: `url(${resolveAsset("assets/images/paper_texture.png")})`,
              backgroundSize: "cover",
            }}
          />
          {/* Halftone dot-screen */}
          {props.halftone !== false ? (
            <AbsoluteFill
              style={{
                opacity: tone === "dark" ? 0.12 : 0.14,
                backgroundImage: `radial-gradient(${fg} 1.3px, transparent 1.3px)`,
                backgroundSize: `${14 * L.u}px ${14 * L.u}px`,
              }}
            />
          ) : null}
          {/* Hairline divider */}
          {str(props, "divider") !== "none" ? (
            <div
              style={{
                position: "absolute",
                left: str(props, "divider") === "diagonal" ? -L.width * 0.2 : cx,
                top: str(props, "divider") === "diagonal" ? cy : 0,
                width: str(props, "divider") === "diagonal" ? L.width * 1.4 : 2 * L.u,
                height: str(props, "divider") === "diagonal" ? 2 * L.u : L.height,
                background: dividerColor,
                transform: str(props, "divider") === "diagonal" ? "rotate(-28deg)" : undefined,
              }}
            />
          ) : null}
          {/* Subtle corner vignette */}
          <AbsoluteFill
            style={{
              background:
                tone === "dark"
                  ? "radial-gradient(circle at 50% 45%, transparent 45%, rgba(0,0,0,0.65) 100%)"
                  : "radial-gradient(circle at 50% 45%, transparent 50%, rgba(0,0,0,0.22) 100%)",
            }}
          />
        </AbsoluteFill>
      }
    >
      {/* Rotating radar / spotlight wedge */}
      {showRadar ? (
        <div
          style={{
            position: "absolute",
            left: cx - L.width * 0.85,
            top: cy - L.width * 0.85,
            width: L.width * 1.7,
            height: L.width * 1.7,
            borderRadius: "50%",
            background: `conic-gradient(from ${radarAngle}deg, rgba(255,255,255,0.22) 0deg, rgba(255,255,255,0.04) 48deg, transparent 58deg)`,
            pointerEvents: "none",
          }}
        />
      ) : null}

      {/* Centered framed / circular / floating subject */}
      <div
        style={{
          position: "absolute",
          left: cx - cardW / 2,
          top: cy - cardH / 2,
          width: cardW,
          height: cardH,
          transform: `scale(${camScale * interpolate(enterP, [0, 1], [0.88, 1])})`,
          filter: `drop-shadow(0 ${28 * L.u}px ${48 * L.u}px rgba(0,0,0,${tone === "dark" ? 0.65 : 0.38}))`,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            overflow: "hidden",
            clipPath: clip,
            border: shape === "float" ? undefined : `${3 * L.u}px solid ${tone === "dark" ? "rgba(255,255,255,0.45)" : "rgba(20,22,25,0.55)"}`,
            borderRadius: shape === "circle" ? "50%" : undefined,
            background: tone === "dark" ? "#161920" : "#D6D2CA",
          }}
        >
          {url ? (
            <Img
              src={url}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: props.monochrome ? "grayscale(1) contrast(1.18)" : "contrast(1.06)",
              }}
            />
          ) : null}
        </div>
      </div>

      {/* Curved SVG pointer arrows + bold geometric annotations */}
      {anns.length ? (
        <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {anns.map((a, i) => {
            const at = Math.round((a.atSec ?? 0.35 + i * 0.25) * fps);
            const p = spring({ frame: frame - at, fps, config: { damping: 16, stiffness: 150 } });
            if (frame < at) return null;
            const x1 = a.x * L.width;
            const y1 = a.y * L.height;
            const x2 = a.targetX * L.width;
            const y2 = a.targetY * L.height;
            const mx = (x1 + x2) / 2 + (x1 < x2 ? -40 : 40) * L.u;
            const my = (y1 + y2) / 2 - 45 * L.u;
            return (
              <g key={i} opacity={Math.min(1, p * 1.6)}>
                <path
                  d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                  fill="none"
                  stroke={fg}
                  strokeWidth={3.5 * L.u}
                  strokeLinecap="round"
                  strokeDasharray={600 * L.u}
                  strokeDashoffset={(1 - p) * 600 * L.u}
                />
                <circle cx={x2} cy={y2} r={6 * L.u * p} fill={fg} />
              </g>
            );
          })}
        </svg>
      ) : null}

      {anns.map((a, i) => {
        const at = Math.round((a.atSec ?? 0.35 + i * 0.25) * fps);
        const p = spring({ frame: frame - at, fps, config: { damping: 16, stiffness: 150 } });
        if (frame < at) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: a.x * L.width,
              top: a.y * L.height,
              transform: `translate(-50%, -115%) scale(${interpolate(p, [0, 1], [0.85, 1])})`,
              opacity: Math.min(1, p * 1.8),
              fontFamily: "'Noto Sans', 'Noto Sans Telugu', sans-serif",
              fontWeight: 900,
              fontSize: L.type.h2 * 0.85,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              color: fg,
              textAlign: "center",
              whiteSpace: "pre-line",
              pointerEvents: "none",
            }}
          >
            {a.text}
          </div>
        );
      })}
    </ProScene>
  );
};
