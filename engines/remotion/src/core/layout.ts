import { getInputProps, useVideoConfig } from "remotion";

/**
 * ONE source of truth for sizes and safe areas in every "pro_*" template.
 *
 * Why: the legacy templates hard-coded px sizes (22-28px) tuned for 1920x1080, which become
 * unreadable on a 1080x1920 Short. Every pro template must take sizes from here, never raw px.
 *
 * All values scale with `u` = min(width, height) / 1080, so 720p previews and 1080p/4K finals
 * look identical.
 */

export type Format = "vertical" | "landscape" | "square";

export interface Box {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface Layout {
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  format: Format;
  isVertical: boolean;
  /** 1 unit = 1px at 1080 short-side. Multiply design sizes by this. */
  u: number;
  /** Area that is never covered by YouTube / Shorts / Reels UI. Content text must stay inside. */
  safe: Box;
  /** Band reserved for burned-in captions (absolute y, px). Keep text out of it. */
  captionBand: { top: number; bottom: number };
  /** Region for headlines (above the caption band on Shorts). */
  headlineZone: { top: number; bottom: number };
  type: {
    display: number;
    h1: number;
    h2: number;
    body: number;
    label: number;
    /** Absolute minimum font size any text may use. */
    min: number;
  };
  /** Max characters per headline line before auto-fit shrinks the font. */
  maxHeadlineChars: number;
  /** Top of the free text area for centred kinetic text (meta.textPlacement "low" pushes it into the lower half). */
  textTop: number;
}

export const TYPE_SCALE = {
  vertical: { display: 136, h1: 104, h2: 80, body: 58, label: 40, min: 36 },
  landscape: { display: 120, h1: 92, h2: 68, body: 46, label: 32, min: 30 },
  square: { display: 120, h1: 92, h2: 72, body: 50, label: 36, min: 32 },
} as const;

/** Subtitles are OFF by default (many viewers can't read Telugu). Only `meta.captions.burn: true`
 * reserves the caption band; otherwise pictures may use that space too. */
export function captionsBurned(): boolean {
  try {
    const m = (getInputProps() as { meta?: { captions?: { burn?: boolean } } })?.meta;
    return Boolean(m?.captions?.burn);
  } catch {
    return false;
  }
}

/** meta.textScale (0.4-1.2, default 1) shrinks big headline sizes; meta.textPlacement "low" keeps text in the lower half. */
export function textPrefs(): { scale: number; low: boolean } {
  try {
    const m = (getInputProps() as { meta?: { textScale?: number; textPlacement?: string } })?.meta;
    const sc = Number(m?.textScale);
    return { scale: Number.isFinite(sc) && sc > 0 ? Math.max(0.4, Math.min(1.2, sc)) : 1, low: m?.textPlacement === "low" };
  } catch {
    return { scale: 1, low: false };
  }
}

export function computeLayout(width: number, height: number, fps = 30, durationInFrames = 90, captions = captionsBurned()): Layout {
  const ratio = width / height;
  const format: Format = ratio < 0.85 ? "vertical" : ratio > 1.15 ? "landscape" : "square";
  const u = Math.min(width, height) / 1080;
  const ts = TYPE_SCALE[format];
  const tp = textPrefs();
  const big = tp.scale;
  const mid = 1 - (1 - tp.scale) * 0.6;

  let safe: Box;
  let captionBand: { top: number; bottom: number };
  let headlineZone: { top: number; bottom: number };

  if (format === "vertical") {
    // Shorts UI: title/channel row covers bottom ~400px, action buttons cover right ~150px.
    safe = { top: 170 * u, bottom: height - 430 * u, left: 70 * u, right: width - 150 * u };
    captionBand = captions ? { top: height - 760 * u, bottom: height - 470 * u } : { top: height - 470 * u, bottom: height - 430 * u };
    headlineZone = { top: 190 * u, bottom: height * 0.42 };
  } else if (format === "landscape") {
    safe = { top: 70 * u, bottom: height - 80 * u, left: 110 * u, right: width - 110 * u };
    captionBand = { top: height - 260 * u, bottom: height - 90 * u };
    headlineZone = { top: 90 * u, bottom: height * 0.36 };
  } else {
    safe = { top: 90 * u, bottom: height - 200 * u, left: 80 * u, right: width - 80 * u };
    captionBand = { top: height - 380 * u, bottom: height - 210 * u };
    headlineZone = { top: 110 * u, bottom: height * 0.4 };
  }

  return {
    width,
    height,
    fps,
    durationInFrames,
    format,
    isVertical: format === "vertical",
    u,
    safe,
    captionBand,
    headlineZone,
    type: {
      display: ts.display * u * big,
      h1: ts.h1 * u * big,
      h2: ts.h2 * u * mid,
      body: ts.body * u,
      label: ts.label * u,
      min: ts.min * u,
    },
    maxHeadlineChars: format === "vertical" ? Math.round(16 / Math.max(0.6, big)) : 28,
    textTop: tp.low ? height * 0.55 : safe.top,
  };
}

export function useLayout(): Layout {
  const { width, height, fps, durationInFrames } = useVideoConfig();
  return computeLayout(width, height, fps, durationInFrames);
}

export const TELUGU_FONT_STACK = "'Noto Sans Telugu', 'Noto Sans', 'Noto Sans Devanagari', system-ui, sans-serif";
/** Telugu vowel signs sit above/below the line; never go tighter than this. */
export const TELUGU_LINE_HEIGHT = 1.32;
