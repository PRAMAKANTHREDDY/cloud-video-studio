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
 * Ref 43 — Repeating Kinetic Text Wall Behind Cutout Portrait.
 * Works cleanly in both 9:16 Shorts and 16:9 Long-Form.
 */
export const KineticTextWallCutout: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const repeatPhrase = String(props.repeatPhrase ?? "the dark side");
  const highlightPhrase = String(props.highlightPhrase ?? "అసలు నిజం ఇదే");
  const subjectCutout = resolveAsset(props.subjectCutout);
  const bgTint = String(props.bgTint ?? "#881313");
  const highlightColor = String(props.highlightColor ?? "#FACC15");

  const rows = isVertical ? 14 : 9;
  const highlightRow = Math.floor(rows / 2);

  const subjectIn = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 120 } });
  const zoom = interpolate(frame, [0, durationInFrames], [0.98, 1.05]);
  const flashIn = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 12, stiffness: 170 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090606",
        backgroundImage: `radial-gradient(circle at 50% 48%, ${bgTint}cc 0%, #240707 62%, #070506 100%)`,
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Alternating scrolling kinetic typography wall */}
      <div
        style={{
          position: "absolute",
          inset: isVertical ? "80px -140px" : "-20px -160px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          pointerEvents: "none",
        }}
      >
        {Array.from({ length: rows }, (_, rowIdx) => {
          const isHighlight = rowIdx === highlightRow;
          const dir = rowIdx % 2 === 0 ? -1 : 1;
          const shift = dir * interpolate(frame, [0, durationInFrames], [0, 140]);
          const phrase = isHighlight ? highlightPhrase : repeatPhrase;

          return (
            <div
              key={rowIdx}
              style={{
                whiteSpace: "nowrap",
                fontSize: isVertical ? 66 : 84,
                fontWeight: 900,
                lineHeight: 1.24,
                letterSpacing: -1,
                transform: `translateX(${shift}px) scale(${isHighlight ? interpolate(flashIn, [0, 1], [0.92, 1.03]) : 1})`,
                color: isHighlight ? highlightColor : "rgba(248, 250, 252, 0.72)",
                textShadow: isHighlight
                  ? "0 0 28px rgba(250,204,21,0.55)"
                  : "0 4px 14px rgba(0,0,0,0.65)",
                opacity: isHighlight ? 1 : 0.68,
              }}
            >
              {Array.from({ length: 6 }, () => phrase).join("   ")}
            </div>
          );
        })}
      </div>

      {/* Edge vignette so center subject pops cleanly */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 38%, rgba(5,4,6,0.85) 100%)",
        }}
      />

      {/* Foreground Cutout Portrait / Monochrome Subject Silhouette */}
      <div
        style={{
          position: "relative",
          zIndex: 3,
          width: isVertical ? 760 : 720,
          height: isVertical ? 1160 : 940,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          transform: `translateY(${interpolate(subjectIn, [0, 1], [90, 0])}px) scale(${zoom})`,
          opacity: subjectIn,
        }}
      >
        {subjectCutout ? (
          <Img
            src={subjectCutout}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              filter: "contrast(1.22) drop-shadow(0 28px 60px rgba(0,0,0,0.85))",
            }}
          />
        ) : (
          <svg width="520" height="720" viewBox="0 0 520 720">
            <defs>
              <linearGradient id="cutoutSil" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1E293B" />
                <stop offset="100%" stopColor="#05070B" />
              </linearGradient>
            </defs>
            <circle cx="260" cy="210" r="118" fill="url(#cutoutSil)" stroke="rgba(255,255,255,0.22)" strokeWidth="4" />
            <path
              d="M 85 690 C 90 470, 155 375, 260 375 C 365 375, 430 470, 435 690 Z"
              fill="url(#cutoutSil)"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="4"
            />
          </svg>
        )}
      </div>
    </AbsoluteFill>
  );
};
