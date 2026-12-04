import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 62 — Viral Comedy / Commentary Reaction Pop-Up & Sunburst Sticker Burst.
 */
export const ComedyReactionBurst: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headline = String(props.headline ?? "WAIT WHAT?!");
  const subtitle = String(props.subtitle ?? "BEST REACTION MOMENT");
  const topSticker = String(props.topSticker ?? "NO WAY!!");
  const bottomSticker = String(props.bottomSticker ?? "CHAOS 100%");

  const raySpin = interpolate(frame, [0, durationInFrames], [0, 26]);
  const cardBounce = spring({ frame, fps, config: { damping: 9, stiffness: 185 } });
  const s1In = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 11, stiffness: 180 } });
  const s2In = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 11, stiffness: 180 } });

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 50%, #FACC15 0%, #FB923C 55%, #EA580C 100%)",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Rotating Sunburst Rays */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `rotate(${raySpin}deg)`,
          pointerEvents: "none",
        }}
      >
        {Array.from({ length: 15 }, (_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 2200,
              height: 86,
              backgroundColor: "rgba(255,255,255,0.16)",
              transformOrigin: "0 50%",
              transform: `translateY(-50%) rotate(${i * 24}deg)`,
            }}
          />
        ))}
      </div>

      {/* Top Left Sticker */}
      {topSticker ? (
        <div
          style={{
            position: "absolute",
            top: isVertical ? 180 : 76,
            left: isVertical ? 56 : 108,
            backgroundColor: "#FFFFFF",
            border: "6px solid #111318",
            boxShadow: "8px 8px 0 #111318",
            padding: "12px 28px",
            borderRadius: 22,
            fontSize: isVertical ? 32 : 34,
            fontWeight: 900,
            lineHeight: 1.24,
            color: "#EC4899",
            opacity: s1In,
            transform: `rotate(-12deg) scale(${s1In})`,
          }}
        >
          {topSticker}
        </div>
      ) : null}

      {/* Bottom Right Sticker */}
      {bottomSticker ? (
        <div
          style={{
            position: "absolute",
            bottom: isVertical ? 190 : 88,
            right: isVertical ? 56 : 104,
            backgroundColor: "#22D3EE",
            border: "6px solid #111318",
            boxShadow: "8px 8px 0 #111318",
            padding: "12px 28px",
            borderRadius: 999,
            fontSize: isVertical ? 30 : 32,
            fontWeight: 900,
            lineHeight: 1.24,
            color: "#111318",
            opacity: s2In,
            transform: `rotate(10deg) scale(${s2In})`,
          }}
        >
          {bottomSticker}
        </div>
      ) : null}

      {/* Elastic Comic-Bordered Center Reaction Bubble */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          maxWidth: isVertical ? "90%" : 1080,
          backgroundColor: "#FFFFFF",
          border: "8px solid #111318",
          boxShadow: "16px 16px 0 #111318",
          borderRadius: 34,
          padding: isVertical ? "44px 40px" : "48px 76px",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          gap: 24,
          opacity: cardBounce,
          transform: `rotate(-2deg) scale(${interpolate(cardBounce, [0, 1], [0.55, 1])})`,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 76 : 104,
            fontWeight: 900,
            lineHeight: 1.24,
            paddingTop: 10,
            color: "#EA580C",
            WebkitTextStroke: "3px #111318",
            textShadow: "5px 5px 0 #111318",
          }}
        >
          {headline}
        </div>
        {subtitle ? (
          <div
            style={{
              fontSize: isVertical ? 32 : 34,
              fontWeight: 900,
              lineHeight: 1.26,
              color: "#111318",
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
