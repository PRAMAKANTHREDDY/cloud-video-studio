import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 77 — Quantum Qubit Bloch Sphere & Superposition Wave.
 */
export const SciQuantumBloch: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const title = String(props.title ?? "QUANTUM SUPERPOSITION // QUBIT |ψ⟩");
  const topState = String(props.topState ?? "|0⟩");
  const bottomState = String(props.bottomState ?? "|1⟩");

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const vecDeg = interpolate(frame, [0, durationInFrames], [18, 62]);
  const rad = ((vecDeg - 90) * Math.PI) / 180;
  const vx = 300 + 170 * Math.cos(rad);
  const vy = 270 + 170 * Math.sin(rad);

  const waveA = Array.from({ length: 60 }, (_, i) => {
    const x = 670 + i * 7.5;
    const y = 215 + 54 * Math.sin(i * 0.25 - frame * 0.16);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  const waveB = Array.from({ length: 60 }, (_, i) => {
    const x = 670 + i * 7.5;
    const y = 365 + 54 * Math.cos(i * 0.25 + frame * 0.16);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090A1F",
        backgroundImage: "radial-gradient(circle at 35% 50%, #1E1B4B 0%, #090A1F 75%)",
        color: "#F8FAFC",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 40px 96px" : "48px 68px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          fontSize: isVertical ? 36 : 40,
          fontWeight: 900,
          lineHeight: 1.24,
          color: "#A5B4FC",
          opacity: headerIn,
        }}
      >
        {title}
      </div>

      <svg width="100%" height={isVertical ? 760 : 540} viewBox="0 0 1160 540">
        <circle cx={300} cy={270} r={185} fill="rgba(99,102,241,0.14)" stroke="#818CF8" strokeWidth={4} />
        <ellipse cx={300} cy={270} rx={185} ry={52} fill="none" stroke="#6366F1" strokeWidth={2.5} strokeDasharray="8 6" />
        <line x1={300} y1={60} x2={300} y2={480} stroke="#A5B4FC" strokeWidth={2} />

        <line x1={300} y1={270} x2={vx} y2={vy} stroke="#FACC15" strokeWidth={7} strokeLinecap="round" />
        <circle cx={vx} cy={vy} r={12} fill="#FACC15" />

        <text x={300} y={40} textAnchor="middle" fill="#FFFFFF" fontSize={28} fontWeight={900}>
          {topState}
        </text>
        <text x={300} y={518} textAnchor="middle" fill="#FFFFFF" fontSize={28} fontWeight={900}>
          {bottomState}
        </text>

        <polyline points={waveA} fill="none" stroke="#38BDF8" strokeWidth={5.5} />
        <polyline points={waveB} fill="none" stroke="#F472B6" strokeWidth={5.5} />
      </svg>
    </AbsoluteFill>
  );
};
