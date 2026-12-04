import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface PopoutClause {
  text: string;
  highlightText?: string;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_CLAUSES: PopoutClause[] = [
  {
    text: "(3) As nearly as may be, one-third of the total number of seats to be filled by direct election to the House of the People shall be reserved.",
    highlightText: "As nearly as may be,",
  },
  {
    text: "(3) Such reservation shall come into effect only after an exercise of delimitation is undertaken after the first census.",
    highlightText: "after an exercise of delimitation",
  },
];

/**
 * Ref 87 & Ref 88 — Blurred Gazette Backdrop with Pop-Out Dual Framed Legal Clauses & Highlighter Sweep.
 */
export const DocGazettePopoutClauses: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerTag = String(props.headerTag ?? "THE GAZETTE OF INDIA");
  const rawClauses = Array.isArray(props.clauses) ? (props.clauses as PopoutClause[]) : DEFAULT_CLAUSES;
  const clauses = rawClauses.length > 0 ? rawClauses.slice(0, 2) : DEFAULT_CLAUSES;

  const sweepPct = interpolate(frame, [14, 40], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const renderHighlighted = (clause: PopoutClause) => {
    const hl = clause.highlightText;
    if (!hl || !clause.text.includes(hl)) return clause.text;
    const idx = clause.text.indexOf(hl);
    return (
      <>
        {clause.text.slice(0, idx)}
        <span
          style={{
            backgroundImage: "linear-gradient(120deg, #FACC15 0%, #FACC15 100%)",
            backgroundRepeat: "no-repeat",
            backgroundSize: `${sweepPct}% 92%`,
            backgroundPosition: "0 55%",
            padding: "2px 6px",
          }}
        >
          {hl}
        </span>
        {clause.text.slice(idx + hl.length)}
      </>
    );
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#CEC9BF",
        backgroundImage: "radial-gradient(circle at 50% 45%, #E7E3DA 0%, #BEB8AC 75%, #9C968B 100%)",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "128px 36px 96px" : "60px 92px",
        overflow: "hidden",
      }}
    >
      {/* Softened Archival Background Gazette Page */}
      <div
        style={{
          position: "absolute",
          width: isVertical ? "88%" : 740,
          height: "92%",
          backgroundColor: "#ECE8DF",
          boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
          padding: 48,
          opacity: 0.6,
          filter: "blur(1.4px)",
          color: "#57534E",
          fontFamily: "Georgia, serif",
          fontSize: 16,
          lineHeight: 1.7,
        }}
      >
        <div style={{ textAlign: "center", fontWeight: 900, marginBottom: 18 }}>{headerTag}</div>
        <p>
          EXTRAORDINARY — PART II — Section 1. Published by Authority. Constitutional Amendment Provision and Statutory Order notifications recorded for parliamentary implementation...
        </p>
      </div>

      {/* Pop-out Framed Clause Cards */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 36,
          width: "100%",
          maxWidth: isVertical ? 960 : 1240,
        }}
      >
        {clauses.map((c, idx) => {
          const cardIn = spring({
            frame: Math.max(0, frame - (4 + idx * 8)),
            fps,
            config: { damping: 14, stiffness: 125 },
          });
          return (
            <div
              key={idx}
              style={{
                width: idx === 0 ? "100%" : isVertical ? "94%" : "86%",
                backgroundColor: "#E5E2D9",
                border: "2.5px solid #18181B",
                boxShadow: "0 22px 46px rgba(0,0,0,0.34)",
                padding: isVertical ? "32px 34px" : "34px 44px",
                fontFamily: `Georgia, 'Times New Roman', ${theme.fontFamily ?? "serif"}`,
                fontSize: isVertical ? 28 : idx === 0 ? 31 : 27,
                lineHeight: 1.44,
                color: "#111318",
                opacity: cardIn,
                transform: `translateY(${interpolate(cardIn, [0, 1], [45, 0])}px) scale(${interpolate(
                  cardIn,
                  [0, 1],
                  [0.92, 1],
                )})`,
              }}
            >
              {renderHighlighted(c)}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
