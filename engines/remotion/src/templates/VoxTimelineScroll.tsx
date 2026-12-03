import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface TimelineBeat {
  year: string;
  label: string;
  image?: string;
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
 * Ref 05 & Ref 09 — Chronological Archival Ink Timeline with Popping Polaroid Cutouts.
 * Built for BOTH 16:9 Long-Form Documentaries (horizontal flow) and 9:16 Shorts (vertical flow).
 */
export const VoxTimelineScroll: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "కేసు టైమ్‌లైన్");
  const items = (Array.isArray(props.items) ? props.items : []) as TimelineBeat[];
  const trackDraw = interpolate(frame, [4, 48], [1600, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EDE6D8",
        backgroundImage:
          "linear-gradient(rgba(17,19,24,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(17,19,24,0.06) 1px, transparent 1px)",
        backgroundSize: "52px 52px",
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Top Editorial Header */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 105 : 48,
          left: 56,
          right: 56,
          textAlign: "center",
          zIndex: 12,
        }}
      >
        <span
          style={{
            display: "inline-block",
            backgroundColor: "#111318",
            color: "#F5C518",
            padding: "12px 32px",
            fontSize: isVertical ? 36 : 32,
            lineHeight: 1.25,
            fontWeight: 900,
            boxShadow: "8px 8px 0px #DC2626",
          }}
        >
          {title}
        </span>
      </div>

      {/* Animated Ink Track */}
      <svg
        width={isVertical ? 1080 : 1920}
        height={isVertical ? 1920 : 1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {isVertical ? (
          <line
            x1="150"
            y1="270"
            x2="150"
            y2="1680"
            stroke="#111318"
            strokeWidth="8"
            strokeDasharray="1600"
            strokeDashoffset={trackDraw}
          />
        ) : (
          <line
            x1="120"
            y1="540"
            x2="1800"
            y2="540"
            stroke="#111318"
            strokeWidth="8"
            strokeDasharray="1600"
            strokeDashoffset={trackDraw}
          />
        )}
      </svg>

      {/* Popping Milestone Cards */}
      <div
        style={{
          position: "absolute",
          inset: isVertical ? "250px 56px 170px 108px" : "210px 100px 120px",
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          justifyContent: "space-between",
          alignItems: isVertical ? "stretch" : "center",
          gap: isVertical ? 28 : 34,
        }}
      >
        {items.slice(0, 4).map((item, idx) => {
          const enter = spring({
            frame: Math.max(0, frame - idx * 14),
            fps,
            config: { damping: 13, stiffness: 135 },
          });
          const imgSrc = resolveAsset(item.image);
          const isLast = idx === Math.min(items.length, 4) - 1;

          return (
            <div
              key={idx}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: isVertical ? "row" : "column",
                alignItems: "center",
                gap: 24,
                opacity: enter,
                transform: `scale(${interpolate(enter, [0, 1], [0.85, 1])})`,
              }}
            >
              {/* Glowing Milestone Dot */}
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  backgroundColor: isLast ? "#DC2626" : "#F5C518",
                  border: "6px solid #111318",
                  flexShrink: 0,
                  marginLeft: isVertical ? 25 : 0,
                }}
              />

              {/* Polaroid Card */}
              <div
                style={{
                  flex: 1,
                  width: "100%",
                  backgroundColor: "#FAF6EC",
                  padding: "20px 24px",
                  boxShadow: "0 18px 45px rgba(0,0,0,0.18), 6px 6px 0px #111318",
                  display: "flex",
                  flexDirection: isVertical ? "row" : "column",
                  alignItems: "center",
                  gap: 20,
                }}
              >
                {imgSrc ? (
                  <div
                    style={{
                      width: isVertical ? 175 : "100%",
                      height: isVertical ? 175 : 220,
                      flexShrink: 0,
                      overflow: "hidden",
                      border: "3px solid #111318",
                    }}
                  >
                    <Img
                      src={imgSrc}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        filter: isLast ? "contrast(1.12)" : "grayscale(100%) contrast(1.18)",
                      }}
                    />
                  </div>
                ) : null}

                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                  <span
                    style={{
                      alignSelf: "flex-start",
                      backgroundColor: isLast ? "#DC2626" : "#F5C518",
                      color: isLast ? "#FFFFFF" : "#111318",
                      padding: "4px 16px",
                      fontSize: 28,
                      lineHeight: 1.2,
                      fontWeight: 900,
                    }}
                  >
                    {item.year}
                  </span>
                  <div style={{ fontSize: isVertical ? 30 : 28, lineHeight: 1.3, fontWeight: 900, color: "#111318" }}>
                    {item.label}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
