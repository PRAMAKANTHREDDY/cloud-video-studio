import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface StatRow {
  label: string;
  pct: number;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_STATS: StatRow[] = [
  { label: "SPEED", pct: 95 },
  { label: "POWER", pct: 80 },
  { label: "HYPE", pct: 100 },
];

/**
 * Ref 58 — Retro Arcade / Synthwave Gaming HUD & Boss Health Bar.
 */
export const ArcadeGamingHud: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p1Label = String(props.p1Label ?? "PLAYER 1");
  const p1Hp = Math.max(0, Math.min(100, Number(props.p1Hp ?? 82)));
  const bossLabel = String(props.bossLabel ?? "FINAL BOSS");
  const bossHp = Math.max(0, Math.min(100, Number(props.bossHp ?? 48)));
  const banner = String(props.banner ?? "LEVEL UP!");
  const scoreLabel = String(props.scoreLabel ?? "99,450 PTS");
  const rawStats = Array.isArray(props.stats) ? (props.stats as StatRow[]) : DEFAULT_STATS;
  const stats = rawStats.length > 0 ? rawStats.slice(0, 3) : DEFAULT_STATS;

  const hudIn = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
  const bannerIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 11, stiffness: 165 } });
  const barAnim = interpolate(frame, [4, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const renderHpBar = (label: string, hp: number, color: string, borderColor: string) => {
    const litSegments = Math.round(((hp * barAnim) / 100) * 10);
    return (
      <div
        style={{
          flex: 1,
          backgroundColor: "rgba(15, 23, 42, 0.9)",
          border: `3px solid ${borderColor}`,
          padding: "16px 22px",
          borderRadius: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
            fontWeight: 900,
            color,
            lineHeight: 1.24,
            marginBottom: 12,
          }}
        >
          <span>{label}</span>
          <span>HP {Math.round(hp * barAnim)}%</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {Array.from({ length: 10 }, (_, idx) => (
            <div
              key={idx}
              style={{
                flex: 1,
                height: 22,
                borderRadius: 4,
                backgroundColor: idx < litSegments ? borderColor : "rgba(255,255,255,0.12)",
              }}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #1E0538 0%, #3B0764 56%, #0F172A 56.5%, #050814 100%)",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Retro Synthwave Sun */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: isVertical ? 540 : 210,
          transform: "translateX(-50%)",
          width: 300,
          height: 300,
          borderRadius: "50%",
          background: "linear-gradient(180deg, #FDE047 0%, #F97316 55%, #EC4899 100%)",
          opacity: 0.85,
        }}
      />

      {/* Perspective Synthwave Floor Grid */}
      <div
        style={{
          position: "absolute",
          left: -260,
          right: -260,
          top: "56%",
          bottom: 0,
          backgroundImage:
            "linear-gradient(rgba(34,211,238,0.4) 2px, transparent 2px), linear-gradient(90deg, rgba(236,72,153,0.35) 2px, transparent 2px)",
          backgroundSize: "76px 46px",
          backgroundPositionY: (frame * 3) % 46,
          transform: "perspective(440px) rotateX(60deg)",
          transformOrigin: "top center",
        }}
      />

      {/* Top Health Bars */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 132 : 48,
          left: 48,
          right: 48,
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          gap: isVertical ? 24 : 56,
          opacity: hudIn,
        }}
      >
        {renderHpBar(p1Label, p1Hp, "#67E8F9", "#22D3EE")}
        {renderHpBar(bossLabel, bossHp, "#FDA4AF", "#F43F5E")}
      </div>

      {/* Center LEVEL UP HUD Card */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: isVertical ? "60%" : "58%",
          transform: `translate(-50%, -50%) scale(${interpolate(bannerIn, [0, 1], [0.8, 1])})`,
          width: isVertical ? 900 : 780,
          backgroundColor: "rgba(12, 10, 34, 0.92)",
          border: "4px solid #FACC15",
          borderRadius: 22,
          boxShadow: "0 0 65px rgba(236,72,153,0.45)",
          padding: isVertical ? "42px 38px" : "42px 54px",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          gap: 24,
          opacity: bannerIn,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 66 : 74,
            fontWeight: 900,
            lineHeight: 1.24,
            paddingTop: 10,
            color: "#FDE047",
            textShadow: "4px 4px 0 #EC4899",
          }}
        >
          {banner}
        </div>
        <div
          style={{
            fontFamily: `'Courier New', ${theme.fontFamily ?? "monospace"}`,
            fontSize: isVertical ? 38 : 38,
            fontWeight: 900,
            lineHeight: 1.24,
            color: "#22D3EE",
          }}
        >
          {scoreLabel}
        </div>

        {/* Stat Bars */}
        <div style={{ display: "flex", flexDirection: isVertical ? "column" : "row", gap: 20, marginTop: 8 }}>
          {stats.map((s, idx) => (
            <div key={idx} style={{ flex: 1, textAlign: "left" }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: "#F8FAFC", marginBottom: 6 }}>
                {s.label}
              </div>
              <div style={{ height: 12, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.16)" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${s.pct * barAnim}%`,
                    borderRadius: 6,
                    background: "linear-gradient(90deg, #22D3EE, #FACC15)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
