import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_POINTS = [14, 18, 22, 19, 28, 35, 33, 48, 62, 57, 78, 94, 68, 44, 29, 21, 18];

/**
 * Ref 36 — Dark Financial Terminal & Crash/Boom Graph (MagnatesMedia / Bloomberg style).
 * Animated emerald growth candlesticks -> vertical red crash threshold -> crimson plunge + glass KPI cards.
 */
export const FinCrashTerminal: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "");
  const peakLabel = String(props.peakLabel ?? "$4.2B");
  const dropLabel = String(props.dropLabel ?? "-68%");
  const crashEventLabel = String(props.crashEventLabel ?? "");

  const rawPoints = Array.isArray(props.points)
    ? (props.points as unknown[]).map((n) => Number(n)).filter((n) => Number.isFinite(n))
    : DEFAULT_POINTS;
  const points = rawPoints.length >= 4 ? rawPoints : DEFAULT_POINTS;
  const maxVal = Math.max(...points, 1);
  const peakIdx = points.indexOf(Math.max(...points));
  const splitIndex =
    typeof props.splitIndex === "number" && props.splitIndex > 0 && props.splitIndex < points.length - 1
      ? props.splitIndex
      : Math.max(2, Math.min(points.length - 2, peakIdx));

  const titleIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const chartDraw = interpolate(frame, [4, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const crashMarkerIn = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 14, stiffness: 150 } });
  const peakCardIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 13, stiffness: 130 } });
  const dropCardIn = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 13, stiffness: 130 } });

  const chartW = isVertical ? 940 : 1540;
  const chartH = isVertical ? 820 : 640;
  const padL = 48;
  const padR = 32;
  const padT = 56;
  const padB = 56;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const coords = points.map((v, i) => ({
    x: padL + (i / (points.length - 1)) * innerW,
    y: padT + (1 - v / (maxVal * 1.08)) * innerH,
  }));

  const climbCoords = coords.slice(0, splitIndex + 1);
  const crashCoords = coords.slice(splitIndex);
  const climbPath = climbCoords.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const crashPath = crashCoords.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const climbArea = `${climbPath} L ${climbCoords[climbCoords.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(
    1,
  )} L ${climbCoords[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;
  const crashArea = `${crashPath} L ${crashCoords[crashCoords.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(
    1,
  )} L ${crashCoords[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

  const splitX = coords[splitIndex].x;
  const splitY = coords[splitIndex].y;
  const clipX = padL + innerW * chartDraw;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#070B0E",
        backgroundImage:
          "radial-gradient(circle at 22% 45%, rgba(16,185,129,0.20), transparent 45%), radial-gradient(circle at 78% 62%, rgba(239,68,68,0.22), transparent 48%)",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Subtle studio grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.06) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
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
            opacity: titleIn,
            transform: `translateY(${interpolate(titleIn, [0, 1], [-18, 0])}px)`,
          }}
        >
          <div
            style={{
              fontSize: isVertical ? 46 : 48,
              lineHeight: 1.24,
              fontWeight: 900,
              color: "#F8FAFC",
            }}
          >
            {title}
          </div>
        </div>
      ) : null}

      {/* Chart Container */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: isVertical ? "54%" : "53%",
          transform: "translate(-50%, -50%)",
          width: chartW,
          height: chartH,
        }}
      >
        <svg width={chartW} height={chartH} viewBox={`0 0 ${chartW} ${chartH}`}>
          <defs>
            <linearGradient id="finGreenArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34D399" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#10B981" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="finRedArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EF4444" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#EF4444" stopOpacity={0.02} />
            </linearGradient>
            <clipPath id="finRevealClip">
              <rect x={0} y={0} width={clipX + 12} height={chartH} />
            </clipPath>
          </defs>

          {/* Axes */}
          <line x1={padL} y1={padT} x2={padL} y2={padT + innerH} stroke="rgba(148,163,184,0.45)" strokeWidth={2} />
          <line
            x1={padL}
            y1={padT + innerH}
            x2={padL + innerW}
            y2={padT + innerH}
            stroke="rgba(148,163,184,0.45)"
            strokeWidth={2}
          />

          {/* Candlesticks on climbing leg */}
          <g clipPath="url(#finRevealClip)">
            {climbCoords.map((p, idx) => {
              const prevY = idx > 0 ? climbCoords[idx - 1].y : p.y + 18;
              const bodyTop = Math.min(p.y, prevY) - 6;
              const bodyH = Math.max(12, Math.abs(prevY - p.y) + 10);
              return (
                <g key={idx} opacity={0.78}>
                  <line x1={p.x} y1={bodyTop - 16} x2={p.x} y2={bodyTop + bodyH + 14} stroke="#34D399" strokeWidth={2} />
                  <rect
                    x={p.x - 6}
                    y={bodyTop}
                    width={12}
                    height={bodyH}
                    fill={idx % 3 === 1 ? "rgba(16,185,129,0.28)" : "#34D399"}
                    stroke="#6EE7B7"
                    strokeWidth={1.5}
                  />
                </g>
              );
            })}

            <path d={climbArea} fill="url(#finGreenArea)" />
            <path d={climbPath} fill="none" stroke="#4ADE80" strokeWidth={5} strokeLinecap="round" />

            <path d={crashArea} fill="url(#finRedArea)" />
            <path d={crashPath} fill="none" stroke="#EF4444" strokeWidth={5} strokeLinecap="round" />
          </g>

          {/* Vertical Red Dashed Crash Marker */}
          <line
            x1={splitX}
            y1={padT}
            x2={splitX}
            y2={padT + innerH}
            stroke="#EF4444"
            strokeWidth={3}
            strokeDasharray="10 9"
            opacity={crashMarkerIn}
          />
          <circle
            cx={splitX}
            cy={splitY}
            r={11 * crashMarkerIn}
            fill="#6EE7B7"
            stroke="#ECFDF5"
            strokeWidth={3}
            opacity={crashMarkerIn}
          />
        </svg>

        {/* Peak KPI Card */}
        <div
          style={{
            position: "absolute",
            left: isVertical ? "6%" : "18%",
            top: isVertical ? "12%" : "14%",
            padding: isVertical ? "20px 30px" : "22px 36px",
            borderRadius: 16,
            backgroundColor: "rgba(15, 28, 24, 0.76)",
            border: "2px solid rgba(52, 211, 153, 0.65)",
            boxShadow: "0 0 36px rgba(16,185,129,0.28)",
            backdropFilter: "blur(8px)",
            opacity: peakCardIn,
            transform: `translateY(${interpolate(peakCardIn, [0, 1], [20, 0]) + Math.sin(frame * 0.08) * 4}px)`,
          }}
        >
          <div
            style={{
              fontSize: isVertical ? 54 : 60,
              fontWeight: 900,
              lineHeight: 1.24,
              paddingTop: 10,
              color: "#6EE7B7",
            }}
          >
            {peakLabel}
          </div>
        </div>

        {/* Crash KPI Card */}
        <div
          style={{
            position: "absolute",
            right: isVertical ? "5%" : "10%",
            top: isVertical ? "44%" : "40%",
            padding: isVertical ? "20px 30px" : "22px 36px",
            borderRadius: 16,
            backgroundColor: "rgba(32, 14, 16, 0.78)",
            border: "2px solid rgba(239, 68, 68, 0.75)",
            boxShadow: "0 0 40px rgba(239,68,68,0.28)",
            backdropFilter: "blur(8px)",
            opacity: dropCardIn,
            transform: `translateY(${interpolate(dropCardIn, [0, 1], [24, 0]) + Math.cos(frame * 0.08) * 4}px)`,
          }}
        >
          <div
            style={{
              fontSize: isVertical ? 54 : 60,
              fontWeight: 900,
              lineHeight: 1.24,
              paddingTop: 10,
              color: "#F87171",
            }}
          >
            {dropLabel}
          </div>
          {crashEventLabel ? (
            <div
              style={{
                marginTop: 8,
                fontSize: isVertical ? 24 : 22,
                lineHeight: 1.26,
                fontWeight: 700,
                color: "#FCA5A5",
              }}
            >
              {crashEventLabel}
            </div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};
