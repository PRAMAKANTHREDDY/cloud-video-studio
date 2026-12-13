import React from "react";
import { Sequence, useVideoConfig } from "remotion";
import { num, ProTemplateProps } from "./shared";
import { ProAppFlow, ProBenchmark, ProPaperDiorama, ProPixel, ProStudioWhite, ProTerminal } from "./StudioStyles";
import { ProVoxIsotype, ProVoxLine, ProVoxRank, ProVoxReceipt, ProVoxStack, ProVoxStrike } from "./VoxDesk";
import { ProVoxFlagmap, ProVoxStage } from "./VoxStage";
import { ProPostStack } from "./PostStack";
import { ProCutoutStage } from "./CutoutStage";
import { ProFootageStory } from "./FootageStory";
import { ProAiChat, ProEditorialSerif, ProKeynoteGlow, ProNodeFlow, ProNumberStack, ProParticleNetwork } from "./StudioStyles2";

/**
 * `props.skipIntroSec` (any studio style): start the scene that many seconds into its own animation,
 * so frame 1 is already complete and bright. Use it when a studio style opens the video (channel hook
 * rule: no empty or fading first frame).
 */
export const withSkip = (C: React.FC<ProTemplateProps>): React.FC<ProTemplateProps> => {
  const Wrapped: React.FC<ProTemplateProps> = (p) => {
    const { fps } = useVideoConfig();
    const skip = Math.round(Math.max(0, num(p.props, "skipIntroSec", 0)) * fps);
    if (!skip) return <C {...p} />;
    return (
      <Sequence from={-skip} layout="none">
        <C {...p} />
      </Sequence>
    );
  };
  return Wrapped;
};

export const STUDIO_TEMPLATES: Record<string, React.FC<ProTemplateProps>> = {
  pro_studio_white: withSkip(ProStudioWhite),
  pro_benchmark: withSkip(ProBenchmark),
  pro_terminal: withSkip(ProTerminal),
  pro_app_flow: withSkip(ProAppFlow),
  pro_paper_diorama: withSkip(ProPaperDiorama),
  pro_pixel: withSkip(ProPixel),
  pro_node_flow: withSkip(ProNodeFlow),
  pro_editorial_serif: withSkip(ProEditorialSerif),
  pro_number_stack: withSkip(ProNumberStack),
  pro_keynote_glow: withSkip(ProKeynoteGlow),
  pro_particle_network: withSkip(ProParticleNetwork),
  pro_ai_chat: withSkip(ProAiChat),
  // Vox data desk (docs/STUDIO_STYLES.md, round 3)
  pro_vox_isotype: withSkip(ProVoxIsotype),
  pro_vox_stack: withSkip(ProVoxStack),
  pro_vox_line: withSkip(ProVoxLine),
  pro_vox_receipt: withSkip(ProVoxReceipt),
  pro_vox_rank: withSkip(ProVoxRank),
  pro_vox_strike: withSkip(ProVoxStrike),
  pro_vox_stage: withSkip(ProVoxStage),
  pro_vox_flagmap: withSkip(ProVoxFlagmap),
  // real social posts as brand-free cards (AI singularity Short, Dec 2026)
  pro_post_stack: withSkip(ProPostStack),
  // layered cut-out motion stage: real cut-outs, keyframes, depth, text behind subject, meters
  pro_cutout_stage: withSkip(ProCutoutStage),
  pro_footage_story: withSkip(ProFootageStory),
};
