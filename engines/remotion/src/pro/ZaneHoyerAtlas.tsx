import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const FONT_SANS = "'Inter', 'Helvetica Neue', Arial, sans-serif";
const FONT_SERIF = "'Instrument Serif', 'Playfair Display', Georgia, 'Times New Roman', serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace";

const EASE_OUT = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

const resolveMedia = (src?: string): string => {
  if (!src) return "";
  if (/^(https?:|data:|\/)/i.test(src)) return src;
  return staticFile(src.replace(/^assets\//i, ""));
};

// -----------------------------------------------------------------------------
// 1. pro_zha_split_flag_map — "Eastern Mediterranean" (zanehoyer #/atlas/1)
// Oblique 3D navy/turquoise sea relief, extruded country with glowing gold
// border, blue rivers, 3D red pin + ripples, top-center split flag panels +
// "NEW LEADERSHIP", and lower-left yacht with foam wake.
// -----------------------------------------------------------------------------
export const ProZhaSplitFlagMap: React.FC<{
  countryLabel?: string;
  headline?: string;
  leftColors?: [string, string, string];
  rightColors?: [string, string, string];
}> = ({
  countryLabel = "SYRIA",
  headline = "NEW LEADERSHIP",
  leftColors = ["#CE1126", "#FFFFFF", "#111111"],
  rightColors = ["#007A3D", "#FFFFFF", "#111111"],
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;

  const lift = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 95 } });
  const pinDrop = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 11, stiffness: 135 } });
  const flagIn = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 15, stiffness: 120 } });
  const yachtMove = interpolate(frame, [0, 60], [0, 120 * u], { extrapolateRight: "clamp" });
  const ripple = (frame - 24) > 0 ? clamp(((frame - 24) % 36) / 36) : 0;
  const borderProg = interpolate(frame, [6, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });

  const syriaPath = "M 760 360 L 1060 310 L 1360 330 L 1430 430 L 1280 560 L 1210 730 L 970 760 L 820 670 L 790 500 Z";

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 32% 72%, #134D66 0%, #09253B 50%, #04101B 100%)",
        overflow: "hidden",
        fontFamily: FONT_SANS,
      }}
    >
      {/* Surrounding olive/amber terrain base */}
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <defs>
          <linearGradient id="zhaTerrain" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#354C36" />
            <stop offset="55%" stopColor="#58613E" />
            <stop offset="100%" stopColor="#86754D" />
          </linearGradient>
          <linearGradient id="zhaSyriaTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4F6B43" />
            <stop offset="60%" stopColor="#7C8050" />
            <stop offset="100%" stopColor="#B0935D" />
          </linearGradient>
        </defs>

        {/* Shallow turquoise coastal shelf */}
        <path d="M 650 0 L 1920 0 L 1920 1080 L 580 1080 Q 670 740 720 480 Z" fill="#1C6B7C" opacity="0.45" />
        {/* Eastern landmass */}
        <path d="M 730 0 L 1920 0 L 1920 1080 L 670 1080 Q 750 750 780 480 Z" fill="url(#zhaTerrain)" />

        {/* Cyprus outlined in ivory */}
        <path
          d="M 410 660 L 495 620 L 560 585 L 590 598 L 545 645 L 470 682 L 420 692 Z"
          fill="#4A5A42"
          stroke="#F4EFE2"
          strokeWidth="4"
        />

        {/* Yacht heading ENE with tapering foam wake */}
        <g transform={`translate(${250 + yachtMove}, ${845 - yachtMove * 0.34}) rotate(-20)`}>
          <polygon points="-140,-14 0,-4 0,4 -140,14" fill="rgba(255,255,255,0.42)" />
          <path d="M -22 -10 L 28 0 L -22 10 L -14 0 Z" fill="#FFFFFF" stroke="#0C2C47" strokeWidth="2.5" />
        </g>

        {/* Extruded recessed dark sidewalls of Syria */}
        <path d={syriaPath} transform="translate(0, 26)" fill="#261E16" opacity={lift} />
        <path d={syriaPath} transform={`translate(0, ${-18 * lift})`} fill="url(#zhaSyriaTop)" />

        {/* Euphrates / Tigris narrow blue rivers */}
        <path
          d="M 1010 318 Q 1120 440 1240 535 Q 1300 585 1350 645"
          transform={`translate(0, ${-18 * lift})`}
          fill="none"
          stroke="#38BDF8"
          strokeWidth="5"
          opacity="0.7"
        />

        {/* Glowing gold border trace */}
        <path
          d={syriaPath}
          transform={`translate(0, ${-18 * lift})`}
          fill="none"
          stroke="#F0C75E"
          strokeWidth="6"
          pathLength={100}
          strokeDasharray={100}
          strokeDashoffset={100 * (1 - borderProg)}
        />

        {/* Expanding hairline ripples under red pin */}
        {ripple > 0 ? (
          <g transform="translate(1070, 560)">
            <ellipse cx="0" cy="0" rx={18 + ripple * 95} ry={8 + ripple * 40} fill="none" stroke="#F4EFE2" strokeWidth="2.5" opacity={1 - ripple} />
          </g>
        ) : null}

        {/* SYRIA label on terrain */}
        <text
          x="1070"
          y="655"
          textAnchor="middle"
          fill="#F8F5EE"
          fontSize="54"
          fontWeight="800"
          letterSpacing="16"
          opacity={lift}
          style={{ textShadow: "0 4px 14px rgba(0,0,0,0.65)" }}
        >
          {countryLabel}
        </text>

        {/* 3D Red hollow-ring teardrop pin */}
        <g transform={`translate(1070, ${555 - interpolate(pinDrop, [0, 1], [220, 0])})`} opacity={pinDrop}>
          <path d="M 0 0 C -34 -42 -42 -78 -42 -96 A 42 42 0 1 1 42 -96 C 42 -78 34 -42 0 0 Z" fill="#D92638" stroke="#7A111C" strokeWidth="3" />
          <circle cx="0" cy="-96" r="17" fill="#09253B" stroke="#F0C75E" strokeWidth="5" />
        </g>
      </svg>

      {/* Top-center split flag panels + gold-ruled headline */}
      <div
        style={{
          position: "absolute",
          top: 56 * u,
          left: "50%",
          transform: `translateX(-50%) scale(${interpolate(flagIn, [0, 1], [0.88, 1])})`,
          opacity: flagIn,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16 * u,
        }}
      >
        <div
          style={{
            position: "relative",
            width: 280 * u,
            height: 92 * u,
            borderRadius: 6 * u,
            overflow: "hidden",
            boxShadow: "0 16px 38px rgba(0,0,0,0.55)",
            border: "2px solid rgba(255,255,255,0.65)",
          }}
        >
          {/* Left flag */}
          <div style={{ position: "absolute", inset: 0, clipPath: "polygon(0 0, 56% 0, 44% 100%, 0 100%)", display: "flex", flexDirection: "column" }}>
            {leftColors.map((c, i) => <div key={i} style={{ flex: 1, background: c }} />)}
          </div>
          {/* Right flag */}
          <div style={{ position: "absolute", inset: 0, clipPath: "polygon(56% 0, 100% 0, 100% 100%, 44% 100%)", display: "flex", flexDirection: "column" }}>
            {rightColors.map((c, i) => <div key={i} style={{ flex: 1, background: c }} />)}
          </div>
          {/* Diagonal divider */}
          <svg viewBox="0 0 280 92" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <line x1={280 * 0.56} y1="0" x2={280 * 0.44} y2="92" stroke="#F0C75E" strokeWidth="4" />
          </svg>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 20 * u }}>
          <div style={{ width: 64 * u, height: 2.5 * u, background: "#F0C75E" }} />
          <div style={{ color: "#FFFFFF", fontSize: 28 * u, fontWeight: 800, letterSpacing: 6 * u, whiteSpace: "nowrap" }}>
            {headline}
          </div>
          <div style={{ width: 64 * u, height: 2.5 * u, background: "#F0C75E" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 2. pro_zha_night_outline — "Iceland After Dark" (zanehoyer #/atlas/2)
// Label-free dark navy bathymetry ocean, dark volcanic slate landmass,
// pale mint-white moonlit glacial ice caps, dual luminous electric-cyan
// coastline splines racing around the perimeter to meet.
// -----------------------------------------------------------------------------
export const ProZhaNightOutline: React.FC = () => {
  const frame = useCurrentFrame();
  const drawA = interpolate(frame, [0, 48], [0, 52], { extrapolateRight: "clamp", easing: EASE_OUT });
  const drawB = interpolate(frame, [6, 52], [0, 52], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const iceGlow = interpolate(frame, [16, 48], [0.2, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });

  const icelandPath =
    "M 620 340 L 690 290 L 760 330 L 820 355 L 910 310 L 1030 315 L 1140 295 L 1255 340 L 1320 420 L 1295 520 L 1230 620 L 1110 685 L 975 725 L 860 705 L 745 640 L 680 570 L 645 480 L 590 420 Z";

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 52% 50%, #091726 0%, #040912 60%, #010307 100%)",
        overflow: "hidden",
      }}
    >
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {/* Faint bathymetry ocean ridges */}
        {[240, 380, 520, 680].map((r, i) => (
          <ellipse key={i} cx="960" cy="520" rx={r * 1.45} ry={r * 0.72} fill="none" stroke="rgba(56,189,248,0.06)" strokeWidth="2" />
        ))}

        {/* Dark volcanic terrain silhouette */}
        <path d={icelandPath} fill="#14181F" stroke="#1E293B" strokeWidth="2" />

        {/* Moonlit pale mint-white glacial ice caps (Vatnajökull SE largest) */}
        <g opacity={iceGlow}>
          <ellipse cx="1145" cy="585" rx="92" ry="52" fill="#D5F3F0" opacity="0.88" />
          <ellipse cx="1005" cy="485" rx="46" ry="30" fill="#CBEAE8" opacity="0.72" />
          <ellipse cx="890" cy="515" rx="42" ry="26" fill="#CBEAE8" opacity="0.68" />
          <ellipse cx="695" cy="365" rx="34" ry="20" fill="#CBEAE8" opacity="0.56" />
        </g>

        {/* Soft outer cyan coastline glow */}
        <path d={icelandPath} fill="none" stroke="#22D3EE" strokeWidth="14" opacity="0.22" pathLength={100} strokeDasharray={100} strokeDashoffset={100 - drawA * 2} />

        {/* Dual crisp luminous cyan spline traces */}
        <path d={icelandPath} fill="none" stroke="#67E8F9" strokeWidth="4.5" pathLength={100} strokeDasharray={`${drawA} 100`} />
        <path d={icelandPath} fill="none" stroke="#22D3EE" strokeWidth="3.5" pathLength={100} strokeDasharray={`${drawB} 100`} strokeDashoffset={-(100 - drawB)} opacity="0.85" />
      </svg>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 3. pro_zha_signal_lock — "Signal Acquired" (zanehoyer #/atlas/3)
// Oblique dark monitor frame, desaturated petrol-teal aerial harbour pier &
// white storage tanks, rotating/tightening glowing amber hexagon reticle,
// angled dark tab "SIGNAL / ACQUIRED", top-right "CAM 04".
// -----------------------------------------------------------------------------
export const ProZhaSignalLock: React.FC<{
  line1?: string;
  line2?: string;
  camLabel?: string;
  media?: string;
}> = ({
  line1 = "SIGNAL",
  line2 = "ACQUIRED",
  camLabel = "CAM 04",
  media,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const imgUrl = media ? resolveMedia(media) : "";

  const lock = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 12, stiffness: 120 } });
  const rot = interpolate(lock, [0, 1], [34, 0]);
  const scale = interpolate(lock, [0, 1], [1.75, 1]);
  const tabIn = spring({ frame: Math.max(0, frame - 22), fps, config: { damping: 16, stiffness: 130 } });

  return (
    <AbsoluteFill
      style={{
        background: "#07090B",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        perspective: 1400 * u,
        fontFamily: FONT_SANS,
      }}
    >
      {/* Oblique angled monitor bezel */}
      <div
        style={{
          position: "relative",
          width: "90%",
          height: "84%",
          borderRadius: 20 * u,
          border: `${10 * u}px solid #1C2026`,
          boxShadow: "0 40px 100px rgba(0,0,0,0.85)",
          overflow: "hidden",
          transform: `rotateY(-6deg) rotateX(4deg)`,
          background: "#0F2429",
        }}
      >
        {imgUrl ? (
          <Img
            src={imgUrl}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "grayscale(0.72) hue-rotate(155deg) brightness(0.72) contrast(1.18)",
            }}
          />
        ) : (
          /* Stylized aerial harbour pier & white cylindrical storage tanks */
          <svg viewBox="0 0 1600 900" style={{ width: "100%", height: "100%" }}>
            <rect width="1600" height="900" fill="#10282E" />
            <polygon points="0,420 1120,180 1240,680 0,900" fill="#2A3A3E" />
            <rect x="440" y="310" width="460" height="190" fill="#46565B" stroke="#6B7C82" strokeWidth="4" />
            <rect x="520" y="540" width="380" height="140" fill="#3B4B50" stroke="#6B7C82" strokeWidth="3" />
            {/* White cylindrical storage tanks lower-right */}
            {[1040, 1140, 1240].map((tx, i) => (
              <circle key={i} cx={tx} cy={590 + (i % 2) * 55} r="36" fill="#E5E9EC" stroke="#53666C" strokeWidth="4" />
            ))}
            {/* Bridge over water lower-left */}
            <rect x="80" y="180" width="52" height="580" fill="#3C4E54" transform="rotate(18 106 470)" />
          </svg>
        )}

        {/* Faint border tick-mark UI strips */}
        <AbsoluteFill
          style={{
            border: `1.5px solid rgba(255,255,255,0.12)`,
            margin: 26 * u,
            pointerEvents: "none",
          }}
        />

        {/* Top-right CAM 04 readout */}
        <div
          style={{
            position: "absolute",
            top: 44 * u,
            right: 52 * u,
            fontFamily: FONT_MONO,
            fontSize: 28 * u,
            fontWeight: 700,
            letterSpacing: 3 * u,
            color: "rgba(226,232,240,0.82)",
          }}
        >
          {camLabel}
        </div>

        {/* Center amber hexagon lock reticle */}
        <div
          style={{
            position: "absolute",
            left: "52%",
            top: "49%",
            transform: `translate(-50%, -50%) scale(${scale}) rotate(${rot}deg)`,
          }}
        >
          <svg width={210 * u} height={210 * u} viewBox="0 0 210 210">
            <polygon
              points="105,12 186,58 186,152 105,198 24,152 24,58"
              fill="rgba(245,158,11,0.10)"
              stroke="#F59E0B"
              strokeWidth="5"
            />
            <circle cx="105" cy="105" r="10" fill="#FBBF24" />
          </svg>
        </div>

        {/* Angled dark tab left of reticle: SIGNAL / ACQUIRED */}
        <div
          style={{
            position: "absolute",
            left: "30%",
            top: "52%",
            transform: `translate(-50%, -50%) translateX(${interpolate(tabIn, [0, 1], [-80 * u, 0])}px)`,
            opacity: tabIn,
            background: "rgba(12,15,18,0.92)",
            border: `2px solid #F59E0B`,
            padding: `${18 * u}px ${30 * u}px`,
            boxShadow: "0 16px 40px rgba(0,0,0,0.7)",
          }}
        >
          <div style={{ color: "#F59E0B", fontSize: 34 * u, fontWeight: 900, letterSpacing: 4 * u, lineHeight: 1.05 }}>
            {line1}
          </div>
          <div style={{ color: "#E2E8F0", fontSize: 30 * u, fontWeight: 700, letterSpacing: 4 * u, lineHeight: 1.15 }}>
            {line2}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 4. pro_zha_dot_atlas — "Australia" (zanehoyer #/atlas/4)
// Deep navy ocean perspective grid, clipped pale-magenta dot-matrix continent
// + separated Tasmania, glowing hot-pink perimeter rim, interior node + bent
// leader line + tracked pale-pink label.
// -----------------------------------------------------------------------------
export const ProZhaDotAtlas: React.FC<{
  label?: string;
  accent?: string;
}> = ({
  label = "AUSTRALIA",
  accent = "#F43F8C",
}) => {
  const frame = useCurrentFrame();
  const rimProg = interpolate(frame, [8, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const leadProg = interpolate(frame, [28, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });

  const aus = "M 560 440 L 660 320 L 790 280 L 895 250 L 965 305 L 1045 255 L 1110 340 L 1225 470 L 1265 605 L 1185 735 L 1055 775 L 950 715 L 820 690 L 645 725 L 555 615 Z";
  const tas = "M 1110 815 L 1175 815 L 1165 885 L 1115 880 Z";

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 50% 48%, #0E1F40 0%, #061024 68%, #030812 100%)",
        overflow: "hidden",
        fontFamily: FONT_SANS,
      }}
    >
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <defs>
          <pattern id="zhaMagDots" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="3.4" fill="#F9A8D4" opacity="0.82" />
          </pattern>
        </defs>

        {/* Perspective ocean coordinate grid */}
        {Array.from({ length: 16 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 130} y1="0" x2={i * 130} y2="1080" stroke="rgba(56,189,248,0.12)" strokeWidth="1.5" />
        ))}
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 120} x2="1920" y2={i * 120} stroke="rgba(56,189,248,0.12)" strokeWidth="1.5" />
        ))}

        {/* Clipped dot-matrix mainland & Tasmania */}
        <path d={aus} fill="url(#zhaMagDots)" />
        <path d={tas} fill="url(#zhaMagDots)" />

        {/* Glowing hot-pink perimeter rim */}
        <path d={aus} fill="none" stroke={accent} strokeWidth="12" opacity="0.24" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - rimProg)} />
        <path d={aus} fill="none" stroke={accent} strokeWidth="4.5" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - rimProg)} />
        <path d={tas} fill="none" stroke={accent} strokeWidth="4" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - rimProg)} />

        {/* Interior glowing node + bent leader line + AUSTRALIA label */}
        <circle cx="965" cy="545" r="16" fill={accent} opacity="0.35" />
        <circle cx="965" cy="545" r="8" fill="#FFFFFF" />
        {leadProg > 0 ? (
          <g opacity={leadProg}>
            <polyline points="965,545 1235,340 1620,340" fill="none" stroke={accent} strokeWidth="3.5" />
            <circle cx="1620" cy="340" r="6" fill={accent} />
            <text x="1255" y="318" fill="#FCE7F3" fontSize="48" fontWeight="400" letterSpacing="12">
              {label}
            </text>
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 5. pro_zha_night_route — "The Night Route" (zanehoyer #/atlas/5)
// Dark charcoal street grid & river, street-snapped amber glowing route path,
// white traveller arrow, hollow destination pin + gold pool, translucent left
// TIME / DISTANCE cards, 3 subtle bottom icons.
// -----------------------------------------------------------------------------
export const ProZhaNightRoute: React.FC<{
  timeLabel?: string;
  distLabel?: string;
}> = ({
  timeLabel = "12 min",
  distLabel = "4.8 km",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;

  const draw = interpolate(frame, [4, 42], [0, 1], { extrapolateRight: "clamp", easing: EASE_OUT });
  const pinIn = spring({ frame: Math.max(0, frame - 32), fps, config: { damping: 12, stiffness: 140 } });
  const uiIn = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 120 } });

  const route = "M 380 860 L 620 860 L 620 670 L 890 670 L 890 480 L 1180 480 L 1180 280 L 1430 280";

  return (
    <AbsoluteFill style={{ background: "#0F1216", overflow: "hidden", fontFamily: FONT_SANS }}>
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {/* Broad dark winding waterway */}
        <path d="M 0 610 Q 520 500 940 590 T 1920 430 L 1920 560 Q 1340 690 920 710 T 0 760 Z" fill="#07090C" />

        {/* Subtle muted graphite street grid */}
        {Array.from({ length: 18 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 115} y1="0" x2={i * 115} y2="1080" stroke="rgba(148,163,184,0.12)" strokeWidth="3" />
        ))}
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 115} x2="1920" y2={i * 115} stroke="rgba(148,163,184,0.12)" strokeWidth="3" />
        ))}

        {/* Soft gold glow pool under destination pin */}
        <ellipse cx="1430" cy="285" rx="70" ry="30" fill="#F59E0B" opacity={0.28 * pinIn} />

        {/* Glowing amber street-snapped route */}
        <path d={route} fill="none" stroke="#F59E0B" strokeWidth="18" opacity="0.22" strokeLinejoin="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - draw)} />
        <path d={route} fill="none" stroke="#FBBF24" strokeWidth="7" strokeLinejoin="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - draw)} />

        {/* White triangular traveller arrow at first quarter */}
        <polygon points="620,708 602,746 638,746" fill="#FFFFFF" />

        {/* White hollow destination pin */}
        <g transform={`translate(1430, ${280 - interpolate(pinIn, [0, 1], [120, 0])})`} opacity={pinIn}>
          <path d="M 0 0 C -26 -32 -34 -60 -34 -74 A 34 34 0 1 1 34 -74 C 34 -60 26 -32 0 0 Z" fill="#FFFFFF" />
          <circle cx="0" cy="-74" r="14" fill="#0F1216" />
        </g>
      </svg>

      {/* Left-edge stacked translucent readout boxes */}
      <div
        style={{
          position: "absolute",
          left: 64 * u,
          top: 120 * u,
          display: "flex",
          flexDirection: "column",
          gap: 18 * u,
          opacity: uiIn,
          transform: `translateX(${interpolate(uiIn, [0, 1], [-60 * u, 0])}px)`,
        }}
      >
        {[
          { k: "TIME", v: timeLabel },
          { k: "DISTANCE", v: distLabel },
        ].map((item, i) => (
          <div
            key={i}
            style={{
              background: "rgba(18,22,28,0.82)",
              border: "1.5px solid rgba(255,255,255,0.12)",
              borderRadius: 14 * u,
              padding: `${18 * u}px ${28 * u}px`,
              minWidth: 210 * u,
            }}
          >
            <div style={{ fontSize: 18 * u, letterSpacing: 3 * u, color: "#94A3B8", fontWeight: 700 }}>{item.k}</div>
            <div style={{ fontSize: 42 * u, color: "#F8FAFC", fontWeight: 600, marginTop: 4 * u }}>{item.v}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 6. pro_zha_island_hop — "Island Hop" (zanehoyer #/atlas/6)
// Matte dark charcoal tilted grid with diamond intersections, pale sage-mint
// extruded Hawaiian island chain, S-curved itinerary line with 4 waypoint dots,
// ivory origin ring (plane) & destination ring (lodge).
// -----------------------------------------------------------------------------
export const ProZhaIslandHop: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [4, 42], [0, 1], { extrapolateRight: "clamp", easing: EASE_OUT });

  const islands = [
    "M 430 270 L 490 250 L 520 295 L 455 318 Z",
    "M 620 350 L 725 325 L 745 380 L 640 400 Z",
    "M 845 450 L 965 445 L 970 500 L 840 495 Z",
    "M 1035 520 L 1140 505 L 1170 565 L 1065 595 Z",
    "M 1220 635 L 1385 605 L 1430 740 L 1285 815 L 1195 725 Z",
  ];

  const curve = "M 1320 715 C 1180 540 940 560 760 410 C 640 315 560 325 480 285";
  const dots = [
    [1175, 595],
    [985, 515],
    [805, 442],
    [635, 345],
  ];

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 50% 18%, #2E3136 0%, #17191C 58%, #0E0F12 100%)",
        overflow: "hidden",
      }}
    >
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {/* Grid with subtle diamond intersections */}
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 150} y1="0" x2={i * 150} y2="1080" stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 150} x2="1920" y2={i * 150} stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
        ))}

        {/* Pale sage-mint extruded island chain */}
        {islands.map((d, i) => (
          <g key={i}>
            <path d={d} transform="translate(0, 14)" fill="#0A0C0E" />
            <path d={d} fill="#1E2623" stroke="#B7D1BE" strokeWidth="3.5" />
          </g>
        ))}

        {/* Smooth S-curved ivory itinerary line */}
        <path d={curve} fill="none" stroke="#F4F0E6" strokeWidth="5" strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - draw)} />

        {/* 4 evenly spaced waypoint dots */}
        {dots.map(([dx, dy], i) => (
          <circle key={i} cx={dx} cy={dy} r="10" fill="#DCE8DE" opacity={draw > (i + 1) * 0.18 ? 1 : 0} />
        ))}

        {/* Origin & Destination ivory rings */}
        <circle cx="1320" cy="715" r="46" fill="none" stroke="#F4F0E6" strokeWidth="4" />
        <polygon points="1320,690 1300,730 1320,722 1340,730" fill="#F4F0E6" />
        <circle cx="480" cy="285" r="46" fill="none" stroke="#F4F0E6" strokeWidth="4" />
        <rect x="462" y="275" width="36" height="22" fill="#A47548" />
        <polygon points="456,277 480,256 504,277" fill="#D4A373" />
      </svg>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 7. pro_zha_indigo_relief — "New Zealand" (zanehoyer #/atlas/7)
// Gallery-white plinth, deep indigo/violet sculpted 3D relief islands angled
// on right two-thirds, ultra-thin wide-tracked uppercase title upper-left.
// -----------------------------------------------------------------------------
export const ProZhaIndigoRelief: React.FC<{
  title?: string;
  subtitle?: string;
}> = ({
  title = "NEW ZEALAND",
  subtitle = "AOTEAROA",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;

  const lift = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 95 } });
  const textIn = interpolate(frame, [16, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });

  const north = "M 1290 185 L 1365 255 L 1435 320 L 1410 420 L 1320 495 L 1255 460 L 1280 355 L 1235 280 Z";
  const south = "M 1185 520 L 1275 560 L 1235 660 L 1125 780 L 1015 845 L 950 795 L 1040 675 L 1125 570 Z";
  const stewart = "M 975 885 L 1015 875 L 1005 918 L 968 912 Z";

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 42% 45%, #FFFFFF 28%, #E9EBF0 100%)",
        overflow: "hidden",
        fontFamily: FONT_SANS,
      }}
    >
      {/* Upper-left open negative space stacked title */}
      <div
        style={{
          position: "absolute",
          top: 150 * u,
          left: 120 * u,
          opacity: textIn,
          transform: `translateY(${interpolate(textIn, [0, 1], [18 * u, 0])}px)`,
        }}
      >
        <div
          style={{
            fontSize: 82 * u,
            fontWeight: 200,
            letterSpacing: 16 * u,
            color: "#1F2024",
            lineHeight: 1.05,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 34 * u,
            fontWeight: 300,
            letterSpacing: 11 * u,
            color: "#6B7280",
            marginTop: 18 * u,
          }}
        >
          {subtitle}
        </div>
      </div>

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <defs>
          <linearGradient id="zhaIndigo" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4C3F91" />
            <stop offset="50%" stopColor="#2E2663" />
            <stop offset="100%" stopColor="#16143B" />
          </linearGradient>
        </defs>

        {/* Soft lavender-grey shadows cast down-right */}
        <g transform={`translate(${24 * lift}, ${28 * lift})`} opacity={0.32 * lift}>
          <path d={north} fill="#9CA3BF" />
          <path d={south} fill="#9CA3BF" />
          <path d={stewart} fill="#9CA3BF" />
        </g>

        {/* Sculpted deep indigo/violet landmasses */}
        <g transform={`translate(0, ${-12 * lift})`}>
          <path d={north} fill="url(#zhaIndigo)" stroke="#6D5CD1" strokeWidth="2.5" />
          <path d={south} fill="url(#zhaIndigo)" stroke="#6D5CD1" strokeWidth="2.5" />
          <path d={stewart} fill="url(#zhaIndigo)" stroke="#6D5CD1" strokeWidth="2.5" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 8. pro_zha_synoptic_weather — "North Atlantic" (zanehoyer #/atlas/8)
// Monochrome dark slate ocean synoptic weather chart, pale Greenland/UK,
// concentric spiraling isobar contours, glowing white center disc with "L",
// ultra-thin wide-tracked italic "NORTH ATLANTIC".
// -----------------------------------------------------------------------------
export const ProZhaSynopticWeather: React.FC<{
  title?: string;
  symbol?: string;
}> = ({
  title = "NORTH ATLANTIC",
  symbol = "L",
}) => {
  const frame = useCurrentFrame();
  const spin = frame * 0.4;
  const fade = interpolate(frame, [10, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 50% 48%, #28303B 0%, #161B22 65%, #0B0E12 100%)",
        overflow: "hidden",
        fontFamily: FONT_SANS,
      }}
    >
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {/* Flat pale-grey landmasses: Greenland (upper-left) & UK/Europe (right) */}
        <path d="M 0 0 L 560 0 L 470 210 L 320 340 L 140 310 L 0 220 Z" fill="#9DA5B0" opacity="0.68" />
        <path d="M 1580 340 L 1920 260 L 1920 1080 L 1540 1080 L 1600 840 L 1510 660 L 1540 490 Z" fill="#9DA5B0" opacity="0.58" />
        <path d="M 880 280 L 965 265 L 985 315 L 895 322 Z" fill="#3B4450" stroke="#9DA5B0" strokeWidth="1.5" />

        {/* Concentric spiraling pressure isobar contours */}
        <g transform={`translate(960, 505) rotate(${spin * 0.2})`}>
          {[85, 145, 215, 295, 385, 485].map((r, i) => (
            <ellipse
              key={i}
              cx="0"
              cy="0"
              rx={r * 1.18}
              ry={r * 0.72}
              fill="none"
              stroke="rgba(226,232,240,0.28)"
              strokeWidth="2"
              strokeDasharray={i % 2 === 0 ? "none" : "18 14"}
            />
          ))}
        </g>

        {/* Central glowing white low-pressure disc "L" */}
        <circle cx="960" cy="505" r="76" fill="rgba(255,255,255,0.16)" />
        <circle cx="960" cy="505" r="46" fill="#FFFFFF" />
        <text x="960" y="523" textAnchor="middle" fill="#0B0E12" fontSize="52" fontWeight="900">
          {symbol}
        </text>

        {/* Tiny ICELAND label */}
        <text x="935" y="246" textAnchor="middle" fill="#CBD5E1" fontSize="18" fontWeight="600" letterSpacing="6" opacity="0.78">
          ICELAND
        </text>

        {/* Ultra-thin wide-tracked italic ocean title */}
        <text
          x="960"
          y="870"
          textAnchor="middle"
          fill="#E2E8F0"
          fontSize="62"
          fontWeight="200"
          fontStyle="italic"
          letterSpacing="26"
          opacity={fade * 0.85}
        >
          {title}
        </text>
      </svg>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 9. pro_zha_relief_diorama — "Paris In Relief" (zanehoyer #/atlas/9)
// Elevated 3/4 isometric travel-book diorama emerging from a soft sage/blue
// regional map ("ENGLISH CHANNEL", "FRANCE", "BELGIUM"), Seine river,
// limestone Haussmann blocks, and rising Eiffel Tower centerpiece.
// -----------------------------------------------------------------------------
export const ProZhaReliefDiorama: React.FC<{
  city?: string;
}> = ({
  city = "PARIS",
}) => {
  const frame = useCurrentFrame();
  const rise = spring({ frame: Math.max(0, frame - 6), fps: 30, config: { damping: 14, stiffness: 100 } });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(160deg, #BBD4DF 0%, #D9E2CC 42%, #C9D3B8 100%)",
        overflow: "hidden",
        fontFamily: FONT_SANS,
      }}
    >
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {/* Sea upper-left (English Channel) */}
        <path d="M 0 0 L 920 0 Q 640 240 280 340 L 0 380 Z" fill="#A9C8D9" />

        {/* Regional printed-atlas labels */}
        <text x="310" y="165" fill="#475569" fontSize="30" fontWeight="600" fontStyle="italic" letterSpacing="10">ENGLISH CHANNEL</text>
        <text x="200" y="640" fill="#475569" fontSize="42" fontWeight="600" letterSpacing="14">FRANCE</text>
        <text x="1520" y="230" fill="#475569" fontSize="36" fontWeight="600" letterSpacing="12">BELGIUM</text>

        {/* Raised square isometric Paris diorama slab */}
        <g transform={`translate(960, ${595 - 18 * rise}) scale(${0.92 + 0.08 * rise})`}>
          {/* Contact shadow + extruded slab sides */}
          <polygon points="0,340 460,120 460,165 0,385 -460,165 -460,120" fill="#8C877D" />
          <polygon points="0,-240 460,-20 0,220 -460,-20" fill="#ECE4D2" stroke="#BDB4A0" strokeWidth="3" />
          <polygon points="0,220 460,-20 460,120 0,340" fill="#C4B9A2" />
          <polygon points="0,220 -460,-20 -460,120 0,340" fill="#B2A68F" />

          {/* Curving teal-blue Seine river across diorama */}
          <path d="M -380 20 Q -120 120 80 40 T 390 10" fill="none" stroke="#4D8CA6" strokeWidth="52" />

          {/* Limestone Haussmann blocks with slate mansard roofs */}
          {[
            [-210, -40, 86, 56],
            [-95, -90, 96, 62],
            [115, -65, 92, 58],
            [215, -20, 74, 48],
            [-145, 75, 78, 46],
            [135, 85, 82, 48],
          ].map(([bx, by, bw, bh], i) => (
            <g key={i} transform={`translate(${bx}, ${by - rise * 14})`}>
              <rect x={-bw / 2} y={-bh} width={bw} height={bh} fill="#E6DBC4" stroke="#B5A992" strokeWidth="2" />
              <polygon points={`${-bw / 2 - 4},${-bh} ${bw / 2 + 4},${-bh} ${bw / 2 - 8},${-bh - 16} ${-bw / 2 + 8},${-bh - 16}`} fill="#5D6F7E" />
            </g>
          ))}

          {/* Dark bronze-iron Eiffel Tower rising at center */}
          <g transform={`translate(0, ${-36 - rise * 18})`}>
            <polygon points="-58,40 0,-290 58,40 30,40 0,-110 -30,40" fill="#4E4234" stroke="#2D251C" strokeWidth="3" />
            <rect x="-38" y="-95" width="76" height="12" fill="#3B3126" />
            <rect x="-24" y="-175" width="48" height="9" fill="#3B3126" />
            <line x1="0" y1="-290" x2="0" y2="-340" stroke="#2D251C" strokeWidth="4" />
          </g>

          <text x="0" y="290" textAnchor="middle" fill="#2E2A24" fontSize="34" fontWeight="800" letterSpacing="12">
            {city}
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 10. pro_zha_gold_peninsula — "The Italian Peninsula" (zanehoyer #/atlas/10)
// Deep bronze-black recessed espresso-umber Mediterranean base map, raised
// brushed-gold/champagne-brass 3D relief peninsula + islands, warm golden
// upper-right specular glow, engraved champagne-gold serif labels.
// -----------------------------------------------------------------------------
export const ProZhaGoldPeninsula: React.FC = () => {
  const frame = useCurrentFrame();
  const lift = spring({ frame: Math.max(0, frame - 6), fps: 30, config: { damping: 14, stiffness: 95 } });
  const sheenX = interpolate(frame, [0, 60], [-30, 125], { extrapolateRight: "clamp" });

  const boot = "M 760 220 L 940 215 L 1015 305 L 1085 455 L 1190 610 L 1285 695 L 1240 735 L 1145 655 L 1130 745 L 1085 785 L 1045 735 L 1065 615 L 950 475 L 860 355 L 745 295 Z";
  const sicily = "M 925 815 L 1055 810 L 1020 885 L 930 865 Z";
  const sardinia = "M 710 560 L 775 555 L 785 695 L 718 705 Z";

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 72% 22%, #3D2C18 0%, #19120B 56%, #0B0805 100%)",
        overflow: "hidden",
      }}
    >
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <defs>
          <linearGradient id="zhaGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5DEA2" />
            <stop offset="48%" stopColor="#C9A255" />
            <stop offset="100%" stopColor="#7C5C24" />
          </linearGradient>
        </defs>

        {/* Subtle graticule lines */}
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={i} x1={i * 210} y1="0" x2={i * 210} y2="1080" stroke="rgba(229,198,132,0.07)" strokeWidth="1.5" />
        ))}

        {/* Recessed dark bronze bevel sidewalls */}
        <g transform="translate(0, 22)" opacity={lift}>
          <path d={boot} fill="#21160B" />
          <path d={sicily} fill="#21160B" />
          <path d={sardinia} fill="#21160B" />
        </g>

        {/* Raised brushed-gold Italian peninsula + Sicily + Sardinia */}
        <g transform={`translate(0, ${-16 * lift})`}>
          <path d={boot} fill="url(#zhaGold)" stroke="#FCE8B2" strokeWidth="2.5" />
          <path d={sicily} fill="url(#zhaGold)" stroke="#FCE8B2" strokeWidth="2.5" />
          <path d={sardinia} fill="url(#zhaGold)" stroke="#FCE8B2" strokeWidth="2.5" />
        </g>

        {/* Engraved pale champagne-gold serif labels */}
        <text x="410" y="340" fill="#E9D39F" fontFamily={FONT_SERIF} fontSize="46" letterSpacing="12" opacity="0.72">FRANCE</text>
        <text x="1030" y="135" fill="#E9D39F" fontFamily={FONT_SERIF} fontSize="44" letterSpacing="12" opacity="0.72">AUSTRIA</text>
        <text
          x="1285"
          y="465"
          fill="#E9D39F"
          fontFamily={FONT_SERIF}
          fontStyle="italic"
          fontSize="38"
          letterSpacing="11"
          opacity="0.68"
          transform="rotate(42 1285 465)"
        >
          ADRIATIC SEA
        </text>
      </svg>

      {/* Warm grazing specular sweep */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          mixBlendMode: "screen",
          background: `linear-gradient(112deg, transparent ${sheenX - 18}%, rgba(255,232,168,0.22) ${sheenX}%, transparent ${sheenX + 18}%)`,
        }}
      />
    </AbsoluteFill>
  );
};

const wrap = (C: React.FC<any>): React.FC<any> => (raw) => <C {...(raw?.props ?? raw)} />;

export const ZANE_HOYER_ATLAS_STYLES: Record<string, React.FC<any>> = {
  pro_zha_split_flag_map: wrap(ProZhaSplitFlagMap),
  pro_zha_night_outline: wrap(ProZhaNightOutline),
  pro_zha_signal_lock: wrap(ProZhaSignalLock),
  pro_zha_dot_atlas: wrap(ProZhaDotAtlas),
  pro_zha_night_route: wrap(ProZhaNightRoute),
  pro_zha_island_hop: wrap(ProZhaIslandHop),
  pro_zha_indigo_relief: wrap(ProZhaIndigoRelief),
  pro_zha_synoptic_weather: wrap(ProZhaSynopticWeather),
  pro_zha_relief_diorama: wrap(ProZhaReliefDiorama),
  pro_zha_gold_peninsula: wrap(ProZhaGoldPeninsula),
};
