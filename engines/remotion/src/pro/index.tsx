import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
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
import { ProMystery, ProRank, ProSlider, ProTicker, ProTyped } from "./BrainHooks";
import { ProArchiveCollage, ProAtlasZoom, ProColdOpen, ProFreezeIntro, ProGridPick, ProMarkerSpotlight, ProPollEnder, ProProofHeadline, ProRedacted, ProStatSlam, ProThenNow, ProTimelineScrub } from "./CreatorStyles";
import { ProCodeWord, ProPayment, ProPhone, ProShare, ProVoiceClone } from "./PhoneStyles";

/**
 * Core "pro_*" template set. Every template here is built on src/core (shared type scale,
 * safe areas, camera motion, captions band). New templates MUST be added here and use src/core.
 */
export const PRO_TEMPLATES: Record<string, React.FC<ProTemplateProps>> = {
  pro_hook: ProHook,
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
  // creator styles: real footage fills the frame, no subtitles/cards/tints (docs/CREATOR_TEMPLATES.md)
  pro_cold_open: ProColdOpen,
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
  return (
    <AbsoluteFill>
      <Comp props={props} theme={toProTheme(theme, props)} beats={beats} debugSafe={debugSafe} />
      {Array.isArray(props.fx) && props.fx.length ? <FxLayer fx={(props.fx as unknown[]).map(String)} /> : null}
      {credit ? <CreditTag text={credit} /> : null}
    </AbsoluteFill>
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
