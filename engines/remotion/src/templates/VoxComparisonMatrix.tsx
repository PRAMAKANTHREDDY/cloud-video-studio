import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface MatrixRow {
  category: string;
  colA: string;
  colB: string;
  colAColor?: string;
  colBColor?: string;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 19 — Vox Hand-Drawn Red-Ruled Comparison Matrix Grid (3 rows x 2 columns).
 * Ideal for crisp side-by-side institutional, historical, or forensic breakdowns in both 16:9 and 9:16.
 */
export const VoxComparisonMatrix: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "పోలిక పట్టిక");
  const colATitle = String(props.colATitle ?? "పాత వాదన");
  const colBTitle = String(props.colBTitle ?? "అసలు నిజం");
  const rows = (Array.isArray(props.rows)
    ? props.rows
    : [
        { category: "ఆధారం", colA: "కాలిపోయిన కారు", colB: "0% ఊపిరితిత్తుల మసి" },
        { category: "గుర్తింపు", colA: "సుకుమార కురుప్", colB: "చాకో చెప్పు మ్యాచ్" },
        { category: "ఫలితం", colA: "ప్రమాదం అనుకుండ్రు", colB: "ముందే హత్య!" },
      ]) as MatrixRow[];

  const headerSpring = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#E4E1D8",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Subtle Paper Grain */}
      <AbsoluteFill
        style={{
          opacity: 0.12,
          backgroundImage: "radial-gradient(#1E293B 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      {/* Top Title */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 120 : 52,
          left: 56,
          right: 56,
          textAlign: "center",
          opacity: headerSpring,
        }}
      >
        <span
          style={{
            display: "inline-block",
            backgroundColor: "#1E3A5F",
            color: "#F8FAFC",
            padding: "12px 34px",
            borderRadius: 999,
            fontSize: isVertical ? 36 : 34,
            lineHeight: 1.25,
            fontWeight: 900,
          }}
        >
          {title}
        </span>
      </div>

      {/* Red-Ruled Matrix Table */}
      <div
        style={{
          position: "absolute",
          inset: isVertical ? "270px 44px 200px" : "180px 150px 90px",
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        {/* Column Header Row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isVertical ? "220px 1fr 1fr" : "300px 1fr 1fr",
            gap: 18,
            alignItems: "center",
          }}
        >
          <div />
          <div
            style={{
              backgroundColor: "#1E3A5F",
              color: "#FFFFFF",
              borderRadius: 999,
              padding: "18px 24px",
              textAlign: "center",
              fontSize: isVertical ? 30 : 32,
              lineHeight: 1.24,
              fontWeight: 900,
              transform: `scale(${headerSpring})`,
            }}
          >
            {colATitle}
          </div>
          <div
            style={{
              backgroundColor: "#B91C1C",
              color: "#FFFFFF",
              borderRadius: 999,
              padding: "18px 24px",
              textAlign: "center",
              fontSize: isVertical ? 30 : 32,
              lineHeight: 1.24,
              fontWeight: 900,
              transform: `scale(${headerSpring})`,
            }}
          >
            {colBTitle}
          </div>
        </div>

        {/* Matrix Body Rows */}
        {rows.slice(0, 3).map((row, idx) => {
          const rowIn = spring({
            frame: Math.max(0, frame - 10 - idx * 12),
            fps,
            config: { damping: 14, stiffness: 130 },
          });
          return (
            <div
              key={idx}
              style={{
                flex: 1,
                display: "grid",
                gridTemplateColumns: isVertical ? "220px 1fr 1fr" : "300px 1fr 1fr",
                gap: 18,
                alignItems: "stretch",
                opacity: rowIn,
                transform: `translateY(${interpolate(rowIn, [0, 1], [36, 0])}px)`,
              }}
            >
              {/* Left Navy Category Pill */}
              <div
                style={{
                  backgroundColor: "#1E3A5F",
                  color: "#F5C518",
                  borderRadius: 28,
                  padding: "20px 16px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  fontSize: isVertical ? 28 : 30,
                  lineHeight: 1.26,
                  fontWeight: 900,
                }}
              >
                {row.category}
              </div>

              {/* Cell A (Crimson Ruled Box) */}
              <div
                style={{
                  border: "4px solid #C84B3B",
                  backgroundColor: "rgba(255,255,255,0.45)",
                  padding: "24px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  fontSize: isVertical ? 30 : 32,
                  lineHeight: 1.3,
                  fontWeight: 800,
                  color: row.colAColor ?? "#1E293B",
                }}
              >
                {row.colA}
              </div>

              {/* Cell B (Crimson Ruled Box Highlighted) */}
              <div
                style={{
                  border: "4px solid #C84B3B",
                  backgroundColor: "rgba(250,204,21,0.22)",
                  padding: "24px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  fontSize: isVertical ? 30 : 32,
                  lineHeight: 1.3,
                  fontWeight: 900,
                  color: row.colBColor ?? "#991B1B",
                }}
              >
                {row.colB}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
