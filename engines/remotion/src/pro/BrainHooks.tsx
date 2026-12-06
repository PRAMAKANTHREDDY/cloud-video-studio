import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { TELUGU_FONT_STACK, useLayout } from "../core/layout";
import { EASE_OUT } from "../core/motion";
import { ProScene } from "../core/ProScene";
import { useFontsReady } from "../core/fonts";
import { Bed, Fill, Sticker } from "./EditorialStyles";
import { num, ProTemplateProps, str } from "./shared";

/*
 * Brain-hook styles (Dec 2026): small, light templates that make people keep watching.
 * Pictures are always shown whole (no crop); text stays small.
 */

/** Framed whole picture in the middle of the screen (shared by the styles below). */
const Frame: React.FC<{ src: string; w: number; h: number; y?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ src, w, h, y, children, style }) => {
  const L = useLayout();
  const top = y ?? L.safe.top + (L.captionBand.top - L.safe.top - h) / 2;
  return (
    <div style={{ position: "absolute", left: (L.width - w) / 2, top, width: w, height: h, borderRadius: 18 * L.u, overflow: "hidden",
      border: `${4 * L.u}px solid rgba(255,255,255,0.85)`, boxShadow: `0 ${30 * L.u}px ${70 * L.u}px rgba(0,0,0,0.6)`, ...style }}>
      <Fill src={src} />
      {children}
    </div>
  );
};

/**
 * pro_mystery — open loop: the picture is hidden behind heavy blur and a big "?".
 * If revealAtSec is set (inside this scene) it un-blurs with a flash; otherwise it stays hidden
 * and a later scene shows the same picture (the pay-off).
 * props: media, sticker?, kicker?, revealAtSec?
 */
export const ProMystery: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const src = str(props, "media") || str(props, "image");
  const rv = props.revealAtSec !== undefined ? Math.round(num(props, "revealAtSec", 99) * fps) : 1e9;
  const r = interpolate(frame, [rv, rv + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const blur = interpolate(r, [0, 1], [38, 0]) * L.u;
  const q = spring({ frame: frame - 3, fps, config: { damping: 9, mass: 0.6 } });
  const wob = Math.sin(frame / 5) * 4;
  const w = L.width * 0.86, h = w * 0.72;
  const flash = frame < rv ? 0 : interpolate(frame, [rv, rv + 5], [0.7, 0], { extrapolateRight: "clamp" });
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<Bed src={src} />}>
      <Frame src={src} w={w} h={h}>
        <AbsoluteFill style={{ backdropFilter: `blur(${blur}px) brightness(${interpolate(r, [0, 1], [0.6, 1])})` }} />
        {r < 1 ? (
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: 1 - r }}>
            <div style={{ fontFamily: "'Noto Sans', sans-serif", fontWeight: 900, fontSize: 300 * L.u * q, color: theme.accent, transform: `rotate(${wob}deg)`,
              textShadow: `0 0 ${40 * L.u}px ${theme.accent}, 0 ${10 * L.u}px ${30 * L.u}px rgba(0,0,0,0.8)` }}>?</div>
          </AbsoluteFill>
        ) : null}
      </Frame>
      <div style={{ position: "absolute", left: L.safe.left, top: L.safe.top - 10 * L.u }}>
        <Sticker text={str(props, "kicker")} bg={theme.accent2} color="#fff" at={2} rotate={0} size={L.type.label} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: L.safe.top + (L.captionBand.top - L.safe.top + h) / 2 + 30 * L.u, textAlign: "center" }}>
        <Sticker text={str(props, "sticker")} at={8} rotate={-2} />
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </ProScene>
  );
};

/**
 * pro_rank — countdown item: a big "#3" slams in, then the picture card and a short label.
 * props: rank (number), media, label, kicker?
 */
export const ProRank: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const src = str(props, "media") || str(props, "image");
  const slam = spring({ frame, fps, config: { damping: 11, mass: 0.7, stiffness: 170 } });
  const card = spring({ frame: frame - 6, fps, config: { damping: 14 } });
  const w = L.width * 0.84, h = w * 0.66;
  const y = L.safe.top + 230 * L.u;
  const shake = frame < 8 ? Math.sin(frame * 2.4) * 8 * L.u * (1 - frame / 8) : 0;
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<Bed src={src} />}>
      <div style={{ position: "absolute", left: 0, right: 0, top: L.safe.top - 20 * L.u, textAlign: "center", transform: `translateX(${shake}px) scale(${interpolate(slam, [0, 1], [2.4, 1])})`, opacity: slam }}>
        <span style={{ fontFamily: "'Noto Sans', sans-serif", fontWeight: 900, fontSize: 210 * L.u, color: theme.accent, textShadow: `0 ${8 * L.u}px ${30 * L.u}px rgba(0,0,0,0.8)` }}>#{Math.round(num(props, "rank", 1))}</span>
      </div>
      <Frame src={src} w={w} h={h} y={y} style={{ transform: `translateY(${interpolate(card, [0, 1], [L.height * 0.6, 0])}px) rotate(${interpolate(card, [0, 1], [6, -1])}deg)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: y + h + 40 * L.u, textAlign: "center" }}>
        <Sticker text={str(props, "label")} at={12} rotate={-1.5} />
      </div>
    </ProScene>
  );
};

/**
 * pro_slider — before/after (or A vs B) comparison: a divider sweeps across one frame,
 * revealing B over A. Both pictures are shown whole in the same frame.
 * props: a{media,label}, b{media,label}, sweepSec? (default 1.6)
 */
export const ProSlider: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const a = (props.a ?? {}) as Record<string, unknown>;
  const b = (props.b ?? {}) as Record<string, unknown>;
  const sweep = num(props, "sweepSec", 1.6) * fps;
  // goes 0 -> 100% (B fully shown), then eases back to 50% so both stay visible
  const pos = interpolate(frame, [8, 8 + sweep, 8 + sweep + 14], [0, 100, 50], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const w = L.width * 0.9, h = w * 1.05;
  const top = L.safe.top + (L.captionBand.top - L.safe.top - h) / 2;
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<Bed src={str(a, "media")} />}>
      <div style={{ position: "absolute", left: (L.width - w) / 2, top, width: w, height: h, borderRadius: 18 * L.u, overflow: "hidden", border: `${4 * L.u}px solid rgba(255,255,255,0.85)` }}>
        <Fill src={str(a, "media")} push={0} />
        <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${100 - pos}%)` }}>
          <Fill src={str(b, "media")} push={0} />
        </AbsoluteFill>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${100 - pos}%`, width: 6 * L.u, marginLeft: -3 * L.u, background: "#fff", boxShadow: `0 0 ${20 * L.u}px ${theme.accent}` }} />
        <div style={{ position: "absolute", left: 18 * L.u, top: 18 * L.u }}><Sticker text={str(a, "label")} bg={theme.accent2} color="#fff" at={4} rotate={0} size={L.type.label} /></div>
        <div style={{ position: "absolute", right: 18 * L.u, top: 18 * L.u }}><Sticker text={str(b, "label")} at={10} rotate={0} size={L.type.label} /></div>
      </div>
    </ProScene>
  );
};

/**
 * pro_ticker — a live counter that keeps climbing (money lost, people affected...).
 * props: media, from, to, prefix?, suffix?, label, kicker?, rateSec? (seconds to reach `to`)
 */
export const ProTicker: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const from = num(props, "from", 0), to = num(props, "to", 100000);
  const dur = num(props, "rateSec", durationInFrames / fps - 0.3) * fps;
  const v = interpolate(frame, [4, 4 + dur], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shown = Math.round(v).toLocaleString("en-IN");
  const blink = Math.floor(frame / 8) % 2 === 0;
  const w = L.width * 0.86;
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<Bed src={str(props, "media")} tint="rgba(40,0,0,0.5)" />}>
      <Frame src={str(props, "media")} w={w} h={w * 0.62} y={L.safe.top + 60 * L.u} />
      <div style={{ position: "absolute", left: (L.width - w) / 2, width: w, top: L.safe.top + 60 * L.u + w * 0.62 + 40 * L.u, padding: `${24 * L.u}px ${30 * L.u}px`, boxSizing: "border-box",
        background: "rgba(10,10,14,0.85)", border: `${3 * L.u}px solid ${theme.accent2}`, borderRadius: 20 * L.u }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 * L.u }}>
          <div style={{ width: 22 * L.u, height: 22 * L.u, borderRadius: "50%", background: theme.accent2, opacity: blink ? 1 : 0.25 }} />
          <Sticker text={str(props, "kicker") || "LIVE"} bg={theme.accent2} color="#fff" at={0} rotate={0} size={L.type.label} />
        </div>
        <div style={{ fontFamily: "'Noto Sans', sans-serif", fontWeight: 900, fontSize: L.type.display * 1.05, color: "#fff", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", marginTop: 8 * L.u }}>
          {str(props, "prefix")}{shown}<span style={{ fontSize: L.type.h2, color: theme.accent2, marginLeft: 10 * L.u }}>{str(props, "suffix")} ▲</span>
        </div>
        <div style={{ fontFamily: TELUGU_FONT_STACK, fontWeight: 800, fontSize: L.type.body, color: "rgba(255,255,255,0.9)" }}>{str(props, "label")}</div>
      </div>
    </ProScene>
  );
};

/**
 * pro_typed — a short line types itself out in a small dark card (like a message or a search),
 * then a glitch flick. Keeps the picture behind it visible.
 * props: media, text (short), kicker?
 */
export const ProTyped: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const L = useLayout();
  useFontsReady();
  const text = str(props, "text");
  const chars = Array.from(text);
  const typeEnd = Math.min(durationInFrames - 12, 6 + chars.length * 2.2);
  const n = Math.round(interpolate(frame, [6, typeEnd], [0, chars.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const cursor = Math.floor(frame / 9) % 2 === 0;
  const glitch = frame > typeEnd && frame < typeEnd + 5;
  const w = L.width * 0.86;
  void fps;
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe} background={<Bed src={str(props, "media")} />}>
      <Frame src={str(props, "media")} w={w} h={w * 0.66} y={L.safe.top + 60 * L.u} />
      <div style={{ position: "absolute", left: (L.width - w) / 2, width: w, top: L.safe.top + 60 * L.u + w * 0.66 + 40 * L.u, padding: `${26 * L.u}px ${30 * L.u}px`, boxSizing: "border-box",
        background: "rgba(8,12,10,0.9)", border: `${2 * L.u}px solid rgba(74,222,128,0.6)`, borderRadius: 16 * L.u,
        transform: glitch ? `translateX(${(frame % 2 ? 1 : -1) * 10 * L.u}px)` : undefined, textShadow: glitch ? `-${4 * L.u}px 0 #f0f, ${4 * L.u}px 0 #0ff` : undefined }}>
        <div style={{ fontFamily: "'Noto Sans Mono', monospace", fontSize: L.type.label * 0.8, color: "rgba(74,222,128,0.8)", marginBottom: 8 * L.u }}>{str(props, "kicker") || "> _"}</div>
        <div style={{ fontFamily: TELUGU_FONT_STACK, fontWeight: 800, fontSize: L.type.h2 * 0.85, lineHeight: 1.35, color: "#E5FFE9" }}>
          {chars.slice(0, n).join("")}<span style={{ opacity: cursor ? 1 : 0, color: "#4ADE80" }}>▌</span>
        </div>
      </div>
    </ProScene>
  );
};
