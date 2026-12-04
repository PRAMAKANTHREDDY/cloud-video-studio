import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 74 — Cyberpunk Acid-Yellow & Magenta Glitch Terminal.
 */
export const SciCyberpunkGlitch: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const topLeft = String(props.topLeft ?? "NETRUNNER // V2.0");
  const topRight = String(props.topRight ?? "SEC_OVERRIDE_ACTIVE");
  const headline = String(props.headline ?? "SYSTEM BREACH");
  const subtitle = String(props.subtitle ?? "FIREWALL BYPASSED IN 0.42 SEC");

  const panelIn = spring({ frame, fps, config: { damping: 12, stiffness: 150 } });
  const barPct = interpolate(frame, [4, 32], [10, 84], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glitchJitter = frame % 7 < 2 ? 6 : 3;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#09050E",
        color: "#FACC15",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 36px 96px" : "48px 56px",
        overflow: "hidden",
      }}
    >
      {/* Drifting Glitch Slice Bars */}
      <div
        style={{
          position: "absolute",
          top: `${(frame * 3) % 85}%`,
          left: 0,
          right: 0,
          height: 14,
          backgroundColor: "rgba(236, 72, 153, 0.42)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: `${(frame * 2) % 75}%`,
          left: 0,
          right: 0,
          height: 10,
          backgroundColor: "rgba(34, 211, 238, 0.38)",
        }}
      />

      <div
        style={{
          width: "100%",
          height: "100%",
          border: "4px solid #FACC15",
          backgroundColor: "rgba(15, 10, 28, 0.88)",
          padding: isVertical ? "36px 32px" : "48px 64px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          opacity: panelIn,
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
            fontWeight: 900,
            color: "#EC4899",
          }}
        >
          <span>{topLeft}</span>
          <span>{topRight}</span>
        </div>

        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: isVertical ? 68 : 96,
              fontWeight: 900,
              lineHeight: 1.24,
              paddingTop: 10,
              color: "#FACC15",
              textShadow: `-${glitchJitter}px 0 #EC4899, ${glitchJitter}px 0 #22D3EE`,
            }}
          >
            {headline}
          </div>
          <div
            style={{
              fontSize: isVertical ? 28 : 30,
              fontWeight: 800,
              lineHeight: 1.28,
              color: "#22D3EE",
            }}
          >
            {subtitle}
          </div>
        </div>

        <div style={{ height: 22, backgroundColor: "#1E1B4B", border: "2px solid #EC4899" }}>
          <div
            style={{
              width: `${barPct}%`,
              height: "100%",
              background: "linear-gradient(90deg, #EC4899, #FACC15)",
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
