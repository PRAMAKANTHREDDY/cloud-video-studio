import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { ProRouter } from "./pro";

const THEME = {
  background: "#0B0805",
  surface: "#1B1E24",
  accent: "#D85B2B",
  accentSecondary: "#F59E0B",
  textPrimary: "#F8FAFC",
  textMuted: "#94A3B8",
  filmGrain: false,
};

const D = 90; // 3.0s per style -> 5 photoreal styles = 450 frames (15s @ 30fps, 16:9 native)

/** 15-second photoreal Zane Hoyer showcase built on real Nano Banana plates + transparent commuter cutouts. */
export const ZaneHoyerRealShowcase: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0805" }}>
    <Sequence from={0 * D} durationInFrames={D}>
      <ProRouter type="pro_zh_desk_collage" theme={THEME} props={{}} />
    </Sequence>
    <Sequence from={1 * D} durationInFrames={D}>
      <ProRouter type="pro_zh_sliced_diagram" theme={THEME} props={{}} />
    </Sequence>
    <Sequence from={2 * D} durationInFrames={D}>
      <ProRouter type="pro_zh_two_careers" theme={THEME} props={{}} />
    </Sequence>
    <Sequence from={3 * D} durationInFrames={D}>
      <ProRouter type="pro_zha_night_route" theme={THEME} props={{}} />
    </Sequence>
    <Sequence from={4 * D} durationInFrames={D}>
      <ProRouter type="pro_zha_gold_peninsula" theme={THEME} props={{}} />
    </Sequence>
  </AbsoluteFill>
);
