import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 95 — Pitch-Dark Luminous Gradient Bell Curve with Peak & Tail Threshold Callouts.
 */
export const VoxDarkGlowCurve: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const kicker = String(props.kicker ?? "VOTER SUPPORT");
  const peakValue = String(props.peakValue ?? "35 – 40%");
  const peakLabel = String(props.peakLabel ?? "ENOUGH TO WIN");
  const endValue = String(props.endValue ?? "15%");
  const endLabel = String(props.endLabel ?? "WINNING EDGE DISAPPEARS");

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const curveDraw = interpolate(frame, [4, 34], [1400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const calloutIn = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 14, stiffness: 135 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0D0D0F",
        backgroundImage: "radial-gradient(circle at 50% 48%, #18181D 0%, #0A0A0D 75%)",
        color: "#F8FAFC",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 40px 96px" : "56px 76px",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          fontSize: 28,
          fontWeight: 900,
          letterSpacing: 3,
          color: "#CBD5E1",
          lineHeight: 1.24,
          opacity: headerIn,
        }}
      >
        {kicker}
      </div>
      <div style={{ marginTop: 12, width: 48, height: 3, backgroundColor: "#64748B", opacity: headerIn }} />

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: isVertical ? "56%" : "56%",
          transform: "translate(-50%, -50%)",
          width: isVertical ? 980 : 1480,
          height: isVertical ? 760 : 620,
        }}
      >
        <svg width="100%" height="100%" viewBox="0 0 1200 620">
          <defs>
            <linearGradient id="curveGlowGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#86EFAC" />
              <stop offset="50%" stopColor="#FEF3C7" />
              <stop offset="100%" stopColor="#F87171" />
            </linearGradient>
            <filter id="lineBlur">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Axes */}
          <line x1={80} y1={130} x2={80} y2={530} stroke="rgba(148,163,184,0.35)" strokeWidth={2} />
          <line x1={80} y1={530} x2={1120} y2={530} stroke="rgba(148,163,184,0.35)" strokeWidth={2} />
          <line x1={80} y1={330} x2={1120} y2={330} stroke="rgba(148,163,184,0.22)" strokeWidth={2} strokeDasharray="4 6" />
          <line x1={80} y1={140} x2={1120} y2={140} stroke="rgba(148,163,184,0.22)" strokeWidth={2} strokeDasharray="4 6" />

          <text x={22} y={146} fill="#94A3B8" fontSize={20} fontWeight={700}>40%</text>
          <text x={22} y={336} fill="#94A3B8" fontSize={20} fontWeight={700}>20%</text>
          <text x={28} y={536} fill="#94A3B8" fontSize={20} fontWeight={700}>0%</text>

          {/* Luminous Bell Curve */}
          <path
            d="M 80 525 C 240 520, 460 140, 620 140 C 780 140, 960 320, 1110 385"
            fill="none"
            stroke="url(#curveGlowGrad)"
            strokeWidth={7}
            strokeLinecap="round"
            filter="url(#lineBlur)"
            strokeDasharray={1400}
            strokeDashoffset={curveDraw}
          />

          {/* Peak Callout */}
          <g opacity={calloutIn}>
            <circle cx={620} cy={140} r={9} fill="#FEF3C7" />
            <line x1={620} y1={140} x2={620} y2={92} stroke="#CBD5E1" strokeWidth={2} />
            <text x={620} y={44} textAnchor="middle" fill="#FFFFFF" fontSize={50} fontWeight={900}>
              {peakValue}
            </text>
            <text x={620} y={80} textAnchor="middle" fill="#CBD5E1" fontSize={20} fontWeight={800}>
              {peakLabel}
            </text>

            {/* Tail End Callout */}
            <circle cx={1110} cy={385} r={9} fill="#F87171" />
            <polyline points="1110,385 1065,445 970,445" fill="none" stroke="#FCA5A5" strokeWidth={2} />
            <text x={950} y={456} textAnchor="end" fill="#FCA5A5" fontSize={54} fontWeight={900}>
              {endValue}
            </text>
            <text x={950} y={490} textAnchor="end" fill="#CBD5E1" fontSize={18} fontWeight={800}>
              {endLabel}
            </text>
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};
