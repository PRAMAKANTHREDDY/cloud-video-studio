import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface OrgNode {
  label: string;
  image?: string;
  tier?: "top" | "mid" | "bottom";
  lineColor?: string;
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
 * Ref 25 — Johnny Harris Curved Dashed-Line Org Chart & Diamond Medallion Hierarchy:
 * Warm archival map-paper backdrop with a top apex leader medallion, curved self-drawing
 * dashed connector paths, diamond/star-clipped portrait medallions, and dark ribbon labels.
 * Responsive to both 16:9 Long-Form and 9:16 Shorts.
 */
export const VoxOrgTree: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const apexLabel = String(props.apexLabel ?? "ప్రధాన అధికారం");
  const apexImage = resolveAsset(props.apexImage);
  const baseLabel = String(props.baseLabel ?? "ప్రజలు");
  const branches = (Array.isArray(props.branches)
    ? props.branches
    : [
        { label: "న్యాయవ్యవస్థ", lineColor: "#1E3A5F" },
        { label: "మీడియా", lineColor: "#B91C1C" },
        { label: "పోలీస్", lineColor: "#111318" },
        { label: "ఆర్మీ", lineColor: "#92400E" },
      ]) as OrgNode[];

  const apexIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const lineDraw = interpolate(frame, [10, 42], [900, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const baseIn = spring({ frame: Math.max(0, frame - 28), fps, config: { damping: 14, stiffness: 120 } });

  const shown = branches.slice(0, isVertical ? 4 : 6);
  const w = isVertical ? 1080 : 1920;
  const h = isVertical ? 1920 : 1080;
  const apexX = w / 2;
  const apexY = isVertical ? 340 : 210;
  const midY = isVertical ? 960 : 570;
  const baseY = isVertical ? 1560 : 910;

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 45%, #EFE9DF 0%, #D9CFC1 100%)",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Subtle Paper Grain */}
      <AbsoluteFill
        style={{
          opacity: 0.14,
          backgroundImage: "radial-gradient(#1E1B18 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      {/* Curved Dashed Connector Paths */}
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 4 }}>
        {shown.map((b, idx) => {
          const count = shown.length;
          const margin = isVertical ? 160 : 210;
          const targetX = count === 1 ? w / 2 : margin + (idx / (count - 1)) * (w - margin * 2);
          const color = b.lineColor ?? "#27272A";
          const dTop = `M ${apexX} ${apexY + 95} C ${apexX} ${(apexY + midY) / 2}, ${targetX} ${(apexY + midY) / 2}, ${targetX} ${midY - 95}`;
          const dBot = `M ${targetX} ${midY + 95} C ${targetX} ${(midY + baseY) / 2}, ${apexX} ${(midY + baseY) / 2}, ${apexX} ${baseY - 70}`;
          return (
            <g key={idx}>
              <path
                d={dTop}
                fill="none"
                stroke={color}
                strokeWidth="4.5"
                strokeDasharray="12 10"
                strokeDashoffset={lineDraw}
              />
              <path
                d={dBot}
                fill="none"
                stroke="#991B1B"
                strokeWidth="3.5"
                strokeDasharray="10 10"
                strokeDashoffset={lineDraw}
                opacity="0.7"
              />
            </g>
          );
        })}
      </svg>

      {/* Top Apex Node (Triangular/Crown Archival Frame) */}
      <div
        style={{
          position: "absolute",
          left: apexX,
          top: apexY,
          transform: `translate(-50%, -50%) scale(${apexIn})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          zIndex: 10,
        }}
      >
        <div
          style={{
            width: isVertical ? 230 : 210,
            height: isVertical ? 210 : 190,
            backgroundColor: "#27201A",
            border: "5px solid #B45309",
            clipPath: "polygon(50% 0%, 100% 100%, 0% 100%)",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {apexImage ? (
            <Img src={apexImage} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(45%) contrast(1.25)" }} />
          ) : (
            <div style={{ width: 64, height: 64, borderRadius: "50%", backgroundColor: "#F5C518", marginTop: 48 }} />
          )}
        </div>
        <div
          style={{
            backgroundColor: "#1E1A16",
            color: "#F5C518",
            padding: "8px 26px",
            fontSize: isVertical ? 32 : 28,
            lineHeight: 1.24,
            fontWeight: 900,
            boxShadow: "0 10px 24px rgba(0,0,0,0.3)",
          }}
        >
          {apexLabel}
        </div>
      </div>

      {/* Mid-Tier Star/Diamond Clipped Branch Nodes */}
      {shown.map((b, idx) => {
        const count = shown.length;
        const margin = isVertical ? 160 : 210;
        const cx = count === 1 ? w / 2 : margin + (idx / (count - 1)) * (w - margin * 2);
        const pop = spring({
          frame: Math.max(0, frame - 12 - idx * 6),
          fps,
          config: { damping: 13, stiffness: 135 },
        });
        const imgSrc = resolveAsset(b.image);
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: cx,
              top: midY,
              transform: `translate(-50%, -50%) scale(${pop})`,
              opacity: pop,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
              zIndex: 8,
            }}
          >
            <div
              style={{
                width: isVertical ? 175 : 185,
                height: isVertical ? 175 : 185,
                backgroundColor: "#2D241E",
                clipPath: "polygon(50% 0%, 82% 18%, 100% 50%, 82% 82%, 50% 100%, 18% 82%, 0% 50%, 18% 18%)",
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 14px 30px rgba(0,0,0,0.28)",
              }}
            >
              {imgSrc ? (
                <Img src={imgSrc} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(100%) contrast(1.2)" }} />
              ) : (
                <div style={{ width: 52, height: 52, borderRadius: "50%", backgroundColor: "#E5DEC9" }} />
              )}
            </div>
            <div
              style={{
                backgroundColor: "#1E1A16",
                color: "#FAF6EC",
                padding: "6px 18px",
                fontSize: isVertical ? 24 : 23,
                lineHeight: 1.25,
                fontWeight: 900,
                textAlign: "center",
                maxWidth: 230,
              }}
            >
              {b.label}
            </div>
          </div>
        );
      })}

      {/* Bottom Foundation Base Pill */}
      <div
        style={{
          position: "absolute",
          left: apexX,
          top: baseY,
          transform: `translate(-50%, -50%) scale(${baseIn})`,
          opacity: baseIn,
          backgroundColor: "#1E3A5F",
          color: "#FFFFFF",
          padding: "16px 46px",
          fontSize: isVertical ? 34 : 32,
          lineHeight: 1.24,
          fontWeight: 900,
          boxShadow: "0 16px 36px rgba(0,0,0,0.25)",
          zIndex: 10,
        }}
      >
        {baseLabel}
      </div>
    </AbsoluteFill>
  );
};
