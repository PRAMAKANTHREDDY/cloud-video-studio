import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

function resolveAsset(raw: unknown): string {
  if (typeof raw !== "string" || !raw.trim()) return "";
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  return staticFile(raw.replace(/^assets\//, "").replace(/^\/+/, ""));
}

/**
 * Ref 89 — Dark Newspaper Editorial Headline + Highlighted Multi-Line Quote + Inset Illustration.
 */
export const DocDarkNewsQuoteInset: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const publication = String(props.publication ?? "THE CHRONICLE REPORT");
  const headline = String(props.headline ?? "Why old numbers keep shaping new power maps");
  const date = String(props.date ?? "2026 SPECIAL REPORT");
  const quoteText = String(
    props.quoteText ??
      "Officials argued that a delimitation exercise undertaken after the fresh Census could change regional representation across states.",
  );
  const highlightPhrase = String(props.highlightPhrase ?? "a delimitation exercise undertaken after the fresh Census");
  const insetImage = resolveAsset(props.insetImage);

  const pageIn = spring({ frame, fps, config: { damping: 15, stiffness: 115 } });
  const sweepPct = interpolate(frame, [14, 42], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slowZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.06]);

  const renderQuote = () => {
    if (!highlightPhrase || !quoteText.includes(highlightPhrase)) return quoteText;
    const idx = quoteText.indexOf(highlightPhrase);
    return (
      <>
        {quoteText.slice(0, idx)}
        <span
          style={{
            backgroundImage: "linear-gradient(120deg, #EAB308 0%, #EAB308 100%)",
            backgroundRepeat: "no-repeat",
            backgroundSize: `${sweepPct}% 92%`,
            color: sweepPct > 45 ? "#111318" : "#D4D4D8",
            padding: "2px 6px",
          }}
        >
          {highlightPhrase}
        </span>
        {quoteText.slice(idx + highlightPhrase.length)}
      </>
    );
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#141416",
        backgroundImage: "radial-gradient(circle at 35% 30%, #242429 0%, #141416 70%, #0A0A0C 100%)",
        color: "#F4F4F5",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 42px 96px" : "64px 96px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 32,
        overflow: "hidden",
      }}
    >
      <div style={{ opacity: pageIn, display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={{
            fontFamily: `Georgia, 'Times New Roman', ${theme.fontFamily ?? "serif"}`,
            fontStyle: "italic",
            fontSize: isVertical ? 28 : 30,
            fontWeight: 900,
            color: "#E4E4E7",
            lineHeight: 1.24,
          }}
        >
          ♦ {publication}
        </div>
        <div
          style={{
            fontFamily: `Georgia, 'Times New Roman', ${theme.fontFamily ?? "serif"}`,
            fontSize: isVertical ? 44 : 52,
            fontWeight: 900,
            lineHeight: 1.24,
            color: "#FFFFFF",
          }}
        >
          {headline}
        </div>
        <div style={{ fontSize: 22, color: "#A1A1AA", fontWeight: 600, lineHeight: 1.24 }}>{date}</div>
      </div>

      {/* Bottom Split: Left Quote Body + Right Framed Inset Photo */}
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          gap: isVertical ? 32 : 48,
        }}
      >
        <div
          style={{
            flex: 1.25,
            fontFamily: `Georgia, 'Times New Roman', ${theme.fontFamily ?? "serif"}`,
            fontSize: isVertical ? 30 : 32,
            lineHeight: 1.48,
            color: "#D4D4D8",
          }}
        >
          {renderQuote()}
        </div>

        <div
          style={{
            flex: 0.9,
            width: isVertical ? "90%" : undefined,
            height: isVertical ? 360 : 340,
            borderRadius: 10,
            overflow: "hidden",
            border: "2px solid rgba(255,255,255,0.22)",
            boxShadow: "0 22px 55px rgba(0,0,0,0.65)",
            backgroundColor: "#27272A",
          }}
        >
          {insetImage ? (
            <Img
              src={insetImage}
              style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${slowZoom})` }}
            />
          ) : (
            <svg width="100%" height="100%" viewBox="0 0 400 300">
              <rect width="400" height="300" fill="#27272A" />
              <circle cx="200" cy="150" r="84" fill="#A16207" />
              <polygon points="200,150 284,110 284,190" fill="#18181B" />
            </svg>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
