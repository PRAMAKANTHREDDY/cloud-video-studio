import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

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
 * Ref 93 — Top B&W Institutional Photo + Rising Torn-Paper Body Copy with Amber Word Highlighter.
 */
export const DocTornPaperScrollReveal: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const topPhoto = resolveAsset(props.topPhoto);
  const bodyText = String(
    props.bodyText ??
      "Delimitation is the act of redrawing boundaries of Lok Sabha and state Assembly seats to represent changes in population. The main objective is equal representation.",
  );
  const focusWord = String(props.focusWord ?? "The main objective");

  const paperRise = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 110 } });
  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.07]);
  const hlPct = interpolate(frame, [14, 34], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const renderBody = () => {
    if (!focusWord || !bodyText.includes(focusWord)) return bodyText;
    const idx = bodyText.indexOf(focusWord);
    return (
      <>
        {bodyText.slice(0, idx)}
        <span
          style={{
            backgroundImage: "linear-gradient(120deg, #D97706 0%, #D97706 100%)",
            backgroundRepeat: "no-repeat",
            backgroundSize: `${hlPct}% 92%`,
            color: hlPct > 45 ? "#FFFFFF" : "#18181B",
            padding: "2px 8px",
          }}
        >
          {focusWord}
        </span>
        {bodyText.slice(idx + focusWord.length)}
      </>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#18181B", fontFamily: theme.fontFamily, overflow: "hidden" }}>
      {/* Top B&W Institutional Photo */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "62%", overflow: "hidden" }}>
        {topPhoto ? (
          <Img
            src={topPhoto}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${zoom})`,
              filter: "grayscale(100%) contrast(1.18)",
            }}
          />
        ) : (
          <AbsoluteFill
            style={{
              background: "linear-gradient(180deg, #3F3F46 0%, #18181B 100%)",
            }}
          />
        )}
      </div>

      {/* Bottom Jagged Torn-Paper Layer Rising Upward */}
      <div
        style={{
          position: "absolute",
          left: -10,
          right: -10,
          bottom: 0,
          height: isVertical ? "52%" : "47%",
          backgroundColor: "#CFCBC2",
          clipPath:
            "polygon(0% 8%, 4% 3%, 8% 9%, 13% 4%, 18% 10%, 24% 3%, 30% 8%, 36% 2%, 43% 9%, 50% 4%, 57% 9%, 64% 3%, 72% 8%, 80% 2%, 87% 9%, 94% 3%, 100% 7%, 100% 100%, 0% 100%)",
          boxShadow: "0 -18px 40px rgba(0,0,0,0.45)",
          padding: isVertical ? "88px 54px 64px" : "82px 86px 52px",
          transform: `translateY(${interpolate(paperRise, [0, 1], [220, 0])}px)`,
          opacity: paperRise,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 34 : 34,
            fontWeight: 600,
            lineHeight: 1.48,
            color: "#18181B",
          }}
        >
          {renderBody()}
        </div>
      </div>
    </AbsoluteFill>
  );
};
