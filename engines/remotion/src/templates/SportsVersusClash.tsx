import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface ClashStat {
  label: string;
  leftValue: string;
  rightValue: string;
  leftPct: number;
  rightPct: number;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_STATS: ClashStat[] = [
  { label: "STRIKE RATE", leftValue: "164.2", rightValue: "152.8", leftPct: 88, rightPct: 76 },
  { label: "TROPHIES", leftValue: "05", rightValue: "02", leftPct: 82, rightPct: 45 },
  { label: "WIN %", leftValue: "74%", rightValue: "68%", leftPct: 74, rightPct: 68 },
];

/**
 * Ref 60 — Live Sports Stadium Versus Clash & Stat Bars.
 */
export const SportsVersusClash: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftTag = String(props.leftTag ?? "CONTENDER A");
  const leftTeam = String(props.leftTeam ?? "TITANS");
  const rightTag = String(props.rightTag ?? "CONTENDER B");
  const rightTeam = String(props.rightTeam ?? "STRIKERS");
  const vsLabel = String(props.vsLabel ?? "VS");
  const rawStats = Array.isArray(props.stats) ? (props.stats as ClashStat[]) : DEFAULT_STATS;
  const stats = rawStats.length > 0 ? rawStats.slice(0, 3) : DEFAULT_STATS;

  const sideIn = spring({ frame, fps, config: { damping: 14, stiffness: 125 } });
  const vsIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 10, stiffness: 190 } });
  const barRace = interpolate(frame, [10, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090D16",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Left / Top Cobalt Team */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: isVertical ? "100%" : "53%",
          height: isVertical ? "52%" : "100%",
          background: "linear-gradient(135deg, #1D4ED8 0%, #0F172A 100%)",
          clipPath: isVertical
            ? "polygon(0 0, 100% 0, 100% 88%, 0 100%)"
            : "polygon(0 0, 100% 0, 86% 100%, 0 100%)",
          padding: isVertical ? "132px 54px 64px" : "88px 80px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          transform: `translateX(${interpolate(sideIn, [0, 1], [-120, 0])}px)`,
          opacity: sideIn,
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 2.5, color: "#93C5FD", lineHeight: 1.24 }}>
          {leftTag}
        </div>
        <div
          style={{
            marginTop: 12,
            fontSize: isVertical ? 64 : 74,
            fontWeight: 900,
            lineHeight: 1.24,
            color: "#FFFFFF",
          }}
        >
          {leftTeam}
        </div>

        <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 22, maxWidth: 460 }}>
          {stats.map((s, idx) => (
            <div key={idx}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, fontWeight: 800, color: "#F8FAFC" }}>
                <span>{s.label}</span>
                <span>{s.leftValue}</span>
              </div>
              <div style={{ marginTop: 8, height: 14, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.18)" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${s.leftPct * barRace}%`,
                    borderRadius: 6,
                    backgroundColor: "#38BDF8",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right / Bottom Fiery Orange Team */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          right: 0,
          width: isVertical ? "100%" : "53%",
          height: isVertical ? "52%" : "100%",
          background: "linear-gradient(225deg, #EA580C 0%, #1C0D07 100%)",
          clipPath: isVertical
            ? "polygon(0 12%, 100% 0, 100% 100%, 0 100%)"
            : "polygon(14% 0, 100% 0, 100% 100%, 0 100%)",
          padding: isVertical ? "88px 54px 96px" : "88px 80px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-end",
          textAlign: "right",
          transform: `translateX(${interpolate(sideIn, [0, 1], [120, 0])}px)`,
          opacity: sideIn,
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 2.5, color: "#FED7AA", lineHeight: 1.24 }}>
          {rightTag}
        </div>
        <div
          style={{
            marginTop: 12,
            fontSize: isVertical ? 64 : 74,
            fontWeight: 900,
            lineHeight: 1.24,
            color: "#FFFFFF",
          }}
        >
          {rightTeam}
        </div>

        <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 22, width: "100%", maxWidth: 460, textAlign: "left" }}>
          {stats.map((s, idx) => (
            <div key={idx}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, fontWeight: 800, color: "#F8FAFC" }}>
                <span>{s.label}</span>
                <span>{s.rightValue}</span>
              </div>
              <div style={{ marginTop: 8, height: 14, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.18)" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${s.rightPct * barRace}%`,
                    borderRadius: 6,
                    backgroundColor: "#FB923C",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Metallic Center VS Badge */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: `translate(-50%, -50%) scale(${interpolate(vsIn, [0, 1], [0.3, 1])})`,
          opacity: vsIn,
          width: isVertical ? 124 : 140,
          height: isVertical ? 124 : 140,
          borderRadius: "50%",
          background: "linear-gradient(145deg, #FEF08A, #F59E0B)",
          border: "6px solid #090D16",
          boxShadow: "0 0 55px rgba(250,204,21,0.75)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: isVertical ? 48 : 54,
          fontWeight: 900,
          color: "#090D16",
        }}
      >
        {vsLabel}
      </div>
    </AbsoluteFill>
  );
};
