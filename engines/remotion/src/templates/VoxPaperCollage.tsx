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
 * True Vox / Johnny Harris Editorial Paper-Collage Cutout:
 * - Warm newsprint or dark archival corkboard background with 8fps stop-motion grain
 * - Jagged torn-paper photographic cutout slamming in with spring physics & scotch tape strips
 * - Optional second cutout sliding in mid-scene for rapid layered pacing
 * - Animated SVG hand-drawn circle/arrow + yellow highlighter kinetic stamp
 */
export const VoxPaperCollage: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const img1 = resolveAsset(props.image);
  const img2 = resolveAsset(props.secondImage);
  const tag = String(props.tag ?? "CASE FILE • 1984");
  const headline = String(props.headline ?? "");
  const highlightText = String(props.highlightText ?? "");
  const paperMode = String(props.paperMode ?? "cream"); // "cream" | "dark"
  const accent = String(props.accent ?? "#F5C518");
  const crimson = String(props.crimson ?? "#DC2626");
  const tilt = Number(props.tilt ?? -1.8);

  // Stop-motion 8fps tactile wiggle (classic Vox paper-cutout feel)
  const step8 = Math.floor(frame / Math.max(1, Math.round(fps / 8)));
  const jitterX = ((step8 * 17) % 5) - 2;
  const jitterY = ((step8 * 29) % 5) - 2;
  const jitterRot = (((step8 * 13) % 7) - 3) * 0.14;

  const photoIn = spring({ frame, fps, config: { damping: 13, stiffness: 150 } });
  const zoom = interpolate(frame, [0, durationInFrames], [1.02, 1.15]);
  const textIn = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 135 } });
  const sweepPct = interpolate(frame, [10, 30], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const arrowDraw = interpolate(frame, [12, 34], [260, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const midFrame = Math.floor(durationInFrames * 0.48);
  const secondIn = img2
    ? spring({ frame: Math.max(0, frame - midFrame), fps, config: { damping: 13, stiffness: 150 } })
    : 0;

  const isCream = paperMode === "cream";
  const bgColor = isCream ? "#EDE5D4" : "#14110E";
  const inkColor = isCream ? "#111318" : "#F8F5EE";
  const gridLine = isCream ? "rgba(17,19,24,0.065)" : "rgba(245,197,24,0.07)";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        backgroundImage: `linear-gradient(${gridLine} 1px, transparent 1px), linear-gradient(90deg, ${gridLine} 1px, transparent 1px)`,
        backgroundSize: "54px 54px",
        overflow: "hidden",
      }}
    >
      {/* Animated 8fps paper halftone texture */}
      <AbsoluteFill
        style={{
          opacity: isCream ? 0.14 : 0.1,
          backgroundImage: "radial-gradient(#000000 1.2px, transparent 1.2px)",
          backgroundSize: "14px 14px",
          transform: `translate(${jitterX * 3}px, ${jitterY * 3}px)`,
          pointerEvents: "none",
        }}
      />

      {/* Top Editorial Case Stamp */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 108 : 54,
          left: isVertical ? 54 : 84,
          right: isVertical ? 54 : 84,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: textIn,
          transform: `translateY(${interpolate(textIn, [0, 1], [-24, 0])}px)`,
        }}
      >
        <div
          style={{
            backgroundColor: crimson,
            color: "#FFFFFF",
            padding: "10px 22px",
            fontSize: isVertical ? 26 : 22,
            fontWeight: 900,
            letterSpacing: "0.1em",
            boxShadow: "6px 6px 0px rgba(0,0,0,0.35)",
          }}
        >
          {tag}
        </div>
        <div
          style={{
            width: isVertical ? 140 : 220,
            height: 6,
            backgroundColor: isCream ? "#111318" : accent,
          }}
        />
      </div>

      {/* Primary Torn-Paper Photograph Cutout */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 210 : 140,
          left: isVertical ? 56 : 100,
          right: isVertical ? 56 : 100,
          height: isVertical ? 1020 : 680,
          transform: `translate(${jitterX}px, ${interpolate(photoIn, [0, 1], [110, 0]) + jitterY}px) rotate(${tilt + jitterRot}deg) scale(${interpolate(photoIn, [0, 1], [0.88, 1])})`,
          opacity: photoIn,
        }}
      >
        {/* Outer ripped paper matte border */}
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: "#FAF6EC",
            padding: 18,
            boxShadow: "0 30px 70px rgba(0,0,0,0.52), 10px 12px 0px rgba(0,0,0,0.22)",
            clipPath:
              "polygon(0% 1%, 6% 0%, 14% 1.2%, 23% 0.2%, 34% 1%, 48% 0%, 61% 1.3%, 75% 0.2%, 88% 1%, 100% 0.3%, 99.4% 16%, 100% 35%, 99.2% 58%, 100% 81%, 99.5% 99%, 86% 100%, 71% 98.8%, 55% 100%, 39% 99%, 22% 100%, 8% 98.9%, 0% 99.7%, 0.6% 78%, 0% 52%, 0.8% 26%)",
            overflow: "hidden",
          }}
        >
          <div style={{ width: "100%", height: "100%", overflow: "hidden", position: "relative" }}>
            {img1 ? (
              <Img
                src={img1}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: `scale(${zoom})`,
                  filter: "contrast(1.08) saturate(0.95)",
                }}
              />
            ) : null}
          </div>
        </div>

        {/* Translucent Masking Tape Strips at Top Corners */}
        <div
          style={{
            position: "absolute",
            top: -18,
            left: 48,
            width: 150,
            height: 44,
            backgroundColor: "rgba(245, 224, 152, 0.78)",
            transform: "rotate(-14deg)",
            boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: -16,
            right: 52,
            width: 145,
            height: 44,
            backgroundColor: "rgba(245, 224, 152, 0.78)",
            transform: "rotate(12deg)",
            boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
          }}
        />

        {/* Optional Second Layered Cutout Sliding In Mid-Scene */}
        {img2 ? (
          <div
            style={{
              position: "absolute",
              right: -12,
              bottom: -24,
              width: isVertical ? 470 : 420,
              height: isVertical ? 540 : 340,
              backgroundColor: "#FAF6EC",
              padding: 12,
              boxShadow: "0 24px 60px rgba(0,0,0,0.68)",
              transform: `translate(${interpolate(secondIn, [0, 1], [320, 0])}px, ${interpolate(secondIn, [0, 1], [120, 0])}px) rotate(4.2deg)`,
              opacity: secondIn,
            }}
          >
            <Img src={img2} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div
              style={{
                position: "absolute",
                top: -14,
                left: "40%",
                width: 110,
                height: 32,
                backgroundColor: "rgba(220,38,38,0.85)",
                transform: "rotate(-3deg)",
              }}
            />
          </div>
        ) : null}
      </div>

      {/* Hand-drawn SVG Accent Arrow */}
      <svg
        width="140"
        height="120"
        viewBox="0 0 140 120"
        style={{
          position: "absolute",
          bottom: isVertical ? 560 : 210,
          right: isVertical ? 76 : 110,
          pointerEvents: "none",
        }}
      >
        <path
          d="M 110 15 Q 40 35 35 100 M 20 82 L 35 103 L 56 88"
          fill="none"
          stroke={crimson}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="260"
          strokeDashoffset={arrowDraw}
        />
      </svg>

      {/* Bold Editorial Headline Strip (Positioned above Shorts captions safe-zone) */}
      {headline ? (
        <div
          style={{
            position: "absolute",
            bottom: isVertical ? 365 : 88,
            left: isVertical ? 54 : 100,
            right: isVertical ? 54 : 100,
            opacity: textIn,
            transform: `translateY(${interpolate(textIn, [0, 1], [36, 0])}px)`,
          }}
        >
          <div
            style={{
              backgroundColor: isCream ? "#111318" : "#F5F0E4",
              color: isCream ? "#F8FAFC" : "#111318",
              padding: isVertical ? "26px 32px" : "22px 32px",
              boxShadow: `10px 10px 0px ${accent}`,
              fontSize: isVertical ? 44 : 42,
              lineHeight: 1.24,
              fontWeight: 900,
              fontFamily: theme.fontFamily,
            }}
          >
            {highlightText && headline.includes(highlightText) ? (
              <>
                {headline.slice(0, headline.indexOf(highlightText))}
                <span
                  style={{
                    backgroundImage: `linear-gradient(120deg, ${accent} 0%, ${accent} 100%)`,
                    backgroundRepeat: "no-repeat",
                    backgroundSize: `${sweepPct}% 100%`,
                    color: "#0B0E14",
                    padding: "2px 10px",
                    borderRadius: 4,
                  }}
                >
                  {highlightText}
                </span>
                {headline.slice(headline.indexOf(highlightText) + highlightText.length)}
              </>
            ) : (
              headline
            )}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
