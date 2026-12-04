import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 71 — 2D Political Compass & Ideological Shift Plot.
 */
export const PolIdeologyCompass: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "POLITICAL COMPASS & POLICY SHIFT");
  const topAxis = String(props.topAxis ?? "AUTHORITARIAN");
  const bottomAxis = String(props.bottomAxis ?? "LIBERTARIAN");
  const leftAxis = String(props.leftAxis ?? "LEFT");
  const rightAxis = String(props.rightAxis ?? "RIGHT");
  const fromLabel = String(props.fromLabel ?? "1990");
  const toLabel = String(props.toLabel ?? "2026 SHIFT");

  const fromPt = (props.fromPoint as { x?: number; y?: number } | undefined) ?? { x: 240, y: 340 };
  const toPt = (props.toPoint as { x?: number; y?: number } | undefined) ?? { x: 520, y: 155 };

  const gridIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const pathDash = interpolate(frame, [8, 32], [450, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dotPulse = 1 + 0.12 * Math.sin(frame * 0.25);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F8FAFC",
        color: "#0F172A",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 36px 96px" : "44px 64px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 28,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          fontSize: isVertical ? 40 : 42,
          fontWeight: 900,
          lineHeight: 1.24,
          textAlign: "center",
          opacity: gridIn,
        }}
      >
        {title}
      </div>

      <svg
        width={isVertical ? 960 : 880}
        height={isVertical ? 740 : 560}
        viewBox="0 0 800 560"
        style={{ opacity: gridIn }}
      >
        <rect x={100} y={40} width={300} height={230} fill="#FECACA" rx={8} />
        <rect x={400} y={40} width={300} height={230} fill="#BFDBFE" rx={8} />
        <rect x={100} y={270} width={300} height={230} fill="#BBF7D0" rx={8} />
        <rect x={400} y={270} width={300} height={230} fill="#E9D5FF" rx={8} />

        <line x1={400} y1={30} x2={400} y2={510} stroke="#0F172A" strokeWidth={4} />
        <line x1={90} y1={270} x2={710} y2={270} stroke="#0F172A" strokeWidth={4} />

        <text x={400} y={22} textAnchor="middle" fontSize={19} fontWeight={900}>{topAxis}</text>
        <text x={400} y={538} textAnchor="middle" fontSize={19} fontWeight={900}>{bottomAxis}</text>
        <text x={46} y={276} textAnchor="middle" fontSize={19} fontWeight={900}>{leftAxis}</text>
        <text x={754} y={276} textAnchor="middle" fontSize={19} fontWeight={900}>{rightAxis}</text>

        <line
          x1={fromPt.x ?? 240}
          y1={fromPt.y ?? 340}
          x2={toPt.x ?? 520}
          y2={toPt.y ?? 155}
          stroke="#111827"
          strokeWidth={5}
          strokeDasharray={450}
          strokeDashoffset={pathDash}
        />

        <circle cx={fromPt.x ?? 240} cy={fromPt.y ?? 340} r={14} fill="#16A34A" stroke="#111827" strokeWidth={3} />
        <text x={fromPt.x ?? 240} y={(fromPt.y ?? 340) + 38} textAnchor="middle" fontSize={21} fontWeight={900}>
          {fromLabel}
        </text>

        <circle
          cx={toPt.x ?? 520}
          cy={toPt.y ?? 155}
          r={16 * dotPulse}
          fill="#DC2626"
          stroke="#111827"
          strokeWidth={3}
        />
        <text x={toPt.x ?? 520} y={(toPt.y ?? 155) - 26} textAnchor="middle" fontSize={23} fontWeight={900}>
          {toLabel}
        </text>
      </svg>
    </AbsoluteFill>
  );
};
