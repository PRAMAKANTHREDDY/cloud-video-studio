import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_APPROVE = [45, 49, 47, 52, 55, 57, 59];
const DEFAULT_DISAPPROVE = [52, 50, 51, 46, 43, 42, 40];

/**
 * Ref 67 — Leader Approval Rating & Polling Trend Chart.
 */
export const PolApprovalTracker: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const kicker = String(props.kicker ?? "PUBLIC OPINION POLL TRACKER");
  const title = String(props.title ?? "APPROVAL VS DISAPPROVAL");
  const netBadge = String(props.netBadge ?? "+14 NET APPROVAL");
  const approveLabel = String(props.approveLabel ?? "APPROVE 56%");
  const disapproveLabel = String(props.disapproveLabel ?? "DISAPPROVE 42%");

  const appPts = Array.isArray(props.approvePoints)
    ? (props.approvePoints as number[])
    : DEFAULT_APPROVE;
  const disPts = Array.isArray(props.disapprovePoints)
    ? (props.disapprovePoints as number[])
    : DEFAULT_DISAPPROVE;

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const drawPct = interpolate(frame, [4, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const svgW = 1100;
  const svgH = 440;
  const toCoords = (vals: number[]) =>
    vals.map((v, i) => ({
      x: 70 + (i / Math.max(1, vals.length - 1)) * 860,
      y: 380 - ((v - 35) / 30) * 320,
    }));

  const appCoords = toCoords(appPts);
  const disCoords = toCoords(disPts);
  const appPoly = appCoords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const disPoly = disCoords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const clipW = 70 + drawPct * 1020;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FFFFFF",
        color: "#0F172A",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 42px 96px" : "48px 76px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          borderTop: "7px solid #DC2626",
          paddingTop: 18,
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          justifyContent: "space-between",
          alignItems: isVertical ? "flex-start" : "flex-end",
          gap: 20,
          opacity: headerIn,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: 2, color: "#DC2626", lineHeight: 1.24 }}>
            {kicker}
          </div>
          <div style={{ fontSize: isVertical ? 42 : 46, fontWeight: 900, lineHeight: 1.24 }}>{title}</div>
        </div>
        <div
          style={{
            backgroundColor: "#DCFCE7",
            color: "#166534",
            padding: "10px 26px",
            borderRadius: 10,
            fontSize: 28,
            fontWeight: 900,
            lineHeight: 1.24,
            flexShrink: 0,
          }}
        >
          {netBadge}
        </div>
      </div>

      <svg width="100%" height={isVertical ? 560 : 480} viewBox={`0 0 ${svgW} ${svgH}`}>
        <defs>
          <clipPath id="pollRevealClip">
            <rect x={0} y={0} width={clipW} height={svgH} />
          </clipPath>
        </defs>
        <line x1={70} y1={113} x2={960} y2={113} stroke="#E2E8F0" strokeWidth={2} />
        <line x1={70} y1={220} x2={960} y2={220} stroke="#94A3B8" strokeWidth={2} strokeDasharray="8 6" />
        <line x1={70} y1={327} x2={960} y2={327} stroke="#E2E8F0" strokeWidth={2} />
        <text x={14} y={119} fill="#64748B" fontSize={20} fontWeight={800}>60%</text>
        <text x={14} y={226} fill="#64748B" fontSize={20} fontWeight={800}>50%</text>
        <text x={14} y={333} fill="#64748B" fontSize={20} fontWeight={800}>40%</text>

        <g clipPath="url(#pollRevealClip)">
          <polyline points={appPoly} fill="none" stroke="#16A34A" strokeWidth={8} strokeLinecap="round" />
          <polyline points={disPoly} fill="none" stroke="#DC2626" strokeWidth={8} strokeLinecap="round" />
          <circle cx={appCoords[appCoords.length - 1].x} cy={appCoords[appCoords.length - 1].y} r={11} fill="#16A34A" />
          <circle cx={disCoords[disCoords.length - 1].x} cy={disCoords[disCoords.length - 1].y} r={11} fill="#DC2626" />
          <text
            x={appCoords[appCoords.length - 1].x - 70}
            y={appCoords[appCoords.length - 1].y - 26}
            fill="#16A34A"
            fontSize={24}
            fontWeight={900}
          >
            {approveLabel}
          </text>
          <text
            x={disCoords[disCoords.length - 1].x - 95}
            y={disCoords[disCoords.length - 1].y + 40}
            fill="#DC2626"
            fontSize={24}
            fontWeight={900}
          >
            {disapproveLabel}
          </text>
        </g>
      </svg>

      <div style={{ fontSize: 20, fontWeight: 700, color: "#64748B", lineHeight: 1.24 }}>
        POLLING AVERAGE • DASHED LINE = 50% THRESHOLD
      </div>
    </AbsoluteFill>
  );
};
