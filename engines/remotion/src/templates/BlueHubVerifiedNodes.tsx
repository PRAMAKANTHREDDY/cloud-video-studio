import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface NodeLabel {
  label: string;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_NODES: NodeLabel[] = [
  { label: "NODE 01" },
  { label: "NODE 02" },
  { label: "NODE 03" },
  { label: "NODE 04" },
];

/**
 * Ref 45 — Electric-Blue Minimalist Hub-and-Spoke Verified Node Card.
 */
export const BlueHubVerifiedNodes: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const handle = String(props.handle ?? "@studio");
  const timecode = String(props.timecode ?? "00:00:09:26");
  const leadHeadline = String(props.leadHeadline ?? "అదే విధంగా");
  const accentHeadline = String(props.accentHeadline ?? "Claude AI");
  const badgeLabel = String(props.badgeLabel ?? "TOP CREATORS");
  const rawNodes = Array.isArray(props.nodes) ? (props.nodes as NodeLabel[]) : DEFAULT_NODES;
  const nodes = rawNodes.length > 0 ? rawNodes.slice(0, 4) : DEFAULT_NODES;

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const cardIn = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 15, stiffness: 115 } });
  const hubSpin = interpolate(frame, [0, durationInFrames], [0, 72]);
  const pulsePct = (frame % 36) / 36;

  const spokes = [
    { x: 185, y: 185 },
    { x: 615, y: 185 },
    { x: 185, y: 475 },
    { x: 615, y: 475 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#040B1A",
        backgroundImage:
          "radial-gradient(circle at 50% 56%, #0B254E 0%, #061229 58%, #020612 100%)",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Top Handle & Monospace Timecode */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 128 : 44,
          left: isVertical ? 56 : 86,
          right: isVertical ? 56 : 86,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: "'Courier New', monospace",
          fontSize: 22,
          color: "#60A5FA",
          opacity: 0.78,
        }}
      >
        <span>{handle}</span>
        <span>{timecode}</span>
      </div>

      {/* Two-tone Header Lockup */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 204 : 96,
          left: 56,
          right: 56,
          textAlign: "center",
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: 20,
          opacity: headerIn,
          transform: `translateY(${interpolate(headerIn, [0, 1], [-18, 0])}px)`,
        }}
      >
        <span
          style={{
            fontSize: isVertical ? 60 : 58,
            fontWeight: 900,
            lineHeight: 1.24,
            paddingTop: 10,
            color: "#F8FAFC",
          }}
        >
          {leadHeadline}
        </span>
        <span
          style={{
            fontSize: isVertical ? 60 : 58,
            fontWeight: 900,
            lineHeight: 1.24,
            paddingTop: 10,
            color: "#0EA5E9",
          }}
        >
          {accentHeadline}
        </span>
      </div>

      {/* Main Rounded Navy Card Container */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: isVertical ? "58%" : "58%",
          transform: `translate(-50%, -50%) scale(${interpolate(cardIn, [0, 1], [0.92, 1])})`,
          width: isVertical ? 900 : 1060,
          height: isVertical ? 980 : 660,
          borderRadius: 34,
          border: "2px solid rgba(56, 189, 248, 0.28)",
          backgroundColor: "rgba(5, 16, 36, 0.72)",
          boxShadow: "0 30px 90px rgba(0,0,0,0.65), inset 0 0 60px rgba(14,165,233,0.08)",
          opacity: cardIn,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: 42,
        }}
      >
        <div
          style={{
            padding: "8px 28px",
            borderRadius: 999,
            border: "2px solid #0284C7",
            backgroundColor: "rgba(2, 132, 199, 0.14)",
            color: "#F8FAFC",
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 2,
            lineHeight: 1.24,
          }}
        >
          {badgeLabel}
        </div>

        {/* SVG Hub + 4 Verified Spoke Nodes */}
        <svg width="100%" height="100%" viewBox="0 0 800 620" style={{ flex: 1 }}>
          {/* Dotted connectors + traveling data pulses */}
          {spokes.map((s, idx) => {
            const px = 400 + (s.x - 400) * pulsePct;
            const py = 330 + (s.y - 330) * pulsePct;
            return (
              <g key={idx}>
                <line
                  x1={400}
                  y1={330}
                  x2={s.x}
                  y2={s.y}
                  stroke="rgba(56,189,248,0.42)"
                  strokeWidth={2.5}
                  strokeDasharray="6 8"
                />
                <circle cx={px} cy={py} r={6} fill="#F8FAFC" />
              </g>
            );
          })}

          {/* Central Hub Disc + Rotating Starburst */}
          <circle cx={400} cy={330} r={96} fill="rgba(14, 165, 233, 0.14)" stroke="rgba(56,189,248,0.28)" strokeWidth={2} />
          <g transform={`translate(400, 330) rotate(${hubSpin})`}>
            {Array.from({ length: 10 }, (_, r) => (
              <line
                key={r}
                x1={0}
                y1={-54}
                x2={0}
                y2={54}
                stroke="#0EA5E9"
                strokeWidth={13}
                strokeLinecap="round"
                transform={`rotate(${r * 18})`}
              />
            ))}
          </g>

          {/* 4 Verified Nodes */}
          {spokes.map((s, idx) => {
            const nodeSpring = spring({
              frame: Math.max(0, frame - (10 + idx * 4)),
              fps,
              config: { damping: 14, stiffness: 130 },
            });
            const label = nodes[idx]?.label ?? "";
            return (
              <g key={idx} opacity={nodeSpring}>
                <circle cx={s.x} cy={s.y} r={54} fill="#041026" stroke="#0EA5E9" strokeWidth={4} />
                <circle cx={s.x} cy={s.y - 10} r={14} fill="#F8FAFC" />
                <path d={`M ${s.x - 24} ${s.y + 28} C ${s.x - 24} ${s.y + 10}, ${s.x + 24} ${s.y + 10}, ${s.x + 24} ${s.y + 28} Z`} fill="#0EA5E9" />
                {/* Verified check badge */}
                <circle cx={s.x + 42} cy={s.y - 38} r={16} fill="#0EA5E9" stroke="#F8FAFC" strokeWidth={3} />
                <path d={`M ${s.x + 36} ${s.y - 38} L ${s.x + 40} ${s.y - 33} L ${s.x + 49} ${s.y - 43}`} fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
                {label ? (
                  <text x={s.x} y={s.y + 82} textAnchor="middle" fill="#BAE6FD" fontSize={21} fontWeight={800}>
                    {label}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
