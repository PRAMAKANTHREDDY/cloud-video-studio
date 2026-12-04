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
 * Ref 40 — Risograph Halftone Zine & Torn-Paper Collage (Vox Darkroom / Editorial Print).
 */
export const RisoHalftoneCollage: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const imageSrc = resolveAsset(props.image);
  const tagText = String(props.tagText ?? "1984 ARCHIVE");
  const headline = String(props.headline ?? "");
  const circlePos = (props.circlePos as { x?: number; y?: number; r?: number } | undefined) ?? {};
  const cx = Number(circlePos.x ?? 50);
  const cy = Number(circlePos.y ?? 54);
  const cr = Number(circlePos.r ?? 18);

  // Subtle 8fps stop-motion boil
  const step8 = Math.floor(frame / Math.max(1, Math.round(fps / 8)));
  const boilX = ((step8 * 13) % 5) - 2;
  const boilY = ((step8 * 19) % 5) - 2;

  const cardIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const circleDraw = interpolate(frame, [14, 34], [520, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const arrowDraw = interpolate(frame, [24, 42], [280, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const slowZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.07]);

  const cardW = isVertical ? 900 : 1240;
  const cardH = isVertical ? 780 : 680;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EFE9DC",
        backgroundImage:
          "radial-gradient(rgba(17,19,24,0.06) 1px, transparent 0), radial-gradient(rgba(17,19,24,0.04) 1px, transparent 0)",
        backgroundSize: "18px 18px",
        backgroundPosition: "0 0, 9px 9px",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {headline ? (
        <div
          style={{
            position: "absolute",
            top: isVertical ? 130 : 48,
            left: 60,
            right: 60,
            textAlign: "center",
            opacity: cardIn,
          }}
        >
          <div
            style={{
              fontSize: isVertical ? 46 : 44,
              fontWeight: 900,
              lineHeight: 1.26,
              color: "#111318",
            }}
          >
            {headline}
          </div>
        </div>
      ) : null}

      <div
        style={{
          position: "relative",
          width: cardW,
          height: cardH,
          marginTop: headline ? (isVertical ? 110 : 70) : 0,
          transform: `translate(${boilX}px, ${boilY + interpolate(cardIn, [0, 1], [60, 0])}px) scale(${interpolate(
            cardIn,
            [0, 1],
            [0.92, 1],
          )})`,
          opacity: cardIn,
        }}
      >
        {/* Solid black ink offset drop-shadow */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: "translate(28px, 30px)",
            backgroundColor: "#0D0F12",
            clipPath:
              "polygon(1% 3%, 14% 0%, 33% 2%, 52% 0%, 73% 3%, 92% 0%, 99% 4%, 98% 28%, 100% 56%, 98% 84%, 99% 97%, 81% 99%, 61% 97%, 38% 100%, 16% 97%, 2% 99%, 0% 72%, 2% 41%)",
          }}
        />

        {/* Torn cream frame containing duotone risograph artwork */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#F6F1E6",
            padding: 24,
            clipPath:
              "polygon(1% 3%, 14% 0%, 33% 2%, 52% 0%, 73% 3%, 92% 0%, 99% 4%, 98% 28%, 100% 56%, 98% 84%, 99% 97%, 81% 99%, 61% 97%, 38% 100%, 16% 97%, 2% 99%, 0% 72%, 2% 41%)",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              overflow: "hidden",
              background: "linear-gradient(180deg, #F06449 0%, #16697A 65%, #0F4C5C 100%)",
            }}
          >
            {imageSrc ? (
              <Img
                src={imageSrc}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: "grayscale(100%) contrast(1.45)",
                  mixBlendMode: "multiply",
                  transform: `scale(${slowZoom})`,
                }}
              />
            ) : (
              /* Duotone vintage street silhouette fallback */
              <svg width="100%" height="100%" viewBox="0 0 1000 600" preserveAspectRatio="none">
                <rect width="1000" height="600" fill="#F06449" />
                <polygon points="0,0 320,80 320,520 0,600" fill="#136F7E" />
                <polygon points="1000,0 680,80 680,520 1000,600" fill="#136F7E" />
                <rect x="350" y="340" width="90" height="58" rx="8" fill="#0B3B49" />
                <rect x="465" y="325" width="76" height="52" rx="8" fill="#0B3B49" />
                <rect x="570" y="345" width="95" height="60" rx="8" fill="#0B3B49" />
              </svg>
            )}

            {/* Ben-Day Halftone Dot Overlay */}
            <AbsoluteFill
              style={{
                pointerEvents: "none",
                opacity: 0.35,
                backgroundImage: "radial-gradient(#09222C 1.8px, transparent 1.8px)",
                backgroundSize: "9px 9px",
              }}
            />

            {/* Hand-drawn crimson circle + curved arrow */}
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            >
              <circle
                cx={cx}
                cy={cy}
                r={cr}
                fill="none"
                stroke="#C81E1E"
                strokeWidth={1.6}
                strokeDasharray={520}
                strokeDashoffset={circleDraw}
                strokeLinecap="round"
              />
              <path
                d={`M ${Math.min(92, cx + cr + 14)} ${Math.max(10, cy - cr - 10)} Q ${
                  Math.min(90, cx + cr + 12)
                } ${cy - 4}, ${cx + cr + 3} ${cy - 1}`}
                fill="none"
                stroke="#B91C1C"
                strokeWidth={1.8}
                strokeDasharray={280}
                strokeDashoffset={arrowDraw}
                strokeLinecap="round"
              />
              <path
                d={`M ${cx + cr + 8} ${cy - 6} L ${cx + cr + 2} ${cy - 1} L ${cx + cr + 8} ${cy + 5}`}
                fill="none"
                stroke="#B91C1C"
                strokeWidth={1.8}
                strokeDasharray={280}
                strokeDashoffset={arrowDraw}
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Crisp Black Archive Tag */}
        <div
          style={{
            position: "absolute",
            right: -12,
            bottom: 42,
            backgroundColor: "#141619",
            color: "#F6F1E6",
            padding: "12px 28px",
            fontSize: isVertical ? 30 : 32,
            fontWeight: 900,
            letterSpacing: 2,
            lineHeight: 1.24,
            boxShadow: "0 10px 24px rgba(0,0,0,0.45)",
          }}
        >
          {tagText}
        </div>
      </div>
    </AbsoluteFill>
  );
};
