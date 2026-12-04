import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 79 — Relativistic Spacetime Gravity Well & Black Hole Horizon.
 */
export const SciSpacetimeWell: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const title = String(props.title ?? "EVENT HORIZON // SPACETIME CURVATURE");
  const subtitle = String(props.subtitle ?? "");

  const titleIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const ringPulse = 1 + 0.04 * Math.sin(frame * 0.16);
  const depthDip = interpolate(frame, [0, durationInFrames], [48, 76]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#030407",
        color: "#FFFFFF",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: isVertical ? 128 : 48,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: "column",
          gap: 16,
          opacity: titleIn,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 36 : 38,
            fontWeight: 900,
            lineHeight: 1.24,
            color: "#FDBA74",
            letterSpacing: 1.5,
          }}
        >
          {title}
        </div>
        {subtitle ? (
          <div style={{ fontSize: 26, fontWeight: 700, color: "#94A3B8", lineHeight: 1.26 }}>{subtitle}</div>
        ) : null}
      </div>

      <svg width="100%" height="100%" viewBox="0 0 1200 720">
        {Array.from({ length: 9 }, (_, i) => (
          <path
            key={i}
            d={`M 120 ${290 + i * 26} Q 600 ${320 + i * depthDip}, 1080 ${290 + i * 26}`}
            fill="none"
            stroke="#38BDF8"
            strokeWidth={2.4}
            opacity={0.55}
          />
        ))}
        <g transform={`translate(600, 320) scale(${ringPulse})`}>
          <ellipse cx={0} cy={0} rx={285} ry={70} fill="none" stroke="#FB923C" strokeWidth={14} opacity={0.86} />
          <ellipse cx={0} cy={0} rx={215} ry={46} fill="none" stroke="#FDE047" strokeWidth={6} />
          <circle cx={0} cy={0} r={110} fill="#000000" stroke="#FDBA74" strokeWidth={5} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
