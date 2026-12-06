import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useLayout } from "../core/layout";
import { Scrims, SmartMedia } from "../core/Media";
import { enter, impactShake } from "../core/motion";
import { ProScene, Zone } from "../core/ProScene";
import { Headline, Kicker, SubLine } from "../core/Text";
import { list, move, num, ProTemplateProps, str } from "./shared";

/**
 * pro_hook — first 1-3 seconds. Full-bleed moving media, white flash on the cut, kicker,
 * huge headline with highlighted keyword, optional slam-in stat with impact shake.
 * props: media|image|video, kicker, title, highlight[], subtitle, stat, statLabel, motion, fit
 */
export const ProHook: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const src = str(props, "media") || str(props, "video") || str(props, "image");
  const stat = str(props, "stat");
  const statAt = Math.round(num(props, "statAtSec", 0.45) * fps);
  const statP = enter(frame, fps, statAt);
  const shake = impactShake(frame, statAt + 2, L.u, 18);

  return (
    <ProScene
      theme={theme}
      move="none"
      beats={beats}
      flash
      debugSafe={debugSafe}
      background={
        <>
          <SmartMedia src={src} move={move(props, "handheld")} beats={beats} intensity={1.1} fit={(str(props, "fit") as "cover") || "auto"} darken={0.2} speed={num(props, "speed", 1)} />
          <Scrims top={0.8} bottom={0.55} />
        </>
      }
    >
      <AbsoluteFill style={{ transform: `translate(${shake.x}px, ${shake.y}px)` }}>
        <Zone top={L.headlineZone.top}>
          <Kicker text={str(props, "kicker") || str(props, "badge")} bg={theme.accent2} />
          <Headline text={str(props, "title")} size="display" highlight={list(props, "highlight")} accent={theme.accent} delay={3} />
          <SubLine text={str(props, "subtitle")} delay={12} />
        </Zone>
        {stat ? (
          <Zone top={L.captionBand.top - 330 * L.u} bottom={L.captionBand.top - 20 * L.u} align="end">
            <div
              style={{
                fontFamily: "'Noto Sans', 'Noto Sans Telugu', sans-serif",
                fontWeight: 900,
                fontSize: L.type.display * 1.35,
                lineHeight: 1,
                color: theme.accent,
                transform: `scale(${interpolate(statP, [0, 1], [2.6, 1])})`,
                opacity: Math.min(1, statP * 2),
                textShadow: `0 ${10 * L.u}px ${40 * L.u}px rgba(0,0,0,0.8)`,
              }}
            >
              {stat}
            </div>
            <SubLine text={str(props, "statLabel")} delay={statAt + 4} maxLines={1} />
          </Zone>
        ) : null}
      </AbsoluteFill>
    </ProScene>
  );
};

/**
 * pro_broll — the workhorse cut (use every 2-4s). Moving photo/video with optional small label.
 * props: media|image|video, label, kicker, motion, fit ("auto" | "cover" | "blur_pad"), focusY
 */
export const ProBroll: React.FC<ProTemplateProps> = ({ props, theme, beats, debugSafe }) => {
  const L = useLayout();
  const src = str(props, "media") || str(props, "video") || str(props, "image");
  const label = str(props, "label") || str(props, "title");
  return (
    <ProScene
      theme={theme}
      move="none"
      beats={beats}
      debugSafe={debugSafe}
      background={
        <>
          <SmartMedia
            src={src}
            move={move(props, "push_in")}
            beats={beats}
            fit={(str(props, "fit") as "cover") || "auto"}
            focusY={num(props, "focusY", 50)}
            darken={0.08}
            speed={num(props, "speed", 1)}
          />
          <Scrims top={label ? 0.65 : 0.25} bottom={0.45} />
        </>
      }
    >
      {label || str(props, "kicker") ? (
        <Zone top={L.headlineZone.top}>
          <Kicker text={str(props, "kicker")} bg={theme.accent2} />
          {label ? <Headline text={label} size="h2" highlight={list(props, "highlight")} accent={theme.accent} delay={2} /> : null}
        </Zone>
      ) : null}
    </ProScene>
  );
};
