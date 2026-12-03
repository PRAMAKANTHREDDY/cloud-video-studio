import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StoryboardTheme } from "../types";

interface Props {
  props: Record<string, unknown>;
  theme: StoryboardTheme;
  isVertical: boolean;
}

/**
 * Full-Screen Vox Medical-Journal SVG Anatomical Cross-Section (9:16 native):
 *   Phase 1 (0%..48%): Alive in fire -> animated black smoke/soot particles rushing down windpipe into lungs.
 *   Phase 2 (48%..100%): 1984 Autopsy -> whip-reveal of spotless pink/cyan windpipe, scanning forensic laser,
 *                        ZERO soot (0% మసి), and crimson impact rubber-stamp with screen micro-shake!
 */
export const VoxLungAutopsy: React.FC<Props> = ({ props, theme, isVertical }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const splitFrame = Math.floor(durationInFrames * 0.46);
  const isAutopsyPhase = frame >= splitFrame;
  const localFrame = isAutopsyPhase ? frame - splitFrame : frame;

  const title = String(props.title ?? "ఫోరెన్సిక్ పోస్ట్‌మార్టం క్లూ #1");
  const aliveLabel = String(props.aliveLabel ?? "మంటల్లో బతికి ఉంటే");
  const aliveSub = String(props.aliveSub ?? "గాలి గొట్టంలో నల్లటి పొగ మసి (SOOT)");
  const autopsyLabel = String(props.autopsyLabel ?? "1984 పోస్ట్‌మార్టం రిపోర్ట్");
  const autopsyStamp = String(props.autopsyStamp ?? "0% మసి — ముందే హత్య!");

  const phaseEnter = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 140 } });
  const stampFrame = Math.max(0, localFrame - 24);
  const stampSpring = isAutopsyPhase
    ? spring({ frame: stampFrame, fps, config: { damping: 10, stiffness: 210 } })
    : 0;

  // Impact micro-shake right when the crimson verdict stamp hits
  const shakeAmt =
    isAutopsyPhase && stampFrame > 0 && stampFrame < 12
      ? Math.sin(stampFrame * 2.6) * (12 - stampFrame) * 1.1
      : 0;

  // Scanning laser line in Phase 2
  const scanY = isAutopsyPhase
    ? interpolate((localFrame % 42) / 42, [0, 0.5, 1], [90, 480, 90])
    : 0;

  // Soot particles rushing down trachea into lungs in Phase 1
  const particles = Array.from({ length: 18 }, (_, i) => {
    const cycle = ((frame + i * 7) % 36) / 36;
    const isLeft = i % 2 === 0;
    const y = interpolate(cycle, [0, 0.45, 1], [65, 250, 390 + (i % 4) * 28]);
    const x =
      cycle < 0.45
        ? 300 + ((i % 3) - 1) * 14
        : interpolate(cycle, [0.45, 1], [300, isLeft ? 155 + (i % 3) * 24 : 445 - (i % 3) * 24]);
    return { x, y, r: 6 + (i % 3) * 3, opacity: interpolate(cycle, [0, 0.1, 0.85, 1], [0, 0.95, 0.95, 0]) };
  });

  const lungFill = isAutopsyPhase ? "#0EA5E9" : "#EA580C";
  const lungStroke = isAutopsyPhase ? "#38BDF8" : "#F97316";
  const panelBg = isAutopsyPhase ? "#0E1624" : "#F2EAE0";
  const ink = isAutopsyPhase ? "#F8FAFC" : "#111318";
  const gridColor = isAutopsyPhase ? "rgba(56,189,248,0.08)" : "rgba(17,19,24,0.07)";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: panelBg,
        backgroundImage: `linear-gradient(${gridColor} 1px, transparent 1px), linear-gradient(90deg, ${gridColor} 1px, transparent 1px)`,
        backgroundSize: "48px 48px",
        transform: `translate(${shakeAmt}px, ${shakeAmt * 0.6}px)`,
        fontFamily: theme.fontFamily,
      }}
    >
      {/* Top Vox Medical Chart Header */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 110 : 48,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        <span
          style={{
            backgroundColor: isAutopsyPhase ? "#DC2626" : "#111318",
            color: "#FFFFFF",
            padding: "10px 26px",
            fontSize: isVertical ? 28 : 24,
            fontWeight: 900,
            letterSpacing: "0.08em",
            boxShadow: "6px 6px 0px #F5C518",
          }}
        >
          {title}
        </span>

        <h2
          style={{
            margin: 0,
            fontSize: isVertical ? 54 : 46,
            fontWeight: 900,
            color: ink,
            textAlign: "center",
            lineHeight: 1.2,
            transform: `scale(${interpolate(phaseEnter, [0, 1], [0.92, 1])})`,
          }}
        >
          {isAutopsyPhase ? autopsyLabel : aliveLabel}
        </h2>
      </div>

      {/* Central Full-Scale Anatomical Trachea & Lungs SVG */}
      <div
        style={{
          position: "absolute",
          top: isVertical ? 380 : 210,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          transform: `scale(${interpolate(phaseEnter, [0, 1], [0.9, isVertical ? 1.42 : 1.05])})`,
          opacity: phaseEnter,
        }}
      >
        <svg width="600" height="560" viewBox="0 0 600 560">
          {/* Left Lung */}
          <path
            d="M 272 225 C 210 215, 115 260, 92 365 C 74 448, 128 515, 205 505 C 252 498, 272 455, 274 395 Z"
            fill={lungFill}
            fillOpacity={isAutopsyPhase ? 0.28 : 0.35}
            stroke={lungStroke}
            strokeWidth="8"
          />
          {/* Right Lung */}
          <path
            d="M 328 225 C 390 215, 485 260, 508 365 C 526 448, 472 515, 395 505 C 348 498, 328 455, 326 395 Z"
            fill={lungFill}
            fillOpacity={isAutopsyPhase ? 0.28 : 0.35}
            stroke={lungStroke}
            strokeWidth="8"
          />

          {/* Trachea Tube */}
          <rect
            x="272"
            y="50"
            width="56"
            height="195"
            rx="16"
            fill={isAutopsyPhase ? "#1E293B" : "#FFF7ED"}
            stroke={lungStroke}
            strokeWidth="7"
          />
          {/* Trachea Rings */}
          {[80, 108, 136, 164, 192, 220].map((ry) => (
            <line key={ry} x1="278" y1={ry} x2="322" y2={ry} stroke={lungStroke} strokeWidth="4" />
          ))}

          {/* Left & Right Bronchi Branches */}
          <path d="M 290 238 Q 250 280 205 330" fill="none" stroke={lungStroke} strokeWidth="14" strokeLinecap="round" />
          <path d="M 310 238 Q 350 280 395 330" fill="none" stroke={lungStroke} strokeWidth="14" strokeLinecap="round" />

          {/* Phase 1: Animated Black Carbon Soot Particles */}
          {!isAutopsyPhase &&
            particles.map((p, idx) => (
              <circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r={p.r}
                fill="#111318"
                stroke="#F59E0B"
                strokeWidth="2"
                opacity={p.opacity}
              />
            ))}

          {/* Phase 2: Pulsing Forensic Scanner Beam + Clean Check */}
          {isAutopsyPhase && (
            <>
              <line
                x1="75"
                y1={scanY}
                x2="525"
                y2={scanY}
                stroke="#FACC15"
                strokeWidth="5"
                opacity="0.9"
              />
              <rect x="75" y={scanY - 18} width="450" height="36" fill="#FACC15" opacity="0.14" />
            </>
          )}
        </svg>
      </div>

      {/* Bottom Verdict / Explanation Box (above Shorts captions safe zone) */}
      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 360 : 84,
          left: 56,
          right: 56,
          display: "flex",
          justifyContent: "center",
        }}
      >
        {!isAutopsyPhase ? (
          <div
            style={{
              backgroundColor: "#111318",
              color: "#FACC15",
              padding: "24px 36px",
              fontSize: isVertical ? 40 : 34,
              fontWeight: 900,
              textAlign: "center",
              boxShadow: "10px 10px 0px #EA580C",
            }}
          >
            {aliveSub}
          </div>
        ) : (
          <div
            style={{
              backgroundColor: "rgba(220, 38, 38, 0.96)",
              color: "#FFFFFF",
              border: "6px solid #FACC15",
              padding: "26px 40px",
              fontSize: isVertical ? 46 : 40,
              fontWeight: 900,
              textAlign: "center",
              transform: `rotate(-2.5deg) scale(${interpolate(stampSpring, [0, 1], [1.85, 1])})`,
              opacity: stampSpring,
              boxShadow: "0 24px 70px rgba(220,38,38,0.55)",
            }}
          >
            {autopsyStamp}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
