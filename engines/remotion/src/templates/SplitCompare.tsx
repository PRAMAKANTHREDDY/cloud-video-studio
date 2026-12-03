import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

export const SplitCompare: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const heading = String(props.heading ?? "COMPARISON");
  const leftLabel = String(props.leftLabel ?? "BEFORE");
  const leftValue = String(props.leftValue ?? "8 min");
  const leftDetail = String(props.leftDetail ?? "Sequential single runner");
  const rightLabel = String(props.rightLabel ?? "AFTER");
  const rightValue = String(props.rightValue ?? "45 sec");
  const rightDetail = String(props.rightDetail ?? "Parallel clip matrix + cache");
  const accent = String(props.accent ?? theme.accent ?? "#FACC15");

  const leftSpring = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const rightSpring = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 16, stiffness: 110 } });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "170px 56px 240px" : "80px 120px",
        backgroundColor: theme.background ?? "#0B0E14",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: isVertical ? 960 : 1560,
          display: "flex",
          flexDirection: "column",
          gap: 36,
        }}
      >
        <div
          style={{
            textAlign: "center",
            fontSize: isVertical ? 34 : 30,
            fontWeight: 900,
            letterSpacing: "0.2em",
            color: theme.textMuted ?? "#94A3B8",
            textTransform: "uppercase",
          }}
        >
          {heading}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: isVertical ? "column" : "row",
            gap: 32,
            alignItems: "stretch",
          }}
        >
          <div
            style={{
              flex: 1,
              backgroundColor: "#1F161B",
              border: "2px solid rgba(248,113,113,0.45)",
              borderRadius: 24,
              padding: isVertical ? "48px 40px" : "64px 52px",
              display: "flex",
              flexDirection: "column",
              gap: 18,
              opacity: leftSpring,
              transform: `translateX(${interpolate(leftSpring, [0, 1], [-40, 0])}px)`,
            }}
          >
            <span style={{ fontSize: 24, fontWeight: 800, color: "#F87171", letterSpacing: "0.14em" }}>
              {leftLabel}
            </span>
            <span style={{ fontSize: isVertical ? 84 : 96, fontWeight: 900, color: "#FEE2E2" }}>
              {leftValue}
            </span>
            <span style={{ fontSize: 30, color: "#FCA5A5", lineHeight: 1.35 }}>{leftDetail}</span>
          </div>

          <div
            style={{
              flex: 1,
              backgroundColor: "#10211B",
              border: `2px solid ${accent}`,
              borderRadius: 24,
              padding: isVertical ? "48px 40px" : "64px 52px",
              display: "flex",
              flexDirection: "column",
              gap: 18,
              boxShadow: `0 24px 70px ${accent}22`,
              opacity: rightSpring,
              transform: `translateX(${interpolate(rightSpring, [0, 1], [40, 0])}px)`,
            }}
          >
            <span style={{ fontSize: 24, fontWeight: 800, color: accent, letterSpacing: "0.14em" }}>
              {rightLabel}
            </span>
            <span style={{ fontSize: isVertical ? 84 : 96, fontWeight: 900, color: "#FFFFFF" }}>
              {rightValue}
            </span>
            <span style={{ fontSize: 30, color: "#CBD5E1", lineHeight: 1.35 }}>{rightDetail}</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
