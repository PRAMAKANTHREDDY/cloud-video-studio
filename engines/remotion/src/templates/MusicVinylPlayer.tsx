import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Ref 57 — Music Track Vinyl Spin & Synced Lyric Visualizer.
 */
export const MusicVinylPlayer: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const nowPlaying = String(props.nowPlaying ?? "NOW PLAYING");
  const trackTitle = String(props.trackTitle ?? "CHART TOPPER");
  const artist = String(props.artist ?? "SOUNDTRACK MIX");
  const lyric = String(props.lyric ?? "“Feel the beat take over the whole stadium!”");
  const streamsTag = String(props.streamsTag ?? "#1 VIRAL AUDIO • 48M STREAMS");
  const elapsed = String(props.elapsed ?? "01:42");
  const duration = String(props.duration ?? "03:28");

  const cardIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const vinylSlide = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 15, stiffness: 110 } });
  const vinylSpin = interpolate(frame, [0, durationInFrames], [0, 360]);
  const progressPct = interpolate(frame, [0, durationInFrames], [28, 76]);

  const barCount = isVertical ? 20 : 24;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #4F46E5 0%, #9333EA 48%, #EC4899 100%)",
        fontFamily: theme.fontFamily,
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "128px 48px 96px" : "60px 88px",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          alignItems: "center",
          justifyContent: "center",
          gap: isVertical ? 56 : 74,
          width: "100%",
          maxWidth: isVertical ? 960 : 1560,
        }}
      >
        {/* Album Cover + Spinning Sliding Vinyl Disc */}
        <div
          style={{
            position: "relative",
            width: isVertical ? 540 : 520,
            height: isVertical ? 360 : 380,
            display: "flex",
            alignItems: "center",
            flexShrink: 0,
            opacity: cardIn,
          }}
        >
          {/* Spinning Vinyl Record */}
          <div
            style={{
              position: "absolute",
              right: 0,
              width: isVertical ? 340 : 360,
              height: isVertical ? 340 : 360,
              borderRadius: "50%",
              background:
                "repeating-radial-gradient(circle, #18181B 0px, #18181B 6px, #27272A 7px, #18181B 9px)",
              border: "6px solid #1F2937",
              boxShadow: "0 24px 60px rgba(0,0,0,0.48)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `translateX(${interpolate(vinylSlide, [0, 1], [-120, 0])}px) rotate(${vinylSpin}deg)`,
            }}
          >
            <div
              style={{
                width: 94,
                height: 94,
                borderRadius: "50%",
                backgroundColor: "#F472B6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ width: 20, height: 20, borderRadius: "50%", backgroundColor: "#FFFFFF" }} />
            </div>
          </div>

          {/* Sleek Album Jacket */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              width: isVertical ? 340 : 360,
              height: isVertical ? 340 : 360,
              borderRadius: 24,
              background: "linear-gradient(145deg, #FDBA74, #F43F5E)",
              border: "3px solid rgba(255,255,255,0.45)",
              boxShadow: "0 28px 65px rgba(0,0,0,0.5)",
              padding: 32,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              color: "#FFFFFF",
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 2, color: "#FFFBEB", lineHeight: 1.24 }}>
              {nowPlaying}
            </div>
            <div>
              <div style={{ fontSize: isVertical ? 38 : 42, fontWeight: 900, lineHeight: 1.24 }}>{trackTitle}</div>
              <div style={{ marginTop: 8, fontSize: 22, fontWeight: 700, color: "#FEF3C7", lineHeight: 1.24 }}>
                {artist}
              </div>
            </div>
          </div>
        </div>

        {/* Equalizer + Lyrics + Player Progress */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 32,
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 108 }}>
            {Array.from({ length: barCount }, (_, idx) => {
              const bh = 28 + 78 * Math.abs(Math.sin(idx * 0.55 + frame * 0.22));
              return (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    height: bh,
                    borderRadius: 9,
                    background: "linear-gradient(180deg, #FDE047, #F472B6)",
                  }}
                />
              );
            })}
          </div>

          <div
            style={{
              fontSize: isVertical ? 40 : 44,
              fontWeight: 900,
              lineHeight: 1.28,
              color: "#FFFFFF",
            }}
          >
            {lyric}
          </div>

          <div
            style={{
              fontSize: isVertical ? 24 : 24,
              fontWeight: 800,
              lineHeight: 1.24,
              color: "#FDE68A",
            }}
          >
            {streamsTag}
          </div>

          <div>
            <div
              style={{
                height: 12,
                borderRadius: 99,
                backgroundColor: "rgba(255,255,255,0.25)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${progressPct}%`,
                  height: "100%",
                  backgroundColor: "#FEF08A",
                  borderRadius: 99,
                }}
              />
            </div>
            <div
              style={{
                marginTop: 12,
                display: "flex",
                justifyContent: "space-between",
                fontWeight: 800,
                fontSize: 20,
                color: "#FCE7F3",
              }}
            >
              <span>{elapsed}</span>
              <span>{duration}</span>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
