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
 * Ref 47 — Text-Behind-Subject Depth Sandwich + Red Censor Tape + Pointing Cutout Hands.
 */
export const TextBehindSubjectAccused: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bgTitle = String(props.bgTitle ?? "SILENCED TRUTH");
  const censorText = String(props.censorText ?? "");
  const bgImage = resolveAsset(props.bgImage);
  const subjectCutout = resolveAsset(props.subjectCutout);

  const textIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const subjectIn = spring({ frame: Math.max(0, frame - 5), fps, config: { damping: 15, stiffness: 125 } });
  const tapeIn = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 12, stiffness: 165 } });
  const handsIn = spring({ frame: Math.max(0, frame - 15), fps, config: { damping: 14, stiffness: 135 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0B0D11",
        backgroundImage: "radial-gradient(circle at 50% 45%, #2B2A26 0%, #111318 65%, #07080A 100%)",
        fontFamily: theme.fontFamily,
        justifyContent: "flex-end",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Institutional / Building Background */}
      {bgImage ? (
        <Img
          src={bgImage}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "grayscale(100%) contrast(1.2) brightness(0.42)",
          }}
        />
      ) : (
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1200 720"
          style={{ position: "absolute", inset: 0, opacity: 0.25 }}
        >
          <path d="M 480 260 Q 600 130, 720 260 Z" fill="#CBD5E1" />
          <rect x="260" y="290" width="680" height="40" fill="#94A3B8" />
          {[310, 410, 510, 610, 710, 810].map((cx) => (
            <rect key={cx} x={cx} y="330" width="38" height="390" fill="#64748B" />
          ))}
        </svg>
      )}

      {/* Giant Condensed Title Layered BEHIND Foreground Subject */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 260 : 88,
          left: 36,
          right: 36,
          textAlign: "center",
          zIndex: 1,
          opacity: textIn,
          transform: `scale(${interpolate(textIn, [0, 1], [0.88, 1])})`,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 114 : 158,
            fontWeight: 900,
            lineHeight: 1.24,
            paddingTop: 10,
            color: "#EFECE4",
            letterSpacing: 3,
            textShadow: "0 18px 48px rgba(0,0,0,0.85)",
          }}
        >
          {bgTitle}
        </div>
      </div>

      {/* Foreground Subject Cutout overlapping bottom half of giant headline */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: isVertical ? 760 : 680,
          height: isVertical ? 1040 : 620,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          opacity: subjectIn,
          transform: `translateY(${interpolate(subjectIn, [0, 1], [75, 0])}px)`,
        }}
      >
        {subjectCutout ? (
          <Img
            src={subjectCutout}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              filter: "contrast(1.18) drop-shadow(0 28px 60px rgba(0,0,0,0.85))",
            }}
          />
        ) : (
          <svg width="460" height="580" viewBox="0 0 460 580">
            <circle cx="230" cy="180" r="102" fill="#181B22" stroke="#475569" strokeWidth="4" />
            <path d="M 65 580 C 75 390, 145 320, 230 320 C 315 320, 385 390, 395 580 Z" fill="#181B22" />
          </svg>
        )}

        {/* Crimson Censor Tape Slammed Across */}
        <div
          style={{
            position: "absolute",
            top: isVertical ? "36%" : "42%",
            width: isVertical ? 320 : 280,
            height: isVertical ? 72 : 64,
            background: "linear-gradient(90deg, #B91C1C, #DC2626, #991B1B)",
            boxShadow: "0 14px 32px rgba(0,0,0,0.65)",
            transform: `rotate(-2deg) scaleX(${tapeIn})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#FFFFFF",
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 2,
          }}
        >
          {censorText}
        </div>
      </div>

      {/* Monochrome Side-Pointing Cutout Hands */}
      <div
        style={{
          position: "absolute",
          left: isVertical ? -20 : 30,
          bottom: isVertical ? 380 : 180,
          zIndex: 3,
          opacity: handsIn,
          transform: `translateX(${interpolate(handsIn, [0, 1], [-180, 0])}px)`,
        }}
      >
        <svg width={isVertical ? 260 : 340} height="110" viewBox="0 0 340 110">
          <rect x="0" y="28" width="90" height="54" fill="#0F172A" />
          <rect x="82" y="34" width="22" height="42" fill="#F8FAFC" />
          <path d="M 104 38 L 280 38 L 280 56 L 200 56 L 200 80 L 104 76 Z" fill="#E2E8F0" />
        </svg>
      </div>

      <div
        style={{
          position: "absolute",
          right: isVertical ? -20 : 30,
          bottom: isVertical ? 450 : 230,
          zIndex: 3,
          opacity: handsIn,
          transform: `translateX(${interpolate(handsIn, [0, 1], [180, 0])}px) scaleX(-1)`,
        }}
      >
        <svg width={isVertical ? 260 : 340} height="110" viewBox="0 0 340 110">
          <rect x="0" y="28" width="90" height="54" fill="#0F172A" />
          <rect x="82" y="34" width="22" height="42" fill="#F8FAFC" />
          <path d="M 104 38 L 280 38 L 280 56 L 200 56 L 200 80 L 104 76 Z" fill="#E2E8F0" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
