import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 22 & Ref 23 — Iman Gadzhi 3D Perspective Stage (2 Modes):
 *   - mode: "pillars"       -> 3D receding red perspective grid floor + 3 glowing spotlight rings + floating frosted cards
 *   - mode: "stack_compare" -> Dark grid + two 3D isometric stacked paper/block towers (e.g. "15 pages of gold" vs "300 pages of fluff")
 * Works natively in both 16:9 Long-Form and 9:16 Shorts.
 */
export const Iman3DPerspectiveStage: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mode = String(props.mode ?? "pillars"); // "pillars" | "stack_compare"
  const title = String(props.title ?? "");

  if (mode === "stack_compare") {
    const leftLabel = String(props.leftLabel ?? "15 పేజీల అసలు నిజం");
    const rightLabel = String(props.rightLabel ?? "300 పేజీల చెత్త");
    const leftCount = Math.max(2, Math.min(8, Number(props.leftCount ?? 3)));
    const rightCount = Math.max(4, Math.min(12, Number(props.rightCount ?? 9)));
    const accent = String(props.accent ?? "#2563EB");

    const titleIn = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });

    const renderStack = (count: number, label: string, delayStart: number, isHighlight: boolean) => (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
        <div
          style={{
            position: "relative",
            width: isVertical ? 340 : 380,
            height: isVertical ? 360 : 420,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
          }}
        >
          {/* Glowing Base Plate */}
          <div
            style={{
              position: "absolute",
              bottom: 0,
              width: "92%",
              height: 76,
              background: isHighlight ? `linear-gradient(135deg, #3B82F6, ${accent})` : "#1E293B",
              transform: "perspective(500px) rotateX(62deg)",
              boxShadow: isHighlight ? `0 0 50px ${accent}` : "0 18px 40px rgba(0,0,0,0.7)",
              borderRadius: 12,
            }}
          />

          {/* Stacked 3D Floating Pages */}
          {Array.from({ length: count }, (_, idx) => {
            const sheetIn = spring({
              frame: Math.max(0, frame - delayStart - idx * 3),
              fps,
              config: { damping: 14, stiffness: 140 },
            });
            return (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  bottom: 34 + idx * 28,
                  width: "76%",
                  height: 62,
                  background: "linear-gradient(135deg, #F8FAFC 0%, #CBD5E1 100%)",
                  borderRadius: 8,
                  transform: `perspective(500px) rotateX(62deg) translateY(${interpolate(sheetIn, [0, 1], [-120, 0])}px)`,
                  opacity: sheetIn,
                  boxShadow: "0 8px 18px rgba(0,0,0,0.35)",
                }}
              />
            );
          })}
        </div>

        <div
          style={{
            fontSize: isVertical ? 34 : 36,
            lineHeight: 1.28,
            fontWeight: 900,
            color: isHighlight ? "#60A5FA" : "#E2E8F0",
            textAlign: "center",
            maxWidth: 420,
          }}
        >
          {label}
        </div>
      </div>
    );

    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#06070B",
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          fontFamily: theme.fontFamily,
          overflow: "hidden",
        }}
      >
        {title ? (
          <div
            style={{
              position: "absolute",
              top: isVertical ? 120 : 58,
              left: 56,
              right: 56,
              textAlign: "center",
              opacity: titleIn,
            }}
          >
            <h2 style={{ margin: 0, fontSize: isVertical ? 54 : 52, lineHeight: 1.24, fontWeight: 900, color: "#FFFFFF" }}>
              {title}
            </h2>
          </div>
        ) : null}

        <div
          style={{
            position: "absolute",
            inset: isVertical ? "280px 44px 180px" : "200px 140px 80px",
            display: "flex",
            flexDirection: isVertical ? "column" : "row",
            justifyContent: "space-around",
            alignItems: "center",
            gap: 44,
          }}
        >
          {renderStack(leftCount, leftLabel, 4, true)}
          {renderStack(rightCount, rightLabel, 14, false)}
        </div>
      </AbsoluteFill>
    );
  }

  // Mode: "pillars" — 3D Crimson Perspective Grid Floor + Glowing Spotlight Rings + Floating Glass Cards
  const pillars = Array.isArray(props.pillars)
    ? (props.pillars as string[])
    : ["ఒత్తిడి", "భయం", "నిజం"];

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #B91C1C 0%, #5B0F13 48%, #160405 100%)",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Distant Architectural Skyline Silhouette */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: isVertical ? "32%" : "30%",
          height: isVertical ? 540 : 420,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-around",
          opacity: 0.35,
          pointerEvents: "none",
        }}
      >
        {[280, 420, 320, 490, 360, 440, 260].map((h, i) => (
          <div key={i} style={{ width: "12%", height: h, backgroundColor: "#3B070B" }} />
        ))}
      </div>

      {/* 3D Receding Perspective Grid Floor */}
      <div
        style={{
          position: "absolute",
          left: "-30%",
          right: "-30%",
          bottom: "-12%",
          height: "46%",
          backgroundImage:
            "linear-gradient(rgba(248,113,113,0.45) 2px, transparent 2px), linear-gradient(90deg, rgba(248,113,113,0.45) 2px, transparent 2px)",
          backgroundSize: "72px 72px",
          transform: "perspective(520px) rotateX(68deg)",
          transformOrigin: "bottom center",
        }}
      />

      {title ? (
        <div
          style={{
            position: "absolute",
            top: isVertical ? 120 : 54,
            left: 56,
            right: 56,
            textAlign: "center",
            zIndex: 14,
          }}
        >
          <h2 style={{ margin: 0, fontSize: isVertical ? 54 : 52, lineHeight: 1.24, fontWeight: 900, color: "#FFFFFF" }}>
            {title}
          </h2>
        </div>
      ) : null}

      {/* 3 Floating Glass Cards + Glowing Floor Spotlight Rings */}
      <div
        style={{
          position: "absolute",
          inset: isVertical ? "300px 56px 240px" : "240px 100px 120px",
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          justifyContent: "space-around",
          alignItems: "center",
          gap: 38,
          zIndex: 10,
        }}
      >
        {pillars.slice(0, 3).map((label, idx) => {
          const pop = spring({
            frame: Math.max(0, frame - idx * 10),
            fps,
            config: { damping: 13, stiffness: 135 },
          });
          return (
            <div
              key={idx}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 26,
                opacity: pop,
                transform: `translateY(${interpolate(pop, [0, 1], [60, 0])}px)`,
              }}
            >
              <div
                style={{
                  backgroundColor: "rgba(255,255,255,0.22)",
                  border: "2px solid rgba(255,255,255,0.45)",
                  borderRadius: 22,
                  padding: isVertical ? "32px 54px" : "42px 56px",
                  minWidth: isVertical ? 580 : 380,
                  textAlign: "center",
                  fontSize: isVertical ? 44 : 42,
                  lineHeight: 1.24,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
                }}
              >
                {label}
              </div>

              {/* Glowing Red Floor Spotlight Disc */}
              <div
                style={{
                  width: isVertical ? 320 : 280,
                  height: 54,
                  borderRadius: "50%",
                  backgroundColor: "rgba(239, 68, 68, 0.55)",
                  border: "4px solid #FCA5A5",
                  boxShadow: "0 0 42px #EF4444",
                }}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
