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
 * Ref 01 & Ref 02 — Monochrome Archival Cutouts + Bold Solid Color Band Diorama.
 * Works natively in both 16:9 Long-Form and 9:16 Shorts:
 *  1. Warm archival beige paper (#E0D9CC) with 8fps stop-motion paper boil
 *  2. Bold Vox-yellow (#F5C518) or burnt-orange (#E85002) geometric slab wipes across screen
 *  3. Monochrome background scene/landmark rises from behind the color slab (parallax layer 1)
 *  4. Monochrome transparent PNG foreground cutout (e.g. car/person) slides across the horizon in front (layer 2)
 */
export const VoxColorBandDiorama: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const bgImage = resolveAsset(props.bgImage);
  const fgCutout = resolveAsset(props.fgCutout);
  const kicker = String(props.kicker ?? "1984 • కేరళ");
  const headline = String(props.headline ?? "");
  const bandColor = String(props.bandColor ?? "#E85002"); // "#E85002" orange | "#F5C518" yellow
  const bandSkew = Number(props.bandSkew ?? -4);
  const fgDirection = String(props.fgDirection ?? "left_to_right"); // "left_to_right" | "right_to_left" | "rise"

  // 8fps stop-motion tactile boil
  const step8 = Math.floor(frame / Math.max(1, Math.round(fps / 8)));
  const boilX = ((step8 * 19) % 5) - 2;
  const boilY = ((step8 * 11) % 5) - 2;

  const bandWipe = spring({ frame, fps, config: { damping: 16, stiffness: 95 } });
  const bgRise = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 15, stiffness: 110 } });
  const textIn = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 15, stiffness: 120 } });
  const travel = interpolate(frame, [0, durationInFrames], [0, 1]);

  let fgX = 0;
  let fgY = 0;
  if (fgDirection === "left_to_right") {
    fgX = interpolate(travel, [0, 1], [isVertical ? -220 : -360, isVertical ? 140 : 280]);
  } else if (fgDirection === "right_to_left") {
    fgX = interpolate(travel, [0, 1], [isVertical ? 220 : 360, isVertical ? -140 : -280]);
  } else {
    fgY = interpolate(bgRise, [0, 1], [160, 0]);
  }

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#E0D9CC",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Subtle vintage halftone paper grain */}
      <AbsoluteFill
        style={{
          opacity: 0.14,
          backgroundImage: "radial-gradient(#26221C 1.1px, transparent 1.1px)",
          backgroundSize: "14px 14px",
          transform: `translate(${boilX * 2}px, ${boilY * 2}px)`,
        }}
      />

      {/* Top Editorial Kicker + Headline (generous Telugu ascender spacing) */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 115 : 54,
          left: isVertical ? 56 : 84,
          right: isVertical ? 56 : 84,
          display: "flex",
          flexDirection: "column",
          alignItems: isVertical ? "center" : "flex-start",
          textAlign: isVertical ? "center" : "left",
          gap: 28,
          opacity: textIn,
          transform: `translateY(${interpolate(textIn, [0, 1], [-24, 0])}px)`,
          zIndex: 20,
        }}
      >
        <span
          style={{
            backgroundColor: "#111318",
            color: "#F5C518",
            padding: "10px 26px",
            fontSize: isVertical ? 28 : 24,
            lineHeight: 1.25,
            fontWeight: 900,
            letterSpacing: "0.08em",
            boxShadow: `6px 6px 0px ${bandColor}`,
          }}
        >
          {kicker}
        </span>

        {headline ? (
          <h2
            style={{
              margin: 0,
              fontSize: isVertical ? 54 : 48,
              lineHeight: 1.26,
              fontWeight: 900,
              color: "#111318",
            }}
          >
            {headline}
          </h2>
        ) : null}
      </div>

      {/* Bold Solid Color Geometric Band Wiping Across Canvas */}
      <div
        style={{
          position: "absolute",
          left: "-8%",
          right: "-8%",
          top: isVertical ? "44%" : "42%",
          height: isVertical ? 410 : 310,
          backgroundColor: bandColor,
          transform: `rotate(${bandSkew}deg) scaleX(${bandWipe})`,
          transformOrigin: "left center",
          boxShadow: "0 18px 45px rgba(0,0,0,0.18)",
          zIndex: 2,
        }}
      />

      {/* Layer 1: Monochrome Archival Landmark/Scene Rising Over the Band */}
      {bgImage ? (
        <div
          style={{
            position: "absolute",
            left: isVertical ? "8%" : "14%",
            right: isVertical ? "8%" : "14%",
            top: isVertical ? "29%" : "22%",
            height: isVertical ? 760 : 560,
            transform: `translate(${boilX}px, ${interpolate(bgRise, [0, 1], [140, 0]) + boilY}px)`,
            opacity: bgRise,
            zIndex: 5,
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-end",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              overflow: "hidden",
              border: "12px solid #FAF6EC",
              boxShadow: "0 28px 65px rgba(0,0,0,0.34)",
              backgroundColor: "#1B1B1B",
            }}
          >
            <Img
              src={bgImage}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "grayscale(100%) contrast(1.22)",
                transform: `scale(${1.03 + travel * 0.08})`,
              }}
            />
          </div>
        </div>
      ) : null}

      {/* Layer 2: Foreground Transparent PNG Cutout Sliding Across Horizon */}
      {fgCutout ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: isVertical ? 230 : 48,
            height: isVertical ? 540 : 420,
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-end",
            transform: `translate(${fgX + boilX}px, ${fgY + boilY}px)`,
            zIndex: 12,
            pointerEvents: "none",
          }}
        >
          <Img
            src={fgCutout}
            style={{
              maxHeight: "100%",
              maxWidth: isVertical ? "86%" : "60%",
              objectFit: "contain",
              filter: "drop-shadow(0px 22px 24px rgba(0,0,0,0.55))",
            }}
          />
        </div>
      ) : null}

      {/* Soft Archival Paper Vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(40,34,26,0.28) 100%)",
          zIndex: 15,
        }}
      />
    </AbsoluteFill>
  );
};
