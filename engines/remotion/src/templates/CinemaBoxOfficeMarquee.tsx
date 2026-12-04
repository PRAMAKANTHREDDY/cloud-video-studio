import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 55 — Cinema / Tollywood Box-Office Marquee & Gold Award Spotlight.
 * Works natively in both 9:16 Shorts and 16:9 Long-Form.
 */
export const CinemaBoxOfficeMarquee: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const badge = String(props.badge ?? "BLOCKBUSTER");
  const headlineValue = String(props.headlineValue ?? "₹1,200 CR");
  const subtitle = String(props.subtitle ?? "WORLDWIDE BOX OFFICE RECORD");
  const starCount = Math.max(1, Math.min(5, Number(props.starCount ?? 5)));

  const cardIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const beamSweep = Math.sin(frame * 0.07) * 5;
  const bulbPhase = Math.floor(frame / 5) % 2;
  const bulbCount = isVertical ? 14 : 26;

  const valueScale = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 11, stiffness: 150 } });
  const sweepProgress = interpolate(frame, [0, durationInFrames], [0.85, 1.05]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#140628",
        backgroundImage:
          "radial-gradient(circle at 50% 44%, #4C1D95 0%, #240B47 54%, #110524 100%)",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Sweeping Golden Spotlight Cones */}
      <div
        style={{
          position: "absolute",
          top: -120,
          left: isVertical ? 60 : 180,
          width: 340,
          height: 1100,
          background: "linear-gradient(180deg, rgba(253,224,71,0.22), transparent 80%)",
          transform: `rotate(${-18 + beamSweep}deg)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -120,
          right: isVertical ? 60 : 180,
          width: 340,
          height: 1100,
          background: "linear-gradient(180deg, rgba(253,224,71,0.22), transparent 80%)",
          transform: `rotate(${18 - beamSweep}deg)`,
          pointerEvents: "none",
        }}
      />

      {/* Chasing Top & Bottom Marquee Bulbs */}
      {[true, false].map((isTop, rowIdx) => (
        <div
          key={rowIdx}
          style={{
            position: "absolute",
            top: isTop ? (isVertical ? 128 : 26) : undefined,
            bottom: !isTop ? (isVertical ? 96 : 26) : undefined,
            left: 40,
            right: 40,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          {Array.from({ length: bulbCount }, (_, i) => {
            const lit = (i + bulbPhase) % 2 === 0;
            return (
              <div
                key={i}
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  backgroundColor: lit ? "#FEF08A" : "#D97706",
                  boxShadow: lit ? "0 0 18px #FACC15" : "none",
                  opacity: lit ? 1 : 0.45,
                }}
              />
            );
          })}
        </div>
      ))}

      {/* Velvet Gold Marquee Stage Card */}
      <div
        style={{
          position: "relative",
          width: isVertical ? "90%" : 1040,
          padding: isVertical ? "56px 40px" : "60px 68px",
          borderRadius: 30,
          background: "linear-gradient(165deg, rgba(88,28,135,0.74), rgba(24,9,48,0.92))",
          border: "4px solid #FBBF24",
          boxShadow: "0 0 75px rgba(251,191,36,0.28), inset 0 0 36px rgba(250,204,21,0.12)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 32,
          opacity: cardIn,
          transform: `scale(${interpolate(cardIn, [0, 1], [0.92, 1])})`,
        }}
      >
        <div
          style={{
            background: "linear-gradient(90deg, #F59E0B, #FEF08A, #F59E0B)",
            color: "#1E0B36",
            padding: "10px 36px",
            borderRadius: 999,
            fontSize: isVertical ? 26 : 26,
            fontWeight: 900,
            letterSpacing: 3,
            lineHeight: 1.24,
          }}
        >
          {badge}
        </div>

        <div
          style={{
            fontSize: isVertical ? 96 : 126,
            fontWeight: 900,
            lineHeight: 1.24,
            paddingTop: 12,
            color: "#FDE047",
            textShadow: "0 8px 26px rgba(0,0,0,0.72), 0 0 28px rgba(250,204,21,0.4)",
            transform: `scale(${interpolate(valueScale, [0, 1], [0.78, 1]) * Math.min(1.02, sweepProgress)})`,
          }}
        >
          {headlineValue}
        </div>

        <div
          style={{
            fontSize: isVertical ? 32 : 34,
            fontWeight: 800,
            lineHeight: 1.28,
            color: "#FDE68A",
            letterSpacing: 1.5,
          }}
        >
          {subtitle}
        </div>

        {/* Staggered Popping Stars */}
        <div style={{ display: "flex", gap: 20 }}>
          {Array.from({ length: starCount }, (_, i) => {
            const starIn = spring({
              frame: Math.max(0, frame - (14 + i * 3)),
              fps,
              config: { damping: 10, stiffness: 190 },
            });
            return (
              <span
                key={i}
                style={{
                  fontSize: isVertical ? 44 : 46,
                  color: "#FACC15",
                  transform: `scale(${starIn})`,
                  opacity: starIn,
                  display: "inline-block",
                }}
              >
                ★
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
