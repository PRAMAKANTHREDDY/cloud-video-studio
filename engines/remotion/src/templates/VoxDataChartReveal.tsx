import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 04 — Tactile Paper Area Chart + Floating Dark Metric Callout Cards + Hand-Drawn Red Circle.
 * Works natively in both 16:9 Long-Form and 9:16 Shorts.
 */
export const VoxDataChartReveal: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const circledPhrase = String(props.circledPhrase ?? "42 ఏళ్ల మిస్టరీ");
  const subtitle = String(props.subtitle ?? "");
  const leftCardLabel = String(props.leftLabel ?? "1984 కేసు");
  const leftCardValue = String(props.leftValue ?? "₹8 లక్షలు");
  const leftCardSub = String(props.leftSub ?? "ఇన్సూరెన్స్ కోసం ప్లాన్");
  const rightCardLabel = String(props.rightLabel ?? "2026 స్థితి");
  const rightCardValue = String(props.rightValue ?? "42+ ఏళ్లు");
  const rightCardSub = String(props.rightSub ?? "ఇప్పటికీ దొరకని నిందితుడు");
  const yLabels = Array.isArray(props.yLabels) ? (props.yLabels as string[]) : ["100%", "66%", "33%", "0%"];
  const xLabels = Array.isArray(props.xLabels) ? (props.xLabels as string[]) : ["1984", "1995", "2010", "2026"];

  const chartReveal = interpolate(frame, [4, 42], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const circleDraw = interpolate(frame, [16, 44], [1100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const leftCardIn = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 14, stiffness: 130 } });
  const rightCardIn = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 14, stiffness: 130 } });
  const arrowDraw = interpolate(frame, [20, 48], [600, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const svgW = isVertical ? 960 : 1580;
  const svgH = isVertical ? 620 : 540;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EAE6DD",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Tactile Paper Grain */}
      <AbsoluteFill
        style={{
          opacity: 0.14,
          backgroundImage: "radial-gradient(#1E1D1B 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      />

      {/* Top Circled Hand-Drawn Red Ink Callout */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 120 : 52,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          zIndex: 12,
        }}
      >
        <div style={{ position: "relative", padding: isVertical ? "32px 68px" : "24px 68px" }}>
          <svg
            viewBox="0 0 520 180"
            style={{
              position: "absolute",
              inset: -14,
              width: "calc(100% + 28px)",
              height: "calc(100% + 28px)",
              pointerEvents: "none",
            }}
          >
            <path
              d="M 45 90 C 40 24, 470 16, 484 88 C 495 154, 65 168, 32 104 C 24 72, 90 36, 170 28"
              fill="none"
              stroke="#B91C1C"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray="1100"
              strokeDashoffset={circleDraw}
            />
          </svg>
          <div
            style={{
              fontSize: isVertical ? 58 : 54,
              lineHeight: 1.24,
              fontWeight: 900,
              color: "#111318",
              textAlign: "center",
            }}
          >
            {circledPhrase}
          </div>
        </div>
        {subtitle ? (
          <div
            style={{
              fontSize: isVertical ? 32 : 28,
              lineHeight: 1.3,
              fontWeight: 700,
              color: "#3F3F46",
              textAlign: "center",
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>

      {/* Floating Matte-Black Callout Cards */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 430 : 250,
          left: isVertical ? 56 : 140,
          right: isVertical ? 56 : 140,
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          justifyContent: "space-between",
          alignItems: isVertical ? "stretch" : "flex-start",
          gap: 28,
          zIndex: 14,
        }}
      >
        <div
          style={{
            backgroundColor: "#141518",
            color: "#F8FAFC",
            borderRadius: 22,
            padding: "28px 34px",
            minWidth: isVertical ? "auto" : 430,
            boxShadow: "0 24px 55px rgba(0,0,0,0.28)",
            opacity: leftCardIn,
            transform: `translateY(${interpolate(leftCardIn, [0, 1], [40, 0])}px)`,
          }}
        >
          <div style={{ fontSize: 26, fontWeight: 700, color: "#A1A1AA", marginBottom: 10 }}>{leftCardLabel}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: isVertical ? 56 : 54, lineHeight: 1.2, fontWeight: 900 }}>{leftCardValue}</span>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                backgroundColor: "#DC2626",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 26,
                fontWeight: 900,
              }}
            >
              ↓
            </span>
          </div>
          <div style={{ marginTop: 10, fontSize: 25, fontWeight: 700, color: "#F87171", lineHeight: 1.3 }}>
            {leftCardSub}
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#141518",
            color: "#F8FAFC",
            borderRadius: 22,
            padding: "28px 34px",
            minWidth: isVertical ? "auto" : 430,
            boxShadow: "0 24px 55px rgba(0,0,0,0.28)",
            opacity: rightCardIn,
            transform: `translateY(${interpolate(rightCardIn, [0, 1], [40, 0])}px)`,
          }}
        >
          <div style={{ fontSize: 26, fontWeight: 700, color: "#A1A1AA", marginBottom: 10 }}>{rightCardLabel}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: isVertical ? 56 : 54, lineHeight: 1.2, fontWeight: 900 }}>{rightCardValue}</span>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                backgroundColor: "#16A34A",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 26,
                fontWeight: 900,
              }}
            >
              ↑
            </span>
          </div>
          <div style={{ marginTop: 10, fontSize: 25, fontWeight: 700, color: "#4ADE80", lineHeight: 1.3 }}>
            {rightCardSub}
          </div>
        </div>
      </div>

      {/* Animated SVG Red -> Green Gradient Area Chart */}
      <div
        style={{
          position: "absolute",
          left: isVertical ? 40 : 120,
          right: isVertical ? 40 : 120,
          bottom: isVertical ? 230 : 72,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 8,
        }}
      >
        <svg width={svgW} height={svgH} viewBox="0 0 1000 440">
          <defs>
            <linearGradient id="voxCurveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#DC2626" stopOpacity="0.65" />
              <stop offset="42%" stopColor="#DC2626" stopOpacity="0.45" />
              <stop offset="56%" stopColor="#16A34A" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#16A34A" stopOpacity="0.72" />
            </linearGradient>
            <linearGradient id="voxStrokeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#DC2626" />
              <stop offset="48%" stopColor="#EF4444" />
              <stop offset="56%" stopColor="#22C55E" />
              <stop offset="100%" stopColor="#16A34A" />
            </linearGradient>
            <clipPath id="chartRevealClip">
              <rect x="0" y="0" width={chartReveal * 10} height="440" />
            </clipPath>
          </defs>

          {/* Horizontal Grid Lines + Y Labels */}
          {[40, 155, 270, 385].map((y, idx) => (
            <g key={y}>
              <line x1="30" y1={y} x2="900" y2={y} stroke="rgba(17,19,24,0.14)" strokeWidth="2" />
              <text x="920" y={y + 8} fill="#18181B" fontSize="24" fontWeight="800">
                {yLabels[idx] ?? ""}
              </text>
            </g>
          ))}

          {/* Red -> Green Area Fill + Curve */}
          <g clipPath="url(#chartRevealClip)">
            <path
              d="M 30 385 L 30 335 L 140 315 L 245 322 L 360 302 L 485 280 L 580 245 L 690 212 L 800 112 L 900 58 L 900 385 Z"
              fill="url(#voxCurveGrad)"
            />
            <path
              d="M 30 335 L 140 315 L 245 322 L 360 302 L 485 280 L 580 245 L 690 212 L 800 112 L 900 58"
              fill="none"
              stroke="url(#voxStrokeGrad)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Dashed Curved Trend Arrow */}
          <path
            d="M 245 330 Q 520 375 785 135"
            fill="none"
            stroke="#111318"
            strokeWidth="4"
            strokeDasharray="12 10"
            strokeDashoffset={arrowDraw}
          />

          {/* Highlighted Start & End Data Nodes */}
          <circle cx="245" cy="322" r="14" fill="#DC2626" stroke="#FFFFFF" strokeWidth="5" opacity={leftCardIn} />
          <circle cx="800" cy="112" r="15" fill="#16A34A" stroke="#FFFFFF" strokeWidth="5" opacity={rightCardIn} />

          {/* Bottom Axis + X Labels */}
          <line x1="30" y1="385" x2="900" y2="385" stroke="#18181B" strokeWidth="3" />
          {[30, 320, 610, 860].map((x, idx) => (
            <text key={x} x={x} y="424" fill="#18181B" fontSize="24" fontWeight="800">
              {xLabels[idx] ?? ""}
            </text>
          ))}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
