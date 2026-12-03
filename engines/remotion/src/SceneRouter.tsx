import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { ClipInputProps, DEFAULT_CLIP_PROPS } from "./types";
import { EditorialHeadline } from "./templates/EditorialHeadline";
import { HookTitle } from "./templates/HookTitle";
import { MetricCounter } from "./templates/MetricCounter";
import { ParallaxShowcase } from "./templates/ParallaxShowcase";
import { QuoteCard } from "./templates/QuoteCard";
import { SplitCompare } from "./templates/SplitCompare";
import { SpotlightEvidence } from "./templates/SpotlightEvidence";
import { VoxColorBandDiorama } from "./templates/VoxColorBandDiorama";
import { VoxDataChartReveal } from "./templates/VoxDataChartReveal";
import { VoxDetectiveBoard } from "./templates/VoxDetectiveBoard";
import { VoxFastCutFlash } from "./templates/VoxFastCutFlash";
import { VoxGridPortraitReveal } from "./templates/VoxGridPortraitReveal";
import { VoxLungAutopsy } from "./templates/VoxLungAutopsy";
import { VoxPaperCollage } from "./templates/VoxPaperCollage";
import { VoxRedCircleNewspaper } from "./templates/VoxRedCircleNewspaper";
import { VoxStickerCollageStack } from "./templates/VoxStickerCollageStack";
import { VoxTimelineScroll } from "./templates/VoxTimelineScroll";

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
