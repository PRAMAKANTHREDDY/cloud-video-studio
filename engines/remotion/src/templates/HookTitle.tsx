import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

export const HookTitle: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const eyebrow = String(props.eyebrow ?? "DEEP DIVE");
  const title = String(props.title ?? "The Untold Story");
  const subtitle = String(props.subtitle ?? "");
  const highlightWord = String(props.highlightWord ?? "");
  const accent = String(props.accent ?? theme.accent ?? "#FACC15");

  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const subEnter = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 16, stiffness: 110 } });
  const barWidth = interpolate(frame, [4, 24], [0, 140], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subtleDrift = interpolate(frame, [0, durationInFrames], [1, 1.04]);

  const renderTitle = () => {
    if (!highlightWord || !title.toLowerCase().includes(highlightWord.toLowerCase())) {
      return title;
    }
    const regex = new RegExp(`(${highlightWord.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig");
    const parts = title.split(regex);
    return parts.map((part, idx) =>
      part.toLowerCase() === highlightWord.toLowerCase() ? (
        <span
          key={idx}
          style={{
            backgroundColor: accent,
            color: "#090D16",
            padding: "4px 16px",
            borderRadius: 10,
            display: "inline-block",
            transform: `rotate(-1deg) scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
          }}
        >
          {part}
        </span>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      ),
    );
  };

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "180px 72px 260px" : "96px 140px",
        background: `radial-gradient(circle at 20% 20%, ${accent}24, transparent 48%), radial-gradient(circle at 80% 80%, ${theme.accentSecondary ?? "#38BDF8"}20, transparent 48%), ${theme.background ?? "#0B0E14"}`,
        transform: `scale(${subtleDrift})`,
      }}
    >
      <div
        style={{
          maxWidth: isVertical ? 940 : 1480,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: isVertical ? "center" : "flex-start",
          textAlign: isVertical ? "center" : "left",
          gap: 28,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            opacity: enter,
            transform: `translateY(${interpolate(enter, [0, 1], [20, 0])}px)`,
          }}
        >
          <div style={{ width: barWidth, height: 6, borderRadius: 99, backgroundColor: accent }} />
          <span
            style={{
              fontSize: isVertical ? 30 : 24,
              fontWeight: 800,
              letterSpacing: "0.22em",
              color: accent,
              textTransform: "uppercase",
            }}
          >
            {eyebrow}
          </span>
        </div>

        <h1
          style={{
            margin: 0,
            fontSize: isVertical ? 84 : 96,
            lineHeight: 1.08,
            fontWeight: 900,
            letterSpacing: "-0.025em",
            opacity: enter,
            transform: `translateY(${interpolate(enter, [0, 1], [36, 0])}px)`,
          }}
        >
          {renderTitle()}
        </h1>

        {subtitle ? (
          <p
            style={{
              margin: 0,
              fontSize: isVertical ? 38 : 34,
              lineHeight: 1.4,
              color: theme.textMuted ?? "#94A3B8",
              maxWidth: isVertical ? 840 : 1120,
              opacity: subEnter,
              transform: `translateY(${interpolate(subEnter, [0, 1], [24, 0])}px)`,
            }}
          >
            {subtitle}
          </p>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
