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
 * Ref 54 — Bold Editorial Magazine Cover Profile (TIME / Wired Style).
 */
export const EditorialMagazineCover: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const masthead = String(props.masthead ?? "CHRONICLE");
  const cornerTag = String(props.cornerTag ?? "SPECIAL REPORT");
  const kicker = String(props.kicker ?? "COVER STORY");
  const coverHeadline = String(props.coverHeadline ?? "42 ఏళ్ల మిస్టరీ వెనుక అసలు కథ!");
  const borderColor = String(props.borderColor ?? "#DC2626");
  const subjectImage = resolveAsset(props.subjectImage);

  const coverIn = spring({ frame, fps, config: { damping: 14, stiffness: 115 } });
  const mastheadSlide = spring({ frame: Math.max(0, frame - 5), fps, config: { damping: 15, stiffness: 120 } });
  const textIn = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 14, stiffness: 130 } });
  const slowZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.06]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#080A0D",
        backgroundImage: "radial-gradient(circle at 50% 45%, #1D2129 0%, #090B0E 75%)",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        paddingTop: isVertical ? 124 : 36,
        paddingBottom: isVertical ? 88 : 36,
        overflow: "hidden",
      }}
    >
      {/* Crimson-Bordered Magazine Frame */}
      <div
        style={{
          position: "relative",
          width: isVertical ? 840 : 620,
          height: isVertical ? 1240 : 880,
          background: "linear-gradient(180deg, #1E242E 0%, #10141B 100%)",
          border: `16px solid ${borderColor}`,
          boxShadow: `0 38px 95px rgba(0,0,0,0.88), 0 0 46px ${borderColor}44`,
          overflow: "hidden",
          opacity: coverIn,
          transform: `scale(${interpolate(coverIn, [0, 1], [0.92, 1])})`,
        }}
      >
        {/* Top-left Corner Badge */}
        <div
          style={{
            position: "absolute",
            top: 22,
            left: 24,
            zIndex: 4,
            backgroundColor: "#FACC15",
            color: "#111318",
            padding: "6px 16px",
            fontSize: isVertical ? 22 : 18,
            fontWeight: 900,
            letterSpacing: 1.5,
            lineHeight: 1.24,
          }}
        >
          {cornerTag}
        </div>

        {/* Giant Serif Masthead tucked BEHIND foreground portrait */}
        <div
          style={{
            position: "absolute",
            top: isVertical ? 96 : 68,
            left: 16,
            right: 16,
            textAlign: "center",
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: isVertical ? 94 : 74,
            fontWeight: 900,
            letterSpacing: 2,
            lineHeight: 1.15,
            color: "#F8FAFC",
            zIndex: 1,
            opacity: mastheadSlide,
            transform: `translateY(${interpolate(mastheadSlide, [0, 1], [-40, 0])}px)`,
          }}
        >
          {masthead}
        </div>

        {/* Monochrome Subject Photo Layered in Front of Masthead */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "79%",
            zIndex: 2,
            overflow: "hidden",
          }}
        >
          {subjectImage ? (
            <Img
              src={subjectImage}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "grayscale(100%) contrast(1.38) brightness(0.95)",
                mixBlendMode: "lighten",
                transform: `scale(${slowZoom})`,
              }}
            />
          ) : (
            <svg width="100%" height="100%" viewBox="0 0 600 700">
              <circle cx="300" cy="210" r="105" fill="#0B0E14" />
              <path d="M 140 700 C 155 440, 210 340, 300 340 C 390 340, 445 440, 460 700 Z" fill="#0B0E14" />
            </svg>
          )}
        </div>

        {/* Bottom Cover Story Headline Block */}
        <div
          style={{
            position: "absolute",
            left: 30,
            right: 30,
            bottom: 36,
            zIndex: 4,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 20,
            opacity: textIn,
            transform: `translateY(${interpolate(textIn, [0, 1], [28, 0])}px)`,
          }}
        >
          <div
            style={{
              backgroundColor: borderColor,
              color: "#FFFFFF",
              padding: "6px 18px",
              fontSize: isVertical ? 24 : 20,
              fontWeight: 900,
              letterSpacing: 1.4,
              lineHeight: 1.24,
            }}
          >
            {kicker}
          </div>

          <div
            style={{
              fontSize: isVertical ? 46 : 38,
              fontWeight: 900,
              lineHeight: 1.26,
              color: "#FFFFFF",
              textShadow: "0 4px 18px rgba(0,0,0,0.9)",
            }}
          >
            {coverHeadline}
          </div>

          <div style={{ height: 8, width: 190, backgroundColor: "#FACC15" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
