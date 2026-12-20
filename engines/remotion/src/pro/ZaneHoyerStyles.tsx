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
const FONT_COND = "'Bebas Neue', 'Anton', 'Impact', 'Inter', sans-serif";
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
// 1. pro_zh_desk_collage — "The Birth of Banking" (zanehoyer.com/#/banking/1)
// Overhead flat-lay documentary desk collage on ivory squared graph paper:
// scuffed mounted photo/engraving, peeking halftone portrait, angled ledger
// sheet, 4 staggered antique gold coins dropping with wobble, brush title +
// yellow tape strips + opposing double ink underlines.
// -----------------------------------------------------------------------------
export const ProZhDeskCollage: React.FC<{
  titlePrefix?: string;
  stripTitle?: string;
  bottomStrip?: string;
  ledgerTitle?: string;
  ledgerRows?: { label: string; value: string }[];
  media?: string;
  portrait?: string;
}> = ({
  titlePrefix = "THE BIRTH OF",
  stripTitle = "BANKING",
  bottomStrip = "DEPOSITS  •  LOANS  •  CREDIT",
  ledgerTitle = "Bank Statement",
  ledgerRows = [
    { label: "Deposit Balance", value: "3,420.00" },
    { label: "Loan A/c", value: "1,250.00" },
    { label: "Interest", value: "184.50" },
    { label: "Cust. Fees", value: "99.50" },
    { label: "Total", value: "4,954.00" },
  ],
  media,
  portrait,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const imgUrl = media ? resolveMedia(media) : "";
  const portUrl = portrait ? resolveMedia(portrait) : "";

  const camZoom = interpolate(frame, [0, 42], [1.14, 1.0], {
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });
  const mountIn = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 110 } });
  const ledgerIn = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 15, stiffness: 100 } });
  const titleMask = interpolate(frame, [28, 56], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });
  const stripIn = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 14, stiffness: 130 } });
  const underA = interpolate(frame, [46, 66], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const underB = interpolate(frame, [50, 70], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const botIn = spring({ frame: Math.max(0, frame - 46), fps, config: { damping: 15, stiffness: 120 } });
  const botMask = interpolate(frame, [50, 72], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });

  const coinStarts = [40, 48, 56, 64];
  const coins = [
    { right: 95, top: 205, size: 84, rot: -12 },
    { right: 62, top: 345, size: 78, rot: 18 },
    { right: 118, top: 495, size: 88, rot: -8 },
    { right: 76, top: 660, size: 82, rot: 22 },
  ];

  return (
    <AbsoluteFill style={{ background: "#EFE5CE", overflow: "hidden", fontFamily: FONT_SANS }}>
      {/* Warm ivory squared graph paper + radial desk vignette */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(165,148,118,0.28) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(165,148,118,0.28) 1.5px, transparent 1.5px)",
          backgroundSize: `${48 * u}px ${48 * u}px`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(255,250,235,0.28) 25%, rgba(120,96,60,0.28) 100%)",
        }}
      />

      <AbsoluteFill style={{ transform: `scale(${camZoom})`, transformOrigin: "50% 48%" }}>
        {/* Left fountain pen resting diagonally */}
        <div
          style={{
            position: "absolute",
            left: -40 * u,
            top: 230 * u,
            width: 310 * u,
            height: 26 * u,
            borderRadius: 99,
            background: "linear-gradient(180deg, #3A342E 0%, #161310 60%, #2C2722 100%)",
            transform: `rotate(34deg) translateX(${interpolate(mountIn, [0, 1], [-120 * u, 0])}px)`,
            boxShadow: `6px 14px 20px rgba(32,22,10,0.38)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              right: -28 * u,
              top: 4 * u,
              width: 36 * u,
              height: 18 * u,
              clipPath: "polygon(0 0, 100% 50%, 0 100%)",
              background: "linear-gradient(135deg, #FCE39A, #B78831)",
            }}
          />
        </div>

        {/* Bottom-left torn kraft scrap */}
        <div
          style={{
            position: "absolute",
            left: -30 * u,
            bottom: 100 * u,
            width: 300 * u,
            height: 210 * u,
            background: "#A8845A",
            clipPath: "polygon(0 18%, 74% 4%, 92% 42%, 81% 96%, 0 88%)",
            boxShadow: "0 14px 26px rgba(45,30,12,0.32)",
            opacity: 0.92,
            transform: `rotate(-8deg) translateX(${interpolate(mountIn, [0, 1], [-160 * u, 0])}px)`,
          }}
        />

        {/* Peeking halftone portrait behind center mount's left edge */}
        {portUrl ? (
          <div
            style={{
              position: "absolute",
              left: width * 0.16,
              top: height * 0.30,
              width: 240 * u,
              height: 310 * u,
              background: "#E8DCC2",
              padding: 12 * u,
              transform: `rotate(-11deg) translateX(${interpolate(mountIn, [0, 1], [-90 * u, 0])}px)`,
              boxShadow: "0 18px 34px rgba(35,24,10,0.32)",
            }}
          >
            <Img
              src={portUrl}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "grayscale(1) contrast(1.25)",
              }}
            />
          </div>
        ) : null}

        {/* Right angled vintage Bank Statement ledger sheet */}
        <div
          style={{
            position: "absolute",
            right: width * 0.08,
            top: height * 0.25,
            width: 380 * u,
            padding: `${26 * u}px ${28 * u}px`,
            background: "#F7F1E2",
            border: `1.5px solid #CBBFA6`,
            boxShadow: "0 20px 44px rgba(40,28,12,0.28)",
            transform: `rotate(6deg) translateX(${interpolate(ledgerIn, [0, 1], [220 * u, 0])}px)`,
            opacity: ledgerIn,
          }}
        >
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontStyle: "italic",
              fontSize: 38 * u,
              color: "#2B2219",
              borderBottom: `2px solid #8A7656`,
              paddingBottom: 8 * u,
              marginBottom: 14 * u,
            }}
          >
            {ledgerTitle}
          </div>
          {ledgerRows.map((row, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontFamily: FONT_MONO,
                fontSize: 19 * u,
                lineHeight: 1.9,
                color: idx === ledgerRows.length - 1 ? "#1C1915" : "#4D4030",
                fontWeight: idx === ledgerRows.length - 1 ? 800 : 500,
                borderBottom:
                  idx === ledgerRows.length - 2
                    ? `1.5px solid #6E5D46`
                    : `1px dashed rgba(110,93,70,0.35)`,
              }}
            >
              <span>{row.label}</span>
              <span>{row.value}</span>
            </div>
          ))}
        </div>

        {/* Center scuffed cream mounting frame with sepia engraving / hero photo */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: height * 0.49,
            width: Math.min(width * 0.56, 860 * u),
            height: Math.min(height * 0.52, 540 * u),
            padding: 24 * u,
            background: "#E8DCC2",
            border: `2px solid #BFAE8F`,
            boxShadow: "0 28px 65px rgba(32,20,8,0.42)",
            transform: `translate(-50%, -50%) rotate(${interpolate(mountIn, [0, 1], [-8, -1.6])}deg) scale(${interpolate(mountIn, [0, 1], [0.84, 1])})`,
            opacity: mountIn,
          }}
        >
          <div style={{ width: "100%", height: "100%", background: "#C9B38C", overflow: "hidden", position: "relative" }}>
            {imgUrl ? (
              <Img
                src={imgUrl}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: "sepia(0.68) contrast(1.14) brightness(0.96)",
                }}
              />
            ) : (
              /* Crisp built-in neoclassical BANK facade engraving fallback */
              <svg viewBox="0 0 800 500" style={{ width: "100%", height: "100%" }}>
                <rect width="800" height="500" fill="#D4C19C" />
                <polygon points="100,180 400,55 700,180" fill="#E6D7B7" stroke="#2B2219" strokeWidth="8" />
                <text x="400" y="154" textAnchor="middle" fill="#2B2219" fontFamily={FONT_SERIF} fontWeight="700" fontSize="54" letterSpacing="12">BANK</text>
                <rect x="120" y="180" width="560" height="28" fill="#BFA87E" stroke="#2B2219" strokeWidth="6" />
                {[170, 260, 350, 440, 530, 620].map((cx, i) => (
                  <rect key={i} x={cx - 22} y="208" width="44" height="190" fill="#EFE4CC" stroke="#2B2219" strokeWidth="6" />
                ))}
                <rect x="95" y="398" width="610" height="32" fill="#BFA87E" stroke="#2B2219" strokeWidth="6" />
                <rect x="65" y="430" width="670" height="32" fill="#9E8660" stroke="#2B2219" strokeWidth="6" />
              </svg>
            )}
          </div>
        </div>

        {/* 4 staggered antique gold coins dropping with spin + rebound */}
        {coins.map((c, idx) => {
          const cf = Math.max(0, frame - coinStarts[idx]);
          const drop = spring({ frame: cf, fps, config: { damping: 10, stiffness: 150, mass: 0.9 } });
          if (cf <= 0) return null;
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                right: c.right * u,
                top: c.top * u,
                width: c.size * u,
                height: c.size * u,
                borderRadius: "50%",
                background: "radial-gradient(circle at 32% 28%, #FCE39A 0%, #D4A64A 42%, #8C6320 92%)",
                border: `${4 * u}px solid #6E4C16`,
                boxShadow: "0 14px 26px rgba(32,20,6,0.42), inset 0 2px 6px rgba(255,248,210,0.65)",
                transform: `translateY(${interpolate(drop, [0, 1], [-180 * u, 0])}px) rotate(${c.rot + interpolate(drop, [0, 1], [120, 0])}deg) scale(${interpolate(drop, [0, 1], [1.28, 1])})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT_SERIF,
                fontSize: (c.size * 0.44) * u,
                fontWeight: 700,
                color: "#6E4C16",
              }}
            >
              £
            </div>
          );
        })}

        {/* Top brush title + crooked yellow paper strip "BANKING" */}
        <div
          style={{
            position: "absolute",
            top: 66 * u,
            left: 0,
            right: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 28 * u,
            flexWrap: "wrap",
          }}
        >
          <div style={{ position: "relative" }}>
            <div
              style={{
                fontFamily: FONT_COND,
                fontSize: 94 * u,
                letterSpacing: 3 * u,
                color: "#1C1915",
                clipPath: `inset(0 ${100 - titleMask}% 0 0)`,
                lineHeight: 0.96,
              }}
            >
              {titlePrefix}
            </div>
            {/* Hand-drawn opposing double underlines */}
            <div
              style={{
                height: 6 * u,
                background: "#1C1915",
                width: `${underA}%`,
                marginTop: 4 * u,
                transform: "rotate(-0.8deg)",
              }}
            />
            <div
              style={{
                height: 4 * u,
                background: "#1C1915",
                width: `${underB * 0.92}%`,
                marginLeft: "auto",
                marginTop: 5 * u,
                transform: "rotate(0.7deg)",
              }}
            />
          </div>

          <div
            style={{
              background: "#EBD12B",
              padding: `${10 * u}px ${36 * u}px`,
              fontFamily: FONT_COND,
              fontSize: 102 * u,
              letterSpacing: 4 * u,
              color: "#1C1915",
              lineHeight: 0.94,
              boxShadow: "0 14px 26px rgba(32,20,8,0.28)",
              transform: `rotate(2.6deg) scale(${stripIn})`,
              opacity: stripIn,
            }}
          >
            {stripTitle}
          </div>
        </div>

        {/* Bottom angled yellow tape strip */}
        <div
          style={{
            position: "absolute",
            bottom: 72 * u,
            left: "50%",
            transform: `translateX(-50%) rotate(-1.4deg) translateY(${interpolate(botIn, [0, 1], [110 * u, 0])}px)`,
            opacity: botIn,
            background: "#EBD12B",
            padding: `${14 * u}px ${48 * u}px`,
            boxShadow: "0 16px 30px rgba(32,20,8,0.32)",
          }}
        >
          <div
            style={{
              fontFamily: FONT_COND,
              fontSize: 48 * u,
              letterSpacing: 5 * u,
              color: "#1C1915",
              clipPath: `inset(0 ${100 - botMask}% 0 0)`,
            }}
          >
            {bottomStrip}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 2. pro_zh_split_portrait — "The Aviator" (zanehoyer.com/#/banking/2)
// Warm ivory paper, high-contrast B&W portrait sliced along a crisp diagonal
// white seam revealing a moving double-exposure sky/cloud/biplane layer,
// circular hairline dial with 3° overshoot, dotted timeline to italic serif years.
// -----------------------------------------------------------------------------
export const ProZhSplitPortrait: React.FC<{
  nameTop?: string;
  nameBottom?: string;
  yearStart?: string;
  yearEnd?: string;
  media?: string;
  skyMedia?: string;
}> = ({
  nameTop = "Ada",
  nameBottom = "North",
  yearStart = "1908",
  yearEnd = "1972",
  media,
  skyMedia,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const portUrl = media ? resolveMedia(media) : "";
  const skyUrl = skyMedia ? resolveMedia(skyMedia) : "";

  const slide = interpolate(frame, [0, 32], [5.5, 0], { extrapolateRight: "clamp", easing: EASE_OUT });
  const planeX = interpolate(frame, [8, 95], [-160, 220], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lineProg = interpolate(frame, [26, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const dialProg = interpolate(frame, [34, 72], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const dialRot = interpolate(frame, [62, 92], [3.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const nameIn = spring({ frame: Math.max(0, frame - 52), fps, config: { damping: 16, stiffness: 115 } });
  const yearMask = interpolate(frame, [50, 76], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });

  const circ = 2 * Math.PI * 195;

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 48%, #F8F3E8 35%, #E7DEC9 100%)",
        overflow: "hidden",
      }}
    >
      {/* Left/Right horizontal dotted timeline + underlined italic serif years */}
      <div
        style={{
          position: "absolute",
          top: "52%",
          left: width * 0.08,
          right: width * 0.08,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          transform: "translateY(-50%)",
        }}
      >
        <div style={{ width: width * 0.24 }}>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontStyle: "italic",
              fontSize: 64 * u,
              letterSpacing: 10 * u,
              color: "#1E1E1E",
              clipPath: `inset(0 ${100 - yearMask}% 0 0)`,
              marginBottom: 8 * u,
            }}
          >
            {yearStart}
          </div>
          <div style={{ height: 2.5 * u, width: `${lineProg * 100}%`, background: "#1E1E1E" }} />
          <div
            style={{
              marginTop: 6 * u,
              borderTop: `2px dotted rgba(30,30,30,0.65)`,
              width: `${lineProg * 100}%`,
            }}
          />
        </div>

        <div style={{ width: width * 0.24, textAlign: "right" }}>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontStyle: "italic",
              fontSize: 64 * u,
              letterSpacing: 10 * u,
              color: "#1E1E1E",
              clipPath: `inset(0 0 0 ${100 - yearMask}%)`,
              marginBottom: 8 * u,
            }}
          >
            {yearEnd}
          </div>
          <div style={{ height: 2.5 * u, width: `${lineProg * 100}%`, marginLeft: "auto", background: "#1E1E1E" }} />
          <div
            style={{
              marginTop: 6 * u,
              borderTop: `2px dotted rgba(30,30,30,0.65)`,
              width: `${lineProg * 100}%`,
              marginLeft: "auto",
            }}
          />
        </div>
      </div>

      {/* Central diagonally sliced portrait + double-exposure right coat layer */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "52%",
          width: 610 * u,
          height: 760 * u,
          transform: "translate(-50%, -50%)",
        }}
      >
        {/* Left slice */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: "polygon(0 0, 62% 0, 28% 100%, 0 100%)",
            overflow: "hidden",
          }}
        >
          {portUrl ? (
            <Img
              src={portUrl}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 18%",
                filter: "grayscale(1) contrast(1.25)",
              }}
            />
          ) : (
            <div style={{ width: "100%", height: "100%", background: "#1C1C1C" }} />
          )}
        </div>

        {/* Right slice (offset slightly on entry, reveals sky + tiny flying biplane) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: "polygon(63.2% 0, 100% 0, 100% 100%, 29.2% 100%)",
            overflow: "hidden",
            transform: `translateX(${slide}%)`,
            background: "#26282E",
          }}
        >
          {portUrl ? (
            <Img
              src={portUrl}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 18%",
                filter: "grayscale(1) contrast(1.18) brightness(0.72)",
              }}
            />
          ) : null}
          {skyUrl ? (
            <Img
              src={skyUrl}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: 0.45,
                mixBlendMode: "screen",
              }}
            />
          ) : null}
          {/* Subtle moving double-exposure biplane silhouette */}
          <svg
            viewBox="0 0 600 760"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.8 }}
          >
            <g transform={`translate(${260 + planeX}, ${370}) scale(0.9)`} fill="#FFFFFF">
              <rect x="-26" y="-2" width="52" height="5" rx="2" />
              <rect x="-14" y="-13" width="28" height="4" rx="2" />
              <rect x="-14" y="7" width="28" height="4" rx="2" />
              <polygon points="-28,-8 -18,0 -28,2" />
            </g>
          </svg>
        </div>

        {/* Crisp white diagonal seam */}
        <svg viewBox="0 0 610 760" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
          <line x1={610 * 0.626} y1="0" x2={610 * 0.286} y2="760" stroke="#FFFFFF" strokeWidth="6" />
        </svg>

        {/* Centered hairline white circular dial (3° overshoot settle) */}
        <svg
          viewBox="0 0 440 440"
          style={{
            position: "absolute",
            left: "50%",
            top: "64%",
            width: 390 * u,
            height: 390 * u,
            transform: `translate(-50%, -50%) rotate(${-90 + dialRot}deg)`,
            pointerEvents: "none",
          }}
        >
          <circle
            cx="220"
            cy="220"
            r="195"
            fill="none"
            stroke="rgba(255,255,255,0.88)"
            strokeWidth="2.5"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - dialProg)}
          />
        </svg>

        {/* Name stacked inside lower chest above thin rule */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "64%",
            transform: `translate(-50%, -50%) translateY(${interpolate(nameIn, [0, 1], [18 * u, 0])}px)`,
            opacity: nameIn,
            textAlign: "center",
            color: "#FFFFFF",
            textShadow: "0 4px 18px rgba(0,0,0,0.65)",
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontStyle: "italic", fontSize: 66 * u, lineHeight: 0.96 }}>
            {nameTop}
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontStyle: "italic", fontSize: 66 * u, lineHeight: 0.96 }}>
            {nameBottom}
          </div>
          <div style={{ height: 2 * u, width: 140 * u, background: "rgba(255,255,255,0.85)", margin: `${12 * u}px auto 0` }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 3. pro_zh_dual_chart — "After Sunset" (zanehoyer.com/#/banking/3)
// Clean ivory editorial data-journalism dual-series line chart (Jan–Dec),
// slate navy vs terracotta orange, apricot inspection band braking at highlight
// month, vertical dashed ruler, navy lozenge pill badge ("€67 less").
// -----------------------------------------------------------------------------
export const ProZhDualChart: React.FC<{
  titlePrefix?: string;
  titleAccent?: string;
  subtitle?: string;
  note?: string;
  seriesALabel?: string;
  seriesBLabel?: string;
  seriesA?: number[];
  seriesB?: number[];
  focusMonthIndex?: number;
  deltaBadge?: string;
  unitPrefix?: string;
}> = ({
  titlePrefix = "After sunset, ",
  titleAccent = "the fare drops",
  subtitle = "One-way tickets on the same route",
  note = "Illustrative fares",
  seriesALabel = "Intercity",
  seriesBLabel = "Night Express",
  seriesA = [115, 101, 105, 89, 87, 81, 79, 79, 82, 91, 99, 109],
  seriesB = [88, 66, 49, 38, 28, 15, 12, 21, 34, 47, 63, 85],
  focusMonthIndex = 6, // Jul
  deltaBadge = "€67 less",
  unitPrefix = "€",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isLand = width > height;
  const u = Math.min(width, height) / 1080;

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const maxY = Math.max(120, ...seriesA, ...seriesB);
  const padL = (isLand ? 160 : 120) * u;
  const padR = (isLand ? 240 : 150) * u;
  const plotT = (isLand ? 290 : 540) * u;
  const plotB = height - (isLand ? 140 : 420) * u;
  const plotW = width - padL - padR;
  const plotH = plotB - plotT;

  const xOf = (i: number) => padL + (i / 11) * plotW;
  const yOf = (v: number) => plotB - (v / maxY) * plotH;

  const drawA = interpolate(frame, [8, 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const drawB = interpolate(frame, [12, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const bandSlide = interpolate(frame, [46, 76], [11, focusMonthIndex], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const pillIn = spring({ frame: Math.max(0, frame - 70), fps, config: { damping: 14, stiffness: 130 } });

  const pts = (arr: number[], prog: number) => {
    const n = Math.max(1, Math.round(prog * (arr.length - 1)));
    return arr.slice(0, n + 1).map((v, i) => [xOf(i), yOf(v)] as const);
  };
  const pA = pts(seriesA, drawA);
  const pB = pts(seriesB, drawB);
  const fx = xOf(focusMonthIndex);
  const fyA = yOf(seriesA[focusMonthIndex] ?? 0);
  const fyB = yOf(seriesB[focusMonthIndex] ?? 0);
  const bandW = plotW / 11;

  return (
    <AbsoluteFill style={{ background: "#F7F4EC", overflow: "hidden", fontFamily: FONT_SANS }}>
      {/* Top headline + subtitle + italic right note */}
      <div
        style={{
          position: "absolute",
          top: (isLand ? 82 : 240) * u,
          left: padL,
          right: (isLand ? 120 : 80) * u,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 24 * u,
        }}
      >
        <div>
          <div style={{ fontSize: (isLand ? 68 : 62) * u, fontWeight: 800, letterSpacing: -1.5 * u, lineHeight: 1.06 }}>
            <span style={{ color: "#1E293B" }}>{titlePrefix}</span>
            <span style={{ color: "#D66033" }}>{titleAccent}</span>
          </div>
          <div style={{ fontSize: 30 * u, color: "#5B5E63", marginTop: 12 * u }}>{subtitle}</div>
        </div>
        {isLand ? (
          <div style={{ fontSize: 24 * u, fontStyle: "italic", color: "#5B5E63", marginTop: 18 * u }}>{note}</div>
        ) : null}
      </div>

      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {/* Apricot highlight inspection band */}
        {frame >= 44 ? (
          <rect
            x={xOf(bandSlide) - bandW * 0.45}
            y={plotT}
            width={bandW * 0.9}
            height={plotH}
            fill="rgba(214,96,51,0.12)"
            rx={6 * u}
          />
        ) : null}

        {/* Y-axis ticks & horizontal hairlines */}
        {[0, 30, 60, 90, 120].map((tick) => {
          const y = yOf(tick);
          return (
            <g key={tick}>
              <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#E2DDD2" strokeWidth={1.6 * u} />
              <text
                x={padL - 20 * u}
                y={y + 8 * u}
                textAnchor="end"
                fill="#5B5E63"
                fontSize={24 * u}
                fontWeight="600"
              >
                {unitPrefix}
                {tick}
              </text>
            </g>
          );
        })}

        {/* X-axis month labels */}
        {months.map((m, i) => (
          <text
            key={m}
            x={xOf(i)}
            y={plotB + 42 * u}
            textAnchor="middle"
            fill={i === focusMonthIndex && frame > 66 ? "#D66033" : "#5B5E63"}
            fontSize={23 * u}
            fontWeight={i === focusMonthIndex && frame > 66 ? "800" : "600"}
          >
            {m}
          </text>
        ))}

        {/* Vertical dashed measuring line between seriesA & seriesB */}
        {frame > 60 ? (
          <line
            x1={fx}
            y1={fyA}
            x2={fx}
            y2={fyB}
            stroke="#1E293B"
            strokeWidth={2.5 * u}
            strokeDasharray={`${7 * u} ${6 * u}`}
          />
        ) : null}

        {/* Series A (Intercity - slate navy) */}
        <polyline
          points={pA.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}
          fill="none"
          stroke="#1E293B"
          strokeWidth={5 * u}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {pA.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={5.5 * u} fill="#1E293B" />
        ))}

        {/* Series B (Night Express - terracotta orange) */}
        <polyline
          points={pB.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}
          fill="none"
          stroke="#D66033"
          strokeWidth={5 * u}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {pB.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={5.5 * u} fill="#D66033" />
        ))}

        {/* End-of-line series legends */}
        {drawA > 0.92 ? (
          <text x={xOf(11) + 20 * u} y={yOf(seriesA[11]) + 8 * u} fill="#1E293B" fontSize={26 * u} fontWeight="700">
            {seriesALabel}
          </text>
        ) : null}
        {drawB > 0.92 ? (
          <text x={xOf(11) + 20 * u} y={yOf(seriesB[11]) + 8 * u} fill="#D66033" fontSize={26 * u} fontWeight="700">
            {seriesBLabel}
          </text>
        ) : null}
      </svg>

      {/* Navy lozenge delta pill badge ("€67 less") */}
      {frame > 66 ? (
        <div
          style={{
            position: "absolute",
            left: fx,
            top: (fyA + fyB) / 2,
            transform: `translate(-50%, -50%) scale(${pillIn})`,
            background: "#1E293B",
            color: "#FFFFFF",
            fontSize: 28 * u,
            fontWeight: 700,
            padding: `${12 * u}px ${26 * u}px`,
            borderRadius: 999,
            boxShadow: "0 12px 26px rgba(30,41,59,0.28)",
            whiteSpace: "nowrap",
          }}
        >
          {deltaBadge}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 4. pro_zh_torn_clipping — "Market Turmoil" (zanehoyer.com/#/banking/4)
// Shaded grey mottled paper backdrop, jagged horizontal torn off-white
// newsprint with dotted crosshair grid, heavy grotesque masthead, condensed
// bold headline, narrow serif columns, uneven dry-brush yellow marker sweep.
// -----------------------------------------------------------------------------
export const ProZhTornClipping: React.FC<{
  brand?: string;
  section?: string;
  headline?: string;
  highlight?: string;
  date?: string;
  bodyText?: string;
}> = ({
  brand = "bloomberg",
  section = "/markets",
  headline = "Wall Street warns the Fed's opaque new policy communication will trigger market ‘turmoil’",
  highlight = "market ‘turmoil’",
  date = "OCTOBER 15, 2026.",
  bodyText = "Analysts across New York trading desks noted rising bond-market volatility following Tuesday's press briefing, citing unexpected shifts in rate guidance.",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isLand = width > height;
  const u = Math.min(width, height) / 1080;

  const slideIn = spring({ frame, fps, config: { damping: 16, stiffness: 105 } });
  const zoom = interpolate(frame, [0, 90], [1.08, 1.0], { extrapolateRight: "clamp", easing: EASE_OUT });
  const markerProg = interpolate(frame, [38, 66], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });

  const idx = highlight ? headline.toLowerCase().indexOf(highlight.toLowerCase()) : -1;
  const before = idx >= 0 ? headline.slice(0, idx) : headline;
  const match = idx >= 0 ? headline.slice(idx, idx + highlight.length) : "";
  const after = idx >= 0 ? headline.slice(idx + highlight.length) : "";

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 48%, #9C9C98 0%, #777773 70%, #5B5B57 100%)",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Jagged torn newsprint clipping */}
      <div
        style={{
          position: "relative",
          width: isLand ? "104%" : "104%",
          height: isLand ? "82%" : "58%",
          background: "#ECECE6",
          clipPath:
            "polygon(0 4%, 7% 2%, 14% 5%, 22% 1%, 31% 4%, 40% 2%, 49% 5%, 58% 2%, 67% 4%, 76% 1%, 85% 4%, 93% 2%, 100% 5%, 100% 95%, 92% 98%, 83% 95%, 74% 99%, 65% 96%, 56% 98%, 47% 95%, 38% 99%, 29% 96%, 20% 98%, 11% 95%, 4% 98%, 0 95%)",
          boxShadow: "0 34px 70px rgba(0,0,0,0.42)",
          transform: `scale(${zoom}) rotate(${interpolate(slideIn, [0, 1], [-4.5, -1.2])}deg) translateY(${interpolate(slideIn, [0, 1], [60 * u, 0])}px)`,
          opacity: slideIn,
          padding: `${(isLand ? 110 : 120) * u}px ${(isLand ? 150 : 90) * u}px`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 30 * u,
        }}
      >
        {/* Faint dotted crosshair editorial grid overlay */}
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            backgroundImage: "radial-gradient(#BFC0B8 1.6px, transparent 1.6px)",
            backgroundSize: `${34 * u}px ${34 * u}px`,
            opacity: 0.7,
          }}
        />

        {/* Masthead */}
        <div
          style={{
            position: "relative",
            fontFamily: FONT_SANS,
            fontSize: (isLand ? 68 : 64) * u,
            fontWeight: 900,
            letterSpacing: -2.2 * u,
            lineHeight: 1,
          }}
        >
          <span style={{ color: "#111111" }}>{brand}</span>
          <span style={{ color: "#575752", fontWeight: 600 }}>{section}</span>
        </div>

        {/* Condensed bold headline with uneven dry-brush yellow marker sweep */}
        <div
          style={{
            position: "relative",
            fontFamily: FONT_SANS,
            fontWeight: 800,
            fontSize: (isLand ? 82 : 68) * u,
            lineHeight: 1.08,
            letterSpacing: -1.4 * u,
            color: "#111111",
            maxWidth: isLand ? "86%" : "100%",
          }}
        >
          {before}
          {match ? (
            <span
              style={{
                backgroundImage: "linear-gradient(90deg, #EEDD22 0%, #F4E642 75%, rgba(238,221,34,0.85) 100%)",
                backgroundRepeat: "no-repeat",
                backgroundSize: `${markerProg}% 86%`,
                backgroundPosition: "0 76%",
                padding: `0 ${6 * u}px`,
              }}
            >
              {match}
            </span>
          ) : null}
          {after}
        </div>

        {/* Condensed date + small bottom-right narrow serif body snippet */}
        <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 40 * u }}>
          <div
            style={{
              fontFamily: FONT_COND,
              fontSize: 32 * u,
              letterSpacing: 2.5 * u,
              color: "#22221F",
            }}
          >
            {date}
          </div>
          {isLand ? (
            <div
              style={{
                columnCount: 2,
                columnGap: 24 * u,
                maxWidth: 420 * u,
                fontFamily: FONT_SERIF,
                fontSize: 20 * u,
                lineHeight: 1.35,
                color: "#3A3A36",
                textAlign: "justify",
              }}
            >
              {bodyText}
            </div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 5. pro_zh_sliced_diagram — "The Catch" (zanehoyer.com/#/banking/5)
// Minimalist museum/editorial anatomy diagram on warm eggshell paper:
// 5 cleanly sliced monochrome sections separating along the backbone to reveal
// flat persimmon-orange cross-section oval faces + alternating vertical leader
// lines and labels + wide-tracked uppercase footer.
// -----------------------------------------------------------------------------
export const ProZhSlicedDiagram: React.FC<{
  title?: string;
  footer?: string;
  labels?: string[];
  accent?: string;
}> = ({
  title = "The catch",
  footer = "FROM HEAD TO TAIL",
  labels = ["Tail", "Fillet", "Loin", "Shoulder", "Head"],
  accent = "#D85B2B",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;

  const sep = interpolate(frame, [10, 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const leadProg = interpolate(frame, [38, 72], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const titleIn = spring({ frame, fps, config: { damping: 18, stiffness: 115 } });

  // Build 5 anatomical slices of a stylized right-facing monochrome salmon
  const segW = [180, 175, 195, 185, 220];
  const gap = 36 * sep * u;
  const totalW = segW.reduce((a, b) => a + b * u, 0) + gap * 4;
  const startX = (width - totalW) / 2;
  const cy = height * 0.52;

  const segHeights = [140, 210, 250, 235, 175];
  const positions: { x: number; w: number; h: number }[] = [];
  let cursor = startX;
  for (let i = 0; i < 5; i++) {
    positions.push({ x: cursor, w: segW[i] * u, h: segHeights[i] * u });
    cursor += segW[i] * u + gap;
  }

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 48%, #F6F3EB 35%, #E7E2D6 100%)",
        overflow: "hidden",
        fontFamily: FONT_SANS,
      }}
    >
      {/* Top-left bold editorial title */}
      <div
        style={{
          position: "absolute",
          top: 90 * u,
          left: 110 * u,
          fontSize: 72 * u,
          fontWeight: 800,
          letterSpacing: -1.6 * u,
          color: "#242320",
          opacity: titleIn,
        }}
      >
        {title}
      </div>

      {/* 5 monochrome sliced sections with persimmon-orange cross-sections */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {positions.map((p, i) => {
          const isTail = i === 0;
          const isHead = i === 4;
          const up = i % 2 === 0; // Tail, Loin, Head point UP; Fillet, Shoulder point DOWN
          const ly = up ? cy - p.h * 0.92 - 70 * u : cy + p.h * 0.92 + 70 * u;
          const ax = p.x + p.w * 0.5;
          const tipY = up ? cy - p.h * 0.42 : cy + p.h * 0.42;
          const curY = tipY + (ly - tipY) * leadProg;
          const tilt = isTail ? -4.5 * sep : 0;

          return (
            <g key={i} transform={`rotate(${tilt} ${ax} ${cy})`}>
              {/* Soft contact shadow */}
              <ellipse cx={ax} cy={cy + p.h * 0.62} rx={p.w * 0.42} ry={14 * u} fill="rgba(28,24,18,0.12)" />

              {/* Body segment shape */}
              {isTail ? (
                <polygon
                  points={`${p.x},${cy - p.h * 0.68} ${p.x + p.w},${cy - p.h * 0.34} ${p.x + p.w},${cy + p.h * 0.34} ${p.x},${cy + p.h * 0.68} ${p.x + p.w * 0.28},${cy}`}
                  fill="url(#zhFishGrad)"
                  stroke="#1E1D1A"
                  strokeWidth={2.5 * u}
                />
              ) : isHead ? (
                <path
                  d={`M ${p.x} ${cy - p.h * 0.46} Q ${p.x + p.w * 0.72} ${cy - p.h * 0.42} ${p.x + p.w} ${cy} Q ${p.x + p.w * 0.72} ${cy + p.h * 0.42} ${p.x} ${cy + p.h * 0.46} Z`}
                  fill="url(#zhFishGrad)"
                  stroke="#1E1D1A"
                  strokeWidth={2.5 * u}
                />
              ) : (
                <rect
                  x={p.x}
                  y={cy - p.h * 0.46}
                  width={p.w}
                  height={p.h * 0.92}
                  rx={16 * u}
                  fill="url(#zhFishGrad)"
                  stroke="#1E1D1A"
                  strokeWidth={2.5 * u}
                />
              )}

              {/* Eye detail on Head segment */}
              {isHead ? (
                <>
                  <circle cx={p.x + p.w * 0.68} cy={cy - p.h * 0.12} r={14 * u} fill="#F2EFE6" stroke="#1E1D1A" strokeWidth={2.5 * u} />
                  <circle cx={p.x + p.w * 0.70} cy={cy - p.h * 0.12} r={7 * u} fill="#141414" />
                </>
              ) : null}

              {/* Flat persimmon-orange cross-section cut face with pale ivory bone core */}
              {i < 4 && sep > 0.08 ? (
                <g opacity={clamp(sep * 1.4)}>
                  <ellipse
                    cx={p.x + p.w}
                    cy={cy}
                    rx={18 * u * sep}
                    ry={p.h * 0.43}
                    fill={accent}
                    stroke="#8F3414"
                    strokeWidth={2 * u}
                  />
                  <ellipse cx={p.x + p.w} cy={cy} rx={6 * u * sep} ry={18 * u} fill="#F0D9C8" />
                </g>
              ) : null}

              {/* Alternating vertical hairline leader line + dot + label */}
              {leadProg > 0.05 ? (
                <g>
                  <circle cx={ax} cy={tipY} r={6 * u} fill="#242320" />
                  <line x1={ax} y1={tipY} x2={ax} y2={curY} stroke="#242320" strokeWidth={2 * u} />
                  {leadProg > 0.72 ? (
                    <text
                      x={ax}
                      y={up ? ly - 18 * u : ly + 36 * u}
                      textAnchor="middle"
                      fill="#242320"
                      fontSize={30 * u}
                      fontWeight="600"
                      opacity={interpolate(leadProg, [0.72, 1], [0, 1])}
                    >
                      {labels[i] || ""}
                    </text>
                  ) : null}
                </g>
              ) : null}
            </g>
          );
        })}

        <defs>
          <linearGradient id="zhFishGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2A2A28" />
            <stop offset="48%" stopColor="#7C7C78" />
            <stop offset="100%" stopColor="#DCDAD2" />
          </linearGradient>
        </defs>
      </svg>

      {/* Bottom wide-tracked uppercase footer */}
      <div
        style={{
          position: "absolute",
          bottom: 84 * u,
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 24 * u,
          fontWeight: 700,
          letterSpacing: 6 * u,
          color: "#242320",
          opacity: interpolate(leadProg, [0.5, 1], [0, 0.9], { extrapolateLeft: "clamp" }),
        }}
      >
        {footer}
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 6. pro_zh_two_careers — "Two Careers" (zanehoyer.com/#/banking/10)
// Warm bone-paper ruled Cartesian grid (2015–2025, 1,100–2,100), dual coral
// (#D84B3A) vs teal (#0F7380) line series with sharp rectangular endpoint
// tickets, and two monochrome cutout/silhouette commuters with coral/teal
// vertical-oval face masks & damped briefcase swings.
// -----------------------------------------------------------------------------
export const ProZhTwoCareers: React.FC<{
  title?: string;
  subtitle?: string;
  years?: string[];
  seriesA?: number[];
  seriesB?: number[];
  colorA?: string;
  colorB?: string;
  leftCutout?: string;
  rightCutout?: string;
}> = ({
  title = "Annual hours worked",
  subtitle = "/ Example data",
  years = ["2015", "2016", "2017", "2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025"],
  seriesA = [2040, 1962, 1978, 1844, 1834, 1768, 1651, 1610, 1520, 1490, 1400],
  seriesB = [1920, 1880, 1770, 1736, 1640, 1580, 1610, 1470, 1410, 1315, 1210],
  colorA = "#D84B3A",
  colorB = "#0F7380",
  leftCutout,
  rightCutout,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isLand = width > height;
  const u = Math.min(width, height) / 1080;

  const minY = 1100;
  const maxY = 2100;
  const padL = (isLand ? 130 : 88) * u;
  const padR = (isLand ? 130 : 88) * u;
  const plotT = (isLand ? 230 : 480) * u;
  const plotB = height - (isLand ? 130 : 420) * u;
  const plotW = width - padL - padR;
  const plotH = plotB - plotT;

  const nPts = Math.max(2, years.length);
  const xOf = (i: number) => padL + (i / (nPts - 1)) * plotW;
  const yOf = (v: number) => plotB - ((v - minY) / (maxY - minY)) * plotH;

  const drawProg = interpolate(frame, [6, 74], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });
  const startTicketIn = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const endTicketIn = spring({ frame: Math.max(0, frame - 60), fps, config: { damping: 15, stiffness: 125 } });
  const figInL = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 15, stiffness: 105 } });
  const figInR = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 15, stiffness: 105 } });
  const caseSwing = Math.sin(Math.max(0, frame - 22) * 0.22) * Math.exp(-Math.max(0, frame - 22) * 0.045) * 9;

  const slicePts = (arr: number[]) => {
    const idxMax = Math.max(1, Math.round(drawProg * (arr.length - 1)));
    return arr.slice(0, idxMax + 1).map((v, i) => [xOf(i), yOf(v)] as const);
  };
  const pA = slicePts(seriesA);
  const pB = slicePts(seriesB);
  const fmt = (v: number) => Math.round(v).toLocaleString("en-US");

  const leftUrl = leftCutout ? resolveMedia(leftCutout) : "";
  const rightUrl = rightCutout ? resolveMedia(rightCutout) : "";

  const figLX = xOf(2); // ~2017 column
  const figRX = xOf(8); // ~2023 column

  const renderCommuter = (
    cx: number,
    maskColor: string,
    slideFrom: number,
    prog: number,
    url: string,
    isWoman: boolean,
  ) => (
    <g
      transform={`translate(${cx + interpolate(prog, [0, 1], [slideFrom * u, 0])}, ${plotB})`}
      opacity={clamp(prog * 1.4)}
    >
      {/* Muted ground contact shadow */}
      <ellipse cx="0" cy={2 * u} rx={72 * u} ry={12 * u} fill="rgba(25,22,18,0.16)" />

      {url ? (
        <image
          href={url}
          x={-110 * u}
          y={-410 * u}
          width={220 * u}
          height={410 * u}
          preserveAspectRatio="xMidYMax meet"
          style={{ filter: "grayscale(1) contrast(1.18)" }}
        />
      ) : (
        /* Crisp archival mid-century monochrome commuter silhouette fallback */
        <g>
          {/* Legs & shoes */}
          <path d={`M ${-20 * u} ${-150 * u} L ${-34 * u} ${-4 * u} L ${-14 * u} ${-4 * u} L ${-2 * u} ${-130 * u} Z`} fill="#242422" />
          <path d={`M ${8 * u} ${-150 * u} L ${28 * u} ${-4 * u} L ${46 * u} ${-4 * u} L ${26 * u} ${-150 * u} Z`} fill="#191917" />
          {/* Coat / suit torso */}
          {isWoman ? (
            <path
              d={`M ${-38 * u} ${-315 * u} Q ${0} ${-332 * u} ${38 * u} ${-315 * u} L ${62 * u} ${-115 * u} L ${-58 * u} ${-115 * u} Z`}
              fill="#555551"
              stroke="#1A1A18"
              strokeWidth={2 * u}
            />
          ) : (
            <path
              d={`M ${-48 * u} ${-325 * u} Q ${0} ${-342 * u} ${48 * u} ${-325 * u} L ${42 * u} ${-142 * u} L ${-42 * u} ${-142 * u} Z`}
              fill="#3F3F3C"
              stroke="#1A1A18"
              strokeWidth={2 * u}
            />
          )}
          {/* Head shape */}
          <ellipse cx={0} cy={-368 * u} rx={30 * u} ry={39 * u} fill="#262624" />
          {/* Pivoted leather briefcase swinging with damped inertia */}
          <g transform={`translate(${isWoman ? -54 * u : 46 * u}, ${-182 * u}) rotate(${isWoman ? caseSwing : -caseSwing})`}>
            <rect x={-14 * u} y={-8 * u} width={28 * u} height={14 * u} rx={4 * u} fill="none" stroke="#181816" strokeWidth={4 * u} />
            <rect x={-36 * u} y={4 * u} width={72 * u} height={50 * u} rx={6 * u} fill="#181816" />
          </g>
        </g>
      )}

      {/* Opaque vertical-oval face mask registering commuter to series color */}
      <ellipse
        cx={0}
        cy={-368 * u}
        rx={25 * u}
        ry={34 * u}
        fill={maskColor}
      />
    </g>
  );

  const ticketW = 104 * u;
  const ticketH = 42 * u;

  return (
    <AbsoluteFill
      style={{
        background: "#F5F1E8",
        overflow: "hidden",
        fontFamily: FONT_SANS,
      }}
    >
      {/* Top header row: bold title + muted "/ Example data" on same baseline */}
      <div
        style={{
          position: "absolute",
          top: (isLand ? 82 : 240) * u,
          left: padL,
          right: padR,
          display: "flex",
          alignItems: "baseline",
          gap: 36 * u,
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            fontSize: (isLand ? 68 : 60) * u,
            fontWeight: 700,
            letterSpacing: -1.8 * u,
            color: "#1E1E1E",
            lineHeight: 1,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: (isLand ? 38 : 34) * u,
            fontWeight: 400,
            color: "#6B6760",
            letterSpacing: -0.4 * u,
          }}
        >
          {subtitle}
        </div>
      </div>

      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {/* Horizontal ruled gridlines (1,100 to 2,100 in 200-unit steps) */}
        {[1100, 1300, 1500, 1700, 1900, 2100].map((v) => (
          <line
            key={v}
            x1={padL}
            y1={yOf(v)}
            x2={padL + plotW * clamp(drawProg * 1.15)}
            y2={yOf(v)}
            stroke="#DCD7CD"
            strokeWidth={1.6 * u}
          />
        ))}

        {/* 11 Vertical year gridlines & labels every 2 years */}
        {years.map((yr, i) => {
          const x = xOf(i);
          return (
            <g key={yr}>
              <line x1={x} y1={plotT} x2={x} y2={plotB} stroke="#DCD7CD" strokeWidth={1.4 * u} />
              {i % 2 === 0 ? (
                <text
                  x={x}
                  y={plotB + 44 * u}
                  textAnchor="middle"
                  fill="#1E1E1E"
                  fontSize={24 * u}
                  fontWeight="500"
                >
                  {yr}
                </text>
              ) : null}
            </g>
          );
        })}

        {/* Dual series curves (coral upper + teal lower) */}
        <polyline
          points={pA.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}
          fill="none"
          stroke={colorA}
          strokeWidth={5.2 * u}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {pA.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={6.5 * u} fill={colorA} />
        ))}

        <polyline
          points={pB.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}
          fill="none"
          stroke={colorB}
          strokeWidth={5.2 * u}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {pB.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={6.5 * u} fill={colorB} />
        ))}

        {/* Foreground monochrome commuter cutouts with coral/teal face masks */}
        {renderCommuter(figLX, colorA, -180, figInL, leftUrl, true)}
        {renderCommuter(figRX, colorB, 180, figInR, rightUrl, false)}

        {/* Sharp rectangular start endpoint tickets (2015) */}
        <g opacity={startTicketIn}>
          <rect
            x={xOf(0) - 8 * u}
            y={yOf(seriesA[0]) - ticketH - 14 * u}
            width={ticketW}
            height={ticketH}
            fill={colorA}
          />
          <text
            x={xOf(0) - 8 * u + ticketW / 2}
            y={yOf(seriesA[0]) - 26 * u}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={24 * u}
            fontWeight="600"
          >
            {fmt(seriesA[0])}
          </text>

          <rect
            x={xOf(0) - 8 * u}
            y={yOf(seriesB[0]) + 14 * u}
            width={ticketW}
            height={ticketH}
            fill={colorB}
          />
          <text
            x={xOf(0) - 8 * u + ticketW / 2}
            y={yOf(seriesB[0]) + 43 * u}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={24 * u}
            fontWeight="600"
          >
            {fmt(seriesB[0])}
          </text>
        </g>

        {/* Sharp rectangular end endpoint tickets (2025) */}
        {drawProg > 0.85 ? (
          <g opacity={endTicketIn}>
            <rect
              x={xOf(nPts - 1) - ticketW + 8 * u}
              y={yOf(seriesA[seriesA.length - 1]) - ticketH - 14 * u}
              width={ticketW}
              height={ticketH}
              fill={colorA}
            />
            <text
              x={xOf(nPts - 1) - ticketW / 2 + 8 * u}
              y={yOf(seriesA[seriesA.length - 1]) - 26 * u}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize={24 * u}
              fontWeight="600"
            >
              {fmt(seriesA[seriesA.length - 1])}
            </text>

            <rect
              x={xOf(nPts - 1) - ticketW + 8 * u}
              y={yOf(seriesB[seriesB.length - 1]) + 14 * u}
              width={ticketW}
              height={ticketH}
              fill={colorB}
            />
            <text
              x={xOf(nPts - 1) - ticketW / 2 + 8 * u}
              y={yOf(seriesB[seriesB.length - 1]) + 43 * u}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize={24 * u}
              fontWeight="600"
            >
              {fmt(seriesB[seriesB.length - 1])}
            </text>
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

const wrap = (C: React.FC<any>): React.FC<any> => (raw) => <C {...(raw?.props ?? raw)} />;

export const ZANE_HOYER_STYLES: Record<string, React.FC<any>> = {
  pro_zh_desk_collage: wrap(ProZhDeskCollage),
  pro_zh_split_portrait: wrap(ProZhSplitPortrait),
  pro_zh_dual_chart: wrap(ProZhDualChart),
  pro_zh_torn_clipping: wrap(ProZhTornClipping),
  pro_zh_sliced_diagram: wrap(ProZhSlicedDiagram),
  pro_zh_two_careers: wrap(ProZhTwoCareers),
};
