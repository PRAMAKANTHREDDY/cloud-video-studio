import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0);

/**
 * Stackable visual filter & grade pack (enabled on ANY pro_* scene via `props.filter`).
 * Supported values:
 *  - "halation"           warm 35mm red-orange highlight bloom
 *  - "chroma_edge"        subtle RGB lens aberration near borders
 *  - "dof_focus"          tilt-shift horizontal focal band with top/bottom optical blur
 *  - "cctv_nvg"           night-vision phosphor green + scanlines + REC badge
 *  - "thermal_ir"         false-color infrared heat-map look
 *  - "riso_print"         editorial halftone dot-screen + duotone punch
 *  - "cinema_teal_orange" clean blockbuster shadow/highlight color split
 *  - "vhs_90s"            archival 90s tape chroma softness + tracking bar
 *  - "keynote_clean"      Apple-style lifted matte contrast & crisp whites
 *  - "blueprint_cyan"     deep engineering cyanotype blueprint look
 */
export const FilterLook: React.FC<{ filter: string; children: React.ReactNode }> = ({ filter, children }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const f = filter.trim().toLowerCase();

  const cssFilter: Record<string, string> = {
    halation: "contrast(1.06) saturate(1.08)",
    chroma_edge: "contrast(1.05)",
    dof_focus: "contrast(1.04)",
    cctv_nvg: "grayscale(1) sepia(1) hue-rotate(78deg) saturate(2.6) contrast(1.22) brightness(0.92)",
    thermal_ir: "contrast(1.55) saturate(3.2) hue-rotate(210deg)",
    riso_print: "contrast(1.28) saturate(1.22)",
    cinema_teal_orange: "contrast(1.1) saturate(1.14) sepia(0.14) hue-rotate(-8deg)",
    vhs_90s: "contrast(0.95) saturate(1.18) sepia(0.12) blur(0.4px)",
    keynote_clean: "contrast(1.07) brightness(1.04) saturate(1.03)",
    blueprint_cyan: "grayscale(1) invert(0.08) sepia(1) hue-rotate(182deg) saturate(3.4) contrast(1.25)",
  };

  const trackY = ((frame * 11) % (height + 160)) - 80;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: cssFilter[f] }}>{children}</AbsoluteFill>

      {f === "halation" ? (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            mixBlendMode: "screen",
            opacity: 0.22,
            background: "radial-gradient(ellipse 75% 65% at 50% 45%, rgba(255,95,45,0.45), rgba(255,40,15,0.12) 55%, transparent 85%)",
          }}
        />
      ) : null}

      {f === "chroma_edge" ? (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            boxShadow: `inset ${6 * u}px 0 ${18 * u}px rgba(255,30,60,0.22), inset ${-6 * u}px 0 ${18 * u}px rgba(0,220,255,0.22)`,
          }}
        />
      ) : null}

      {f === "dof_focus" ? (
        <>
          <AbsoluteFill
            style={{
              pointerEvents: "none",
              backdropFilter: `blur(${9 * u}px)`,
              WebkitBackdropFilter: `blur(${9 * u}px)`,
              maskImage: "linear-gradient(180deg, black 0%, transparent 28%, transparent 72%, black 100%)",
              WebkitMaskImage: "linear-gradient(180deg, black 0%, transparent 28%, transparent 72%, black 100%)",
            }}
          />
        </>
      ) : null}

      {f === "cctv_nvg" ? (
        <>
          <AbsoluteFill
            style={{
              pointerEvents: "none",
              opacity: 0.24,
              backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.9) 0 2px, transparent 2px 6px)",
            }}
          />
          <AbsoluteFill
            style={{
              pointerEvents: "none",
              background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,20,0,0.72) 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 48 * u,
              top: 48 * u,
              display: "flex",
              alignItems: "center",
              gap: 10 * u,
              fontFamily: "monospace",
              fontWeight: 700,
              fontSize: 22 * u,
              color: "#4ADE80",
              textShadow: "0 0 10px rgba(74,222,128,0.8)",
              pointerEvents: "none",
            }}
          >
            <span style={{ width: 12 * u, height: 12 * u, borderRadius: "50%", background: "#EF4444", opacity: Math.floor(frame / 10) % 2 ? 1 : 0.25 }} />
            REC • CAM-04
          </div>
        </>
      ) : null}

      {f === "riso_print" ? (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            opacity: 0.16,
            mixBlendMode: "multiply",
            backgroundImage: `radial-gradient(#0B0E14 1.3px, transparent 1.3px)`,
            backgroundSize: `${10 * u}px ${10 * u}px`,
          }}
        />
      ) : null}

      {f === "cinema_teal_orange" ? (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            mixBlendMode: "soft-light",
            opacity: 0.32,
            background: "linear-gradient(155deg, rgba(14,165,233,0.45) 0%, transparent 48%, rgba(249,115,22,0.5) 100%)",
          }}
        />
      ) : null}

      {f === "vhs_90s" ? (
        <>
          <AbsoluteFill
            style={{
              pointerEvents: "none",
              opacity: 0.18,
              backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.75) 0 1px, transparent 1px 4px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: trackY,
              height: 46 * u,
              background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.16), transparent)",
              pointerEvents: "none",
            }}
          />
        </>
      ) : null}

      {f === "blueprint_cyan" ? (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            opacity: 0.18,
            backgroundImage:
              "linear-gradient(rgba(186,230,253,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(186,230,253,0.5) 1px, transparent 1px)",
            backgroundSize: `${48 * u}px ${48 * u}px`,
          }}
        />
      ) : null}

      {f === "light_sweep" ? <LightSweep /> : null}
    </AbsoluteFill>
  );
};

/**
 * Reusable diagonal specular Light Sweep overlay (use on ANY pro_* scene via
 * `props.lightSweep: true` or `props.filter: "light_sweep"`, or inside any component).
 */
export const LightSweep: React.FC<{
  angle?: number;
  color?: string;
  atSec?: number;
  durationSec?: number;
  opacity?: number;
}> = ({ angle = 112, color = "rgba(255,250,235,0.88)", atSec = 0.25, durationSec = 1.15, opacity = 0.72 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f0 = Math.round(atSec * fps);
  const f1 = f0 + Math.max(8, Math.round(durationSec * fps));
  const pos = interpolate(frame, [f0, f1], [-35, 135], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });
  if (frame < f0 || frame > f1) return null;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        mixBlendMode: "screen",
        opacity,
        background: `linear-gradient(${angle}deg, transparent ${pos - 22}%, ${color} ${pos}%, #FFFFFF ${pos + 2.5}%, ${color} ${pos + 5}%, transparent ${pos + 24}%)`,
      }}
    />
  );
};

/**
 * Motion-design entry/exit transition wrapper (enabled on ANY pro_* scene via
 * `props.inTransition` and/or `props.outTransition`).
 * Supported values:
 *  - "whip_left" | "whip_right" | "whip_up"
 *  - "zoom_in_cut" | "zoom_out_cut"
 *  - "paper_rip"
 *  - "film_flash"
 *  - "rgb_glitch"
 *  - "card_flip_3d"
 *  - "slice_wipe"
 *  - "flare_wipe"
 */
export const TransitionWrap: React.FC<{
  inKind?: string;
  outKind?: string;
  children: React.ReactNode;
}> = ({ inKind = "", outKind = "", children }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const len = 7;

  const pIn = inKind ? interpolate(frame, [0, len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT }) : 1;
  const pOut = outKind
    ? interpolate(frame, [Math.max(0, durationInFrames - len), durationInFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IN })
    : 0;

  let tx = 0;
  let ty = 0;
  let scale = 1;
  let blur = 0;
  let rotY = 0;
  let clipPath: string | undefined;
  let flashOp = 0;
  let flareX = -100;
  let glitchDx = 0;

  // Entry transition
  if (inKind && pIn < 0.999) {
    if (inKind === "whip_left") { tx = (1 - pIn) * width * 0.45; blur = (1 - pIn) * 14 * u; }
    else if (inKind === "whip_right") { tx = -(1 - pIn) * width * 0.45; blur = (1 - pIn) * 14 * u; }
    else if (inKind === "whip_up") { ty = (1 - pIn) * height * 0.35; blur = (1 - pIn) * 12 * u; }
    else if (inKind === "zoom_in_cut") { scale = interpolate(pIn, [0, 1], [0.72, 1]); blur = (1 - pIn) * 10 * u; }
    else if (inKind === "zoom_out_cut") { scale = interpolate(pIn, [0, 1], [1.38, 1]); blur = (1 - pIn) * 10 * u; }
    else if (inKind === "card_flip_3d") { rotY = interpolate(pIn, [0, 1], [-88, 0]); }
    else if (inKind === "paper_rip") {
      const x = (pIn * 110).toFixed(1);
      clipPath = `polygon(0 0, ${x}% 0, ${Math.max(0, Number(x) - 4)}% 22%, ${x}% 48%, ${Math.max(0, Number(x) - 5)}% 74%, ${x}% 100%, 0 100%)`;
    } else if (inKind === "slice_wipe") {
      clipPath = `inset(0 ${((1 - pIn) * 100).toFixed(1)}% 0 0)`;
    } else if (inKind === "film_flash") {
      flashOp = (1 - pIn) * 0.78;
    } else if (inKind === "flare_wipe") {
      flareX = interpolate(pIn, [0, 1], [-30, 130]);
    } else if (inKind === "rgb_glitch") {
      glitchDx = (1 - pIn) * 24 * u * (frame % 2 ? 1 : -1);
    }
  }

  // Exit transition
  if (outKind && pOut > 0.001) {
    if (outKind === "whip_left") { tx -= pOut * width * 0.45; blur = Math.max(blur, pOut * 14 * u); }
    else if (outKind === "whip_right") { tx += pOut * width * 0.45; blur = Math.max(blur, pOut * 14 * u); }
    else if (outKind === "whip_up") { ty -= pOut * height * 0.35; blur = Math.max(blur, pOut * 12 * u); }
    else if (outKind === "zoom_in_cut") { scale *= interpolate(pOut, [0, 1], [1, 1.55]); blur = Math.max(blur, pOut * 12 * u); }
    else if (outKind === "film_flash") { flashOp = Math.max(flashOp, pOut * 0.82); }
    else if (outKind === "rgb_glitch") { glitchDx = pOut * 26 * u * (frame % 2 ? -1 : 1); }
  }

  return (
    <AbsoluteFill style={{ perspective: 1400 * u, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${tx + glitchDx}px, ${ty}px) scale(${scale}) rotateY(${rotY}deg)`,
          filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
          clipPath,
        }}
      >
        {children}
      </AbsoluteFill>
      {flashOp > 0.01 ? (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            opacity: flashOp,
            mixBlendMode: "screen",
            background: "radial-gradient(circle at 50% 45%, #FFFFFF, rgba(255,145,55,0.85) 58%, rgba(220,38,38,0.4) 100%)",
          }}
        />
      ) : null}
      {flareX > -50 && flareX < 125 ? (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            mixBlendMode: "screen",
            background: `linear-gradient(105deg, transparent ${flareX - 18}%, rgba(255,220,120,0.85) ${flareX}%, rgba(255,255,255,0.95) ${flareX + 4}%, transparent ${flareX + 22}%)`,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * WindowShadowOverlay — Sunlit diagonal window-blind / gobo shadow overlay
 * seen across viral minimal reel edits (MJHpo7pOaLg 0:32-0:40).
 */
export const WindowShadowOverlay: React.FC<{ opacity?: number; angle?: number }> = ({
  opacity = 0.14,
  angle = -28,
}) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 45) * 14;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity,
        overflow: "hidden",
        mixBlendMode: "multiply",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "-30%",
          transform: `rotate(${angle}deg) translateY(${drift}px)`,
          backgroundImage:
            "repeating-linear-gradient(180deg, rgba(15,23,42,0.75) 0px, rgba(15,23,42,0.75) 56px, transparent 56px, transparent 150px)",
          filter: "blur(18px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 18% 12%, rgba(255,255,255,0.45), transparent 55%), radial-gradient(ellipse at 85% 88%, rgba(15,23,42,0.35), transparent 60%)",
        }}
      />
    </AbsoluteFill>
  );
};
