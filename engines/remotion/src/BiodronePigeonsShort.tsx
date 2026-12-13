import React from "react";
import { AbsoluteFill, Easing, Img, Loop, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

const SERIF = "'Playfair Display', 'Noto Serif', Georgia, serif";
const SANS = "'Noto Sans', system-ui, sans-serif";
const DISPLAY = "'Anton', 'Oswald', 'Noto Sans', Impact, sans-serif";

const CREAM = "#F5F2EB";
const INK = "#141210";
const CORAL = "#DF5B2E";
const EMERALD = "#15803D";
const GOLD = "#F5B82E";
const RED = "#DC2626";
const CYAN = "#38BDF8";

const img = (name: string) => staticFile(`pigeon_assets/${name}`);

const PaperBackdrop: React.FC = () => (
  <AbsoluteFill style={{ background: CREAM }}>
    <AbsoluteFill
      style={{
        opacity: 0.14,
        backgroundImage: "radial-gradient(rgba(20,18,16,0.35) 1px, transparent 1px)",
        backgroundSize: "22px 22px",
      }}
    />
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse 85% 78% at 50% 45%, rgba(255,255,255,0.45), rgba(0,0,0,0.06) 100%)",
      }}
    />
  </AbsoluteFill>
);

const TopTag: React.FC<{ dark?: boolean }> = ({ dark = false }) => (
  <div
    style={{
      position: "absolute",
      top: 52,
      left: 0,
      right: 0,
      textAlign: "center",
      fontFamily: SANS,
      fontWeight: 700,
      fontSize: 21,
      letterSpacing: "0.24em",
      textTransform: "uppercase",
      color: dark ? "rgba(248,250,252,0.72)" : "rgba(20,18,16,0.52)",
      textShadow: dark ? "0 2px 10px rgba(0,0,0,0.7)" : undefined,
      pointerEvents: "none",
    }}
  >
    TECH UNCOVERED • RUSSIA AI
  </div>
);

const EditorialCaption: React.FC<{
  serif: string;
  sans: string;
  dark?: boolean;
  accent?: string;
  top?: number;
  immediate?: boolean;
}> = ({ serif, sans, dark = true, accent = GOLD, top = 1295, immediate = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = immediate ? 1 : spring({ frame, fps, config: { damping: 18, stiffness: 170 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        top,
        textAlign: "center",
        opacity: Math.min(1, p * 1.4),
        transform: `translateY(${interpolate(p, [0, 1], [18, 0])}px)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          fontWeight: 700,
          fontSize: 64,
          lineHeight: 1.08,
          color: dark ? "#FFFFFF" : INK,
          textShadow: dark ? "0 4px 20px rgba(0,0,0,0.85)" : undefined,
        }}
      >
        {serif}
      </div>
      <div
        style={{
          marginTop: 8,
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: 40,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          color: dark ? accent : CORAL,
          textShadow: dark ? "0 4px 16px rgba(0,0,0,0.9)" : undefined,
        }}
      >
        {sans}
      </div>
    </div>
  );
};

const SubscribePill: React.FC<{ startFrame?: number }> = ({ startFrame = 12 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;
  const p = spring({ frame: frame - startFrame, fps, config: { damping: 14, stiffness: 170 } });
  const clicked = frame >= startFrame + 24;
  return (
    <div
      style={{
        position: "absolute",
        top: 126,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        opacity: Math.min(1, p * 1.5),
        transform: `translateY(${interpolate(p, [0, 1], [-22, 0])}px) scale(${interpolate(p, [0, 1], [0.92, 1])})`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          padding: "12px 16px 12px 26px",
          borderRadius: 999,
          background: "#FFFFFF",
          boxShadow: "0 16px 40px rgba(0,0,0,0.32)",
        }}
      >
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 27, color: INK }}>Uncovered Telugu</span>
        <span
          style={{
            padding: "9px 22px",
            borderRadius: 999,
            background: clicked ? "#1F2937" : RED,
            color: "#FFFFFF",
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 24,
            letterSpacing: "0.04em",
          }}
        >
          {clicked ? "Subscribed ✓" : "Subscribe"}
        </span>
      </div>
    </div>
  );
};

const PaperStatCard: React.FC<{
  bigText: string;
  bigColor?: string;
  src: string;
  serif: string;
  sans: string;
  stamp?: string;
  stampColor?: string;
  showSubscribe?: boolean;
  badges?: Array<{ text: string; bg: string }>;
  immediate?: boolean;
}> = ({ bigText, bigColor = CORAL, src, serif, sans, stamp, stampColor = EMERALD, showSubscribe = false, badges, immediate = false }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const p = immediate ? 1 : spring({ frame, fps, config: { damping: 16, stiffness: 150 } });
  const push = interpolate(frame, [0, durationInFrames], [1.0, 1.06], { easing: EASE_OUT });
  const stampP = spring({ frame: frame - 12, fps, config: { damping: 12, stiffness: 210 } });

  return (
    <AbsoluteFill>
      <PaperBackdrop />
      <div
        style={{
          position: "absolute",
          top: 230,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: DISPLAY,
          fontSize: bigText.length > 6 ? 205 : 275,
          lineHeight: 0.9,
          letterSpacing: "-0.02em",
          color: bigColor,
          opacity: 0.95,
          transform: `scale(${interpolate(p, [0, 1], [1.1, 1])})`,
        }}
      >
        {bigText}
      </div>

      <div
        style={{
          position: "absolute",
          left: 44,
          right: 44,
          top: 475,
          height: 620,
          borderRadius: 24,
          overflow: "hidden",
          background: "#0B0E14",
          boxShadow: "0 34px 70px rgba(20,18,16,0.34), 0 0 0 6px #FFFFFF",
          transform: `scale(${push})`,
        }}
      >
        {src.endsWith(".mp4") ? (
          <Loop durationInFrames={38}>
            <OffthreadVideo src={img(src)} muted style={{ width: "100%", height: "100%", objectFit: "contain", background: "#0B0E14" }} />
          </Loop>
        ) : (
          <Img src={img(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 42%" }} />
        )}
      </div>

      {stamp ? (
        <div
          style={{
            position: "absolute",
            right: 78,
            top: 425,
            padding: "14px 34px",
            borderRadius: 14,
            background: stampColor,
            color: "#FFFFFF",
            fontFamily: DISPLAY,
            fontSize: 56,
            letterSpacing: "0.06em",
            transform: `rotate(-8deg) scale(${interpolate(stampP, [0, 1], [1.7, 1])})`,
            opacity: Math.min(1, stampP * 2),
            boxShadow: "0 16px 34px rgba(0,0,0,0.32)",
            border: "4px solid #FFFFFF",
          }}
        >
          {stamp}
        </div>
      ) : null}

      {showSubscribe ? <SubscribePill startFrame={16} /> : null}

      {badges && badges.length ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1185, display: "flex", justifyContent: "center", gap: 22 }}>
          {badges.map((b, i) => {
            const bp = spring({ frame: frame - (6 + i * 7), fps, config: { damping: 14, stiffness: 180 } });
            return (
              <div
                key={i}
                style={{
                  padding: "12px 30px",
                  borderRadius: 12,
                  background: b.bg,
                  color: "#FFFFFF",
                  fontFamily: DISPLAY,
                  fontSize: 42,
                  letterSpacing: "0.05em",
                  transform: `rotate(${i === 0 ? -3 : 3}deg) scale(${bp})`,
                  boxShadow: "0 12px 26px rgba(0,0,0,0.22)",
                }}
              >
                {b.text}
              </div>
            );
          })}
        </div>
      ) : null}

      <EditorialCaption serif={serif} sans={sans} dark={false} top={badges?.length ? 1315 : 1260} immediate={immediate} />
      <TopTag dark={false} />
    </AbsoluteFill>
  );
};

const PhotoBeat: React.FC<{
  src: string;
  serif: string;
  sans: string;
  badge?: string;
  badgeColor?: string;
  accent?: string;
  scaleFrom?: number;
  scaleTo?: number;
  panX?: [number, number];
  fullBleed?: boolean;
  children?: React.ReactNode;
}> = ({ src, serif, sans, badge, badgeColor = "rgba(15,18,24,0.86)", accent = GOLD, scaleFrom = 1.0, scaleTo = 1.05, panX = [0, 0], fullBleed = false, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const s = interpolate(frame, [0, durationInFrames], [scaleFrom, scaleTo], { easing: EASE_OUT });
  const tx = interpolate(frame, [0, durationInFrames], panX, { easing: EASE_IN_OUT });
  const badgeP = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 160 } });
  const isVid = src.endsWith(".mp4");
  const mediaEl = (fit: "cover" | "contain") =>
    isVid ? (
      <Loop durationInFrames={38}>
        <OffthreadVideo src={img(src)} muted style={{ width: "100%", height: "100%", objectFit: fit }} />
      </Loop>
    ) : (
      <Img src={img(src)} style={{ width: "100%", height: "100%", objectFit: fit }} />
    );

  return (
    <AbsoluteFill style={{ background: "#06080C", overflow: "hidden" }}>
      {fullBleed ? (
        <AbsoluteFill style={{ transform: `translateX(${tx}px) scale(${s})` }}>{mediaEl("cover")}</AbsoluteFill>
      ) : (
        <>
          {/* Rich blurred dark ambient backdrop so 16:9 real footage fills 9:16 cleanly with ZERO cropping */}
          <AbsoluteFill style={{ transform: "scale(1.22)", filter: "blur(32px) brightness(0.32) saturate(1.15)" }}>
            {mediaEl("cover")}
          </AbsoluteFill>
          {/* Full uncropped 16:9 real footage/photo centered cleanly — 100% of pigeon & hardware visible */}
          <div
            style={{
              position: "absolute",
              left: 36,
              right: 36,
              top: 410,
              height: 620,
              borderRadius: 24,
              overflow: "hidden",
              background: "#000",
              border: "3px solid rgba(255,255,255,0.22)",
              boxShadow: "0 30px 80px rgba(0,0,0,0.75)",
              transform: `translateX(${tx}px) scale(${s})`,
            }}
          >
            {mediaEl("contain")}
          </div>
        </>
      )}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.46) 0%, rgba(0,0,0,0.04) 24%, rgba(0,0,0,0.06) 62%, rgba(0,0,0,0.84) 100%)",
          pointerEvents: "none",
        }}
      />
      {badge ? (
        <div
          style={{
            position: "absolute",
            top: 128,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: badgeP,
            transform: `translateY(${interpolate(badgeP, [0, 1], [-16, 0])}px)`,
          }}
        >
          <div
            style={{
              padding: "10px 26px",
              borderRadius: 999,
              background: badgeColor,
              border: "2px solid rgba(255,255,255,0.22)",
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 26,
              letterSpacing: "0.1em",
              color: "#FFFFFF",
              boxShadow: "0 10px 28px rgba(0,0,0,0.45)",
            }}
          >
            {badge}
          </div>
        </div>
      ) : null}
      {children}
      <EditorialCaption serif={serif} sans={sans} dark accent={accent} top={1180} />
      <TopTag dark />
    </AbsoluteFill>
  );
};

/** Animated 3-part hardware breakdown stage (Brain Electrodes -> Solar GPS Backpack -> Chest AI Camera) */
const HardwareStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = frame < 55 ? 0 : frame < 112 ? 1 : 2;
  const parts = [
    { num: "01", name: "BRAIN ELECTRODES", desc: "Micro-implant steers flight via pulses", color: CYAN },
    { num: "02", name: "SOLAR GPS BACKPACK", desc: "Flight controller & live route tracking", color: GOLD },
    { num: "03", name: "CHEST AI CAMERA", desc: "Aerial capture + auto face-blurring", color: CORAL },
  ];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(85% 70% at 50% 42%, #131B2E 0%, #080B12 100%)" }}>
      <AbsoluteFill style={{ opacity: 0.28 }}>
        <Img src={img("real_neiry_lab.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(2px) brightness(0.65)" }} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: 0.12,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />
      {parts.map((pt, i) => {
        const isAct = i === active;
        const reached = i <= active;
        const stF = i * 54;
        const pop = spring({ frame: frame - stF, fps, config: { damping: 15, stiffness: 170 } });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 72,
              right: 72,
              top: 265 + i * 315,
              height: 255,
              borderRadius: 24,
              background: isAct ? "rgba(15,23,42,0.88)" : "rgba(15,23,42,0.62)",
              border: `3px solid ${isAct ? pt.color : "rgba(255,255,255,0.18)"}`,
              boxShadow: isAct ? `0 20px 55px rgba(0,0,0,0.6), 0 0 36px ${pt.color}44` : "0 10px 25px rgba(0,0,0,0.4)",
              padding: "28px 34px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              opacity: reached ? 1 : 0.3,
              transform: `scale(${isAct ? interpolate(pop, [0, 1], [0.94, 1.02]) : 0.98})`,
            }}
          >
            <div style={{ display: "inline-block", alignSelf: "flex-start", padding: "4px 14px", borderRadius: 8, background: pt.color, color: "#0B0E14", fontFamily: SANS, fontWeight: 900, fontSize: 22 }}>
              PART {pt.num}
            </div>
            <div style={{ marginTop: 12, fontFamily: DISPLAY, fontSize: 54, lineHeight: 1, color: "#FFFFFF" }}>{pt.name}</div>
            <div style={{ marginTop: 10, fontFamily: SANS, fontWeight: 600, fontSize: 27, color: "rgba(248,250,252,0.82)" }}>{pt.desc}</div>
          </div>
        );
      })}
      <EditorialCaption serif="wired into a live bird" sans="3-PART BIODRONE KIT" dark accent={parts[active].color} top={1340} />
      <TopTag dark />
    </AbsoluteFill>
  );
};

/** Pulsing neural signal rings over the pigeon's head */
const NeuralPulseRings: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {[0, 1, 2].map((k) => {
        const prog = ((frame * 0.025 + k / 3) % 1);
        const r = 36 + prog * 230;
        const op = (1 - prog) * 0.8;
        return <circle key={k} cx={540} cy={620} r={r} fill="none" stroke={CYAN} strokeWidth={5} opacity={op} />;
      })}
    </svg>
  );
};

export const BiodronePigeonsShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = Math.min(1, frame / Math.max(1, durationInFrames));

  return (
    <AbsoluteFill style={{ background: CREAM }}>
      {/* BEAT 1 (0.00 - 3.00s = 0..90): Bright Hook — crisp real Neiry PJN-1 pigeon on gloved hand */}
      <Sequence from={0} durationInFrames={90}>
        <PaperStatCard
          bigText="BIODRONE"
          bigColor={CORAL}
          src="real_neiry_glove.jpg"
          serif="that pigeon overhead?"
          sans="REMOTE-CONTROL DRONE"
          immediate
        />
      </Sequence>

      {/* BEAT 2 (3.00 - 8.40s = 90..252): Neiry Russia Reveal — REAL Neiry PJN-1 flock + perched video (zero text) */}
      <Sequence from={90} durationInFrames={82}>
        <PhotoBeat
          src="pjn1_flock_clean.mp4"
          serif="not a sci-fi movie"
          sans="NEIRY • RUSSIA BIODRONES"
          badge="REAL NEIRY LAB FOOTAGE"
        />
      </Sequence>
      <Sequence from={172} durationInFrames={80}>
        <PhotoBeat
          src="pjn1_perched_clean.mp4"
          serif="real live pigeons"
          sans="TURNED INTO BIODRONES"
          badge="PJN-1 BIODRONE"
        />
      </Sequence>

      {/* BEAT 3 (8.40 - 14.00s = 252..420): 3-Part Hardware Breakdown */}
      <Sequence from={252} durationInFrames={168}>
        <HardwareStage />
      </Sequence>

      {/* BEAT 4 (14.00 - 18.85s = 420..566): Brain Signal Steering — REAL macro skull implant video (zero text) */}
      <Sequence from={420} durationInFrames={146}>
        <PhotoBeat
          src="pjn1_head_clean.mp4"
          serif="electrical brain pulses"
          sans="STEERED BY REMOTE"
          badge="REAL BRAIN IMPLANT"
          badgeColor="#0369A1"
        >
          <NeuralPulseRings />
        </PhotoBeat>
      </Sequence>

      {/* BEAT 5 (18.85 - 22.85s = 566..686): Real visible quadcopter drone hovering near power lines (at ~0:21) */}
      <Sequence from={566} durationInFrames={120}>
        <PhotoBeat
          src="pigeon_vs_drone.jpg"
          serif="normal drones die"
          sans="IN JUST 30 MINUTES"
          badge="BATTERY LIMIT: 30 MIN ✕"
          badgeColor={RED}
          scaleFrom={1.02}
          scaleTo={1.12}
          fullBleed
        />
      </Sequence>

      {/* BEAT 6 (22.85 - 27.40s = 686..822): 400 KM / 10 Hours + Subscribe Pill — REAL Neiry slow-mo flight (zero text) */}
      <Sequence from={686} durationInFrames={136}>
        <PaperStatCard
          bigText="400 KM"
          bigColor={EMERALD}
          src="pjn1_flight_clean.mp4"
          stamp="10 HOURS"
          stampColor={CORAL}
          showSubscribe
          serif="in a single day"
          sans="10 HOURS • 400 KM FLIGHT"
        />
      </Sequence>

      {/* BEAT 7 (27.40 - 30.95s = 822..929): Commercial Rental Price — Kremlin biodrone visual (zero Russian text) */}
      <Sequence from={822} durationInFrames={107}>
        <PaperStatCard
          bigText="$3,700"
          bigColor={CORAL}
          src="real_neiry_kremlin.jpg"
          stamp="PER SQ KM"
          stampColor={EMERALD}
          serif="commercial beta live"
          sans="₹3 LAKH PER SQ KM"
        />
      </Sequence>

      {/* BEAT 8 (30.95 - 37.10s = 929..1113): Spy Fears (REAL radar) + Animal Cruelty (REAL skull implant close-up) */}
      <Sequence from={929} durationInFrames={92}>
        <PhotoBeat
          src="real_radar.mp4"
          serif="mapping or spying?"
          sans="INVISIBLE TO RADAR"
          badge="MILITARY SPY FEARS ⚠"
          badgeColor={RED}
          fullBleed
        />
      </Sequence>
      <Sequence from={1021} durationInFrames={92}>
        <PhotoBeat
          src="pjn1_head_clean.mp4"
          serif="live brain surgery"
          sans="ANIMAL CRUELTY BACKLASH"
          badge="ETHICS OUTRAGE"
          badgeColor={RED}
        />
      </Sequence>

      {/* BEAT 9 (37.10 - 45.15s = 1113..1355): Skepticism (REAL perched video) + Ravens & Seagulls */}
      <Sequence from={1113} durationInFrames={115}>
        <PhotoBeat
          src="pjn1_perched_clean.mp4"
          serif="does it really work?"
          sans="NO INDEPENDENT PROOF YET"
          badge="ZERO PEER-REVIEWED DATA"
          badgeColor="#334155"
        />
      </Sequence>
      <Sequence from={1228} durationInFrames={127}>
        <PhotoBeat
          src="pigeon_raven.jpg"
          serif="what's next?"
          sans="RAVENS & SEAGULLS"
          badge="NEXT TARGET SPECIES"
          scaleFrom={1.02}
          scaleTo={1.10}
          fullBleed
        />
      </Sequence>

      {/* BEAT 10 (45.15 - 47.07s = 1355..1412): Loop Callback — REAL Neiry PJN-1 on glove */}
      <Sequence from={1355} durationInFrames={57}>
        <PaperStatCard
          bigText="BIODRONE"
          bigColor={CORAL}
          src="real_neiry_glove.jpg"
          serif="look up in the sky..."
          sans="FUTURE OR CRUELTY?"
          badges={[
            { text: "TECH", bg: EMERALD },
            { text: "CRUELTY?", bg: RED },
          ]}
        />
      </Sequence>

      <div style={{ position: "absolute", top: 0, left: 0, width: `${progress * 100}%`, height: 7, background: CORAL, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
