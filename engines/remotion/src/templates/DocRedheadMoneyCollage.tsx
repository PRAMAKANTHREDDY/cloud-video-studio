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
 * Ref 94 — Dark Horizontal-Scanline Noir Collage:
 * Tilted white-bordered B&W photo cards sliding behind glowing crimson-head politician silhouette + ₹ money sack.
 */
export const DocRedheadMoneyCollage: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftPhoto = resolveAsset(props.leftPhoto);
  const rightPhoto = resolveAsset(props.rightPhoto);
  const subjectCutout = resolveAsset(props.subjectCutout);
  const currencySymbol = String(props.currencySymbol ?? "₹");
  const caption = String(props.caption ?? "");

  const cardsIn = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 120 } });
  const figureIn = spring({ frame, fps, config: { damping: 15, stiffness: 130 } });
  const bagIn = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 11, stiffness: 175 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0A0B0D",
        backgroundImage: "repeating-linear-gradient(0deg, #0D0E12 0px, #0D0E12 3px, #16181E 3px, #16181E 5px)",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {caption ? (
        <div
          style={{
            position: "absolute",
            top: isVertical ? 128 : 48,
            left: 56,
            right: 56,
            textAlign: "center",
            fontSize: isVertical ? 42 : 44,
            fontWeight: 900,
            lineHeight: 1.24,
            color: "#F8FAFC",
            zIndex: 5,
          }}
        >
          {caption}
        </div>
      ) : null}

      {/* Left & Right Tilted Archival Photo Cards */}
      <div
        style={{
          position: "absolute",
          left: isVertical ? 40 : 120,
          top: isVertical ? "28%" : "38%",
          width: isVertical ? 420 : 520,
          height: isVertical ? 280 : 340,
          border: "10px solid #E5E7EB",
          backgroundColor: "#27272A",
          boxShadow: "0 24px 60px rgba(0,0,0,0.72)",
          overflow: "hidden",
          opacity: cardsIn,
          transform: `rotate(-3deg) translateX(${interpolate(cardsIn, [0, 1], [-140, 0])}px)`,
          zIndex: 1,
        }}
      >
        {leftPhoto ? (
          <Img
            src={leftPhoto}
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(100%) contrast(1.2)" }}
          />
        ) : (
          <AbsoluteFill style={{ background: "linear-gradient(135deg, #3F3F46, #18181B)" }} />
        )}
      </div>

      <div
        style={{
          position: "absolute",
          right: isVertical ? 40 : 120,
          top: isVertical ? "50%" : "30%",
          width: isVertical ? 420 : 520,
          height: isVertical ? 280 : 340,
          border: "10px solid #E5E7EB",
          backgroundColor: "#27272A",
          boxShadow: "0 24px 60px rgba(0,0,0,0.72)",
          overflow: "hidden",
          opacity: cardsIn,
          transform: `rotate(6deg) translateX(${interpolate(cardsIn, [0, 1], [140, 0])}px)`,
          zIndex: 1,
        }}
      >
        {rightPhoto ? (
          <Img
            src={rightPhoto}
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(100%) contrast(1.2)" }}
          />
        ) : (
          <AbsoluteFill style={{ background: "linear-gradient(135deg, #52525B, #18181B)" }} />
        )}
      </div>

      {/* Center Crimson-Head Figure Silhouette */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          marginTop: isVertical ? 140 : 60,
          opacity: figureIn,
          transform: `translateY(${interpolate(figureIn, [0, 1], [80, 0])}px)`,
        }}
      >
        {subjectCutout ? (
          <Img
            src={subjectCutout}
            style={{
              width: isVertical ? 420 : 380,
              height: isVertical ? 760 : 640,
              objectFit: "contain",
              filter: "drop-shadow(0 24px 50px rgba(0,0,0,0.85))",
            }}
          />
        ) : (
          <svg width={isVertical ? 380 : 340} height={isVertical ? 680 : 600} viewBox="0 0 320 560">
            <defs>
              <linearGradient id="crimsonHeadGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF1E1E" />
                <stop offset="32%" stopColor="#DC2626" />
                <stop offset="50%" stopColor="#18181B" />
              </linearGradient>
            </defs>
            {/* Head + Vest */}
            <circle cx="160" cy="78" r="46" fill="#FF1E1E" />
            <path d="M 88 220 C 92 146, 120 124, 160 124 C 200 124, 228 146, 232 220 L 238 345 L 82 345 Z" fill="url(#crimsonHeadGrad)" />
            {/* Kurta / Trousers */}
            <rect x="108" y="345" width="44" height="190" rx="10" fill="#E5E7EB" />
            <rect x="168" y="345" width="44" height="190" rx="10" fill="#E5E7EB" />
          </svg>
        )}
      </div>

      {/* Popping ₹ Money Sack */}
      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 140 : 72,
          left: isVertical ? "60%" : "55%",
          zIndex: 4,
          opacity: bagIn,
          transform: `scale(${bagIn})`,
        }}
      >
        <svg width={160} height={190} viewBox="0 0 160 190">
          <path d="M 55 24 L 105 24 L 90 54 L 70 54 Z" fill="#C4B094" />
          <ellipse cx="80" cy="118" rx="64" ry="62" fill="#D2BFA3" stroke="#57534E" strokeWidth={3} />
          <rect x="64" y="48" width="32" height="12" rx="4" fill="#78350F" />
          <text x="80" y="142" textAnchor="middle" fill="#1C1917" fontSize={78} fontWeight={900}>
            {currencySymbol}
          </text>
        </svg>
      </div>
    </AbsoluteFill>
  );
};
