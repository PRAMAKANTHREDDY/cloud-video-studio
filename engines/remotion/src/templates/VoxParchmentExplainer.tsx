import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface StepItem {
  num: string;
  label: string;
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

/**
 * Ref 31, 32, 33, 34 — Illustrated Vintage Parchment Visual-Explainer Board:
 *  - Aged warm parchment paper (#F2E7D1) with tactile paper grain
 *  - Hand-painted terracotta (#A43924) & deep slate teal (#244B5A) brush section banners
 *  - Central illustrated/cutout diagram or historical artwork
 *  - Sequentially animated numbered step flow (1 -> 2 -> 3 -> 4) & key impact takeaways
 * Built for ancient history (Maurya Empire, Printing Press) and "How X Works" explainers in 16:9 and 9:16.
 */
export const VoxParchmentExplainer: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "మౌర్య సామ్రాజ్యం");
  const subtitle = String(props.subtitle ?? "ఎలా పనిచేసింది?");
  const heroImage = resolveAsset(props.heroImage);
  const stepsTitle = String(props.stepsTitle ?? "ఎలా జరిగింది?");
  const steps = (Array.isArray(props.steps)
    ? props.steps
    : [
        { num: "1", label: "బలమైన వ్యూహం" },
        { num: "2", label: "సైనిక నిర్మాణం" },
        { num: "3", label: "ఏకీకృత పాలన" },
        { num: "4", label: "వాణిజ్య విస్తరణ" },
      ]) as StepItem[];

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const heroIn = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15, stiffness: 110 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F2E7D1",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Aged Parchment Speckle + Soft Warm Edge */}
      <AbsoluteFill
        style={{
          opacity: 0.16,
          backgroundImage: "radial-gradient(#5C4830 1.1px, transparent 1.1px)",
          backgroundSize: "16px 16px",
        }}
      />
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 62%, rgba(92,68,40,0.24) 100%)",
        }}
      />

      {/* Responsive Board Grid */}
      <div
        style={{
          position: "absolute",
          inset: isVertical ? "105px 48px 160px" : "56px 76px 56px",
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          gap: isVertical ? 34 : 52,
          alignItems: "stretch",
        }}
      >
        {/* Left / Top Column: Painted Brush Title + Illustrated Hero */}
        <div
          style={{
            flex: isVertical ? "0 0 auto" : 1.05,
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <div style={{ opacity: headerIn, transform: `translateY(${interpolate(headerIn, [0, 1], [-24, 0])}px)` }}>
            <div
              style={{
                display: "inline-block",
                backgroundColor: "#A43924",
                color: "#FAF6EC",
                padding: "14px 32px",
                clipPath: "polygon(0% 4%, 100% 0%, 98% 95%, 2% 100%)",
                fontSize: isVertical ? 48 : 50,
                lineHeight: 1.24,
                fontWeight: 900,
                boxShadow: "0 12px 28px rgba(164,57,36,0.24)",
              }}
            >
              {title}
            </div>
            <div
              style={{
                marginTop: 14,
                display: "inline-block",
                backgroundColor: "#EAB308",
                color: "#1B1917",
                padding: "8px 24px",
                fontSize: isVertical ? 30 : 28,
                lineHeight: 1.24,
                fontWeight: 900,
              }}
            >
              {subtitle}
            </div>
          </div>

          <div
            style={{
              flex: 1,
              minHeight: isVertical ? 540 : 480,
              borderRadius: 14,
              border: "4px solid #244B5A",
              backgroundColor: "#E7DAC0",
              overflow: "hidden",
              boxShadow: "0 20px 45px rgba(0,0,0,0.16)",
              transform: `scale(${heroIn})`,
              opacity: heroIn,
            }}
          >
            {heroImage ? (
              <Img
                src={heroImage}
                style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(18%) contrast(1.08)" }}
              />
            ) : null}
          </div>
        </div>

        {/* Right / Bottom Column: Slate-Teal Brush Banner + Numbered Step Flow */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 24,
          }}
        >
          <div
            style={{
              alignSelf: "flex-start",
              backgroundColor: "#244B5A",
              color: "#FAF6EC",
              padding: "12px 28px",
              clipPath: "polygon(1% 0%, 100% 4%, 98% 98%, 0% 94%)",
              fontSize: isVertical ? 34 : 32,
              lineHeight: 1.24,
              fontWeight: 900,
            }}
          >
            {stepsTitle}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {steps.slice(0, 4).map((st, idx) => {
              const pop = spring({
                frame: Math.max(0, frame - 14 - idx * 10),
                fps,
                config: { damping: 14, stiffness: 130 },
              });
              const dotColors = ["#244B5A", "#A43924", "#B45309", "#15803D"];
              return (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 22,
                    backgroundColor: "rgba(255,252,245,0.75)",
                    borderLeft: `8px solid ${dotColors[idx % dotColors.length]}`,
                    padding: "20px 26px",
                    boxShadow: "0 10px 24px rgba(0,0,0,0.08)",
                    opacity: pop,
                    transform: `translateX(${interpolate(pop, [0, 1], [60, 0])}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: "50%",
                      backgroundColor: dotColors[idx % dotColors.length],
                      color: "#FAF6EC",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 30,
                      fontWeight: 900,
                      flexShrink: 0,
                    }}
                  >
                    {st.num}
                  </div>
                  <div style={{ fontSize: isVertical ? 34 : 32, lineHeight: 1.3, fontWeight: 900, color: "#1C1917" }}>
                    {st.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
