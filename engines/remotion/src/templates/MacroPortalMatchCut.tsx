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
 * Ref 44 — Macro Iris / Portal Match-Cut & Hollow Outlined Script Title.
 */
export const MacroPortalMatchCut: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const handle = String(props.handle ?? "@story_lab");
  const indexTag = String(props.indexTag ?? "01 / 08");
  const outlineTitle = String(props.outlineTitle ?? "ONE CUT.");
  const scriptSubtitle = String(props.scriptSubtitle ?? "four worlds.");
  const footerPill = String(props.footerPill ?? "MATCH CUT • PART 01 OF 08");
  const irisColor = String(props.irisColor ?? "#EA580C");
  const imageSrc = resolveAsset(props.image);

  const portalZoom = interpolate(frame, [0, durationInFrames], [0.92, 1.18]);
  const irisRotate = interpolate(frame, [0, durationInFrames], [-8, 12]);
  const textIn = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 130 } });
  const pillIn = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 15, stiffness: 120 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090605",
        backgroundImage: `radial-gradient(circle at 50% 54%, ${irisColor}55 0%, #1F1108 55%, #070504 100%)`,
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Zooming Macro Portal / Iris Rings */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: isVertical ? "56%" : "55%",
          width: isVertical ? 820 : 680,
          height: isVertical ? 820 : 680,
          transform: `translate(-50%, -50%) scale(${portalZoom}) rotate(${irisRotate}deg)`,
          borderRadius: "50%",
          overflow: "hidden",
          border: `16px solid #080504`,
          boxShadow: `0 0 90px ${irisColor}66, inset 0 0 70px rgba(0,0,0,0.85)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {imageSrc ? (
          <Img
            src={imageSrc}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "contrast(1.2) saturate(1.25)",
            }}
          />
        ) : (
          <svg width="100%" height="100%" viewBox="0 0 600 600">
            <defs>
              <radialGradient id="irisGrad" cx="50%" cy="50%" r="50%">
                <stop offset="28%" stopColor="#040303" />
                <stop offset="46%" stopColor={irisColor} />
                <stop offset="76%" stopColor="#9A3412" />
                <stop offset="100%" stopColor="#271207" />
              </radialGradient>
            </defs>
            <circle cx="300" cy="300" r="300" fill="url(#irisGrad)" />
            {Array.from({ length: 40 }, (_, i) => {
              const a = (i / 40) * Math.PI * 2;
              return (
                <line
                  key={i}
                  x1={300 + 125 * Math.cos(a)}
                  y1={300 + 125 * Math.sin(a)}
                  x2={300 + 280 * Math.cos(a)}
                  y2={300 + 280 * Math.sin(a)}
                  stroke="rgba(254, 215, 170, 0.32)"
                  strokeWidth={i % 3 === 0 ? 3 : 1.5}
                />
              );
            })}
            <circle cx="300" cy="300" r="122" fill="#040303" />
            <circle cx="215" cy="215" r="10" fill="#FFFFFF" opacity="0.9" />
          </svg>
        )}
      </div>

      {/* Top Metadata Strip (Safe Zone >= 124px on Vertical) */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 136 : 52,
          left: isVertical ? 56 : 96,
          right: isVertical ? 56 : 96,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: textIn,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: "#EF4444" }} />
          <span style={{ fontSize: 24, fontWeight: 700, color: "#F8FAFC", lineHeight: 1.24 }}>
            {handle}
          </span>
        </div>
        <div style={{ fontSize: 24, fontWeight: 800, color: "#E2E8F0", lineHeight: 1.24 }}>
          {indexTag}
        </div>
      </div>

      {/* Hollow Outlined Title + Glowing Script Subtitle */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 210 : 120,
          left: 48,
          right: 48,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 32,
          textAlign: "center",
          opacity: textIn,
          transform: `translateY(${interpolate(textIn, [0, 1], [-22, 0])}px)`,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 96 : 112,
            fontWeight: 900,
            lineHeight: 1.24,
            paddingTop: 10,
            color: "transparent",
            WebkitTextStroke: "2.5px rgba(255,255,255,0.92)",
            letterSpacing: 3,
          }}
        >
          {outlineTitle}
        </div>

        <div
          style={{
            fontFamily: `Georgia, 'Times New Roman', ${theme.fontFamily ?? "serif"}`,
            fontStyle: "italic",
            fontSize: isVertical ? 76 : 82,
            fontWeight: 900,
            lineHeight: 1.26,
            color: "#FEF3C7",
            textShadow: "0 0 28px rgba(251, 191, 36, 0.85)",
          }}
        >
          {scriptSubtitle}
        </div>
      </div>

      {/* Bottom Match-Cut Pill */}
      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 140 : 62,
          padding: "12px 34px",
          borderRadius: 999,
          border: "2px solid rgba(255,255,255,0.7)",
          backgroundColor: "rgba(9, 6, 5, 0.72)",
          color: "#F8FAFC",
          fontSize: isVertical ? 26 : 24,
          fontWeight: 800,
          letterSpacing: 2,
          lineHeight: 1.24,
          opacity: pillIn,
          transform: `translateY(${interpolate(pillIn, [0, 1], [20, 0])}px)`,
        }}
      >
        {footerPill}
      </div>
    </AbsoluteFill>
  );
};
