import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 61 — Sun-Drenched Travel Boarding Pass & Scrapbook Postcard.
 */
export const TravelBoardingPostcard: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const passLabel = String(props.passLabel ?? "BOARDING PASS");
  const flightNo = String(props.flightNo ?? "FLIGHT AV-404");
  const fromCode = String(props.fromCode ?? "HYD");
  const fromCity = String(props.fromCity ?? "HYDERABAD");
  const toCode = String(props.toCode ?? "TKY");
  const toCity = String(props.toCity ?? "TOKYO");
  const durationLabel = String(props.durationLabel ?? "7H 45M NON-STOP");
  const footerMeta = String(props.footerMeta ?? "GATE: B14 • SEAT: 07A • DESTINATION GUIDE");
  const stampTag = String(props.stampTag ?? "ARRIVED");
  const stampYear = String(props.stampYear ?? "2026");

  const cardIn = spring({ frame, fps, config: { damping: 14, stiffness: 115 } });
  const planeProgress = interpolate(frame, [8, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stampIn = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 10, stiffness: 185 } });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #0D9488 0%, #2DD4BF 44%, #FDE68A 100%)",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "128px 36px 96px" : "60px 90px",
        overflow: "hidden",
      }}
    >
      {/* Perforated Boarding Pass */}
      <div
        style={{
          position: "relative",
          width: isVertical ? "95%" : 1080,
          backgroundColor: "#FFFDF8",
          borderRadius: 28,
          boxShadow: "0 34px 85px rgba(15,23,42,0.34)",
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          overflow: "hidden",
          color: "#0F172A",
          opacity: cardIn,
          transform: `rotate(${isVertical ? -1 : -2}deg) translateY(${interpolate(cardIn, [0, 1], [60, 0])}px)`,
        }}
      >
        {/* Left Main Ticket */}
        <div
          style={{
            flex: 2.2,
            padding: isVertical ? "36px 34px" : "44px 52px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 32,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <span
              style={{
                backgroundColor: "#0F766E",
                color: "#FFFFFF",
                padding: "8px 20px",
                borderRadius: 999,
                fontSize: 20,
                fontWeight: 900,
                letterSpacing: 1.5,
                lineHeight: 1.24,
              }}
            >
              {passLabel}
            </span>
            <span style={{ fontSize: 20, fontWeight: 800, color: "#64748B", lineHeight: 1.24 }}>
              {flightNo}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 20,
            }}
          >
            <div>
              <div style={{ fontSize: isVertical ? 74 : 88, fontWeight: 900, lineHeight: 1.1 }}>{fromCode}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#475569", lineHeight: 1.24 }}>{fromCity}</div>
            </div>

            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <svg width="240" height="72" viewBox="0 0 240 72">
                <path
                  d="M 10 56 Q 120 4, 230 56"
                  fill="none"
                  stroke="#F97316"
                  strokeWidth={4}
                  strokeDasharray="9 8"
                />
                <text
                  x={12 + planeProgress * 195}
                  y={52 - Math.sin(planeProgress * Math.PI) * 34}
                  fontSize={28}
                >
                  ✈
                </text>
              </svg>
              <span style={{ fontSize: 16, fontWeight: 900, color: "#EA580C", lineHeight: 1.24 }}>
                {durationLabel}
              </span>
            </div>

            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: isVertical ? 74 : 88, fontWeight: 900, lineHeight: 1.1 }}>{toCode}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#475569", lineHeight: 1.24 }}>{toCity}</div>
            </div>
          </div>

          <div
            style={{
              borderTop: "2px dashed #CBD5E1",
              paddingTop: 20,
              fontSize: isVertical ? 20 : 21,
              fontWeight: 800,
              lineHeight: 1.28,
              color: "#0F766E",
            }}
          >
            {footerMeta}
          </div>
        </div>

        {/* Right Tear-Off Stub */}
        <div
          style={{
            flex: 0.95,
            backgroundColor: "#FEF3C7",
            borderLeft: isVertical ? "none" : "4px dashed #94A3B8",
            borderTop: isVertical ? "4px dashed #94A3B8" : "none",
            padding: "36px 32px",
            display: "flex",
            flexDirection: isVertical ? "row" : "column",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 24,
          }}
        >
          <div
            style={{
              border: "4.5px solid #DC2626",
              color: "#DC2626",
              borderRadius: "50%",
              width: 138,
              height: 138,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              transform: `rotate(12deg) scale(${interpolate(stampIn, [0, 1], [1.6, 1])})`,
              opacity: stampIn,
              fontWeight: 900,
              flexShrink: 0,
            }}
          >
            <span style={{ fontSize: 16, letterSpacing: 1.2 }}>{stampTag}</span>
            <span style={{ fontSize: 30 }}>{stampYear}</span>
          </div>

          <div
            style={{
              width: isVertical ? 180 : "100%",
              height: 54,
              background:
                "repeating-linear-gradient(90deg, #1E293B 0 4px, transparent 4px 8px, #1E293B 8px 10px, transparent 10px 15px)",
              opacity: 0.82,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
