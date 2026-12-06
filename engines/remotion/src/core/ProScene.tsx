import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { beatPulse, cameraMove, CameraMove, defaultBeats } from "./motion";
import { useLayout } from "./layout";

export interface ProTheme {
  background: string;
  surface: string;
  accent: string;
  accent2: string;
  text: string;
  muted: string;
  grain: boolean;
}

export function toProTheme(theme: Record<string, unknown> | undefined, props: Record<string, unknown>): ProTheme {
  const t = theme ?? {};
  const s = (k: string, d: string) => (typeof props[k] === "string" && props[k] ? String(props[k]) : typeof t[k] === "string" && t[k] ? String(t[k]) : d);
  return {
    background: s("background", "#0B0E14"),
    surface: s("surface", "#151B26"),
    accent: s("accent", "#FACC15"),
    accent2: s("accentSecondary", "#DC2626"),
    text: s("textPrimary", "#F8FAFC"),
    muted: s("textMuted", "#CBD5E1"),
    grain: t.filmGrain !== false,
  };
}

/**
 * Wrapper used by every pro template:
 *  - whole-frame camera drift + punch-in pulses on beats (no frozen frames)
 *  - 3-frame white flash on the cut (optional) for snappy Shorts energy
 *  - subtle exit push in the last 6 frames so cuts/transitions feel continuous
 *  - film grain + vignette for a finished, non-"template" look
 *  - optional safe-area debug overlay (preview renders)
 */
export const ProScene: React.FC<{
  theme: ProTheme;
  move?: CameraMove;
  beats?: number[];
  intensity?: number;
  flash?: boolean;
  background?: React.ReactNode;
  debugSafe?: boolean;
  children: React.ReactNode;
}> = ({ theme, move = "push_in", beats, intensity = 0.5, flash = false, background, debugSafe = false, children }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const b = beats && beats.length ? beats : defaultBeats(L.durationInFrames, L.fps);
  const cam = cameraMove(move, frame, L.durationInFrames, L.u, intensity);
  const pulse = beatPulse(frame, L.fps, b, 0.025);
  const exitPush = interpolate(frame, [L.durationInFrames - 6, L.durationInFrames], [1, 1.035], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const flashOpacity = flash ? interpolate(frame, [0, 3], [0.3, 0], { extrapolateRight: "clamp" }) : 0;

  return (
    <AbsoluteFill style={{ background: theme.background, overflow: "hidden" }}>
      {background ?? <AnimatedBackdrop theme={theme} frame={frame} />}
      <AbsoluteFill
        style={{
          transform: `translate(${cam.x * 0.4}px, ${cam.y * 0.4}px) scale(${(1 + (cam.scale - 1) * 0.35) * pulse * exitPush}) rotate(${cam.rotate * 0.5}deg)`,
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)",
        }}
      />
      {theme.grain ? <Grain frame={frame} /> : null}
      {flashOpacity > 0 ? <AbsoluteFill style={{ background: "#FFFFFF", opacity: flashOpacity }} /> : null}
      {debugSafe ? <SafeAreaDebug /> : null}
    </AbsoluteFill>
  );
};

const Grain: React.FC<{ frame: number }> = ({ frame }) => {
  const off = (frame * 37) % 24;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity: 0.06,
        mixBlendMode: "overlay",
        backgroundImage:
          "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 0), radial-gradient(rgba(0,0,0,0.5) 1px, transparent 0)",
        backgroundSize: "22px 22px, 17px 17px",
        backgroundPosition: `${off}px ${off * 0.7}px, ${-off}px ${off}px`,
      }}
    />
  );
};

const SafeAreaDebug: React.FC = () => {
  const L = useLayout();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: L.safe.left,
          top: L.safe.top,
          width: L.safe.right - L.safe.left,
          height: L.safe.bottom - L.safe.top,
          border: `${3 * L.u}px dashed rgba(0,255,120,0.9)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: L.captionBand.top,
          height: L.captionBand.bottom - L.captionBand.top,
          background: "rgba(255,0,200,0.18)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Absolutely positioned block inside the safe area, horizontally centered. */
export const Zone: React.FC<{
  top: number;
  bottom?: number;
  align?: "start" | "center" | "end";
  gap?: number;
  children: React.ReactNode;
}> = ({ top, bottom, align = "start", gap, children }) => {
  const L = useLayout();
  return (
    <div
      style={{
        position: "absolute",
        left: L.safe.left,
        width: L.safe.right - L.safe.left,
        top,
        height: bottom !== undefined ? bottom - top : undefined,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: align === "start" ? "flex-start" : align === "end" ? "flex-end" : "center",
        gap: gap ?? 28 * L.u,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Default background for graphic-only scenes: slow moving glow + faint grid, so frames are never
 * a flat empty color (the "big empty black area" problem of the legacy templates).
 */
const AnimatedBackdrop: React.FC<{ theme: ProTheme; frame: number }> = ({ theme, frame }) => {
  const L = useLayout();
  const gx = 50 + Math.sin(frame / 45) * 18;
  const gy = 38 + Math.cos(frame / 60) * 12;
  const grid = 90 * L.u;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${gx}% ${gy}%, ${theme.accent2}55 0%, transparent 45%), radial-gradient(circle at ${100 - gx}% ${100 - gy}%, ${theme.accent}33 0%, transparent 50%), ${theme.background}`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.09,
          backgroundImage: `linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)`,
          backgroundSize: `${grid}px ${grid}px`,
          backgroundPosition: `0 ${(frame * 0.6 * L.u) % grid}px`,
        }}
      />
    </AbsoluteFill>
  );
};
