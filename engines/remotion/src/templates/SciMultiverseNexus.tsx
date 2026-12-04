import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 81 — Multiverse Sacred Timeline & Nexus Branching Monitor.
 */
export const SciMultiverseNexus: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "SACRED TIMELINE MONITOR");
  const alertTag = String(props.alertTag ?? "NEXUS EVENT • 2049");
  const topBranchLabel = String(props.topBranchLabel ?? "BRANCH +18.4");
  const bottomBranchLabel = String(props.bottomBranchLabel ?? "BRANCH -07.2");

  const branchDash = interpolate(frame, [8, 34], [900, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const alertIn = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 140 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#14100D",
        color: "#FEF3C7",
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
        }}
      >
        <div
          style={{
            fontFamily: `'Courier New', ${theme.fontFamily ?? "monospace"}`,
            fontSize: isVertical ? 36 : 38,
            fontWeight: 900,
            color: "#FBBF24",
            lineHeight: 1.24,
          }}
        >
          {title}
        </div>
        <div
          style={{
            backgroundColor: "#991B1B",
            border: "2px solid #F87171",
            color: "#FFFFFF",
            padding: "8px 24px",
            borderRadius: 10,
            fontSize: 22,
            fontWeight: 900,
            lineHeight: 1.24,
            opacity: alertIn,
            flexShrink: 0,
          }}
        >
          {alertTag}
        </div>
      </div>

      <svg width="100%" height="100%" viewBox="0 0 1200 720">
        {/* Central Sacred Golden Rail */}
        <line x1={70} y1={360} x2={1130} y2={360} stroke="#FBBF24" strokeWidth={10} />

        {/* Self-drawing Crimson & Cyan Nexus Branches */}
        <path
          d="M 430 360 Q 620 200, 1080 165"
          fill="none"
          stroke="#EF4444"
          strokeWidth={6}
          strokeDasharray={900}
          strokeDashoffset={branchDash}
        />
        <path
          d="M 590 360 Q 790 510, 1080 540"
          fill="none"
          stroke="#22D3EE"
          strokeWidth={6}
          strokeDasharray={900}
          strokeDashoffset={branchDash}
        />

        <circle cx={430} cy={360} r={14} fill="#EF4444" stroke="#FFFFFF" strokeWidth={3} />
        <circle cx={590} cy={360} r={14} fill="#22D3EE" stroke="#FFFFFF" strokeWidth={3} />

        <text x={940} y={138} textAnchor="middle" fill="#FCA5A5" fontSize={24} fontWeight={900}>
          {topBranchLabel}
        </text>
        <text x={940} y={584} textAnchor="middle" fill="#67E8F9" fontSize={24} fontWeight={900}>
          {bottomBranchLabel}
        </text>
      </svg>
    </AbsoluteFill>
  );
};
