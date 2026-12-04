import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface BlocNode {
  label: string;
  x: number;
  y: number;
  color?: string;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_BLOCS: BlocNode[] = [
  { label: "NATO", x: 380, y: 270, color: "#60A5FA" },
  { label: "QUAD", x: 800, y: 250, color: "#FACC15" },
  { label: "BRICS+", x: 640, y: 530, color: "#F87171" },
];

/**
 * Ref 72 — Global Alliance Bloc Sonar Radar.
 */
export const PolAllianceRadar: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const title = String(props.title ?? "GLOBAL ALLIANCE BLOC RADAR");
  const rawBlocs = Array.isArray(props.blocs) ? (props.blocs as BlocNode[]) : DEFAULT_BLOCS;
  const blocs = rawBlocs.length > 0 ? rawBlocs.slice(0, 4) : DEFAULT_BLOCS;

  const sweepDeg = interpolate(frame, [0, durationInFrames], [0, 360]);
  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#040A10",
        backgroundImage: "radial-gradient(circle at 50% 50%, #0F293A 0%, #061018 75%, #03070B 100%)",
        color: "#F8FAFC",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: isVertical ? 128 : 44,
          left: 56,
          right: 56,
          fontSize: isVertical ? 38 : 38,
          fontWeight: 900,
          lineHeight: 1.24,
          color: "#38BDF8",
          opacity: headerIn,
        }}
      >
        {title}
      </div>

      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1200 720"
        style={{ position: "absolute", inset: 0 }}
      >
        <circle cx={600} cy={380} r={110} fill="none" stroke="rgba(56,189,248,0.35)" strokeWidth={2} />
        <circle cx={600} cy={380} r={210} fill="none" stroke="rgba(56,189,248,0.28)" strokeWidth={2} />
        <circle cx={600} cy={380} r={300} fill="none" stroke="rgba(56,189,248,0.22)" strokeWidth={2} />

        {/* Rotating Radar Sweep Wedge */}
        <g transform={`translate(600, 380) rotate(${sweepDeg})`}>
          <path d="M 0 0 L 0 -300 A 300 300 0 0 1 260 -150 Z" fill="rgba(56,189,248,0.18)" />
          <line x1={0} y1={0} x2={260} y2={-150} stroke="#38BDF8" strokeWidth={3.5} />
        </g>

        {blocs.length >= 2 && (
          <line
            x1={blocs[0].x}
            y1={blocs[0].y}
            x2={blocs[1].x}
            y2={blocs[1].y}
            stroke="#38BDF8"
            strokeWidth={3}
            strokeDasharray="8 8"
          />
        )}

        {blocs.map((b, idx) => {
          const bIn = spring({ frame: Math.max(0, frame - idx * 6), fps, config: { damping: 14, stiffness: 130 } });
          const col = b.color ?? "#60A5FA";
          return (
            <g key={idx} opacity={bIn}>
              <circle cx={b.x} cy={b.y} r={46} fill="rgba(15,23,42,0.75)" stroke={col} strokeWidth={4} />
              <text x={b.x} y={b.y + 8} textAnchor="middle" fill="#FFFFFF" fontSize={22} fontWeight={900}>
                {b.label}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
