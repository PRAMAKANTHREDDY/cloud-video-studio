import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Forensic Spotlight Evidence template:
 * Sweeps a cinematic spotlight beam across a darkened crime-lab photograph,
 * zooms into the forensic focal point, draws a targeting crosshair & match ring,
 * and reveals a spring-animated verdict evidence tag.
 */
export const SpotlightEvidence: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const image = typeof props.image === "string" ? props.image : "";
  const caseBadge = String(props.badge ?? "ఫోరెన్సిక్ క్లూ #2");
  const title = String(props.title ?? "మట్టి పాదం — చెప్పు మ్యాచ్");
  const matchLabel = String(props.matchLabel ?? "100% ఫిట్ — చాకో చెప్పు!");
  const subtitle = String(props.subtitle ?? "");
  const accent = String(props.accent ?? "#EF4444");
  const highlight = String(props.highlight ?? theme.accent ?? "#FACC15");

  const focusX = Number(props.focusX ?? 50); // percentage 0..100
  const focusY = Number(props.focusY ?? 50);

  // Spotlight sweeps from left-upper corner and locks onto the forensic focal point
  const sweepT = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 18, stiffness: 55 } });
  const spotX = interpolate(sweepT, [0, 1], [24, focusX]);
  const spotY = interpolate(sweepT, [0, 1], [34, focusY]);
  const spotRadius = interpolate(sweepT, [0, 1], [26, isVertical ? 34 : 28]);

  const zoom = interpolate(frame, [0, durationInFrames], [1.03, 1.24]);
  const reticleIn = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 14, stiffness: 120 } });
  const stampIn = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 12, stiffness: 140 } });
  const pulse = 1 + 0.04 * Math.sin(frame * 0.25);

  const normalizedImg = image.replace(/^assets\//, "").replace(/^\/+/, "");
  const resolvedSrc = image
    ? image.startsWith("http://") || image.startsWith("https://")
      ? image
      : staticFile(normalizedImg)
    : "";

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090F", overflow: "hidden" }}>
      {/* Underlying Evidence Photograph */}
      {resolvedSrc ? (
        <AbsoluteFill
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: `${focusX}% ${focusY}%`,
          }}
        >
          <Img
            src={resolvedSrc}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "contrast(1.12) saturate(0.95)",
            }}
          />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ background: "radial-gradient(circle, #1E293B, #07090F)" }} />
      )}

      {/* Cinematic Forensic Spotlight Mask */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${spotX}% ${spotY}%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.08) ${spotRadius * 0.65}%, rgba(5,7,12,0.86) ${spotRadius * 1.45}%, rgba(5,7,12,0.96) 100%)`,
        }}
      />

      {/* Forensic Targeting Ring & Crosshair */}
      <div
        style={{
          position: "absolute",
          left: `${focusX}%`,
          top: `${focusY}%`,
          width: isVertical ? 460 : 380,
          height: isVertical ? 460 : 380,
          transform: `translate(-50%, -50%) scale(${reticleIn * pulse})`,
          opacity: reticleIn,
          borderRadius: "50%",
          border: `5px dashed ${highlight}`,
          boxShadow: `0 0 50px ${highlight}55, inset 0 0 35px ${accent}33`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: -28,
            width: 4,
            height: 44,
            backgroundColor: highlight,
            transform: "translateX(-50%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: -28,
            width: 4,
            height: 44,
            backgroundColor: highlight,
            transform: "translateX(-50%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: -28,
            height: 4,
            width: 44,
            backgroundColor: highlight,
            transform: "translateY(-50%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "50%",
            right: -28,
            height: 4,
            width: 44,
            backgroundColor: highlight,
            transform: "translateY(-50%)",
          }}
        />
      </div>

      {/* Top Evidence Header */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 120 : 60,
          left: isVertical ? 56 : 96,
          right: isVertical ? 56 : 96,
          display: "flex",
          flexDirection: "column",
          alignItems: isVertical ? "center" : "flex-start",
          textAlign: isVertical ? "center" : "left",
          gap: 16,
        }}
      >
        <span
          style={{
            backgroundColor: accent,
            color: "#FFFFFF",
            fontSize: isVertical ? 28 : 22,
            fontWeight: 900,
            letterSpacing: "0.14em",
            padding: "10px 24px",
            borderRadius: 8,
            boxShadow: `0 10px 30px ${accent}66`,
          }}
        >
          {caseBadge}
        </span>
        <h2
          style={{
            margin: 0,
            fontSize: isVertical ? 60 : 54,
            lineHeight: 1.15,
            fontWeight: 900,
            color: "#F8FAFC",
            textShadow: "0 8px 30px rgba(0,0,0,0.9)",
          }}
        >
          {title}
        </h2>
      </div>

      {/* Bottom Match Stamp (above Shorts safe-zone captions) */}
      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 360 : 96,
          left: isVertical ? 56 : 96,
          right: isVertical ? 56 : 96,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          opacity: stampIn,
          transform: `translateY(${interpolate(stampIn, [0, 1], [36, 0])}px) scale(${interpolate(stampIn, [0, 1], [0.88, 1])})`,
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(9, 13, 22, 0.92)",
            border: `4px solid ${highlight}`,
            borderRadius: 16,
            padding: isVertical ? "22px 36px" : "18px 34px",
            boxShadow: `0 20px 60px rgba(0,0,0,0.75), 0 0 36px ${highlight}33`,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: isVertical ? 46 : 40,
              fontWeight: 900,
              color: highlight,
              lineHeight: 1.2,
            }}
          >
            {matchLabel}
          </div>
          {subtitle ? (
            <div
              style={{
                marginTop: 8,
                fontSize: isVertical ? 30 : 26,
                fontWeight: 700,
                color: "#E2E8F0",
              }}
            >
              {subtitle}
            </div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};
