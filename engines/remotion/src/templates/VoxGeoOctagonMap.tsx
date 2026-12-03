import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface GeoFaction {
  label: string;
  image?: string;
  color: string;
  xPct: number; // 10..90
  yPct: number; // 20..85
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
 * Ref 27, 28, 29, 30 — Johnny Harris Historical Geopolitical Territory & Octagon Medallion Map:
 *  - Dark vintage sepia topographic map backdrop with cross-hatched influence zones
 *  - Top-center chapter pill (`1848–1896 • CHAPTER TITLE`)
 *  - Octagonal faction/leader medallions (`clipPath` octagon) with bold label ribbons
 *  - Glowing animated dotted influence/concession arcs radiating between factions
 */
export const VoxGeoOctagonMap: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const era = String(props.era ?? "322–185 BCE");
  const chapter = String(props.chapter ?? "అధికార విస్తరణ");
  const mapBg = resolveAsset(props.mapImage);
  const factions = (Array.isArray(props.factions)
    ? props.factions
    : [
        { label: "మగధ సామ్రాజ్యం", color: "#EA580C", xPct: 50, yPct: 48 },
        { label: "ఉత్తర సరిహద్దు", color: "#DC2626", xPct: 26, yPct: 28 },
        { label: "దక్షిణ వాణిజ్యం", color: "#2563EB", xPct: 74, yPct: 72 },
      ]) as GeoFaction[];

  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.1]);
  const arcFlow = interpolate(frame, [0, durationInFrames], [0, -160]);
  const w = isVertical ? 1080 : 1920;
  const h = isVertical ? 1920 : 1080;

  return (
    <AbsoluteFill style={{ backgroundColor: "#1C1A17", fontFamily: theme.fontFamily, overflow: "hidden" }}>
      {/* Topographic Vintage Relief Map Layer */}
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        {mapBg ? (
          <Img
            src={mapBg}
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(35%) brightness(0.68) contrast(1.15)" }}
          />
        ) : (
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(circle at 50% 50%, #4A3D2F 0%, #2B251E 55%, #161412 100%)",
            }}
          />
        )}

        {/* Diagonal Cross-Hatched Territory Shading Overlay */}
        <AbsoluteFill
          style={{
            opacity: 0.22,
            backgroundImage:
              "repeating-linear-gradient(45deg, rgba(234,88,12,0.45) 0px, rgba(234,88,12,0.45) 4px, transparent 4px, transparent 14px)",
          }}
        />
      </AbsoluteFill>

      {/* Glowing Animated Dotted Influence Arcs Connecting Center to Outer Factions */}
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 6 }}>
        {factions.length >= 2 &&
          factions.slice(1).map((target, idx) => {
            const origin = factions[0];
            const x1 = (origin.xPct / 100) * w;
            const y1 = (origin.yPct / 100) * h;
            const x2 = (target.xPct / 100) * w;
            const y2 = (target.yPct / 100) * h;
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2 - 90;
            const d = `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
            return (
              <g key={idx}>
                <path d={d} fill="none" stroke={target.color} strokeWidth="14" opacity="0.28" />
                <path
                  d={d}
                  fill="none"
                  stroke="#FAF6EC"
                  strokeWidth="5"
                  strokeDasharray="10 14"
                  strokeDashoffset={arcFlow}
                />
              </g>
            );
          })}
      </svg>

      {/* Top-Center Johnny Harris Era + Chapter Dark Pill */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 110 : 44,
          left: 48,
          right: 48,
          display: "flex",
          justifyContent: "center",
          zIndex: 16,
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(18, 16, 15, 0.92)",
            border: "2px solid rgba(255,255,255,0.18)",
            borderRadius: 10,
            padding: "12px 28px",
            display: "flex",
            alignItems: "center",
            gap: 16,
            boxShadow: "0 14px 36px rgba(0,0,0,0.55)",
          }}
        >
          <span style={{ fontSize: isVertical ? 26 : 24, fontWeight: 900, color: "#CBD5E1" }}>{era}</span>
          <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#EF4444" }} />
          <span style={{ fontSize: isVertical ? 28 : 26, fontWeight: 900, color: "#FFFFFF" }}>{chapter}</span>
        </div>
      </div>

      {/* Octagonal Faction / Leader Medallions */}
      {factions.map((fac, idx) => {
        const pop = spring({
          frame: Math.max(0, frame - idx * 10),
          fps,
          config: { damping: 13, stiffness: 135 },
        });
        const imgSrc = resolveAsset(fac.image);
        const size = idx === 0 ? (isVertical ? 240 : 230) : isVertical ? 195 : 190;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: `${fac.xPct}%`,
              top: `${fac.yPct}%`,
              transform: `translate(-50%, -50%) scale(${pop})`,
              opacity: pop,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
              zIndex: 12,
            }}
          >
            <div
              style={{
                width: size,
                height: size,
                backgroundColor: fac.color,
                padding: 8,
                clipPath: "polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)",
                boxShadow: `0 0 42px ${fac.color}88`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  clipPath: "polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)",
                  backgroundColor: "#141210",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {imgSrc ? (
                  <Img src={imgSrc} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <div style={{ width: 64, height: 64, borderRadius: "50%", backgroundColor: fac.color }} />
                )}
              </div>
            </div>

            <div
              style={{
                backgroundColor: "#111318",
                color: "#FFFFFF",
                borderLeft: `6px solid ${fac.color}`,
                padding: "8px 20px",
                fontSize: isVertical ? 28 : 26,
                lineHeight: 1.24,
                fontWeight: 900,
                boxShadow: "0 10px 26px rgba(0,0,0,0.6)",
                whiteSpace: "nowrap",
              }}
            >
              {fac.label}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
