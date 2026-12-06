import React from "react";
import { fitTextOnNLines } from "@remotion/layout-utils";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { enter } from "./motion";
import { useFontsReady } from "./fonts";
import { TELUGU_FONT_STACK, TELUGU_LINE_HEIGHT, useLayout } from "./layout";

/**
 * Headline that ALWAYS fits: it auto-shrinks to fit `maxLines` inside the safe width, but never
 * below the layout's minimum readable size. Words listed in `highlight` get the trending
 * "marker" treatment (accent-colored block behind the word). Words reveal one by one.
 */
export const Headline: React.FC<{
  text: string;
  size?: "mega" | "display" | "h1" | "h2";
  maxLines?: number;
  highlight?: string[];
  color?: string;
  accent?: string;
  accentText?: string;
  align?: "left" | "center";
  delay?: number;
  width?: number;
  stagger?: number;
  weight?: number;
  shadow?: boolean;
}> = ({
  text,
  size = "h1",
  maxLines,
  highlight = [],
  color = "#FFFFFF",
  accent = "#FACC15",
  accentText = "#0B0E14",
  align = "center",
  delay = 0,
  width,
  stagger = 2,
  weight = 900,
  shadow = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const boxWidth = width ?? L.safe.right - L.safe.left;
  const lines = maxLines ?? (L.isVertical ? 3 : 2);
  const target = size === "mega" ? L.type.display * 1.45 : L.type[size];

  let fontSize = target;
  try {
    fontSize = fitTextOnNLines({
      text,
      maxLines: lines,
      maxBoxWidth: boxWidth * 0.96,
      fontFamily: TELUGU_FONT_STACK,
      fontWeight: weight,
      maxFontSize: target,
      validateFontIsLoaded: false,
    }).fontSize;
  } catch {
    fontSize = target;
  }
  fontSize = Math.max(L.type.min, Math.min(target, fontSize));

  const hl = new Set(highlight.map((w) => w.trim()).filter(Boolean));
  const words = text.split(/\s+/).filter(Boolean);

  return (
    <div
      style={{
        width: boxWidth,
        fontFamily: TELUGU_FONT_STACK,
        fontWeight: weight,
        fontSize,
        lineHeight: TELUGU_LINE_HEIGHT,
        color,
        textAlign: align,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: fontSize * 0.26,
        rowGap: fontSize * 0.08,
        textShadow: shadow ? `0 ${fontSize * 0.05}px ${fontSize * 0.25}px rgba(0,0,0,0.65)` : undefined,
      }}
    >
      {words.map((w, i) => {
        const p = enter(frame, fps, delay + i * stagger);
        const isHl = hl.has(w) || [...hl].some((h) => h.length > 1 && w.includes(h));
        const y = interpolate(p, [0, 1], [fontSize * 0.45, 0]);
        const s = interpolate(p, [0, 1], [0.85, 1]);
        return (
          <span
            key={`${w}-${i}`}
            style={{
              display: "inline-block",
              opacity: Math.min(1, p * 1.4),
              transform: `translateY(${y}px) scale(${s})`,
              padding: isHl ? `0 ${fontSize * 0.16}px` : undefined,
              borderRadius: isHl ? fontSize * 0.12 : undefined,
              background: isHl ? accent : undefined,
              color: isHl ? accentText : undefined,
              textShadow: isHl ? "none" : undefined,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Small pill label (e.g. "BREAKING", "1984", source). Always >= min readable size. */
export const Kicker: React.FC<{
  text: string;
  bg?: string;
  color?: string;
  delay?: number;
}> = ({ text, bg = "#DC2626", color = "#FFFFFF", delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  if (!text) return null;
  const p = enter(frame, fps, delay);
  return (
    <div
      style={{
        display: "inline-block",
        fontFamily: TELUGU_FONT_STACK,
        fontWeight: 800,
        fontSize: L.type.label,
        lineHeight: 1.25,
        letterSpacing: "0.04em",
        color,
        background: bg,
        padding: `${L.type.label * 0.22}px ${L.type.label * 0.55}px`,
        borderRadius: L.type.label * 0.2,
        transform: `scale(${interpolate(p, [0, 1], [0.6, 1])}) rotate(${interpolate(p, [0, 1], [-4, -1.5])}deg)`,
        opacity: Math.min(1, p * 1.5),
        boxShadow: `0 ${8 * L.u}px ${24 * L.u}px rgba(0,0,0,0.35)`,
      }}
    >
      {text}
    </div>
  );
};

/** Body/sub line. Fits to N lines; never below minimum size. */
export const SubLine: React.FC<{
  text: string;
  color?: string;
  delay?: number;
  width?: number;
  maxLines?: number;
  align?: "left" | "center";
}> = ({ text, color = "rgba(255,255,255,0.88)", delay = 0, width, maxLines = 2, align = "center" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  if (!text) return null;
  const boxWidth = width ?? L.safe.right - L.safe.left;
  let fontSize = L.type.body;
  try {
    fontSize = fitTextOnNLines({
      text,
      maxLines,
      maxBoxWidth: boxWidth * 0.96,
      fontFamily: TELUGU_FONT_STACK,
      fontWeight: 600,
      maxFontSize: L.type.body,
      validateFontIsLoaded: false,
    }).fontSize;
  } catch {
    fontSize = L.type.body;
  }
  fontSize = Math.max(L.type.min, fontSize);
  const p = enter(frame, fps, delay, false);
  return (
    <div
      style={{
        width: boxWidth,
        fontFamily: TELUGU_FONT_STACK,
        fontWeight: 600,
        fontSize,
        lineHeight: TELUGU_LINE_HEIGHT,
        color,
        textAlign: align,
        opacity: p,
        transform: `translateY(${(1 - p) * 20 * L.u}px)`,
        textShadow: `0 2px ${12 * L.u}px rgba(0,0,0,0.7)`,
      }}
    >
      {text}
    </div>
  );
};
