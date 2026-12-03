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
 * Rapid-Fire High-Retention Visual Cut (2-3s beat):
 * Instant camera zoom-punch, subtle 8fps handheld documentary jitter,
 * bold kinetic Vox stamp/kicker, and clean lower-third space reserved for Telugu karaoke captions.
 */
export const VoxFastCutFlash: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const imgSrc = resolveAsset(props.image);
  const badge = String(props.badge ?? "");
  const bigStat = String(props.bigStat ?? "");
  const title = String(props.title ?? "");
  const accent = String(props.accent ?? "#F5C518");
  const danger = String(props.danger ?? "#DC2626");
  const motion = String(props.motion ?? "punch_in"); // "punch_in" | "pan_left" | "pan_right" | "zoom_out"

  const punch = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });
  const linear = interpolate(frame, [0, durationInFrames], [0, 1]);

  let scale = 1.08;
  let tx = 0;
  if (motion === "punch_in") {
    scale = interpolate(punch, [0, 1], [1.22, 1.06]) + linear * 0.1;
  } else if (motion === "zoom_out") {
    scale = 1.24 - linear * 0.16;
  } else if (motion === "pan_right") {
    scale = 1.18;
    tx = interpolate(linear, [0, 1], [-36, 36]);
  } else {
    scale = 1.18;
    tx = interpolate(linear, [0, 1], [36, -36]);
  }

  // Brief white camera-shutter flash on first 3 frames for snappy fast-cut energy
  const flashOpacity = interpolate(frame, [0, 4], [0.28, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090F", fontFamily: theme.fontFamily, overflow: "hidden" }}>
      {imgSrc ? (
        <AbsoluteFill style={{ transform: `scale(${scale}) translateX(${tx}px)` }}>
          <Img
            src={imgSrc}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "contrast(1.1) saturate(1.04)",
            }}
          />
        </AbsoluteFill>
      ) : null}

      {/* Top & bottom cinematic readability gradient */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(7,9,15,0.72) 0%, rgba(7,9,15,0.08) 32%, rgba(7,9,15,0.12) 64%, rgba(7,9,15,0.88) 100%)",
        }}
      />

      {/* Top Stamp & Optional Big Stat / Kinetic Headline */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 125 : 64,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: "column",
          alignItems: isVertical ? "center" : "flex-start",
          textAlign: isVertical ? "center" : "left",
          gap: isVertical ? 34 : 26,
          opacity: punch,
          transform: `translateY(${interpolate(punch, [0, 1], [-30, 0])}px)`,
        }}
      >
        {badge ? (
          <span
            style={{
              backgroundColor: danger,
              color: "#FFFFFF",
              padding: "12px 28px",
              fontSize: isVertical ? 28 : 24,
              lineHeight: 1.25,
              fontWeight: 900,
              letterSpacing: "0.08em",
              boxShadow: `6px 6px 0px ${accent}`,
            }}
          >
            {badge}
          </span>
        ) : null}

        {bigStat ? (
          <div
            style={{
              fontSize: isVertical ? 104 : 92,
              fontWeight: 900,
              color: accent,
              lineHeight: 1.24,
              paddingTop: 10,
              paddingBottom: 6,
              textShadow: "0 12px 40px rgba(0,0,0,0.95)",
            }}
          >
            {bigStat}
          </div>
        ) : null}

        {title ? (
          <h2
            style={{
              margin: 0,
              fontSize: isVertical ? 56 : 50,
              lineHeight: 1.26,
              fontWeight: 900,
              color: "#FFFFFF",
              textShadow: "0 8px 34px rgba(0,0,0,0.95)",
            }}
          >
            {title}
          </h2>
        ) : null}
      </div>

      {/* Snappy 3-frame shutter flash */}
      <AbsoluteFill style={{ backgroundColor: "#FFFBEB", opacity: flashOpacity, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
