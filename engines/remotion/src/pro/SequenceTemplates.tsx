import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { TELUGU_FONT_STACK, TELUGU_LINE_HEIGHT, useLayout } from "../core/layout";
import { resolveAsset, Scrims, SmartMedia } from "../core/Media";
import { EASE_IN_OUT, enter } from "../core/motion";
import { ProScene, Zone } from "../core/ProScene";
import { Headline, Kicker, SubLine } from "../core/Text";
import { list, objs, ProTemplateProps, str } from "./shared";

/** Splits the scene evenly between N items (or uses item.atSec). Returns active index + local frame. */
function useSteps(count: number, atSec: (number | undefined)[]) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const step = durationInFrames / Math.max(1, count);
  const starts = Array.from({ length: count }, (_, i) => (Number.isFinite(atSec[i]) ? Math.round((atSec[i] as number) * fps) : Math.round(i * step)));
  let idx = 0;
  starts.forEach((s, i) => {
    if (frame >= s) idx = i;
  });
  return { idx, starts, local: frame - starts[idx], frame, fps };
}

/**
 * pro_timeline — ONE big event at a time (readable on phones), year counter rolls between
 * events, progress rail fills, photo behind each event.
 * props: items:[{year, text, image, atSec}], title
 */
export const ProTimeline: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const L = useLayout();
  const items = objs(props, "items");
  const { idx, starts, local, fps } = useSteps(items.length, items.map((it) => (it.atSec === undefined ? undefined : Number(it.atSec))));
  const it = items[idx] ?? {};
  const prevYear = Number(str(items[Math.max(0, idx - 1)] ?? {}, "year"));
  const curYear = Number(str(it, "year"));
  const roll = interpolate(local, [0, fps * 0.5], [0, 1], { extrapolateRight: "clamp", easing: EASE_IN_OUT });
  const yearShown = Number.isFinite(prevYear) && Number.isFinite(curYear) && idx > 0 ? Math.round(prevYear + (curYear - prevYear) * roll) : str(it, "year");
  const railP = (idx + Math.min(1, local / (fps * 0.6))) / Math.max(1, items.length);

  return (
    <ProScene
      theme={theme}
      move="none"
      beats={starts}
      debugSafe={debugSafe}
      background={
        <>
          {items.map((x, i) =>
            str(x, "image") ? (
              <AbsoluteFill key={i} style={{ opacity: i === idx ? Math.min(1, local / 6) : 0 }}>
                <SmartMedia src={str(x, "image")} move={i % 2 ? "pan_left" : "push_in"} fit="cover" darken={0.45} beats={[]} />
              </AbsoluteFill>
            ) : null,
          )}
          <Scrims top={0.7} bottom={0.6} />
        </>
      }
    >
      <Zone top={L.headlineZone.top}>
        <Kicker text={str(props, "title")} bg={theme.accent2} />
      </Zone>
      <Zone top={L.height * (L.isVertical ? 0.24 : 0.24)} bottom={L.captionBand.top - 30 * L.u} align="center" gap={20 * L.u}>
        <div
          style={{
            fontFamily: "'Noto Sans', sans-serif",
            fontWeight: 900,
            fontSize: L.type.display * 1.5,
            lineHeight: 1,
            color: theme.accent,
            fontVariantNumeric: "tabular-nums",
            textShadow: `0 ${10 * L.u}px ${40 * L.u}px rgba(0,0,0,0.7)`,
          }}
        >
          {yearShown}
        </div>
        <Headline key={idx} text={str(it, "text")} size="h1" maxLines={3} highlight={list(it, "highlight")} accent={theme.accent} delay={starts[idx] + 4} />
      </Zone>
      {/* progress rail with dots */}
      <div style={{ position: "absolute", left: L.safe.left, width: L.safe.right - L.safe.left, top: L.captionBand.top - 18 * L.u, height: 8 * L.u, background: "rgba(255,255,255,0.2)", borderRadius: 4 * L.u }}>
        <div style={{ width: `${railP * 100}%`, height: "100%", background: theme.accent, borderRadius: 4 * L.u }} />
        {items.map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${((i + 0.5) / items.length) * 100}%`,
              top: -10 * L.u,
              width: 28 * L.u,
              height: 28 * L.u,
              marginLeft: -14 * L.u,
              borderRadius: "50%",
              background: i <= idx ? theme.accent : "#333",
              border: `${4 * L.u}px solid #0B0E14`,
            }}
          />
        ))}
      </div>
    </ProScene>
  );
};

/**
 * pro_list — "3 reasons" style: numbered points revealed one by one, previous points shrink
 * into a stack so the newest point is always the biggest thing on screen.
 * props: title, items:[{title, image, atSec}] (or items: ["text", ...])
 */
export const ProList: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const L = useLayout();
  const raw = Array.isArray(props.items) ? (props.items as unknown[]) : [];
  const items = raw.map((x) => (typeof x === "string" ? { title: x } : (x as Record<string, unknown>)));
  const { idx, starts, frame, fps } = useSteps(items.length, items.map((it) => (it.atSec === undefined ? undefined : Number(it.atSec))));
  const cur = items[idx] ?? {};
  const img = str(cur, "image");
  return (
    <ProScene
      theme={theme}
      move="none"
      beats={starts}
      debugSafe={debugSafe}
      background={img ? (<><SmartMedia key={idx} src={img} move="push_in" fit="cover" darken={0.6} beats={[]} /><Scrims /></>) : undefined}
    >
      <Zone top={L.headlineZone.top}>
        <Headline text={str(props, "title")} size="h2" maxLines={2} highlight={list(props, "highlight")} accent={theme.accent} />
      </Zone>
      <Zone top={L.headlineZone.top + L.type.h2 * 3} bottom={L.captionBand.top - 20 * L.u} align="center" gap={22 * L.u}>
        {items.slice(0, idx + 1).map((it, i) => {
          const active = i === idx;
          const p = enter(frame, fps, starts[i]);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 26 * L.u,
                width: "100%",
                padding: `${(active ? 26 : 12) * L.u}px ${30 * L.u}px`,
                borderRadius: 24 * L.u,
                background: active ? theme.accent : "rgba(255,255,255,0.1)",
                color: active ? "#0B0E14" : "rgba(255,255,255,0.75)",
                transform: `translateX(${(1 - p) * -L.width}px)`,
                fontFamily: TELUGU_FONT_STACK,
              }}
            >
              <div style={{ fontFamily: "'Noto Sans', sans-serif", fontWeight: 900, fontSize: active ? L.type.h1 : L.type.body }}>{i + 1}</div>
              <div style={{ fontWeight: 800, fontSize: active ? L.type.h2 : L.type.label * 1.1, lineHeight: TELUGU_LINE_HEIGHT }}>{str(it, "title")}</div>
            </div>
          );
        })}
      </Zone>
    </ProScene>
  );
};

/**
 * pro_chapter — chapter card for long-form (16:9) and part breaks in Shorts.
 * props: number ("01"), title, subtitle, image
 */
export const ProChapter: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const wipe = interpolate(frame, [0, fps * 0.45], [0, 1], { extrapolateRight: "clamp", easing: EASE_IN_OUT });
  const img = str(props, "image");
  return (
    <ProScene
      theme={theme}
      move="push_in"
      beats={beats}
      debugSafe={debugSafe}
      background={img ? <SmartMedia src={img} move="pull_out" fit="cover" darken={0.65} beats={[]} /> : undefined}
    >
      <AbsoluteFill style={{ background: theme.accent, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`, opacity: 0.92 - interpolate(frame, [fps * 0.5, fps * 0.9], [0, 0.92], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
      <Zone top={L.safe.top} bottom={L.captionBand.top} align="center" gap={20 * L.u}>
        <div style={{ fontFamily: "'Noto Sans', sans-serif", fontWeight: 900, fontSize: L.type.display * 1.6, color: theme.accent, lineHeight: 1, opacity: enter(frame, fps, 6) }}>
          {str(props, "number")}
        </div>
        <Headline text={str(props, "title")} size="display" maxLines={2} highlight={list(props, "highlight")} accent={theme.accent} delay={8} />
        <SubLine text={str(props, "subtitle")} delay={16} color={theme.muted} />
      </Zone>
    </ProScene>
  );
};

/**
 * pro_cta — ending. Big question, "comment below" pill and a subscribe nudge, gently looping
 * motion so the last frame never freezes.
 * props: question, highlight[], image, commentPrompt, subscribeText
 */
export const ProCta: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const img = resolveAsset(str(props, "image"));
  const bob = Math.sin(frame / 8) * 8 * L.u;
  const pill = enter(frame, fps, 14);
  return (
    <ProScene
      theme={theme}
      move="push_in"
      beats={beats}
      debugSafe={debugSafe}
      background={img ? (<><SmartMedia src={str(props, "image")} move="push_in" fit="cover" darken={0.55} beats={[]} /><Scrims /></>) : undefined}
    >
      <Zone top={L.headlineZone.top} gap={40 * L.u}>
        <Headline text={str(props, "question")} size="display" maxLines={L.isVertical ? 4 : 2} highlight={list(props, "highlight")} accent={theme.accent} />
      </Zone>
      <Zone top={L.captionBand.top - 260 * L.u} bottom={L.captionBand.top - 20 * L.u} align="end" gap={20 * L.u}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18 * L.u,
            padding: `${22 * L.u}px ${40 * L.u}px`,
            borderRadius: 999,
            background: "#fff",
            color: "#0B0E14",
            fontFamily: TELUGU_FONT_STACK,
            fontWeight: 800,
            fontSize: L.type.body,
            transform: `translateY(${bob}px) scale(${pill})`,
            boxShadow: `0 ${16 * L.u}px ${40 * L.u}px rgba(0,0,0,0.5)`,
          }}
        >
          💬 {str(props, "commentPrompt", "కామెంట్ లో చెప్పండి")}
        </div>
        {str(props, "subscribeText") ? (
          <div style={{ background: "#FF0033", color: "#fff", fontFamily: TELUGU_FONT_STACK, fontWeight: 800, fontSize: L.type.label, padding: `${12 * L.u}px ${28 * L.u}px`, borderRadius: 12 * L.u, opacity: enter(frame, fps, 24) }}>
            {str(props, "subscribeText")}
          </div>
        ) : null}
      </Zone>
    </ProScene>
  );
};
