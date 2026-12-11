import React from "react";
import { measureText } from "@remotion/layout-utils";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { TELUGU_FONT_STACK, useLayout } from "../core/layout";
import { resolveAsset, useImageAspect } from "../core/Media";
import { EASE_IN_OUT, EASE_OUT } from "../core/motion";
import { ProScene } from "../core/ProScene";
import { useFontsReady } from "../core/fonts";
import { num, ProTemplateProps, str } from "./shared";

/**
 * pro_text_match_cut, mode "pages" — the trending "text match cut" (Vox / Johnny Harris style,
 * also the Paper Animator look): ONE highlighted phrase stays locked in the same spot on screen while
 * the page around it changes every few frames (articles, headlines, documents, search results).
 *
 * Two kinds of page, mixable:
 *  - pages[i].image + focus:[x,y,w,h] (0-1 of the picture): a real screenshot of an article where the
 *    phrase appears (meta.media web_screenshot with highlightText). The picture is scaled so the focus
 *    box lands exactly on the locked phrase box, at the same height, every page.
 *  - pages[i].text (+ title, style): an original typeset page drawn in code — paper / newsprint / dark
 *    screen, crumpled-paper lighting, depth-of-field blur on the lines away from the phrase.
 *
 * props: phrase, pages[], count (cycle pages to this many), pageSec (default 0.2), accelerate,
 *        holdSec (last page, default: rest of the scene), highlight (default true), highlightColor,
 *        y (0-1 phrase centre, default 0.42), size ("h1" | "display" | "mega"), reveal (pull back on the last page)
 */

const BODY_FONTS = [
  { family: "'Noto Sans', 'Noto Sans Telugu', sans-serif", weight: 600 },
  { family: "'Special Elite', 'Noto Sans Telugu', monospace", weight: 400 },
  { family: "'Oswald', 'Noto Sans Telugu', sans-serif", weight: 700 },
  { family: TELUGU_FONT_STACK, weight: 700 },
];
const PAPERS = [
  { bg: "#EEEAE0", ink: "#1A1A1A", wrinkle: 0.55 }, // crumpled office paper
  { bg: "#FFFFFF", ink: "#111827", wrinkle: 0.12 }, // clean web article
  { bg: "#E4DFD2", ink: "#2B2B2B", wrinkle: 0.4 }, // newsprint
  { bg: "#111418", ink: "#E5E7EB", wrinkle: 0.0 }, // dark-mode screen
  { bg: "#F7F1E1", ink: "#3B2F2F", wrinkle: 0.3 }, // old document
];
const FILLER = [
  "Experts say the change is happening faster than anyone expected, and the numbers keep rising every month.",
  "According to the latest report, companies across the world are rethinking how work gets done.",
  "The announcement drew reactions from analysts, workers and policy makers within hours.",
  "Officials said more details would be shared later this week, but the direction is already clear.",
  "Critics argue the debate is only beginning, while supporters point to early results.",
];

type Page = Record<string, unknown>;

function width(text: string, family: string, weight: number, size: number): number {
  try {
    return measureText({ text, fontFamily: family, fontSize: size, fontWeight: String(weight), validateFontIsLoaded: false }).width;
  } catch {
    return text.length * size * 0.55;
  }
}

/** Greedy word wrap at a measured width. */
function wrap(text: string, family: string, weight: number, size: number, max: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (cur && width(next, family, weight, size) > max) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Page index for each frame (hard cuts every pageSec, optional acceleration, last page holds). */
function pageSlots(n: number, fps: number, total: number, p: Record<string, unknown>): Array<[number, number]> {
  const base = Math.max(0.08, Math.min(0.6, num(p, "pageSec", 0.2)));
  const accel = p.accelerate ? 0.9 : 1;
  const hold = num(p, "holdSec", -1);
  const out: Array<[number, number]> = [];
  let t = 0;
  for (let i = 0; i < n; i++) {
    const s = Math.round(t * fps);
    if (s >= total) break;
    const last = i === n - 1;
    const len = last ? (hold > 0 ? hold : (total - s) / fps) : Math.max(0.08, base * Math.pow(accel, i));
    t += len;
    out.push([s, last ? Math.min(total, Math.round(t * fps)) : Math.min(total, Math.round(t * fps))]);
  }
  if (out.length) out[out.length - 1][1] = total;
  return out;
}

export const PagesMatchCut: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const phrase = str(props, "phrase") || str((props.to ?? {}) as Record<string, unknown>, "text") || "AI";
  const given = Array.isArray(props.pages) ? (props.pages as unknown[]).map((x) => (typeof x === "string" ? { text: x } : (x as Page) ?? {})) : [];
  const n = Math.max(given.length, Math.round(num(props, "count", given.length || 12)));
  const slots = pageSlots(n, fps, durationInFrames, props);
  let idx = 0;
  for (let k = 0; k < slots.length; k++) if (frame >= slots[k][0]) idx = k;
  const page: Page = given.length ? given[idx % given.length] : {};
  const local = frame - (slots[idx]?.[0] ?? 0);
  const isLast = idx === slots.length - 1;

  // locked phrase box
  const sizeKey = str(props, "size", "h1");
  const target = (sizeKey === "mega" ? L.type.display * 1.3 : sizeKey === "display" ? L.type.display : L.type.h1) * num(props, "scale", 1);
  const phraseFont = TELUGU_FONT_STACK;
  // the locked phrase always fits inside the safe width (with its marker padding)
  const pw0 = width(phrase, phraseFont, 900, target);
  const maxW = (L.safe.right - L.safe.left) * 0.86;
  const size = Math.max(L.type.min, pw0 > maxW ? (target * maxW) / pw0 : target);
  const pw = width(phrase, phraseFont, 900, size);
  const cx = L.width * num(props, "x", 0.5);
  const cy = L.height * num(props, "y", 0.42);
  const boxH = size * 1.32;
  const boxW = pw + size * 0.36;
  const boxL = cx - boxW / 2;

  // camera: slow push across the whole scene, a small 3D tilt per page, a 2-frame settle on every cut
  const push = interpolate(frame, [0, durationInFrames], [1, 1.1]);
  const reveal = props.reveal && isLast ? interpolate(local, [0, Math.max(1, slots[idx][1] - slots[idx][0])], [1, 0.62], { extrapolateRight: "clamp", easing: EASE_IN_OUT }) : 1;
  const settle = interpolate(local, [0, 2], [1.035, 1], { extrapolateRight: "clamp" });
  const rx = [3, -2, 4, -3, 2][idx % 5];
  const ry = [-5, 4, -3, 6, -4][idx % 5];
  const cutBlur = local === 0 && idx > 0 ? 1.6 * L.u : 0;

  // highlight marker: wipes left -> right once, then stays on every page
  const hlOn = props.highlight !== false;
  const hlAt = Math.round(num(props, "highlightAtSec", 0) * fps);
  const hl = interpolate(frame, [hlAt, hlAt + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const hlColor = str(props, "highlightColor", theme.accent);

  const image = str(page, "image");
  return (
    <ProScene theme={theme} move="none" debugSafe={debugSafe} background={<AbsoluteFill style={{ background: "#0B0E14" }} />}>
      <AbsoluteFill style={{ perspective: 1400 * L.u }}>
        <AbsoluteFill
          style={{
            transformOrigin: `${cx}px ${cy}px`,
            transform: `scale(${push * reveal * settle}) rotateX(${rx}deg) rotateY(${ry}deg)`,
            filter: cutBlur ? `blur(${cutBlur}px)` : undefined,
          }}
        >
          {image ? (
            <ImagePage key={idx} src={image} focus={page.focus} cx={cx} cy={cy} boxH={boxH} />
          ) : (
            <TypesetPage key={idx} i={idx} page={page} phrase={phrase} size={size} cx={cx} cy={cy} boxL={boxL} boxW={boxW} pw={pw} hlOn={hlOn} hl={hl} hlColor={hlColor} />
          )}
          {image && hlOn ? (
            <div style={{ position: "absolute", left: boxL, top: cy - boxH / 2, width: boxW * hl, height: boxH, background: hlColor, mixBlendMode: "multiply", borderRadius: 4 * L.u }} />
          ) : null}
        </AbsoluteFill>
      </AbsoluteFill>
      {/* paper grain + soft vignette sit outside the tilt so they never move */}
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.22) 100%)" }} />
    </ProScene>
  );
};

/** A real screenshot placed so its focus box sits exactly on the locked phrase box. */
const ImagePage: React.FC<{ src: string; focus: unknown; cx: number; cy: number; boxH: number }> = ({ src, focus, cx, cy, boxH }) => {
  const url = resolveAsset(src);
  const aspect = useImageAspect(url, false) ?? 16 / 9;
  const f = Array.isArray(focus) ? (focus as unknown[]).map(Number) : [];
  const [fx, fy, fw, fh] = f.length === 4 && f.every(Number.isFinite) ? f : [0.3, 0.45, 0.4, 0.06];
  void fw;
  const hd = boxH / Math.max(0.005, fh); // rendered picture height
  const wd = hd * aspect;
  const left = cx - (fx + fw / 2) * wd;
  const top = cy - (fy + fh / 2) * hd;
  return (
    <AbsoluteFill style={{ background: "#F3F4F6" }}>
      <Img src={url} style={{ position: "absolute", left, top, width: wd, height: hd }} />
    </AbsoluteFill>
  );
};

/** Original page drawn in code: the phrase line is sharp, other lines fall off in depth of field. */
const TypesetPage: React.FC<{
  i: number; page: Page; phrase: string; size: number; cx: number; cy: number; boxL: number; boxW: number; pw: number; hlOn: boolean; hl: number; hlColor: string;
}> = ({ i, page, phrase, size, cy, boxL, boxW, pw, hlOn, hl, hlColor }) => {
  const L = useLayout();
  const paper = PAPERS[Number.isFinite(Number(page.style)) ? Number(page.style) % PAPERS.length : (i * 3) % PAPERS.length];
  const font = BODY_FONTS[(i * 5 + 1) % BODY_FONTS.length];
  const bodySize = size * [0.92, 1, 0.88, 1.05][i % 4];
  const lineH = bodySize * 1.42;
  const pageW = L.width * 1.45;

  // the page's text, split around the phrase
  let text = str(page, "text");
  if (!text || !text.includes(phrase)) {
    const a = FILLER[i % FILLER.length];
    const b = FILLER[(i + 2) % FILLER.length];
    const cut = Math.floor(a.length * (0.35 + 0.1 * (i % 4)));
    text = `${b} ${a.slice(0, cut)} ${phrase} ${a.slice(cut)} ${FILLER[(i + 3) % FILLER.length]}`;
  }
  const at = text.indexOf(phrase);
  const before = text.slice(0, at).trim();
  const after = text.slice(at + phrase.length).trim();
  // words of "before" that share the phrase line: 0-3 words, varying per page
  const bw = before.split(/\s+/).filter(Boolean);
  const k = Math.min(bw.length, [2, 1, 3, 0, 2, 1][i % 6]);
  const lineBefore = bw.slice(bw.length - k).join(" ");
  const restBefore = bw.slice(0, bw.length - k).join(" ");
  const gap = bodySize * 0.28;
  const pageL = boxL + bodySize * 0.18 - (lineBefore ? width(lineBefore, font.family, font.weight, bodySize) + gap : 0);
  const usedOnLine = boxL + boxW - pageL;
  const afterWords = after.split(/\s+/).filter(Boolean);
  let lineAfter = "";
  let ai = 0;
  while (ai < afterWords.length && width(lineAfter ? `${lineAfter} ${afterWords[ai]}` : afterWords[ai], font.family, font.weight, bodySize) < pageW - usedOnLine - gap) {
    lineAfter = lineAfter ? `${lineAfter} ${afterWords[ai]}` : afterWords[ai];
    ai++;
  }
  // pad with neutral filler so every page reads as a full, dense page (it is blurred away anyway)
  const padBefore = [FILLER[(i + 1) % FILLER.length], FILLER[(i + 4) % FILLER.length]].join(" ");
  const padAfter = [FILLER[(i + 2) % FILLER.length], FILLER[(i + 3) % FILLER.length], FILLER[i % FILLER.length]].join(" ");
  const above = wrap(`${padBefore} ${restBefore}`, font.family, font.weight, bodySize, pageW).slice(-9);
  const below = wrap(`${afterWords.slice(ai).join(" ")} ${padAfter}`, font.family, font.weight, bodySize, pageW).slice(0, 12);
  const title = str(page, "title");
  const blurAt = (d: number) => `blur(${Math.min(9, Math.abs(d) * 1.7) * L.u}px)`;
  const lineStyle = (d: number): React.CSSProperties => ({
    position: "absolute",
    left: pageL,
    top: cy - bodySize * 0.66 + d * lineH,
    fontFamily: font.family,
    fontWeight: font.weight,
    fontSize: bodySize,
    lineHeight: 1.3,
    color: paper.ink,
    whiteSpace: "nowrap",
    filter: blurAt(d),
    opacity: 1 - Math.min(0.35, Math.abs(d) * 0.04),
  });
  const seed = 3 + i * 7;

  // the sheet is bigger than the frame, so a pull-back ("reveal") shows more page, not its edge
  const ox = L.width * 0.35;
  const oy = L.height * 0.25;
  return (
    <div style={{ position: "absolute", left: -ox, top: -oy, width: L.width + 2 * ox, height: L.height + 2 * oy, background: paper.bg, boxShadow: `0 ${30 * L.u}px ${80 * L.u}px rgba(0,0,0,0.6)` }}>
      {paper.wrinkle > 0 ? (
        <svg width={L.width + 2 * ox} height={L.height + 2 * oy} style={{ position: "absolute", inset: 0, opacity: paper.wrinkle, mixBlendMode: "multiply" }}>
          <filter id={`crumple${i}`}>
            <feTurbulence type="fractalNoise" baseFrequency={0.006 + (i % 3) * 0.002} numOctaves={4} seed={seed} result="n" />
            <feDiffuseLighting in="n" lightingColor="#ffffff" surfaceScale={6} result="lit">
              <feDistantLight azimuth={225 + (i % 4) * 20} elevation={42} />
            </feDiffuseLighting>
          </filter>
          <rect width="100%" height="100%" filter={`url(#crumple${i})`} />
        </svg>
      ) : null}
      <div style={{ position: "absolute", left: ox, top: oy, width: L.width, height: L.height }}>
      {title ? (
        <div style={{ ...lineStyle(-(above.length + 1.6)), fontFamily: "'Anton', 'Noto Sans Telugu', sans-serif", fontWeight: 400, fontSize: bodySize * 1.35 }}>{title}</div>
      ) : null}
      {above.map((t, j) => (
        <div key={`a${j}`} style={lineStyle(j - above.length)}>{t}</div>
      ))}
      <div style={{ ...lineStyle(0), filter: undefined, opacity: 1 }}>
        {lineBefore ? <span style={{ filter: "blur(0.6px)" }}>{lineBefore} </span> : null}
      </div>
      {hlOn ? (
        <div style={{ position: "absolute", left: boxL, top: cy - (size * 1.32) / 2, width: boxW * hl, height: size * 1.32, background: hlColor, borderRadius: 4 * L.u, transform: "rotate(-0.6deg)" }} />
      ) : null}
      <div style={{ position: "absolute", left: boxL + (boxW - pw) / 2, top: cy - size * 0.66, fontFamily: TELUGU_FONT_STACK, fontWeight: 900, fontSize: size, lineHeight: 1.3, color: hlOn && hl > 0.5 ? "#0B0E14" : paper.ink, whiteSpace: "nowrap" }}>{phrase}</div>
      {lineAfter ? (
        <div style={{ position: "absolute", left: boxL + boxW + gap * 0.5, top: cy - bodySize * 0.66, fontFamily: font.family, fontWeight: font.weight, fontSize: bodySize, lineHeight: 1.3, color: paper.ink, whiteSpace: "nowrap", filter: "blur(0.6px)" }}>{lineAfter}</div>
      ) : null}
      {below.map((t, j) => (
        <div key={`b${j}`} style={lineStyle(j + 1)}>{t}</div>
      ))}
      </div>
    </div>
  );
};
