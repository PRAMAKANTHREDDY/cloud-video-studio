import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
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
 * Framed Web / News Broadcast Footage & Uncropped Website Capture Card.
 * Uses `contain` padding for web articles by default so left/right margins are NEVER clipped.
 */
export const DocWebFootageCard: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const videoSrc = resolveAsset(props.video);
  const imageSrc = resolveAsset(props.image);
  const urlLabel = String(props.urlLabel ?? props.source ?? "ARCHIVE BROADCAST");
  const badge = String(props.badge ?? (videoSrc ? "FOOTAGE" : "SOURCE"));
  const headline = String(props.headline ?? "");
  const subtext = String(props.subtext ?? "");
  const credit = String(props.credit ?? props.sourceCredit ?? "");
  const keepAudio = Boolean(props.keepAudio ?? false);
  const startFromSec = Number(props.startFromSec ?? 0);
  const accent = String(props.accentColor ?? theme.accent ?? "#EF4444");
  const imageFit = String(props.imageFit ?? "contain") as "contain" | "cover";
  const pageBg = String(props.pageBg ?? "#FFFFFF");

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const scaleIn = interpolate(enter, [0, 1], [0.95, 1]);
  const slideY = interpolate(enter, [0, 1], [36, 0]);
  const slowZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.05]);
  const badgePulse = 0.7 + 0.3 * Math.sin((frame / fps) * 6);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0B0E14",
        backgroundImage:
          "radial-gradient(circle at 50% 25%, rgba(30,41,59,0.78) 0%, #0B0E14 72%)",
        color: "#F8FAFC",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "104px 40px 84px" : "48px 88px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: isVertical ? 28 : 22,
        overflow: "hidden",
      }}
    >
      {/* Editorial Frame Window */}
      <div
        style={{
          flex: 1,
          maxHeight: isVertical ? 1240 : 680,
          display: "flex",
          flexDirection: "column",
          borderRadius: 18,
          overflow: "hidden",
          border: "2px solid rgba(255,255,255,0.18)",
          backgroundColor: "#111622",
          boxShadow: "0 28px 70px rgba(0,0,0,0.68)",
          transform: `translateY(${slideY}px) scale(${scaleIn})`,
          opacity: enter,
        }}
      >
        {/* Top Browser / Broadcast Chrome Bar */}
        <div
          style={{
            height: isVertical ? 60 : 50,
            padding: "0 20px",
            backgroundColor: "#181E2E",
            borderBottom: "1px solid rgba(255,255,255,0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
            <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#EF4444", flexShrink: 0 }} />
            <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#F59E0B", flexShrink: 0 }} />
            <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#10B981", flexShrink: 0 }} />
            <span
              style={{
                marginLeft: 10,
                fontSize: isVertical ? 22 : 20,
                color: "#CBD5E1",
                fontWeight: 600,
                overflow: "hidden",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
              }}
            >
              {urlLabel}
            </span>
          </div>

          {badge ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 14px",
                borderRadius: 999,
                backgroundColor: `${accent}26`,
                border: `1px solid ${accent}`,
                fontSize: 18,
                fontWeight: 800,
                color: "#F8FAFC",
                letterSpacing: "0.06em",
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  backgroundColor: accent,
                  opacity: badgePulse,
                }}
              />
              {badge}
            </div>
          ) : null}
        </div>

        {/* Main Media Viewport */}
        <div
          style={{
            position: "relative",
            flex: 1,
            overflow: "hidden",
            backgroundColor: imageSrc && imageFit === "contain" ? pageBg : "#05070B",
            padding: imageSrc && imageFit === "contain" ? "16px 18px" : 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {videoSrc ? (
            <OffthreadVideo
              src={videoSrc}
              muted={!keepAudio}
              startFrom={Math.max(0, Math.round(startFromSec * fps))}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : imageSrc ? (
            <Img
              src={imageSrc}
              style={{
                width: "100%",
                height: "100%",
                objectFit: imageFit,
                objectPosition: "top center",
                transform: imageFit === "cover" ? `scale(${slowZoom})` : undefined,
              }}
            />
          ) : null}

          {credit ? (
            <div
              style={{
                position: "absolute",
                right: 18,
                bottom: 18,
                padding: "6px 14px",
                borderRadius: 8,
                backgroundColor: "rgba(11,14,20,0.82)",
                border: "1px solid rgba(255,255,255,0.18)",
                fontSize: 18,
                color: "#F8FAFC",
                fontWeight: 700,
              }}
            >
              {credit}
            </div>
          ) : null}
        </div>
      </div>

      {/* Editorial Lower Headline & Subtext */}
      {headline || subtext ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, opacity: enter }}>
          {headline ? (
            <div style={{ fontSize: isVertical ? 44 : 42, fontWeight: 900, lineHeight: 1.26, color: "#F8FAFC" }}>
              {headline}
            </div>
          ) : null}
          {subtext ? (
            <div style={{ fontSize: isVertical ? 28 : 26, fontWeight: 600, lineHeight: 1.3, color: "#CBD5E1" }}>
              {subtext}
            </div>
          ) : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
