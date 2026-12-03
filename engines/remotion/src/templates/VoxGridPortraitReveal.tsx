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
 * Ref 03 — Lincoln Assassination Editorial Style:
 *  - Cream paper (#ECE6DA) + localized architectural graph-paper grid
 *  - B&W subject cutout carrying a bold solid burnt-orange offset drop-shadow
 *  - Circular sepia-tinted medallion framing the secondary focal visual
 *  - Angled Vox-yellow trapezoid ribbon revealing the bold headline + orange-underlined year
 * Responsive to both 16:9 Long-Form and 9:16 Shorts.
 */
export const VoxGridPortraitReveal: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const cutout = resolveAsset(props.cutoutImage);
  const medallion = resolveAsset(props.medallionImage);
  const ribbonText = String(props.ribbonText ?? "ముందే హత్య!");
  const yearText = String(props.yearText ?? "1984");
  const subtitle = String(props.subtitle ?? "");
  const shadowColor = String(props.shadowColor ?? "#E85002");
  const ribbonColor = String(props.ribbonColor ?? "#F2F718");

  const step8 = Math.floor(frame / Math.max(1, Math.round(fps / 8)));
  const boilX = ((step8 * 13) % 5) - 2;
  const boilY = ((step8 * 23) % 5) - 2;

  const cutoutIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const circleIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 110 } });
  const ribbonIn = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 12, stiffness: 150 } });
  const yearBar = interpolate(frame, [20, 38], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const drift = interpolate(frame, [0, durationInFrames], [1.0, 1.08]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EAE4D6",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Localized Architectural Graph-Paper Grid Patch */}
      <div
        style={{
          position: "absolute",
          left: isVertical ? 60 : 120,
          top: isVertical ? 140 : 100,
          width: isVertical ? 760 : 880,
          height: isVertical ? 940 : 840,
          backgroundImage:
            "linear-gradient(rgba(30,28,24,0.14) 2px, transparent 2px), linear-gradient(90deg, rgba(30,28,24,0.14) 2px, transparent 2px)",
          backgroundSize: "52px 52px",
          opacity: 0.72,
        }}
      />

      {/* Circular Sepia Medallion Portrait */}
      <div
        style={{
          position: "absolute",
          right: isVertical ? 80 : 340,
          top: isVertical ? 230 : 185,
          width: isVertical ? 560 : 620,
          height: isVertical ? 560 : 620,
          borderRadius: "50%",
          backgroundColor: "#E8D7B0",
          overflow: "hidden",
          boxShadow: "0 24px 60px rgba(0,0,0,0.22)",
          transform: `scale(${circleIn})`,
          opacity: circleIn,
          zIndex: 4,
        }}
      >
        {medallion ? (
          <Img
            src={medallion}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "sepia(45%) contrast(1.12)",
              transform: `scale(${drift})`,
            }}
          />
        ) : null}
      </div>

      {/* B&W Subject Cutout with Bold Solid Orange Offset Shadow */}
      {cutout ? (
        <div
          style={{
            position: "absolute",
            left: isVertical ? 50 : 160,
            top: isVertical ? 470 : 140,
            width: isVertical ? 620 : 680,
            height: isVertical ? 780 : 820,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `translate(${interpolate(cutoutIn, [0, 1], [-180, 0]) + boilX}px, ${boilY}px)`,
            opacity: cutoutIn,
            zIndex: 8,
          }}
        >
          <Img
            src={cutout}
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: "contain",
              filter: `grayscale(100%) contrast(1.22) drop-shadow(-14px 10px 0px ${shadowColor})`,
            }}
          />
        </div>
      ) : null}

      {/* Angled Highlighter-Yellow Trapezoid Ribbon + Orange-Underlined Year */}
      <div
        style={{
          position: "absolute",
          right: isVertical ? 56 : 90,
          bottom: isVertical ? 220 : 160,
          left: isVertical ? 56 : "auto",
          display: "flex",
          flexDirection: "column",
          alignItems: isVertical ? "center" : "flex-start",
          gap: 28,
          zIndex: 14,
          opacity: ribbonIn,
          transform: `translateX(${interpolate(ribbonIn, [0, 1], [120, 0])}px)`,
        }}
      >
        <div
          style={{
            backgroundColor: ribbonColor,
            color: "#111318",
            padding: isVertical ? "24px 44px" : "22px 48px",
            clipPath: "polygon(0% 0%, 100% 7%, 96% 96%, 3% 100%)",
            boxShadow: "0 16px 40px rgba(0,0,0,0.22)",
            fontSize: isVertical ? 52 : 50,
            lineHeight: 1.24,
            fontWeight: 900,
            textAlign: "center",
          }}
        >
          {ribbonText}
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: isVertical ? "center" : "flex-start", gap: 12 }}>
          <div
            style={{
              fontSize: isVertical ? 78 : 74,
              lineHeight: 1.15,
              fontWeight: 900,
              color: "#111318",
              padding: "0 12px",
              backgroundImage: `linear-gradient(120deg, ${shadowColor} 0%, ${shadowColor} 100%)`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${yearBar}% 34%`,
              backgroundPosition: "0 86%",
            }}
          >
            {yearText}
          </div>

          {subtitle ? (
            <div
              style={{
                fontSize: isVertical ? 32 : 28,
                lineHeight: 1.3,
                fontWeight: 800,
                color: "#27272A",
                textAlign: isVertical ? "center" : "left",
                maxWidth: isVertical ? 880 : 540,
              }}
            >
              {subtitle}
            </div>
          ) : null}
        </div>
      </div>

      {/* Archival Vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 62%, rgba(30,24,18,0.26) 100%)",
          zIndex: 18,
        }}
      />
    </AbsoluteFill>
  );
};
