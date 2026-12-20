import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const FONT_SANS = "'Inter', 'Helvetica Neue', Arial, sans-serif";
const FONT_SERIF = "'Instrument Serif', 'Playfair Display', Georgia, 'Times New Roman', serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace";

const EASE_OUT = (t: number) => 1 - Math.pow(1 - t, 3);
const resolveMedia = (src?: string): string => {
  if (!src) return "";
  if (/^(https?:|data:|\/)/i.test(src)) return src;
  return staticFile(src.replace(/^assets\//i, ""));
};

// -----------------------------------------------------------------------------
// 1. pro_zha_split_flag_map — "Eastern Mediterranean" (Photoreal 3D relief plate)
// -----------------------------------------------------------------------------
export const ProZhaSplitFlagMap: React.FC<{
  countryLabel?: string;
  headline?: string;
  plate?: string;
  leftColors?: [string, string, string];
  rightColors?: [string, string, string];
}> = ({
  countryLabel = "SYRIA",
  headline = "NEW LEADERSHIP",
  plate = "assets/zanehoyer/zha_eastern_med.jpg",
  leftColors = ["#CE1126", "#FFFFFF", "#111111"],
  rightColors = ["#007A3D", "#FFFFFF", "#111111"],
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const zoom = interpolate(frame, [0, 60], [1.08, 1.0], { extrapolateRight: "clamp", easing: EASE_OUT });
  const pinDrop = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 11, stiffness: 135 } });
  const flagIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 15, stiffness: 120 } });
  const ripple = frame > 18 ? ((frame - 18) % 36) / 36 : 0;

  return (
    <AbsoluteFill style={{ background: "#04101B", overflow: "hidden", fontFamily: FONT_SANS }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "54% 48%" }}>
        <Img src={resolveMedia(plate)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 52% 48%, transparent 45%, rgba(4,16,27,0.42) 100%)" }} />

        <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          {ripple > 0 ? (
            <ellipse cx="1065" cy="495" rx={18 + ripple * 96} ry={8 + ripple * 40} fill="none" stroke="#F8F5EE" strokeWidth="2.8" opacity={1 - ripple} />
          ) : null}
          <text
            x="1065"
            y="602"
            textAnchor="middle"
            fill="#F8F5EE"
            fontSize="60"
            fontWeight="800"
            letterSpacing="18"
            opacity={pinDrop}
            style={{ textShadow: "0 4px 18px rgba(0,0,0,0.75)" }}
          >
            {countryLabel}
          </text>
          <g transform={`translate(1065, ${492 - interpolate(pinDrop, [0, 1], [190, 0])})`} opacity={pinDrop}>
            <path d="M 0 0 C -34 -42 -42 -78 -42 -96 A 42 42 0 1 1 42 -96 C 42 -78 34 -42 0 0 Z" fill="#D92638" stroke="#7A111C" strokeWidth="3" />
            <circle cx="0" cy="-96" r="17" fill="#09253B" stroke="#F0C75E" strokeWidth="5" />
          </g>
        </svg>
      </AbsoluteFill>

      {/* Top-center split flag panels + gold-ruled headline */}
      <div
        style={{
          position: "absolute",
          top: 52 * u,
          left: "50%",
          transform: `translateX(-50%) scale(${interpolate(flagIn, [0, 1], [0.88, 1])})`,
          opacity: flagIn,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14 * u,
        }}
      >
        <div style={{ position: "relative", width: 280 * u, height: 92 * u, borderRadius: 6 * u, overflow: "hidden", boxShadow: "0 18px 42px rgba(0,0,0,0.6)", border: "2px solid rgba(255,255,255,0.7)" }}>
          <div style={{ position: "absolute", inset: 0, clipPath: "polygon(0 0, 56% 0, 44% 100%, 0 100%)", display: "flex", flexDirection: "column" }}>
            {leftColors.map((c, i) => <div key={i} style={{ flex: 1, background: c }} />)}
          </div>
          <div style={{ position: "absolute", inset: 0, clipPath: "polygon(56% 0, 100% 0, 100% 100%, 44% 100%)", display: "flex", flexDirection: "column" }}>
            {rightColors.map((c, i) => <div key={i} style={{ flex: 1, background: c }} />)}
          </div>
          <svg viewBox="0 0 280 92" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <line x1={280 * 0.56} y1="0" x2={280 * 0.44} y2="92" stroke="#F0C75E" strokeWidth="4" />
          </svg>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20 * u }}>
          <div style={{ width: 64 * u, height: 2.5 * u, background: "#F0C75E" }} />
          <div style={{ color: "#FFFFFF", fontSize: 28 * u, fontWeight: 800, letterSpacing: 6 * u, textShadow: "0 3px 12px rgba(0,0,0,0.7)" }}>{headline}</div>
          <div style={{ width: 64 * u, height: 2.5 * u, background: "#F0C75E" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 2. pro_zha_night_outline — "Iceland After Dark" (Photoreal night relief plate)
// -----------------------------------------------------------------------------
export const ProZhaNightOutline: React.FC<{ plate?: string }> = ({
  plate = "assets/zanehoyer/zha_iceland_dark.jpg",
}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 60], [1.08, 1.0], { extrapolateRight: "clamp", easing: EASE_OUT });
  const sheen = interpolate(frame, [0, 60], [-30, 130], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "#010307", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 50%" }}>
        <Img src={resolveMedia(plate)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          mixBlendMode: "screen",
          background: `linear-gradient(120deg, transparent ${sheen - 16}%, rgba(103,232,249,0.18) ${sheen}%, transparent ${sheen + 16}%)`,
        }}
      />
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 3. pro_zha_signal_lock — "Signal Acquired" (Photoreal harbour surveillance plate)
// -----------------------------------------------------------------------------
export const ProZhaSignalLock: React.FC<{
  line1?: string;
  line2?: string;
  camLabel?: string;
  plate?: string;
}> = ({
  line1 = "SIGNAL",
  line2 = "ACQUIRED",
  camLabel = "CAM 04",
  plate = "assets/zanehoyer/zha_harbour_aerial.jpg",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const lock = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 12, stiffness: 120 } });
  const rot = interpolate(lock, [0, 1], [32, 0]);
  const scale = interpolate(lock, [0, 1], [1.65, 1]);
  const tabIn = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 130 } });

  return (
    <AbsoluteFill style={{ background: "#07090B", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", perspective: 1400 * u, fontFamily: FONT_SANS }}>
      <div style={{ position: "relative", width: "92%", height: "86%", borderRadius: 18 * u, border: `${10 * u}px solid #1C2026`, boxShadow: "0 40px 100px rgba(0,0,0,0.85)", overflow: "hidden", transform: "rotateY(-5deg) rotateX(3deg)" }}>
        <Img src={resolveMedia(plate)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(0.45) contrast(1.12) brightness(0.82)" }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(6,16,20,0.55) 100%)" }} />
        <AbsoluteFill style={{ border: "1.5px solid rgba(255,255,255,0.16)", margin: 24 * u, pointerEvents: "none" }} />

        <div style={{ position: "absolute", top: 40 * u, right: 48 * u, fontFamily: FONT_MONO, fontSize: 28 * u, fontWeight: 700, letterSpacing: 3 * u, color: "rgba(226,232,240,0.88)", textShadow: "0 2px 10px rgba(0,0,0,0.75)" }}>
          {camLabel}
        </div>

        <div style={{ position: "absolute", left: "44%", top: "41%", transform: `translate(-50%, -50%) scale(${scale}) rotate(${rot}deg)` }}>
          <svg width={210 * u} height={210 * u} viewBox="0 0 210 210">
            <polygon points="105,12 186,58 186,152 105,198 24,152 24,58" fill="rgba(245,158,11,0.14)" stroke="#F59E0B" strokeWidth="5.5" />
            <circle cx="105" cy="105" r="10" fill="#FBBF24" />
          </svg>
        </div>

        <div style={{ position: "absolute", left: "24%", top: "43%", transform: `translate(-50%, -50%) translateX(${interpolate(tabIn, [0, 1], [-80 * u, 0])}px)`, opacity: tabIn, background: "rgba(10,12,16,0.92)", border: "2px solid #F59E0B", padding: `${16 * u}px ${28 * u}px`, boxShadow: "0 16px 40px rgba(0,0,0,0.75)" }}>
          <div style={{ color: "#F59E0B", fontSize: 32 * u, fontWeight: 900, letterSpacing: 4 * u, lineHeight: 1.05 }}>{line1}</div>
          <div style={{ color: "#E2E8F0", fontSize: 28 * u, fontWeight: 700, letterSpacing: 4 * u, lineHeight: 1.15 }}>{line2}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 4. pro_zha_dot_atlas — "Australia" (Photoreal glowing lavender-pink dot plate)
// -----------------------------------------------------------------------------
export const ProZhaDotAtlas: React.FC<{
  label?: string;
  accent?: string;
  plate?: string;
}> = ({
  label = "AUSTRALIA",
  accent = "#F472B6",
  plate = "assets/zanehoyer/zha_australia_dots.jpg",
}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 60], [1.08, 1.0], { extrapolateRight: "clamp", easing: EASE_OUT });
  const leadProg = interpolate(frame, [14, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });

  return (
    <AbsoluteFill style={{ background: "#030812", overflow: "hidden", fontFamily: FONT_SANS }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 50%" }}>
        <Img src={resolveMedia(plate)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <circle cx="965" cy="545" r="18" fill={accent} opacity="0.32" />
          <circle cx="965" cy="545" r="8" fill="#FFFFFF" />
          {leadProg > 0 ? (
            <g opacity={leadProg}>
              <polyline points="965,545 1295,290 1690,290" fill="none" stroke={accent} strokeWidth="3.5" />
              <circle cx="1690" cy="290" r="6" fill={accent} />
              <text x="1315" y="268" fill="#FCE7F3" fontSize="50" fontWeight="400" letterSpacing="13" style={{ textShadow: "0 4px 16px rgba(0,0,0,0.8)" }}>
                {label}
              </text>
            </g>
          ) : null}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 5. pro_zha_night_route — "The Night Route" (Photoreal European street-grid plate)
// -----------------------------------------------------------------------------
export const ProZhaNightRoute: React.FC<{
  timeLabel?: string;
  distLabel?: string;
  plate?: string;
}> = ({
  timeLabel = "12 min",
  distLabel = "4.8 km",
  plate = "assets/zanehoyer/zh_night_route_bg.jpg",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const draw = interpolate(frame, [4, 46], [0, 1], { extrapolateRight: "clamp", easing: EASE_OUT });
  const pinIn = spring({ frame: Math.max(0, frame - 32), fps, config: { damping: 12, stiffness: 140 } });
  const uiIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 16, stiffness: 120 } });
  const camZoom = interpolate(frame, [0, 60], [1.08, 1.0], { extrapolateRight: "clamp", easing: EASE_OUT });
  const route = "M 320 770 L 455 710 L 495 620 L 650 565 L 745 605 L 860 520 L 945 480 L 1030 410 L 1165 440 L 1280 355 L 1365 365 L 1430 275";

  return (
    <AbsoluteFill style={{ background: "#090B0E", overflow: "hidden", fontFamily: FONT_SANS }}>
      <AbsoluteFill style={{ transform: `scale(${camZoom})`, transformOrigin: "50% 50%" }}>
        <Img src={resolveMedia(plate)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.88) contrast(1.06)" }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 52% 48%, transparent 32%, rgba(5,7,10,0.68) 100%)" }} />
        <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <ellipse cx="1430" cy="280" rx="85" ry="38" fill="#F59E0B" opacity={0.34 * pinIn} />
          <path d={route} fill="none" stroke="#F59E0B" strokeWidth="22" opacity="0.28" strokeLinejoin="round" strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - draw)} />
          <path d={route} fill="none" stroke="#FDE68A" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - draw)} />
          <g transform="translate(650, 565) rotate(68)"><polygon points="0,-20 -13,16 13,16" fill="#FFFFFF" /></g>
          <g transform={`translate(1430, ${275 - interpolate(pinIn, [0, 1], [110, 0])})`} opacity={pinIn}>
            <path d="M 0 0 C -26 -32 -34 -60 -34 -74 A 34 34 0 1 1 34 -74 C 34 -60 26 -32 0 0 Z" fill="#FFFFFF" />
            <circle cx="0" cy="-74" r="14" fill="#0F1216" />
          </g>
        </svg>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 64 * u, top: 120 * u, display: "flex", flexDirection: "column", gap: 18 * u, opacity: uiIn, transform: `translateX(${interpolate(uiIn, [0, 1], [-60 * u, 0])}px)` }}>
        {[{ k: "TIME", v: timeLabel }, { k: "DISTANCE", v: distLabel }].map((item, i) => (
          <div key={i} style={{ background: "rgba(18,22,28,0.82)", backdropFilter: "blur(10px)", border: "1.5px solid rgba(255,255,255,0.14)", borderRadius: 14 * u, padding: `${18 * u}px ${28 * u}px`, minWidth: 210 * u }}>
            <div style={{ fontSize: 18 * u, letterSpacing: 3 * u, color: "#94A3B8", fontWeight: 700 }}>{item.k}</div>
            <div style={{ fontSize: 42 * u, color: "#F8FAFC", fontWeight: 600, marginTop: 4 * u }}>{item.v}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 6. pro_zha_island_hop — "Island Hop" (Photoreal Hawaii 3D travel board plate)
// -----------------------------------------------------------------------------
export const ProZhaIslandHop: React.FC<{ plate?: string }> = ({
  plate = "assets/zanehoyer/zha_hawaii_board.jpg",
}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 60], [1.08, 1.0], { extrapolateRight: "clamp", easing: EASE_OUT });
  const draw = interpolate(frame, [6, 46], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const curve = "M 1500 795 C 1340 620 1180 510 1050 420 C 900 325 650 225 465 180";
  const dots = [[1335, 625], [1145, 480], [885, 330], [645, 228]];

  return (
    <AbsoluteFill style={{ background: "#0E0F12", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "52% 48%" }}>
        <Img src={resolveMedia(plate)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
          <path d={curve} fill="none" stroke="#F4F0E6" strokeWidth="5.5" strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - draw)} />
          {dots.map(([dx, dy], i) => (
            <circle key={i} cx={dx} cy={dy} r="10" fill="#DCE8DE" opacity={draw > (i + 1) * 0.18 ? 1 : 0} />
          ))}
          <circle cx="1500" cy="795" r="46" fill="none" stroke="#F4F0E6" strokeWidth="4.5" />
          <polygon points="1500,770 1480,810 1500,802 1520,810" fill="#F4F0E6" />
          <circle cx="465" cy="180" r="44" fill="none" stroke="#F4F0E6" strokeWidth="4.5" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 7. pro_zha_indigo_relief — "New Zealand" (Photoreal museum indigo relief plate)
// -----------------------------------------------------------------------------
export const ProZhaIndigoRelief: React.FC<{
  title?: string;
  subtitle?: string;
  plate?: string;
}> = ({
  title = "NEW ZEALAND",
  subtitle = "AOTEAROA",
  plate = "assets/zanehoyer/zha_nz_relief.jpg",
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const zoom = interpolate(frame, [0, 60], [1.06, 1.0], { extrapolateRight: "clamp", easing: EASE_OUT });
  const textIn = interpolate(frame, [8, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });

  return (
    <AbsoluteFill style={{ background: "#F5F6F8", overflow: "hidden", fontFamily: FONT_SANS }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "62% 52%" }}>
        <Img src={resolveMedia(plate)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 155 * u, left: 118 * u, opacity: textIn, transform: `translateY(${interpolate(textIn, [0, 1], [18 * u, 0])}px)` }}>
        <div style={{ fontSize: 80 * u, fontWeight: 200, letterSpacing: 16 * u, color: "#1F2024", lineHeight: 1.05 }}>{title}</div>
        <div style={{ fontSize: 34 * u, fontWeight: 300, letterSpacing: 11 * u, color: "#6B7280", marginTop: 18 * u }}>{subtitle}</div>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 8. pro_zha_synoptic_weather — "North Atlantic" (Animated synoptic weather chart)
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
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, #28303B 0%, #161B22 65%, #0B0E12 100%)", overflow: "hidden", fontFamily: FONT_SANS }}>
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <path d="M 0 0 L 560 0 L 470 210 L 320 340 L 140 310 L 0 220 Z" fill="#9DA5B0" opacity="0.68" />
        <path d="M 1580 340 L 1920 260 L 1920 1080 L 1540 1080 L 1600 840 L 1510 660 L 1540 490 Z" fill="#9DA5B0" opacity="0.58" />
        <g transform={`translate(960, 505) rotate(${spin * 0.2})`}>
          {[85, 145, 215, 295, 385, 485].map((r, i) => (
            <ellipse key={i} cx="0" cy="0" rx={r * 1.18} ry={r * 0.72} fill="none" stroke="rgba(226,232,240,0.28)" strokeWidth="2" strokeDasharray={i % 2 === 0 ? "none" : "18 14"} />
          ))}
        </g>
        <circle cx="960" cy="505" r="76" fill="rgba(255,255,255,0.16)" />
        <circle cx="960" cy="505" r="46" fill="#FFFFFF" />
        <text x="960" y="523" textAnchor="middle" fill="#0B0E12" fontSize="52" fontWeight="900">{symbol}</text>
        <text x="960" y="870" textAnchor="middle" fill="#E2E8F0" fontSize="62" fontWeight="200" fontStyle="italic" letterSpacing="26" opacity={fade * 0.85}>{title}</text>
      </svg>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 9. pro_zha_relief_diorama — "Paris In Relief" (Photoreal isometric diorama plate)
// -----------------------------------------------------------------------------
export const ProZhaReliefDiorama: React.FC<{
  plate?: string;
}> = ({
  plate = "assets/zanehoyer/zha_paris_diorama.jpg",
}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 60], [1.08, 1.0], { extrapolateRight: "clamp", easing: EASE_OUT });
  const labelOp = interpolate(frame, [10, 32], [0, 0.78], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });

  return (
    <AbsoluteFill style={{ background: "#D9E2CC", overflow: "hidden", fontFamily: FONT_SANS }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 48%" }}>
        <Img src={resolveMedia(plate)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: labelOp }}>
          <text x="270" y="190" fill="#334155" fontSize="30" fontWeight="700" fontStyle="italic" letterSpacing="10">ENGLISH CHANNEL</text>
          <text x="1480" y="250" fill="#334155" fontSize="36" fontWeight="700" letterSpacing="12">BELGIUM</text>
          <text x="170" y="760" fill="#334155" fontSize="42" fontWeight="700" letterSpacing="14">FRANCE</text>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 10. pro_zha_gold_peninsula — "The Italian Peninsula" (Photoreal gold relief plate)
// -----------------------------------------------------------------------------
export const ProZhaGoldPeninsula: React.FC<{
  plate?: string;
}> = ({
  plate = "assets/zanehoyer/zh_italian_relief.jpg",
}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 60], [1.10, 1.0], { extrapolateRight: "clamp", easing: EASE_OUT });
  const sheenX = interpolate(frame, [0, 60], [-30, 125], { extrapolateRight: "clamp" });
  const labelOp = interpolate(frame, [10, 32], [0, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });

  return (
    <AbsoluteFill style={{ background: "#0B0805", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "54% 48%" }}>
        <Img src={resolveMedia(plate)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: labelOp }}>
          <text x="260" y="340" fill="#F2DFAF" fontFamily={FONT_SERIF} fontSize="48" letterSpacing="13">FRANCE</text>
          <text x="980" y="130" fill="#F2DFAF" fontFamily={FONT_SERIF} fontSize="44" letterSpacing="12">AUSTRIA</text>
          <text x="1190" y="430" fill="#F2DFAF" fontFamily={FONT_SERIF} fontStyle="italic" fontSize="40" letterSpacing="12" transform="rotate(36 1190 430)">ADRIATIC SEA</text>
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", background: `linear-gradient(112deg, transparent ${sheenX - 18}%, rgba(255,232,168,0.20) ${sheenX}%, transparent ${sheenX + 18}%)` }} />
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
