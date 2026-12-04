import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 39 — Bold Swiss Kinetic Typography & High-Contrast Editorial Stamp (Vox Fast Hook / Keynote).
 * Works cleanly in both 9:16 Shorts and 16:9 Long-Form.
 */
export const SwissKineticStamp: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stampTag = String(props.stampTag ?? "EXPOSED");
  const leadText = String(props.leadText ?? "THE");
  const highlightText = String(props.highlightText ?? "TRUTH");
  const subline = String(props.subline ?? "");
  const highlightColor = String(props.highlightColor ?? "#E5FB00");
  const accentColor = String(props.accentColor ?? "#DC2626");

  const gridFade = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const stampIn = spring({ frame: Math.max(0, frame - 3), fps, config: { damping: 12, stiffness: 190 } });
  const wordIn = spring({ frame: Math.max(0, frame - 5), fps, config: { damping: 13, stiffness: 150 } });
  const blockWipe = interpolate(frame, [8, 22], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const barSweep = interpolate(frame, [14, 28], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subIn = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#040507",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "140px 56px 120px" : "80px 120px",
        overflow: "hidden",
      }}
    >
      {/* Swiss structural hairline grid */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: 0.28 * gridFade,
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.22) 1px, transparent 1px)",
          backgroundSize: isVertical ? "180px 180px" : "240px 240px",
        }}
      />

      {/* Top-left editorial stamp tag */}
      {stampTag ? (
        <div
          style={{
            position: "absolute",
            top: isVertical ? 148 : 88,
            left: isVertical ? 64 : 158,
            backgroundColor: accentColor,
            color: "#FFFFFF",
            padding: "8px 20px",
            fontSize: isVertical ? 30 : 28,
            fontWeight: 900,
            letterSpacing: 2.5,
            lineHeight: 1.24,
            transform: `scale(${interpolate(stampIn, [0, 1], [1.45, 1])})`,
            opacity: stampIn,
          }}
        >
          {stampTag}
        </div>
      ) : null}

      {/* Main kinetic headline lockup */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 32,
          maxWidth: isVertical ? 960 : 1620,
          transform: `scale(${interpolate(wordIn, [0, 1], [0.92, 1])})`,
          opacity: wordIn,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center",
            gap: isVertical ? 22 : 34,
          }}
        >
          {leadText ? (
            <span
              style={{
                fontSize: isVertical ? 96 : 154,
                fontWeight: 900,
                lineHeight: 1.24,
                paddingTop: 10,
                color: "#F8F7F2",
                letterSpacing: -1,
              }}
            >
              {leadText}
            </span>
          ) : null}

          <span
            style={{
              position: "relative",
              display: "inline-block",
              padding: isVertical ? "8px 26px" : "10px 34px",
              fontSize: isVertical ? 96 : 154,
              fontWeight: 900,
              lineHeight: 1.24,
              paddingTop: 14,
              color: "#040507",
              letterSpacing: -1,
            }}
          >
            <span
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: highlightColor,
                transformOrigin: "left center",
                transform: `scaleX(${blockWipe / 100})`,
                zIndex: 0,
              }}
            />
            <span style={{ position: "relative", zIndex: 1 }}>{highlightText}</span>
          </span>
        </div>

        {/* Crimson accent underline bar */}
        <div
          style={{
            width: isVertical ? "88%" : "82%",
            height: isVertical ? 14 : 18,
            backgroundColor: accentColor,
            transformOrigin: "left center",
            transform: `scaleX(${barSweep / 100})`,
          }}
        />

        {subline ? (
          <div
            style={{
              marginTop: 8,
              fontSize: isVertical ? 36 : 34,
              fontWeight: 700,
              lineHeight: 1.3,
              color: "#CBD5E1",
              textAlign: "center",
              maxWidth: isVertical ? 860 : 1180,
              opacity: subIn,
              transform: `translateY(${interpolate(subIn, [0, 1], [16, 0])}px)`,
            }}
          >
            {subline}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
