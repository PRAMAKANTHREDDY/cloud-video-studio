import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 56 — Pop-Art Comic Book / Manga Multi-Panel Action Split.
 */
export const ComicActionPanels: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const leftTag = String(props.leftTag ?? "ISSUE #01");
  const leftTitle = String(props.leftTitle ?? "WAIT FOR THE DROP!");
  const rightTitle = String(props.rightTitle ?? "SCENE STEALER!");
  const rightBadge = String(props.rightBadge ?? "10 / 10 HYPE");
  const burstText = String(props.burstText ?? "PLOT TWIST!");

  const p1In = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  const p2In = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 140 } });
  const p3In = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 140 } });
  const burstIn = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 10, stiffness: 190 } });
  const spin = interpolate(frame, [0, durationInFrames], [0, 32]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FACC15",
        backgroundImage: "radial-gradient(rgba(0,0,0,0.16) 2px, transparent 2px)",
        backgroundSize: "16px 16px",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 34px 96px" : "42px 44px",
        overflow: "hidden",
      }}
    >
      {/* 3 Slamming Comic Panels */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          gap: 24,
        }}
      >
        {/* Cyan Panel */}
        <div
          style={{
            flex: 1,
            backgroundColor: "#22D3EE",
            border: "8px solid #111318",
            boxShadow: "12px 12px 0 #111318",
            padding: 36,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            opacity: p1In,
            transform: `translateY(${interpolate(p1In, [0, 1], [-80, 0])}px)`,
          }}
        >
          <div
            style={{
              alignSelf: "flex-start",
              backgroundColor: "#111318",
              color: "#FFFFFF",
              padding: "8px 20px",
              fontSize: 24,
              fontWeight: 900,
              lineHeight: 1.24,
            }}
          >
            {leftTag}
          </div>
          <div
            style={{
              fontSize: isVertical ? 48 : 48,
              fontWeight: 900,
              lineHeight: 1.24,
              color: "#111318",
            }}
          >
            {leftTitle}
          </div>
        </div>

        {/* Hot-Pink Manga Speed-Lines Panel */}
        <div
          style={{
            flex: 1,
            position: "relative",
            backgroundColor: "#EC4899",
            border: "8px solid #111318",
            boxShadow: "12px 12px 0 #111318",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: p2In,
            transform: `scale(${interpolate(p2In, [0, 1], [0.85, 1])})`,
          }}
        >
          <svg
            width="600"
            height="600"
            viewBox="0 0 400 400"
            style={{ opacity: 0.28, transform: `rotate(${spin}deg)` }}
          >
            {Array.from({ length: 12 }, (_, idx) => (
              <polygon
                key={idx}
                points="200,200 185,0 215,0"
                fill="#FFFFFF"
                transform={`rotate(${idx * 30} 200 200)`}
              />
            ))}
          </svg>
        </div>

        {/* Ivory Panel */}
        <div
          style={{
            flex: 1,
            backgroundColor: "#FFFBEB",
            border: "8px solid #111318",
            boxShadow: "12px 12px 0 #111318",
            padding: 36,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            alignItems: "flex-end",
            textAlign: "right",
            gap: 24,
            opacity: p3In,
            transform: `translateY(${interpolate(p3In, [0, 1], [80, 0])}px)`,
          }}
        >
          <div
            style={{
              fontSize: isVertical ? 46 : 44,
              fontWeight: 900,
              lineHeight: 1.24,
              color: "#111318",
            }}
          >
            {rightTitle}
          </div>
          <div
            style={{
              backgroundColor: "#EC4899",
              color: "#FFFFFF",
              padding: "10px 22px",
              border: "5px solid #111318",
              fontSize: 24,
              fontWeight: 900,
              lineHeight: 1.24,
            }}
          >
            {rightBadge}
          </div>
        </div>
      </div>

      {/* Center Popping Action Burst */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: `translate(-50%, -50%) rotate(-6deg) scale(${interpolate(burstIn, [0, 1], [0.4, 1])})`,
          opacity: burstIn,
          backgroundColor: "#FDE047",
          border: "8px solid #111318",
          boxShadow: "12px 12px 0 #111318",
          padding: isVertical ? "24px 44px" : "28px 54px",
          fontSize: isVertical ? 54 : 64,
          fontWeight: 900,
          lineHeight: 1.24,
          color: "#111318",
          textAlign: "center",
          maxWidth: isVertical ? "88%" : "68%",
        }}
      >
        {burstText}
      </div>
    </AbsoluteFill>
  );
};
