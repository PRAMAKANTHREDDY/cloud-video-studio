import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

export const QuoteCard: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const quote = String(props.quote ?? "Speed is an architectural choice, not just bigger hardware.");
  const author = String(props.author ?? "Editorial Desk");
  const role = String(props.role ?? "");
  const accent = String(props.accent ?? theme.accent ?? "#FACC15");

  const cardIn = spring({ frame, fps, config: { damping: 16, stiffness: 105 } });
  const words = quote.split(/\s+/);
  const revealedWords = Math.floor(
    interpolate(frame, [6, Math.max(24, Math.min(70, words.length * 3))], [1, words.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "180px 64px 250px" : "90px 160px",
        background: `radial-gradient(circle at 80% 20%, ${accent}20, transparent 45%), ${theme.background ?? "#0B0E14"}`,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: isVertical ? 940 : 1360,
          backgroundColor: theme.surface ?? "#151B26",
          borderRadius: 24,
          padding: isVertical ? "68px 54px" : "76px 88px",
          borderLeft: `10px solid ${accent}`,
          boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
          opacity: cardIn,
          transform: `translateY(${interpolate(cardIn, [0, 1], [32, 0])}px)`,
        }}
      >
        <div
          style={{
            fontSize: 96,
            lineHeight: 0.6,
            color: accent,
            fontFamily: "Georgia, serif",
            marginBottom: 24,
          }}
        >
          “
        </div>

        <p
          style={{
            margin: 0,
            fontSize: isVertical ? 48 : 52,
            lineHeight: 1.32,
            fontWeight: 700,
            color: theme.textPrimary ?? "#F8FAFC",
          }}
        >
          {words.map((word, idx) => (
            <span
              key={idx}
              style={{
                opacity: idx < revealedWords ? 1 : 0.18,
                transition: "opacity 0.1s",
              }}
            >
              {word}{" "}
            </span>
          ))}
        </p>

        <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ fontSize: isVertical ? 32 : 28, fontWeight: 800, color: accent }}>
            — {author}
          </span>
          {role ? (
            <span style={{ fontSize: isVertical ? 24 : 22, color: theme.textMuted ?? "#94A3B8" }}>
              {role}
            </span>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};
