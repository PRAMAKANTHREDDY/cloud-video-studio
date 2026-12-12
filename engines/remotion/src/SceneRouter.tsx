import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ClipInputProps, DEFAULT_CLIP_PROPS } from "./types";
import { PRO_TEMPLATES, ProRouter } from "./pro";
import { STUDIO_TEMPLATES } from "./pro/StudioIndex"; // studio + vox desk styles carry their own clean look (no mood vignette)
import { CREATOR_TYPES } from "./pro/CreatorStyles";
import { ArcadeGamingHud } from "./templates/ArcadeGamingHud";
import { BlueHubVerifiedNodes } from "./templates/BlueHubVerifiedNodes";
import { CardDeck3D } from "./templates/CardDeck3D";
import { CctvTargetHud } from "./templates/CctvTargetHud";
import { ChalkboardSketchNote } from "./templates/ChalkboardSketchNote";
import { CinemaBoxOfficeMarquee } from "./templates/CinemaBoxOfficeMarquee";
import { ComedyReactionBurst } from "./templates/ComedyReactionBurst";
import { ComicActionPanels } from "./templates/ComicActionPanels";
import { CrimsonPuppeteerNoir } from "./templates/CrimsonPuppeteerNoir";
import { DocClassifiedDossier } from "./templates/DocClassifiedDossier";
import { DocConstitutionArticle } from "./templates/DocConstitutionArticle";
import { DocDarkNewsQuoteInset } from "./templates/DocDarkNewsQuoteInset";
import { DocGazettePopoutClauses } from "./templates/DocGazettePopoutClauses";
import { DocRedheadMoneyCollage } from "./templates/DocRedheadMoneyCollage";
import { DocTerritoryGlowMap } from "./templates/DocTerritoryGlowMap";
import { DocTornPaperScrollReveal } from "./templates/DocTornPaperScrollReveal";
import { DocWebFootageCard } from "./templates/DocWebFootageCard";
import { EditorialHeadline } from "./templates/EditorialHeadline";
import { EditorialMagazineCover } from "./templates/EditorialMagazineCover";
import { FinCrashTerminal } from "./templates/FinCrashTerminal";
import { FlatVectorOrbital } from "./templates/FlatVectorOrbital";
import { HookTitle } from "./templates/HookTitle";
import { Iman3DPerspectiveStage } from "./templates/Iman3DPerspectiveStage";
import { ImanGlassNetwork } from "./templates/ImanGlassNetwork";
import { ImanIconVsGrid } from "./templates/ImanIconVsGrid";
import { ImanOrbitPills } from "./templates/ImanOrbitPills";
import { IsoMoneyFlow } from "./templates/IsoMoneyFlow";
import { KineticTextWallCutout } from "./templates/KineticTextWallCutout";
import { MacroPortalMatchCut } from "./templates/MacroPortalMatchCut";
import { MetricCounter } from "./templates/MetricCounter";
import { MusicVinylPlayer } from "./templates/MusicVinylPlayer";
import { ParallaxShowcase } from "./templates/ParallaxShowcase";
import { PastelBentoShowcase } from "./templates/PastelBentoShowcase";
import { PolAllianceRadar } from "./templates/PolAllianceRadar";
import { PolApprovalTracker } from "./templates/PolApprovalTracker";
import { PolBreakingNewsroom } from "./templates/PolBreakingNewsroom";
import { PolBudgetTreemap } from "./templates/PolBudgetTreemap";
import { PolDiplomaticSummit } from "./templates/PolDiplomaticSummit";
import { PolElectionSwing } from "./templates/PolElectionSwing";
import { PolIdeologyCompass } from "./templates/PolIdeologyCompass";
import { PolParliamentHemicycle } from "./templates/PolParliamentHemicycle";
import { PolPolicyGazette } from "./templates/PolPolicyGazette";
import { PolSanctionsEmbargo } from "./templates/PolSanctionsEmbargo";
import { PolStateConstituencyMap } from "./templates/PolStateConstituencyMap";
import { QuoteCard } from "./templates/QuoteCard";
import { RisoHalftoneCollage } from "./templates/RisoHalftoneCollage";
import { SciAmberMainframe } from "./templates/SciAmberMainframe";
import { SciCyberpunkGlitch } from "./templates/SciCyberpunkGlitch";
import { SciDnaCrispr } from "./templates/SciDnaCrispr";
import { SciHologramHud } from "./templates/SciHologramHud";
import { SciMechaVisor } from "./templates/SciMechaVisor";
import { SciMultiverseNexus } from "./templates/SciMultiverseNexus";
import { SciNeuralSynapse } from "./templates/SciNeuralSynapse";
import { SciQuantumBloch } from "./templates/SciQuantumBloch";
import { SciSpacetimeWell } from "./templates/SciSpacetimeWell";
import { SciStarshipOrbit } from "./templates/SciStarshipOrbit";
import { SplitCompare } from "./templates/SplitCompare";
import { SplitWipeSlider } from "./templates/SplitWipeSlider";
import { SportsVersusClash } from "./templates/SportsVersusClash";
import { SpotlightEvidence } from "./templates/SpotlightEvidence";
import { SwissKineticStamp } from "./templates/SwissKineticStamp";
import { TechBlueprintCutaway } from "./templates/TechBlueprintCutaway";
import { TextBehindSubjectAccused } from "./templates/TextBehindSubjectAccused";
import { TravelBoardingPostcard } from "./templates/TravelBoardingPostcard";
import { UiDarkPhaseRoadmap } from "./templates/UiDarkPhaseRoadmap";
import { UiKineticPhone } from "./templates/UiKineticPhone";
import { VhsCrtBroadcast } from "./templates/VhsCrtBroadcast";
import { VoxClayPlatformRatio } from "./templates/VoxClayPlatformRatio";
import { VoxColorBandDiorama } from "./templates/VoxColorBandDiorama";
import { VoxComparisonMatrix } from "./templates/VoxComparisonMatrix";
import { VoxConcentricHierarchy } from "./templates/VoxConcentricHierarchy";
import { VoxCreamStateFigures } from "./templates/VoxCreamStateFigures";
import { VoxDarkGlowCurve } from "./templates/VoxDarkGlowCurve";
import { VoxDataChartReveal } from "./templates/VoxDataChartReveal";
import { VoxDetectiveBoard } from "./templates/VoxDetectiveBoard";
import { VoxFastCutFlash } from "./templates/VoxFastCutFlash";
import { VoxGeoOctagonMap } from "./templates/VoxGeoOctagonMap";
import { VoxGridPortraitReveal } from "./templates/VoxGridPortraitReveal";
import { VoxLungAutopsy } from "./templates/VoxLungAutopsy";
import { VoxOrgTree } from "./templates/VoxOrgTree";
import { VoxPaperCollage } from "./templates/VoxPaperCollage";
import { VoxParchmentExplainer } from "./templates/VoxParchmentExplainer";
import { VoxPopulationGrid } from "./templates/VoxPopulationGrid";
import { VoxRedCircleNewspaper } from "./templates/VoxRedCircleNewspaper";
import { VoxSplitLockVsBars } from "./templates/VoxSplitLockVsBars";
import { VoxStickerCollageStack } from "./templates/VoxStickerCollageStack";
import { VoxTimelineScroll } from "./templates/VoxTimelineScroll";
import { WiretapAudioWave } from "./templates/WiretapAudioWave";

const FilmGrainOverlay: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  if (!enabled) return null;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: 0.055,
        backgroundImage:
          "radial-gradient(rgba(255,255,255,0.45) 1px, transparent 0), radial-gradient(rgba(0,0,0,0.4) 1px, transparent 0)",
        backgroundSize: "24px 24px",
        backgroundPosition: "0 0, 12px 12px",
        mixBlendMode: "overlay",
      }}
    />
  );
};

/** Mood colour grade: a light tint over the whole scene (danger = red, tech = blue, warm = family,
 * proud = saffron glow). Subtle on purpose: it sets the feeling without hiding the picture. */
const GRADE_FOR_MOOD: Record<string, string> = { tension: "danger", heartbeat: "danger", calm: "warm", proud: "proud" };
const GRADES: Record<string, { tint: string; edge: string; blend: React.CSSProperties["mixBlendMode"] }> = {
  danger: { tint: "rgba(220,38,38,0.16)", edge: "rgba(120,0,0,0.45)", blend: "soft-light" },
  tech: { tint: "rgba(37,99,235,0.18)", edge: "rgba(8,20,60,0.45)", blend: "soft-light" },
  warm: { tint: "rgba(251,146,60,0.14)", edge: "rgba(60,25,0,0.35)", blend: "soft-light" },
  proud: { tint: "rgba(255,153,51,0.16)", edge: "rgba(19,136,8,0.22)", blend: "soft-light" },
};
/** One consistent cinematic look for every pro scene: cool teal shadows, warm highlights, a soft
 *  vignette. (The per-mood red / blue tints made scenes feel like different videos.) grade "none" = off. */
const MoodGrade: React.FC<{ grade: string }> = ({ grade }) => {
  void GRADES;
  if (grade === "none") return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,105,125,0.20) 0%, rgba(0,80,100,0.10) 45%, rgba(255,150,70,0.12) 100%)", mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, rgba(255,170,90,0.10) 0%, rgba(0,0,0,0) 55%)", mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(0,10,20,0.42) 100%)" }} />
    </AbsoluteFill>
  );
};
const LegacyMoodGrade: React.FC<{ grade: string }> = ({ grade }) => {
  const g = GRADES[grade];
  if (!g) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: g.tint, mixBlendMode: g.blend }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, ${g.edge} 100%)` }} />
    </AbsoluteFill>
  );
};

export const SceneRouter: React.FC<ClipInputProps> = (input) => {
  const { width, height } = useVideoConfig();
  const meta = input?.meta ?? DEFAULT_CLIP_PROPS.meta;
  const scene = input?.scene ?? DEFAULT_CLIP_PROPS.scene;
  const theme = {
    ...DEFAULT_CLIP_PROPS.meta.theme,
    ...(meta.theme ?? {}),
  };
  const isVertical = height > width;
  const sceneType = scene.type || "hook_title";
  const props = scene.props ?? {};

  if (PRO_TEMPLATES[sceneType]) {
    const m = meta as unknown as Record<string, unknown>;
    const preview = (m.preview ?? {}) as Record<string, unknown>;
    const sc = scene as unknown as Record<string, unknown>;
    const grade = String((props as Record<string, unknown>).grade ?? sc.grade ?? (CREATOR_TYPES.has(sceneType) || STUDIO_TEMPLATES[sceneType] ? "none" : GRADE_FOR_MOOD[String(sc.mood ?? "")]) ?? "");
    return (
      <AbsoluteFill style={{ filter: "contrast(1.07) saturate(1.05)" }}>
        <ProRouter
          type={sceneType}
          props={props}
          theme={theme as Record<string, unknown>}
          sceneBeats={sc.beats}
          debugSafe={Boolean(preview.safeAreas)}
        />
        <MoodGrade grade={grade} />
        {false ? <LegacyMoodGrade grade={grade} /> : null}
      </AbsoluteFill>
    );
  }

  let content: React.ReactNode;
  switch (sceneType) {
    case "hook_title":
      content = <HookTitle props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "editorial_headline":
      content = <EditorialHeadline props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "metric_counter":
      content = <MetricCounter props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "parallax_showcase":
      content = <ParallaxShowcase props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "quote_card":
      content = <QuoteCard props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "split_compare":
      content = <SplitCompare props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "spotlight_evidence":
      content = <SpotlightEvidence props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_collage":
      content = <VoxPaperCollage props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_lung_autopsy":
      content = <VoxLungAutopsy props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_detective_board":
      content = <VoxDetectiveBoard props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_fast_flash":
      content = <VoxFastCutFlash props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_color_band":
      content = <VoxColorBandDiorama props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_grid_portrait":
      content = <VoxGridPortraitReveal props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_data_chart":
      content = <VoxDataChartReveal props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_red_circle_news":
      content = <VoxRedCircleNewspaper props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_sticker_collage":
      content = <VoxStickerCollageStack props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_timeline_scroll":
      content = <VoxTimelineScroll props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_population_grid":
      content = <VoxPopulationGrid props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_concentric_hierarchy":
      content = <VoxConcentricHierarchy props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_comparison_matrix":
      content = <VoxComparisonMatrix props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "iman_orbit_pills":
      content = <ImanOrbitPills props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "iman_icon_vs_grid":
      content = <ImanIconVsGrid props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "iman_glass_network":
      content = <ImanGlassNetwork props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "iman_3d_stage":
      content = <Iman3DPerspectiveStage props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_org_tree":
      content = <VoxOrgTree props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_geo_battle_map":
      content = <VoxGeoOctagonMap props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_parchment_explainer":
      content = <VoxParchmentExplainer props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "doc_classified_dossier":
      content = <DocClassifiedDossier props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "fin_crash_terminal":
      content = <FinCrashTerminal props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "ui_kinetic_phone":
      content = <UiKineticPhone props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "tech_blueprint_cutaway":
      content = <TechBlueprintCutaway props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "swiss_kinetic_stamp":
      content = <SwissKineticStamp props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "riso_halftone_collage":
      content = <RisoHalftoneCollage props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "iso_money_flow":
      content = <IsoMoneyFlow props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "flat_vector_orbital":
      content = <FlatVectorOrbital props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "kinetic_text_wall_cutout":
      content = <KineticTextWallCutout props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "macro_portal_match_cut":
      content = <MacroPortalMatchCut props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "blue_hub_verified_nodes":
      content = <BlueHubVerifiedNodes props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "crimson_puppeteer_noir":
      content = <CrimsonPuppeteerNoir props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "text_behind_subject_accused":
      content = <TextBehindSubjectAccused props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "cctv_target_hud":
      content = <CctvTargetHud props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "chalkboard_sketch":
      content = <ChalkboardSketchNote props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vhs_crt_broadcast":
      content = <VhsCrtBroadcast props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "split_wipe_slider":
      content = <SplitWipeSlider props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "wiretap_audio_wave":
      content = <WiretapAudioWave props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "card_deck_3d":
      content = <CardDeck3D props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "editorial_magazine_cover":
      content = <EditorialMagazineCover props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "cinema_boxoffice_marquee":
      content = <CinemaBoxOfficeMarquee props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "comic_action_panels":
      content = <ComicActionPanels props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "music_vinyl_player":
      content = <MusicVinylPlayer props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "arcade_gaming_hud":
      content = <ArcadeGamingHud props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "pastel_bento_showcase":
      content = <PastelBentoShowcase props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "sports_versus_clash":
      content = <SportsVersusClash props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "travel_boarding_postcard":
      content = <TravelBoardingPostcard props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "comedy_reaction_burst":
      content = <ComedyReactionBurst props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "pol_parliament_hemicycle":
      content = <PolParliamentHemicycle props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "pol_election_swing":
      content = <PolElectionSwing props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "pol_sanctions_embargo":
      content = <PolSanctionsEmbargo props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "pol_policy_gazette":
      content = <PolPolicyGazette props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "pol_approval_tracker":
      content = <PolApprovalTracker props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "pol_diplomatic_summit":
      content = <PolDiplomaticSummit props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "pol_budget_treemap":
      content = <PolBudgetTreemap props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "pol_breaking_newsroom":
      content = <PolBreakingNewsroom props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "pol_ideology_compass":
      content = <PolIdeologyCompass props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "pol_alliance_radar":
      content = <PolAllianceRadar props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "sci_hologram_hud":
      content = <SciHologramHud props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "sci_cyberpunk_glitch":
      content = <SciCyberpunkGlitch props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "sci_starship_orbit":
      content = <SciStarshipOrbit props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "sci_neural_synapse":
      content = <SciNeuralSynapse props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "sci_quantum_bloch":
      content = <SciQuantumBloch props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "sci_dna_crispr":
      content = <SciDnaCrispr props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "sci_spacetime_well":
      content = <SciSpacetimeWell props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "sci_amber_mainframe":
      content = <SciAmberMainframe props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "sci_multiverse_nexus":
      content = <SciMultiverseNexus props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "sci_mecha_visor":
      content = <SciMechaVisor props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "doc_territory_glow_map":
      content = <DocTerritoryGlowMap props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "doc_constitution_dark_article":
      content = <DocConstitutionArticle props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_clay_platform_ratio":
      content = <VoxClayPlatformRatio props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_split_lock_vs_bars":
      content = <VoxSplitLockVsBars props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "doc_gazette_popout_clauses":
      content = <DocGazettePopoutClauses props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "doc_dark_news_quote_inset":
      content = <DocDarkNewsQuoteInset props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "pol_state_constituency_map":
      content = <PolStateConstituencyMap props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "doc_torn_paper_scroll_reveal":
      content = <DocTornPaperScrollReveal props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "doc_redhead_money_collage":
      content = <DocRedheadMoneyCollage props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_dark_glow_curve":
      content = <VoxDarkGlowCurve props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "ui_dark_phase_roadmap":
      content = <UiDarkPhaseRoadmap props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "vox_cream_state_figures":
      content = <VoxCreamStateFigures props={props} theme={theme} isVertical={isVertical} />;
      break;
    case "doc_web_footage_card":
      content = <DocWebFootageCard props={props} theme={theme} isVertical={isVertical} />;
      break;
    default:
      content = (
        <HookTitle
          props={{
            eyebrow: scene.id.toUpperCase(),
            title: String(props.title ?? scene.id),
            subtitle: String(props.subtitle ?? `Unknown template "${sceneType}"`),
          }}
          theme={theme}
          isVertical={isVertical}
        />
      );
      break;
  }

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.background,
        color: theme.textPrimary,
        fontFamily: theme.fontFamily,
        overflow: "hidden",
      }}
    >
      {content}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,0.45) 100%)",
        }}
      />
      <FilmGrainOverlay enabled={theme.filmGrain !== false} />
    </AbsoluteFill>
  );
};
