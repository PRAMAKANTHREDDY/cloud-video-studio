import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface BarItem {
  label: string;
  value: number;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

export const MetricCounter: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const label = String(props.label ?? "KEY METRIC");
  const fromValue = Number(props.fromValue ?? 0);
  const toValue = Number(props.toValue ?? 100);
  const prefix = String(props.prefix ?? "");
  const suffix = String(props.suffix ?? "");
  const decimals = Number(props.decimals ?? 0);
  const caption = String(props.caption ?? "");
  const accent = String(props.accent ?? theme.accent ?? "#FACC15");
  const bars = Array.isArray(props.bars) ? (props.bars as BarItem[]) : [];

  const countProgress = spring({ frame, fps, config: { damping: 24, stiffness: 65 } });
  const currentValue = interpolate(countProgress, [0, 1], [fromValue, toValue]);
  const formatted = `${prefix}${currentValue.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}${suffix}`;

  const maxBar = bars.reduce((acc, item) => Math.max(acc, Number(item.value) || 0), 1);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "160px 64px 240px" : "80px 140px",
        background: `linear-gradient(145deg, ${theme.background ?? "#0B0E14"} 0%, #111827 100%)`,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: isVertical ? 940 : 1480,
          display: "flex",
          flexDirection: "column",
          gap: 32,
          alignItems: isVertical ? "center" : "flex-start",
          textAlign: isVertical ? "center" : "left",
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 30 : 26,
            fontWeight: 800,
            letterSpacing: "0.2em",
            color: theme.accentSecondary ?? "#38BDF8",
            textTransform: "uppercase",
          }}
        >
          {label}
        </div>

        <div
          style={{
            fontSize: isVertical ? 124 : 156,
            fontWeight: 900,
            lineHeight: 1.0,
            color: accent,
            fontVariantNumeric: "tabular-nums",
            textShadow: `0 12px 48px ${accent}33`,
          }}
        >
          {formatted}
        </div>

        {caption ? (
          <div
            style={{
              fontSize: isVertical ? 34 : 32,
              color: theme.textMuted ?? "#94A3B8",
              maxWidth: isVertical ? 840 : 1080,
              lineHeight: 1.4,
            }}
          >
            {caption}
          </div>
        ) : null}

        {bars.length > 0 ? (
          <div
            style={{
              width: "100%",
              marginTop: 20,
              display: "flex",
              flexDirection: "column",
              gap: 18,
              backgroundColor: theme.surface ?? "#151B26",
              padding: 36,
              borderRadius: 20,
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            {bars.map((bar, idx) => {
              const barSpring = spring({
                frame: Math.max(0, frame - idx * 5),
                fps,
                config: { damping: 18, stiffness: 90 },
              });
              const pct = Math.max(4, Math.min(100, (Number(bar.value) / maxBar) * 100));
              const isLast = idx === bars.length - 1;
              return (
                <div key={bar.label} style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  <div
                    style={{
                      width: isVertical ? 170 : 220,
                      textAlign: "left",
                      fontSize: isVertical ? 26 : 24,
                      fontWeight: 700,
                      color: theme.textPrimary ?? "#F8FAFC",
                    }}
                  >
                    {bar.label}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      height: 36,
                      backgroundColor: "rgba(255,255,255,0.08)",
                      borderRadius: 10,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${pct * barSpring}%`,
                        height: "100%",
                        borderRadius: 10,
                        background: isLast
                          ? `linear-gradient(90deg, ${accent}, #FB923C)`
                          : `linear-gradient(90deg, ${theme.accentSecondary ?? "#38BDF8"}, #6366F1)`,
                      }}
                    />
                  </div>
                  <div
                    style={{
                      width: 110,
                      textAlign: "right",
                      fontSize: isVertical ? 26 : 24,
                      fontWeight: 800,
                      fontVariantNumeric: "tabular-nums",
                      color: isLast ? accent : theme.textPrimary ?? "#F8FAFC",
                    }}
                  >
                    {bar.value}
                    {suffix}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
