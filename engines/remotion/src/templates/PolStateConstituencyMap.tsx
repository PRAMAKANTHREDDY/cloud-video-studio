import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 90, 91, 92 — Dark Atmospheric State Constituency Map.
 * mode: "result" (vote share + seat counts) | "cracking" (gerrymandering split + red border) | "spotlight" (glowing constituency boundary)
 */
export const PolStateConstituencyMap: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mode = String(props.mode ?? "result"); // "result" | "cracking" | "spotlight"
  const stateName = String(props.stateName ?? "HARYANA");
  const subtitle = String(props.subtitle ?? "ASSEMBLY SEATS • ANALYSIS");
  const leftShare = String(props.leftShare ?? "47.61%");
  const rightShare = String(props.rightShare ?? "46.1%");
  const leftSeats = String(props.leftSeats ?? "5");
  const rightSeats = String(props.rightSeats ?? "5");
  const leftParty = String(props.leftParty ?? "BLOC A");
  const rightParty = String(props.rightParty ?? "BLOC B");
  const footerTag = String(props.footerTag ?? "2024 RESULT");
  const alertTitle = String(props.alertTitle ?? "CRACKING");
  const description = String(props.description ?? "Constituency boundaries split and joined with neighboring strongholds.");
  const spotlightName = String(props.spotlightName ?? "GAURIPUR");

  const mapIn = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 120 } });
  const borderDraw = interpolate(frame, [10, 36], [1200, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#141C28",
        backgroundImage: "radial-gradient(circle at 45% 42%, #2B394D 0%, #16202E 62%, #0C121B 100%)",
        color: "#F8FAFC",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 42px 96px" : "64px 86px",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 36,
        }}
      >
        {/* Left Stats / Narrative Column */}
        <div style={{ flex: 0.9, display: "flex", flexDirection: "column", gap: 28, width: "100%" }}>
          <div style={{ fontSize: isVertical ? 54 : 62, fontWeight: 900, lineHeight: 1.2, letterSpacing: 1.5 }}>
            {stateName}
          </div>

          {mode === "spotlight" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
              <div style={{ fontSize: 22, letterSpacing: 2.5, color: "#94A3B8", fontWeight: 800, lineHeight: 1.24 }}>
                {subtitle}
              </div>
              <div style={{ fontSize: isVertical ? 48 : 54, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.24 }}>
                {spotlightName}
              </div>
            </div>
          ) : mode === "cracking" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ fontSize: isVertical ? 46 : 48, fontWeight: 900, color: "#F97316", lineHeight: 1.24 }}>
                {alertTitle}
              </div>
              <div style={{ fontSize: isVertical ? 28 : 30, fontWeight: 700, color: "#E2E8F0", lineHeight: 1.38 }}>
                {description}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
              <div style={{ fontSize: 20, letterSpacing: 2.5, color: "#94A3B8", fontWeight: 800 }}>VOTE SHARE</div>
              <div style={{ display: "flex", gap: 44 }}>
                <div>
                  <div style={{ fontSize: isVertical ? 44 : 52, fontWeight: 900, color: "#38BDF8", lineHeight: 1.24 }}>{leftShare}</div>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>{leftParty}</div>
                </div>
                <div>
                  <div style={{ fontSize: isVertical ? 44 : 52, fontWeight: 900, color: "#FB923C", lineHeight: 1.24 }}>{rightShare}</div>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>{rightParty}</div>
                </div>
              </div>

              <div style={{ fontSize: 20, letterSpacing: 2.5, color: "#94A3B8", fontWeight: 800, marginTop: 6 }}>SEATS</div>
              <div style={{ display: "flex", gap: 68 }}>
                <div>
                  <div style={{ fontSize: isVertical ? 54 : 62, fontWeight: 900, color: "#38BDF8", lineHeight: 1.24 }}>{leftSeats}</div>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>{leftParty}</div>
                </div>
                <div>
                  <div style={{ fontSize: isVertical ? 54 : 62, fontWeight: 900, color: "#FB923C", lineHeight: 1.24 }}>{rightSeats}</div>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>{rightParty}</div>
                </div>
              </div>

              <div style={{ marginTop: 6, alignSelf: "flex-start" }}>
                <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: 1.5 }}>{footerTag}</div>
                <div style={{ marginTop: 6, height: 5, width: "85%", backgroundColor: "#EF4444" }} />
              </div>
            </div>
          )}
        </div>

        {/* Right Stylized Multi-Constituency State Map SVG */}
        <div
          style={{
            flex: 1.15,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: mapIn,
            transform: `scale(${interpolate(mapIn, [0, 1], [0.92, 1])})`,
          }}
        >
          <svg width={isVertical ? 820 : 760} height={isVertical ? 640 : 580} viewBox="0 0 640 540">
            <defs>
              <filter id="constGlow">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* District polygons */}
            <polygon
              points="160,180 310,120 350,240 210,300 90,240"
              fill={mode === "spotlight" ? "#334155" : "#2589F5"}
              stroke="#E2E8F0"
              strokeWidth={2}
            />
            <polygon
              points="310,120 450,55 475,185 350,240"
              fill={mode === "spotlight" ? "#334155" : "#F59E0B"}
              stroke="#E2E8F0"
              strokeWidth={2}
            />
            <polygon
              points="210,300 350,240 430,360 280,430 165,375"
              fill={mode === "spotlight" ? "#D1D5DB" : "#2589F5"}
              stroke={mode === "spotlight" ? "#FFFFFF" : "#E2E8F0"}
              strokeWidth={mode === "spotlight" ? 5 : 2}
              filter={mode === "spotlight" ? "url(#constGlow)" : undefined}
            />
            <polygon
              points="350,240 475,185 540,340 460,470 280,430 430,360"
              fill={mode === "spotlight" ? "#334155" : "#F59E0B"}
              stroke="#E2E8F0"
              strokeWidth={2}
            />

            {/* Animated Red Cracking Gerrymander Line */}
            {mode === "cracking" && (
              <path
                d="M 205 298 L 350 240 L 430 360 L 280 430"
                fill="none"
                stroke="#EF4444"
                strokeWidth={7}
                filter="url(#constGlow)"
                strokeDasharray={1200}
                strokeDashoffset={borderDraw}
              />
            )}

            {/* City Dots */}
            {[
              [245, 220],
              [390, 155],
              [315, 340],
              [455, 345],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r={6} fill="#FFFFFF" />
            ))}
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};
