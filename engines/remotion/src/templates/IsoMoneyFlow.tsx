import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface FlowNode {
  label: string;
  sublabel?: string;
}

interface FlowEdge {
  fromIdx: number;
  toIdx: number;
  badge: string;
  color?: "gold" | "cyan";
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_NODES: FlowNode[] = [
  { label: "BANK" },
  { label: "SHELL CO." },
  { label: "OFFSHORE" },
];

const DEFAULT_FLOWS: FlowEdge[] = [
  { fromIdx: 0, toIdx: 1, badge: "62%", color: "gold" },
  { fromIdx: 1, toIdx: 2, badge: "38%", color: "cyan" },
];

/**
 * Ref 41 — 3D Isometric Money-Flow & Supply-Chain Network (Fern / ColdFusion / Wendover style).
 */
export const IsoMoneyFlow: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "");
  const rawNodes = Array.isArray(props.nodes) ? (props.nodes as FlowNode[]) : DEFAULT_NODES;
  const nodes = rawNodes.length >= 2 ? rawNodes.slice(0, 3) : DEFAULT_NODES;
  const rawFlows = Array.isArray(props.flows) ? (props.flows as FlowEdge[]) : DEFAULT_FLOWS;
  const flows = rawFlows.length > 0 ? rawFlows : DEFAULT_FLOWS;

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const dashOffset = -(frame * 3.5);

  // Node stage coordinates on a 1200x760 SVG stage
  const nodePositions = isVertical
    ? [
        { x: 280, y: 230 },
        { x: 600, y: 460 },
        { x: 920, y: 270 },
      ]
    : [
        { x: 260, y: 470 },
        { x: 600, y: 210 },
        { x: 940, y: 410 },
      ];

  const badgeIn = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 13, stiffness: 140 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0A0E14",
        backgroundImage:
          "radial-gradient(ellipse at 50% 45%, #17202D 0%, #090D12 72%, #05070A 100%)",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Subtle angled slate stage grid */}
      <AbsoluteFill
        style={{
          opacity: 0.22,
          backgroundImage:
            "linear-gradient(28deg, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(-28deg, rgba(148,163,184,0.22) 1px, transparent 1px)",
          backgroundSize: "120px 68px",
        }}
      />

      {title ? (
        <div
          style={{
            position: "absolute",
            top: isVertical ? 128 : 54,
            left: 56,
            right: 56,
            textAlign: "center",
            opacity: headerIn,
          }}
        >
          <div
            style={{
              fontSize: isVertical ? 46 : 48,
              fontWeight: 900,
              lineHeight: 1.26,
              color: "#F8FAFC",
            }}
          >
            {title}
          </div>
        </div>
      ) : null}

      {/* Isometric SVG + Glass Node Layer */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: isVertical ? "56%" : "55%",
          transform: "translate(-50%, -50%)",
          width: isVertical ? 1000 : 1480,
          height: isVertical ? 900 : 720,
        }}
      >
        <svg width="100%" height="100%" viewBox="0 0 1200 720">
          {/* Glowing gold & cyan animated dotted flow arcs */}
          {flows.map((edge, idx) => {
            const p1 = nodePositions[Math.min(nodes.length - 1, Math.max(0, edge.fromIdx))];
            const p2 = nodePositions[Math.min(nodes.length - 1, Math.max(0, edge.toIdx))];
            const isCyan = edge.color === "cyan";
            const stroke = isCyan ? "#38BDF8" : "#FACC15";
            const midX = (p1.x + p2.x) / 2;
            const curveY = idx % 2 === 0 ? Math.min(p1.y, p2.y) - 110 : Math.max(p1.y, p2.y) + 120;
            const d = `M ${p1.x} ${p1.y} Q ${midX} ${curveY} ${p2.x} ${p2.y}`;

            return (
              <g key={idx}>
                <path
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={12}
                  opacity={0.18}
                  strokeLinecap="round"
                />
                <path
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={4}
                  strokeDasharray="10 10"
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Cross-return cyan link when default 3-node layout */}
          {nodes.length >= 3 && (
            <path
              d={`M ${nodePositions[0].x} ${nodePositions[0].y + 20} Q 600 ${
                Math.max(nodePositions[0].y, nodePositions[2].y) + 150
              } ${nodePositions[2].x} ${nodePositions[2].y + 20}`}
              fill="none"
              stroke="#22D3EE"
              strokeWidth={3.5}
              strokeDasharray="8 10"
              strokeDashoffset={dashOffset * 1.2}
              opacity={0.8}
            />
          )}
        </svg>

        {/* Isometric Frosted-Glass Slab Nodes */}
        {nodes.map((node, idx) => {
          const pos = nodePositions[idx];
          const nodeSpring = spring({
            frame: Math.max(0, frame - idx * 6),
            fps,
            config: { damping: 14, stiffness: 125 },
          });
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: `${(pos.x / 1200) * 100}%`,
                top: `${(pos.y / 720) * 100}%`,
                transform: `translate(-50%, -50%) translateY(${interpolate(nodeSpring, [0, 1], [-55, 0])}px)`,
                opacity: nodeSpring,
              }}
            >
              <div
                style={{
                  minWidth: isVertical ? 230 : 280,
                  padding: isVertical ? "22px 26px" : "26px 36px",
                  borderRadius: 18,
                  background:
                    "linear-gradient(145deg, rgba(226,232,240,0.22) 0%, rgba(100,116,139,0.16) 100%)",
                  border: "2px solid rgba(248,250,252,0.45)",
                  boxShadow:
                    "0 22px 0 rgba(15,23,42,0.92), 0 32px 60px rgba(0,0,0,0.72), inset 0 1px 18px rgba(255,255,255,0.2)",
                  backdropFilter: "blur(8px)",
                  textAlign: "center",
                  transform: "skewX(-12deg) rotate(-6deg)",
                }}
              >
                <div
                  style={{
                    fontSize: isVertical ? 30 : 34,
                    fontWeight: 900,
                    lineHeight: 1.24,
                    color: "#FFFFFF",
                    letterSpacing: 1.2,
                  }}
                >
                  {node.label}
                </div>
                {node.sublabel ? (
                  <div
                    style={{
                      marginTop: 6,
                      fontSize: isVertical ? 20 : 20,
                      lineHeight: 1.24,
                      color: "#CBD5E1",
                      fontWeight: 600,
                    }}
                  >
                    {node.sublabel}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}

        {/* Floating Percentage Pill Badges */}
        {flows.slice(0, 2).map((edge, idx) => {
          const p1 = nodePositions[Math.min(nodes.length - 1, Math.max(0, edge.fromIdx))];
          const p2 = nodePositions[Math.min(nodes.length - 1, Math.max(0, edge.toIdx))];
          const bx = (p1.x + p2.x) / 2;
          const by = idx === 0 ? Math.min(p1.y, p2.y) - 65 : Math.max(p1.y, p2.y) + 75;
          const borderCol = edge.color === "cyan" ? "rgba(56,189,248,0.65)" : "rgba(250,204,21,0.65)";

          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: `${(bx / 1200) * 100}%`,
                top: `${(by / 720) * 100}%`,
                transform: `translate(-50%, -50%) scale(${interpolate(badgeIn, [0, 1], [0.7, 1])})`,
                opacity: badgeIn,
                padding: "10px 26px",
                borderRadius: 999,
                backgroundColor: "rgba(15, 23, 42, 0.86)",
                border: `2px solid ${borderCol}`,
                boxShadow: "0 14px 30px rgba(0,0,0,0.65)",
                fontSize: isVertical ? 32 : 34,
                fontWeight: 900,
                lineHeight: 1.24,
                color: "#F8FAFC",
              }}
            >
              {edge.badge}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
