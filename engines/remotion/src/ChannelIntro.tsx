import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

const rnd = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const PARTICLES = Array.from({ length: 28 }, (_, i) => ({
  x: rnd(i * 1.3 + 1) * 100,
  y: rnd(i * 2.7 + 5) * 100,
  size: 2 + rnd(i * 3.1 + 9) * 4.5,
  speed: 0.3 + rnd(i * 4.3 + 2) * 0.9,
  gold: i % 3 === 0,
  phase: rnd(i * 5.7) * Math.PI * 2,
}));

export const ChannelIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const u = Math.min(width, height) / 1080;

  // Timeline (150 frames @ 30fps = 5.0s)
  // 0..34   : Signal lock / classified flash + horizontal laser scan
  // 34..58  : Redacted shutter slices open + impact punch
  // 58..126 : Hero lockup "UNCOVERED TELUGU" + Telugu script + light sweep
  // 126..150: Smooth cinematic dissolve to black

  const revealFrame = 38;
  const revealP = spring({
    frame: frame - revealFrame,
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.85 },
  });

  // Camera subtle push-in across whole 5s
  const camScale = interpolate(frame, [0, durationInFrames], [1.0, 1.07], {
    easing: EASE_OUT,
  });

  // Impact micro-shake right on reveal (frames 38..48)
  const shakeDecay = interpolate(frame, [revealFrame, revealFrame + 12], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shakeX = frame >= revealFrame && frame < revealFrame + 12 ? (rnd(frame * 13.7) * 2 - 1) * 14 * u * shakeDecay : 0;
  const shakeY = frame >= revealFrame && frame < revealFrame + 12 ? (rnd(frame * 29.3) * 2 - 1) * 10 * u * shakeDecay : 0;

  // Pre-reveal kinetic telemetry flash (0..36)
  const introFlashWords = ["CLASSIFIED", "HIDDEN FACTS", "REAL STORIES", "UNCOVERING..."];
  const flashIdx = Math.min(introFlashWords.length - 1, Math.floor(frame / 9));
  const preOpacity = interpolate(frame, [0, 5, 32, 37], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Horizontal golden/crimson slice line (frames 28..52)
  const sliceW = interpolate(frame, [26, 38], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN_OUT,
  });
  const sliceFade = interpolate(frame, [40, 56], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Redacted black shutter parting vertically to reveal UNCOVERED
  const shutterOpen = interpolate(frame, [revealFrame, revealFrame + 16], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });

  // Specular light sheen sweeping across UNCOVERED (frames 64..104)
  const sheenPos = interpolate(frame, [62, 102], [-30, 135], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN_OUT,
  });

  // Sub-brand "TELUGU" + Telugu script stagger
  const teluguP = spring({
    frame: frame - 52,
    fps,
    config: { damping: 16, stiffness: 130 },
  });
  const scriptP = spring({
    frame: frame - 66,
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  // Bottom accent rule draw
  const ruleW = interpolate(frame, [58, 82], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });

  // Impact white/gold flash pulse on frame 38
  const hitFlash = interpolate(frame, [revealFrame, revealFrame + 2, revealFrame + 14], [0, 0.35, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Clean fade out at end (128..150)
  const outroOpacity = interpolate(frame, [128, 148], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN_OUT,
  });

  // Subtle 12fps grain seed
  const grainSeed = Math.floor(frame / 2) % 8;

  // Ambient glow pulse
  const glowIntensity = 0.55 + 0.15 * Math.sin((frame / fps) * 3.5);

  return (
    <AbsoluteFill style={{ backgroundColor: "#050608", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          opacity: outroOpacity,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${camScale})`,
        }}
      >
        {/* Deep obsidian backdrop with warm gold + crimson documentary aura */}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(68% 60% at 50% 48%, #1C140C 0%, #0E0A0C 42%, #050608 100%)",
          }}
        />
        <AbsoluteFill
          style={{
            opacity: glowIntensity * interpolate(frame, [30, 52], [0.25, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            background:
              "radial-gradient(46% 32% at 50% 48%, rgba(245,184,46,0.22) 0%, rgba(229,9,20,0.10) 48%, transparent 78%)",
          }}
        />

        {/* Subtle architectural / dossier grid */}
        <AbsoluteFill
          style={{
            opacity: 0.08,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.22) 1px, transparent 1px)",
            backgroundSize: `${72 * u}px ${72 * u}px`,
            maskImage: "radial-gradient(ellipse 75% 70% at 50% 50%, black 20%, transparent 90%)",
            WebkitMaskImage: "radial-gradient(ellipse 75% 70% at 50% 50%, black 20%, transparent 90%)",
          }}
        />

        {/* Floating cinematic dust motes */}
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          {PARTICLES.map((p, idx) => {
            const px = p.x + Math.sin(frame * 0.03 * p.speed + p.phase) * 2.2;
            const py = (p.y - frame * 0.14 * p.speed + 110) % 110 - 5;
            const op = (0.2 + 0.45 * Math.abs(Math.sin(frame * 0.05 + p.phase))) * (frame >= revealFrame ? 1 : 0.45);
            return (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  left: `${px}%`,
                  top: `${py}%`,
                  width: p.size * u,
                  height: p.size * u,
                  borderRadius: "50%",
                  background: p.gold ? "#F5B82E" : "#FFFFFF",
                  opacity: op,
                  boxShadow: p.gold ? `0 0 ${10 * u}px rgba(245,184,46,0.8)` : `0 0 ${6 * u}px rgba(255,255,255,0.5)`,
                }}
              />
            );
          })}
        </AbsoluteFill>

        {/* Minimalist cinema viewfinder corner brackets */}
        {[
          { left: 64 * u, top: 54 * u, bt: true, bl: true },
          { right: 64 * u, top: 54 * u, bt: true, br: true },
          { left: 64 * u, bottom: 54 * u, bb: true, bl: true },
          { right: 64 * u, bottom: 54 * u, bb: true, br: true },
        ].map((c, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: c.left,
              right: c.right,
              top: c.top,
              bottom: c.bottom,
              width: 34 * u,
              height: 34 * u,
              borderTop: c.bt ? `${2 * u}px solid rgba(245,184,46,0.45)` : undefined,
              borderBottom: c.bb ? `${2 * u}px solid rgba(245,184,46,0.45)` : undefined,
              borderLeft: c.bl ? `${2 * u}px solid rgba(245,184,46,0.45)` : undefined,
              borderRight: c.br ? `${2 * u}px solid rgba(245,184,46,0.45)` : undefined,
              opacity: interpolate(frame, [4, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          />
        ))}

        {/* Top-left REC / Archive badge */}
        <div
          style={{
            position: "absolute",
            left: 118 * u,
            top: 58 * u,
            display: "flex",
            alignItems: "center",
            gap: 10 * u,
            fontFamily: "'Noto Sans', system-ui, sans-serif",
            fontSize: 18 * u,
            fontWeight: 700,
            letterSpacing: "0.22em",
            color: "rgba(248,250,252,0.55)",
            opacity: interpolate(frame, [8, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          <span
            style={{
              width: 10 * u,
              height: 10 * u,
              borderRadius: "50%",
              background: "#E50914",
              boxShadow: `0 0 ${12 * u}px #E50914`,
              opacity: Math.sin(frame * 0.35) > -0.2 ? 1 : 0.25,
            }}
          />
          FILE // UT-01
        </div>

        {/* PHASE 1: Pre-reveal rapid dossier flash (0..36) */}
        {preOpacity > 0.01 ? (
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              opacity: preOpacity,
            }}
          >
            <div
              style={{
                padding: `${12 * u}px ${32 * u}px`,
                border: `${2 * u}px solid rgba(245,184,46,0.75)`,
                background: "rgba(245,184,46,0.08)",
                fontFamily: "'Noto Sans', system-ui, sans-serif",
                fontWeight: 800,
                fontSize: 34 * u,
                letterSpacing: "0.34em",
                color: "#F5B82E",
                textShadow: `0 0 ${24 * u}px rgba(245,184,46,0.55)`,
                transform: `scale(${0.96 + (frame % 9) * 0.008})`,
              }}
            >
              {introFlashWords[flashIdx]}
            </div>
          </AbsoluteFill>
        ) : null}

        {/* PHASE 2 & 3: Hero Lockup — UNCOVERED TELUGU */}
        {frame >= revealFrame - 2 ? (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                transform: `scale(${interpolate(revealP, [0, 1], [1.24, 1])})`,
              }}
            >
              {/* Main Wordmark: UNCOVERED with redacted shutter peel + specular sheen */}
              <div style={{ position: "relative", padding: `${6 * u}px ${18 * u}px`, overflow: "hidden" }}>
                {/* Subtle crimson chromatic echo behind text on impact */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "'Noto Sans', Impact, system-ui, sans-serif",
                    fontWeight: 900,
                    fontSize: 152 * u,
                    letterSpacing: "0.14em",
                    lineHeight: 1,
                    color: "#E50914",
                    opacity: shakeDecay * 0.7,
                    transform: `translate(${8 * u * shakeDecay}px, 0)`,
                    pointerEvents: "none",
                  }}
                >
                  UNCOVERED
                </div>

                {/* Primary metallic white title with travelling sheen */}
                <div
                  style={{
                    position: "relative",
                    fontFamily: "'Noto Sans', Impact, system-ui, sans-serif",
                    fontWeight: 900,
                    fontSize: 152 * u,
                    letterSpacing: "0.14em",
                    lineHeight: 1,
                    backgroundImage: `linear-gradient(110deg, #E2E8F0 0%, #FFFFFF ${sheenPos - 14}%, #FFF6D1 ${sheenPos}%, #FFFFFF ${sheenPos + 14}%, #CBD5E1 100%)`,
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                    filter: `drop-shadow(0 ${10 * u}px ${32 * u}px rgba(0,0,0,0.85))`,
                  }}
                >
                  UNCOVERED
                </div>

                {/* Redacted black bar parting upward/downward to uncover the title */}
                {shutterOpen < 99.5 ? (
                  <>
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        top: 0,
                        height: `${50 * (1 - shutterOpen / 100)}%`,
                        background: "#050608",
                        borderBottom: `${3 * u}px solid #F5B82E`,
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        bottom: 0,
                        height: `${50 * (1 - shutterOpen / 100)}%`,
                        background: "#050608",
                        borderTop: `${3 * u}px solid #E50914`,
                      }}
                    />
                  </>
                ) : null}
              </div>

              {/* Gold & Crimson Anamorphic Divider Line */}
              <div
                style={{
                  marginTop: 18 * u,
                  width: 680 * u * ruleW,
                  height: 3.5 * u,
                  borderRadius: 999,
                  background: "linear-gradient(90deg, transparent 0%, #E50914 20%, #F5B82E 50%, #E50914 80%, transparent 100%)",
                  boxShadow: `0 0 ${18 * u}px rgba(245,184,46,0.75)`,
                }}
              />

              {/* Sub-brand: TELUGU */}
              <div
                style={{
                  marginTop: 22 * u,
                  display: "flex",
                  alignItems: "center",
                  gap: 24 * u,
                  opacity: teluguP,
                  transform: `translateY(${interpolate(teluguP, [0, 1], [24 * u, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: "'Noto Sans', system-ui, sans-serif",
                    fontWeight: 800,
                    fontSize: 58 * u,
                    letterSpacing: "0.42em",
                    paddingLeft: "0.42em",
                    color: "#F5B82E",
                    textShadow: `0 0 ${32 * u}px rgba(245,184,46,0.45), 0 ${4 * u}px ${16 * u}px rgba(0,0,0,0.8)`,
                  }}
                >
                  TELUGU
                </div>
              </div>

              {/* Native Telugu Script Signature */}
              <div
                style={{
                  marginTop: 18 * u,
                  opacity: scriptP * 0.9,
                  transform: `translateY(${interpolate(scriptP, [0, 1], [14 * u, 0])}px)`,
                  fontFamily: "'Noto Sans Telugu', 'Noto Sans', system-ui, sans-serif",
                  fontWeight: 700,
                  fontSize: 34 * u,
                  letterSpacing: "0.06em",
                  color: "rgba(248,250,252,0.82)",
                  textShadow: `0 ${2 * u}px ${14 * u}px rgba(0,0,0,0.9)`,
                }}
              >
                అన్‌కవర్డ్ తెలుగు
              </div>
            </div>
          </AbsoluteFill>
        ) : null}

        {/* Anamorphic laser slice flash across center */}
        {sliceFade > 0.01 ? (
          <div
            style={{
              position: "absolute",
              left: `${(100 - sliceW) / 2}%`,
              top: "50%",
              width: `${sliceW}%`,
              height: 4 * u,
              marginTop: -2 * u,
              background: "linear-gradient(90deg, transparent, #F5B82E, #FFFFFF, #F5B82E, transparent)",
              boxShadow: `0 0 ${28 * u}px ${6 * u}px rgba(245,184,46,0.85)`,
              opacity: sliceFade,
              pointerEvents: "none",
            }}
          />
        ) : null}

        {/* Reveal impact flash */}
        {hitFlash > 0.005 ? (
          <AbsoluteFill
            style={{
              background: "radial-gradient(circle at 50% 48%, rgba(255,235,170,0.9), rgba(229,9,20,0.35) 55%, transparent 85%)",
              opacity: hitFlash,
              mixBlendMode: "screen",
              pointerEvents: "none",
            }}
          />
        ) : null}

        {/* Subtle procedural film grain */}
        <AbsoluteFill style={{ opacity: 0.09, mixBlendMode: "overlay", pointerEvents: "none" }}>
          <svg width="100%" height="100%">
            <filter id={`intrograin${grainSeed}`}>
              <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={grainSeed} />
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <rect width="100%" height="100%" filter={`url(#intrograin${grainSeed})`} />
          </svg>
        </AbsoluteFill>

        {/* Cinematic vignette */}
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: "radial-gradient(ellipse 85% 80% at 50% 50%, transparent 48%, rgba(0,0,0,0.72) 100%)",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
