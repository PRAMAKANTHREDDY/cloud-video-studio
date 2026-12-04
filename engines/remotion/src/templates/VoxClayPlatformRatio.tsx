import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 85 — Warm Matte-Cream 3D Clay Pedestals Comparing Crowd Size vs Seat Blocks.
 */
export const VoxClayPlatformRatio: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "");
  const leftCrowdCount = Math.max(2, Math.min(18, Number(props.leftCrowdCount ?? 12)));
  const leftSeatCount = Math.max(1, Math.min(6, Number(props.leftSeatCount ?? 4)));
  const leftLabel = String(props.leftLabel ?? "LARGE POPULATION");

  const rightCrowdCount = Math.max(2, Math.min(12, Number(props.rightCrowdCount ?? 6)));
  const rightSeatCount = Math.max(1, Math.min(4, Number(props.rightSeatCount ?? 1)));
  const rightLabel = String(props.rightLabel ?? "SMALL POPULATION");

  const discIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  const renderPedestal = (
    crowdCount: number,
    seatCount: number,
    label: string,
    delayOffset: number,
    isLarge: boolean,
  ) => {
    const pedW = isVertical ? (isLarge ? 760 : 540) : isLarge ? 620 : 420;
    const cols = isLarge ? 6 : 3;
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          opacity: discIn,
          transform: `translateY(${interpolate(discIn, [0, 1], [45, 0])}px)`,
        }}
      >
        <div
          style={{
            position: "relative",
            width: pedW,
            height: isVertical ? 320 : 340,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-end",
          }}
        >
          {/* Elevated Matte Clay Pedestal Disc */}
          <div
            style={{
              position: "absolute",
              bottom: 0,
              width: "100%",
              height: isVertical ? 120 : 138,
              borderRadius: "50%",
              background: "linear-gradient(180deg, #F5EFE6 0%, #D6CEC2 100%)",
              boxShadow: "0 18px 0 #BEB4A5, 0 32px 55px rgba(0,0,0,0.22)",
            }}
          />

          {/* 3D Clay White Human Figurines */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 10,
              width: "76%",
              marginBottom: -8,
            }}
          >
            {Array.from({ length: crowdCount }, (_, i) => {
              const pIn = spring({
                frame: Math.max(0, frame - (delayOffset + i * 2)),
                fps,
                config: { damping: 12, stiffness: 160 },
              });
              return (
                <svg
                  key={i}
                  width={isVertical ? 40 : 44}
                  height={isVertical ? 74 : 80}
                  viewBox="0 0 40 72"
                  style={{
                    transform: `translateY(${interpolate(pIn, [0, 1], [28, 0])}px) scale(${pIn})`,
                    opacity: pIn,
                    filter: "drop-shadow(0 5px 6px rgba(0,0,0,0.18))",
                  }}
                >
                  <circle cx="20" cy="12" r="9" fill="#FFFFFF" />
                  <rect x="9" y="23" width="22" height="28" rx="6" fill="#F8FAFC" />
                  <rect x="11" y="50" width="7" height="20" rx="3" fill="#E2E8F0" />
                  <rect x="22" y="50" width="7" height="20" rx="3" fill="#E2E8F0" />
                </svg>
              );
            })}
          </div>

          {/* Front Vivid Crimson Seat Chairs */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              display: "flex",
              justifyContent: "center",
              gap: 24,
              marginBottom: 18,
            }}
          >
            {Array.from({ length: seatCount }, (_, s) => {
              const sIn = spring({
                frame: Math.max(0, frame - (delayOffset + 10 + s * 4)),
                fps,
                config: { damping: 11, stiffness: 175 },
              });
              return (
                <svg
                  key={s}
                  width={isVertical ? 56 : 64}
                  height={isVertical ? 76 : 84}
                  viewBox="0 0 60 80"
                  style={{
                    transform: `scale(${sIn})`,
                    opacity: sIn,
                    filter: "drop-shadow(0 8px 10px rgba(0,0,0,0.28))",
                  }}
                >
                  <rect x="10" y="6" width="40" height="36" rx="6" fill="#DC2626" />
                  <rect x="6" y="40" width="48" height="14" rx="4" fill="#EF4444" />
                  <rect x="12" y="54" width="36" height="20" rx="3" fill="#B91C1C" />
                </svg>
              );
            })}
          </div>
        </div>

        <div
          style={{
            fontSize: isVertical ? 30 : 28,
            fontWeight: 900,
            lineHeight: 1.24,
            color: "#292524",
            textAlign: "center",
          }}
        >
          {label}
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #9CA397 0%, #D8D1C7 34%, #E8E1D8 100%)",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "128px 36px 96px" : "48px 72px",
        overflow: "hidden",
      }}
    >
      {title ? (
        <div
          style={{
            position: "absolute",
            top: isVertical ? 128 : 44,
            left: 56,
            right: 56,
            textAlign: "center",
            fontSize: isVertical ? 42 : 44,
            fontWeight: 900,
            lineHeight: 1.24,
            color: "#1C1917",
          }}
        >
          {title}
        </div>
      ) : null}

      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          justifyContent: "center",
          gap: isVertical ? 48 : 88,
          marginTop: title ? 56 : 0,
        }}
      >
        {renderPedestal(leftCrowdCount, leftSeatCount, leftLabel, 4, true)}
        {renderPedestal(rightCrowdCount, rightSeatCount, rightLabel, 12, false)}
      </div>
    </AbsoluteFill>
  );
};
