import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 66 — Official Gazette / G.O. Bill Amendment Clause.
 */
export const PolPolicyGazette: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const gazetteTag = String(props.gazetteTag ?? "OFFICIAL GAZETTE NOTIFICATION");
  const billTitle = String(props.billTitle ?? "G.O. NO. 46 • BILL AMENDMENT");
  const stampText = String(props.stampText ?? "ENACTED");
  const oldClause = String(props.oldClause ?? "Clause 4(A): Old threshold capped at 10% without public audit.");
  const newClause = String(props.newClause ?? "Clause 4(B) AMENDED: Mandatory open disclosure & 25% allocation enacted.");

  const sheetIn = spring({ frame, fps, config: { damping: 15, stiffness: 115 } });
  const strikeW = interpolate(frame, [10, 24], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const newIn = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 14, stiffness: 125 } });
  const stampIn = spring({ frame: Math.max(0, frame - 22), fps, config: { damping: 10, stiffness: 185 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#1C1917",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "128px 36px 96px" : "56px 96px",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: isVertical ? 960 : 1240,
          backgroundColor: "#F7F1E1",
          color: "#1C1917",
          borderRadius: 10,
          padding: isVertical ? "44px 36px" : "48px 64px",
          borderTop: "16px solid #1E3A8A",
          boxShadow: "0 32px 90px rgba(0,0,0,0.7)",
          display: "flex",
          flexDirection: "column",
          gap: 32,
          opacity: sheetIn,
          transform: `translateY(${interpolate(sheetIn, [0, 1], [60, 0])}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: isVertical ? "column" : "row",
            justifyContent: "space-between",
            alignItems: isVertical ? "flex-start" : "center",
            gap: 20,
            borderBottom: "3px solid #1C1917",
            paddingBottom: 22,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: 2, color: "#1E3A8A", lineHeight: 1.24 }}>
              {gazetteTag}
            </div>
            <div style={{ fontSize: isVertical ? 36 : 42, fontWeight: 900, lineHeight: 1.24 }}>{billTitle}</div>
          </div>

          <div
            style={{
              border: "3.5px solid #15803D",
              color: "#15803D",
              padding: "8px 22px",
              borderRadius: 8,
              fontSize: 24,
              fontWeight: 900,
              lineHeight: 1.24,
              transform: `scale(${interpolate(stampIn, [0, 1], [1.5, 1])})`,
              opacity: stampIn,
              flexShrink: 0,
            }}
          >
            {stampText}
          </div>
        </div>

        {/* Old struck-through clause */}
        <div style={{ position: "relative", fontSize: isVertical ? 28 : 30, fontWeight: 700, lineHeight: 1.45, color: "#57534E" }}>
          <span>{oldClause}</span>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: "52%",
              height: 5,
              width: `${strikeW}%`,
              backgroundColor: "#DC2626",
            }}
          />
        </div>

        {/* Amended Highlight Clause */}
        <div
          style={{
            backgroundColor: "#DCFCE7",
            borderLeft: "9px solid #16A34A",
            padding: "26px 32px",
            fontSize: isVertical ? 32 : 34,
            fontWeight: 900,
            lineHeight: 1.34,
            color: "#14532D",
            opacity: newIn,
            transform: `translateY(${interpolate(newIn, [0, 1], [24, 0])}px)`,
          }}
        >
          {newClause}
        </div>
      </div>
    </AbsoluteFill>
  );
};
