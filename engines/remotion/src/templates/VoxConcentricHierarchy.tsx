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
 * Ref 17 — Vox Concentric Power / Hierarchy Network:
 *  - Concentric rings of minimalist people icons (outer mass -> inner circle -> central node)
 *  - Animated navy leader-line connecting the core node through a circular portrait cutout
 *    to bold navy rounded-pill authority badges.
 * Responsive: side-by-side in 16:9, cleanly stacked vertically in 9:16.
 */
export const VoxConcentricHierarchy: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftHeading = String(props.leftHeading ?? "నెట్‌వర్క్");
  const rightHeading = String(props.rightHeading ?? "అధికారం");
  const portrait = resolveAsset(props.portraitImage);
  const portraitName = String(props.portraitName ?? "");
  const pills = Array.isArray(props.pills)
    ? (props.pills as string[])
    : ["ప్రధాన నిందితుడు", "కుట్రదారులు"];

  const ringEnter = spring({ frame, fps, config: { damping: 16, stiffness: 95 } });
  const portraitIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14, stiffness: 120 } });
  const lineDraw = interpolate(frame, [12, 38], [700, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Build concentric ring coordinates
  const rings = [
    { count: 28, r: 215, color: "#D19D96", scale: 0.72 },
    { count: 18, r: 155, color: "#D6CBB8", scale: 0.8 },
    { count: 8, r: 92, color: "#15803D", scale: 0.96 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#E4E0D6",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Subtle Paper Grain */}
      <AbsoluteFill
        style={{
          opacity: 0.12,
          backgroundImage: "radial-gradient(#1E293B 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      {/* Connector Line */}
      <svg
        width={isVertical ? 1080 : 1920}
        height={isVertical ? 1920 : 1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 6 }}
      >
        {isVertical ? (
          <path
            d="M 540 600 L 540 1320"
            fill="none"
            stroke="#1E3A5F"
            strokeWidth="6"
            strokeDasharray="700"
            strokeDashoffset={lineDraw}
          />
        ) : (
          <path
            d="M 460 560 L 960 660 L 1280 780"
            fill="none"
            stroke="#1E3A5F"
            strokeWidth="6"
            strokeDasharray="700"
            strokeDashoffset={lineDraw}
          />
        )}
      </svg>

      {/* Concentric Cluster */}
      <div
        style={{
          position: "absolute",
          left: isVertical ? "50%" : 460,
          top: isVertical ? 560 : 540,
          transform: `translate(-50%, -50%) scale(${ringEnter * (isVertical ? 1.1 : 1.15)})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 4,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -315,
            fontSize: 42,
            fontWeight: 900,
            color: "#1B1E23",
            whiteSpace: "nowrap",
          }}
        >
          {leftHeading}
        </div>
        <svg width="500" height="500" viewBox="-250 -250 500 500">
          {rings.map((ring, rIdx) =>
            Array.from({ length: ring.count }, (_, i) => {
              const angle = (i / ring.count) * Math.PI * 2;
              const cx = Math.cos(angle) * ring.r;
              const cy = Math.sin(angle) * ring.r;
              return (
                <g key={`${rIdx}-${i}`} transform={`translate(${cx}, ${cy}) scale(${ring.scale})`}>
                  <circle cx="0" cy="-10" r="6.5" fill={ring.color} />
                  <path d="M -9 14 L -4 -2 L 4 -2 L 9 14 Z" fill={ring.color} />
                </g>
              );
            }),
          )}
          {/* Central Core Node */}
          <g transform="scale(1.45)">
            <circle cx="0" cy="-10" r="7" fill="#1E3A5F" />
            <path d="M -10 16 L -4 -2 L 4 -2 L 10 16 Z" fill="#1E3A5F" />
          </g>
        </svg>
      </div>

      {/* Circular Portrait Cutout Medallion */}
      <div
        style={{
          position: "absolute",
          left: isVertical ? "50%" : 960,
          top: isVertical ? 1050 : 480,
          transform: `translate(-50%, -50%) scale(${portraitIn})`,
          opacity: portraitIn,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          zIndex: 10,
        }}
      >
        <div
          style={{
            width: isVertical ? 280 : 290,
            height: isVertical ? 280 : 290,
            borderRadius: "50%",
            backgroundColor: "#FAF6EC",
            border: "6px solid #1E3A5F",
            overflow: "hidden",
            boxShadow: "0 20px 50px rgba(0,0,0,0.22)",
          }}
        >
          {portrait ? (
            <Img src={portrait} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : null}
        </div>
        {portraitName ? (
          <div style={{ fontSize: 30, fontWeight: 900, color: "#1B1E23", backgroundColor: "#F5C518", padding: "6px 20px" }}>
            {portraitName}
          </div>
        ) : null}
      </div>

      {/* Authority Pill Stack */}
      <div
        style={{
          position: "absolute",
          right: isVertical ? 64 : 100,
          left: isVertical ? 64 : "auto",
          bottom: isVertical ? 190 : 120,
          width: isVertical ? "auto" : 560,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          zIndex: 10,
        }}
      >
        <div style={{ fontSize: 40, fontWeight: 900, color: "#1B1E23", marginBottom: 8 }}>{rightHeading}</div>
        {pills.slice(0, 3).map((label, idx) => {
          const pillIn = spring({
            frame: Math.max(0, frame - 22 - idx * 8),
            fps,
            config: { damping: 14, stiffness: 135 },
          });
          return (
            <div
              key={idx}
              style={{
                width: "100%",
                backgroundColor: "#1E3A5F",
                color: "#F8FAFC",
                borderRadius: 999,
                padding: "22px 36px",
                textAlign: "center",
                fontSize: isVertical ? 36 : 38,
                lineHeight: 1.24,
                fontWeight: 900,
                boxShadow: "0 14px 36px rgba(30,58,95,0.28)",
                opacity: pillIn,
                transform: `translateX(${interpolate(pillIn, [0, 1], [80, 0])}px)`,
              }}
            >
              {label}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
