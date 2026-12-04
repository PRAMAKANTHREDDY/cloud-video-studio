import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_CLAUSES = ["✓ TRADE CORRIDOR", "✓ DEFENSE PACT", "✓ TECH EXCHANGE"];

/**
 * Ref 68 — Bilateral Diplomatic Summit & Treaty Seal Card.
 */
export const PolDiplomaticSummit: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerTag = String(props.headerTag ?? "BILATERAL DIPLOMATIC SUMMIT");
  const nationA = String(props.nationA ?? "NATION A");
  const roleA = String(props.roleA ?? "STRATEGIC PARTNER");
  const nationB = String(props.nationB ?? "NATION B");
  const roleB = String(props.roleB ?? "SUMMIT HOST");
  const sealText = String(props.sealText ?? "TREATY SIGNED");
  const rawClauses = Array.isArray(props.clauses) ? (props.clauses as string[]) : DEFAULT_CLAUSES;
  const clauses = rawClauses.length > 0 ? rawClauses.slice(0, 3) : DEFAULT_CLAUSES;

  const cardsIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const sealIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 10, stiffness: 185 } });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #450A0A 0%, #1E1B4B 100%)",
        color: "#F8FAFC",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "128px 40px 96px" : "60px 88px",
        gap: 40,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          border: "2px solid #FBBF24",
          color: "#FDE68A",
          padding: "10px 30px",
          borderRadius: 99,
          fontSize: isVertical ? 22 : 22,
          fontWeight: 900,
          letterSpacing: 2.5,
          lineHeight: 1.24,
          textAlign: "center",
        }}
      >
        {headerTag}
      </div>

      {/* Dual Nation Cards + Golden Seal */}
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          justifyContent: "center",
          gap: isVertical ? 28 : 44,
          width: "100%",
        }}
      >
        <div
          style={{
            width: isVertical ? "90%" : 380,
            padding: "36px 28px",
            borderRadius: 22,
            backgroundColor: "rgba(255,255,255,0.08)",
            border: "2px solid rgba(251,191,36,0.5)",
            textAlign: "center",
            opacity: cardsIn,
            transform: `translateX(${interpolate(cardsIn, [0, 1], [-80, 0])}px)`,
          }}
        >
          <div style={{ fontSize: isVertical ? 46 : 48, fontWeight: 900, color: "#FDE047", lineHeight: 1.24 }}>
            {nationA}
          </div>
          <div style={{ marginTop: 10, fontSize: 22, color: "#E2E8F0", fontWeight: 700, lineHeight: 1.24 }}>
            {roleA}
          </div>
        </div>

        <div
          style={{
            width: 142,
            height: 142,
            borderRadius: "50%",
            background: "radial-gradient(circle, #FDE047, #B45309)",
            border: "5px solid #FFFBEB",
            boxShadow: "0 0 42px rgba(250,204,21,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: 12,
            fontSize: 22,
            fontWeight: 900,
            lineHeight: 1.2,
            color: "#451A03",
            flexShrink: 0,
            opacity: sealIn,
            transform: `scale(${interpolate(sealIn, [0, 1], [1.65, 1])})`,
          }}
        >
          {sealText}
        </div>

        <div
          style={{
            width: isVertical ? "90%" : 380,
            padding: "36px 28px",
            borderRadius: 22,
            backgroundColor: "rgba(255,255,255,0.08)",
            border: "2px solid rgba(251,191,36,0.5)",
            textAlign: "center",
            opacity: cardsIn,
            transform: `translateX(${interpolate(cardsIn, [0, 1], [80, 0])}px)`,
          }}
        >
          <div style={{ fontSize: isVertical ? 46 : 48, fontWeight: 900, color: "#FDE047", lineHeight: 1.24 }}>
            {nationB}
          </div>
          <div style={{ marginTop: 10, fontSize: 22, color: "#E2E8F0", fontWeight: 700, lineHeight: 1.24 }}>
            {roleB}
          </div>
        </div>
      </div>

      {/* Signed Agreement Clauses */}
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 20,
        }}
      >
        {clauses.map((c, idx) => {
          const cIn = spring({
            frame: Math.max(0, frame - (14 + idx * 5)),
            fps,
            config: { damping: 14, stiffness: 140 },
          });
          return (
            <div
              key={idx}
              style={{
                backgroundColor: "rgba(251,191,36,0.18)",
                border: "2px solid #FBBF24",
                padding: "12px 28px",
                borderRadius: 12,
                fontSize: 24,
                fontWeight: 900,
                lineHeight: 1.24,
                opacity: cIn,
                transform: `translateY(${interpolate(cIn, [0, 1], [18, 0])}px)`,
              }}
            >
              {c}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
