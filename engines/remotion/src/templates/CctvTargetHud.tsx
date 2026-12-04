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
 * Ref 48 — Surveillance CCTV & Target-Lock HUD.
 */
export const CctvTargetHud: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const imageSrc = resolveAsset(props.image);
  const timestamp = String(props.timestamp ?? "02:14:08");
  const matchLabel = String(props.matchLabel ?? "MATCH 98%");
  const caption = String(props.caption ?? "");

  const lockSpring = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 120 } });
  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.09]);
  const recOpacity = 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.16));

  const targetX = interpolate(lockSpring, [0, 1], [32, 50]);
  const targetY = interpolate(lockSpring, [0, 1], [62, 50]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#040D09",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Emerald Night-Vision Footage / Fallback */}
      {imageSrc ? (
        <Img
          src={imageSrc}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom})`,
            filter: "grayscale(100%) sepia(100%) hue-rotate(105deg) saturate(1.4) contrast(1.22) brightness(0.76)",
          }}
        />
      ) : (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 52%, #133126 0%, #07140F 65%, #020604 100%)",
          }}
        />
      )}

      {/* Horizontal CCTV Scanlines */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.34) 0px, rgba(0,0,0,0.34) 2px, transparent 2px, transparent 5px)",
        }}
      />

      {/* Crisp White Corner Camera Brackets */}
      {[
        { top: isVertical ? 128 : 44, left: 48, bt: "5px", bl: "5px" },
        { top: isVertical ? 128 : 44, right: 48, bt: "5px", br: "5px" },
        { bottom: isVertical ? 110 : 44, left: 48, bb: "5px", bl: "5px" },
        { bottom: isVertical ? 110 : 44, right: 48, bb: "5px", br: "5px" },
      ].map((b, idx) => (
        <div
          key={idx}
          style={{
            position: "absolute",
            top: b.top,
            left: b.left,
            right: b.right,
            bottom: b.bottom,
            width: 84,
            height: 84,
            borderTop: b.bt ? `${b.bt} solid #F8FAFC` : undefined,
            borderBottom: b.bb ? `${b.bb} solid #F8FAFC` : undefined,
            borderLeft: b.bl ? `${b.bl} solid #F8FAFC` : undefined,
            borderRight: b.br ? `${b.br} solid #F8FAFC` : undefined,
          }}
        />
      ))}

      {/* Top-Left REC + Timestamp */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 160 : 76,
          left: 86,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              backgroundColor: "#EF4444",
              boxShadow: "0 0 20px #EF4444",
              opacity: recOpacity,
            }}
          />
          <span
            style={{
              fontFamily: "'Courier New', monospace",
              fontSize: 54,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: 3,
              lineHeight: 1.1,
            }}
          >
            REC
          </span>
        </div>
        <div
          style={{
            fontFamily: "'Courier New', monospace",
            fontSize: 34,
            fontWeight: 800,
            color: "#F8FAFC",
            letterSpacing: 2,
          }}
        >
          {timestamp}
        </div>
      </div>

      {/* Amber Target-Tracking Reticle + MATCH 98% Pill */}
      <div
        style={{
          position: "absolute",
          left: `${targetX}%`,
          top: `${targetY}%`,
          transform: `translate(-50%, -50%) scale(${interpolate(lockSpring, [0, 1], [1.45, 1])})`,
          opacity: lockSpring,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}
      >
        <div
          style={{
            position: "relative",
            width: isVertical ? 340 : 360,
            height: isVertical ? 300 : 280,
            border: "3px solid #FBBF24",
            boxShadow: "0 0 32px rgba(251, 191, 36, 0.35), inset 0 0 24px rgba(251, 191, 36, 0.14)",
          }}
        >
          {/* Crosshair ticks */}
          <div style={{ position: "absolute", top: -12, left: "50%", width: 3, height: 24, background: "#FBBF24" }} />
          <div style={{ position: "absolute", bottom: -12, left: "50%", width: 3, height: 24, background: "#FBBF24" }} />
          <div style={{ position: "absolute", left: -12, top: "50%", width: 24, height: 3, background: "#FBBF24" }} />
          <div style={{ position: "absolute", right: -12, top: "50%", width: 24, height: 3, background: "#FBBF24" }} />
        </div>

        <div
          style={{
            padding: "10px 30px",
            borderRadius: 999,
            border: "2.5px solid #FBBF24",
            backgroundColor: "rgba(9, 14, 11, 0.9)",
            color: "#FDE68A",
            fontFamily: `'Courier New', ${theme.fontFamily ?? "monospace"}`,
            fontSize: 28,
            fontWeight: 900,
            lineHeight: 1.24,
            letterSpacing: 1.5,
            whiteSpace: "nowrap",
          }}
        >
          {matchLabel}
        </div>
      </div>

      {caption ? (
        <div
          style={{
            position: "absolute",
            bottom: isVertical ? 128 : 56,
            left: 64,
            right: 64,
            padding: "16px 28px",
            borderRadius: 14,
            backgroundColor: "rgba(4, 13, 9, 0.86)",
            border: "1.5px solid rgba(74, 222, 128, 0.4)",
            textAlign: "center",
            fontSize: isVertical ? 38 : 32,
            fontWeight: 900,
            lineHeight: 1.28,
            color: "#ECFDF5",
            boxShadow: "0 16px 40px rgba(0,0,0,0.8)",
          }}
        >
          {caption}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
