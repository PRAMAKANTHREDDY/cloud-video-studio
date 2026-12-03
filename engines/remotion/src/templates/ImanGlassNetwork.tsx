import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface GlassNode {
  label: string;
  sublabel?: string;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 14 — Frosted Glass Floating UI Network + Horizontal Light Beam + Spinning Vector Gears:
 * Ideal for tech/AI workflows, multi-person networks, conspiracies, and behind-the-scenes systems.
 */
export const ImanGlassNetwork: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headline = String(props.headline ?? "సిస్టమ్ నెట్‌వర్క్");
  const beamColor = String(props.beamColor ?? "#F59E0B");
  const gearAccent = String(props.gearAccent ?? "#14B8A6");
  const nodes = (Array.isArray(props.nodes)
    ? props.nodes
    : [
        { label: "నోడ్ 1", sublabel: "ఇన్‌పుట్" },
        { label: "నోడ్ 2", sublabel: "ప్రాసెస్" },
        { label: "నోడ్ 3", sublabel: "వెరిఫికేషన్" },
        { label: "నోడ్ 4", sublabel: "అవుట్‌పుట్" },
      ]) as GlassNode[];

  const gearAngle = interpolate(frame, [0, durationInFrames], [0, 180]);
  const titleIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 45%, #1B1926 0%, #09090D 75%)",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Floating Frosted Glass Profile / System Cards */}
      <div
        style={{
          position: "absolute",
          inset: isVertical ? "220px 52px 540px" : "110px 130px 300px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: isVertical ? 32 : 48,
          alignContent: "center",
          zIndex: 6,
        }}
      >
        {nodes.slice(0, 4).map((node, idx) => {
          const pop = spring({
            frame: Math.max(0, frame - idx * 8),
            fps,
            config: { damping: 14, stiffness: 130 },
          });
          const floatY = Math.sin((frame + idx * 14) * 0.08) * 8;
          return (
            <div
              key={idx}
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: "2px solid rgba(255, 255, 255, 0.32)",
                borderRadius: 24,
                padding: isVertical ? "32px 24px" : "34px 28px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 16,
                boxShadow: "0 20px 55px rgba(0,0,0,0.45)",
                transform: `translateY(${interpolate(pop, [0, 1], [40, 0]) + floatY}px) scale(${pop})`,
                opacity: pop,
              }}
            >
              <div
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: "50%",
                  border: "3px solid rgba(255,255,255,0.65)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "rgba(255,255,255,0.12)",
                }}
              >
                <svg width="46" height="46" viewBox="0 0 40 40">
                  <circle cx="20" cy="14" r="7" fill="#FFFFFF" />
                  <path d="M 8 34 C 8 25, 32 25, 32 34" fill="#FFFFFF" />
                </svg>
              </div>
              <div style={{ fontSize: isVertical ? 32 : 30, lineHeight: 1.24, fontWeight: 900, color: "#FFFFFF", textAlign: "center" }}>
                {node.label}
              </div>
              {node.sublabel ? (
                <div style={{ fontSize: 22, fontWeight: 700, color: "#CBD5E1", textAlign: "center" }}>
                  {node.sublabel}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Glowing Horizontal Laser Beam + Spinning Interlocking Gears + Headline */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: isVertical ? 260 : 96,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
          zIndex: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
            padding: "0 48px",
            opacity: titleIn,
          }}
        >
          <svg
            width="84"
            height="84"
            viewBox="0 0 100 100"
            style={{ transform: `rotate(${gearAngle}deg)`, flexShrink: 0 }}
          >
            <circle cx="50" cy="50" r="24" fill="none" stroke="#F8FAFC" strokeWidth="14" strokeDasharray="16 10" />
            <circle cx="50" cy="50" r="10" fill="#F8FAFC" />
          </svg>

          <h2
            style={{
              margin: 0,
              fontSize: isVertical ? 54 : 64,
              lineHeight: 1.24,
              fontWeight: 900,
              color: "#FFFFFF",
              textAlign: "center",
              textShadow: `0 0 32px ${beamColor}88`,
            }}
          >
            {headline}
          </h2>

          <svg
            width="84"
            height="84"
            viewBox="0 0 100 100"
            style={{ transform: `rotate(${-gearAngle}deg)`, flexShrink: 0 }}
          >
            <circle cx="50" cy="50" r="24" fill="none" stroke={gearAccent} strokeWidth="14" strokeDasharray="16 10" />
            <circle cx="50" cy="50" r="10" fill={gearAccent} />
          </svg>
        </div>

        {/* Glowing Horizontal Light Beam */}
        <div
          style={{
            width: "92%",
            height: 6,
            borderRadius: 99,
            background: `linear-gradient(90deg, transparent, ${beamColor}, #FFFFFF, ${beamColor}, transparent)`,
            boxShadow: `0 0 32px ${beamColor}, 0 0 64px ${beamColor}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
