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
 * Ref 43 — Repeating Kinetic Text Wall Behind Bottom-Anchored Cutout Portrait.
 * Bust cutout sits flush against bottom: 0 (never floating cut-off in mid-air),
 * and the glowing Telugu hook line sits cleanly above/across with a foreground lower-third pill.
 */
export const KineticTextWallCutout: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const repeatPhrase = String(props.repeatPhrase ?? "THE DARK SIDE");
  const highlightPhrase = String(props.highlightPhrase ?? "అసలు నిజం ఇదే");
  const bottomSubtitle = String(props.bottomSubtitle ?? "");
  const subjectCutout = resolveAsset(props.subjectCutout);
  const bgTint = String(props.bgTint ?? "#881313");
  const highlightColor = String(props.highlightColor ?? "#FACC15");

  const rows = isVertical ? 14 : 9;
  const highlightRow = isVertical ? 2 : 2;

  const subjectIn = spring({ frame: Math.max(0, frame - 3), fps, config: { damping: 15, stiffness: 120 } });
  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.06]);
  const flashIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 13, stiffness: 165 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#090606",
        backgroundImage: `radial-gradient(circle at 50% 44%, ${bgTint}dd 0%, #240707 62%, #070506 100%)`,
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Alternating scrolling kinetic typography wall */}
      <div
        style={{
          position: "absolute",
          inset: isVertical ? "70px -160px 60px" : "-20px -160px",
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
          const phrase = isHighlight ? repeatPhrase : repeatPhrase;

          return (
            <div
              key={rowIdx}
              style={{
                whiteSpace: "nowrap",
                fontSize: isVertical ? 64 : 80,
                fontWeight: 900,
                lineHeight: 1.2,
                letterSpacing: -1,
                transform: `translateX(${shift}px)`,
                color: isHighlight ? "rgba(250, 204, 21, 0.32)" : "rgba(248, 250, 252, 0.24)",
                textShadow: "0 4px 14px rgba(0,0,0,0.65)",
              }}
            >
              {Array.from({ length: 6 }, () => phrase).join("   ")}
            </div>
          );
        })}
      </div>

      {/* Top High-Contrast Hook Headline Banner (100% unobstructed above portrait) */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 120 : 54,
          left: 48,
          right: 48,
          zIndex: 6,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 16,
          transform: `scale(${interpolate(flashIn, [0, 1], [0.9, 1])})`,
          opacity: flashIn,
        }}
      >
        <div
          style={{
            backgroundColor: highlightColor,
            color: "#0B0E14",
            padding: isVertical ? "16px 34px" : "12px 30px",
            borderRadius: 12,
            fontSize: isVertical ? 50 : 48,
            fontWeight: 900,
            lineHeight: 1.26,
            boxShadow: "0 20px 50px rgba(0,0,0,0.75)",
          }}
        >
          {highlightPhrase}
        </div>
        {bottomSubtitle ? (
          <div
            style={{
              backgroundColor: "rgba(11,14,20,0.86)",
              border: "1.5px solid rgba(255,255,255,0.2)",
              color: "#F8FAFC",
              padding: "10px 24px",
              borderRadius: 999,
              fontSize: isVertical ? 28 : 26,
              fontWeight: 700,
              lineHeight: 1.26,
            }}
          >
            {bottomSubtitle}
          </div>
        ) : null}
      </div>

      {/* Edge vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 42%, rgba(5,4,6,0.86) 100%)",
        }}
      />

      {/* Bottom-Anchored Cutout Portrait (flush to bottom: 0 — NEVER floating in mid-air!) */}
      <div
        style={{
          position: "absolute",
          bottom: -8,
          left: "50%",
          zIndex: 4,
          width: isVertical ? 1020 : 840,
          height: isVertical ? 1320 : 880,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          transform: `translateX(-50%) translateY(${interpolate(subjectIn, [0, 1], [110, 0])}px) scale(${zoom})`,
          transformOrigin: "bottom center",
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
              objectPosition: "bottom center",
              filter: "contrast(1.2) drop-shadow(0 24px 60px rgba(0,0,0,0.92))",
            }}
          />
        ) : null}
      </div>

      {/* Subtle bottom gradient anchor so suit base blends seamlessly into frame edge */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 150,
          zIndex: 5,
          pointerEvents: "none",
          background: "linear-gradient(180deg, rgba(7,5,6,0) 0%, rgba(7,5,6,0.92) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
