import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { ProRouter } from "./pro";

const THEME = {
  background: "#04101B",
  surface: "#0E1F40",
  accent: "#F0C75E",
  accentSecondary: "#F43F8C",
  textPrimary: "#F8FAFC",
  textMuted: "#94A3B8",
  filmGrain: false,
};

const D = 60; // 2.0s per style -> 10 styles = 600 frames (20s @ 30fps, 16:9 native)

/** 20-second 16:9 showcase of all 10 Zane Hoyer Maps/Atlas styles (zanehoyer.com/#/atlas/1..10). */
export const ZaneHoyerAtlasShowcase: React.FC = () => (
  <AbsoluteFill style={{ background: "#04101B" }}>
    <Sequence from={0 * D} durationInFrames={D}><ProRouter type="pro_zha_split_flag_map" theme={THEME} props={{}} /></Sequence>
    <Sequence from={1 * D} durationInFrames={D}><ProRouter type="pro_zha_night_outline" theme={THEME} props={{}} /></Sequence>
    <Sequence from={2 * D} durationInFrames={D}><ProRouter type="pro_zha_signal_lock" theme={THEME} props={{}} /></Sequence>
    <Sequence from={3 * D} durationInFrames={D}><ProRouter type="pro_zha_dot_atlas" theme={THEME} props={{}} /></Sequence>
    <Sequence from={4 * D} durationInFrames={D}><ProRouter type="pro_zha_night_route" theme={THEME} props={{}} /></Sequence>
    <Sequence from={5 * D} durationInFrames={D}><ProRouter type="pro_zha_island_hop" theme={THEME} props={{}} /></Sequence>
    <Sequence from={6 * D} durationInFrames={D}><ProRouter type="pro_zha_indigo_relief" theme={THEME} props={{}} /></Sequence>
    <Sequence from={7 * D} durationInFrames={D}><ProRouter type="pro_zha_synoptic_weather" theme={THEME} props={{}} /></Sequence>
    <Sequence from={8 * D} durationInFrames={D}><ProRouter type="pro_zha_relief_diorama" theme={THEME} props={{}} /></Sequence>
    <Sequence from={9 * D} durationInFrames={D}><ProRouter type="pro_zha_gold_peninsula" theme={THEME} props={{}} /></Sequence>
  </AbsoluteFill>
);
