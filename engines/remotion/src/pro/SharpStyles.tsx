import React from "react";
import { AbsoluteFill, Freeze, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { TELUGU_FONT_STACK, useLayout } from "../core/layout";
import { Scrims, SmartMedia } from "../core/Media";
import { EASE_IN_OUT, EASE_OUT, enter, impactShake } from "../core/motion";
import { ProScene, Zone } from "../core/ProScene";
import { Headline, Kicker } from "../core/Text";
import { list, num, ProTemplateProps, str } from "./shared";
import { Pop } from "./EditorialStyles";

/**
 * pro_montage — rapid flash-cut montage (0.25-0.6s per shot) with a zoom kick and a white
 * flash on every cut, optional word that changes with each shot. Great for "attention spikes".
 * props: media[] (images/videos), words[] (optional, one per shot), title, highlight[], kicker
 */
export const ProMontage: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const L = useLayout();
  const media = list(props, "media");
  const words = list(props, "words");
  const n = Math.max(1, media.length);
  // accelerate: each shot is shorter than the one before (rhythm speeds up into the climax)
  const ratio = props.accelerate ? 0.72 : 1;
  const weights = media.map((_, i) => Math.pow(ratio, i));
  const total = weights.reduce((x, y) => x + y, 0) || 1;
  const bounds: number[] = [0];
  weights.forEach((wt) => bounds.push(bounds[bounds.length - 1] + (wt / total) * durationInFrames));
  let idx = 0;
  while (idx < n - 1 && frame >= bounds[idx + 1]) idx++;
  const per = durationInFrames / n;
  const local = frame - bounds[idx];
  // clean cuts: no zoom kick, no white flash, no tilt (they read as jitter)
  void local;
  const kick = 1;
  const flash = 0;
  const tilt = 0;
  const starts = media.map((_, i) => Math.round(bounds[i]));
  void per;
  return (
    <ProScene
      theme={theme}
      move="none"
      beats={starts}
      debugSafe={debugSafe}
      background={
        <AbsoluteFill style={{ transform: `scale(${kick}) rotate(${tilt}deg)` }}>
          <Sequence key={idx} from={Math.round(bounds[idx])} layout="none">
            <AbsoluteFill>
              <SmartMedia src={media[idx] ?? ""} move={idx % 2 ? "pan_left" : "push_in"} fit="cover" darken={0.2} beats={[]} shotFrames={Math.max(1, Math.round(bounds[idx + 1] - bounds[idx]))} />
            </AbsoluteFill>
          </Sequence>
          <Scrims top={0.6} bottom={0.4} />
        </AbsoluteFill>
      }
    >
      <Zone top={L.headlineZone.top}>
        <Kicker text={str(props, "kicker")} bg={theme.accent2} />
        {str(props, "title") ? <Headline text={str(props, "title")} size="h1" maxLines={2} highlight={list(props, "highlight")} accent={theme.accent} /> : null}
      </Zone>
      {words[idx] ? (
        <Zone top={L.height * 0.4} bottom={L.captionBand.top - 20 * L.u} align="center">
          <Headline key={idx} text={words[idx]} size="mega" maxLines={2} highlight={[words[idx]]} accent={theme.accent} stagger={0} delay={Math.round(bounds[idx])} />
        </Zone>
      ) : null}
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
      <Pop text={str(props, "sticker")} at={Math.round(0.25 * fps)} accent={theme.accent} />
    </ProScene>
  );
};

/**
 * pro_callout — documentary freeze-frame callout: the shot plays, then FREEZES (slight
 * desaturate + zoom toward the target), a red circle draws itself around the target, an arrow
 * shoots in and a label pops. Very effective for "look at THIS" moments.
 * props: image|video, target:[x,y] (0-1), radius (0-1 of width, default 0.16), label, freezeAtSec, title
 */
export const ProCallout: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const src = str(props, "video") || str(props, "image") || str(props, "media");
  const target = Array.isArray(props.target) ? (props.target as unknown[]).map(Number) : [0.5, 0.45];
  const [tx, ty] = target.length === 2 && target.every(Number.isFinite) ? target : [0.5, 0.45];
  const r = num(props, "radius", 0.16) * L.width;
  const freezeAt = Math.round(num(props, "freezeAtSec", 0.5) * fps);
  const frozen = frame >= freezeAt;
  const z = interpolate(frame, [freezeAt, freezeAt + 10], [1, 1.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IN_OUT });
  const draw = interpolate(frame, [freezeAt + 4, freezeAt + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const arrow = enter(frame, fps, freezeAt + 12);
  const labelP = enter(frame, fps, freezeAt + 16);
  const shake = impactShake(frame, freezeAt, L.u, 8, 6);
  const cx = tx * L.width;
  const cy = ty * L.height;
  const circ = 2 * Math.PI * r;
  const arrowFromLeft = tx > 0.5;
  const ax = cx + (arrowFromLeft ? -1 : 1) * (r + 40 * L.u);
  const ay = cy + r * 0.9;

  return (
    <ProScene theme={theme} move="none" beats={beats} debugSafe={debugSafe}>
      <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px) scale(${z})`, transformOrigin: `${tx * 100}% ${ty * 100}%`, filter: frozen ? "saturate(0.55) contrast(1.1)" : undefined }}>
        {/* freeze = render a still image after freezeAt (video stops moving) */}
        {frozen ? (
          <Freeze frame={freezeAt}>
            <SmartMedia src={src} move="push_in" fit="cover" darken={0.25} beats={[]} />
          </Freeze>
        ) : (
          <SmartMedia src={src} move="push_in" fit="cover" darken={0.08} beats={[]} />
        )}
        <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0 }}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#FF2D2D" strokeWidth={10 * L.u} strokeDasharray={circ} strokeDashoffset={circ * (1 - draw)} strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`} />
          {arrow > 0.01 ? (
            <g transform={`translate(${ax + (arrowFromLeft ? -1 : 1) * (1 - arrow) * 200 * L.u}, ${ay + (1 - arrow) * 200 * L.u})`} opacity={Math.min(1, arrow * 2)}>
              <line x1={0} y1={0} x2={(arrowFromLeft ? 1 : -1) * 120 * L.u} y2={-120 * L.u} stroke="#FF2D2D" strokeWidth={12 * L.u} strokeLinecap="round" />
              <polygon
                points={`${(arrowFromLeft ? 1 : -1) * 150 * L.u},${-150 * L.u} ${(arrowFromLeft ? 1 : -1) * 92 * L.u},${-128 * L.u} ${(arrowFromLeft ? 1 : -1) * 128 * L.u},${-92 * L.u}`}
                fill="#FF2D2D"
              />
            </g>
          ) : null}
        </svg>
      </AbsoluteFill>
      {str(props, "title") ? (
        <Zone top={L.headlineZone.top}>
          <Headline text={str(props, "title")} size="h2" maxLines={2} highlight={list(props, "highlight")} accent={theme.accent} />
        </Zone>
      ) : null}
      {str(props, "label") ? (
        <div
          style={{
            position: "absolute",
            left: Math.max(L.safe.left, Math.min(L.safe.right - 520 * L.u, cx - 260 * L.u)),
            top: Math.min(L.captionBand.top - 140 * L.u, cy + r + 70 * L.u),
            width: 520 * L.u,
            textAlign: "center",
            fontFamily: TELUGU_FONT_STACK,
            fontWeight: 900,
            fontSize: L.type.h2 * 0.85,
            color: "#fff",
            background: "#FF2D2D",
            borderRadius: 14 * L.u,
            padding: `${10 * L.u}px ${18 * L.u}px`,
            transform: `scale(${labelP}) rotate(-2deg)`,
            boxShadow: `0 ${10 * L.u}px ${30 * L.u}px rgba(0,0,0,0.5)`,
          }}
        >
          {str(props, "label")}
        </div>
      ) : null}
    </ProScene>
  );
};

/**
 * pro_glitch — twist / shock moment: RGB-split glitch slices over the picture, text slams in
 * with chromatic offset that settles. Use for 0.8-1.8s.
 * props: image|video (optional), title, highlight[], kicker
 */
export const ProGlitch: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const src = str(props, "video") || str(props, "image");
  const g = interpolate(frame, [0, 10], [1, 0.15], { extrapolateRight: "clamp" }) + (frame % 17 < 2 ? 0.6 : 0);
  const off = 14 * L.u * g;
  const slices = 7;
  const seed = (i: number) => Math.sin(i * 91.7 + Math.floor(frame / 2) * 13.3);
  const title = str(props, "title");
  return (
    <ProScene theme={theme} move="handheld" beats={beats} flash debugSafe={debugSafe} background={src ? <SmartMedia src={src} move="push_in" fit="cover" darken={0.45} beats={[]} /> : undefined}>
      {src && g > 0.2
        ? Array.from({ length: slices }).map((_, i) => (
            <AbsoluteFill
              key={i}
              style={{
                clipPath: `inset(${(i / slices) * 100}% 0 ${100 - ((i + 1) / slices) * 100}% 0)`,
                transform: `translateX(${seed(i) * 40 * L.u * g}px)`,
                mixBlendMode: "screen",
                opacity: 0.55,
              }}
            >
              <SmartMedia src={src} move="none" fit="cover" darken={0.4} beats={[]} />
            </AbsoluteFill>
          ))
        : null}
      <Zone top={L.safe.top} bottom={L.captionBand.top} align="center">
        <Kicker text={str(props, "kicker")} bg={theme.accent2} />
        <div style={{ position: "relative" }}>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${-off}px, 0)`, opacity: 0.8, mixBlendMode: "screen", filter: "drop-shadow(0 0 0 #ff0040)" }}>
            <Headline text={title} size="mega" maxLines={3} color="#FF0040" accent="#FF0040" accentText="#000" stagger={0} shadow={false} />
          </div>
          <div style={{ position: "absolute", inset: 0, transform: `translate(${off}px, 0)`, opacity: 0.8, mixBlendMode: "screen" }}>
            <Headline text={title} size="mega" maxLines={3} color="#00E5FF" accent="#00E5FF" accentText="#000" stagger={0} shadow={false} />
          </div>
          <Headline text={title} size="mega" maxLines={3} highlight={list(props, "highlight")} accent={theme.accent} stagger={0} />
        </div>
      </Zone>
      <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.12, backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.5) 0 2px, transparent 2px 6px)" }} />
    </ProScene>
  );
};

/**
 * pro_split_reveal — the picture arrives as 3 slices sliding in from alternating sides, then
 * locks together; title stamps on top. Clean, premium "reveal" for new characters/objects.
 * props: image|video, title, kicker, highlight[], direction ("vertical" | "horizontal")
 */
export const ProSplitReveal: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const src = str(props, "video") || str(props, "image");
  const horizontal = str(props, "direction") === "horizontal" || !L.isVertical;
  const n = 3;
  return (
    <ProScene theme={theme} move="push_in" beats={beats} debugSafe={debugSafe}>
      {Array.from({ length: n }).map((_, i) => {
        const p = enter(frame, fps, i * 3, false);
        const dir = i % 2 ? 1 : -1;
        const clip = horizontal
          ? `inset(0 ${100 - ((i + 1) / n) * 100}% 0 ${(i / n) * 100}%)`
          : `inset(${(i / n) * 100}% 0 ${100 - ((i + 1) / n) * 100}% 0)`;
        const t = (1 - p) * dir * (horizontal ? L.height : L.width);
        return (
          <AbsoluteFill key={i} style={{ clipPath: clip, transform: horizontal ? `translateY(${t}px)` : `translateX(${t}px)` }}>
            <SmartMedia src={src} move="push_in" fit="cover" darken={0.15} beats={[]} />
          </AbsoluteFill>
        );
      })}
      <Scrims top={0.7} bottom={0.4} />
      <Zone top={L.headlineZone.top}>
        <Kicker text={str(props, "kicker")} bg={theme.accent2} delay={8} />
        <Headline text={str(props, "title")} size="h1" maxLines={2} highlight={list(props, "highlight")} accent={theme.accent} delay={10} />
      </Zone>
    </ProScene>
  );
};

/**
 * pro_zoom_through — "zoom into the detail": starts wide, punches deep into `target` and
 * crossfades into a second shot (the detail), like a camera flying through the screen.
 * props: image|video (wide shot), detail (second shot), target:[x,y], title, label
 */
export const ProZoomThrough: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const L = useLayout();
  const a = str(props, "video") || str(props, "image");
  const b = str(props, "detail");
  const target = Array.isArray(props.target) ? (props.target as unknown[]).map(Number) : [0.5, 0.5];
  const [tx, ty] = target.length === 2 && target.every(Number.isFinite) ? target : [0.5, 0.5];
  const mid = Math.round(Math.min(durationInFrames * 0.5, fps * 1.1));
  const z = interpolate(frame, [0, mid], [1, 4.5], { extrapolateRight: "clamp", easing: (t) => t * t * t });
  const xf = interpolate(frame, [mid - 6, mid + 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const blur = interpolate(frame, [mid - 8, mid, mid + 6], [0, 10, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * L.u;
  return (
    <ProScene theme={theme} move="none" beats={[0, mid]} debugSafe={debugSafe}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${tx * 100}% ${ty * 100}%`, filter: `blur(${blur}px)`, opacity: 1 - xf }}>
        <SmartMedia src={a} move="none" fit="cover" darken={0.1} beats={[]} />
      </AbsoluteFill>
      {b ? (
        <AbsoluteFill style={{ opacity: xf, filter: `blur(${blur}px)` }}>
          <SmartMedia src={b} move="pull_out" fit="cover" darken={0.15} beats={[]} />
        </AbsoluteFill>
      ) : null}
      <Scrims top={0.6} bottom={0.4} />
      <Zone top={L.headlineZone.top}>
        <Headline text={frame < mid ? str(props, "title") : str(props, "label") || str(props, "title")} size="h1" maxLines={2} highlight={list(props, "highlight")} accent={theme.accent} key={frame < mid ? "a" : "b"} delay={frame < mid ? 0 : mid} />
      </Zone>
    </ProScene>
  );
};
