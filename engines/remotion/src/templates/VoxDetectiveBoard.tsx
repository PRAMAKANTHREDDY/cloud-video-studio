import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface BoardNode {
  image?: string;
  label: string;
  sublabel?: string;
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
 * Johnny Harris / Vox Corkboard Red-String Evidence Web:
 * Pins 3 polaroid evidence cards sequentially onto a dark textured investigation board
 * and animates crimson investigation yarn strings connecting them frame-by-frame.
 */
export const VoxDetectiveBoard: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "ఇన్వెస్టిగేషన్ బోర్డ్ • 1984");
  const bgImg = resolveAsset(props.backgroundImage);
  const nodes = (Array.isArray(props.nodes) ? props.nodes : []) as BoardNode[];

  const string1 = interpolate(frame, [16, 36], [500, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const string2 = interpolate(frame, [38, 58], [500, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Vertical 3-node zigzag coordinates (1080x1920)
  const positions = isVertical
    ? [
        { x: 90, y: 270, rot: -3.2 },
        { x: 470, y: 690, rot: 2.8 },
        { x: 130, y: 1090, rot: -2.0 },
      ]
    : [
        { x: 120, y: 260, rot: -2.5 },
        { x: 740, y: 290, rot: 2.0 },
        { x: 1340, y: 260, rot: -1.8 },
      ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#14100C", fontFamily: theme.fontFamily, overflow: "hidden" }}>
      {bgImg ? (
        <AbsoluteFill style={{ opacity: 0.3 }}>
          <Img src={bgImg} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(3px)" }} />
        </AbsoluteFill>
      ) : null}

      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 45%, rgba(20,16,12,0.25) 0%, rgba(10,8,6,0.92) 100%)",
        }}
      />

      {/* Top Board Banner */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 110 : 52,
          left: 56,
          right: 56,
          textAlign: "center",
        }}
      >
        <span
          style={{
            display: "inline-block",
            backgroundColor: "#F5C518",
            color: "#111318",
            padding: "12px 30px",
            fontSize: isVertical ? 36 : 32,
            fontWeight: 900,
            boxShadow: "8px 8px 0px #DC2626",
          }}
        >
          {title}
        </span>
      </div>

      {/* Animated Crimson Investigation Yarn Strings */}
      <svg
        width={isVertical ? 1080 : 1920}
        height={isVertical ? 1920 : 1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {isVertical ? (
          <>
            <line
              x1="340"
              y1="440"
              x2="710"
              y2="760"
              stroke="#EF4444"
              strokeWidth="8"
              strokeDasharray="500"
              strokeDashoffset={string1}
            />
            <line
              x1="710"
              y1="880"
              x2="380"
              y2="1170"
              stroke="#EF4444"
              strokeWidth="8"
              strokeDasharray="500"
              strokeDashoffset={string2}
            />
          </>
        ) : (
          <>
            <line x1="360" y1="420" x2="960" y2="450" stroke="#EF4444" strokeWidth="8" strokeDasharray="500" strokeDashoffset={string1} />
            <line x1="960" y1="450" x2="1560" y2="420" stroke="#EF4444" strokeWidth="8" strokeDasharray="500" strokeDashoffset={string2} />
          </>
        )}
      </svg>

      {/* Pinned Polaroid Evidence Cards */}
      {nodes.slice(0, 3).map((node, idx) => {
        const pos = positions[idx];
        const enter = spring({
          frame: Math.max(0, frame - idx * 20),
          fps,
          config: { damping: 12, stiffness: 150 },
        });
        const imgSrc = resolveAsset(node.image);
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: pos.x,
              top: pos.y,
              width: isVertical ? 510 : 440,
              backgroundColor: "#FAF6EC",
              padding: "16px 16px 26px",
              boxShadow: "0 26px 65px rgba(0,0,0,0.72)",
              transform: `scale(${interpolate(enter, [0, 1], [1.35, 1])}) rotate(${pos.rot}deg)`,
              opacity: enter,
            }}
          >
            {/* Red Pushpin */}
            <div
              style={{
                position: "absolute",
                top: -14,
                left: "50%",
                transform: "translateX(-50%)",
                width: 28,
                height: 28,
                borderRadius: "50%",
                backgroundColor: "#DC2626",
                border: "4px solid #FCA5A5",
                boxShadow: "0 6px 12px rgba(0,0,0,0.5)",
              }}
            />

            <div style={{ width: "100%", height: isVertical ? 260 : 240, overflow: "hidden", backgroundColor: "#1E293B" }}>
              {imgSrc ? (
                <Img src={imgSrc} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : null}
            </div>

            <div style={{ marginTop: 14, color: "#111318", fontSize: 32, fontWeight: 900, lineHeight: 1.2 }}>
              {node.label}
            </div>
            {node.sublabel ? (
              <div style={{ marginTop: 6, color: "#B91C1C", fontSize: 24, fontWeight: 800 }}>
                {node.sublabel}
              </div>
            ) : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
