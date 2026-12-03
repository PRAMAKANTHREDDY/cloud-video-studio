import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

export const EditorialHeadline: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const publication = String(props.publication ?? "THE DAILY CHRONICLE");
  const date = String(props.date ?? "ARCHIVAL REPORT");
  const headline = String(props.headline ?? "Major Market Shift Reshapes Global Trade");
  const highlightedText = String(props.highlightedText ?? "Reshapes Global Trade");
  const bodySnippet = String(props.bodySnippet ?? "");
  const highlightColor = String(props.highlightColor ?? "#FDE047");

  const cardSpring = spring({ frame, fps, config: { damping: 16, stiffness: 100 } });
  const sweepProgress = interpolate(frame, [16, 42], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const slowZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.05]);
  const slowTilt = interpolate(frame, [0, durationInFrames], [-1.2, 0.6]);

  const renderHighlightedHeadline = () => {
    if (!highlightedText || !headline.includes(highlightedText)) {
      return headline;
    }
    const idx = headline.indexOf(highlightedText);
    const before = headline.slice(0, idx);
    const match = headline.slice(idx, idx + highlightedText.length);
    const after = headline.slice(idx + highlightedText.length);

    return (
      <>
        {before}
        <span
          style={{
            position: "relative",
            display: "inline",
            backgroundImage: `linear-gradient(120deg, ${highlightColor} 0%, ${highlightColor} 100%)`,
            backgroundRepeat: "no-repeat",
            backgroundSize: `${sweepProgress}% 88%`,
            backgroundPosition: "0 75%",
            padding: "0 6px",
            borderRadius: 4,
          }}
        >
          {match}
        </span>
        {after}
      </>
    );
  };

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "160px 56px 240px" : "80px 160px",
        background: `radial-gradient(circle at 50% 35%, #1E293B 0%, ${theme.background ?? "#0B0E14"} 72%)`,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: isVertical ? 960 : 1320,
          backgroundColor: "#F5F0E6",
          color: "#111827",
          borderRadius: 10,
          padding: isVertical ? "64px 52px" : "68px 80px",
          boxShadow: "0 36px 90px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.12)",
          transform: `scale(${cardSpring * slowZoom}) rotate(${slowTilt}deg)`,
          opacity: cardSpring,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "3px solid #111827",
            paddingBottom: 18,
            marginBottom: 34,
            fontSize: isVertical ? 24 : 22,
            fontWeight: 800,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          <span>{publication}</span>
          <span style={{ color: "#4B5563" }}>{date}</span>
        </div>

        <h2
          style={{
            margin: 0,
            fontFamily: "'Noto Serif Telugu', 'Noto Sans Telugu', Georgia, 'Noto Serif', serif",
            fontSize: isVertical ? 60 : 68,
            lineHeight: 1.18,
            fontWeight: 900,
            color: "#0F172A",
          }}
        >
          {renderHighlightedHeadline()}
        </h2>

        {bodySnippet ? (
          <p
            style={{
              marginTop: 32,
              marginBottom: 0,
              fontFamily: "'Noto Serif Telugu', 'Noto Sans Telugu', Georgia, 'Noto Serif', serif",
              fontSize: isVertical ? 32 : 28,
              lineHeight: 1.55,
              color: "#374151",
              borderLeft: "5px solid #D97706",
              paddingLeft: 24,
            }}
          >
            {bodySnippet}
          </p>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
