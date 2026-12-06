import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { TELUGU_FONT_STACK, TELUGU_LINE_HEIGHT, useLayout } from "../core/layout";
import { resolveAsset, SmartMedia } from "../core/Media";
import { EASE_IN_OUT, enter, impactShake } from "../core/motion";
import { ProScene, Zone } from "../core/ProScene";
import { Headline, Kicker } from "../core/Text";
import { list, num, ProTemplateProps, str } from "./shared";

/**
 * pro_compare — A vs B split. Stacked top/bottom on vertical, side by side on landscape.
 * Panels slide in from opposite sides, the VS badge slams in with a shake.
 * props: left:{image,label,value}, right:{image,label,value}, title, highlight[]
 */
export const ProCompare: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const sides = [props.left, props.right].map((s) => (s && typeof s === "object" ? (s as Record<string, unknown>) : {}));
  const vsAt = 8;
  const vsP = enter(frame, fps, vsAt);
  const shake = impactShake(frame, vsAt + 2, L.u, 12);
  const top = L.headlineZone.top + (str(props, "title") ? L.type.h2 * 2.9 : 0);
  const bottom = L.captionBand.top - 10 * L.u;

  const panel = (s: Record<string, unknown>, i: number) => {
    const p = enter(frame, fps, i * 3);
    const off = (1 - p) * (i === 0 ? -1 : 1) * (L.isVertical ? L.width : L.width / 2);
    const img = str(s, "image");
    return (
      <div
        key={i}
        style={{
          position: "relative",
          flex: 1,
          borderRadius: 28 * L.u,
          overflow: "hidden",
          transform: `translateX(${off}px)`,
          border: `${5 * L.u}px solid ${i === 0 ? theme.accent : theme.accent2}`,
          background: theme.surface,
        }}
      >
        {img ? <SmartMedia src={img} move={i === 0 ? "pan_right" : "pan_left"} fit="cover" darken={0.25} beats={[]} /> : null}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            // keep labels away from the VS badge in the middle: first panel labels at its top
            ...(i === 0 && L.isVertical ? { top: 0 } : { bottom: 0 }),
            padding: `${26 * L.u}px ${30 * L.u}px`,
            background: `linear-gradient(${i === 0 && L.isVertical ? "180deg" : "0deg"}, rgba(0,0,0,0.85), rgba(0,0,0,0))`,
            fontFamily: TELUGU_FONT_STACK,
            color: "#fff",
            textAlign: "center",
          }}
        >
          <div style={{ fontWeight: 900, fontSize: L.type.h2, lineHeight: TELUGU_LINE_HEIGHT, color: i === 0 ? theme.accent : "#fff" }}>{str(s, "value")}</div>
          <div style={{ fontWeight: 700, fontSize: L.type.body, lineHeight: TELUGU_LINE_HEIGHT }}>{str(s, "label")}</div>
        </div>
      </div>
    );
  };

  return (
    <ProScene theme={theme} move="push_in" beats={beats} debugSafe={debugSafe}>
      <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px)` }}>
        {str(props, "title") ? (
          <Zone top={L.headlineZone.top}>
            <Headline text={str(props, "title")} size="h2" maxLines={2} highlight={list(props, "highlight")} accent={theme.accent} />
          </Zone>
        ) : null}
        <div
          style={{
            position: "absolute",
            left: L.safe.left,
            width: L.safe.right - L.safe.left,
            top,
            height: bottom - top,
            display: "flex",
            flexDirection: L.isVertical ? "column" : "row",
            gap: 26 * L.u,
          }}
        >
          {panel(sides[0], 0)}
          {panel(sides[1], 1)}
        </div>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: (top + bottom) / 2 - L.height / 2 }}>
          <div
            style={{
              width: 170 * L.u,
              height: 170 * L.u,
              borderRadius: "50%",
              background: theme.accent,
              color: "#0B0E14",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Noto Sans', sans-serif",
              fontWeight: 900,
              fontSize: 76 * L.u,
              transform: `scale(${interpolate(vsP, [0, 1], [3, 1])}) rotate(${interpolate(vsP, [0, 1], [-30, -8])}deg)`,
              opacity: Math.min(1, vsP * 2),
              boxShadow: `0 0 0 ${10 * L.u}px rgba(0,0,0,0.5)`,
            }}
          >
            VS
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </ProScene>
  );
};

/**
 * pro_news — article / screenshot / document proof shot that stays READABLE on a phone.
 * Starts on the full card, then the camera zooms into `focus` ([x, y, w, h] as 0-1 fractions of
 * the image) while a marker sweeps across the highlighted region.
 * Text-only mode (no image): renders a big quote card from publication + quoteText + highlightPhrase.
 * props: image, focus, publication, headline, quoteText, highlightPhrase, kicker, date
 */
export const ProNews: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const img = resolveAsset(str(props, "image"));
  const focus = Array.isArray(props.focus) ? (props.focus as unknown[]).map(Number) : [0.1, 0.25, 0.8, 0.18];
  const [fx, fy, fw, fh] = focus.length === 4 && focus.every(Number.isFinite) ? focus : [0.1, 0.25, 0.8, 0.18];
  const zoomStart = Math.round(num(props, "zoomAtSec", 0.5) * fps);
  const z = interpolate(frame, [zoomStart, zoomStart + fps * 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IN_OUT });
  const sweep = interpolate(frame, [zoomStart + fps * 0.7, zoomStart + fps * 1.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cardP = enter(frame, fps, 0);

  const cardW = L.safe.right - L.safe.left;
  const areaTop = L.headlineZone.top + L.type.h2 * 3;
  const areaH = L.captionBand.top - areaTop - 20 * L.u;

  if (!img) {
    const quote = str(props, "quoteText");
    const hl = str(props, "highlightPhrase");
    const parts = hl && quote.includes(hl) ? quote.split(hl) : [quote];
    return (
      <ProScene theme={theme} move="push_in" beats={beats} debugSafe={debugSafe}>
        <Zone top={L.headlineZone.top}>
          <Kicker text={str(props, "publication") || str(props, "kicker")} bg={theme.accent2} />
          <Headline text={str(props, "headline")} size="h2" maxLines={2} highlight={list(props, "highlight")} accent={theme.accent} delay={3} />
        </Zone>
        <Zone top={areaTop} bottom={areaTop + areaH} align="center">
          <div
            style={{
              width: cardW,
              background: "#F8F5EE",
              color: "#111",
              borderRadius: 22 * L.u,
              padding: `${50 * L.u}px ${48 * L.u}px`,
              fontFamily: "'Noto Serif', 'Noto Sans Telugu', serif",
              fontSize: L.type.body * 1.05,
              lineHeight: 1.4,
              transform: `translateY(${(1 - cardP) * 120 * L.u}px) rotate(${(1 - cardP) * -3 - 0.8}deg)`,
              boxShadow: `0 ${30 * L.u}px ${70 * L.u}px rgba(0,0,0,0.55)`,
            }}
          >
            <div style={{ fontFamily: "'Noto Sans', sans-serif", fontWeight: 800, fontSize: L.type.label, color: theme.accent2, marginBottom: 18 * L.u }}>
              {str(props, "date")}
            </div>
            “{parts[0]}
            {parts.length > 1 ? (
              <span
                style={{
                  fontWeight: 800,
                  backgroundImage: `linear-gradient(90deg, ${theme.accent} 0, ${theme.accent} ${sweep * 100}%, transparent ${sweep * 100}%)`,
                  padding: `0 ${6 * L.u}px`,
                }}
              >
                {hl}
              </span>
            ) : null}
            {parts.length > 1 ? parts.slice(1).join(hl) : ""}”
          </div>
        </Zone>
      </ProScene>
    );
  }

  // image mode: zoom from full card into the focus rectangle
  const fullScale = 1;
  const targetScale = Math.min(3.2, Math.max(1.2, 0.92 / Math.max(0.15, fw)));
  const s = interpolate(z, [0, 1], [fullScale, targetScale]);
  const cx = interpolate(z, [0, 1], [0.5, fx + fw / 2]);
  const cy = interpolate(z, [0, 1], [0.5, fy + fh / 2]);
  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe}>
      <Zone top={L.headlineZone.top}>
        <Kicker text={str(props, "publication") || str(props, "kicker")} bg={theme.accent2} />
        <Headline text={str(props, "headline")} size="h2" maxLines={2} highlight={list(props, "highlight")} accent={theme.accent} delay={3} />
      </Zone>
      <div
        style={{
          position: "absolute",
          left: L.safe.left,
          top: areaTop,
          width: cardW,
          height: areaH,
          overflow: "hidden",
          borderRadius: 22 * L.u,
          background: "#fff",
          transform: `translateY(${(1 - cardP) * 140 * L.u}px)`,
          boxShadow: `0 ${30 * L.u}px ${70 * L.u}px rgba(0,0,0,0.55)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `scale(${s})`,
            transformOrigin: `${cx * 100}% ${cy * 100}%`,
          }}
        >
          <Img src={img} style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "50% 0%" }} />
          <div
            style={{
              position: "absolute",
              left: `${fx * 100}%`,
              top: `${fy * 100}%`,
              width: `${fw * 100 * sweep}%`,
              height: `${fh * 100}%`,
              background: theme.accent,
              mixBlendMode: "multiply",
              opacity: 0.75,
            }}
          />
        </div>
      </div>
    </ProScene>
  );
};

/**
 * pro_quote — portrait + big quote revealed word by word + name tag.
 * props: image (portrait), quote, name, role, highlight[]
 */
export const ProQuote: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const img = resolveAsset(str(props, "image"));
  const p = enter(frame, fps, 0, false);
  const size = (L.isVertical ? 420 : 380) * L.u;
  return (
    <ProScene theme={theme} move="push_in" beats={beats} debugSafe={debugSafe}>
      <Zone top={L.headlineZone.top} bottom={L.captionBand.top - 20 * L.u} align="center" gap={36 * L.u}>
        {img ? (
          <div
            style={{
              width: size,
              height: size,
              borderRadius: "50%",
              overflow: "hidden",
              border: `${8 * L.u}px solid ${theme.accent}`,
              transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`,
              boxShadow: `0 ${20 * L.u}px ${60 * L.u}px rgba(0,0,0,0.6)`,
            }}
          >
            <Img src={img} style={{ width: "100%", height: "100%", objectFit: "contain", background: "#0B0E14" }} />
          </div>
        ) : null}
        <Headline text={`“${str(props, "quote")}”`} size="h1" maxLines={L.isVertical ? 4 : 3} highlight={list(props, "highlight")} accent={theme.accent} delay={6} stagger={3} />
        <div style={{ fontFamily: TELUGU_FONT_STACK, color: theme.muted, fontSize: L.type.label, fontWeight: 700, opacity: enter(frame, fps, 20) }}>
          — {str(props, "name")}
          {str(props, "role") ? ` · ${str(props, "role")}` : ""}
        </div>
      </Zone>
    </ProScene>
  );
};

