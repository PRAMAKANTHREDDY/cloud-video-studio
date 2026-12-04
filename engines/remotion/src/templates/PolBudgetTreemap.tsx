import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface BudgetItem {
  label: string;
  pct: number;
  color?: string;
}

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

const DEFAULT_ITEMS: BudgetItem[] = [
  { label: "DEFENSE & SECURITY", pct: 28, color: "#DC2626" },
  { label: "INFRASTRUCTURE", pct: 24, color: "#0284C7" },
  { label: "WELFARE & HEALTH", pct: 19, color: "#059669" },
  { label: "DEBT SERVICE", pct: 17, color: "#D97706" },
  { label: "R&D TECH", pct: 12, color: "#7C3AED" },
];

/**
 * Ref 69 — National Budget & Treasury Allocation Treemap.
 */
export const PolBudgetTreemap: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = String(props.title ?? "NATIONAL TREASURY ALLOCATION");
  const badge = String(props.badge ?? "FY BUDGET 100%");
  const rawItems = Array.isArray(props.items) ? (props.items as BudgetItem[]) : DEFAULT_ITEMS;
  const items = rawItems.length >= 4 ? rawItems.slice(0, 5) : DEFAULT_ITEMS;
  const fallbackCols = ["#DC2626", "#0284C7", "#059669", "#D97706", "#7C3AED"];

  const renderBlock = (item: BudgetItem, idx: number, extraStyle: React.CSSProperties = {}) => {
    const bIn = spring({
      frame: Math.max(0, frame - idx * 4),
      fps,
      config: { damping: 14, stiffness: 130 },
    });
    const val = Math.round(
      interpolate(frame, [4 + idx * 4, 24 + idx * 4], [0, item.pct], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    );
    return (
      <div
        key={idx}
        style={{
          backgroundColor: item.color ?? fallbackCols[idx % fallbackCols.length],
          borderRadius: 18,
          padding: isVertical ? "24px 28px" : "28px 34px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          opacity: bIn,
          transform: `scale(${interpolate(bIn, [0, 1], [0.9, 1])})`,
          ...extraStyle,
        }}
      >
        <span style={{ fontSize: isVertical ? 24 : 24, fontWeight: 900, lineHeight: 1.24, opacity: 0.94 }}>
          {item.label}
        </span>
        <span
          style={{
            fontSize: isVertical ? 54 : 64,
            fontWeight: 900,
            lineHeight: 1.24,
            paddingTop: 10,
          }}
        >
          {val}%
        </span>
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0F172A",
        color: "#FFFFFF",
        fontFamily: theme.fontFamily,
        padding: isVertical ? "128px 36px 96px" : "48px 68px",
        display: "flex",
        flexDirection: "column",
        gap: 28,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          justifyContent: "space-between",
          alignItems: isVertical ? "flex-start" : "center",
          gap: 18,
        }}
      >
        <div style={{ fontSize: isVertical ? 40 : 44, fontWeight: 900, lineHeight: 1.24 }}>{title}</div>
        <div
          style={{
            backgroundColor: "#FACC15",
            color: "#0F172A",
            padding: "10px 26px",
            borderRadius: 10,
            fontSize: 24,
            fontWeight: 900,
            lineHeight: 1.24,
            flexShrink: 0,
          }}
        >
          {badge}
        </div>
      </div>

      {isVertical ? (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 18 }}>
          {items.map((item, idx) => renderBlock(item, idx, { flex: Math.max(1, item.pct / 12) }))}
        </div>
      ) : (
        <div style={{ flex: 1, display: "flex", gap: 18 }}>
          <div style={{ flex: 1.1, display: "flex", flexDirection: "column", gap: 18 }}>
            {renderBlock(items[0], 0, { flex: 1.3 })}
            {renderBlock(items[1], 1, { flex: 1 })}
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 18 }}>
            {renderBlock(items[2], 2, { flex: 1 })}
            <div style={{ flex: 1, display: "flex", gap: 18 }}>
              {renderBlock(items[3], 3, { flex: 1.15 })}
              {items[4] ? renderBlock(items[4], 4, { flex: 1 }) : null}
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
