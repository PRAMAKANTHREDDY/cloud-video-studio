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
 * Ref 50 — Vintage CRT / VHS Archival Broadcast Monitor (1980s–90s History).
 */
export const VhsCrtBroadcast: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const imageSrc = resolveAsset(props.image);
  const osdLeft = String(props.osdLeft ?? "PLAY ▶ 1984");
  const osdRight = String(props.osdRight ?? "SP 00:14:29");
  const tickerTag = String(props.tickerTag ?? "ARCHIVE TAPE 01");
  const tickerText = String(props.tickerText ?? "SPECIAL BROADCAST REPLAY");

  const crtIn = spring({ frame, fps, config: { damping: 16, stiffness: 115 } });
  const glitchTopPct = (frame * 1.8) % 96;
  const panScale = interpolate(frame, [0, durationInFrames], [1.0, 1.07]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#040608",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "128px 36px 96px" : "44px 72px",
        overflow: "hidden",
      }}
    >
      {/* Curved Retro CRT Bezel */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: 42,
          border: "14px solid #1E242D",
          boxShadow: "0 0 85px rgba(56,189,248,0.18), inset 0 0 60px rgba(0,0,0,0.85)",
          backgroundColor: "#090E14",
          overflow: "hidden",
          opacity: crtIn,
          transform: `scale(${interpolate(crtIn, [0, 1], [0.95, 1])})`,
        }}
      >
        {imageSrc ? (
          <Img
            src={imageSrc}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${panScale})`,
              filter: "contrast(1.22) saturate(0.75) brightness(0.86)",
            }}
          />
        ) : (
          <AbsoluteFill
            style={{
              background: "radial-gradient(circle at 50% 50%, #1E293B 0%, #090E14 78%)",
            }}
          />
        )}

        {/* Drifting Horizontal Analog VHS Tracking Bar */}
        <div
          style={{
            position: "absolute",
            top: `${glitchTopPct}%`,
            left: 0,
            right: 0,
            height: 26,
            background:
              "linear-gradient(90deg, rgba(255,255,255,0.16), rgba(56,189,248,0.28), rgba(239,68,68,0.22))",
            borderTop: "2px solid rgba(255,255,255,0.45)",
            borderBottom: "2px solid rgba(34,211,238,0.35)",
            mixBlendMode: "screen",
          }}
        />

        {/* RGB Phosphor Scanlines */}
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background:
              "repeating-linear-gradient(0deg, rgba(0,0,0,0.34) 0px, rgba(0,0,0,0.34) 2px, transparent 2px, transparent 5px), radial-gradient(ellipse at center, transparent 54%, rgba(0,0,0,0.78) 100%)",
          }}
        />

        {/* VCR OSD Overlay */}
        <div
          style={{
            position: "absolute",
            top: 38,
            left: 44,
            right: 44,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: `'Courier New', ${theme.fontFamily ?? "monospace"}`,
          }}
        >
          <div
            style={{
              fontSize: isVertical ? 36 : 40,
              fontWeight: 900,
              color: "#4ADE80",
              textShadow: "0 0 12px rgba(74,222,128,0.75)",
              letterSpacing: 2,
              lineHeight: 1.24,
            }}
          >
            {osdLeft}
          </div>
          <div
            style={{
              fontSize: isVertical ? 26 : 30,
              fontWeight: 900,
              color: "#E2E8F0",
              lineHeight: 1.24,
            }}
          >
            {osdRight}
          </div>
        </div>

        {/* Bottom Archival News Ticker Strip */}
        <div
          style={{
            position: "absolute",
            bottom: 34,
            left: 34,
            right: 34,
            display: "flex",
            flexDirection: isVertical ? "column" : "row",
            borderRadius: 8,
            overflow: "hidden",
            border: "2px solid rgba(255,255,255,0.25)",
            boxShadow: "0 14px 36px rgba(0,0,0,0.78)",
          }}
        >
          <div
            style={{
              backgroundColor: "#FACC15",
              color: "#0F172A",
              fontWeight: 900,
              fontSize: isVertical ? 24 : 26,
              lineHeight: 1.24,
              padding: "14px 26px",
              flexShrink: 0,
            }}
          >
            {tickerTag}
          </div>
          <div
            style={{
              flex: 1,
              backgroundColor: "#0F294A",
              color: "#F8FAFC",
              fontWeight: 800,
              fontSize: isVertical ? 26 : 26,
              lineHeight: 1.26,
              padding: "14px 26px",
            }}
          >
            {tickerText}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
