import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

function resolveAsset(raw: unknown): string {
  if (typeof raw !== "string" || !raw.trim()) return "";
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  return staticFile(raw.replace(/^assets\//, "").replace(/^\/+/, ""));
}

/**
 * Ref 83 & Ref 96 — Glowing Regional Territory Map + Optional Circular Portrait Medallion.
 */
export const DocTerritoryGlowMap: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const regionName = String(props.regionName ?? "TELANGANA");
  const kicker = String(props.kicker ?? "");
  const glowColor = String(props.glowColor ?? "#FB923C");
  const mapImage = resolveAsset(props.mapImage);
  const portraitImage = resolveAsset(props.portraitImage);
  const showPortrait = Boolean(props.portraitImage || props.showPortrait);

  const traceOffset = interpolate(frame, [0, 32], [1600, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fillIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 110 } });
  const portraitIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 13, stiffness: 135 } });
  const slowZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.06]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0B141A",
        backgroundImage:
          "radial-gradient(circle at 48% 52%, #1C2E35 0%, #0D1920 62%, #070E14 100%)",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Satellite / Topographic Terrain Layer */}
      {mapImage ? (
        <Img
          src={mapImage}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${slowZoom})`,
            filter: "saturate(0.82) brightness(0.65) contrast(1.15)",
          }}
        />
      ) : (
        <AbsoluteFill
          style={{
            opacity: 0.22,
            backgroundImage:
              "radial-gradient(ellipse at 30% 40%, #3F6212 0%, transparent 45%), linear-gradient(rgba(148,163,184,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.16) 1px, transparent 1px)",
            backgroundSize: "100% 100%, 72px 72px, 72px 72px",
          }}
        />
      )}

      {/* Top Kicker */}
      {kicker ? (
        <div
          style={{
            position: "absolute",
            top: isVertical ? 128 : 48,
            left: 56,
            right: 56,
            fontSize: 24,
            fontWeight: 900,
            letterSpacing: 2,
            color: glowColor,
            lineHeight: 1.24,
            zIndex: 4,
          }}
        >
          {kicker}
        </div>
      ) : null}

      {/* Glowing Territory Polygon with Scanline Stripes */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${slowZoom})`,
        }}
      >
        <svg width={isVertical ? 940 : 1240} height={isVertical ? 900 : 660} viewBox="0 0 1000 620">
          <defs>
            <pattern id="terrScan" width="8" height="8" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="8" y2="0" stroke={glowColor} strokeWidth="2.5" strokeOpacity="0.35" />
            </pattern>
            <filter id="terrGlow">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer Territory Silhouette Polygon */}
          <path
            d="M 270 155 L 615 165 L 650 280 L 820 390 L 795 450 L 710 470 L 660 510 L 580 490 L 340 445 L 220 390 Z"
            fill={glowColor}
            fillOpacity={0.28 * fillIn}
            stroke="none"
          />
          <path
            d="M 270 155 L 615 165 L 650 280 L 820 390 L 795 450 L 710 470 L 660 510 L 580 490 L 340 445 L 220 390 Z"
            fill="url(#terrScan)"
            opacity={fillIn}
          />
          <path
            d="M 270 155 L 615 165 L 650 280 L 820 390 L 795 450 L 710 470 L 660 510 L 580 490 L 340 445 L 220 390 Z"
            fill="none"
            stroke="#FED7AA"
            strokeWidth={5}
            filter="url(#terrGlow)"
            strokeDasharray={1600}
            strokeDashoffset={traceOffset}
          />

          {/* Bold White Region Label */}
          <text
            x={470}
            y={345}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={52}
            fontWeight={900}
            opacity={fillIn}
            style={{ textShadow: "0 4px 18px rgba(0,0,0,0.85)" }}
          >
            {regionName}
          </text>
        </svg>
      </div>

      {/* Circular White-Bordered Portrait Medallion */}
      {showPortrait ? (
        <div
          style={{
            position: "absolute",
            right: isVertical ? 90 : 250,
            top: isVertical ? 260 : 110,
            width: isVertical ? 230 : 240,
            height: isVertical ? 230 : 240,
            borderRadius: "50%",
            border: "7px solid #FFFFFF",
            boxShadow: "0 22px 55px rgba(0,0,0,0.72)",
            overflow: "hidden",
            backgroundColor: "#1E293B",
            opacity: portraitIn,
            transform: `scale(${interpolate(portraitIn, [0, 1], [0.55, 1])})`,
          }}
        >
          {portraitImage ? (
            <Img src={portraitImage} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <svg width="100%" height="100%" viewBox="0 0 200 200">
              <circle cx="100" cy="74" r="36" fill="#CBD5E1" />
              <path d="M 35 200 C 42 135, 65 116, 100 116 C 135 116, 158 135, 165 200 Z" fill="#94A3B8" />
            </svg>
          )}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
