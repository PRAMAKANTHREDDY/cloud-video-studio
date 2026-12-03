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
 * Ref 13 — Iman Gadzhi Red Cross (✕) vs Green Check (✓) Floating Tile Comparison:
 * Dark rim-lit backdrop with floating white rounded concept tiles stamped with glowing red ✕
 * on one side and glowing green ✓ on the other. Ideal for Myth vs Fact or Old vs New comparisons.
 */
export const ImanIconVsGrid: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "పాత పద్ధతి vs కొత్త పద్ధతి");
  const centerCutout = resolveAsset(props.centerCutout);
  const badItems = Array.isArray(props.badItems) ? (props.badItems as string[]) : ["పాత ఆలోచన", "తప్పుడు క్లూ", "ఆలస్యం"];
  const goodItems = Array.isArray(props.goodItems) ? (props.goodItems as string[]) : ["అసలు నిజం", "పక్కా ఆధారం", "స్మార్ట్ ప్లాన్"];

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });

  const renderCard = (label: string, isGood: boolean, idx: number) => {
    const enter = spring({
      frame: Math.max(0, frame - 8 - idx * 9),
      fps,
      config: { damping: 13, stiffness: 150 },
    });
    const badgeColor = isGood ? "#22C55E" : "#EF4444";
    return (
      <div
        key={idx}
        style={{
          position: "relative",
          backgroundColor: "#F8FAFC",
          color: "#0F172A",
          borderRadius: 24,
          padding: isVertical ? "24px 28px" : "26px 32px",
          boxShadow: `0 18px 45px rgba(0,0,0,0.6), 0 0 28px ${badgeColor}44`,
          fontSize: isVertical ? 30 : 30,
          lineHeight: 1.26,
          fontWeight: 900,
          textAlign: "center",
          transform: `scale(${enter}) translateY(${interpolate(enter, [0, 1], [30, 0])}px)`,
          opacity: enter,
        }}
      >
        {label}
        <div
          style={{
            position: "absolute",
            bottom: -16,
            right: isGood ? "auto" : -14,
            left: isGood ? -14 : "auto",
            width: 48,
            height: 48,
            borderRadius: 12,
            backgroundColor: badgeColor,
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 28,
            fontWeight: 900,
            boxShadow: `0 0 24px ${badgeColor}`,
          }}
        >
          {isGood ? "✓" : "✕"}
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 20% 50%, rgba(220,38,38,0.28) 0%, transparent 45%), radial-gradient(circle at 80% 50%, rgba(34,197,94,0.24) 0%, transparent 45%), #06070B",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Top Heading */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 115 : 54,
          left: 56,
          right: 56,
          textAlign: "center",
          opacity: headerIn,
          zIndex: 14,
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: isVertical ? 54 : 52,
            lineHeight: 1.24,
            fontWeight: 900,
            color: "#FFFFFF",
            textShadow: "0 8px 32px rgba(0,0,0,0.8)",
          }}
        >
          {title}
        </h2>
      </div>

      {/* Optional Central Cutout */}
      {centerCutout ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: isVertical ? 120 : 0,
            transform: "translateX(-50%)",
            height: isVertical ? 620 : 780,
            opacity: 0.9,
            zIndex: 4,
            pointerEvents: "none",
          }}
        >
          <Img
            src={centerCutout}
            style={{
              height: "100%",
              objectFit: "contain",
              filter: "drop-shadow(0 0 36px rgba(239,68,68,0.45))",
            }}
          />
        </div>
      ) : null}

      {/* Two Columns of Floating Check/Cross Tiles */}
      <div
        style={{
          position: "absolute",
          inset: isVertical ? "280px 44px 220px" : "200px 90px 100px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: isVertical ? 34 : 520,
          alignContent: "center",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 38 }}>
          {badItems.slice(0, 3).map((item, idx) => renderCard(item, false, idx))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 38 }}>
          {goodItems.slice(0, 3).map((item, idx) => renderCard(item, true, idx))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
