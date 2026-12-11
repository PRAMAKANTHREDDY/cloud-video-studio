import React from "react";
import { fitTextOnNLines, measureText } from "@remotion/layout-utils";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useLayout } from "../core/layout";
import { resolveAsset } from "../core/Media";
import { EASE_IN_OUT, EASE_OUT } from "../core/motion";
import { ProScene, ProTheme } from "../core/ProScene";
import { useFontsReady } from "../core/fonts";
import { Speaker } from "./CutStyles";
import { num, objs, ProTemplateProps, str } from "./shared";

/**
 * pro_newspaper — the Vox "newspaper animation", rebuilt frame by frame from the reference edit:
 *
 *  0.0 s  full-frame crumpled paper with a faint dot grid. Nothing moves except a slow push-in.
 *  0.0 s  the red date tag racks into focus (blurred pink bar -> sharp tag).
 *  0.1 s  the headline TYPES ON letter by letter (~24 letters/s), each new letter blurs in.
 *         The yellow marker follows the typing across the highlight[] words, a few letters behind.
 *  0.6 s  the B&W cut-out (red sticker edge) rises from the bottom edge on the right.
 *  after  the deck blurs in, then each deck line gets the marker, one line after the other;
 *         the masthead line draws under it.
 *  later  focus pull: the whole page defocuses for ~0.3 s while the camera punches in ~12 %,
 *         then snaps sharp.
 *  next   newspaper transition to the next clipping: the page defocuses out, the next page
 *         racks in from blur (enter "focus", default) — or slams in with a zoom blur (enter "slam").
 *
 * props: clippings[] { date, headline, highlight[] (words or phrases of the headline), deck,
 *        deckHighlight (true = every deck line, false, or a list of phrases), publication,
 *        image (cut-out PNG), illustration (true = original drawn person), atSec, cps (letters/s),
 *        focusPullSec } (or those fields directly on props for one clipping);
 *        enter "focus" | "slam";  y (0-1 top of the text block, default 0.3)
 * Headlines are your own one-line summary of the real story; the publication is plain serif text, never a logo.
 */

type Clip = Record<string, unknown>;

const isLatin = (s: string) => /^[\x20-\x7E‘’“”—–…₹]*$/.test(s);
const serif = (s: string) => (isLatin(s) ? "'Noto Serif', 'Noto Serif Telugu', serif" : "'Noto Serif Telugu', 'Noto Serif', serif");
const MARKER = "rgba(246, 231, 62, 0.92)";

function graphemes(t: string): string[] {
  try {
    const Seg = (Intl as unknown as { Segmenter?: new (l: string, o: { granularity: string }) => { segment: (x: string) => Iterable<{ segment: string }> } }).Segmenter;
    if (Seg) return Array.from(new Seg("te", { granularity: "grapheme" }).segment(t)).map((s) => s.segment);
  } catch {
    /* fall through */
  }
  return Array.from(t);
}

function wrap(text: string, family: string, weight: number, size: number, max: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let cur = "";
  const w = (s: string) => {
    try {
      return measureText({ text: s, fontFamily: family, fontSize: size, fontWeight: String(weight), validateFontIsLoaded: false }).width;
    } catch {
      return s.length * size * 0.55;
    }
  };
  for (const word of words) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && w(next) > max) {
      out.push(cur);
      cur = word;
    } else cur = next;
  }
  if (cur) out.push(cur);
  return out;
}

/** Character positions of the headline covered by highlight[] (phrases or single words). */
function markRanges(text: string, hl: string[]): boolean[] {
  const on = new Array(text.length).fill(false);
  for (const h of hl) {
    if (!h) continue;
    let from = 0;
    for (;;) {
      const at = text.indexOf(h, from);
      if (at < 0) break;
      for (let k = at; k < at + h.length; k++) on[k] = true;
      from = at + h.length;
    }
  }
  return on;
}

export const ProNewspaper: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const list0 = objs(props, "clippings");
  const clips: Clip[] = list0.length ? list0 : [props];
  const n = clips.length;
  const starts = clips.map((c, k) => Math.round((Number.isFinite(Number(c.atSec)) ? Number(c.atSec) : (k * durationInFrames) / n / fps) * fps));
  let idx = 0;
  for (let k = 0; k < n; k++) if (frame >= starts[k]) idx = k;
  const start = starts[idx];
  const end = idx + 1 < n ? starts[idx + 1] : durationInFrames;
  return (
    <ProScene theme={theme} move="none" debugSafe={debugSafe} background={<AbsoluteFill style={{ background: "#D9D7D2" }} />}>
      <Clipping key={idx} c={clips[idx]} k={idx} start={start} end={end} last={idx === n - 1} enterKind={str(props, "enter", "focus")} topY={num(props, "y", 0.12)} theme={theme} />
    </ProScene>
  );
};

const Clipping: React.FC<{ c: Clip; k: number; start: number; end: number; last: boolean; enterKind: string; topY: number; theme: ProTheme }> = ({ c, k, start, end, last, enterKind, topY, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const local = frame - start;
  const len = end - start;

  // ---- text + timing ----
  const headline = str(c, "headline");
  const deck = str(c, "deck");
  const pub = str(c, "publication");
  const date = str(c, "date");
  const cps = num(c, "cps", 24);
  const g = graphemes(headline);
  const typeStart = 3;
  const perChar = fps / Math.max(6, cps);
  const typeEnd = typeStart + g.length * perChar;
  const typed = (local - typeStart) / perChar; // graphemes on screen (fractional)
  const hlList = Array.isArray(c.highlight) ? (c.highlight as unknown[]).map(String) : [];
  const marks = markRanges(headline, hlList);
  const gStart: number[] = [];
  g.reduce((acc, s) => (gStart.push(acc), acc + s.length), 0);

  const left = L.safe.left;
  const hFont = serif(headline);
  // the page zooms (push + punch-in, up to ~1.13x) from the text's left edge, so keep room on the right
  const textW = (L.safe.right - L.safe.left) / 1.14;
  // headline auto-fits to 3 lines so the text block always ends above the cut-out
  let hSize = L.type.h1 * (L.isVertical ? 1.0 : 0.86);
  try {
    hSize = Math.max(L.type.h2 * 0.75, fitTextOnNLines({ text: headline || " ", maxLines: 3, maxBoxWidth: textW * 0.96, fontFamily: hFont, fontWeight: "700", maxFontSize: hSize, validateFontIsLoaded: false }).fontSize);
  } catch {
    /* keep default */
  }
  const dFont = serif(deck);
  // deck: shrink (down to 70 %) until it fits in 3 lines, so nothing is cut and it ends above the cut-out
  let dSize = L.type.body * (L.isVertical ? 0.82 : 0.74);
  let deckLines = deck ? wrap(deck, dFont, 700, dSize, textW * 0.9) : [];
  for (let t = 0; t < 6 && deckLines.length > 3; t++) {
    dSize *= 0.94;
    deckLines = wrap(deck, dFont, 700, dSize, textW * 0.9);
  }
  const deckIn = Math.round(typeEnd + 3);
  const deckHl = c.deckHighlight === undefined ? true : c.deckHighlight;
  const lineHlStart = (j: number) => deckIn + 8 + j * 9;
  const pubIn = deckIn + 4;

  // focus pull + punch-in (after the deck highlights)
  const fpDefault = Math.min(len - 0.5 * fps, Math.max(lineHlStart(deckLines.length) + 4, len * 0.62));
  const fp = Number.isFinite(Number(c.focusPullSec)) ? Math.round(Number(c.focusPullSec) * fps) : Math.round(fpDefault);
  const pull = interpolate(local, [fp, fp + 5, fp + 10], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const punch = interpolate(local, [fp + 2, fp + 8], [1, 1.08], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IN_OUT });
  const push = interpolate(local, [0, Math.max(1, len)], [1, 1.04]);

  // newspaper transition: rack focus in at the start, defocus out before the next clipping
  let enterBlur = 0;
  let enterScale = 1;
  if (k > 0 || enterKind === "slam") {
    if (enterKind === "slam") {
      const p = spring({ frame: local, fps, config: { damping: 14, stiffness: 180, mass: 0.8 } });
      enterScale = interpolate(p, [0, 1], [1.45, 1]);
      enterBlur = Math.max(0, 1 - p * 1.3) * 24;
    } else {
      enterBlur = interpolate(local, [0, 7], [14, 0], { extrapolateRight: "clamp", easing: EASE_OUT });
      enterScale = interpolate(local, [0, 7], [1.04, 1], { extrapolateRight: "clamp", easing: EASE_OUT });
    }
  }
  const exitBlur = last ? 0 : interpolate(local, [len - 5, len], [0, 14], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IN_OUT });
  const blur = (enterBlur + exitBlur + pull * 7) * L.u;

  // date tag racks into focus
  const tagFocus = interpolate(local, [0, 8], [0, 1], { extrapolateRight: "clamp", easing: EASE_OUT });

  // cut-out rises from the bottom edge
  const hasPic = Boolean(str(c, "image")) || Boolean(c.illustration);
  const rise = interpolate(local, [18, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });

  const originY = L.height * (topY + 0.08);
  return (
    <AbsoluteFill style={{ filter: blur > 0.15 ? `blur(${blur}px)` : undefined }}>
      <AbsoluteFill style={{ transformOrigin: `${left}px ${originY}px`, transform: `scale(${push * punch * enterScale})` }}>
        <Paper k={k} />
        <div style={{ position: "absolute", left, top: L.height * topY, width: textW, display: "flex", flexDirection: "column", gap: 16 * L.u }}>
          {date ? (
            <div
              style={{
                alignSelf: "flex-start",
                background: tagFocus > 0.5 ? theme.accent2 : "rgba(220,38,38,0.45)",
                color: `rgba(255,255,255,${tagFocus})`,
                fontFamily: serif(date),
                fontWeight: 700,
                fontSize: L.type.min * 0.82,
                padding: `${3 * L.u}px ${12 * L.u}px`,
                filter: `blur(${(1 - tagFocus) * 8 * L.u}px)`,
                opacity: Math.min(1, local / 2 + 0.2),
              }}
            >
              {date}
            </div>
          ) : null}
          <div style={{ fontFamily: hFont, fontWeight: 700, fontSize: hSize, lineHeight: 1.18, color: "#151515", letterSpacing: "-0.01em" }}>
            {g.map((ch, i) => {
              const age = typed - i; // > 0 once typed
              if (age <= 0) return null;
              const inP = Math.min(1, age / 2.5);
              const on = marks[gStart[i]];
              const markAge = age - 4 * (cps / 24); // the marker trails the typing by a few letters
              const hl = on && markAge > 0;
              return (
                <span
                  key={i}
                  style={{
                    opacity: inP,
                    filter: inP < 1 ? `blur(${(1 - inP) * 5 * L.u}px)` : undefined,
                    backgroundImage: hl ? `linear-gradient(${MARKER}, ${MARKER})` : undefined,
                    backgroundRepeat: "no-repeat",
                    backgroundSize: hl ? `${Math.min(1, markAge / 1.5) * 100}% 84%` : undefined,
                    backgroundPosition: "0 62%",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </div>
          {deckLines.length ? (
            <div style={{ marginTop: 6 * L.u, fontFamily: dFont, fontWeight: 700, fontSize: dSize, lineHeight: 1.36, color: "#2A2A2A" }}>
              {deckLines.map((line, j) => {
                const vis = interpolate(local, [deckIn + j * 2, deckIn + j * 2 + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
                const want = deckHl === true || (Array.isArray(deckHl) && (deckHl as unknown[]).some((p) => line.includes(String(p))));
                const w = want ? interpolate(local, [lineHlStart(j), lineHlStart(j) + 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
                return (
                  <div key={j} style={{ whiteSpace: "nowrap", opacity: vis, filter: vis < 1 ? `blur(${(1 - vis) * 6 * L.u}px)` : undefined }}>
                    <span style={{ backgroundImage: `linear-gradient(${MARKER}, ${MARKER})`, backgroundRepeat: "no-repeat", backgroundSize: `${w * 100}% 80%`, backgroundPosition: "0 65%" }}>{line}</span>
                  </div>
                );
              })}
            </div>
          ) : null}
          {pub ? (
            <div style={{ marginTop: 10 * L.u, display: "flex", alignItems: "center", gap: 18 * L.u, width: hasPic ? textW * 0.55 : textW, opacity: interpolate(local, [pubIn, pubIn + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
              <span style={{ fontFamily: serif(pub), fontWeight: 800, fontStyle: "italic", fontSize: L.type.label * 0.95, color: "#151515", whiteSpace: "nowrap" }}>{pub}</span>
              <span style={{ flex: 1, height: 2 * L.u, background: "#151515", transformOrigin: "left", transform: `scaleX(${interpolate(local, [pubIn, pubIn + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT })})` }} />
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
      {hasPic ? <Cutout c={c} k={k} rise={rise} theme={theme} grow={push * enterScale} /> : null}
    </AbsoluteFill>
  );
};

/** Full-frame crumpled newsprint with a faint dot grid (static, like the reference). */
const Paper: React.FC<{ k: number }> = ({ k }) => {
  const L = useLayout();
  return (
    <AbsoluteFill style={{ background: "#F1F0EC" }}>
      <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0, opacity: 0.6, mixBlendMode: "multiply" }}>
        <filter id={`np${k}`}>
          <feTurbulence type="fractalNoise" baseFrequency={0.0045} numOctaves={5} seed={11 + k * 7} result="n" />
          <feDiffuseLighting in="n" lightingColor="#ffffff" surfaceScale={7} result="lit">
            <feDistantLight azimuth={215 + k * 30} elevation={38} />
          </feDiffuseLighting>
        </filter>
        <rect width="100%" height="100%" filter={`url(#np${k})`} />
      </svg>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(40,40,40,0.22) 14%, transparent 16%)", backgroundSize: `${30 * L.u}px ${30 * L.u}px` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 45% 35%, rgba(255,255,255,0.22), rgba(255,255,255,0) 100%)" }} />
    </AbsoluteFill>
  );
};

/** B&W cut-out with a red sticker edge, rising from the bottom edge on the right. */
const Cutout: React.FC<{ c: Clip; k: number; rise: number; theme: ProTheme; grow: number }> = ({ c, k, rise, theme, grow }) => {
  const L = useLayout();
  const img = str(c, "image");
  const red = theme.accent2;
  const edge = `drop-shadow(0 0 ${3 * L.u}px ${red}) drop-shadow(0 0 ${3 * L.u}px ${red}) drop-shadow(0 ${10 * L.u}px ${24 * L.u}px rgba(0,0,0,0.35))`;
  // big enough to read, face above the Shorts UI (bottom ~430 px) and clear of the right-side buttons
  const h = L.height * (L.isVertical ? 0.4 : 0.5);
  const right = L.isVertical ? L.width - L.safe.right - 40 * L.u : L.width * 0.04;
  return (
    <div style={{ position: "absolute", right, bottom: 0, width: L.width * 0.7, height: h, display: "flex", alignItems: "flex-end", justifyContent: "flex-end", transformOrigin: "100% 100%", transform: `translateY(${(1 - rise) * h}px) scale(${grow})` }}>
      {img ? (
        <Img src={resolveAsset(img)} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", objectPosition: "bottom right", filter: `grayscale(1) contrast(1.25) ${edge}` }} />
      ) : (
        <div style={{ filter: `grayscale(1) contrast(1.15) ${edge}`, marginBottom: -h * 0.02 }}>
          <Speaker i={k * 3 + 1} size={h * 0.78} talking={false} outline={false} />
        </div>
      )}
    </div>
  );
};
