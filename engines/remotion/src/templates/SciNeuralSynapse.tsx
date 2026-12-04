import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 76 — AI Neural Network & Synaptic Layer Pulse Visualizer.
 */
export const SciNeuralSynapse: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "NEURAL ARCHITECTURE");
  const paramBadge = String(props.paramBadge ?? "1.8T PARAMETERS");

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const pulsePct = (frame % 36) / 36;

  const layers = [3, 5, 5, 2];
  const xs = [200, 460, 740, 1000];
  const nodePts = layers.map((cnt, li) =>
    Array.from({ length: cnt }, (_, ni) => ({
      x: xs[li],
      y: 360 + (ni - (cnt - 1) / 2) * 86,
    })),
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#06030E",
        backgroundImage: "radial-gradient(circle at 50% 45%, #2E1065 0%, #0B061A 70%, #05030C 100%)",
        color: "#F8FAFC",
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
          gap: 20,
          opacity: headerIn,
        }}
      >
        <div style={{ fontSize: isVertical ? 42 : 42, fontWeight: 900, lineHeight: 1.24 }}>{title}</div>
        <div
          style={{
            backgroundColor: "rgba(139, 92, 246, 0.28)",
            border: "2px solid #A78BFA",
            padding: "10px 26px",
            borderRadius: 99,
            fontSize: 24,
            fontWeight: 900,
            lineHeight: 1.24,
            color: "#DDD6FE",
          }}
        >
          {paramBadge}
        </div>
      </div>

      <svg width="100%" height="100%" viewBox="0 0 1200 720">
        {nodePts.slice(0, -1).map((col, li) =>
          col.map((p1, i1) =>
            nodePts[li + 1].map((p2, i2) => {
              const px = p1.x + (p2.x - p1.x) * pulsePct;
              const py = p1.y + (p2.y - p1.y) * pulsePct;
              const showPulse = (i1 + i2 + li) % 4 === 0;
              return (
                <g key={`${li}-${i1}-${i2}`}>
                  <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#8B5CF6" strokeWidth={2.2} opacity={0.45} />
                  {showPulse ? <circle cx={px} cy={py} r={5.5} fill="#38BDF8" /> : null}
                </g>
              );
            }),
          ),
        )}

        {nodePts.map((col, li) =>
          col.map((p, ni) => (
            <circle
              key={`n-${li}-${ni}`}
              cx={p.x}
              cy={p.y}
              r={18}
              fill="#1E1B4B"
              stroke="#38BDF8"
              strokeWidth={4}
            />
          )),
        )}
      </svg>
    </AbsoluteFill>
  );
};
