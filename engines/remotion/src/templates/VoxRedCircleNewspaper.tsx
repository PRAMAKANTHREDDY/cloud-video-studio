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
 * Ref 11 — Salk Polio Vaccine Editorial Layout:
 *  - Light archival textured paper (#DFDDD8) + top-left Vox-yellow highlighted title strip
 *  - Monochrome cutout subject anchored over a bold expanding crimson backing circle (#B91C1C)
 *  - Crisp multi-column vintage archival newspaper page with sweeping Vox-yellow highlighter
 * Responsive: side-by-side in 16:9 Long-Form, cleanly stacked in 9:16 Shorts.
 */
export const VoxRedCircleNewspaper: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const subjectCutout = resolveAsset(props.subjectCutout);
  const insetPhoto = resolveAsset(props.insetPhoto);
  const topBanner = String(props.topBanner ?? "1984 ఆర్కైవ్ రిపోర్ట్");
  const masthead = String(props.masthead ?? "KERALA CRIME CHRONICLE");
  const paperDate = String(props.date ?? "JANUARY 1984 • SPECIAL EDITION");
  const headline = String(props.headline ?? "42 ఏళ్లుగా దొరకని సుకుమార కురుప్!");
  const highlightedText = String(props.highlightedText ?? "42 ఏళ్లుగా దొరకని సుకుమార కురుప్");
  const subcopy = String(props.subcopy ?? "ఇన్సూరెన్స్ డబ్బుల కోసం చాకో ను హత్య చేసి కారు తగలబెట్టిన కేసులో ప్రధాన నిందితుడి ఆచూకీ నేటికీ మిస్టరీనే.");
  const circleColor = String(props.circleColor ?? "#B91C1C");

  const step8 = Math.floor(frame / Math.max(1, Math.round(fps / 8)));
  const boilX = ((step8 * 17) % 5) - 2;
  const boilY = ((step8 * 11) % 5) - 2;

  const circleSpring = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const subjectSpring = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 15, stiffness: 115 } });
  const paperSpring = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 16, stiffness: 105 } });
  const sweepPct = interpolate(frame, [20, 46], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const renderHeadline = () => {
    if (!highlightedText || !headline.includes(highlightedText)) return headline;
    const idx = headline.indexOf(highlightedText);
    return (
      <>
        {headline.slice(0, idx)}
        <span
          style={{
            backgroundImage: "linear-gradient(120deg, #F5C518 0%, #F5C518 100%)",
            backgroundRepeat: "no-repeat",
            backgroundSize: `${sweepPct}% 92%`,
            backgroundPosition: "0 75%",
            padding: "2px 8px",
          }}
        >
          {highlightedText}
        </span>
        {headline.slice(idx + highlightedText.length)}
      </>
    );
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#DFDDD8",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Archival Paper Speckle Texture */}
      <AbsoluteFill
        style={{
          opacity: 0.14,
          backgroundImage: "radial-gradient(#111318 1px, transparent 1px)",
          backgroundSize: "16px 16px",
          transform: `translate(${boilX}px, ${boilY}px)`,
        }}
      />

      {/* Top-Left Yellow Highlighted Banner Strip */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 96 : 48,
          left: isVertical ? 54 : 68,
          zIndex: 15,
        }}
      >
        <div
          style={{
            backgroundColor: "#F5C518",
            color: "#111318",
            padding: "10px 26px",
            fontSize: isVertical ? 30 : 28,
            lineHeight: 1.25,
            fontWeight: 900,
            boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
          }}
        >
          {topBanner}
        </div>
      </div>

      {/* Responsive Container: Stacked in 9:16, Side-by-Side in 16:9 */}
      <div
        style={{
          position: "absolute",
          inset: isVertical ? "190px 48px 160px" : "130px 68px 64px",
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: isVertical ? 36 : 56,
        }}
      >
        {/* Subject Cutout Anchored Over Expanding Crimson Circle */}
        <div
          style={{
            position: "relative",
            width: isVertical ? 560 : 620,
            height: isVertical ? 560 : 760,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: isVertical ? 60 : 120,
              width: isVertical ? 430 : 460,
              height: isVertical ? 430 : 460,
              borderRadius: "50%",
              backgroundColor: circleColor,
              transform: `scale(${circleSpring})`,
              boxShadow: "0 20px 55px rgba(185,28,28,0.28)",
            }}
          />
          {subjectCutout ? (
            <Img
              src={subjectCutout}
              style={{
                position: "relative",
                zIndex: 4,
                maxWidth: "94%",
                maxHeight: "96%",
                objectFit: "contain",
                filter: "grayscale(100%) contrast(1.18) drop-shadow(0 18px 26px rgba(0,0,0,0.38))",
                transform: `translateY(${interpolate(subjectSpring, [0, 1], [100, 0])}px)`,
                opacity: subjectSpring,
              }}
            />
          ) : null}
        </div>

        {/* Crisp Multi-Column Vintage Archival Newspaper Sheet */}
        <div
          style={{
            flex: 1,
            width: "100%",
            backgroundColor: "#FAF7F0",
            color: "#111318",
            padding: isVertical ? "36px 34px" : "44px 48px",
            boxShadow: "0 28px 65px rgba(0,0,0,0.22), 0 0 0 1px rgba(17,19,24,0.12)",
            transform: `translateY(${interpolate(paperSpring, [0, 1], [70, 0])}px)`,
            opacity: paperSpring,
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {/* Masthead */}
          <div
            style={{
              borderBottom: "4px double #111318",
              paddingBottom: 14,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: "Georgia, serif",
                fontSize: isVertical ? 34 : 40,
                fontWeight: 900,
                letterSpacing: "0.08em",
              }}
            >
              {masthead}
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#52525B", marginTop: 4 }}>{paperDate}</div>
          </div>

          {/* Multi-Column Newspaper Body + Highlighted Headline */}
          <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
            {insetPhoto ? (
              <div
                style={{
                  width: isVertical ? 220 : 280,
                  height: isVertical ? 260 : 340,
                  flexShrink: 0,
                  border: "2px solid #111318",
                  overflow: "hidden",
                }}
              >
                <Img
                  src={insetPhoto}
                  style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(100%) contrast(1.25)" }}
                />
              </div>
            ) : null}

            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 18 }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: isVertical ? 42 : 46,
                  lineHeight: 1.28,
                  fontWeight: 900,
                  color: "#0F172A",
                }}
              >
                {renderHeadline()}
              </h2>

              <p
                style={{
                  margin: 0,
                  fontSize: isVertical ? 26 : 25,
                  lineHeight: 1.5,
                  color: "#3F3F46",
                  borderTop: "2px solid #D4D4D8",
                  paddingTop: 14,
                }}
              >
                {subcopy}
              </p>

              {/* Decorative Archival Newsprint Column Rules */}
              <div style={{ display: "flex", gap: 18, marginTop: 4, opacity: 0.4 }}>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ height: 6, backgroundColor: "#27272A", width: "92%" }} />
                  <div style={{ height: 6, backgroundColor: "#27272A", width: "84%" }} />
                  <div style={{ height: 6, backgroundColor: "#27272A", width: "76%" }} />
                </div>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ height: 6, backgroundColor: "#27272A", width: "88%" }} />
                  <div style={{ height: 6, backgroundColor: "#27272A", width: "95%" }} />
                  <div style={{ height: 6, backgroundColor: "#27272A", width: "68%" }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
