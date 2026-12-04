import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 64 — Election Night Vote-Share Swingometer.
 */
export const PolElectionSwing: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badge = String(props.badge ?? "ELECTION SWINGOMETER");
  const subtitle = String(props.subtitle ?? "CONSTITUENCY VOTE SHIFT");
  const swingLabel = String(props.swingLabel ?? "+8.4% SWING");
  const swingDeg = Number(props.swingDeg ?? 34); // -75 to +75
  const partyA = String(props.partyA ?? "PARTY A");
  const partyAPct = String(props.partyAPct ?? "41.2%");
  const partyB = String(props.partyB ?? "PARTY B");
  const partyBPct = String(props.partyBPct ?? "49.6%");

  const needleSpring = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 12, stiffness: 105 } });
  const angle = interpolate(needleSpring, [0, 1], [0, swingDeg]);
  const cardsIn = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 14, stiffness: 125 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#060B1E",
        backgroundImage: "radial-gradient(circle at 50% 45%, #172554 0%, #090F24 72%, #050814 100%)",
        color: "#FFFFFF",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 44px 96px" : "48px 76px",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          justifyContent: "space-between",
          alignItems: isVertical ? "flex-start" : "center",
          gap: 20,
        }}
      >
        <div
          style={{
            backgroundColor: "#DC2626",
            padding: "10px 24px",
            borderRadius: 10,
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 2,
            lineHeight: 1.24,
          }}
        >
          {badge}
        </div>
        <div style={{ fontSize: 26, fontWeight: 800, color: "#93C5FD", lineHeight: 1.24 }}>{subtitle}</div>
      </div>

      {/* Swingometer Dial Gauge */}
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
        <svg width={isVertical ? 940 : 1080} height={isVertical ? 480 : 420} viewBox="0 0 1100 440">
          <path d="M 230 350 A 320 320 0 0 1 550 30" fill="none" stroke="#3B82F6" strokeWidth={48} />
          <path d="M 550 30 A 320 320 0 0 1 870 350" fill="none" stroke="#F97316" strokeWidth={48} />

          {/* Sweeping Yellow Needle */}
          <g transform={`translate(550, 350) rotate(${angle})`}>
            <line x1={0} y1={0} x2={0} y2={-265} stroke="#FACC15" strokeWidth={11} strokeLinecap="round" />
          </g>
          <circle cx={550} cy={350} r={26} fill="#FACC15" stroke="#0F172A" strokeWidth={6} />

          <text x={550} y={270} textAnchor="middle" fill="#FDE047" fontSize={64} fontWeight={900}>
            {swingLabel}
          </text>
        </svg>
      </div>

      {/* Party Vote-Share Cards */}
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          gap: 28,
          opacity: cardsIn,
          transform: `translateY(${interpolate(cardsIn, [0, 1], [32, 0])}px)`,
        }}
      >
        <div
          style={{
            flex: 1,
            backgroundColor: "rgba(30, 58, 138, 0.45)",
            border: "2.5px solid #3B82F6",
            borderRadius: 18,
            padding: "22px 32px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 32,
            fontWeight: 900,
            lineHeight: 1.24,
          }}
        >
          <span style={{ color: "#93C5FD" }}>{partyA}</span>
          <span>{partyAPct}</span>
        </div>

        <div
          style={{
            flex: 1,
            backgroundColor: "rgba(154, 52, 18, 0.45)",
            border: "2.5px solid #F97316",
            borderRadius: 18,
            padding: "22px 32px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 32,
            fontWeight: 900,
            lineHeight: 1.24,
          }}
        >
          <span style={{ color: "#FDBA74" }}>{partyB}</span>
          <span>{partyBPct}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
