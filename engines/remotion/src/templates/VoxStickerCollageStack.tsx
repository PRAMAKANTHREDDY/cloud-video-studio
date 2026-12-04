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

const WHITE_STICKER_FILTER =
  "drop-shadow(5px 0 0 #FAF7F0) drop-shadow(-5px 0 0 #FAF7F0) drop-shadow(0 5px 0 #FAF7F0) drop-shadow(0 -5px 0 #FAF7F0) drop-shadow(0 18px 28px rgba(0,0,0,0.42))";

/**
 * Ref 06, 07, 08, 10 — Bold Color-Blocked Mixed-Media White-Sticker Diorama:
 *  - Bold crimson / teal / split sky backdrop with subtle archival halftone grain
 *  - Rising rotating textured moon or golden sunburst disc behind hero subject
 *  - 3 layered white-outline paper sticker cutouts popping in 8fps stop-motion 2.5D waves
 *  - Crisp Telugu editorial banner with generous ascender spacing
 * Works natively in both 16:9 Long-Form and 9:16 Shorts.
 */
export const VoxStickerCollageStack: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const palette = String(props.palette ?? "crimson"); // "crimson" | "teal" | "split_sky" | "noir_red"
  const heroCutout = resolveAsset(props.heroCutout);
  const leftCutout = resolveAsset(props.leftCutout);
  const rightCutout = resolveAsset(props.rightCutout);
  const badge = String(props.badge ?? "FORENSIC CASE • 1984");
  const title = String(props.title ?? "");
  const subtitle = String(props.subtitle ?? "");

  const step8 = Math.floor(frame / Math.max(1, Math.round(fps / 8)));
  const boilX = ((step8 * 19) % 5) - 2;
  const boilY = ((step8 * 29) % 5) - 2;
  const boilRot = (((step8 * 13) % 5) - 2) * 0.25;

  const discIn = spring({ frame, fps, config: { damping: 16, stiffness: 85 } });
  const heroIn = spring({ frame: Math.max(0, frame - 5), fps, config: { damping: 13, stiffness: 130 } });
  const leftIn = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 13, stiffness: 130 } });
  const rightIn = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 13, stiffness: 130 } });
  const discRot = interpolate(frame, [0, durationInFrames], [0, 26]);

  const bgStyles: Record<string, { bg: string; disc: string; accent: string; text: string }> = {
    crimson: { bg: "#B83324", disc: "#F3EDE0", accent: "#F5C518", text: "#FFFFFF" },
    teal: { bg: "#5BA9A0", disc: "#F3EDE0", accent: "#DC2626", text: "#111318" },
    split_sky: {
      bg: "linear-gradient(90deg, #DBD4C6 0%, #DBD4C6 32%, #5A93C6 32%, #5A93C6 100%)",
      disc: "#F5C518",
      accent: "#111318",
      text: "#111318",
    },
    noir_red: { bg: "#141110", disc: "#B91C1C", accent: "#F5C518", text: "#F8FAFC" },
  };
  const pal = bgStyles[palette] ?? bgStyles.crimson;

  return (
    <AbsoluteFill style={{ background: pal.bg, fontFamily: theme.fontFamily, overflow: "hidden" }}>
      {/* Halftone Vintage Grain */}
      <AbsoluteFill
        style={{
          opacity: 0.16,
          backgroundImage: "radial-gradient(#000000 1.2px, transparent 1.2px)",
          backgroundSize: "14px 14px",
          transform: `translate(${boilX * 2}px, ${boilY * 2}px)`,
        }}
      />

      {/* Rising Sunburst / Vintage Textured Moon Disc */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: isVertical ? "44%" : "48%",
          width: isVertical ? 680 : 620,
          height: isVertical ? 680 : 620,
          transform: `translate(-50%, -50%) scale(${discIn}) rotate(${discRot}deg)`,
          zIndex: 2,
        }}
      >
        <svg width="100%" height="100%" viewBox="0 0 400 400">
          {palette === "split_sky" ? (
            <g>
              {Array.from({ length: 18 }, (_, i) => (
                <polygon
                  key={i}
                  points="200,14 218,95 182,95"
                  fill={pal.disc}
                  transform={`rotate(${i * 20} 200 200)`}
                />
              ))}
              <circle cx="200" cy="200" r="120" fill={pal.disc} stroke="#111318" strokeWidth="6" />
            </g>
          ) : (
            <g>
              <circle cx="200" cy="200" r="176" fill={pal.disc} />
              <circle cx="200" cy="200" r="160" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="4" strokeDasharray="10 8" />
            </g>
          )}
        </svg>
      </div>

      {/* Left Secondary White-Sticker Cutout */}
      {leftCutout ? (
        <div
          style={{
            position: "absolute",
            left: isVertical ? 24 : 90,
            top: isVertical ? "48%" : "30%",
            width: isVertical ? 410 : 450,
            height: isVertical ? 440 : 480,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `translate(${interpolate(leftIn, [0, 1], [-280, 0]) + boilX}px, ${boilY}px) rotate(${-6 + boilRot}deg)`,
            opacity: leftIn,
            zIndex: 6,
          }}
        >
          <Img
            src={leftCutout}
            style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", filter: WHITE_STICKER_FILTER }}
          />
        </div>
      ) : null}

      {/* Right Secondary White-Sticker Cutout */}
      {rightCutout ? (
        <div
          style={{
            position: "absolute",
            right: isVertical ? 24 : 90,
            top: isVertical ? "48%" : "30%",
            width: isVertical ? 410 : 450,
            height: isVertical ? 440 : 480,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `translate(${interpolate(rightIn, [0, 1], [280, 0]) + boilX}px, ${boilY}px) rotate(${6 - boilRot}deg)`,
            opacity: rightIn,
            zIndex: 7,
          }}
        >
          <Img
            src={rightCutout}
            style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", filter: WHITE_STICKER_FILTER }}
          />
        </div>
      ) : null}

      {/* Center Hero White-Sticker Cutout — cleanly masked inside circular medallion bottom when solo */}
      {heroCutout ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: isVertical ? "44%" : "48%",
            width: isVertical ? 596 : 544,
            height: isVertical ? 596 : 544,
            borderRadius: !leftCutout && !rightCutout ? "0 0 50% 50%" : undefined,
            overflow: !leftCutout && !rightCutout ? "hidden" : "visible",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            transform: `translate(-50%, ${interpolate(heroIn, [0, 1], [160, -50])}%) translate(${boilX}px, ${boilY}px) rotate(${boilRot}deg)`,
            opacity: heroIn,
            zIndex: 10,
          }}
        >
          <Img
            src={heroCutout}
            style={{
              width: "96%",
              height: "96%",
              objectFit: "contain",
              objectPosition: "bottom center",
              filter: WHITE_STICKER_FILTER,
            }}
          />
        </div>
      ) : null}

      {/* Top Badge */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 110 : 48,
          left: 56,
          right: 56,
          display: "flex",
          justifyContent: "center",
          zIndex: 16,
        }}
      >
        <span
          style={{
            backgroundColor: "#111318",
            color: "#F5C518",
            padding: "12px 30px",
            fontSize: isVertical ? 30 : 26,
            lineHeight: 1.25,
            fontWeight: 900,
            letterSpacing: "0.08em",
            boxShadow: "8px 8px 0px rgba(0,0,0,0.3)",
          }}
        >
          {badge}
        </span>
      </div>

      {/* Bottom Title Plate (ascender-safe) */}
      {title ? (
        <div
          style={{
            position: "absolute",
            bottom: isVertical ? 180 : 52,
            left: 56,
            right: 56,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            zIndex: 16,
          }}
        >
          <div
            style={{
              backgroundColor: "#FAF6EC",
              color: "#111318",
              padding: "24px 36px",
              boxShadow: `10px 10px 0px ${pal.accent}`,
              textAlign: "center",
              maxWidth: isVertical ? 940 : 1280,
            }}
          >
            <div style={{ fontSize: isVertical ? 48 : 44, lineHeight: 1.26, fontWeight: 900 }}>{title}</div>
            {subtitle ? (
              <div style={{ marginTop: 10, fontSize: isVertical ? 30 : 28, lineHeight: 1.32, fontWeight: 800, color: "#B91C1C" }}>
                {subtitle}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
