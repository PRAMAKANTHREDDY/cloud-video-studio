import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const FONT_SANS = "'Inter', 'Helvetica Neue', Arial, sans-serif";
const FONT_COND = "'Bebas Neue', 'Anton', 'Impact', 'Inter', sans-serif";
const FONT_SERIF = "'Instrument Serif', 'Playfair Display', Georgia, 'Times New Roman', serif";

const EASE_OUT = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

const resolveMedia = (src?: string): string => {
  if (!src) return "";
  if (/^(https?:|data:|\/)/i.test(src)) return src;
  return staticFile(src.replace(/^assets\//i, ""));
};

// -----------------------------------------------------------------------------
// 1. pro_zh_desk_collage — "The Birth of Banking" (Photoreal overhead desk plate)
// -----------------------------------------------------------------------------
export const ProZhDeskCollage: React.FC<{
  titlePrefix?: string;
  stripTitle?: string;
  bottomStrip?: string;
  plate?: string;
}> = ({
  titlePrefix = "THE BIRTH OF",
  stripTitle = "BANKING",
  bottomStrip = "DEPOSITS  •  LOANS  •  CREDIT",
  plate = "assets/zanehoyer/zh_banking_desk.jpg",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;

  const camScale = interpolate(frame, [0, 90], [1.08, 1.0], { extrapolateRight: "clamp", easing: EASE_OUT });
  const titleMask = interpolate(frame, [10, 36], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const stripIn = spring({ frame: Math.max(0, frame - 22), fps, config: { damping: 14, stiffness: 130 } });
  const under = interpolate(frame, [26, 48], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const botIn = spring({ frame: Math.max(0, frame - 38), fps, config: { damping: 15, stiffness: 120 } });
  const botMask = interpolate(frame, [44, 68], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });

  const coinStarts = [30, 38, 46, 54];
  const coins = [
    { right: 112, top: 210, size: 90, rot: -14 },
    { right: 64, top: 360, size: 84, rot: 16 },
    { right: 128, top: 515, size: 94, rot: -9 },
    { right: 78, top: 680, size: 86, rot: 22 },
  ];

  return (
    <AbsoluteFill style={{ background: "#EFE5CE", overflow: "hidden", fontFamily: FONT_SANS }}>
      <AbsoluteFill style={{ transform: `scale(${camScale})`, transformOrigin: "50% 48%" }}>
        {/* REAL photoreal overhead flat-lay desk photograph */}
        <Img
          src={resolveMedia(plate)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />

        {/* Soft directional desk vignette */}
        <AbsoluteFill
          style={{
            background: "radial-gradient(ellipse at 50% 50%, transparent 52%, rgba(56,42,24,0.22) 100%)",
          }}
        />

        {/* 4 staggered metallic antique gold coins dropping with bounce */}
        {coins.map((c, idx) => {
          const cf = Math.max(0, frame - coinStarts[idx]);
          if (cf <= 0) return null;
          const drop = spring({ frame: cf, fps, config: { damping: 10, stiffness: 155, mass: 0.9 } });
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
                background:
                  "radial-gradient(circle at 30% 26%, #FFF1B8 0%, #D9AA4C 40%, #9E7124 84%, #614212 100%)",
                border: `${4 * u}px solid #6E4C16`,
                boxShadow: "0 16px 32px rgba(24,14,4,0.48), inset 0 2px 6px rgba(255,248,210,0.7)",
                transform: `translateY(${interpolate(drop, [0, 1], [-180 * u, 0])}px) rotate(${c.rot + interpolate(drop, [0, 1], [110, 0])}deg) scale(${interpolate(drop, [0, 1], [1.26, 1])})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT_SERIF,
                fontSize: c.size * 0.44 * u,
                fontWeight: 700,
                color: "#5C3E10",
              }}
            >
              £
            </div>
          );
        })}

        {/* Top brush title + crooked yellow paper tape strip */}
        <div
          style={{
            position: "absolute",
            top: 56 * u,
            left: 0,
            right: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 28 * u,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: FONT_COND,
                fontSize: 96 * u,
                letterSpacing: 3 * u,
                color: "#1B1713",
                clipPath: `inset(0 ${100 - titleMask}% 0 0)`,
                lineHeight: 0.94,
                textShadow: "0 2px 8px rgba(255,248,230,0.45)",
              }}
            >
              {titlePrefix}
            </div>
            <div style={{ height: 6 * u, background: "#1B1713", width: `${under}%`, marginTop: 4 * u, transform: "rotate(-0.8deg)" }} />
            <div style={{ height: 4 * u, background: "#1B1713", width: `${under * 0.92}%`, marginLeft: "auto", marginTop: 4 * u, transform: "rotate(0.7deg)" }} />
          </div>

          <div
            style={{
              background: "linear-gradient(175deg, #F4DC3B 0%, #E5C922 100%)",
              padding: `${12 * u}px ${38 * u}px`,
              fontFamily: FONT_COND,
              fontSize: 104 * u,
              letterSpacing: 4 * u,
              color: "#1B1713",
              lineHeight: 0.92,
              boxShadow: "0 14px 28px rgba(28,18,6,0.32)",
              transform: `rotate(2.4deg) scale(${stripIn})`,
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
            bottom: 58 * u,
            left: "50%",
            transform: `translateX(-50%) rotate(-1.3deg) translateY(${interpolate(botIn, [0, 1], [100 * u, 0])}px)`,
            opacity: botIn,
            background: "linear-gradient(178deg, #F4DC3B 0%, #E5C922 100%)",
            padding: `${14 * u}px ${50 * u}px`,
            boxShadow: "0 16px 32px rgba(28,18,6,0.34)",
          }}
        >
          <div
            style={{
              fontFamily: FONT_COND,
              fontSize: 48 * u,
              letterSpacing: 5 * u,
              color: "#1B1713",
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
// 5. pro_zh_sliced_diagram — "The Catch" (Photoreal sliced salmon studio plate)
// -----------------------------------------------------------------------------
export const ProZhSlicedDiagram: React.FC<{
  title?: string;
  footer?: string;
  labels?: string[];
  plate?: string;
}> = ({
  title = "The catch",
  footer = "FROM HEAD TO TAIL",
  labels = ["Tail", "Fillet", "Loin", "Shoulder", "Head"],
  plate = "assets/zanehoyer/zh_salmon_sliced.jpg",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;

  const zoom = interpolate(frame, [0, 90], [1.06, 1.0], { extrapolateRight: "clamp", easing: EASE_OUT });
  const titleIn = spring({ frame, fps, config: { damping: 18, stiffness: 115 } });
  const leadProg = interpolate(frame, [18, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });

  // Exact anchor positions aligned onto the 5 photographed salmon segments (1920x1080)
  const anchors = [
    { x: 255, yTop: 430, yEnd: 290, up: true },   // Tail
    { x: 525, yTop: 650, yEnd: 790, up: false },  // Fillet
    { x: 960, yTop: 345, yEnd: 215, up: true },   // Loin
    { x: 1245, yTop: 685, yEnd: 825, up: false }, // Shoulder
    { x: 1555, yTop: 415, yEnd: 270, up: true },  // Head
  ];

  return (
    <AbsoluteFill style={{ background: "#F2EFE6", overflow: "hidden", fontFamily: FONT_SANS }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 50%" }}>
        {/* REAL photoreal sliced monochrome salmon studio photograph */}
        <Img
          src={resolveMedia(plate)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />

        {/* Animated crisp vertical hairline leaders & labels */}
        <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          {anchors.map((a, i) => {
            const curY = a.yTop + (a.yEnd - a.yTop) * leadProg;
            return (
              <g key={i} opacity={clamp(leadProg * 1.4)}>
                <circle cx={a.x} cy={a.yTop} r="6.5" fill="#242320" />
                <line x1={a.x} y1={a.yTop} x2={a.x} y2={curY} stroke="#242320" strokeWidth="2.4" />
                {leadProg > 0.65 ? (
                  <text
                    x={a.x}
                    y={a.up ? a.yEnd - 22 : a.yEnd + 42}
                    textAnchor="middle"
                    fill="#242320"
                    fontSize="36"
                    fontWeight="500"
                    opacity={interpolate(leadProg, [0.65, 1], [0, 1])}
                  >
                    {labels[i] || ""}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          top: 78 * u,
          left: 112 * u,
          fontSize: 74 * u,
          fontWeight: 700,
          letterSpacing: -1.6 * u,
          color: "#22211E",
          opacity: titleIn,
        }}
      >
        {title}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 72 * u,
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 26 * u,
          fontWeight: 600,
          letterSpacing: 7 * u,
          color: "#22211E",
          opacity: interpolate(leadProg, [0.4, 1], [0, 0.88], { extrapolateLeft: "clamp" }),
        }}
      >
        {footer}
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 6. pro_zh_two_careers — "Two Careers" (Real rembg vintage commuter cutouts!)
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
  leftCutout = "assets/zanehoyer/zh_commuter_woman_cut.png",
  rightCutout = "assets/zanehoyer/zh_commuter_man_cut.png",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isLand = width > height;
  const u = Math.min(width, height) / 1080;

  const minY = 1100;
  const maxY = 2100;
  const padL = (isLand ? 130 : 88) * u;
  const padR = (isLand ? 130 : 88) * u;
  const plotT = (isLand ? 210 : 480) * u;
  const plotB = height - (isLand ? 120 : 420) * u;
  const plotW = width - padL - padR;
  const plotH = plotB - plotT;

  const nPts = Math.max(2, years.length);
  const xOf = (i: number) => padL + (i / (nPts - 1)) * plotW;
  const yOf = (v: number) => plotB - ((v - minY) / (maxY - minY)) * plotH;

  const drawProg = interpolate(frame, [4, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const startTicketIn = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const endTicketIn = spring({ frame: Math.max(0, frame - 48), fps, config: { damping: 15, stiffness: 125 } });
  const figL = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 15, stiffness: 105 } });
  const figR = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 15, stiffness: 105 } });

  const slicePts = (arr: number[]) => {
    const idxMax = Math.max(1, Math.round(drawProg * (arr.length - 1)));
    return arr.slice(0, idxMax + 1).map((v, i) => [xOf(i), yOf(v)] as const);
  };
  const pA = slicePts(seriesA);
  const pB = slicePts(seriesB);
  const fmt = (v: number) => Math.round(v).toLocaleString("en-US");

  const ticketW = 128 * u;
  const ticketH = 52 * u;

  return (
    <AbsoluteFill style={{ background: "#F5F1E8", overflow: "hidden", fontFamily: FONT_SANS }}>
      {/* Header row */}
      <div
        style={{
          position: "absolute",
          top: (isLand ? 70 : 240) * u,
          left: padL,
          right: padR,
          display: "flex",
          alignItems: "baseline",
          gap: 38 * u,
        }}
      >
        <div style={{ fontSize: (isLand ? 74 : 60) * u, fontWeight: 700, letterSpacing: -2 * u, color: "#1E1E1E" }}>
          {title}
        </div>
        <div style={{ fontSize: (isLand ? 40 : 34) * u, fontWeight: 400, color: "#6B6760" }}>{subtitle}</div>
      </div>

      {/* Ruled Cartesian grid + Dual curves */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {[1100, 1300, 1500, 1700, 1900, 2100].map((v) => (
          <line key={v} x1={padL} y1={yOf(v)} x2={padL + plotW} y2={yOf(v)} stroke="#DCD7CD" strokeWidth={1.6 * u} />
        ))}
        {years.map((yr, i) => {
          const x = xOf(i);
          return (
            <g key={yr}>
              <line x1={x} y1={plotT} x2={x} y2={plotB} stroke="#DCD7CD" strokeWidth={1.4 * u} />
              {i % 2 === 0 ? (
                <text x={x} y={plotB + 48 * u} textAnchor="middle" fill="#1E1E1E" fontSize={26 * u} fontWeight="600">
                  {yr}
                </text>
              ) : null}
            </g>
          );
        })}

        <polyline points={pA.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")} fill="none" stroke={colorA} strokeWidth={6 * u} strokeLinejoin="round" />
        {pA.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6.5 * u} fill={colorA} />)}

        <polyline points={pB.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")} fill="none" stroke={colorB} strokeWidth={6 * u} strokeLinejoin="round" />
        {pB.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6.5 * u} fill={colorB} />)}

        {/* Start endpoint tickets (2015) */}
        <g opacity={startTicketIn}>
          <rect x={xOf(0) - 24 * u} y={yOf(seriesA[0]) - ticketH - 18 * u} width={ticketW} height={ticketH} fill={colorA} />
          <text x={xOf(0) - 24 * u + ticketW / 2} y={yOf(seriesA[0]) - 34 * u} textAnchor="middle" fill="#FFFFFF" fontSize={28 * u} fontWeight="600">{fmt(seriesA[0])}</text>
          <rect x={xOf(0) - 24 * u} y={yOf(seriesB[0]) + 18 * u} width={ticketW} height={ticketH} fill={colorB} />
          <text x={xOf(0) - 24 * u + ticketW / 2} y={yOf(seriesB[0]) + 54 * u} textAnchor="middle" fill="#FFFFFF" fontSize={28 * u} fontWeight="600">{fmt(seriesB[0])}</text>
        </g>

        {/* End endpoint tickets (2025) */}
        {drawProg > 0.8 ? (
          <g opacity={endTicketIn}>
            <rect x={xOf(nPts - 1) - ticketW + 24 * u} y={yOf(seriesA[seriesA.length - 1]) - ticketH - 18 * u} width={ticketW} height={ticketH} fill={colorA} />
            <text x={xOf(nPts - 1) - ticketW / 2 + 24 * u} y={yOf(seriesA[seriesA.length - 1]) - 34 * u} textAnchor="middle" fill="#FFFFFF" fontSize={28 * u} fontWeight="600">{fmt(seriesA[seriesA.length - 1])}</text>
            <rect x={xOf(nPts - 1) - ticketW + 24 * u} y={yOf(seriesB[seriesB.length - 1]) + 18 * u} width={ticketW} height={ticketH} fill={colorB} />
            <text x={xOf(nPts - 1) - ticketW / 2 + 24 * u} y={yOf(seriesB[seriesB.length - 1]) + 54 * u} textAnchor="middle" fill="#FFFFFF" fontSize={28 * u} fontWeight="600">{fmt(seriesB[seriesB.length - 1])}</text>
          </g>
        ) : null}
      </svg>

      {/* REAL rembg photographic commuter cutouts with soft ground shadow + coral/teal oval face mask */}
      <div
        style={{
          position: "absolute",
          left: xOf(2) - 180 * u,
          bottom: height - plotB - 4 * u,
          height: 620 * u,
          transform: `translateX(${interpolate(figL, [0, 1], [-140 * u, 0])}px)`,
          opacity: figL,
        }}
      >
        <Img
          src={resolveMedia(leftCutout)}
          style={{ height: "100%", width: "auto", filter: "drop-shadow(12px 16px 20px rgba(30,24,18,0.22))" }}
        />
        <div
          style={{
            position: "absolute",
            left: "44%",
            top: "5.5%",
            width: 58 * u,
            height: 76 * u,
            borderRadius: "50%",
            background: colorA,
            transform: "translateX(-50%)",
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: xOf(8) - 210 * u,
          bottom: height - plotB - 4 * u,
          height: 690 * u,
          transform: `translateX(${interpolate(figR, [0, 1], [140 * u, 0])}px)`,
          opacity: figR,
        }}
      >
        <Img
          src={resolveMedia(rightCutout)}
          style={{ height: "100%", width: "auto", filter: "drop-shadow(12px 16px 20px rgba(30,24,18,0.22))" }}
        />
        <div
          style={{
            position: "absolute",
            left: "43%",
            top: "4.5%",
            width: 60 * u,
            height: 82 * u,
            borderRadius: "50%",
            background: colorB,
            transform: "translateX(-50%)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

// Keep the existing editorial dual-chart & torn clipping templates (already crisp & data-driven)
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
  focusMonthIndex = 6,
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
  const pts = (arr: number[], prog: number) => arr.slice(0, Math.max(1, Math.round(prog * (arr.length - 1))) + 1).map((v, i) => [xOf(i), yOf(v)] as const);
  const pA = pts(seriesA, drawA);
  const pB = pts(seriesB, drawB);
  const fx = xOf(focusMonthIndex);
  const fyA = yOf(seriesA[focusMonthIndex] ?? 0);
  const fyB = yOf(seriesB[focusMonthIndex] ?? 0);
  const bandW = plotW / 11;

  return (
    <AbsoluteFill style={{ background: "#F7F4EC", overflow: "hidden", fontFamily: FONT_SANS }}>
      <div style={{ position: "absolute", top: (isLand ? 82 : 240) * u, left: padL, right: (isLand ? 120 : 80) * u, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: (isLand ? 68 : 62) * u, fontWeight: 800, letterSpacing: -1.5 * u, lineHeight: 1.06 }}>
            <span style={{ color: "#1E293B" }}>{titlePrefix}</span>
            <span style={{ color: "#D66033" }}>{titleAccent}</span>
          </div>
          <div style={{ fontSize: 30 * u, color: "#5B5E63", marginTop: 12 * u }}>{subtitle}</div>
        </div>
        {isLand ? <div style={{ fontSize: 24 * u, fontStyle: "italic", color: "#5B5E63", marginTop: 18 * u }}>{note}</div> : null}
      </div>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {frame >= 44 ? <rect x={xOf(bandSlide) - bandW * 0.45} y={plotT} width={bandW * 0.9} height={plotH} fill="rgba(214,96,51,0.12)" rx={6 * u} /> : null}
        {[0, 30, 60, 90, 120].map((tick) => (
          <g key={tick}>
            <line x1={padL} y1={yOf(tick)} x2={padL + plotW} y2={yOf(tick)} stroke="#E2DDD2" strokeWidth={1.6 * u} />
            <text x={padL - 20 * u} y={yOf(tick) + 8 * u} textAnchor="end" fill="#5B5E63" fontSize={24 * u} fontWeight="600">{unitPrefix}{tick}</text>
          </g>
        ))}
        {months.map((m, i) => (
          <text key={m} x={xOf(i)} y={plotB + 42 * u} textAnchor="middle" fill={i === focusMonthIndex && frame > 66 ? "#D66033" : "#5B5E63"} fontSize={23 * u} fontWeight={i === focusMonthIndex && frame > 66 ? "800" : "600"}>{m}</text>
        ))}
        {frame > 60 ? <line x1={fx} y1={fyA} x2={fx} y2={fyB} stroke="#1E293B" strokeWidth={2.5 * u} strokeDasharray={`${7 * u} ${6 * u}`} /> : null}
        <polyline points={pA.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")} fill="none" stroke="#1E293B" strokeWidth={5 * u} strokeLinecap="round" />
        {pA.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5.5 * u} fill="#1E293B" />)}
        <polyline points={pB.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")} fill="none" stroke="#D66033" strokeWidth={5 * u} strokeLinecap="round" />
        {pB.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5.5 * u} fill="#D66033" />)}
        {drawA > 0.92 ? <text x={xOf(11) + 20 * u} y={yOf(seriesA[11]) + 8 * u} fill="#1E293B" fontSize={26 * u} fontWeight="700">{seriesALabel}</text> : null}
        {drawB > 0.92 ? <text x={xOf(11) + 20 * u} y={yOf(seriesB[11]) + 8 * u} fill="#D66033" fontSize={26 * u} fontWeight="700">{seriesBLabel}</text> : null}
      </svg>
      {frame > 66 ? (
        <div style={{ position: "absolute", left: fx, top: (fyA + fyB) / 2, transform: `translate(-50%, -50%) scale(${pillIn})`, background: "#1E293B", color: "#FFFFFF", fontSize: 28 * u, fontWeight: 700, padding: `${12 * u}px ${26 * u}px`, borderRadius: 999, boxShadow: "0 12px 26px rgba(30,41,59,0.28)" }}>
          {deltaBadge}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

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
  const markerProg = interpolate(frame, [38, 66], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const idx = highlight ? headline.toLowerCase().indexOf(highlight.toLowerCase()) : -1;
  const before = idx >= 0 ? headline.slice(0, idx) : headline;
  const match = idx >= 0 ? headline.slice(idx, idx + highlight.length) : "";
  const after = idx >= 0 ? headline.slice(idx + highlight.length) : "";

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 48%, #9C9C98 0%, #777773 70%, #5B5B57 100%)", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: "104%", height: isLand ? "82%" : "58%", background: "#ECECE6", clipPath: "polygon(0 4%, 7% 2%, 14% 5%, 22% 1%, 31% 4%, 40% 2%, 49% 5%, 58% 2%, 67% 4%, 76% 1%, 85% 4%, 93% 2%, 100% 5%, 100% 95%, 92% 98%, 83% 95%, 74% 99%, 65% 96%, 56% 98%, 47% 95%, 38% 99%, 29% 96%, 20% 98%, 11% 95%, 4% 98%, 0 95%)", boxShadow: "0 34px 70px rgba(0,0,0,0.42)", transform: `scale(${zoom}) rotate(${interpolate(slideIn, [0, 1], [-4.5, -1.2])}deg)`, opacity: slideIn, padding: `${(isLand ? 110 : 120) * u}px ${(isLand ? 150 : 90) * u}px`, display: "flex", flexDirection: "column", justifyContent: "center", gap: 30 * u }}>
        <AbsoluteFill style={{ pointerEvents: "none", backgroundImage: "radial-gradient(#BFC0B8 1.6px, transparent 1.6px)", backgroundSize: `${34 * u}px ${34 * u}px`, opacity: 0.7 }} />
        <div style={{ position: "relative", fontFamily: FONT_SANS, fontSize: (isLand ? 68 : 64) * u, fontWeight: 900, letterSpacing: -2.2 * u, lineHeight: 1 }}>
          <span style={{ color: "#111111" }}>{brand}</span>
          <span style={{ color: "#575752", fontWeight: 600 }}>{section}</span>
        </div>
        <div style={{ position: "relative", fontFamily: FONT_SANS, fontWeight: 800, fontSize: (isLand ? 82 : 68) * u, lineHeight: 1.08, letterSpacing: -1.4 * u, color: "#111111", maxWidth: isLand ? "86%" : "100%" }}>
          {before}
          {match ? <span style={{ backgroundImage: "linear-gradient(90deg, #EEDD22 0%, #F4E642 75%, rgba(238,221,34,0.85) 100%)", backgroundRepeat: "no-repeat", backgroundSize: `${markerProg}% 86%`, backgroundPosition: "0 76%", padding: `0 ${6 * u}px` }}>{match}</span> : null}
          {after}
        </div>
        <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 40 * u }}>
          <div style={{ fontFamily: FONT_COND, fontSize: 32 * u, letterSpacing: 2.5 * u, color: "#22221F" }}>{date}</div>
          {isLand ? <div style={{ columnCount: 2, columnGap: 24 * u, maxWidth: 420 * u, fontFamily: FONT_SERIF, fontSize: 20 * u, lineHeight: 1.35, color: "#3A3A36", textAlign: "justify" }}>{bodyText}</div> : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ProZhSplitPortrait: React.FC<{
  nameTop?: string;
  nameBottom?: string;
  yearStart?: string;
  yearEnd?: string;
  media?: string;
}> = ({ nameTop = "Ada", nameBottom = "North", yearStart = "1908", yearEnd = "1972", media }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const portUrl = media ? resolveMedia(media) : "";
  const slide = interpolate(frame, [0, 32], [5.5, 0], { extrapolateRight: "clamp", easing: EASE_OUT });
  const lineProg = interpolate(frame, [26, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const dialProg = interpolate(frame, [34, 72], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const nameIn = spring({ frame: Math.max(0, frame - 52), fps, config: { damping: 16, stiffness: 115 } });
  const yearMask = interpolate(frame, [50, 76], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const circ = 2 * Math.PI * 195;

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 48%, #F8F3E8 35%, #E7DEC9 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: "52%", left: width * 0.08, right: width * 0.08, display: "flex", alignItems: "center", justifyContent: "space-between", transform: "translateY(-50%)" }}>
        <div style={{ width: width * 0.24 }}>
          <div style={{ fontFamily: FONT_SERIF, fontStyle: "italic", fontSize: 64 * u, letterSpacing: 10 * u, color: "#1E1E1E", clipPath: `inset(0 ${100 - yearMask}% 0 0)`, marginBottom: 8 * u }}>{yearStart}</div>
          <div style={{ height: 2.5 * u, width: `${lineProg * 100}%`, background: "#1E1E1E" }} />
          <div style={{ marginTop: 6 * u, borderTop: "2px dotted rgba(30,30,30,0.65)", width: `${lineProg * 100}%` }} />
        </div>
        <div style={{ width: width * 0.24, textAlign: "right" }}>
          <div style={{ fontFamily: FONT_SERIF, fontStyle: "italic", fontSize: 64 * u, letterSpacing: 10 * u, color: "#1E1E1E", clipPath: `inset(0 0 0 ${100 - yearMask}%)`, marginBottom: 8 * u }}>{yearEnd}</div>
          <div style={{ height: 2.5 * u, width: `${lineProg * 100}%`, marginLeft: "auto", background: "#1E1E1E" }} />
          <div style={{ marginTop: 6 * u, borderTop: "2px dotted rgba(30,30,30,0.65)", width: `${lineProg * 100}%`, marginLeft: "auto" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: "50%", top: "52%", width: 610 * u, height: 760 * u, transform: "translate(-50%, -50%)" }}>
        <div style={{ position: "absolute", inset: 0, clipPath: "polygon(0 0, 62% 0, 28% 100%, 0 100%)", overflow: "hidden" }}>
          {portUrl ? <Img src={portUrl} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 18%", filter: "grayscale(1) contrast(1.25)" }} /> : null}
        </div>
        <div style={{ position: "absolute", inset: 0, clipPath: "polygon(63.2% 0, 100% 0, 100% 100%, 29.2% 100%)", overflow: "hidden", transform: `translateX(${slide}%)`, background: "#26282E" }}>
          {portUrl ? <Img src={portUrl} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 18%", filter: "grayscale(1) contrast(1.18) brightness(0.72)" }} /> : null}
        </div>
        <svg viewBox="0 0 610 760" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
          <line x1={610 * 0.626} y1="0" x2={610 * 0.286} y2="760" stroke="#FFFFFF" strokeWidth="6" />
        </svg>
        <svg viewBox="0 0 440 440" style={{ position: "absolute", left: "50%", top: "64%", width: 390 * u, height: 390 * u, transform: "translate(-50%, -50%) rotate(-90deg)", pointerEvents: "none" }}>
          <circle cx="220" cy="220" r="195" fill="none" stroke="rgba(255,255,255,0.88)" strokeWidth="2.5" strokeDasharray={circ} strokeDashoffset={circ * (1 - dialProg)} />
        </svg>
        <div style={{ position: "absolute", left: "50%", top: "64%", transform: "translate(-50%, -50%)", opacity: nameIn, textAlign: "center", color: "#FFFFFF", textShadow: "0 4px 18px rgba(0,0,0,0.65)" }}>
          <div style={{ fontFamily: FONT_SERIF, fontStyle: "italic", fontSize: 66 * u, lineHeight: 0.96 }}>{nameTop}</div>
          <div style={{ fontFamily: FONT_SERIF, fontStyle: "italic", fontSize: 66 * u, lineHeight: 0.96 }}>{nameBottom}</div>
          <div style={{ height: 2 * u, width: 140 * u, background: "rgba(255,255,255,0.85)", margin: `${12 * u}px auto 0` }} />
        </div>
      </div>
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
