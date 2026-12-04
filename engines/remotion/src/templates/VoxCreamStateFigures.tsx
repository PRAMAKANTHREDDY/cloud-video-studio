import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface StateChip {
  name: string;
  color?: string;
  badgeText?: string;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_STATES: StateChip[] = [
  { name: "KARNATAKA", color: "#F27D6D", badgeText: "₹" },
  { name: "TAMIL NADU", color: "#F27D6D", badgeText: "₹" },
  { name: "ANDHRA PRADESH", color: "#F27D6D", badgeText: "₹" },
];

/**
 * Ref 98, 99, 100, 101 — Warm Cream Explainer Canvas with Numbered Step Badges,
 * Coral/Blue Map Cards, Color-Head Politician Silhouettes & Legend Footer.
 * mode: "map_dots" | "multi_state" | "cabinet_table" | "seat_parade"
 */
export const VoxCreamStateFigures: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mode = String(props.mode ?? "multi_state"); // "map_dots" | "multi_state" | "cabinet_table" | "seat_parade"
  const activeStep = Number(props.activeStep ?? 1);
  const title = String(props.title ?? "");
  const subtitle = String(props.subtitle ?? "");
  const centerTag = String(props.centerTag ?? "STATE COMPARISON");
  const bottomAlert = String(props.bottomAlert ?? "Loses up to 6 seats");
  const legendA = String(props.legendA ?? "Overrepresented • 18 Lakh / Seat");
  const legendB = String(props.legendB ?? "Underrepresented • 30 Lakh / Seat");

  const rawStates = Array.isArray(props.states) ? (props.states as StateChip[]) : DEFAULT_STATES;
  const states = rawStates.length > 0 ? rawStates.slice(0, 3) : DEFAULT_STATES;

  const enterIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  const renderFigure = (headColor: string, idx: number, height = 140) => {
    const fIn = spring({
      frame: Math.max(0, frame - (4 + idx * 3)),
      fps,
      config: { damping: 13, stiffness: 145 },
    });
    return (
      <svg
        key={idx}
        width={Math.round(height * 0.45)}
        height={height}
        viewBox="0 0 60 130"
        style={{
          opacity: fIn,
          transform: `translateY(${interpolate(fIn, [0, 1], [32, 0])}px)`,
        }}
      >
        <defs>
          <linearGradient id={`figHead-${idx}-${headColor.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={headColor} />
            <stop offset="55%" stopColor="#3F3F46" />
          </linearGradient>
        </defs>
        <circle cx="30" cy="18" r="11" fill={headColor} />
        <path
          d="M 12 48 C 14 34, 20 30, 30 30 C 40 30, 46 34, 48 48 L 50 78 L 10 78 Z"
          fill={`url(#figHead-${idx}-${headColor.replace("#", "")})`}
        />
        <rect x="18" y="78" width="10" height="46" rx="4" fill="#D6D3D1" />
        <rect x="32" y="78" width="10" height="46" rx="4" fill="#D6D3D1" />
      </svg>
    );
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FAF6EA",
        backgroundImage:
          "linear-gradient(rgba(17,19,24,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(17,19,24,0.05) 1px, transparent 1px)",
        backgroundSize: "72px 72px",
        color: "#111318",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 40px 96px" : "48px 72px",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      {/* Top Step Pills & Title */}
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {(mode === "multi_state" || mode === "cabinet_table") && (
          <div style={{ display: "flex", gap: 14 }}>
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  backgroundColor: n === activeStep ? "#111318" : "#D4D4D8",
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 26,
                  fontWeight: 900,
                }}
              >
                {n}
              </div>
            ))}
          </div>
        )}

        {title ? (
          <div style={{ textAlign: "center", opacity: enterIn }}>
            <div style={{ fontSize: isVertical ? 42 : 44, fontWeight: 900, lineHeight: 1.24 }}>{title}</div>
            {subtitle ? (
              <div style={{ marginTop: 10, fontSize: 26, fontWeight: 700, color: "#44403C", lineHeight: 1.24 }}>
                {subtitle}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Center Stage by Mode */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {mode === "cabinet_table" ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
            <div
              style={{
                width: isVertical ? 680 : 620,
                height: isVertical ? 220 : 240,
                borderRadius: 28,
                background: "linear-gradient(135deg, #EC6F5E, #D9534F)",
                boxShadow: "0 20px 45px rgba(220,38,38,0.22)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                fontSize: 40,
                fontWeight: 900,
                opacity: enterIn,
              }}
            >
              {centerTag}
            </div>
            <div style={{ display: "flex", gap: 36 }}>
              {["#EC6F5E", "#38BDF8", "#EC6F5E"].map((col, idx) => (
                <div
                  key={idx}
                  style={{
                    width: 110,
                    height: 110,
                    borderRadius: "50%",
                    backgroundColor: "#27272A",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                  }}
                >
                  {renderFigure(col, idx, 100)}
                </div>
              ))}
            </div>
          </div>
        ) : mode === "seat_parade" ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28, width: "100%" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 28, flexWrap: "wrap" }}>
              {[0, 1, 2].map((i) => renderFigure(["#F97316", "#0EA5E9", "#22C55E"][i % 3], i, 150))}
              <div
                style={{
                  border: "3px solid #A8A29E",
                  backgroundColor: "#FFFFFF",
                  padding: "28px 42px",
                  borderRadius: 12,
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 34, fontWeight: 900, lineHeight: 1.24 }}>{centerTag}</div>
                <div style={{ marginTop: 14, fontSize: 36, fontWeight: 900, color: "#EA580C", lineHeight: 1.24 }}>
                  {bottomAlert}
                </div>
              </div>
              {[3, 4, 5].map((i) => renderFigure(["#0EA5E9", "#22C55E", "#F97316"][i % 3], i, 150))}
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: isVertical ? "column" : "row",
              justifyContent: "center",
              alignItems: "center",
              gap: isVertical ? 28 : 48,
              width: "100%",
            }}
          >
            {states.map((st, idx) => {
              const sIn = spring({ frame: Math.max(0, frame - idx * 5), fps, config: { damping: 14, stiffness: 125 } });
              return (
                <div
                  key={idx}
                  style={{
                    backgroundColor: st.color ?? "#F27D6D",
                    border: "3px solid #18181B",
                    borderRadius: 24,
                    padding: isVertical ? "24px 30px" : "28px 34px",
                    minWidth: isVertical ? 660 : 320,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 20,
                    opacity: sIn,
                    transform: `translateY(${interpolate(sIn, [0, 1], [35, 0])}px)`,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: "#111318", lineHeight: 1.24 }}>{st.name}</div>
                    {st.badgeText ? (
                      <div
                        style={{
                          marginTop: 10,
                          width: 52,
                          height: 52,
                          borderRadius: "50%",
                          backgroundColor: "#22C55E",
                          color: "#FFFFFF",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 28,
                          fontWeight: 900,
                        }}
                      >
                        {st.badgeText}
                      </div>
                    ) : null}
                  </div>
                  {renderFigure(["#38BDF8", "#F97316", "#22C55E"][idx % 3], idx, 130)}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Legend Bar */}
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          justifyContent: "space-between",
          gap: 14,
          fontSize: 20,
          fontWeight: 800,
          color: "#27272A",
          lineHeight: 1.26,
        }}
      >
        <span style={{ color: "#EA580C" }}>● {legendA}</span>
        <span style={{ color: "#0284C7" }}>● {legendB}</span>
      </div>
    </AbsoluteFill>
  );
};
