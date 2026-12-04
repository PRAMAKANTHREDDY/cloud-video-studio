import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 46 — Crimson Noir Puppeteer / Shadow-Control Documentary Title.
 */
export const CrimsonPuppeteerNoir: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badge = String(props.badge ?? "SECRET CONTROL");
  const title = String(props.title ?? "DOCUMENTARY");
  const subtitle = String(props.subtitle ?? "");

  const titleIn = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 120 } });
  const crossTilt = Math.sin(frame * 0.09) * 4.5;
  const pullY = Math.sin(frame * 0.09) * 8;

  const skylineHeights = [190, 280, 140, 320, 220, 170, 260, 340, 210, 160];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090202",
        backgroundImage:
          "radial-gradient(circle at 50% 24%, #991B1B 0%, #3F0808 42%, #070304 88%)",
        fontFamily: theme.fontFamily,
        justifyContent: "flex-end",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Distant dark city skyline silhouettes */}
      <svg
        width="100%"
        height="48%"
        viewBox="0 0 1200 400"
        preserveAspectRatio="none"
        style={{ position: "absolute", bottom: 0, left: 0, opacity: 0.72 }}
      >
        {skylineHeights.map((h, i) => (
          <rect
            key={i}
            x={i * 120}
            y={400 - h}
            width={106}
            height={h}
            fill="#070304"
          />
        ))}
      </svg>

      {/* Swaying Overhead Puppeteer Control Cross + Pulling Strings */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1200 800"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <g transform={`translate(600, 210) rotate(${crossTilt})`}>
          {/* Cross bars */}
          <line x1={-165} y1={-18} x2={165} y2={18} stroke="#FCA5A5" strokeWidth={12} strokeLinecap="round" />
          <line x1={-120} y1={24} x2={120} y2={-24} stroke="#F87171" strokeWidth={10} strokeLinecap="round" />
          {/* Puppet strings pulling down to monumental title */}
          <line x1={-155} y1={-16} x2={-280} y2={360 + pullY} stroke="rgba(254,202,202,0.72)" strokeWidth={2.2} />
          <line x1={-110} y1={22} x2={-90} y2={360 - pullY * 0.5} stroke="rgba(254,202,202,0.65)" strokeWidth={2} />
          <line x1={110} y1={-22} x2={95} y2={360 + pullY * 0.5} stroke="rgba(254,202,202,0.65)" strokeWidth={2} />
          <line x1={155} y1={16} x2={280} y2={360 - pullY} stroke="rgba(254,202,202,0.72)" strokeWidth={2.2} />
        </g>
        {/* Overhead shadowy hand silhouette holding cross */}
        <circle cx={600} cy={125} r={74} fill="rgba(15, 4, 4, 0.9)" stroke="rgba(248,113,113,0.4)" strokeWidth={3} />
      </svg>

      {/* Top Crimson Badge */}
      {badge ? (
        <div
          style={{
            position: "absolute",
            top: isVertical ? 132 : 54,
            left: isVertical ? 56 : 90,
            padding: "8px 22px",
            borderRadius: 10,
            border: "2.5px solid #EF4444",
            backgroundColor: "rgba(18, 4, 4, 0.8)",
            color: "#FCA5A5",
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 2,
            lineHeight: 1.24,
            boxShadow: "0 0 28px rgba(239,68,68,0.35)",
          }}
        >
          {badge}
        </div>
      ) : null}

      {/* Monumental Glowing Condensed Title */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          marginBottom: isVertical ? 220 : 120,
          padding: "0 48px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 32,
          textAlign: "center",
          opacity: titleIn,
          transform: `translateY(${pullY * 0.4 + interpolate(titleIn, [0, 1], [35, 0])}px)`,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 82 : 108,
            fontWeight: 900,
            lineHeight: 1.24,
            paddingTop: 10,
            color: "#FFF1F2",
            letterSpacing: 2,
            textShadow: "0 0 38px rgba(248, 113, 113, 0.72), 0 12px 30px rgba(0,0,0,0.9)",
          }}
        >
          {title}
        </div>

        {subtitle ? (
          <div
            style={{
              fontSize: isVertical ? 34 : 32,
              fontWeight: 700,
              lineHeight: 1.28,
              color: "#FECACA",
              maxWidth: isVertical ? 880 : 1140,
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
