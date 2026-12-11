import React from "react";
import { fitTextOnNLines } from "@remotion/layout-utils";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useLayout } from "../core/layout";
import { resolveAsset } from "../core/Media";
import { EASE_OUT } from "../core/motion";
import { ProScene, ProTheme } from "../core/ProScene";
import { useFontsReady } from "../core/fonts";
import { Speaker } from "./CutStyles";
import { num, objs, ProTemplateProps, str } from "./shared";

/**
 * pro_newspaper — Vox-style newspaper animation + "newspaper transition".
 *
 * A clipping on crumpled newsprint SLAMS in (zoom from 1.5x with motion blur, overshoot, settle),
 * then the edit plays on it: red date tag pops, the key headline words get a yellow marker wipe,
 * the deck lines get highlighted, the masthead fades in, a B&W cut-out (red sticker edge) slides
 * in on the right. The paper "boils" on twos (tiny stepped jitter) like stop-motion print.
 * Every next clipping slams in over the last one, which is pushed back and darkened: that stack
 * is the newspaper transition.
 *
 * props: clippings[] — { publication, date, headline, highlight[], deck, image (cut-out PNG),
 *        illustration (true = original drawn person when you have no cut-out), atSec, tilt }
 *        (or the same fields directly on props for one clipping)
 *        enter "slam" (default) | "slide" | "drop";  stepped (default true);  y (0-1 top of the clipping)
 * Text you put on a clipping is your own summary of the story; never copy a real masthead logo —
 * publication is drawn as plain serif type.
 */

type Clip = Record<string, unknown>;

const isLatin = (s: string) => /^[\x20-\x7E‘’“”—–…₹]*$/.test(s);
const serif = (s: string) => (isLatin(s) ? "'Noto Serif', 'Noto Serif Telugu', serif" : "'Noto Serif Telugu', 'Noto Serif', serif");

/** deterministic tiny jitter that changes every 2 frames (animation on twos) */
function boil(frame: number, seed: number, amp: number): { x: number; y: number; r: number } {
  const k = Math.floor(frame / 2) + seed * 13;
  const h = (n: number) => {
    const v = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453;
    return v - Math.floor(v) - 0.5;
  };
  return { x: h(k) * amp, y: h(k + 7) * amp, r: h(k + 3) * 0.3 };
}

export const ProNewspaper: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const list0 = objs(props, "clippings");
  const clips: Clip[] = list0.length ? list0 : [props];
  const n = clips.length;
  const starts = clips.map((c, k) => Math.round((Number.isFinite(Number(c.atSec)) ? Number(c.atSec) : (k * durationInFrames) / n / fps) * fps));
  const stepped = props.stepped !== false;
  const f = stepped ? frame - (frame % 2) : frame;

  return (
    <ProScene theme={theme} move="none" debugSafe={debugSafe} background={<Desk />}>
      {clips.map((c, k) => {
        const s = starts[k];
        if (frame < s) return null;
        const next = k + 1 < n ? starts[k + 1] : Infinity;
        const behind = frame >= next ? interpolate(frame, [next, next + 8], [0, 1], { extrapolateRight: "clamp", easing: EASE_OUT }) : 0;
        const covered = k + 2 < n && frame >= starts[k + 2] + 10; // two layers down: stop drawing
        if (covered) return null;
        return <Clipping key={k} c={c} k={k} start={s} f={f} frame={frame} behind={behind} enterKind={str(props, "enter", "slam")} topY={num(props, "y", 0.44)} theme={theme} />;
      })}
    </ProScene>
  );
};

/** Dark desk with a faint dot grid (the surface the clippings land on). */
const Desk: React.FC = () => {
  const L = useLayout();
  return (
    <AbsoluteFill style={{ background: "#3A3B3E" }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.10) 18%, transparent 20%)", backgroundSize: `${34 * L.u}px ${34 * L.u}px` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.08), rgba(0,0,0,0.45) 100%)" }} />
    </AbsoluteFill>
  );
};

const Clipping: React.FC<{ c: Clip; k: number; start: number; f: number; frame: number; behind: number; enterKind: string; topY: number; theme: ProTheme }> = ({ c, k, start, f, frame, behind, enterKind, topY, theme }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const L = useLayout();
  const local = f - start;
  const p = spring({ frame: local, fps, config: { damping: 13, stiffness: 170, mass: 0.8 } });
  const tilt = Number.isFinite(Number(c.tilt)) ? Number(c.tilt) : [-1.4, 1.1, -0.8, 1.6][k % 4];
  let scale = 1;
  let ty = 0;
  let blur = 0;
  let rot = tilt;
  if (enterKind === "slide") {
    ty = (1 - p) * L.height * 0.7;
    blur = (1 - Math.min(1, p)) * 18 * L.u;
  } else if (enterKind === "drop") {
    scale = interpolate(p, [0, 1], [1.25, 1]);
    ty = (1 - p) * -L.height * 0.15;
    rot = tilt + (1 - p) * 8;
  } else {
    scale = interpolate(p, [0, 1], [1.55, 1]);
    blur = Math.max(0, 1 - p * 1.25) * 26 * L.u;
    rot = tilt + (1 - p) * (k % 2 ? -6 : 6);
  }
  const push = interpolate(frame - start, [0, durationInFrames], [1, 1.06], { extrapolateLeft: "clamp" });
  const j = boil(f, k + 1, 3 * L.u);
  const pushedBack = 1 - 0.07 * behind;

  const W = L.width * (L.isVertical ? 0.92 : 0.7);
  const left = (L.width - W) / 2;
  const top = L.height * topY;
  const pad = 46 * L.u;
  const hasPic = Boolean(str(c, "image")) || Boolean(c.illustration);
  const textW = (hasPic ? W * 0.64 : W) - pad * 2;
  const headline = str(c, "headline");
  const hlWords = new Set((Array.isArray(c.highlight) ? (c.highlight as unknown[]).map(String) : []).flatMap((w) => w.split(/\s+/)));
  const hFont = serif(headline);
  let hSize = L.type.h1 * 1.05;
  try {
    hSize = Math.max(L.type.h2 * 0.8, fitTextOnNLines({ text: headline || " ", maxLines: 4, maxBoxWidth: textW, fontFamily: hFont, fontWeight: "800", maxFontSize: L.type.h1 * 1.05, validateFontIsLoaded: false }).fontSize);
  } catch {
    /* keep default */
  }
  const deck = str(c, "deck");
  const pub = str(c, "publication");
  const date = str(c, "date");
  const words = headline.split(/\s+/).filter(Boolean);
  // edit beats (frames after the clipping lands)
  const tDate = 5;
  const tHead = 9;
  const hlIdx = words.map((w) => hlWords.has(w.replace(/[‘’“”"',.!?:;]/g, "")) || hlWords.has(w));
  const nHl = hlIdx.filter(Boolean).length;
  const tDeck = tHead + Math.max(1, nHl) * 3 + 6;
  const tPub = tDeck + 8;
  const tPic = 6;
  const wipe = (t0: number, len: number) => interpolate(local, [t0, t0 + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });

  let hlCount = 0;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: W,
        transformOrigin: "50% 50%",
        transform: `translateY(-50%) translate(${j.x}px, ${ty + j.y}px) scale(${scale * push * pushedBack}) rotate(${rot + j.r}deg)`,
        filter: `${blur > 0.2 ? `blur(${blur}px) ` : ""}brightness(${1 - 0.45 * behind})`,
      }}
    >
      <div style={{ position: "relative", background: "#ECE8DF", padding: pad, overflow: "hidden", boxShadow: `0 ${24 * L.u}px ${60 * L.u}px rgba(0,0,0,0.55)`, clipPath: "polygon(0 1%, 6% 0, 19% 1.2%, 33% 0.2%, 52% 1%, 70% 0, 86% 1.1%, 100% 0.3%, 99.4% 99%, 85% 100%, 66% 98.8%, 47% 100%, 28% 98.9%, 11% 100%, 0.5% 99.2%)" }}>
        {/* crumpled newsprint + dot grid + halftone */}
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.5, mixBlendMode: "multiply" }}>
          <filter id={`np${k}`}>
            <feTurbulence type="fractalNoise" baseFrequency={0.009} numOctaves={4} seed={5 + k * 9} result="n" />
            <feDiffuseLighting in="n" lightingColor="#ffffff" surfaceScale={5} result="lit">
              <feDistantLight azimuth={230 + k * 25} elevation={45} />
            </feDiffuseLighting>
          </filter>
          <rect width="100%" height="100%" filter={`url(#np${k})`} />
        </svg>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(0,0,0,0.13) 16%, transparent 18%)", backgroundSize: `${26 * L.u}px ${26 * L.u}px` }} />
        <div style={{ position: "relative", width: textW, display: "flex", flexDirection: "column", gap: 18 * L.u }}>
          {date ? (
            <div style={{ alignSelf: "flex-start", background: theme.accent2, color: "#fff", fontFamily: serif(date), fontWeight: 700, fontSize: L.type.min * 0.9, padding: `${4 * L.u}px ${14 * L.u}px`, transform: `scale(${interpolate(wipe(tDate, 4), [0, 1], [0.6, 1])})`, transformOrigin: "left center", opacity: wipe(tDate, 2) }}>{date}</div>
          ) : null}
          <div style={{ fontFamily: hFont, fontWeight: 800, fontSize: hSize, lineHeight: 1.22, color: "#141414" }}>
            {words.map((w, i) => {
              const on = hlIdx[i];
              const q = on ? wipe(tHead + 3 * hlCount++, 4) : 0;
              return (
                <span key={i} style={{ backgroundImage: on ? `linear-gradient(${theme.accent}, ${theme.accent})` : undefined, backgroundRepeat: "no-repeat", backgroundSize: `${q * 100}% 86%`, backgroundPosition: "0 60%", padding: on ? `0 ${hSize * 0.06}px` : undefined, display: "inline", WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone" }}>
                  {w}
                </span>
              );
            }).flatMap((el, i) => (i ? [" ", el] : [el]))}
          </div>
          {deck ? (
            <div style={{ fontFamily: serif(deck), fontWeight: 700, fontSize: L.type.body * 0.9, lineHeight: 1.42, color: "#2A2A2A" }}>
              <span style={{ backgroundImage: `linear-gradient(${theme.accent}, ${theme.accent})`, backgroundRepeat: "no-repeat", backgroundSize: `${wipe(tDeck, 10) * 100}% 78%`, backgroundPosition: "0 70%", WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone" }}>{deck}</span>
            </div>
          ) : null}
          {pub ? (
            <div style={{ display: "flex", alignItems: "center", gap: 18 * L.u, opacity: wipe(tPub, 6) }}>
              <span style={{ fontFamily: serif(pub), fontWeight: 800, fontStyle: "italic", fontSize: L.type.label, color: "#141414", whiteSpace: "nowrap" }}>{pub}</span>
              <span style={{ flex: 1, height: 3 * L.u, background: "#141414", transformOrigin: "left", transform: `scaleX(${wipe(tPub, 10)})` }} />
            </div>
          ) : null}
        </div>
      </div>
      {hasPic ? <Cutout c={c} k={k} W={W} local={local} t0={tPic} theme={theme} /> : null}
    </div>
  );
};

/** B&W cut-out with a red sticker edge, sliding in from the right and breaking the clipping's frame. */
const Cutout: React.FC<{ c: Clip; k: number; W: number; local: number; t0: number; theme: ProTheme }> = ({ c, k, W, local, t0, theme }) => {
  const L = useLayout();
  const q = interpolate(local, [t0, t0 + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const img = str(c, "image");
  const red = theme.accent2;
  const edge = `drop-shadow(0 0 ${3 * L.u}px ${red}) drop-shadow(0 0 ${3 * L.u}px ${red}) drop-shadow(0 ${14 * L.u}px ${20 * L.u}px rgba(0,0,0,0.5))`;
  const h = W * 0.62;
  return (
    <div style={{ position: "absolute", right: -W * 0.04, bottom: -W * 0.02, width: W * 0.46, height: h, display: "flex", alignItems: "flex-end", justifyContent: "center", transform: `translateX(${(1 - q) * W * 0.5}px)`, opacity: Math.min(1, q * 2) }}>
      {img ? (
        <Img src={resolveAsset(img)} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", filter: `grayscale(1) contrast(1.25) ${edge}` }} />
      ) : (
        <div style={{ filter: `grayscale(1) contrast(1.2) ${edge}` }}>
          <Speaker i={k * 3 + 1} size={W * 0.36} talking={false} outline={false} />
        </div>
      )}
    </div>
  );
};

