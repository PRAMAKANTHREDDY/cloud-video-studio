import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 65 — Geopolitical Sanctions & Chokepoint Embargo Board.
 */
export const PolSanctionsEmbargo: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const alertTag = String(props.alertTag ?? "SANCTIONS ALERT");
  const title = String(props.title ?? "TRADE CHOKEPOINT & TARIFF BLOCKADE");
  const embargoLabel = String(props.embargoLabel ?? "EMBARGO +45% TARIFF");
  const originLabel = String(props.originLabel ?? "EXPORT HUB");
  const destLabel = String(props.destLabel ?? "MARKET PORT");
  const rerouteLabel = String(props.rerouteLabel ?? "REROUTED CORRIDOR • +14 TRANSIT DAYS");

  const pathDash = interpolate(frame, [0, 26], [1100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const xSlam = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 11, stiffness: 175 } });
  const rerouteDash = -(frame * 3);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0C131D",
        color: "#F8FAFC",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          opacity: 0.18,
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.22) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Top Header */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 130 : 48,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: isVertical ? "flex-start" : "center",
          gap: 24,
        }}
      >
        <div
          style={{
            backgroundColor: "#B91C1C",
            padding: "8px 22px",
            borderRadius: 8,
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 2,
            lineHeight: 1.24,
            flexShrink: 0,
          }}
        >
          {alertTag}
        </div>
        <div style={{ fontSize: isVertical ? 38 : 36, fontWeight: 900, lineHeight: 1.26 }}>{title}</div>
      </div>

      {/* Corridor SVG */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1200 720"
        style={{ position: "absolute", inset: 0 }}
      >
        <path
          d="M 160 420 Q 410 230, 600 365 T 1040 315"
          fill="none"
          stroke="#EF4444"
          strokeWidth={6}
          strokeDasharray={1100}
          strokeDashoffset={pathDash}
        />
        <path
          d="M 160 500 Q 520 620, 1040 480"
          fill="none"
          stroke="#38BDF8"
          strokeWidth={5}
          strokeDasharray="12 10"
          strokeDashoffset={rerouteDash}
        />

        <circle cx={160} cy={420} r={32} fill="#1E293B" stroke="#38BDF8" strokeWidth={4} />
        <text x={160} y={480} textAnchor="middle" fill="#BAE6FD" fontSize={24} fontWeight={900}>
          {originLabel}
        </text>

        <circle cx={1040} cy={315} r={32} fill="#1E293B" stroke="#FACC15" strokeWidth={4} />
        <text x={1040} y={376} textAnchor="middle" fill="#FDE047" fontSize={24} fontWeight={900}>
          {destLabel}
        </text>

        {/* Slamming Crimson Embargo X */}
        <g transform={`translate(600, 365) scale(${xSlam})`} opacity={xSlam}>
          <circle cx={0} cy={0} r={58} fill="#7F1D1D" stroke="#EF4444" strokeWidth={5} />
          <line x1={-24} y1={-24} x2={24} y2={24} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
          <line x1={24} y1={-24} x2={-24} y2={24} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
        </g>
      </svg>

      {/* Embargo Pill */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? "38%" : "33%",
          left: "50%",
          transform: `translate(-50%, -50%) scale(${xSlam})`,
          opacity: xSlam,
          backgroundColor: "#DC2626",
          padding: "10px 28px",
          borderRadius: 99,
          fontSize: isVertical ? 28 : 26,
          fontWeight: 900,
          lineHeight: 1.24,
          boxShadow: "0 0 32px rgba(239,68,68,0.65)",
          textAlign: "center",
        }}
      >
        {embargoLabel}
      </div>

      {/* Reroute Banner */}
      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 120 : 54,
          left: "50%",
          transform: "translateX(-50%)",
          backgroundColor: "rgba(15, 23, 42, 0.9)",
          border: "2px solid #38BDF8",
          padding: "14px 32px",
          borderRadius: 14,
          fontSize: isVertical ? 24 : 24,
          fontWeight: 800,
          lineHeight: 1.26,
          color: "#BAE6FD",
          textAlign: "center",
          maxWidth: "88%",
        }}
      >
        {rerouteLabel}
      </div>
    </AbsoluteFill>
  );
};
