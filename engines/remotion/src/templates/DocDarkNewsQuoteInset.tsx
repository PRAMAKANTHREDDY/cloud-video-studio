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
 * Ref 89 — Dark Newspaper Editorial Headline + Highlighted Quote Card + Large Framed Photo.
 * Balanced cleanly for both 9:16 Vertical Shorts (zero empty dead space) and 16:9 Long-Form.
 */
export const DocDarkNewsQuoteInset: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const publication = String(props.publication ?? "THE CHRONICLE REPORT");
  const headline = String(props.headline ?? "");
  const date = String(props.date ?? "");
  const quoteText = String(props.quoteText ?? "");
  const highlightPhrase = String(props.highlightPhrase ?? "");
  const insetImage = resolveAsset(props.insetImage);

  const pageIn = spring({ frame, fps, config: { damping: 15, stiffness: 115 } });
  const sweepPct = interpolate(frame, [10, 36], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slowZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.07]);

  const renderQuote = () => {
    if (!highlightPhrase || !quoteText.includes(highlightPhrase)) return quoteText;
    const idx = quoteText.indexOf(highlightPhrase);
    return (
      <>
        {quoteText.slice(0, idx)}
        <span
          style={{
            backgroundImage: "linear-gradient(120deg, #FACC15 0%, #EAB308 100%)",
            backgroundRepeat: "no-repeat",
            backgroundSize: `${sweepPct}% 94%`,
            color: sweepPct > 40 ? "#0B0E14" : "#F8FAFC",
            fontWeight: 900,
            padding: "2px 8px",
            borderRadius: 4,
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
        backgroundColor: "#101116",
        backgroundImage: "radial-gradient(circle at 40% 25%, #232530 0%, #101116 68%, #07080B 100%)",
        color: "#F8FAFC",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "112px 48px 96px" : "64px 96px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: isVertical ? 34 : 36,
        overflow: "hidden",
      }}
    >
      {/* Top Masthead & Headline */}
      <div style={{ opacity: pageIn, display: "flex", flexDirection: "column", gap: 16 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "2px solid rgba(250,204,21,0.45)",
            paddingBottom: 14,
          }}
        >
          <span
            style={{
              fontSize: isVertical ? 26 : 26,
              fontWeight: 900,
              letterSpacing: 2,
              color: "#FACC15",
            }}
          >
            ♦ {publication}
          </span>
          <span style={{ fontSize: 22, color: "#94A3B8", fontWeight: 700 }}>{date}</span>
        </div>

        <div
          style={{
            fontSize: isVertical ? 50 : 52,
            fontWeight: 900,
            lineHeight: 1.26,
            color: "#FFFFFF",
            paddingTop: 6,
          }}
        >
          {headline}
        </div>
      </div>

      {/* Large Framed Archival Photograph */}
      {insetImage ? (
        <div
          style={{
            width: "100%",
            height: isVertical ? 640 : 380,
            borderRadius: 16,
            overflow: "hidden",
            border: "2px solid rgba(255,255,255,0.22)",
            boxShadow: "0 26px 65px rgba(0,0,0,0.72)",
            backgroundColor: "#1E293B",
            opacity: pageIn,
          }}
        >
          <Img
            src={insetImage}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${slowZoom})` }}
          />
        </div>
      ) : null}

      {/* Highlighted Quote Box */}
      <div
        style={{
          padding: isVertical ? "32px 34px" : "28px 36px",
          borderRadius: 16,
          backgroundColor: "rgba(24, 26, 36, 0.92)",
          borderLeft: "6px solid #FACC15",
          boxShadow: "0 20px 50px rgba(0,0,0,0.55)",
          fontFamily: `Georgia, 'Times New Roman', ${theme.fontFamily ?? "serif"}`,
          fontSize: isVertical ? 36 : 32,
          lineHeight: 1.44,
          color: "#E2E8F0",
          opacity: pageIn,
        }}
      >
        “{renderQuote()}”
      </div>
    </AbsoluteFill>
  );
};
