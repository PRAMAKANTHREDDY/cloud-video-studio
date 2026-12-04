import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface RoadmapCard {
  label: string;
  title: string;
  live?: boolean;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_CARDS: RoadmapCard[] = [
  { label: "DAY 1", title: "AI Foundations", live: true },
  { label: "DAY 2", title: "Build Apps & Agents", live: true },
  { label: "DAY 3", title: "Media & Audio", live: true },
  { label: "DAY 4", title: "MCP & Skills" },
  { label: "DAY 5", title: "Live Q&A" },
  { label: "DAY 6", title: "Automation" },
];

/**
 * Ref 97 — Sleek Obsidian Frosted-Glass Phase Roadmap Cards with Glowing Emerald LIVE Pills.
 */
export const UiDarkPhaseRoadmap: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phase1Title = String(props.phase1Title ?? "PHASE 1: LIVE");
  const phase2Title = String(props.phase2Title ?? "PHASE 2: BUILD & EXPLORE");
  const rawCards = Array.isArray(props.cards) ? (props.cards as RoadmapCard[]) : DEFAULT_CARDS;
  const cards = rawCards.length > 0 ? rawCards.slice(0, 8) : DEFAULT_CARDS;

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0A0D10",
        backgroundImage: "radial-gradient(circle at 30% 25%, #16241E 0%, #0D1114 55%, #07090B 100%)",
        color: "#F8FAFC",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "128px 36px 96px" : "60px 72px",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: isVertical ? 960 : 1680,
          display: "flex",
          flexDirection: "column",
          gap: 32,
        }}
      >
        {/* Phase Group Headers */}
        <div
          style={{
            display: "flex",
            flexDirection: isVertical ? "column" : "row",
            justifyContent: "space-between",
            gap: 20,
            opacity: headerIn,
          }}
        >
          <div style={{ flex: 1, borderBottom: "2px solid rgba(74, 222, 128, 0.35)", paddingBottom: 14 }}>
            <span style={{ fontSize: 28, fontWeight: 900, color: "#4ADE80", lineHeight: 1.24 }}>
              {phase1Title}
            </span>
          </div>
          <div style={{ flex: 1.4, borderBottom: "2px solid rgba(148, 163, 184, 0.35)", paddingBottom: 14 }}>
            <span style={{ fontSize: 28, fontWeight: 900, color: "#E2E8F0", lineHeight: 1.24 }}>
              {phase2Title}
            </span>
          </div>
        </div>

        {/* Frosted-Glass Phase Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isVertical ? "repeat(2, 1fr)" : `repeat(${Math.min(8, cards.length)}, 1fr)`,
            gap: 18,
          }}
        >
          {cards.map((c, idx) => {
            const cIn = spring({
              frame: Math.max(0, frame - (4 + idx * 3)),
              fps,
              config: { damping: 14, stiffness: 135 },
            });
            return (
              <div
                key={idx}
                style={{
                  minHeight: isVertical ? 220 : 320,
                  borderRadius: 20,
                  padding: "24px 20px",
                  backgroundColor: c.live ? "rgba(16, 40, 32, 0.55)" : "rgba(24, 28, 34, 0.65)",
                  border: c.live
                    ? "2px solid rgba(74, 222, 128, 0.45)"
                    : "2px solid rgba(148, 163, 184, 0.22)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 24,
                  opacity: cIn,
                  transform: `translateY(${interpolate(cIn, [0, 1], [35, 0])}px)`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 18, fontWeight: 800, color: "#94A3B8", lineHeight: 1.24 }}>
                    {c.label}
                  </span>
                  {c.live ? (
                    <span
                      style={{
                        backgroundColor: "rgba(34, 197, 94, 0.2)",
                        border: "1.5px solid #4ADE80",
                        color: "#4ADE80",
                        padding: "3px 10px",
                        borderRadius: 99,
                        fontSize: 14,
                        fontWeight: 900,
                      }}
                    >
                      ● LIVE
                    </span>
                  ) : null}
                </div>

                <div
                  style={{
                    fontSize: isVertical ? 28 : 26,
                    fontWeight: 800,
                    lineHeight: 1.32,
                    color: "#F8FAFC",
                  }}
                >
                  {c.title}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
