import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface BlueprintCallout {
  label: string;
  detail?: string;
  x?: number;
  y?: number;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

function resolveAsset(raw: unknown): string {
  if (typeof raw !== "string" || !raw.trim()) return "";
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  return staticFile(raw.replace(/^assets\//, "").replace(/^\/+/, ""));
}

const DEFAULT_CALLOUTS: BlueprintCallout[] = [
  { label: "SECTION A", detail: "Primary Frame", x: 38, y: 66 },
  { label: "01", detail: "Core Module", x: 70, y: 62 },
];

/**
 * Ref 38 — Architectural Blueprint & X-Ray Technical Cutaway (Neo / Real Engineering style).
 */
export const TechBlueprintCutaway: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "");
  const specCode = String(props.specCode ?? "SPEC // CAD-XRAY");
  const subject = String(props.subject ?? "train"); // "train" | "building" | "rocket" | "chip"
  const imageSrc = resolveAsset(props.image);
  const rawCallouts = Array.isArray(props.callouts) ? (props.callouts as BlueprintCallout[]) : DEFAULT_CALLOUTS;
  const callouts = rawCallouts.length > 0 ? rawCallouts : DEFAULT_CALLOUTS;
  const dims = (props.dimensions as { widthLabel?: string; heightLabel?: string } | undefined) ?? {};
  const widthLabel = String(dims.widthLabel ?? "24.8m");
  const heightLabel = String(dims.heightLabel ?? "4.2m");

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const strokeDashOffset = interpolate(frame, [0, 38], [1600, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const calloutIn = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 14, stiffness: 130 } });
  const ringPulse = 1 + 0.08 * Math.sin(frame * 0.22);

  const stageW = isVertical ? 960 : 1560;
  const stageH = isVertical ? 880 : 720;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#062A5C",
        backgroundImage:
          "radial-gradient(circle at 50% 48%, #0B468C 0%, #05224B 72%, #031530 100%)",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* CAD Grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(125,211,252,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(125,211,252,0.16) 1px, transparent 1px), linear-gradient(rgba(125,211,252,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(125,211,252,0.06) 1px, transparent 1px)",
          backgroundSize: "120px 120px, 120px 120px, 24px 24px, 24px 24px",
        }}
      />

      {/* Top spec & title */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 128 : 48,
          left: 64,
          right: 64,
          display: "flex",
          flexDirection: "column",
          gap: 32,
          opacity: headerIn,
          transform: `translateY(${interpolate(headerIn, [0, 1], [-18, 0])}px)`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            alignSelf: "flex-start",
            padding: "6px 16px",
            border: "2px solid #38BDF8",
            color: "#7DD3FC",
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 2,
            lineHeight: 1.24,
          }}
        >
          {specCode}
        </div>
        {title ? (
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
        ) : null}
      </div>

      {/* Main Blueprint Stage */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: isVertical ? "56%" : "55%",
          transform: "translate(-50%, -50%)",
          width: stageW,
          height: stageH,
        }}
      >
        {imageSrc ? (
          <div
            style={{
              position: "absolute",
              inset: "12% 10%",
              border: "2px solid rgba(125,211,252,0.5)",
              overflow: "hidden",
              borderRadius: 8,
            }}
          >
            <Img
              src={imageSrc}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "grayscale(100%) contrast(1.45) brightness(1.1)",
                mixBlendMode: "screen",
                opacity: 0.78,
              }}
            />
          </div>
        ) : null}

        <svg width={stageW} height={stageH} viewBox="0 0 1200 620" style={{ position: "relative", zIndex: 2 }}>
          {/* Subject X-ray cutaway strokes */}
          {!imageSrc && subject === "rocket" ? (
            <g
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={3}
              strokeDasharray={1600}
              strokeDashoffset={strokeDashOffset}
            >
              <path d="M 180 310 C 310 210, 520 200, 960 220 L 1040 280 L 1040 340 L 960 400 C 520 420, 310 410, 180 310 Z" />
              <line x1={460} y1={210} x2={460} y2={410} />
              <line x1={740} y1={214} x2={740} y2={406} />
              <rect x={500} y={245} width={200} height={130} rx={18} stroke="#7DD3FC" />
              <rect x={780} y={255} width={140} height={110} rx={12} stroke="#7DD3FC" />
            </g>
          ) : !imageSrc ? (
            /* Default streamlined train / structure cutaway */
            <g
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={3}
              strokeDasharray={1600}
              strokeDashoffset={strokeDashOffset}
            >
              <path d="M 140 375 C 155 305, 290 210, 540 190 L 1070 190 L 1070 390 L 140 390 Z" />
              <line x1={120} y1={415} x2={1090} y2={415} stroke="#7DD3FC" strokeWidth={2.5} />
              <line x1={120} y1={432} x2={1090} y2={432} stroke="#7DD3FC" strokeWidth={2.5} />
              {/* Internal cabin seats & frame */}
              <line x1={620} y1={190} x2={620} y2={390} />
              <rect x={680} y={235} width={95} height={60} rx={10} />
              <rect x={805} y={235} width={95} height={60} rx={10} />
              <rect x={930} y={235} width={95} height={60} rx={10} />
              {/* Bogie / drive core */}
              <circle cx={420} cy={382} r={34} stroke="#7DD3FC" />
              <circle cx={530} cy={382} r={34} stroke="#7DD3FC" />
              <rect x={755} y={335} width={110} height={50} rx={6} stroke="#7DD3FC" />
            </g>
          ) : null}

          {/* Dimension arrows (height + width) */}
          <g stroke="#38BDF8" strokeWidth={2.5} opacity={calloutIn}>
            <line x1={76} y1={190} x2={76} y2={425} />
            <line x1={58} y1={190} x2={98} y2={190} />
            <line x1={58} y1={425} x2={98} y2={425} />
            <line x1={135} y1={488} x2={1070} y2={488} />
            <line x1={135} y1={470} x2={135} y2={504} />
            <line x1={1070} y1={470} x2={1070} y2={504} />
          </g>
          <text x={32} y={316} fill="#7DD3FC" fontSize={22} fontWeight={800} opacity={calloutIn}>
            {heightLabel}
          </text>
          <text x={560} y={525} fill="#7DD3FC" fontSize={24} fontWeight={800} opacity={calloutIn}>
            {widthLabel}
          </text>

          {/* Pulsing target rings + diagonal leader callouts */}
          {callouts.slice(0, 3).map((c, idx) => {
            const cx = ((c.x ?? (idx === 0 ? 38 : 68)) / 100) * 1200;
            const cy = ((c.y ?? 62) / 100) * 620;
            const lx = cx + 85;
            const ly = cy + 98;
            return (
              <g key={idx} opacity={calloutIn}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={46 * ringPulse}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth={3.5}
                />
                <circle cx={cx} cy={cy} r={32} fill="none" stroke="#7DD3FC" strokeWidth={2} />
                <line x1={cx + 26} y1={cy + 26} x2={lx} y2={ly} stroke="#38BDF8" strokeWidth={2.5} />
                <text x={lx + 10} y={ly + 6} fill="#7DD3FC" fontSize={26} fontWeight={900}>
                  {c.label}
                </text>
                {c.detail ? (
                  <text x={lx + 10} y={ly + 36} fill="#E0F2FE" fontSize={20} fontWeight={700}>
                    {c.detail}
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
