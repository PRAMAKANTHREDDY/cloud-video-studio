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
 * Ref 51 — Split-Screen Before/After Wipe Slider.
 * Vertical divider in 16:9 Long-Form (left vs right), crisp horizontal/vertical wipe in 9:16 Shorts.
 */
export const SplitWipeSlider: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const leftImage = resolveAsset(props.leftImage);
  const rightImage = resolveAsset(props.rightImage || props.leftImage);
  const leftTag = String(props.leftTag ?? "1984");
  const rightTag = String(props.rightTag ?? "2026");
  const leftCaption = String(props.leftCaption ?? "BEFORE");
  const rightCaption = String(props.rightCaption ?? "AFTER");

  const splitPct = interpolate(
    frame,
    [0, Math.round(durationInFrames * 0.35), Math.round(durationInFrames * 0.72), durationInFrames],
    [22, 66, 46, 50],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const badgeIn = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 120 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0B0E14",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Right / After Layer (full bleed underneath) */}
      <AbsoluteFill>
        {rightImage ? (
          <Img
            src={rightImage}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "contrast(1.18) saturate(1.32) brightness(0.95)",
            }}
          />
        ) : (
          <AbsoluteFill
            style={{ background: "linear-gradient(135deg, #0F766E 0%, #EA580C 100%)" }}
          />
        )}
      </AbsoluteFill>

      {/* Left / Before Layer (clipped dynamically by slider) */}
      <AbsoluteFill
        style={{
          clipPath: isVertical
            ? `inset(0 0 ${100 - splitPct}% 0)`
            : `inset(0 ${100 - splitPct}% 0 0)`,
        }}
      >
        {leftImage ? (
          <Img
            src={leftImage}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "grayscale(100%) sepia(38%) contrast(1.25) brightness(0.86)",
            }}
          />
        ) : (
          <AbsoluteFill
            style={{ background: "linear-gradient(135deg, #3F3A32 0%, #1F1C18 100%)" }}
          />
        )}
      </AbsoluteFill>

      {/* Left/Top Badge & Caption */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 132 : 44,
          left: 48,
          display: "flex",
          flexDirection: "column",
          gap: 16,
          opacity: badgeIn,
        }}
      >
        <div
          style={{
            alignSelf: "flex-start",
            backgroundColor: "rgba(15, 23, 42, 0.86)",
            border: "2px solid #E2E8F0",
            color: "#F8FAFC",
            padding: "10px 26px",
            borderRadius: 10,
            fontSize: isVertical ? 34 : 36,
            fontWeight: 900,
            lineHeight: 1.24,
          }}
        >
          {leftTag}
        </div>
        {leftCaption ? (
          <div
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.78)",
              color: "#E2E8F0",
              padding: "10px 20px",
              borderRadius: 8,
              fontSize: 24,
              fontWeight: 800,
              lineHeight: 1.24,
            }}
          >
            {leftCaption}
          </div>
        ) : null}
      </div>

      {/* Right/Bottom Badge & Caption */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? undefined : 44,
          bottom: isVertical ? 120 : undefined,
          right: 48,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 16,
          opacity: badgeIn,
        }}
      >
        <div
          style={{
            backgroundColor: "#DC2626",
            border: "2px solid #FCA5A5",
            color: "#FFFFFF",
            padding: "10px 26px",
            borderRadius: 10,
            fontSize: isVertical ? 34 : 36,
            fontWeight: 900,
            lineHeight: 1.24,
            boxShadow: "0 0 26px rgba(220,38,38,0.55)",
          }}
        >
          {rightTag}
        </div>
        {rightCaption ? (
          <div
            style={{
              backgroundColor: "rgba(15, 23, 42, 0.84)",
              color: "#FDE047",
              padding: "10px 20px",
              borderRadius: 8,
              fontSize: 24,
              fontWeight: 800,
              lineHeight: 1.24,
            }}
          >
            {rightCaption}
          </div>
        ) : null}
      </div>

      {/* Glowing Slider Bar + Circular Handle */}
      {isVertical ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${splitPct}%`,
            height: 6,
            backgroundColor: "#FFFFFF",
            boxShadow: "0 0 24px rgba(255,255,255,0.95), 0 0 12px #38BDF8",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 82,
              height: 82,
              borderRadius: "50%",
              backgroundColor: "#FFFFFF",
              color: "#0F172A",
              boxShadow: "0 14px 36px rgba(0,0,0,0.7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 900,
              transform: "rotate(90deg)",
            }}
          >
            ◀ ▶
          </div>
        </div>
      ) : (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${splitPct}%`,
            width: 6,
            backgroundColor: "#FFFFFF",
            boxShadow: "0 0 24px rgba(255,255,255,0.95), 0 0 12px #38BDF8",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 84,
              height: 84,
              borderRadius: "50%",
              backgroundColor: "#FFFFFF",
              color: "#0F172A",
              boxShadow: "0 14px 36px rgba(0,0,0,0.7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 900,
              flexShrink: 0,
            }}
          >
            ◀ ▶
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
