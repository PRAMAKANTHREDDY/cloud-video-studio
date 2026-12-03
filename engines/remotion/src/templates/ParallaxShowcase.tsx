import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

export const ParallaxShowcase: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const image = typeof props.image === "string" ? props.image : "";
  const badge = String(props.badge ?? "VISUAL EVIDENCE");
  const title = String(props.title ?? "");
  const caption = String(props.caption ?? "");
  const accent = String(props.accent ?? theme.accent ?? "#FACC15");

  const zoom = interpolate(frame, [0, durationInFrames], [1.04, 1.18]);
  const panX = interpolate(frame, [0, durationInFrames], [-18, 18]);
  const fgEnter = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 100 } });

  const normalizedImg = image.replace(/^assets\//, "").replace(/^\/+/, "");
  const resolvedSrc = image
    ? image.startsWith("http://") || image.startsWith("https://")
      ? image
      : staticFile(normalizedImg)
    : "";

  return (
    <AbsoluteFill style={{ backgroundColor: theme.background ?? "#0B0E14" }}>
      {resolvedSrc ? (
        <AbsoluteFill style={{ transform: `scale(${zoom}) translateX(${panX}px)` }}>
          <Img
            src={resolvedSrc}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            background: `linear-gradient(135deg, #0F172A 0%, #1E293B 45%, ${accent}33 100%)`,
            transform: `scale(${zoom})`,
          }}
        />
      )}

      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(11,14,20,0.2) 0%, rgba(11,14,20,0.35) 55%, rgba(11,14,20,0.92) 100%)",
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          padding: isVertical ? "0 64px 260px" : "0 120px 100px",
        }}
      >
        <div
          style={{
            maxWidth: isVertical ? 940 : 1280,
            transform: `translateY(${interpolate(fgEnter, [0, 1], [40, 0])}px)`,
            opacity: fgEnter,
          }}
        >
          <span
            style={{
              display: "inline-block",
              backgroundColor: accent,
              color: "#090D16",
              fontSize: isVertical ? 24 : 20,
              fontWeight: 900,
              letterSpacing: "0.14em",
              padding: "8px 18px",
              borderRadius: 8,
              marginBottom: 18,
              textTransform: "uppercase",
            }}
          >
            {badge}
          </span>
          {title ? (
            <h2
              style={{
                margin: "0 0 14px 0",
                fontSize: isVertical ? 64 : 62,
                lineHeight: 1.12,
                fontWeight: 900,
              }}
            >
              {title}
            </h2>
          ) : null}
          {caption ? (
            <p
              style={{
                margin: 0,
                fontSize: isVertical ? 34 : 30,
                lineHeight: 1.4,
                color: "#CBD5E1",
              }}
            >
              {caption}
            </p>
          ) : null}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
