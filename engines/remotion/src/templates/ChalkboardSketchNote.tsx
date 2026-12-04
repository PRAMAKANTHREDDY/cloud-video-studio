import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface ChalkStep {
  code: string;
  title: string;
  detail?: string;
  color?: string;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_STEPS: ChalkStep[] = [
  { code: "01. TRIGGER", title: "Hidden Clue", detail: "Found in File", color: "#FDE047" },
  { code: "02. MECHANISM", title: "Chain Reaction", detail: "Step Logic", color: "#FDE047" },
  { code: "03. IMPACT", title: "Verified Proof", detail: "Case Cracked", color: "#38BDF8" },
];

/**
 * Ref 49 — Dark Slate Chalkboard Sketch-Note Explainer (Veritasium / Education).
 */
export const ChalkboardSketchNote: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "HOW IT WORKS");
  const footnote = String(props.footnote ?? "");
  const rawSteps = Array.isArray(props.steps) ? (props.steps as ChalkStep[]) : DEFAULT_STEPS;
  const steps = rawSteps.length > 0 ? rawSteps.slice(0, 3) : DEFAULT_STEPS;

  const titleIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const underlineDash = interpolate(frame, [6, 24], [500, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const arrowDash = interpolate(frame, [16, 36], [260, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#14181D",
        backgroundImage:
          "radial-gradient(circle at 50% 45%, #242A30 0%, #15191E 68%, #0D1013 100%)",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Chalk dust texture */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          opacity: 0.18,
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.65) 1px, transparent 0), radial-gradient(rgba(253,224,71,0.35) 1px, transparent 0)",
          backgroundSize: "38px 38px, 64px 64px",
          backgroundPosition: "0 0, 18px 18px",
        }}
      />

      {/* Chalk Heading + Self-drawing Yellow Underline */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 132 : 58,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          opacity: titleIn,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 54 : 62,
            fontWeight: 900,
            lineHeight: 1.24,
            paddingTop: 10,
            color: "#F8FAFC",
            textAlign: "center",
            letterSpacing: 2,
          }}
        >
          {title}
        </div>
        <svg width="460" height="24" viewBox="0 0 460 24">
          <path
            d="M 14 13 Q 140 5, 240 12 T 446 10"
            fill="none"
            stroke="#FDE047"
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={500}
            strokeDashoffset={underlineDash}
          />
        </svg>
      </div>

      {/* Flowchart Chalk Boxes */}
      <div
        style={{
          position: "absolute",
          left: 56,
          right: 56,
          top: isVertical ? 320 : 240,
          bottom: isVertical ? 220 : 160,
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          justifyContent: "center",
          gap: isVertical ? 44 : 36,
        }}
      >
        {steps.map((step, idx) => {
          const boxIn = spring({
            frame: Math.max(0, frame - (8 + idx * 7)),
            fps,
            config: { damping: 14, stiffness: 120 },
          });
          const borderCol = step.color ?? (idx === 1 ? "#FDE047" : "#E2E8F0");
          return (
            <React.Fragment key={idx}>
              <div
                style={{
                  width: isVertical ? 760 : 410,
                  minHeight: isVertical ? 250 : 280,
                  borderRadius: 18,
                  border: `4px dashed ${borderCol}`,
                  backgroundColor: "rgba(255,255,255,0.03)",
                  padding: "28px 30px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                  gap: 16,
                  opacity: boxIn,
                  transform: `translateY(${interpolate(boxIn, [0, 1], [35, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontSize: 26,
                    fontWeight: 900,
                    lineHeight: 1.24,
                    color: idx === 2 ? "#38BDF8" : "#FDE047",
                    letterSpacing: 1.2,
                  }}
                >
                  {step.code}
                </div>
                <div
                  style={{
                    fontSize: isVertical ? 38 : 34,
                    fontWeight: 900,
                    lineHeight: 1.26,
                    color: "#F8FAFC",
                  }}
                >
                  {step.title}
                </div>
                {step.detail ? (
                  <div
                    style={{
                      fontSize: isVertical ? 26 : 24,
                      fontWeight: 600,
                      lineHeight: 1.28,
                      color: "#CBD5E1",
                    }}
                  >
                    {step.detail}
                  </div>
                ) : null}
              </div>

              {idx < steps.length - 1 && (
                <svg
                  width={isVertical ? 64 : 84}
                  height={isVertical ? 56 : 64}
                  viewBox="0 0 80 60"
                  style={{ transform: isVertical ? "rotate(90deg)" : "none", flexShrink: 0 }}
                >
                  <path
                    d="M 8 34 Q 38 10, 68 32"
                    fill="none"
                    stroke={idx === 0 ? "#FDE047" : "#38BDF8"}
                    strokeWidth={4.5}
                    strokeDasharray={260}
                    strokeDashoffset={arrowDash}
                    strokeLinecap="round"
                  />
                  <path
                    d="M 55 20 L 70 34 L 50 40"
                    fill="none"
                    stroke={idx === 0 ? "#FDE047" : "#38BDF8"}
                    strokeWidth={4.5}
                    strokeDasharray={260}
                    strokeDashoffset={arrowDash}
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {footnote ? (
        <div
          style={{
            position: "absolute",
            bottom: isVertical ? 120 : 62,
            left: 56,
            right: 56,
            textAlign: "center",
            fontSize: isVertical ? 30 : 28,
            fontWeight: 700,
            lineHeight: 1.28,
            color: "#E2E8F0",
          }}
        >
          {footnote}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
