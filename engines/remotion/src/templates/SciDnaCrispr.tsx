import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 78 — Biotech DNA Double-Helix & CRISPR Gene-Edit Scanner.
 */
export const SciDnaCrispr: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const title = String(props.title ?? "CRISPR GENOME EDITING LAB");
  const precisionTag = String(props.precisionTag ?? "PRECISION 99.4%");
  const statusPill = String(props.statusPill ?? "TARGET SEQUENCE EXCISED • CAS-9 ACTIVE");

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const phase = frame * 0.14;
  const bracketX = interpolate(frame, [0, durationInFrames], [430, 560]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#02120D",
        backgroundImage: "radial-gradient(circle at 50% 48%, #064E3B 0%, #041C16 70%, #020A08 100%)",
        color: "#ECFDF5",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: isVertical ? 128 : 48,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          justifyContent: "space-between",
          alignItems: isVertical ? "flex-start" : "center",
          gap: 18,
          opacity: headerIn,
        }}
      >
        <div style={{ fontSize: isVertical ? 40 : 40, fontWeight: 900, lineHeight: 1.24 }}>{title}</div>
        <div
          style={{
            backgroundColor: "#059669",
            padding: "10px 24px",
            borderRadius: 10,
            fontSize: 22,
            fontWeight: 900,
            lineHeight: 1.24,
            flexShrink: 0,
          }}
        >
          {precisionTag}
        </div>
      </div>

      <svg width="100%" height="100%" viewBox="0 0 1200 720">
        {Array.from({ length: 18 }, (_, i) => {
          const x = 150 + i * 52;
          const y1 = 360 + 95 * Math.sin(i * 0.48 + phase);
          const y2 = 360 - 95 * Math.sin(i * 0.48 + phase);
          const inBox = x >= bracketX && x <= bracketX + 215;
          const col = inBox ? "#FACC15" : "#10B981";
          return (
            <g key={i}>
              <line x1={x} y1={y1} x2={x} y2={y2} stroke={col} strokeWidth={4.5} opacity={0.88} />
              <circle cx={x} cy={y1} r={9.5} fill="#34D399" />
              <circle cx={x} cy={y2} r={9.5} fill="#22D3EE" />
            </g>
          );
        })}

        <rect
          x={bracketX}
          y={210}
          width={215}
          height={300}
          rx={14}
          fill="rgba(250,204,21,0.1)"
          stroke="#FACC15"
          strokeWidth={4}
          strokeDasharray="10 8"
        />
      </svg>

      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 120 : 54,
          left: "50%",
          transform: "translateX(-50%)",
          backgroundColor: "#FACC15",
          color: "#064E3B",
          padding: "12px 32px",
          borderRadius: 99,
          fontSize: isVertical ? 22 : 24,
          fontWeight: 900,
          lineHeight: 1.24,
          textAlign: "center",
          maxWidth: "88%",
        }}
      >
        {statusPill}
      </div>
    </AbsoluteFill>
  );
};
