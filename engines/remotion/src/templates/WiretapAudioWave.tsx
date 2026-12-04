import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 52 — Forensic Wiretap Audio Waveform & Call Intercept Visualizer.
 */
export const WiretapAudioWave: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const alertTag = String(props.alertTag ?? "CALL INTERCEPTED");
  const timerLabel = String(props.timerLabel ?? "02:41 • CH-04");
  const quote = String(props.quote ?? "“అర్ధరాత్రి కారు దగ్గర ఎవరూ చూడలేదు...”");
  const sublabel = String(props.sublabel ?? "VOICE PRINT VERIFIED • EXHIBIT B");

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
  const quoteIn = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 14, stiffness: 120 } });
  const blink = 0.4 + 0.6 * Math.abs(Math.sin(frame * 0.2));

  const barCount = isVertical ? 36 : 52;
  const svgW = 1200;
  const midY = 260;

  const wavePoints = Array.from({ length: 96 }, (_, i) => {
    const x = 60 + (i / 95) * (svgW - 120);
    const y =
      midY +
      52 *
        Math.sin(i * 0.34 + frame * 0.18) *
        Math.cos(i * 0.09 - frame * 0.07);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#06070B",
        backgroundImage:
          "radial-gradient(circle at 50% 44%, #221015 0%, #090B10 68%, #040507 100%)",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Subtle lab grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)",
          backgroundSize: "58px 58px",
        }}
      />

      {/* Top Alert Badge & Channel Timer */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 136 : 56,
          left: isVertical ? 48 : 80,
          right: isVertical ? 48 : 80,
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          justifyContent: "space-between",
          alignItems: isVertical ? "flex-start" : "center",
          gap: 24,
          opacity: headerIn,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            backgroundColor: "#991B1B",
            border: "2px solid #F87171",
            padding: "10px 24px",
            borderRadius: 10,
            boxShadow: "0 0 32px rgba(239,68,68,0.4)",
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: "#FEE2E2",
              opacity: blink,
            }}
          />
          <span
            style={{
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: 2,
              color: "#FFFFFF",
              lineHeight: 1.24,
            }}
          >
            {alertTag}
          </span>
        </div>

        <div
          style={{
            fontFamily: "'Courier New', monospace",
            fontSize: 32,
            fontWeight: 900,
            color: "#FDE047",
            lineHeight: 1.24,
          }}
        >
          {timerLabel}
        </div>
      </div>

      {/* Live Spectrum Bars + Oscilloscope Sine Wave */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: isVertical ? "48%" : "46%",
          transform: "translate(-50%, -50%)",
          width: isVertical ? 980 : 1520,
          height: isVertical ? 540 : 480,
        }}
      >
        <svg width="100%" height="100%" viewBox={`0 0 ${svgW} 520`}>
          <line x1={60} y1={midY} x2={svgW - 60} y2={midY} stroke="rgba(248,250,252,0.16)" strokeWidth={2} />
          {Array.from({ length: barCount }, (_, idx) => {
            const x = 75 + (idx / (barCount - 1)) * (svgW - 160);
            const amp =
              34 +
              155 * Math.abs(Math.sin(idx * 0.44 + frame * 0.16) * Math.cos(idx * 0.19 - frame * 0.11));
            const centerDist = Math.abs(idx - barCount / 2) / (barCount / 2);
            const col = centerDist < 0.25 ? "#EF4444" : centerDist < 0.55 ? "#F97316" : "#FACC15";
            return (
              <rect
                key={idx}
                x={x}
                y={midY - amp / 2}
                width={isVertical ? 14 : 12}
                height={amp}
                rx={6}
                fill={col}
                opacity={0.92}
              />
            );
          })}
          <polyline points={wavePoints} fill="none" stroke="#FDE047" strokeWidth={3.5} opacity={0.92} />
        </svg>
      </div>

      {/* Bottom Verbatim Quote Card */}
      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 140 : 68,
          left: isVertical ? 48 : 150,
          right: isVertical ? 48 : 150,
          padding: isVertical ? "28px 32px" : "26px 40px",
          borderRadius: 20,
          backgroundColor: "rgba(15, 23, 42, 0.85)",
          border: "2px solid rgba(249, 115, 22, 0.6)",
          boxShadow: "0 22px 60px rgba(0,0,0,0.75)",
          textAlign: "center",
          opacity: quoteIn,
          transform: `translateY(${interpolate(quoteIn, [0, 1], [28, 0])}px)`,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 36 : 34,
            fontWeight: 900,
            lineHeight: 1.3,
            color: "#F8FAFC",
          }}
        >
          {quote}
        </div>
        {sublabel ? (
          <div
            style={{
              marginTop: 14,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: 1.5,
              lineHeight: 1.24,
              color: "#FDA4AF",
            }}
          >
            {sublabel}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
