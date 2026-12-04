import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 75 — Deep Space Starship Orbital Transfer HUD.
 */
export const SciStarshipOrbit: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headerLeft = String(props.headerLeft ?? "ORBITAL TRAJECTORY // INTERPLANETARY");
  const clock = String(props.clock ?? "T+04:18:09");
  const fromBody = String(props.fromBody ?? "EARTH");
  const toBody = String(props.toBody ?? "MARS");
  const velocity = String(props.velocity ?? "VELOCITY: 28,400 KM/H");
  const deltaV = String(props.deltaV ?? "DELTA-V: 4.3 KM/S");
  const apogee = String(props.apogee ?? "APOGEE: 225M KM");

  const t = interpolate(frame, [4, durationInFrames], [0.1, 0.86], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  // Quadratic Bezier point P(t) between (200,480) -> ctrl (600,110) -> (1000,280)
  const qx = (1 - t) * (1 - t) * 200 + 2 * (1 - t) * t * 600 + t * t * 1000;
  const qy = (1 - t) * (1 - t) * 480 + 2 * (1 - t) * t * 110 + t * t * 280;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#030406",
        color: "#FFFFFF",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 40px 96px" : "48px 68px",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          justifyContent: "space-between",
          gap: 12,
          fontFamily: "'Courier New', monospace",
          fontSize: 22,
          fontWeight: 800,
          color: "#94A3B8",
          opacity: headerIn,
        }}
      >
        <span>{headerLeft}</span>
        <span>{clock}</span>
      </div>

      <svg width="100%" height={isVertical ? 680 : 480} viewBox="0 0 1200 620">
        <path d="M 200 480 Q 600 110, 1000 280" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="10 10" />
        <circle cx={200} cy={480} r={38} fill="#1D4ED8" stroke="#FFFFFF" strokeWidth={3} />
        <text x={200} y={550} textAnchor="middle" fill="#FFFFFF" fontSize={26} fontWeight={900}>
          {fromBody}
        </text>
        <circle cx={1000} cy={280} r={30} fill="#DC2626" stroke="#FFFFFF" strokeWidth={3} />
        <text x={1000} y={342} textAnchor="middle" fill="#FFFFFF" fontSize={26} fontWeight={900}>
          {toBody}
        </text>

        {/* Moving Golden Spacecraft Chevron */}
        <circle cx={qx} cy={qy} r={16} fill="#FACC15" />
      </svg>

      <div
        style={{
          borderTop: "2px solid #334155",
          paddingTop: 24,
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          justifyContent: "space-between",
          gap: 16,
          fontFamily: "'Courier New', monospace",
          fontSize: isVertical ? 26 : 26,
          fontWeight: 900,
        }}
      >
        <span>{velocity}</span>
        <span style={{ color: "#FACC15" }}>{deltaV}</span>
        <span>{apogee}</span>
      </div>
    </AbsoluteFill>
  );
};
