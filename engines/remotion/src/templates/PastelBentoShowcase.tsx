import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface BentoTile {
  tag?: string;
  bigValue: string;
  label: string;
  bgColor?: string;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_TILES: BentoTile[] = [
  { tag: "AUDIENCE GROWTH", bigValue: "10.4M+", label: "Organic Views This Month", bgColor: "#A7F3D0" },
  { tag: "CHARTS", bigValue: "#1", label: "Trending Entertainment", bgColor: "#FECACA" },
  { bigValue: "94.2%", label: "Viewer Retention Score", bgColor: "#FEF08A" },
  { bigValue: "ZERO ADS", label: "Pure storytelling wins.", bgColor: "#DDD6FE" },
];

/**
 * Ref 59 — Playful Pastel Bento Grid & Tactile App-Launch UI.
 */
export const PastelBentoShowcase: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "CREATOR RECAP");
  const pill = String(props.pill ?? "2026 HIGHLIGHTS");
  const rawTiles = Array.isArray(props.tiles) ? (props.tiles as BentoTile[]) : DEFAULT_TILES;
  const tiles = rawTiles.length > 0 ? rawTiles.slice(0, 4) : DEFAULT_TILES;

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const defaultColors = ["#A7F3D0", "#FECACA", "#FEF08A", "#DDD6FE"];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FFFDF7",
        color: "#18181B",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "132px 44px 96px" : "56px 84px",
        display: "flex",
        flexDirection: "column",
        gap: 32,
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
          opacity: headerIn,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 48 : 48,
            fontWeight: 900,
            lineHeight: 1.24,
            color: "#18181B",
          }}
        >
          {title}
        </div>
        <div
          style={{
            backgroundColor: "#18181B",
            color: "#FFFDF7",
            padding: "10px 28px",
            borderRadius: 999,
            fontSize: 22,
            fontWeight: 800,
            lineHeight: 1.24,
          }}
        >
          {pill}
        </div>
      </div>

      {/* Tactile Bento Grid */}
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: isVertical ? "1fr" : "1.32fr 1fr",
          gridTemplateRows: isVertical ? "repeat(4, 1fr)" : "1fr 1fr",
          gap: 26,
        }}
      >
        {tiles.map((tile, idx) => {
          const tileIn = spring({
            frame: Math.max(0, frame - (4 + idx * 5)),
            fps,
            config: { damping: 13, stiffness: 140 },
          });
          const bg = tile.bgColor ?? defaultColors[idx % defaultColors.length];
          return (
            <div
              key={idx}
              style={{
                backgroundColor: bg,
                borderRadius: 30,
                border: "3.5px solid #18181B",
                boxShadow: "0 9px 0 #18181B",
                padding: isVertical ? "28px 34px" : "34px 38px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                opacity: tileIn,
                transform: `translateY(${interpolate(tileIn, [0, 1], [45, 0])}px) scale(${interpolate(
                  tileIn,
                  [0, 1],
                  [0.92, 1],
                )})`,
              }}
            >
              {tile.tag ? (
                <div
                  style={{
                    alignSelf: "flex-start",
                    backgroundColor: "#18181B",
                    color: "#FFFFFF",
                    padding: "6px 18px",
                    borderRadius: 999,
                    fontSize: 18,
                    fontWeight: 900,
                    lineHeight: 1.24,
                  }}
                >
                  {tile.tag}
                </div>
              ) : (
                <div />
              )}

              <div>
                <div
                  style={{
                    fontSize: isVertical ? 60 : 72,
                    fontWeight: 900,
                    lineHeight: 1.24,
                    paddingTop: 10,
                    color: "#18181B",
                  }}
                >
                  {tile.bigValue}
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontSize: isVertical ? 26 : 26,
                    fontWeight: 800,
                    lineHeight: 1.26,
                    color: "#27272A",
                  }}
                >
                  {tile.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
