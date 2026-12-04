import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface OrbitNode {
  label: string;
  ring?: 1 | 2;
  color?: string;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_ORBIT_NODES: OrbitNode[] = [
  { label: "DATA", ring: 1, color: "#FACC15" },
  { label: "ENERGY", ring: 2, color: "#FB7185" },
  { label: "CLIMATE", ring: 2, color: "#FB7185" },
  { label: "FUTURE", ring: 1, color: "#FACC15" },
];

/**
 * Ref 42 — Kurzgesagt-Inspired Atmospheric Flat Vector Explainer.
 */
export const FlatVectorOrbital: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const eyebrow = String(props.eyebrow ?? "");
  const title = String(props.title ?? "");
  const subtitle = String(props.subtitle ?? "");
  const rawNodes = Array.isArray(props.orbitNodes)
    ? (props.orbitNodes as OrbitNode[])
    : DEFAULT_ORBIT_NODES;
  const orbitNodes = rawNodes.length > 0 ? rawNodes : DEFAULT_ORBIT_NODES;

  const horizonIn = spring({ frame, fps, config: { damping: 16, stiffness: 95 } });
  const ringSweep = interpolate(frame, [6, 36], [1800, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15, stiffness: 120 } });
  const driftDeg = interpolate(frame, [0, durationInFrames], [-6, 8]);

  const skylineHeights = [46, 78, 56, 94, 128, 86, 112, 68, 96, 54, 72];

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 62%, #5B2D6D 0%, #261B52 46%, #130F33 100%)",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Flat vector glowing stars */}
      <svg width="100%" height="100%" viewBox="0 0 1000 1000" preserveAspectRatio="none" style={{ position: "absolute" }}>
        {[
          [140, 190, 4],
          [320, 120, 6],
          [710, 150, 5],
          [860, 250, 4],
          [210, 340, 3],
          [810, 390, 4],
        ].map(([sx, sy, sr], idx) => (
          <circle
            key={idx}
            cx={sx}
            cy={sy}
            r={sr}
            fill="#C4B5FD"
            opacity={0.45 + 0.35 * Math.sin(frame * 0.14 + idx)}
          />
        ))}
      </svg>

      {/* Top Editorial Text Lockup */}
      {(eyebrow || title || subtitle) && (
        <div
          style={{
            position: "absolute",
            top: isVertical ? 136 : 56,
            left: 56,
            right: 56,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 32,
            textAlign: "center",
            opacity: textIn,
            transform: `translateY(${interpolate(textIn, [0, 1], [-18, 0])}px)`,
            zIndex: 5,
          }}
        >
          {eyebrow ? (
            <div
              style={{
                padding: "8px 22px",
                borderRadius: 999,
                backgroundColor: "rgba(251, 146, 60, 0.18)",
                border: "2px solid #FDBA74",
                color: "#FDE68A",
                fontSize: isVertical ? 26 : 22,
                fontWeight: 900,
                lineHeight: 1.24,
                letterSpacing: 1.5,
              }}
            >
              {eyebrow}
            </div>
          ) : null}

          {title ? (
            <div
              style={{
                fontSize: isVertical ? 52 : 54,
                fontWeight: 900,
                lineHeight: 1.26,
                paddingTop: 10,
                color: "#FFFFFF",
                maxWidth: isVertical ? 940 : 1280,
                textShadow: "0 4px 20px rgba(0,0,0,0.45)",
              }}
            >
              {title}
            </div>
          ) : null}

          {subtitle ? (
            <div
              style={{
                fontSize: isVertical ? 32 : 30,
                fontWeight: 600,
                lineHeight: 1.3,
                color: "#DDD6FE",
                maxWidth: isVertical ? 880 : 1080,
              }}
            >
              {subtitle}
            </div>
          ) : null}
        </div>
      )}

      {/* Concentric Orbital Rings + Planetary Horizon + Flat Skyline */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: isVertical ? -90 : -110,
          transform: `translate(-50%, ${interpolate(horizonIn, [0, 1], [140, 0])}px)`,
          width: isVertical ? 1040 : 1600,
          height: isVertical ? 1040 : 940,
        }}
      >
        <svg width="100%" height="100%" viewBox="0 0 1200 900">
          <defs>
            <linearGradient id="earthGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0E6F88" />
              <stop offset="100%" stopColor="#072B47" />
            </linearGradient>
            <linearGradient id="horizonRim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="50%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#FB7185" />
            </linearGradient>
          </defs>

          {/* Outer Gold Orbital Arc */}
          <g transform={`rotate(${driftDeg} 600 840)`}>
            <circle
              cx={600}
              cy={840}
              r={520}
              fill="none"
              stroke="#FCD34D"
              strokeWidth={5}
              strokeDasharray={1800}
              strokeDashoffset={ringSweep}
            />
            {/* Inner Coral Orbital Arc */}
            <circle
              cx={600}
              cy={840}
              r={425}
              fill="none"
              stroke="#FB7185"
              strokeWidth={5}
              strokeDasharray={1800}
              strokeDashoffset={ringSweep * 1.1}
            />

            {/* Orbiting Data Nodes */}
            {orbitNodes.slice(0, 4).map((node, idx) => {
              const angles = [-142, -118, -62, -38];
              const deg = angles[idx] ?? -90;
              const rad = (deg * Math.PI) / 180;
              const r = node.ring === 2 ? 425 : 520;
              const nx = 600 + r * Math.cos(rad);
              const ny = 840 + r * Math.sin(rad);
              const nodeColor = node.color ?? (node.ring === 2 ? "#FB7185" : "#FACC15");

              return (
                <g key={idx}>
                  <circle cx={nx} cy={ny} r={22} fill="#1E1B4B" stroke={nodeColor} strokeWidth={4} />
                  <circle cx={nx} cy={ny} r={11} fill={nodeColor} />
                  <text
                    x={nx}
                    y={ny - 34}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize={22}
                    fontWeight={800}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Warm Atmospheric Skyline Halo */}
          <ellipse cx={600} cy={610} rx={320} ry={95} fill="#FDBA74" opacity={0.22} />

          {/* Flat City Skyline Silhouettes */}
          {skylineHeights.map((h, idx) => {
            const bw = 34;
            const gap = 8;
            const totalW = skylineHeights.length * (bw + gap);
            const x = 600 - totalW / 2 + idx * (bw + gap);
            const y = 638 - h;
            return (
              <rect
                key={idx}
                x={x}
                y={y}
                width={bw}
                height={h}
                rx={3}
                fill="#1E293B"
                stroke="#FDBA74"
                strokeOpacity={0.35}
                strokeWidth={1.5}
              />
            );
          })}

          {/* Curved Planet Earth Horizon */}
          <circle cx={600} cy={1320} r={700} fill="url(#earthGrad)" stroke="url(#horizonRim)" strokeWidth={7} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
