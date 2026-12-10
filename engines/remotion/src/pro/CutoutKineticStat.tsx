import React from "react";
import { fitText } from "@remotion/layout-utils";
import { useFontsReady } from "../core/fonts";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { TELUGU_FONT_STACK, useLayout } from "../core/layout";
import { resolveAsset, SmartMedia } from "../core/Media";
import { enter, impactShake } from "../core/motion";
import { ProScene, Zone } from "../core/ProScene";
import { Headline, Kicker, SubLine } from "../core/Text";
import { list, move, num, ProTemplateProps, str } from "./shared";

/**
 * pro_cutout — trending "text behind subject": giant word wall behind a transparent PNG cutout
 * of the person/object, which rises in with a spring and a white sticker glow.
 * props: cutout (PNG with alpha), bgImage (optional, gets blurred), bigText, title, highlight[], kicker
 */
export const ProCutout: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const cut = resolveAsset(str(props, "cutout") || str(props, "image"));
  const bigText = str(props, "bigText", str(props, "title")).toUpperCase();
  const bg = str(props, "bgImage");
  const rise = enter(frame, fps, 2, false);
  const textP = enter(frame, fps, 0);
  const drift = interpolate(frame, [0, L.durationInFrames], [0, -60 * L.u]);
  useFontsReady();
  let wallSize = L.type.display * (L.isVertical ? 1.9 : 1.6);
  try {
    const longest = bigText.split(/\s+/).sort((a, b) => b.length - a.length)[0] || bigText;
    wallSize = Math.min(wallSize * 1.6, fitText({ text: longest, withinWidth: L.width * 0.94, fontFamily: TELUGU_FONT_STACK, fontWeight: 900, validateFontIsLoaded: false }).fontSize);
  } catch {
    /* keep default */
  }

  return (
    <ProScene
      theme={theme}
      move={move(props, "push_in")}
      beats={beats}
      debugSafe={debugSafe}
      background={
        bg ? (
          <AbsoluteFill style={{ filter: `blur(${18 * L.u}px) brightness(0.45)` }}>
            <SmartMedia src={bg} move="pull_out" fit="cover" darken={0.2} />
          </AbsoluteFill>
        ) : (
          <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, ${theme.accent2} 0%, ${theme.background} 75%)` }} />
        )
      }
    >
      {/* giant text wall behind subject */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            fontFamily: TELUGU_FONT_STACK,
            fontWeight: 900,
            fontSize: wallSize,
            lineHeight: 1.05,
            color: theme.accent,
            textAlign: "center",
            opacity: 0.95 * textP,
            transform: `translateY(${drift}px) scale(${interpolate(textP, [0, 1], [1.3, 1])})`,
            width: L.width,
            wordBreak: "break-word",
          }}
        >
          {bigText}
        </div>
      </AbsoluteFill>
      {cut ? (
        <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center" }}>
          <Img
            src={cut}
            style={{
              height: L.isVertical ? L.height * 0.62 : L.height * 0.82,
              objectFit: "contain",
              transform: `translateY(${interpolate(rise, [0, 1], [L.height * 0.25, L.isVertical ? -L.height * 0.2 : 0])}px)`,
              filter: `drop-shadow(0 0 ${6 * L.u}px #fff) drop-shadow(0 ${24 * L.u}px ${40 * L.u}px rgba(0,0,0,0.6))`,
            }}
          />
        </AbsoluteFill>
      ) : null}
      <Zone top={L.headlineZone.top}>
        <Kicker text={str(props, "kicker")} bg={theme.accent2} />
        {str(props, "title") && str(props, "bigText") ? (
          <Headline text={str(props, "title")} size="h2" highlight={list(props, "highlight")} accent={theme.accent} delay={8} />
        ) : null}
      </Zone>
    </ProScene>
  );
};

/**
 * pro_kinetic — big kinetic typography for punchlines. Shows `lines` one after another
 * (evenly over the scene, or at `times` seconds), each slamming in with highlight words.
 * props: lines[], times[], highlight[], bgImage (optional), kicker
 */
export const ProKinetic: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const lines = list(props, "lines").length ? list(props, "lines") : [str(props, "title")];
  const times = Array.isArray(props.times) ? (props.times as unknown[]).map((t) => Math.round(Number(t) * fps)) : [];
  const step = L.durationInFrames / Math.max(1, lines.length);
  const starts = lines.map((_, i) => (Number.isFinite(times[i]) ? times[i] : Math.round(i * step)));
  let idx = 0;
  starts.forEach((s, i) => {
    if (frame >= s) idx = i;
  });
  const local = frame - starts[idx];
  const shake = impactShake(local, 1, L.u, 10, 8);
  const bgs = [theme.background, theme.accent2, "#111827"];
  const bgImg = str(props, "bgImage");

  return (
    <ProScene
      theme={theme}
      move="push_in"
      beats={starts}
      flash
      debugSafe={debugSafe}
      background={
        bgImg ? (
          <SmartMedia src={bgImg} move="push_in" fit="cover" darken={L.textTop > L.safe.top ? 0.25 : 0.6} />
        ) : (
          <AbsoluteFill style={{ background: bgs[idx % bgs.length] }} />
        )
      }
    >
      <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px)` }}>
        <Zone top={L.textTop} bottom={L.captionBand.top} align="center">
          <Kicker text={str(props, "kicker")} bg={idx % 3 === 1 ? "#0B0E14" : theme.accent2} />
          <Headline
            key={idx}
            text={lines[idx]}
            size="mega"
            maxLines={L.isVertical ? 4 : 2}
            highlight={list(props, "highlight")}
            accent={idx % 3 === 1 ? "#FFFFFF" : theme.accent}
            accentText={idx % 3 === 1 ? theme.accent2 : "#0B0E14"}
            stagger={1}
            delay={starts[idx]}
          />
        </Zone>
      </AbsoluteFill>
    </ProScene>
  );
};

/**
 * pro_stat — big number count-up with label and a filling bar.
 * props: value (number), prefix, suffix, decimals, label, context, barPercent (0-100), bgImage, kicker
 */
export const ProStat: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const value = num(props, "value", 0);
  const decimals = num(props, "decimals", 0);
  const p = interpolate(frame, [4, Math.min(L.durationInFrames * 0.6, fps * 1.6)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (t) => 1 - Math.pow(1 - t, 3),
  });
  const shown = (value * p).toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const bar = num(props, "barPercent", -1);
  const landed = p >= 0.999;
  const pop = landed ? enter(frame, fps, Math.round(Math.min(L.durationInFrames * 0.6, fps * 1.6))) : 0;
  const bgImg = str(props, "bgImage");
  // Fit the FINAL number (+prefix/suffix) to the safe width so long units never overflow.
  const finalText = `${str(props, "prefix")}${value.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${str(props, "suffix")}`;
  let statSize = L.type.display * (L.isVertical ? 1.5 : 1.7);
  try {
    statSize = Math.min(
      statSize,
      fitText({ text: finalText, withinWidth: (L.safe.right - L.safe.left) * 0.92, fontFamily: "'Noto Sans', 'Noto Sans Telugu', sans-serif", fontWeight: 900, validateFontIsLoaded: false }).fontSize,
    );
  } catch {
    /* keep default */
  }

  return (
    <ProScene
      theme={theme}
      move="push_in"
      beats={beats}
      debugSafe={debugSafe}
      background={bgImg ? <SmartMedia src={bgImg} move="pull_out" fit="cover" darken={0.7} /> : undefined}
    >
      <Zone top={L.headlineZone.top}>
        <Kicker text={str(props, "kicker")} bg={theme.accent2} />
        <SubLine text={str(props, "label")} maxLines={2} />
      </Zone>
      <Zone top={L.height * (L.isVertical ? 0.3 : 0.32)} bottom={L.captionBand.top - 20 * L.u} align="center" gap={34 * L.u}>
        <div
          style={{
            fontFamily: "'Noto Sans', 'Noto Sans Telugu', sans-serif",
            fontWeight: 900,
            fontSize: statSize,
            lineHeight: 1.1,
            color: theme.accent,
            fontVariantNumeric: "tabular-nums",
            transform: `scale(${1 + pop * 0.08 - (landed ? Math.max(0, pop - 1) * 0.08 : 0)})`,
            textShadow: `0 ${12 * L.u}px ${50 * L.u}px rgba(0,0,0,0.6)`,
            whiteSpace: "nowrap",
          }}
        >
          {str(props, "prefix")}
          {shown}
          {str(props, "suffix")}
        </div>
        {bar >= 0 ? (
          <div style={{ width: "86%", height: 34 * L.u, borderRadius: 17 * L.u, background: "rgba(255,255,255,0.14)", overflow: "hidden" }}>
            <div style={{ width: `${Math.min(100, bar) * p}%`, height: "100%", background: theme.accent, borderRadius: 17 * L.u }} />
          </div>
        ) : null}
        <SubLine text={str(props, "context")} delay={20} color={theme.muted} />
      </Zone>
    </ProScene>
  );
};

