import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_LINES = [
  "> ACCESSING SECTOR 04 TELEMETRY...",
  "> LIFE SUPPORT: NOMINAL",
  "> ANOMALY DETECTED IN ORBITAL RING",
];

/**
 * Ref 80 — Retro-Futuristic Alien/Blade-Runner Amber Phosphor Console.
 */
export const SciAmberMainframe: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();

  const header = String(props.header ?? "MU-TH-UR 6000 // MAINFRAME_09 TERMINAL");
  const rawLines = Array.isArray(props.lines) ? (props.lines as string[]) : DEFAULT_LINES;
  const lines = rawLines.length > 0 ? rawLines.slice(0, 4) : DEFAULT_LINES;

  const totalChars = lines.join("\n").length;
  const shownChars = Math.min(totalChars, Math.floor(frame * 2.8) + 8);
  const showCursor = Math.floor(frame / 8) % 2 === 0;

  let remaining = shownChars;
  const renderedLines = lines.map((line) => {
    const slice = line.slice(0, Math.max(0, remaining));
    remaining -= line.length;
    return slice;
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0D0802",
        color: "#F59E0B",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 36px 96px" : "56px 72px",
        overflow: "hidden",
      }}
    >
      {/* Amber CRT Scanlines */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.36) 0px, rgba(0,0,0,0.36) 2px, transparent 2px, transparent 5px)",
        }}
      />

      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          border: "4px solid #F59E0B",
          backgroundColor: "rgba(245, 158, 11, 0.05)",
          padding: isVertical ? "36px 28px" : "44px 52px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          fontFamily: `'Courier New', ${theme.fontFamily ?? "monospace"}`,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 26 : 28,
            fontWeight: 900,
            borderBottom: "3px solid #F59E0B",
            paddingBottom: 16,
            lineHeight: 1.24,
          }}
        >
          {header}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          {renderedLines.map((txt, idx) => (
            <div
              key={idx}
              style={{
                fontSize: isVertical ? 32 : 36,
                fontWeight: 900,
                lineHeight: 1.38,
              }}
            >
              {txt}
              {idx === renderedLines.length - 1 && showCursor ? " █" : ""}
            </div>
          ))}
        </div>

        <div
          style={{
            height: 28,
            background: "repeating-linear-gradient(-45deg, #F59E0B 0 20px, #0D0802 20px 40px)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
