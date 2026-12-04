import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 63 — Parliament Seat Hemicycle & Majority Threshold Arc.
 */
export const PolParliamentHemicycle: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const kicker = String(props.kicker ?? "LEGISLATIVE TRACKER");
  const title = String(props.title ?? "PARLIAMENT SEAT HEMICYCLE");
  const majorityMark = String(props.majorityMark ?? "272 / 543 MAJORITY");
  const coalitionSeats = Math.max(1, Number(props.coalitionSeats ?? 284));
  const oppositionSeats = Math.max(0, Number(props.oppositionSeats ?? 182));
  const otherSeats = Math.max(0, Number(props.otherSeats ?? 77));
  const coalitionLabel = String(props.coalitionLabel ?? "RULING COALITION");

  const totalSeats = Math.max(1, coalitionSeats + oppositionSeats + otherSeats);
  const coalShare = coalitionSeats / totalSeats;
  const oppShare = (coalitionSeats + oppositionSeats) / totalSeats;

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const dotReveal = interpolate(frame, [4, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const countUp = Math.round(
    interpolate(frame, [8, 34], [0, coalitionSeats], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );

  const rowCounts = [18, 24, 30, 36];
  const dots: { x: number; y: number; color: string; order: number }[] = [];
  rowCounts.forEach((count, rIdx) => {
    const radius = 175 + rIdx * 48;
    for (let c = 0; c < count; c++) {
      const t = c / Math.max(1, count - 1);
      const angle = Math.PI * (1 - t);
      const color = t < coalShare ? "#EA580C" : t < oppShare ? "#2563EB" : "#94A3B8";
      dots.push({
        x: 600 + radius * Math.cos(angle),
        y: 520 - radius * Math.sin(angle),
        color,
        order: t,
      });
    }
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F4F1EA",
        color: "#111827",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 42px 88px" : "46px 76px",
        overflow: "hidden",
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          justifyContent: "space-between",
          alignItems: isVertical ? "flex-start" : "center",
          gap: 24,
          opacity: headerIn,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 2, color: "#B91C1C", lineHeight: 1.24 }}>
            {kicker}
          </div>
          <div style={{ fontSize: isVertical ? 44 : 46, fontWeight: 900, lineHeight: 1.24 }}>{title}</div>
        </div>
        <div
          style={{
            backgroundColor: "#111827",
            color: "#FACC15",
            padding: "12px 28px",
            borderRadius: 12,
            fontSize: 26,
            fontWeight: 900,
            lineHeight: 1.24,
            flexShrink: 0,
          }}
        >
          {majorityMark}
        </div>
      </div>

      {/* Semicircular Seat Hemicycle SVG */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: isVertical ? "56%" : "55%",
          transform: "translate(-50%, -50%)",
          width: isVertical ? 980 : 1240,
          height: isVertical ? 760 : 580,
        }}
      >
        <svg width="100%" height="100%" viewBox="0 0 1200 620">
          {/* Dashed threshold stops cleanly above central readout */}
          <line x1={600} y1={130} x2={600} y2={395} stroke="#DC2626" strokeWidth={3.5} strokeDasharray="8 7" />
          <rect x={485} y={96} width={230} height={36} rx={8} fill="#DC2626" />
          <text x={600} y={120} textAnchor="middle" fill="#FFFFFF" fontSize={18} fontWeight={900}>
            {majorityMark}
          </text>

          {dots.map((d, idx) => (
            <circle
              key={idx}
              cx={d.x}
              cy={d.y}
              r={10.5}
              fill={d.color}
              opacity={d.order <= dotReveal ? 1 : 0.14}
            />
          ))}

          <text x={600} y={492} textAnchor="middle" fill="#111827" fontSize={74} fontWeight={900}>
            {countUp}
          </text>
          <text x={600} y={534} textAnchor="middle" fill="#475569" fontSize={24} fontWeight={800}>
            {coalitionLabel}
          </text>
        </svg>
      </div>

      {/* Legend Pill */}
      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 112 : 42,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: isVertical ? 24 : 40,
          backgroundColor: "#FFFFFF",
          padding: "14px 36px",
          borderRadius: 99,
          border: "2px solid #CBD5E1",
          fontSize: 22,
          fontWeight: 900,
          lineHeight: 1.24,
          width: isVertical ? "90%" : "auto",
        }}
      >
        <span style={{ color: "#EA580C" }}>● {coalitionSeats}</span>
        <span style={{ color: "#2563EB" }}>● {oppositionSeats}</span>
        <span style={{ color: "#64748B" }}>● {otherSeats}</span>
      </div>
    </AbsoluteFill>
  );
};
