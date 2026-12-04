import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 86 — Warm Graph-Paper Split: Locked Dot-Hemicycle + Padlock vs Two-Bar Growth Chart.
 */
export const VoxSplitLockVsBars: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftHeader = String(props.leftHeader ?? "LOK SABHA SEATS");
  const leftBigValue = String(props.leftBigValue ?? "543");
  const leftFootnote = String(props.leftFootnote ?? "LOCKED SINCE 1976");

  const rightHeader = String(props.rightHeader ?? "INDIA'S POPULATION");
  const bar1Year = String(props.bar1Year ?? "1971");
  const bar1Value = String(props.bar1Value ?? "55 Cr");
  const bar2Year = String(props.bar2Year ?? "TODAY");
  const bar2Value = String(props.bar2Value ?? "140+ Cr");

  const dotReveal = interpolate(frame, [0, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lockIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 10, stiffness: 185 } });
  const barGrow = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 14, stiffness: 120 } });

  const dots: { x: number; y: number; order: number }[] = [];
  [18, 24, 30, 36].forEach((count, rIdx) => {
    const r = 96 + rIdx * 24;
    for (let c = 0; c < count; c++) {
      const t = c / Math.max(1, count - 1);
      const a = Math.PI * (1 - t);
      dots.push({ x: 250 + r * Math.cos(a), y: 245 - r * Math.sin(a), order: t });
    }
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#E6E2DA",
        backgroundImage:
          "linear-gradient(rgba(17,19,24,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(17,19,24,0.05) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
        color: "#111318",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 40px 96px" : "60px 84px",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: isVertical ? 40 : 48,
        }}
      >
        {/* Left: Locked Hemicycle */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: 1.5, lineHeight: 1.24 }}>
            {leftHeader}
          </div>

          <svg width={isVertical ? 460 : 500} height={isVertical ? 240 : 260} viewBox="0 0 500 265">
            {dots.map((d, idx) => (
              <circle key={idx} cx={d.x} cy={d.y} r={5.5} fill="#111318" opacity={d.order <= dotReveal ? 1 : 0.14} />
            ))}
            {/* Snap Padlock */}
            <g transform={`translate(250, 212) scale(${lockIn})`} opacity={lockIn}>
              <path d="M -12 -6 V -16 A 12 12 0 0 1 12 -16 V -6" fill="none" stroke="#111318" strokeWidth={5} />
              <rect x={-18} y={-6} width={36} height={28} rx={4} fill="#111318" />
            </g>
          </svg>

          <div style={{ fontSize: isVertical ? 82 : 96, fontWeight: 900, lineHeight: 1.1 }}>{leftBigValue}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: "#44403C", lineHeight: 1.24 }}>{leftFootnote}</div>
        </div>

        {/* Center Thin Hairline Divider */}
        <div
          style={{
            width: isVertical ? "80%" : 2,
            height: isVertical ? 2 : "74%",
            backgroundColor: "rgba(17,19,24,0.22)",
          }}
        />

        {/* Right: 2-Bar Growth Comparison */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 32,
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: 1.5, lineHeight: 1.24 }}>
            {rightHeader}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              gap: isVertical ? 64 : 84,
              height: isVertical ? 320 : 380,
              borderBottom: "3.5px solid #111318",
              padding: "0 48px",
            }}
          >
            {/* Bar 1 */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
              <div style={{ fontSize: 32, fontWeight: 900, lineHeight: 1.24 }}>{bar1Value}</div>
              <div
                style={{
                  width: 118,
                  height: (isVertical ? 120 : 140) * barGrow,
                  backgroundColor: "#A8A29E",
                }}
              />
            </div>

            {/* Bar 2 with Vox Yellow Pill Highlight */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
              <div
                style={{
                  backgroundColor: "#F5C518",
                  color: "#111318",
                  padding: "8px 22px",
                  fontSize: 34,
                  fontWeight: 900,
                  lineHeight: 1.24,
                }}
              >
                {bar2Value}
              </div>
              <div
                style={{
                  width: 118,
                  height: (isVertical ? 235 : 280) * barGrow,
                  backgroundColor: "#111318",
                }}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: isVertical ? 110 : 136, fontSize: 24, fontWeight: 800, color: "#44403C" }}>
            <span>{bar1Year}</span>
            <span>{bar2Year}</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
