import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 16 — Vox Population / Scale Pictogram Matrix:
 * Tactile warm archival paper (#DFDCD2) with 100 minimalist human icons popping in wave order,
 * highlighting a specific count (`highlightCount` out of 100) in crimson/dark navy with legend.
 * Responsive: 20x5 grid in 16:9 Long-Form, 10x10 grid in 9:16 Shorts.
 */
export const VoxPopulationGrid: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "జనాభా పోలిక");
  const subtitle = String(props.subtitle ?? "100 మందిలో ఎంత మంది?");
  const legendText = String(props.legendText ?? "= 1% వాటా");
  const highlightLabel = String(props.highlightLabel ?? "ముఖ్య వర్గం");
  const highlightCount = Math.max(0, Math.min(100, Number(props.highlightCount ?? 10)));
  const highlightColor = String(props.highlightColor ?? "#991B1B");
  const baseColor = String(props.baseColor ?? "#1E3A5F");
  const headColor = String(props.headColor ?? "#C5A869");

  const cols = isVertical ? 10 : 20;
  const rows = isVertical ? 10 : 5;
  const headerIn = spring({ frame, fps, config: { damping: 15, stiffness: 120 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#DFDCD2",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Subtle Paper Speckle */}
      <AbsoluteFill
        style={{
          opacity: 0.12,
          backgroundImage: "radial-gradient(#1E293B 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      {/* Top Title & Legend */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 120 : 54,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          opacity: headerIn,
          transform: `translateY(${interpolate(headerIn, [0, 1], [-24, 0])}px)`,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 60 : 62,
            lineHeight: 1.22,
            fontWeight: 900,
            color: "#1B1E23",
            textAlign: "center",
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: isVertical ? 34 : 32,
            lineHeight: 1.3,
            fontWeight: 700,
            color: "#475569",
            textAlign: "center",
          }}
        >
          {subtitle}
        </div>
      </div>

      {/* Legend Bar */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 345 : 225,
          left: isVertical ? 56 : 110,
          right: isVertical ? 56 : 110,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "4px solid #1E3A5F",
          paddingBottom: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 22, height: 22, borderRadius: "50%", backgroundColor: highlightColor }} />
          <span style={{ fontSize: isVertical ? 30 : 28, fontWeight: 900, color: "#1B1E23" }}>
            {highlightLabel} ({highlightCount}%)
          </span>
        </div>
        <span style={{ fontSize: isVertical ? 26 : 24, fontWeight: 800, color: "#475569" }}>{legendText}</span>
      </div>

      {/* 100-Icon Pictogram Grid */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 450 : 320,
          left: isVertical ? 48 : 100,
          right: isVertical ? 48 : 100,
          bottom: isVertical ? 220 : 100,
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
          gap: isVertical ? 14 : 16,
          alignItems: "center",
          justifyItems: "center",
        }}
      >
        {Array.from({ length: 100 }, (_, idx) => {
          const isHighlighted = idx < highlightCount;
          const waveDelay = Math.floor(idx / 3) * 0.7;
          const pop = spring({
            frame: Math.max(0, frame - waveDelay),
            fps,
            config: { damping: 14, stiffness: 180 },
          });
          const bodyFill = isHighlighted ? "#111318" : baseColor;
          const dotFill = isHighlighted ? highlightColor : headColor;

          return (
            <svg
              key={idx}
              width={isVertical ? 58 : 56}
              height={isVertical ? 76 : 74}
              viewBox="0 0 40 52"
              style={{ transform: `scale(${pop})`, opacity: pop }}
            >
              <circle cx="20" cy="11" r="7.5" fill={dotFill} />
              <path d="M 6 48 L 14 22 L 26 22 L 34 48 Z" fill={bodyFill} />
            </svg>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
