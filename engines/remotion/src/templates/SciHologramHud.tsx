import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 73 — Cyan 3D Hologram Wireframe & JARVIS Telemetry HUD.
 */
export const SciHologramHud: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const topLeft = String(props.topLeft ?? "HOLOGRAM CORE // v9.4");
  const topRight = String(props.topRight ?? "SYS ONLINE • 99.8%");
  const bottomTag = String(props.bottomTag ?? "TARGET MATRIX LOCKED • 3D SCAN COMPLETE");

  const outerSpin = interpolate(frame, [0, durationInFrames], [0, 90]);
  const innerSpin = interpolate(frame, [0, durationInFrames], [0, -120]);
  const hudIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#02070C",
        backgroundImage: "radial-gradient(circle at 50% 50%, #073042 0%, #031018 70%, #02060A 100%)",
        color: "#67E8F9",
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
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          justifyContent: "space-between",
          gap: 12,
          fontFamily: "'Courier New', monospace",
          fontSize: 22,
          fontWeight: 900,
          opacity: hudIn,
        }}
      >
        <span>{topLeft}</span>
        <span>{topRight}</span>
      </div>

      <svg width="100%" height="100%" viewBox="0 0 1200 720">
        <g transform={`translate(600, 360) rotate(${outerSpin})`}>
          <circle cx={0} cy={0} r={245} fill="none" stroke="#06B6D4" strokeWidth={3.5} strokeDasharray="34 16" />
        </g>
        <g transform={`translate(600, 360) rotate(${innerSpin})`}>
          <circle cx={0} cy={0} r={198} fill="none" stroke="#22D3EE" strokeWidth={2.5} strokeDasharray="10 10" />
        </g>
        <ellipse cx={600} cy={360} rx={142} ry={52} fill="none" stroke="#67E8F9" strokeWidth={2.5} />
        <ellipse cx={600} cy={360} rx={52} ry={142} fill="none" stroke="#67E8F9" strokeWidth={2.5} />
        <circle cx={600} cy={360} r={142} fill="rgba(34,211,238,0.08)" stroke="#A5F3FC" strokeWidth={3} />
        <circle cx={600} cy={360} r={22 + 4 * Math.sin(frame * 0.2)} fill="#22D3EE" />
      </svg>

      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 116 : 48,
          left: "50%",
          transform: "translateX(-50%)",
          border: "2px solid #22D3EE",
          backgroundColor: "rgba(6, 182, 212, 0.14)",
          padding: "12px 32px",
          borderRadius: 10,
          fontSize: isVertical ? 22 : 24,
          fontWeight: 900,
          lineHeight: 1.24,
          textAlign: "center",
          maxWidth: "88%",
        }}
      >
        {bottomTag}
      </div>
    </AbsoluteFill>
  );
};
