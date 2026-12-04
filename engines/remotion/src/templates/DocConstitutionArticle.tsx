import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface ClauseBlock {
  text: string;
  highlightText?: string;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_CLAUSES: ClauseBlock[] = [
  {
    text: "(a) there shall be allotted to each State a number of seats in the House of the People proportional to the population of the State.",
    highlightText: "population of the State",
  },
  {
    text: "(b) each State shall be divided into territorial constituencies so the ratio throughout the State remains uniform.",
    highlightText: "territorial constituencies",
  },
];

/**
 * Ref 84 — Dark Archival Constitution / Legal Statute Page with Neon-Yellow Highlighter Sweep.
 */
export const DocConstitutionArticle: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const documentTitle = String(props.documentTitle ?? "THE CONSTITUTION OF INDIA");
  const partSubtitle = String(props.partSubtitle ?? "(Part V.—The Union)");
  const articleHeading = String(props.articleHeading ?? "81. Composition of the House of the People");
  const rawClauses = Array.isArray(props.clauses) ? (props.clauses as ClauseBlock[]) : DEFAULT_CLAUSES;
  const clauses = rawClauses.length > 0 ? rawClauses.slice(0, 3) : DEFAULT_CLAUSES;

  const pageIn = spring({ frame, fps, config: { damping: 16, stiffness: 115 } });
  const sweepPct = interpolate(frame, [14, 42], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const renderClauseText = (clause: ClauseBlock) => {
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
            backgroundSize: `${sweepPct}% 90%`,
            backgroundPosition: "0 55%",
            color: sweepPct > 45 ? "#111318" : "#E5E7EB",
            padding: "2px 8px",
            borderRadius: 4,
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
        backgroundColor: "#0D0E11",
        backgroundImage: "radial-gradient(circle at 50% 45%, #24262B 0%, #121316 58%, #07080A 100%)",
        color: "#F3F4F6",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "128px 40px 96px" : "60px 120px",
        overflow: "hidden",
      }}
    >
      {/* Subtle Emblem Watermark Ring */}
      <div
        style={{
          position: "absolute",
          width: 420,
          height: 420,
          borderRadius: "50%",
          border: "8px solid rgba(255,255,255,0.04)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          maxWidth: isVertical ? 960 : 1240,
          display: "flex",
          flexDirection: "column",
          gap: 32,
          opacity: pageIn,
          transform: `translateY(${interpolate(pageIn, [0, 1], [35, 0])}px)`,
        }}
      >
        {/* Centered Serif Constitution Masthead */}
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 12 }}>
          <div
            style={{
              fontFamily: `Georgia, 'Times New Roman', ${theme.fontFamily ?? "serif"}`,
              fontSize: isVertical ? 36 : 38,
              fontWeight: 900,
              letterSpacing: 1.5,
              lineHeight: 1.24,
              color: "#FFFFFF",
            }}
          >
            {documentTitle}
          </div>
          {partSubtitle ? (
            <div
              style={{
                fontFamily: `Georgia, 'Times New Roman', ${theme.fontFamily ?? "serif"}`,
                fontSize: isVertical ? 26 : 26,
                color: "#D1D5DB",
                lineHeight: 1.24,
              }}
            >
              {partSubtitle}
            </div>
          ) : null}
          <div
            style={{
              marginTop: 12,
              fontFamily: `Georgia, 'Times New Roman', ${theme.fontFamily ?? "serif"}`,
              fontSize: isVertical ? 38 : 42,
              fontWeight: 900,
              lineHeight: 1.26,
              color: "#FFFFFF",
            }}
          >
            {articleHeading}
          </div>
        </div>

        {/* Legal Clauses with Sweeping Marker Highlight */}
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          {clauses.map((clause, idx) => (
            <div
              key={idx}
              style={{
                fontFamily: `Georgia, 'Times New Roman', ${theme.fontFamily ?? "serif"}`,
                fontSize: isVertical ? 30 : 32,
                lineHeight: 1.48,
                color: "#E5E7EB",
              }}
            >
              {renderClauseText(clause)}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
