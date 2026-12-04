import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface DeckCard {
  number: string;
  tag?: string;
  title: string;
  detail?: string;
  metric?: string;
  progress?: number;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_CARDS: DeckCard[] = [
  {
    number: "01",
    tag: "ACTIVE",
    title: "CASE STUDY",
    detail: "Key breakthrough clue & impact",
    metric: "+312% IMPACT",
    progress: 84,
  },
  { number: "02", title: "EXHIBIT B" },
  { number: "03", title: "EXHIBIT C" },
];

/**
 * Ref 53 — 3D Floating Evidence / Case-Study Card Deck.
 */
export const CardDeck3D: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const header = String(props.header ?? "");
  const rawCards = Array.isArray(props.cards) ? (props.cards as DeckCard[]) : DEFAULT_CARDS;
  const mainCard = rawCards[0] ?? DEFAULT_CARDS[0];
  const leftCard = rawCards[1] ?? DEFAULT_CARDS[1];
  const rightCard = rawCards[2] ?? DEFAULT_CARDS[2];

  const mainIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const sideIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 110 } });
  const barFill = interpolate(frame, [10, 34], [0, mainCard.progress ?? 82], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const floatY = Math.sin(frame * 0.06) * 6;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#06090F",
        backgroundImage:
          "radial-gradient(circle at 50% 44%, #1A2438 0%, #0A0E17 68%, #05070B 100%)",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Subtle studio grid */}
      <AbsoluteFill
        style={{
          opacity: 0.15,
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.22) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {header ? (
        <div
          style={{
            position: "absolute",
            top: isVertical ? 128 : 48,
            left: 56,
            right: 56,
            textAlign: "center",
            fontSize: isVertical ? 46 : 46,
            fontWeight: 900,
            lineHeight: 1.26,
            color: "#F8FAFC",
          }}
        >
          {header}
        </div>
      ) : null}

      {/* Back Left Card (02) */}
      <div
        style={{
          position: "absolute",
          left: isVertical ? 36 : 190,
          width: isVertical ? 340 : 410,
          height: isVertical ? 540 : 580,
          borderRadius: 28,
          background: "linear-gradient(155deg, rgba(30,41,59,0.75), rgba(15,23,42,0.88))",
          border: "2px solid rgba(148,163,184,0.28)",
          padding: 36,
          opacity: 0.68 * sideIn,
          transform: `perspective(1100px) rotateY(22deg) scale(0.84) translateX(${interpolate(
            sideIn,
            [0, 1],
            [-90, 0],
          )}px)`,
          boxShadow: "0 30px 70px rgba(0,0,0,0.75)",
        }}
      >
        <div style={{ fontSize: 58, fontWeight: 900, color: "#64748B", lineHeight: 1.1 }}>
          {leftCard.number}
        </div>
        <div style={{ marginTop: 28, fontSize: 28, fontWeight: 800, color: "#94A3B8", lineHeight: 1.26 }}>
          {leftCard.title}
        </div>
      </div>

      {/* Back Right Card (03) */}
      <div
        style={{
          position: "absolute",
          right: isVertical ? 36 : 190,
          width: isVertical ? 340 : 410,
          height: isVertical ? 540 : 580,
          borderRadius: 28,
          background: "linear-gradient(155deg, rgba(30,41,59,0.75), rgba(15,23,42,0.88))",
          border: "2px solid rgba(148,163,184,0.28)",
          padding: 36,
          opacity: 0.68 * sideIn,
          transform: `perspective(1100px) rotateY(-22deg) scale(0.84) translateX(${interpolate(
            sideIn,
            [0, 1],
            [90, 0],
          )}px)`,
          boxShadow: "0 30px 70px rgba(0,0,0,0.75)",
        }}
      >
        <div style={{ fontSize: 58, fontWeight: 900, color: "#64748B", lineHeight: 1.1 }}>
          {rightCard.number}
        </div>
        <div style={{ marginTop: 28, fontSize: 28, fontWeight: 800, color: "#94A3B8", lineHeight: 1.26 }}>
          {rightCard.title}
        </div>
      </div>

      {/* Center Hero Rim-Lit Card (01) */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          marginTop: header ? 68 : 0,
          width: isVertical ? 580 : 520,
          height: isVertical ? 760 : 660,
          borderRadius: 32,
          background: "linear-gradient(160deg, rgba(30,58,138,0.52) 0%, rgba(15,23,42,0.95) 100%)",
          border: "3px solid #38BDF8",
          boxShadow: "0 38px 95px rgba(0,0,0,0.88), 0 0 62px rgba(56,189,248,0.28)",
          padding: isVertical ? 44 : 42,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          opacity: mainIn,
          transform: `translateY(${interpolate(mainIn, [0, 1], [60, 0]) + floatY}px) scale(${interpolate(
            mainIn,
            [0, 1],
            [0.88, 1],
          )})`,
        }}
      >
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20 }}>
            <span
              style={{
                fontSize: isVertical ? 82 : 84,
                fontWeight: 900,
                color: "#38BDF8",
                lineHeight: 1.1,
                paddingTop: 10,
              }}
            >
              {mainCard.number}
            </span>
            {mainCard.tag ? (
              <span
                style={{
                  backgroundColor: "#0284C7",
                  color: "#FFFFFF",
                  padding: "8px 20px",
                  borderRadius: 999,
                  fontSize: 20,
                  fontWeight: 900,
                  letterSpacing: 1.5,
                  lineHeight: 1.24,
                }}
              >
                {mainCard.tag}
              </span>
            ) : null}
          </div>

          <div
            style={{
              marginTop: 28,
              fontSize: isVertical ? 42 : 38,
              fontWeight: 900,
              lineHeight: 1.26,
              color: "#FFFFFF",
            }}
          >
            {mainCard.title}
          </div>

          {mainCard.detail ? (
            <div
              style={{
                marginTop: 16,
                fontSize: isVertical ? 28 : 24,
                fontWeight: 600,
                lineHeight: 1.32,
                color: "#CBD5E1",
              }}
            >
              {mainCard.detail}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              height: 20,
              width: "100%",
              borderRadius: 10,
              backgroundColor: "rgba(56,189,248,0.2)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${barFill}%`,
                background: "linear-gradient(90deg, #38BDF8, #4ADE80)",
                borderRadius: 10,
              }}
            />
          </div>
          <div
            style={{
              height: 20,
              width: "100%",
              borderRadius: 10,
              backgroundColor: "rgba(56,189,248,0.2)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${Math.max(18, barFill * 0.72)}%`,
                background: "linear-gradient(90deg, #FACC15, #FB923C)",
                borderRadius: 10,
              }}
            />
          </div>
          {mainCard.metric ? (
            <div
              style={{
                marginTop: 8,
                fontSize: isVertical ? 34 : 32,
                fontWeight: 900,
                lineHeight: 1.24,
                color: "#6EE7B7",
              }}
            >
              {mainCard.metric}
            </div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};
