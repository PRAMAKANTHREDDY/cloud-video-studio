import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { ProRouter } from "./pro";

const THEME = {
  background: "#EFE5CE",
  surface: "#E8DCC2",
  accent: "#D66033",
  accentSecondary: "#EBD12B",
  textPrimary: "#1C1915",
  textMuted: "#5B5E63",
  filmGrain: false,
};

const D = 90; // 3.0s per style -> 5 styles = 450 frames (15s @ 30fps, 16:9 native)

/** 15-second 16:9 showcase of the first 5 Zane Hoyer Vox Documentary styles (zanehoyer.com/#/banking/1..5). */
export const ZaneHoyerShowcase: React.FC = () => (
  <AbsoluteFill style={{ background: "#EFE5CE" }}>
    {/* 1. #/banking/1 — The Birth of Banking (Desk Collage) */}
    <Sequence from={0 * D} durationInFrames={D}>
      <ProRouter
        type="pro_zh_desk_collage"
        theme={THEME}
        props={{
          titlePrefix: "THE BIRTH OF",
          stripTitle: "BANKING",
          bottomStrip: "DEPOSITS  •  LOANS  •  CREDIT",
          portrait: "assets/images/singularity_real_kurzweil.jpg",
        }}
      />
    </Sequence>

    {/* 2. #/banking/2 — The Aviator (Diagonal Split Portrait + Double Exposure) */}
    <Sequence from={1 * D} durationInFrames={D}>
      <ProRouter
        type="pro_zh_split_portrait"
        theme={THEME}
        props={{
          nameTop: "Ada",
          nameBottom: "North",
          yearStart: "1908",
          yearEnd: "1972",
          media: "assets/images/singularity_real_kurzweil.jpg",
        }}
      />
    </Sequence>

    {/* 3. #/banking/3 — After Sunset (Editorial Dual-Line Chart) */}
    <Sequence from={2 * D} durationInFrames={D}>
      <ProRouter
        type="pro_zh_dual_chart"
        theme={THEME}
        props={{
          titlePrefix: "After sunset, ",
          titleAccent: "the fare drops",
          subtitle: "One-way tickets on the same route",
          note: "Illustrative fares",
          seriesALabel: "Intercity",
          seriesBLabel: "Night Express",
          deltaBadge: "€67 less",
          unitPrefix: "€",
        }}
      />
    </Sequence>

    {/* 4. #/banking/4 — Market Turmoil (Torn Newsprint Clipping + Dry Highlighter) */}
    <Sequence from={3 * D} durationInFrames={D}>
      <ProRouter
        type="pro_zh_torn_clipping"
        theme={THEME}
        props={{
          brand: "bloomberg",
          section: "/markets",
          headline: "Wall Street warns the Fed's opaque new policy communication will trigger market ‘turmoil’",
          highlight: "market ‘turmoil’",
          date: "OCTOBER 15, 2026.",
        }}
      />
    </Sequence>

    {/* 5. #/banking/5 — The Catch (5-Slice Anatomy Diagram) */}
    <Sequence from={4 * D} durationInFrames={D}>
      <ProRouter
        type="pro_zh_sliced_diagram"
        theme={THEME}
        props={{
          title: "The catch",
          footer: "FROM HEAD TO TAIL",
          labels: ["Tail", "Fillet", "Loin", "Shoulder", "Head"],
        }}
      />
    </Sequence>

    {/* 6. #/banking/10 — Two Careers (Dual Line Chart + Commuter Cutouts) */}
    <Sequence from={5 * D} durationInFrames={D}>
      <ProRouter
        type="pro_zh_two_careers"
        theme={THEME}
        props={{
          title: "Annual hours worked",
          subtitle: "/ Example data",
        }}
      />
    </Sequence>
  </AbsoluteFill>
);
