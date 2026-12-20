import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const FONT_SANS = "'Inter', 'Helvetica Neue', system-ui, sans-serif";
const FONT_SERIF = "'Instrument Serif', 'Playfair Display', Georgia, 'Times New Roman', serif";

const EASE_OUT = (t: number) => 1 - Math.pow(1 - t, 3);

const resolveMedia = (src?: string): string => {
  if (!src) return "";
  if (/^(https?:|data:|\/)/i.test(src)) return src;
  return staticFile(src.replace(/^assets\//i, ""));
};

const isVideoPath = (src?: string): boolean => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(src || "");

// -----------------------------------------------------------------------------
// Shared Arthur Brooks (@arthurcbrooks Instagram Reels) Primitives
// -----------------------------------------------------------------------------

const AbCosmicCanvas: React.FC<{
  accent?: string;
  media?: string;
  u: number;
}> = ({ accent = "#4B8BFF", media, u }) => {
  const frame = useCurrentFrame();
  const bgUrl = media && !isVideoPath(media) ? resolveMedia(media) : "";
  const stars = [
    [14, 18, 2.2], [82, 15, 1.8], [24, 34, 1.5], [73, 29, 2.4],
    [11, 56, 1.8], [89, 52, 2.0], [31, 74, 1.6], [78, 71, 2.2],
    [48, 21, 1.4], [62, 82, 1.7], [19, 86, 1.5], [86, 84, 1.9],
  ];

  return (
    <AbsoluteFill style={{ background: "#000000", overflow: "hidden" }}>
      {bgUrl ? (
        <Img
          src={bgUrl}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.14,
            filter: "blur(6px) saturate(0.6)",
            transform: `scale(${1.04 + frame * 0.0006})`,
          }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 78% 54% at 50% 47%, #0E1F4D 0%, #07112B 46%, #02040A 78%, #000000 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 48%, ${accent}1F 0%, transparent 52%)`,
        }}
      />
      {stars.map(([x, y, sz], i) => {
        const driftY = ((frame * (0.18 + (i % 3) * 0.07)) % 40) - 20;
        const tw = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(frame * 0.08 + i * 1.7));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: sz * u * 2,
              height: sz * u * 2,
              borderRadius: "50%",
              background: "#CFE2FF",
              opacity: tw,
              transform: `translateY(${driftY * u}px)`,
              boxShadow: `0 0 ${6 * u}px #93C5FD`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const AbProgressHeader: React.FC<{
  kicker?: string;
  totalSteps?: number;
  activeStep?: number;
  stepTitle?: string;
  subtitle?: string;
  accent?: string;
  u: number;
}> = ({
  kicker = "THE 3-STEP PROTOCOL",
  totalSteps = 3,
  activeStep = 1,
  stepTitle = "BREAK THE LOOP",
  subtitle,
  accent = "#4B8BFF",
  u,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const n = Math.max(1, Math.min(6, totalSteps));

  return (
    <div
      style={{
        position: "absolute",
        top: 175 * u,
        left: 70 * u,
        right: 70 * u,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18 * u,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [-18 * u, 0])}px)`,
        fontFamily: FONT_SANS,
        zIndex: 5,
      }}
    >
      <div
        style={{
          fontSize: 22 * u,
          fontWeight: 600,
          letterSpacing: 5.5 * u,
          color: "rgba(216,230,255,0.78)",
          textTransform: "uppercase",
          textAlign: "center",
        }}
      >
        {kicker}
      </div>

      {/* Segmented horizontal progress pills */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 * u }}>
        {Array.from({ length: n }).map((_, idx) => {
          const lit = idx + 1 <= activeStep;
          return (
            <div
              key={idx}
              style={{
                width: 48 * u,
                height: 4 * u,
                borderRadius: 99,
                background: lit ? accent : "rgba(255,255,255,0.20)",
                boxShadow: lit ? `0 0 ${14 * u}px ${accent}` : undefined,
              }}
            />
          );
        })}
      </div>

      {stepTitle ? (
        <div
          style={{
            marginTop: 4 * u,
            display: "flex",
            alignItems: "baseline",
            gap: 16 * u,
            fontSize: 44 * u,
            fontWeight: 800,
            letterSpacing: 3.5 * u,
            textTransform: "uppercase",
          }}
        >
          <span style={{ color: accent, textShadow: `0 0 ${22 * u}px ${accent}99` }}>{activeStep}</span>
          <span style={{ color: "#FFFFFF" }}>{stepTitle}</span>
        </div>
      ) : null}

      {subtitle ? (
        <div
          style={{
            fontSize: 21 * u,
            fontWeight: 600,
            letterSpacing: 4 * u,
            color: "rgba(148,163,184,0.88)",
            textTransform: "uppercase",
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};

const AbSerifCaption: React.FC<{
  caption?: string;
  highlight?: string;
  accent?: string;
  u: number;
  bottom?: number;
}> = ({
  caption = "One neural signal steers the entire trajectory.",
  highlight = "neural signal",
  accent = "#5B9BFF",
  u,
  bottom = 275,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 18, stiffness: 115 } });
  if (!caption) return null;

  const idx = highlight ? caption.toLowerCase().indexOf(highlight.toLowerCase()) : -1;
  const before = idx >= 0 ? caption.slice(0, idx) : caption;
  const match = idx >= 0 ? caption.slice(idx, idx + highlight.length) : "";
  const after = idx >= 0 ? caption.slice(idx + highlight.length) : "";

  return (
    <div
      style={{
        position: "absolute",
        bottom: bottom * u,
        left: 84 * u,
        right: 84 * u,
        textAlign: "center",
        fontFamily: FONT_SERIF,
        fontSize: 66 * u,
        lineHeight: 1.18,
        color: "#F8FAFC",
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [16 * u, 0])}px)`,
        textShadow: "0 8px 28px rgba(0,0,0,0.85)",
        zIndex: 6,
      }}
    >
      {before}
      {match ? (
        <span
          style={{
            color: accent,
            fontStyle: "italic",
            textShadow: `0 0 ${28 * u}px ${accent}AA, 0 4px 18px rgba(0,0,0,0.8)`,
          }}
        >
          {match}
        </span>
      ) : null}
      {after}
    </div>
  );
};

const AbBrandFooter: React.FC<{ brand?: string; accent?: string; dark?: boolean; u: number }> = ({
  brand = "Uncovered Telugu",
  accent = "#4B8BFF",
  dark = true,
  u,
}) => {
  if (!brand) return null;
  return (
    <div
      style={{
        position: "absolute",
        bottom: 155 * u,
        left: 0,
        right: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 12 * u,
        fontFamily: FONT_SANS,
        zIndex: 6,
        opacity: 0.88,
      }}
    >
      <div
        style={{
          width: 24 * u,
          height: 24 * u,
          borderRadius: "50%",
          background: `radial-gradient(circle at 35% 35%, #93C5FD, ${accent})`,
          boxShadow: `0 0 ${14 * u}px ${accent}`,
        }}
      />
      <span
        style={{
          fontSize: 25 * u,
          fontWeight: 600,
          letterSpacing: 0.6 * u,
          color: dark ? "rgba(241,245,249,0.9)" : "#1E293B",
        }}
      >
        {brand}
      </span>
    </div>
  );
};

// -----------------------------------------------------------------------------
// 1. pro_ab_protocol — 3D Wireframe Gravity-Well Vortex & Connected Node Arc
// Exact match to @arthurcbrooks Reel DgsSdPJNaAU ("THE 3-STEP PROTOCOL")
// -----------------------------------------------------------------------------
export const ProAbProtocol: React.FC<{
  kicker?: string;
  totalSteps?: number;
  activeStep?: number;
  stepTitle?: string;
  coreLabel?: string;
  heroLabel?: string;
  nodes?: number;
  caption?: string;
  highlight?: string;
  brand?: string;
  media?: string;
  accent?: string;
}> = ({
  kicker = "THE 3-STEP AI PIPELINE",
  totalSteps = 3,
  activeStep = 1,
  stepTitle = "LOCK THE CHARACTER",
  coreLabel = "",
  heroLabel = "",
  nodes = 6,
  caption = "One master frame steers six parallel video models.",
  highlight = "six parallel video models",
  brand = "Uncovered Telugu",
  media,
  accent = "#4B8BFF",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;

  const wellIn = spring({ frame, fps, config: { damping: 18, stiffness: 95 } });
  const rayProg = interpolate(frame, [10, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });
  const spin = frame * 0.012;

  // 3D -> 2D projection helper for the warped gravity-well funnel
  const cx = 540;
  const cy = 1005;
  const project = (x: number, y: number, z: number) => {
    const tilt = 0.52; // isometric pitch
    const sx = cx + x * 1.0;
    const sy = cy + y * tilt - z;
    return [sx, sy] as const;
  };

  const ringRadii = [65, 110, 165, 225, 295, 370, 445];
  const depthAt = (r: number) => -165 / (1 + Math.pow(r / 115, 1.85));

  // Hero sphere position on the right rim of the funnel
  const heroX = 165;
  const heroY = 38;
  const [hx, hy] = project(heroX, heroY, 34 + Math.sin(frame / 16) * 7);
  const [ringX, ringY] = project(heroX, heroY, depthAt(Math.hypot(heroX, heroY)));

  // Arc of N connected translucent nodes above-left of the funnel
  const nodeCount = Math.max(3, Math.min(8, nodes));
  const arcNodes = Array.from({ length: nodeCount }).map((_, i) => {
    const t = nodeCount === 1 ? 0.5 : i / (nodeCount - 1);
    const ang = Math.PI * (1.12 - t * 0.68);
    const rad = 285;
    const nx = Math.cos(ang) * rad - 25;
    const ny = -Math.sin(ang) * rad * 0.72 - 30;
    const [px, py] = project(nx, ny, 78 + Math.sin(frame / 18 + i) * 5);
    return { px, py };
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbCosmicCanvas accent={accent} media={media} u={u} />
      <AbProgressHeader
        kicker={kicker}
        totalSteps={totalSteps}
        activeStep={activeStep}
        stepTitle={stepTitle}
        accent={accent}
        u={u}
      />

      {/* 3D Wireframe Gravity-Well Funnel + Rays + Glass Spheres */}
      <svg
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: wellIn,
          transform: `scale(${interpolate(wellIn, [0, 1], [0.9, 1])})`,
        }}
      >
        <defs>
          <radialGradient id="abCoreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="35%" stopColor="#BFD9FF" stopOpacity="0.85" />
            <stop offset="70%" stopColor={accent} stopOpacity="0.32" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="abPearlSphere" cx="34%" cy="28%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="52%" stopColor="#DCEAFE" />
            <stop offset="86%" stopColor="#7DA7EB" />
            <stop offset="100%" stopColor="#355EB3" />
          </radialGradient>
          <radialGradient id="abNodeGlass" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#E0EEFF" stopOpacity="0.88" />
            <stop offset="55%" stopColor={accent} stopOpacity="0.45" />
            <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.28" />
          </radialGradient>
        </defs>

        {/* Flat outer perspective grid lines */}
        {[-360, -240, -120, 0, 120, 240, 360].map((g, idx) => {
          const [x1, y1] = project(g, -420, depthAt(Math.hypot(g, -420)));
          const [x2, y2] = project(g, 420, depthAt(Math.hypot(g, 420)));
          const [x3, y3] = project(-420, g, depthAt(Math.hypot(-420, g)));
          const [x4, y4] = project(420, g, depthAt(Math.hypot(420, g)));
          return (
            <g key={idx} stroke="rgba(147,197,253,0.12)" strokeWidth="1.3">
              <line x1={x1} y1={y1} x2={x2} y2={y2} />
              <line x1={x3} y1={y3} x2={x4} y2={y4} />
            </g>
          );
        })}

        {/* Concentric funnel rings */}
        {ringRadii.map((r, rIdx) => {
          const pts: string[] = [];
          const steps = 64;
          for (let s = 0; s <= steps; s++) {
            const a = (s / steps) * Math.PI * 2 + spin;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            const [sx, sy] = project(px, py, depthAt(r));
            pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
          }
          return (
            <polyline
              key={rIdx}
              points={pts.join(" ")}
              fill="none"
              stroke={`rgba(165,205,255,${0.42 - rIdx * 0.045})`}
              strokeWidth={rIdx < 2 ? 2.0 : 1.3}
            />
          );
        })}

        {/* Radial meridians curving down into the singularity throat */}
        {Array.from({ length: 18 }).map((_, mIdx) => {
          const a = (mIdx / 18) * Math.PI * 2 + spin;
          const pts: string[] = [];
          for (let r = 28; r <= 445; r += 22) {
            const [sx, sy] = project(Math.cos(a) * r, Math.sin(a) * r, depthAt(r));
            pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
          }
          return (
            <polyline
              key={mIdx}
              points={pts.join(" ")}
              fill="none"
              stroke="rgba(147,197,253,0.22)"
              strokeWidth="1.2"
            />
          );
        })}

        {/* Glowing singularity funnel core */}
        <ellipse cx={cx} cy={cy + 148} rx="115" ry="56" fill="url(#abCoreGlow)" />
        {coreLabel ? (
          <text
            x={cx}
            y={cy + 210}
            textAnchor="middle"
            fill="rgba(219,234,254,0.75)"
            fontSize="20"
            fontFamily={FONT_SANS}
            fontWeight="700"
            letterSpacing="4"
          >
            {coreLabel}
          </text>
        ) : null}

        {/* Projected glowing blue target ring on grid below hero sphere */}
        <ellipse
          cx={ringX}
          cy={ringY}
          rx="62"
          ry="31"
          fill="none"
          stroke={accent}
          strokeWidth="3"
          opacity="0.85"
        />

        {/* Glowing straight rays from hero sphere to arc of translucent nodes */}
        {arcNodes.map((n, i) => {
          const ex = hx + (n.px - hx) * rayProg;
          const ey = hy + (n.py - hy) * rayProg;
          return (
            <g key={i}>
              <line
                x1={hx}
                y1={hy}
                x2={ex}
                y2={ey}
                stroke="#7FB3FF"
                strokeWidth="2.6"
                opacity={0.78}
              />
              {rayProg > 0.55 ? (
                <circle
                  cx={n.px}
                  cy={n.py}
                  r={24 * interpolate(rayProg, [0.55, 1], [0.4, 1], { extrapolateLeft: "clamp" })}
                  fill="url(#abNodeGlass)"
                  stroke="rgba(191,219,254,0.72)"
                  strokeWidth="1.8"
                />
              ) : null}
            </g>
          );
        })}

        {/* Primary pearlescent 3D hero sphere */}
        <circle cx={hx} cy={hy} r="52" fill="url(#abPearlSphere)" />
        <circle cx={hx} cy={hy} r="56" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="2" />
        {heroLabel ? (
          <text
            x={hx}
            y={hy + 88}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="21"
            fontFamily={FONT_SANS}
            fontWeight="700"
            letterSpacing="3.5"
          >
            {heroLabel}
          </text>
        ) : null}
      </svg>

      <AbSerifCaption caption={caption} highlight={highlight} accent="#60A5FA" u={u} />
      <AbBrandFooter brand={brand} accent={accent} u={u} />
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 2. pro_ab_orbital — Cosmic Glass-Sphere Orbital & 3 Nested Sub-Spheres
// Exact match to @arthurcbrooks Reel Dg2lyexMReS ("THE DARK TRIAD")
// -----------------------------------------------------------------------------
export const ProAbOrbital: React.FC<{
  kicker?: string;
  subtitle?: string;
  totalSteps?: number;
  activeStep?: number;
  coreLabel?: string;
  pillars?: string[];
  caption?: string;
  highlight?: string;
  brand?: string;
  media?: string;
  accent?: string;
}> = ({
  kicker = "THE CORE ARCHITECTURE",
  subtitle = "3 PILLARS • 1 UNIFIED ENGINE",
  totalSteps = 3,
  activeStep = 2,
  coreLabel = "CORE AI",
  pillars = ["VISION", "VOICE", "MOTION"],
  caption = "Inside one model sit three distinct reasoning engines.",
  highlight = "three distinct",
  brand = "Uncovered Telugu",
  media,
  accent = "#FF6B8B",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;

  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 100 } });
  const macroZoom = interpolate(frame, [16, 48], [0.92, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });
  const nestedAlpha = interpolate(frame, [14, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const orbitA = frame * 0.028;

  const subColors = ["#FBBF24", "#A78BFA", "#38BDF8"];

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbCosmicCanvas accent={accent} media={media} u={u} />
      <AbProgressHeader
        kicker={kicker}
        totalSteps={totalSteps}
        activeStep={activeStep}
        stepTitle=""
        subtitle={subtitle}
        accent={accent}
        u={u}
      />

      <svg
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          transform: `scale(${pop * macroZoom})`,
          opacity: pop,
        }}
      >
        <defs>
          <radialGradient id="abCoralGlass" cx="36%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFE4EC" stopOpacity="0.45" />
            <stop offset="55%" stopColor={accent} stopOpacity="0.22" />
            <stop offset="88%" stopColor={accent} stopOpacity="0.46" />
            <stop offset="100%" stopColor="#FFE4EC" stopOpacity="0.82" />
          </radialGradient>
          <radialGradient id="abIceOrb" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="58%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#2563EB" />
          </radialGradient>
        </defs>

        {/* Tilted 3D orbital trajectory ellipses */}
        <g transform="translate(540, 930) rotate(-16)">
          <ellipse
            cx="0"
            cy="0"
            rx="440"
            ry="155"
            fill="none"
            stroke={accent}
            strokeWidth="2.2"
            strokeDasharray="18 14"
            opacity="0.65"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="340"
            ry="112"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="1.8"
            opacity="0.48"
          />
          {/* Orbiting icy satellites */}
          {[0, 2.1, 4.2].map((off, idx) => {
            const a = orbitA + off;
            const ox = Math.cos(a) * (idx === 0 ? 440 : 340);
            const oy = Math.sin(a) * (idx === 0 ? 155 : 112);
            const r = idx === 0 ? 28 : 19;
            return <circle key={idx} cx={ox} cy={oy} r={r} fill="url(#abIceOrb)" opacity={0.9} />;
          })}
        </g>

        {/* Outer halo + Central translucent glassmorphic sphere */}
        <circle cx="540" cy="930" r="225" fill={accent} opacity="0.10" />
        <circle
          cx="540"
          cy="930"
          r="185"
          fill="url(#abCoralGlass)"
          stroke={accent}
          strokeWidth="3"
        />

        {/* 3 Nested Glowing Sub-Spheres revealed inside the glass core */}
        {pillars.slice(0, 3).map((lbl, i) => {
          const ang = -Math.PI / 2 + (i * Math.PI * 2) / 3 + frame * 0.01;
          const sx = 540 + Math.cos(ang) * 76;
          const sy = 930 + Math.sin(ang) * 68;
          const col = subColors[i % subColors.length];
          return (
            <g key={i} opacity={nestedAlpha}>
              <circle cx={sx} cy={sy} r="44" fill={col} opacity="0.26" />
              <circle cx={sx} cy={sy} r="30" fill={col} stroke="#FFFFFF" strokeWidth="2" />
              <text
                x={sx}
                y={sy + 54}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="18"
                fontFamily={FONT_SANS}
                fontWeight="800"
                letterSpacing="2.5"
              >
                {lbl}
              </text>
            </g>
          );
        })}

        {coreLabel ? (
          <text
            x="540"
            y="1165"
            textAnchor="middle"
            fill="rgba(255,228,236,0.85)"
            fontSize="22"
            fontFamily={FONT_SANS}
            fontWeight="700"
            letterSpacing="5"
          >
            {coreLabel}
          </text>
        ) : null}
      </svg>

      <AbSerifCaption caption={caption} highlight={highlight} accent={accent} u={u} />
      <AbBrandFooter brand={brand} accent="#4B8BFF" u={u} />
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 3. pro_ab_carousel — Editorial Gallery Carousel + Mixed Sans / Italic-Serif
// Exact match to @arthurcbrooks Reel Dc1F2ouMU8w ("My name is Arthur")
// -----------------------------------------------------------------------------
export const ProAbCarousel: React.FC<{
  lead?: string;
  emphasis?: string;
  cards?: { prefix?: string; serif?: string; media?: string }[];
  media?: string;
  accent?: string;
  brand?: string;
}> = ({
  lead = "Inside the",
  emphasis = "Revolution",
  cards,
  media,
  accent = "#1D4ED8",
  brand = "Uncovered Telugu",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;

  const items =
    cards && cards.length
      ? cards
      : [
          { prefix: "Step one:", serif: "imagination", media },
          { prefix: "Step two:", serif: "precision", media },
          { prefix: "Step three:", serif: "scale", media },
        ];

  const headerIn = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const slideX = interpolate(frame, [0, 75], [80 * u, -260 * u], {
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });

  return (
    <AbsoluteFill style={{ background: "#F6F6F3", overflow: "hidden", fontFamily: FONT_SANS }}>
      {/* Subtle editorial print paper grain */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 42%, #FFFFFF 0%, #EFECE6 100%)",
        }}
      />

      {/* Upper-left mixed sans + bold royal-blue italic serif header */}
      <div
        style={{
          position: "absolute",
          top: 180 * u,
          left: 86 * u,
          right: 86 * u,
          opacity: headerIn,
          transform: `translateY(${interpolate(headerIn, [0, 1], [20 * u, 0])}px)`,
        }}
      >
        <div style={{ fontSize: 42 * u, fontWeight: 500, color: "#1E293B", letterSpacing: -0.5 * u }}>
          {lead}
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontStyle: "italic",
            fontWeight: 700,
            fontSize: 128 * u,
            lineHeight: 0.96,
            color: accent,
          }}
        >
          {emphasis}
        </div>
      </div>

      {/* Horizontal 4:5 gallery photo carousel */}
      <div
        style={{
          position: "absolute",
          top: 540 * u,
          left: 86 * u,
          display: "flex",
          gap: 44 * u,
          transform: `translateX(${slideX}px)`,
        }}
      >
        {items.map((c, i) => {
          const url = c.media ? resolveMedia(c.media) : "";
          const cardSp = spring({
            frame: Math.max(0, frame - i * 6),
            fps,
            config: { damping: 16, stiffness: 115 },
          });
          return (
            <div
              key={i}
              style={{
                width: 560 * u,
                display: "flex",
                flexDirection: "column",
                gap: 20 * u,
                opacity: cardSp,
                transform: `scale(${interpolate(cardSp, [0, 1], [0.94, 1])})`,
              }}
            >
              {/* Inline sans + bold serif mini-header directly above each photo */}
              <div
                style={{
                  textAlign: "center",
                  fontSize: 38 * u,
                  color: "#0F172A",
                }}
              >
                <span style={{ fontWeight: 400 }}>{c.prefix || "Built for"} </span>
                <span style={{ fontFamily: FONT_SERIF, fontWeight: 700, fontStyle: "italic", fontSize: 48 * u }}>
                  {c.serif || "impact"}
                </span>
              </div>

              <div
                style={{
                  width: 560 * u,
                  height: 700 * u,
                  borderRadius: 18 * u,
                  overflow: "hidden",
                  background: "#CBD5E1",
                  boxShadow: "0 26px 60px rgba(15,23,42,0.14)",
                }}
              >
                {url ? (
                  <Img src={url} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <AbBrandFooter brand={brand} accent={accent} dark={false} u={u} />
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 4. pro_ab_split_pill — Uncropped 16:9 Cinema Frame + White Pill Hook Banner
// Exact match to @arthurcbrooks Reel DgxblxLBtf_ + serif lower-third
// -----------------------------------------------------------------------------
export const ProAbSplitPill: React.FC<{
  pillText?: string;
  media?: string;
  caption?: string;
  highlight?: string;
  brand?: string;
  accent?: string;
}> = ({
  pillText = "Why real engineers couldn't believe this test",
  media,
  caption = "Every sensor stayed locked onto the target in real time.",
  highlight = "locked onto the target",
  brand = "Uncovered Telugu",
  accent = "#5B9BFF",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;

  const pillIn = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const frameIn = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 18, stiffness: 115 } });
  const mediaUrl = media ? resolveMedia(media) : "";
  const isVid = isVideoPath(media);

  return (
    <AbsoluteFill style={{ background: "#04060C", overflow: "hidden", fontFamily: FONT_SANS }}>
      <AbCosmicCanvas accent={accent} u={u} />

      {/* Crisp Rounded White Pill-Box Hook Banner */}
      <div
        style={{
          position: "absolute",
          top: 340 * u,
          left: 72 * u,
          right: 72 * u,
          display: "flex",
          justifyContent: "center",
          opacity: pillIn,
          transform: `translateY(${interpolate(pillIn, [0, 1], [-22 * u, 0])}px) scale(${interpolate(pillIn, [0, 1], [0.94, 1])})`,
          zIndex: 6,
        }}
      >
        <div
          style={{
            background: "#FFFFFF",
            color: "#0B0F19",
            padding: `${24 * u}px ${44 * u}px`,
            borderRadius: 999,
            fontSize: 38 * u,
            fontWeight: 700,
            letterSpacing: -0.4 * u,
            textAlign: "center",
            boxShadow: "0 18px 48px rgba(0,0,0,0.65)",
            maxWidth: "94%",
          }}
        >
          {pillText}
        </div>
      </div>

      {/* Uncropped 16:9 Horizontal Footage / Photo Stage */}
      <div
        style={{
          position: "absolute",
          top: 560 * u,
          left: 48 * u,
          right: 48 * u,
          height: 554 * u, // exact 16:9 for 984px width
          borderRadius: 24 * u,
          overflow: "hidden",
          border: "1.5px solid rgba(255,255,255,0.18)",
          boxShadow: `0 30px 85px rgba(0,0,0,0.85), 0 0 50px ${accent}22`,
          background: "#0B1120",
          opacity: frameIn,
          transform: `scale(${interpolate(frameIn, [0, 1], [0.95, 1])})`,
        }}
      >
        {mediaUrl ? (
          isVid ? (
            <OffthreadVideo
              src={mediaUrl}
              muted
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <Img
              src={mediaUrl}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${interpolate(frame, [0, 90], [1.0, 1.06], { extrapolateRight: "clamp" })})`,
              }}
            />
          )
        ) : null}
      </div>

      <AbSerifCaption caption={caption} highlight={highlight} accent={accent} u={u} bottom={310} />
      <AbBrandFooter brand={brand} accent={accent} u={u} />
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 5. pro_ab_matrix — Trim-Path Scientific Dual-Curve / Framework Chart
// Arthur Brooks HBR / Atlantic trim-path data curve with sweeping pearl orb
// -----------------------------------------------------------------------------
export const ProAbMatrix: React.FC<{
  kicker?: string;
  stepTitle?: string;
  xLabel?: string;
  yLabel?: string;
  curveALabel?: string;
  curveBLabel?: string;
  caption?: string;
  highlight?: string;
  brand?: string;
  media?: string;
  accent?: string;
}> = ({
  kicker = "INTELLIGENCE CROSSOVER",
  stepTitle = "THE EXPONENTIAL SHIFT",
  xLabel = "TIME (2024 → 2030)",
  yLabel = "CAPABILITY",
  curveALabel = "AI COMPUTE",
  curveBLabel = "LEGACY COST",
  caption = "As compute climbs exponentially, production cost collapses.",
  highlight = "climbs exponentially",
  brand = "Uncovered Telugu",
  media,
  accent = "#4B8BFF",
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = Math.min(width, height) / 1080;

  const axisProg = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp", easing: EASE_OUT });
  const curveProg = interpolate(frame, [10, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });

  const x0 = 160;
  const y0 = 1190;
  const cw = 760;
  const ch = 520;

  // Exponential rising curve A & declining curve B
  const ptsA: [number, number][] = [];
  const ptsB: [number, number][] = [];
  const N = 50;
  const maxIdx = Math.max(1, Math.round(curveProg * N));
  for (let i = 0; i <= maxIdx; i++) {
    const t = i / N;
    const px = x0 + t * cw;
    const pyA = y0 - Math.pow(t, 2.15) * (ch - 40) - 24;
    const pyB = y0 - (1 - Math.pow(t, 0.72)) * (ch - 110) - 40;
    ptsA.push([px, pyA]);
    ptsB.push([px, pyB]);
  }
  const tipA = ptsA[ptsA.length - 1] || [x0, y0];
  const tipB = ptsB[ptsB.length - 1] || [x0, y0];

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbCosmicCanvas accent={accent} media={media} u={u} />
      <AbProgressHeader
        kicker={kicker}
        totalSteps={3}
        activeStep={2}
        stepTitle={stepTitle}
        accent={accent}
        u={u}
      />

      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {/* Subtle chart grid */}
        {[0.25, 0.5, 0.75, 1].map((g, i) => (
          <line
            key={i}
            x1={x0}
            y1={y0 - g * ch}
            x2={x0 + cw * axisProg}
            y2={y0 - g * ch}
            stroke="rgba(148,163,184,0.16)"
            strokeDasharray="8 10"
            strokeWidth="1.5"
          />
        ))}

        {/* Self-drawing X and Y axes */}
        <line
          x1={x0}
          y1={y0}
          x2={x0}
          y2={y0 - ch * axisProg}
          stroke="rgba(226,232,240,0.75)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <line
          x1={x0}
          y1={y0}
          x2={x0 + cw * axisProg}
          y2={y0}
          stroke="rgba(226,232,240,0.75)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Axis labels */}
        <text
          x={x0 + cw / 2}
          y={y0 + 52}
          textAnchor="middle"
          fill="rgba(148,163,184,0.88)"
          fontSize="21"
          fontFamily={FONT_SANS}
          fontWeight="700"
          letterSpacing="4"
          opacity={axisProg}
        >
          {xLabel}
        </text>
        <text
          x={x0 - 34}
          y={y0 - ch / 2}
          textAnchor="middle"
          fill="rgba(148,163,184,0.88)"
          fontSize="21"
          fontFamily={FONT_SANS}
          fontWeight="700"
          letterSpacing="4"
          transform={`rotate(-90 ${x0 - 34} ${y0 - ch / 2})`}
          opacity={axisProg}
        >
          {yLabel}
        </text>

        {/* Secondary curve B (coral-pink) */}
        {ptsB.length > 1 ? (
          <>
            <polyline
              points={ptsB.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}
              fill="none"
              stroke="#FF6B8B"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.85"
            />
            <circle cx={tipB[0]} cy={tipB[1]} r="9" fill="#FF6B8B" />
            {curveProg > 0.45 ? (
              <text
                x={tipB[0] - 16}
                y={tipB[1] + 38}
                textAnchor="end"
                fill="#FF8FA8"
                fontSize="22"
                fontFamily={FONT_SANS}
                fontWeight="800"
                letterSpacing="2.5"
              >
                {curveBLabel}
              </text>
            ) : null}
          </>
        ) : null}

        {/* Primary glowing curve A (electric blue) + riding pearl orb */}
        {ptsA.length > 1 ? (
          <>
            <polyline
              points={ptsA.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}
              fill="none"
              stroke={accent}
              strokeWidth="12"
              strokeLinecap="round"
              opacity="0.24"
            />
            <polyline
              points={ptsA.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}
              fill="none"
              stroke="#7FB3FF"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <circle cx={tipA[0]} cy={tipA[1]} r="22" fill={accent} opacity="0.32" />
            <circle cx={tipA[0]} cy={tipA[1]} r="12" fill="#FFFFFF" stroke={accent} strokeWidth="3" />
            {curveProg > 0.45 ? (
              <text
                x={tipA[0] - 18}
                y={tipA[1] - 24}
                textAnchor="end"
                fill="#FFFFFF"
                fontSize="24"
                fontFamily={FONT_SANS}
                fontWeight="800"
                letterSpacing="2.5"
              >
                {curveALabel}
              </text>
            ) : null}
          </>
        ) : null}
      </svg>

      <AbSerifCaption caption={caption} highlight={highlight} accent="#60A5FA" u={u} />
      <AbBrandFooter brand={brand} accent={accent} u={u} />
    </AbsoluteFill>
  );
};

const wrap = (C: React.FC<any>): React.FC<any> => (raw) => <C {...(raw?.props ?? raw)} />;

export const ARTHUR_BROOKS_STYLES: Record<string, React.FC<any>> = {
  pro_ab_protocol: wrap(ProAbProtocol),
  pro_ab_orbital: wrap(ProAbOrbital),
  pro_ab_carousel: wrap(ProAbCarousel),
  pro_ab_split_pill: wrap(ProAbSplitPill),
  pro_ab_matrix: wrap(ProAbMatrix),
};
