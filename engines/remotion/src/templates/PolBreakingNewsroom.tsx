import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 70 — Live Political Crisis Breaking Newsroom Chyron.
 */
export const PolBreakingNewsroom: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const liveTag = String(props.liveTag ?? "LIVE • CAPITAL BUREAU");
  const timeLabel = String(props.timeLabel ?? "21:45 IST");
  const kicker = String(props.kicker ?? "BREAKING POLITICAL UPDATE");
  const headline = String(props.headline ?? "EMERGENCY CABINET SESSION CALLED AFTER VOTE DEADLOCK");
  const tickerTag = String(props.tickerTag ?? "BREAKING");
  const tickerText = String(props.tickerText ?? "OPPOSITION DEMANDS FLOOR TEST WITHIN 48 HOURS");

  const slabIn = spring({ frame, fps, config: { damping: 14, stiffness: 135 } });
  const blink = 0.4 + 0.6 * Math.abs(Math.sin(frame * 0.22));
  const tickerShift = interpolate(frame, [0, durationInFrames], [0, -140]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0D0405",
        backgroundImage: "radial-gradient(circle at 50% 40%, #7F1D1D 0%, #1F080A 65%, #090304 100%)",
        color: "#FFFFFF",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 36px 96px" : "52px 68px",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      {/* Top LIVE Badge + Clock */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            backgroundColor: "#DC2626",
            padding: "10px 26px",
            borderRadius: 10,
          }}
        >
          <div style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: "#FFFFFF", opacity: blink }} />
          <span style={{ fontSize: isVertical ? 22 : 24, fontWeight: 900, letterSpacing: 2, lineHeight: 1.24 }}>
            {liveTag}
          </span>
        </div>
        <div
          style={{
            fontFamily: "'Courier New', monospace",
            fontSize: isVertical ? 26 : 30,
            fontWeight: 900,
            color: "#FCA5A5",
          }}
        >
          {timeLabel}
        </div>
      </div>

      {/* Main White Breaking Headline Slab */}
      <div
        style={{
          backgroundColor: "rgba(255,255,255,0.97)",
          color: "#111827",
          borderLeft: "16px solid #DC2626",
          borderRadius: 12,
          padding: isVertical ? "40px 34px" : "48px 56px",
          boxShadow: "0 28px 72px rgba(0,0,0,0.65)",
          display: "flex",
          flexDirection: "column",
          gap: 24,
          opacity: slabIn,
          transform: `translateY(${interpolate(slabIn, [0, 1], [45, 0])}px)`,
        }}
      >
        <div style={{ fontSize: 24, fontWeight: 900, color: "#DC2626", letterSpacing: 2, lineHeight: 1.24 }}>
          {kicker}
        </div>
        <div style={{ fontSize: isVertical ? 48 : 58, fontWeight: 900, lineHeight: 1.24 }}>{headline}</div>
      </div>

      {/* Bottom Breaking Ticker */}
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          borderRadius: 10,
          overflow: "hidden",
          border: "2px solid rgba(255,255,255,0.3)",
        }}
      >
        <div
          style={{
            backgroundColor: "#FACC15",
            color: "#111827",
            padding: "16px 32px",
            fontSize: 26,
            fontWeight: 900,
            lineHeight: 1.24,
            flexShrink: 0,
            zIndex: 2,
          }}
        >
          {tickerTag}
        </div>
        <div
          style={{
            flex: 1,
            backgroundColor: "#111827",
            color: "#F8FAFC",
            padding: "16px 28px",
            fontSize: 26,
            fontWeight: 800,
            lineHeight: 1.24,
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ display: "inline-block", transform: `translateX(${tickerShift}px)` }}>
            {tickerText} &nbsp;&nbsp;&bull;&nbsp;&nbsp; {tickerText}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
