import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { ProRouter } from "./pro";

const THEME = {
  background: "#040817",
  surface: "#0E1F4D",
  accent: "#4B8BFF",
  accentSecondary: "#FF6B8B",
  textPrimary: "#F8FAFC",
  textMuted: "#94A3B8",
  filmGrain: false,
};

const D = 60; // 2.0s per style -> 5 styles = 300 frames (10s @ 30fps)

/** 10-second showcase of all 5 Arthur Brooks (@arthurcbrooks Instagram Reels) motion-graphics & editorial styles. */
export const ArthurBrooksShowcase: React.FC = () => (
  <AbsoluteFill style={{ background: "#000000" }}>
    {/* 1. pro_ab_protocol — 3D Wireframe Gravity-Well Funnel + 6-Node Ray Arc */}
    <Sequence from={0 * D} durationInFrames={D}>
      <ProRouter
        type="pro_ab_protocol"
        theme={THEME}
        props={{
          kicker: "THE 3-STEP AI PIPELINE",
          totalSteps: 3,
          activeStep: 1,
          stepTitle: "LOCK THE CHARACTER",
          nodes: 6,
          caption: "One master frame steers six parallel video models.",
          highlight: "six parallel video models",
          brand: "Uncovered Telugu",
        }}
      />
    </Sequence>

    {/* 2. pro_ab_orbital — Cosmic Tilted Orbital Rings + 3 Nested Glass Sub-Spheres */}
    <Sequence from={1 * D} durationInFrames={D}>
      <ProRouter
        type="pro_ab_orbital"
        theme={THEME}
        props={{
          kicker: "THE CORE ARCHITECTURE",
          subtitle: "3 PILLARS • 1 UNIFIED ENGINE",
          totalSteps: 3,
          activeStep: 2,
          pillars: ["VISION", "VOICE", "MOTION"],
          coreLabel: "NEURAL CORE",
          caption: "Inside one model sit three distinct reasoning engines.",
          highlight: "three distinct",
          brand: "Uncovered Telugu",
          inTransition: "zoom_in_cut",
        }}
      />
    </Sequence>

    {/* 3. pro_ab_carousel — Off-White Gallery Canvas + Mixed Sans/Italic-Serif Carousel */}
    <Sequence from={2 * D} durationInFrames={D}>
      <ProRouter
        type="pro_ab_carousel"
        theme={THEME}
        props={{
          lead: "Inside the",
          emphasis: "Breakthrough",
          cards: [
            { prefix: "Phase one:", serif: "compute", media: "assets/images/singularity_real_supercomputer.jpg" },
            { prefix: "Phase two:", serif: "cognition", media: "assets/images/singularity_nb_brain_silicon.jpg" },
            { prefix: "Phase three:", serif: "prediction", media: "assets/images/singularity_real_kurzweil.jpg" },
          ],
          brand: "Uncovered Telugu",
          inTransition: "whip_left",
        }}
      />
    </Sequence>

    {/* 4. pro_ab_split_pill — Uncropped 16:9 Cinema Frame + White Pill Hook Banner */}
    <Sequence from={3 * D} durationInFrames={D}>
      <ProRouter
        type="pro_ab_split_pill"
        theme={THEME}
        props={{
          pillText: "Why real engineers couldn't believe this test",
          media: "assets/pigeon_assets/real_neiry_glove.jpg",
          caption: "Every sensor stayed locked onto the target in real time.",
          highlight: "locked onto the target",
          brand: "Uncovered Telugu",
          inTransition: "whip_up",
        }}
      />
    </Sequence>

    {/* 5. pro_ab_matrix — Trim-Path Scientific Dual-Curve Crossover Chart */}
    <Sequence from={4 * D} durationInFrames={D}>
      <ProRouter
        type="pro_ab_matrix"
        theme={THEME}
        props={{
          kicker: "INTELLIGENCE CROSSOVER",
          stepTitle: "THE EXPONENTIAL SHIFT",
          xLabel: "TIME (2024 → 2030)",
          yLabel: "CAPABILITY",
          curveALabel: "AI COMPUTE",
          curveBLabel: "LEGACY COST",
          caption: "As compute climbs exponentially, production cost collapses.",
          highlight: "climbs exponentially",
          brand: "Uncovered Telugu",
          inTransition: "flare_wipe",
        }}
      />
    </Sequence>
  </AbsoluteFill>
);
