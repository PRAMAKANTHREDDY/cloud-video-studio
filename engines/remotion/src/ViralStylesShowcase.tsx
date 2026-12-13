import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { ProRouter } from "./pro";

const THEME = {
  background: "#0B1020",
  surface: "#151B26",
  accent: "#FACC15",
  accentSecondary: "#E11D48",
  textPrimary: "#F8FAFC",
  textMuted: "#CBD5E1",
  filmGrain: false,
};

const D = 60; // 2.0s per style -> 11 styles = 660 frames (22s @ 30fps)

/** 22-second combined showcase of all 11 styles from W7G_ZIZEdio, Dd_eEa_snT4, and MJHpo7pOaLg + LightSweep & WindowShadowOverlay. */
export const ViralStylesShowcase: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B1020" }}>
    {/* 1. Minimal Reel Object-Centered (MJHpo7pOaLg #1) + WindowShadow + LightSweep */}
    <Sequence from={0 * D} durationInFrames={D}>
      <ProRouter
        type="pro_minimal_reel"
        theme={THEME}
        props={{
          title: "Creativity",
          badge: "MINIMAL OBJECT • LIGHT SWEEP",
          media: "assets/images/singularity_nb_brain_silicon.jpg",
          windowShadow: true,
          lightSweep: true,
        }}
      />
    </Sequence>

    {/* 2. Minimal Character-Based (MJHpo7pOaLg #2) */}
    <Sequence from={1 * D} durationInFrames={D}>
      <ProRouter
        type="pro_minimal_char"
        theme={THEME}
        props={{
          name: "RAY KURZWEIL",
          role: "AI FUTURIST",
          cutout: "assets/cutouts/kurzweil_cut.png",
          media: "assets/images/singularity_real_kurzweil.jpg",
          inTransition: "whip_left",
        }}
      />
    </Sequence>

    {/* 3. Minimal Text-Centered (MJHpo7pOaLg #3) */}
    <Sequence from={2 * D} durationInFrames={D}>
      <ProRouter
        type="pro_minimal_text"
        theme={THEME}
        props={{
          watermark: "FOCUS",
          line1: "Hesitation",
          highlight: "STEALS YOUR BIGGEST",
          line2: "opportunities",
          inTransition: "whip_up",
        }}
      />
    </Sequence>

    {/* 4. Fanned Viral Reel Cards + Counter (MJHpo7pOaLg Intro) */}
    <Sequence from={3 * D} durationInFrames={D}>
      <ProRouter
        type="pro_reel_fan"
        theme={THEME}
        props={{
          counter: "1,000,000+",
          label: "VIRAL REEL FAN STYLE",
          cards: [
            { title: "DESTROY", media: "assets/images/singularity_nb_brain_silicon.jpg" },
            { title: "FUTURE", media: "assets/images/singularity_real_supercomputer.jpg" },
            { title: "MINIMAL", media: "assets/images/singularity_real_kurzweil.jpg" },
          ],
          inTransition: "zoom_in_cut",
        }}
      />
    </Sequence>

    {/* 5. Minimal Diamond Bullets (MJHpo7pOaLg Breakdown) */}
    <Sequence from={4 * D} durationInFrames={D}>
      <ProRouter
        type="pro_minimal_bullets"
        theme={THEME}
        props={{
          title: "MINIMAL REEL",
          media: "assets/images/singularity_nb_brain_silicon.jpg",
          bullets: ["Clean white studio", "Minimal graphics", "Smooth spring shapes"],
          inTransition: "whip_right",
        }}
      />
    </Sequence>

    {/* 6. Glowing Numbered Section Pivot (MJHpo7pOaLg #1/#2/#3) */}
    <Sequence from={5 * D} durationInFrames={D}>
      <ProRouter
        type="pro_glow_chapter"
        theme={THEME}
        props={{
          number: "#1",
          title: "Object-Centered",
          subtitle: "GLOWING CHAPTER PIVOT",
          accent: "#38BDF8",
          inTransition: "film_flash",
        }}
      />
    </Sequence>

    {/* 7. Scrolling Odometer Numbers + Light Sweep */}
    <Sequence from={6 * D} durationInFrames={D}>
      <ProRouter
        type="pro_scroll_number"
        theme={THEME}
        props={{
          eyebrow: "SCROLLING NUMBERS",
          prefix: "$",
          value: "100",
          suffix: "M",
          subhead: "HOLLYWOOD VISUALS • MICRO BUDGET",
          media: "assets/images/singularity_real_supercomputer.jpg",
          inTransition: "whip_left",
        }}
      />
    </Sequence>

    {/* 8. Exact Vox News Article (W7G_ZIZEdio) — 9:16 & 16:9 */}
    <Sequence from={7 * D} durationInFrames={D}>
      <ProRouter
        type="pro_vox_article"
        theme={THEME}
        props={{
          source: "NEW ATLAS • TECH REPORT",
          date: "DEC 2026",
          headline: "Russian startup implants neural chips inside live pigeons to steer them like drones.",
          highlight: "neural chips inside live pigeons",
          body: "Neiry's PJN-1 biodrones carry solar GPS backpacks and chest cameras, claiming flights up to 400 kilometers.",
          media: "assets/pigeon_assets/real_neiry_glove.jpg",
          inTransition: "paper_rip",
        }}
      />
    </Sequence>

    {/* 9. Fixed Faceless Steady Character (Dd_eEa_snT4) — Full visible HOW + Red X */}
    <Sequence from={8 * D} durationInFrames={D}>
      <ProRouter
        type="pro_faceless_hero"
        theme={THEME}
        props={{
          backdropWord: "HOW",
          caption: "FACELESS STEADY CHARACTER",
          media: "assets/images/singularity_real_kurzweil.jpg",
          accent: "#EF4444",
          badges: ["2045 FORECAST", "10X SPEED", "AI ERA"],
          inTransition: "zoom_in_cut",
        }}
      />
    </Sequence>

    {/* 10. Iman Gadzhi Dark Grid 3D Floating Card (Dd_eEa_snT4) */}
    <Sequence from={9 * D} durationInFrames={D}>
      <ProRouter
        type="pro_iman_grid_card"
        theme={THEME}
        props={{
          label: "DARK GRID 3D STAGE",
          caption: "FLOATING ARTIFACT",
          media: "assets/images/singularity_real_supercomputer.jpg",
          accent: "#F59E0B",
          inTransition: "card_flip_3d",
        }}
      />
    </Sequence>

    {/* 11. Iman Gadzhi Moody Serif + Animated White Swoosh Arc (Dd_eEa_snT4) */}
    <Sequence from={10 * D} durationInFrames={D}>
      <ProRouter
        type="pro_iman_arc_word"
        theme={THEME}
        props={{
          word: "TIME",
          subtext: "MOODY SERIF + SWOOSH ARC",
          media: "assets/images/singularity_real_kurzweil.jpg",
          inTransition: "flare_wipe",
        }}
      />
    </Sequence>
  </AbsoluteFill>
);
