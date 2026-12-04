import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 82 — Mecha / Exo-Suit Helmet Visor & Power-Core HUD.
 */
export const SciMechaVisor: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const topHud = String(props.topHud ?? "EXO-VISOR MK.VII • REACTOR 100%");
  const bottomHud = String(props.bottomHud ?? "LOCKED • THRUSTERS ARMED");

  const bootIn = spring({ frame, fps, config: { damping: 14, stiffness: 125 } });
  const pitchShift = Math.sin(frame * 0.08) * 14;
  const diamondRot = 45 + Math.sin(frame * 0.05) * 6;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#040A12",
        backgroundImage: "radial-gradient(circle at 50% 50%, #0B2738 0%, #040A12 78%)",
        color: "#38BDF8",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: isVertical ? 148 : 88,
          left: 56,
          right: 56,
          textAlign: "center",
          fontFamily: `'Courier New', ${theme.fontFamily ?? "monospace"}`,
          fontSize: isVertical ? 26 : 30,
          fontWeight: 900,
          color: "#67E8F9",
          lineHeight: 1.24,
          opacity: bootIn,
        }}
      >
        {topHud}
      </div>

      <svg width="100%" height="100%" viewBox="0 0 1200 720" style={{ opacity: bootIn }}>
        {/* Curved Futuristic Visor Borders */}
        <path
          d="M 100 76 Q 600 18, 1100 76 L 1150 360 L 1100 644 Q 600 702, 100 644 L 50 360 Z"
          fill="none"
          stroke="#0EA5E9"
          strokeWidth={6}
        />

        {/* Dynamic Pitch Ladders */}
        <g transform={`translate(0, ${pitchShift})`}>
          <line x1={180} y1={260} x2={280} y2={260} stroke="#38BDF8" strokeWidth={4} />
          <line x1={180} y1={360} x2={310} y2={360} stroke="#FACC15" strokeWidth={4} />
          <line x1={180} y1={460} x2={280} y2={460} stroke="#38BDF8" strokeWidth={4} />

          <line x1={920} y1={260} x2={1020} y2={260} stroke="#38BDF8" strokeWidth={4} />
          <line x1={890} y1={360} x2={1020} y2={360} stroke="#FACC15" strokeWidth={4} />
          <line x1={920} y1={460} x2={1020} y2={460} stroke="#38BDF8" strokeWidth={4} />
        </g>

        {/* Center Targeting Diamond */}
        <g transform={`translate(600, 360) rotate(${diamondRot})`}>
          <rect
            x={-72}
            y={-72}
            width={144}
            height={144}
            fill="rgba(56,189,248,0.08)"
            stroke="#FACC15"
            strokeWidth={4.5}
          />
        </g>
        <circle cx={600} cy={360} r={12} fill="#FACC15" />
      </svg>

      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 148 : 88,
          left: 56,
          right: 56,
          textAlign: "center",
          fontFamily: `'Courier New', ${theme.fontFamily ?? "monospace"}`,
          fontSize: isVertical ? 26 : 28,
          fontWeight: 900,
          color: "#FDE047",
          lineHeight: 1.24,
          opacity: bootIn,
        }}
      >
        {bottomHud}
      </div>
    </AbsoluteFill>
  );
};
