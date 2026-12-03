import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface OrbitPill {
  label: string;
  color?: string;
}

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
 * Ref 20 & Ref 21 — Iman Gadzhi Dark Glow + Rotating Dashed Orbit Ring + Neon Callout Pills:
 * Ideal for psychology, dopamine/mindset loops, hidden mental traps, and character breakdowns.
 * Works natively in both 16:9 Long-Form and 9:16 Shorts.
 */
export const ImanOrbitPills: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const subjectCutout = resolveAsset(props.subjectCutout);
  const topPill = String(props.topPill ?? "సైకాలజీ ట్రాప్");
  const topPillColor = String(props.topPillColor ?? "#16A34A");
  const title = String(props.title ?? "");
  const glowColor = String(props.glowColor ?? "#7C3AED");
  const pills = (Array.isArray(props.pills)
    ? props.pills
    : [
        { label: "అతి నమ్మకం", color: "#7C3AED" },
        { label: "నిజం బయటకు", color: "#4F46E5" },
        { label: "భారీ నష్టం", color: "#DC2626" },
      ]) as OrbitPill[];

  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const orbitRot = interpolate(frame, [0, durationInFrames], [0, 38]);
  const dashOffset = interpolate(frame, [0, durationInFrames], [0, -140]);

  const pillPositions = isVertical
    ? [
        { left: 54, top: 680 },
        { right: 54, top: 1020 },
        { left: 74, top: 1320 },
      ]
    : [
        { left: 260, top: 340 },
        { left: 220, top: 610 },
        { right: 240, top: 680 },
      ];

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 52%, ${glowColor}38 0%, #09080E 64%, #030305 100%)`,
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Top Neon Status Pill (e.g. DOPAMINE / PSYCHOLOGY) */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 125 : 58,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 28,
          zIndex: 14,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [-24, 0])}px)`,
        }}
      >
        <div
          style={{
            background: `linear-gradient(90deg, ${topPillColor}, #15803D)`,
            color: "#FFFFFF",
            border: "3px solid rgba(255,255,255,0.85)",
            borderRadius: 999,
            padding: "14px 44px",
            fontSize: isVertical ? 34 : 30,
            lineHeight: 1.24,
            fontWeight: 900,
            boxShadow: `0 0 42px ${topPillColor}99`,
          }}
        >
          {topPill}
        </div>

        {title ? (
          <h2
            style={{
              margin: 0,
              fontSize: isVertical ? 54 : 50,
              lineHeight: 1.24,
              fontWeight: 900,
              color: "#FFFFFF",
              textAlign: "center",
              textShadow: "0 0 28px rgba(255,255,255,0.45)",
            }}
          >
            {title}
          </h2>
        ) : null}
      </div>

      {/* Rotating Dashed Glowing Orbit Ring */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: isVertical ? "56%" : "56%",
          width: isVertical ? 700 : 620,
          height: isVertical ? 700 : 620,
          transform: `translate(-50%, -50%) scale(${enter}) rotate(${orbitRot}deg)`,
          zIndex: 4,
          pointerEvents: "none",
        }}
      >
        <svg width="100%" height="100%" viewBox="0 0 400 400">
          <circle
            cx="200"
            cy="200"
            r="176"
            fill="none"
            stroke="rgba(255,255,255,0.82)"
            strokeWidth="4"
            strokeDasharray="16 14"
            strokeDashoffset={dashOffset}
          />
          <circle cx="200" cy="200" r="142" fill="none" stroke={glowColor} strokeWidth="2" opacity="0.55" />
        </svg>
      </div>

      {/* Central Subject Cutout */}
      {subjectCutout ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: isVertical ? "57%" : "58%",
            width: isVertical ? 580 : 520,
            height: isVertical ? 720 : 620,
            transform: `translate(-50%, -50%) scale(${interpolate(enter, [0, 1], [0.9, 1])})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 8,
          }}
        >
          <Img
            src={subjectCutout}
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: "contain",
              filter: `drop-shadow(0 0 38px ${glowColor}88)`,
            }}
          />
        </div>
      ) : null}

      {/* Floating Neon Orbit Pill Callouts */}
      {pills.slice(0, 3).map((pill, idx) => {
        const pos = pillPositions[idx];
        const pop = spring({
          frame: Math.max(0, frame - 12 - idx * 10),
          fps,
          config: { damping: 13, stiffness: 150 },
        });
        const bg = pill.color ?? "#7C3AED";
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              ...pos,
              zIndex: 12,
              background: `linear-gradient(135deg, ${bg}, #3B82F6)`,
              color: "#FFFFFF",
              borderRadius: 999,
              padding: "16px 32px",
              fontSize: isVertical ? 32 : 30,
              lineHeight: 1.24,
              fontWeight: 900,
              boxShadow: `0 0 34px ${bg}99, 0 12px 30px rgba(0,0,0,0.6)`,
              transform: `scale(${pop})`,
              opacity: pop,
            }}
          >
            {pill.label}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
