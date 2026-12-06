import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { useLayout } from "./layout";

/**
 * Optional finishing effects any pro scene can switch on with props.fx: [...]
 *  - "light_leak"  warm film light leak drifting across (emotional / reveal beats)
 *  - "letterbox"   cinematic bars slide in (dramatic moments)
 *  - "scanlines"   CRT/CCTV lines (surveillance, archive, "classified")
 *  - "rgb_pulse"   chromatic edge pulse on the cut (tension)
 *  - "vignette_pulse" heartbeat vignette (suspense)
 */
export const FxLayer: React.FC<{ fx: string[] }> = ({ fx }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const has = (k: string) => fx.includes(k);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {has("light_leak") ? (
        <AbsoluteFill
          style={{
            mixBlendMode: "screen",
            opacity: 0.35 + 0.15 * Math.sin(frame / 11),
            background: `radial-gradient(ellipse at ${20 + ((frame * 1.3) % 80)}% 30%, rgba(255,140,40,0.75) 0%, rgba(255,60,80,0.35) 25%, transparent 55%)`,
          }}
        />
      ) : null}
      {has("letterbox") ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: interpolate(frame, [0, 10], [0, L.height * 0.09], { extrapolateRight: "clamp" }), background: "#000" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: interpolate(frame, [0, 10], [0, L.height * 0.09], { extrapolateRight: "clamp" }), background: "#000" }} />
        </>
      ) : null}
      {has("scanlines") ? (
        <AbsoluteFill style={{ opacity: 0.16, backgroundImage: `repeating-linear-gradient(0deg, rgba(255,255,255,0.6) 0 ${2 * L.u}px, transparent ${2 * L.u}px ${6 * L.u}px)`, backgroundPosition: `0 ${(frame * 2) % 12}px` }} />
      ) : null}
      {has("rgb_pulse") ? (
        <AbsoluteFill
          style={{
            opacity: interpolate(frame % 24, [0, 3, 10], [0.5, 0.25, 0], { extrapolateRight: "clamp" }),
            boxShadow: `inset ${12 * L.u}px 0 ${40 * L.u}px rgba(255,0,64,0.8), inset ${-12 * L.u}px 0 ${40 * L.u}px rgba(0,229,255,0.8)`,
          }}
        />
      ) : null}
      {has("vignette_pulse") ? (
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, transparent ${45 - 8 * Math.abs(Math.sin(frame / 9))}%, rgba(0,0,0,0.75) 100%)` }} />
      ) : null}
    </AbsoluteFill>
  );
};
