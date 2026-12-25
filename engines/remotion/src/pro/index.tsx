import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { TELUGU_FONT_STACK, useLayout } from "../core/layout";
import { defaultBeats, secondsToFrames } from "../core/motion";
import { toProTheme } from "../core/ProScene";
import { ProTemplateProps } from "./shared";
import { ProBroll, ProHook } from "./HookAndBroll";
import { ProCutout, ProKinetic, ProStat } from "./CutoutKineticStat";
import { ProCompare, ProNews, ProQuote } from "./CompareNewsQuote";
import { ProChapter, ProCta, ProList, ProTimeline } from "./SequenceTemplates";
import { ProCallout, ProGlitch, ProMontage, ProSplitReveal, ProZoomThrough } from "./SharpStyles";
import { FxLayer } from "../core/Fx";
import { ProCards, ProFullbleed, ProPopout, ProStatCard, ProVersus, ProWindow } from "./EditorialStyles";
import { ProMap } from "./MapStyles";
import { VoxSkill } from "./VoxSkill";
import { ProSupercut, ProTextMatchCut } from "./CutStyles";
import { ProNewspaper } from "./NewspaperStyles";
import { ProMystery, ProRank, ProSlider, ProTicker, ProTyped } from "./BrainHooks";
import { ProArchiveCollage, ProAtlasZoom, ProColdOpen, ProFreezeIntro, ProGridPick, ProMarkerSpotlight, ProPollEnder, ProProofHeadline, ProRedacted, ProStatSlam, ProThenNow, ProTimelineScrub } from "./CreatorStyles";
import { ProCodeWord, ProPayment, ProPhone, ProShare, ProVoiceClone } from "./PhoneStyles";
import { STUDIO_TEMPLATES, withSkip } from "./StudioIndex";
import { ProEditorialCollage } from "./EditorialCollage";
import { FilmLook, REEL_TEMPLATES } from "./ReelCollage";
import { ProMatchCut } from "./MatchCut";
import { FilterLook, LightSweep, TransitionWrap } from "./FxPack";
import { TECH_STYLES } from "./TechStyles";
import { VIRAL_STYLES } from "./ViralStyles";
import { CASE_STYLES } from "./CaseFile";
import { LIAR_STYLES } from "./LiarFile";
import { ARTHUR_BROOKS_STYLES } from "./ArthurBrooksStyles";
import { ZANE_HOYER_STYLES } from "./ZaneHoyerStyles";
import { ZANE_HOYER_ATLAS_STYLES } from "./ZaneHoyerAtlas";

/**
 * Core "pro_*" template set. Every template here is built on src/core (shared type scale,
 * safe areas, camera motion, captions band). New templates MUST be added here and use src/core.
 */
export const PRO_TEMPLATES: Record<string, React.FC<ProTemplateProps>> = {
  pro_hook: ProHook,
  pro_vox: VoxSkill,
  pro_broll: ProBroll,
  pro_cutout: ProCutout,
  pro_kinetic: ProKinetic,
  pro_stat: ProStat,
  pro_compare: ProCompare,
  pro_news: ProNews,
  pro_quote: ProQuote,
  pro_timeline: ProTimeline,
  pro_list: ProList,
  pro_chapter: ProChapter,
  pro_cta: ProCta,
  // sharp-editing styles
  pro_montage: ProMontage,
  pro_callout: ProCallout,
  pro_glitch: ProGlitch,
  pro_split_reveal: ProSplitReveal,
  pro_zoom_through: ProZoomThrough,
  // cut styles: supercut hook + text match cut (docs/CUT_STYLES.md)
  pro_supercut: ProSupercut,
  pro_text_match_cut: ProTextMatchCut,
  pro_newspaper: ProNewspaper,
  // editorial styles: footage is the hero, text stays small
  pro_cards: ProCards,
  pro_window: ProWindow,
  pro_versus: ProVersus,
  pro_fullbleed: ProFullbleed,
  pro_popout: ProPopout,
  pro_stat_card: ProStatCard,
  // phone / scam-awareness styles
  pro_phone: ProPhone,
  pro_voiceclone: ProVoiceClone,
  pro_payment: ProPayment,
  pro_codeword: ProCodeWord,
  pro_share: ProShare,
  // brain-hook styles
  pro_mystery: ProMystery,
  pro_rank: ProRank,
  pro_slider: ProSlider,
  pro_ticker: ProTicker,
  pro_typed: ProTyped,
  pro_map: ProMap,
  pro_editorial_collage: ProEditorialCollage,
  // creator styles: real footage fills the frame, no subtitles/cards/tints (docs/CREATOR_TEMPLATES.md)
  pro_cold_open: withSkip(ProColdOpen), // skipIntroSec: frame 1 already complete (hook rule)
  pro_proof_headline: ProProofHeadline,
  pro_atlas_zoom: ProAtlasZoom,
  pro_stat_slam: ProStatSlam,
  pro_then_now: ProThenNow,
  pro_marker_spotlight: ProMarkerSpotlight,
  pro_archive_collage: ProArchiveCollage,
  pro_poll_ender: ProPollEnder,
  pro_freeze_intro: ProFreezeIntro,
  pro_timeline_scrub: ProTimelineScrub,
  pro_redacted: ProRedacted,
  pro_grid_pick: ProGridPick,
  // studio styles from the "remotion styles" YouTube trend (docs/STUDIO_STYLES.md)
  ...STUDIO_TEMPLATES,
  // viral documentary reel collage (docs/STUDIO_STYLES.md, round 5)
  ...REEL_TEMPLATES,
  pro_match_cut: ProMatchCut,
  ...TECH_STYLES,
  ...VIRAL_STYLES,
  ...CASE_STYLES,
  ...LIAR_STYLES,
  ...ARTHUR_BROOKS_STYLES,
  ...ZANE_HOYER_STYLES,
  ...ZANE_HOYER_ATLAS_STYLES,
};

export const ProRouter: React.FC<{
  type: string;
  props: Record<string, unknown>;
  theme: Record<string, unknown>;
  sceneBeats?: unknown;
  debugSafe?: boolean;
}> = ({ type, props, theme, sceneBeats, debugSafe = false }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const Comp = PRO_TEMPLATES[type];
  if (!Comp) return null;
  const explicit = secondsToFrames(props.beats ?? sceneBeats, fps);
  const beats = explicit.length ? [0, ...explicit] : defaultBeats(durationInFrames, fps);
  const credit = typeof props.credit === "string" ? props.credit : "";
  const inTr = typeof props.inTransition === "string" ? props.inTransition : "";
  const outTr = typeof props.outTransition === "string" ? props.outTransition : "";
  const flt = typeof props.filter === "string" ? props.filter : "";
  let body: React.ReactNode = <Comp props={props} theme={toProTheme(theme, props)} beats={beats} debugSafe={debugSafe} />;
  if (props.filmLook && !type.startsWith("pro_reel_")) {
    body = <FilmLook grade={typeof props.filmLook === "string" ? props.filmLook : "base"}>{body}</FilmLook>;
  }
  if (flt) {
    body = <FilterLook filter={flt}>{body}</FilterLook>;
  }
  if (inTr || outTr) {
    body = <TransitionWrap inKind={inTr} outKind={outTr}>{body}</TransitionWrap>;
  }
  return (
    <AbsoluteFill>
      {body}
      {props.lightSweep ? <LightSweep /> : null}
      {Array.isArray(props.fx) && props.fx.length ? <FxLayer fx={(props.fx as unknown[]).map(String)} /> : null}
      {props.subscribeBadge ? <SubscribeBellOverlay atSec={typeof props.subscribeAtSec === "number" ? props.subscribeAtSec : 0.45} /> : null}
      {credit ? <CreditTag text={credit} /> : null}
    </AbsoluteFill>
  );
};

/** Compact animated Subscribe + ringing Bell pill that pops cleanly in the safe lower-band without covering the hero. */
const SubscribeBellOverlay: React.FC<{ atSec?: number }> = ({ atSec = 0.45 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = useLayout();
  const start = Math.round(atSec * fps);
  if (frame < start) return null;
  const enterP = spring({ frame: frame - start, fps, config: { damping: 14, mass: 0.75, stiffness: 150 } });
  const bellRingStart = start + Math.round(0.35 * fps);
  const bellT = Math.max(0, (frame - bellRingStart) / fps);
  const bellRot = bellT > 0 && bellT < 1.2 ? Math.sin(bellT * 22) * 18 * Math.exp(-bellT * 2.1) : 0;
  const clicked = frame >= bellRingStart + Math.round(0.15 * fps);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: L.height - L.captionBand.top + 28 * L.u,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 25,
        transform: `translateY(${interpolate(enterP, [0, 1], [60 * L.u, 0])}px) scale(${interpolate(enterP, [0, 1], [0.85, 1])})`,
        opacity: Math.min(1, enterP * 1.8),
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 16 * L.u,
          background: "rgba(11, 14, 20, 0.88)",
          border: `${2.5 * L.u}px solid rgba(255,255,255,0.22)`,
          borderRadius: 999,
          padding: `${12 * L.u}px ${24 * L.u}px`,
          boxShadow: `0 ${14 * L.u}px ${36 * L.u}px rgba(0,0,0,0.55)`,
        }}
      >
        <div
          style={{
            background: clicked ? "#27272A" : "#DC2626",
            color: "#FFFFFF",
            fontFamily: TELUGU_FONT_STACK,
            fontWeight: 900,
            fontSize: L.type.label * 0.92,
            letterSpacing: "0.03em",
            padding: `${8 * L.u}px ${22 * L.u}px`,
            borderRadius: 999,
          }}
        >
          {clicked ? "SUBSCRIBED" : "SUBSCRIBE"}
        </div>
        <div
          style={{
            width: 44 * L.u,
            height: 44 * L.u,
            borderRadius: "50%",
            background: clicked ? "#FACC15" : "rgba(255,255,255,0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `rotate(${bellRot}deg)`,
            transformOrigin: "50% 18%",
          }}
        >
          <svg width={24 * L.u} height={24 * L.u} viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3a6 6 0 0 0-6 6v3.5L4.3 15.2A1 1 0 0 0 5.1 17h13.8a1 1 0 0 0 .8-1.8L18 12.5V9a6 6 0 0 0-6-6Z"
              fill={clicked ? "#0B0E14" : "#F8FAFC"}
            />
            <path d="M9.5 18.5a2.5 2.5 0 0 0 5 0" stroke={clicked ? "#0B0E14" : "#F8FAFC"} strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  );
};

/** Small always-readable source credit (fair-use + CC attribution). Sits above the headline zone. */
const CreditTag: React.FC<{ text: string }> = ({ text }) => {
  const L = useLayout();
  return (
    <div
      style={{
        position: "absolute",
        left: L.safe.left,
        top: L.safe.top - 64 * L.u,
        maxWidth: L.safe.right - L.safe.left,
        fontFamily: TELUGU_FONT_STACK,
        fontWeight: 700,
        fontSize: L.type.min * 0.85,
        lineHeight: 1.2,
        color: "rgba(255,255,255,0.92)",
        background: "rgba(0,0,0,0.55)",
        padding: `${6 * L.u}px ${14 * L.u}px`,
        borderRadius: 8 * L.u,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      }}
    >
      {text.split(/,\s*/).slice(0, 2).join(", ")}
    </div>
  );
};
