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

const clip = (name: string) => staticFile(`gods_clips/${name}`);

/** Subtle paper grain overlay for editorial cream cards (inspired by Jeep AI preview) */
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

/** Consistent top series tag */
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
    AI CINEMA • UNCOVERED TELUGU
  </div>
);

/** Clean 2-line editorial lower-third (Italic Serif + Bold Uppercase Sans, Jeep-inspired) */
const EditorialCaption: React.FC<{
  serif: string;
  sans: string;
  dark?: boolean;
  accent?: string;
  top?: number;
}> = ({ serif, sans, dark = true, accent = GOLD, top = 1295 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 18, stiffness: 170 } });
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

/** Full-bleed 4K trailer video clip with smooth Ken Burns push-in and subtle bottom scrim */
const TrailerShot: React.FC<{
  src: string;
  serif: string;
  sans: string;
  badge?: string;
  badgeColor?: string;
  accent?: string;
  scaleFrom?: number;
  scaleTo?: number;
  children?: React.ReactNode;
}> = ({ src, serif, sans, badge, badgeColor = "rgba(15,18,24,0.86)", accent = GOLD, scaleFrom = 1.0, scaleTo = 1.07, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const s = interpolate(frame, [0, durationInFrames], [scaleFrom, scaleTo], { easing: EASE_OUT });
  const badgeP = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 160 } });
  return (
    <AbsoluteFill style={{ background: "#06080C", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${s})` }}>
        <OffthreadVideo src={clip(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {/* Clean cinema gradient scrim so editorial type is always razor legible */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.05) 26%, rgba(0,0,0,0.08) 54%, rgba(0,0,0,0.84) 100%)",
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
      <EditorialCaption serif={serif} sans={sans} dark accent={accent} />
      <TopTag dark />
    </AbsoluteFill>
  );
};

/** Tasteful mid-video Subscribe pill (Jeep-inspired) */
const SubscribePill: React.FC<{ startFrame?: number }> = ({ startFrame = 10 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;
  const p = spring({ frame: frame - startFrame, fps, config: { damping: 14, stiffness: 170 } });
  const clicked = frame >= startFrame + 24;
  return (
    <div
      style={{
        position: "absolute",
        top: 132,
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
          boxShadow: "0 16px 40px rgba(0,0,0,0.45)",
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

/** Bright Cream Editorial Stat Card (Beat 1 Hook, Beat 9 Pipeline Intro, Beat 11 30 Crew/10 Months, Beat 15 Callback) */
const EditorialPaperCard: React.FC<{
  bigText: string;
  bigColor?: string;
  stillSrc?: string;
  videoSrc?: string;
  serif: string;
  sans: string;
  stamp?: string;
  stampColor?: string;
  pill?: string;
  badges?: Array<{ text: string; bg: string }>;
  immediate?: boolean;
}> = ({
  bigText,
  bigColor = CORAL,
  stillSrc,
  videoSrc,
  serif,
  sans,
  stamp,
  stampColor = EMERALD,
  pill,
  badges,
  immediate = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const p = immediate ? 1 : spring({ frame, fps, config: { damping: 16, stiffness: 150 } });
  const push = interpolate(frame, [0, durationInFrames], [1.0, 1.055], { easing: EASE_OUT });
  const stampP = spring({ frame: frame - 14, fps, config: { damping: 12, stiffness: 210 } });

  return (
    <AbsoluteFill>
      <PaperBackdrop />
      {/* Giant bold editorial background figure */}
      <div
        style={{
          position: "absolute",
          top: 230,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: DISPLAY,
          fontSize: bigText.length > 6 ? 210 : 285,
          lineHeight: 0.9,
          letterSpacing: "-0.02em",
          color: bigColor,
          opacity: 0.94,
          transform: `scale(${interpolate(p, [0, 1], [1.1, 1])})`,
        }}
      >
        {bigText}
      </div>

      {/* Elevated crisp visual card overlapping the giant stat */}
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 475,
          height: 670,
          borderRadius: 28,
          overflow: "hidden",
          boxShadow: "0 34px 70px rgba(20,18,16,0.34), 0 0 0 6px #FFFFFF",
          transform: `scale(${push})`,
        }}
      >
        {videoSrc ? (
          <OffthreadVideo src={clip(videoSrc)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : stillSrc ? (
          <Img src={clip(stillSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : null}
      </div>

      {/* Optional top pill */}
      {pill ? (
        <div
          style={{
            position: "absolute",
            top: 132,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: "10px 26px",
              borderRadius: 999,
              background: INK,
              color: "#FFFFFF",
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 25,
              letterSpacing: "0.1em",
            }}
          >
            {pill}
          </div>
        </div>
      ) : null}

      {/* Optional slanted rubber stamp (inspired by PASSED stamp in Jeep AI) */}
      {stamp ? (
        <div
          style={{
            position: "absolute",
            right: 78,
            top: 430,
            padding: "14px 34px",
            borderRadius: 14,
            background: stampColor,
            color: "#FFFFFF",
            fontFamily: DISPLAY,
            fontSize: 58,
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

      {/* Optional dual decision badges at bottom (like GENIUS / DANGER? callback) */}
      {badges && badges.length ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1185,
            display: "flex",
            justifyContent: "center",
            gap: 22,
          }}
        >
          {badges.map((b, i) => {
            const bp = spring({ frame: frame - (8 + i * 8), fps, config: { damping: 14, stiffness: 180 } });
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

      <EditorialCaption serif={serif} sans={sans} dark={false} top={badges?.length ? 1315 : 1260} />
      <TopTag dark={false} />
    </AbsoluteFill>
  );
};

/** Interactive 3-Step AI Pipeline Stage (25.72s -> 35.58s, 296 frames) */
const PipelineStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Active step synced to exact voiceover timestamps:
  // 0..83f (25.72-28.50s): Step 1 Midjourney
  // 83..158f (28.50-31.00s): Step 2 Nano Banana
  // 158..296f (31.00-35.58s): Step 3 Veo 3 • Kling • Runway + Subscribe Pill at frame 209 (32.7s)
  const activeStep = frame < 83 ? 0 : frame < 158 ? 1 : 2;
  const conn1 = interpolate(frame, [72, 92], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IN_OUT });
  const conn2 = interpolate(frame, [148, 168], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IN_OUT });

  const steps = [
    {
      num: "01",
      name: "MIDJOURNEY",
      desc: "1,000s of concept & character stills",
      color: "#38BDF8",
      still: "hero_elder_still.jpg",
    },
    {
      num: "02",
      name: "NANO BANANA",
      desc: "Locks face & builds exact scenes",
      color: GOLD,
      still: "hero_leviathan_still.jpg",
    },
    {
      num: "03",
      name: "VEO 3 • KLING • RUNWAY",
      desc: "Animates every cinematic shot",
      color: "#F97316",
      video: "c09_meadow_wide.mp4",
    },
  ];

  return (
    <AbsoluteFill style={{ background: "radial-gradient(85% 70% at 50% 42%, #131B2E 0%, #080B12 100%)" }}>
      {/* Clean blueprint grid */}
      <AbsoluteFill
        style={{
          opacity: 0.1,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      {/* Glowing vertical connectors */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <line x1={540} y1={540} x2={540} y2={625} stroke="rgba(255,255,255,0.16)" strokeWidth={6} />
        <line x1={540} y1={540} x2={540} y2={540 + 85 * conn1} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
        <line x1={540} y1={910} x2={540} y2={995} stroke="rgba(255,255,255,0.16)" strokeWidth={6} />
        <line x1={540} y1={910} x2={540} y2={910 + 85 * conn2} stroke="#F97316" strokeWidth={6} strokeLinecap="round" />
      </svg>

      {/* 3 Pipeline Nodes */}
      {steps.map((st, idx) => {
        const isActive = idx === activeStep;
        const isReached = idx <= activeStep;
        const startF = idx === 0 ? 0 : idx === 1 ? 82 : 156;
        const pop = spring({ frame: frame - startF, fps, config: { damping: 15, stiffness: 160 } });
        const top = 265 + idx * 370;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: 72,
              right: 72,
              top,
              height: 280,
              borderRadius: 26,
              background: isActive ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.04)",
              border: `3px solid ${isActive ? st.color : isReached ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.10)"}`,
              boxShadow: isActive ? `0 20px 55px rgba(0,0,0,0.6), 0 0 38px ${st.color}44` : "0 12px 30px rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              padding: 22,
              gap: 24,
              opacity: isReached ? 1 : 0.32,
              transform: `scale(${isActive ? interpolate(pop, [0, 1], [0.94, 1.02]) : 0.98})`,
            }}
          >
            {/* Preview visual thumbnail / live video */}
            <div style={{ position: "relative", width: 236, height: 236, borderRadius: 18, overflow: "hidden", flexShrink: 0, background: "#000" }}>
              {st.video && isReached ? (
                <OffthreadVideo src={clip(st.video)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : st.still ? (
                <Img src={clip(st.still)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : null}
            </div>
            {/* Step details */}
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: "inline-block",
                  padding: "4px 14px",
                  borderRadius: 8,
                  background: st.color,
                  color: "#0B0E14",
                  fontFamily: SANS,
                  fontWeight: 900,
                  fontSize: 22,
                  letterSpacing: "0.08em",
                }}
              >
                STEP {st.num}
              </div>
              <div style={{ marginTop: 10, fontFamily: DISPLAY, fontSize: 48, lineHeight: 1.02, color: "#FFFFFF", letterSpacing: "0.02em" }}>
                {st.name}
              </div>
              <div style={{ marginTop: 10, fontFamily: SANS, fontWeight: 600, fontSize: 26, color: "rgba(248,250,252,0.78)" }}>
                {st.desc}
              </div>
            </div>
          </div>
        );
      })}

      <SubscribePill startFrame={205} />
      <EditorialCaption
        serif={activeStep === 0 ? "thousands of stills" : activeStep === 1 ? "locked into scenes" : "animated shot by shot"}
        sans={activeStep === 0 ? "STEP 1 • MIDJOURNEY" : activeStep === 1 ? "STEP 2 • NANO BANANA" : "STEP 3 • VEO 3, KLING & RUNWAY"}
        dark
        accent={steps[activeStep].color}
        top={1420}
      />
      <TopTag dark />
    </AbsoluteFill>
  );
};

/** Studio audio waveform overlay for the Human Touch beat */
const HumanAudioOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top: 1060,
        height: 150,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        padding: "0 28px",
        borderRadius: 22,
        background: "rgba(10,12,18,0.74)",
        border: "2px solid rgba(245,184,46,0.5)",
      }}
    >
      {Array.from({ length: 28 }).map((_, i) => {
        const h = 24 + Math.abs(Math.sin(frame * 0.24 + i * 0.55) * Math.cos(frame * 0.11 + i * 0.3)) * 96;
        return (
          <div
            key={i}
            style={{
              width: 14,
              height: h,
              borderRadius: 99,
              background: i % 3 === 0 ? GOLD : "#FFFFFF",
              opacity: 0.9,
            }}
          />
        );
      })}
    </div>
  );
};

export const GodsMovieShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = Math.min(1, frame / Math.max(1, durationInFrames));

  return (
    <AbsoluteFill style={{ background: CREAM }}>
      {/* BEAT 1 (0.00 - 3.40s = 0..102): BRIGHT HOOK — $100M Hollywood visuals */}
      <Sequence from={0} durationInFrames={102}>
        <EditorialPaperCard
          bigText="$100M"
          bigColor={CORAL}
          stillSrc="hero_fire_still.jpg"
          serif="Hollywood visuals"
          sans="FOR A MICRO BUDGET?"
          immediate
        />
      </Sequence>

      {/* BEAT 2 (3.40 - 5.85s = 102..176): Massive fireball + winged cavalry */}
      <Sequence from={102} durationInFrames={74}>
        <TrailerShot
          src="c01_city_fire.mp4"
          serif="just using AI"
          sans="MICRO BUDGET CINEMA"
          badge="100% AI VISUALS"
        />
      </Sequence>

      {/* BEAT 3 (5.85 - 8.00s = 176..240): Not a short film */}
      <Sequence from={176} durationInFrames={64}>
        <TrailerShot
          src="c02_tree_elder.mp4"
          serif="not a short film"
          sans="FULL-LENGTH AI MOVIE"
          badge="NOT A SHORT FILM"
        />
      </Sequence>

      {/* BEAT 4 (8.00 - 10.50s = 240..315): Gods Don't Give Gifts */}
      <Sequence from={240} durationInFrames={75}>
        <TrailerShot
          src="c03_leviathan.mp4"
          serif="Gods Don't Give Gifts"
          sans="FULL AI FEATURE"
          badge="OFFICIAL TRAILER"
        />
      </Sequence>

      {/* BEAT 5 (10.50 - 13.78s = 315..413): Releasing in theaters next Jan */}
      <Sequence from={315} durationInFrames={98}>
        <TrailerShot
          src="c13_meadow_walk.mp4"
          serif="releasing directly"
          sans="IN THEATERS • NEXT JAN"
          badge="THEATER RELEASE • JAN"
          badgeColor={EMERALD}
        />
      </Sequence>

      {/* BEAT 6 (13.78 - 16.00s = 413..480): Making an AI film isn't easy */}
      <Sequence from={413} durationInFrames={67}>
        <TrailerShot
          src="c07_cockpit.mp4"
          serif="but with AI..."
          sans="IT'S NOT THAT EASY"
        />
      </Sequence>

      {/* BEAT 7 (16.00 - 19.62s = 480..589): 3 rapid face-shift shots showing consistency problem */}
      <Sequence from={480} durationInFrames={36}>
        <TrailerShot src="c04_face_bearded.mp4" serif="same character?" sans="FACE KEEPS CHANGING" badge="FACE DRIFT ✕" badgeColor={RED} />
      </Sequence>
      <Sequence from={516} durationInFrames={36}>
        <TrailerShot src="c05_face_elder.mp4" serif="next shot..." sans="BODY SHIFTS TOO" badge="BODY SHIFT ✕" badgeColor={RED} />
      </Sequence>
      <Sequence from={552} durationInFrames={37}>
        <TrailerShot src="c06_face_up.mp4" serif="two full hours?" sans="ZERO CONSISTENCY" badge="HARDEST PROBLEM" badgeColor={RED} />
      </Sequence>

      {/* BEAT 8 (19.62 - 22.12s = 589..664): How do you lock a 2-hour movie? */}
      <Sequence from={589} durationInFrames={75}>
        <TrailerShot src="c08_ruins_run.mp4" serif="for two full hours" sans="HOW DO YOU LOCK IT?" />
      </Sequence>

      {/* BEAT 9 (22.12 - 25.72s = 664..772): Bright Cream Card — Director Zack London 3-Step Pipeline */}
      <Sequence from={664} durationInFrames={108}>
        <EditorialPaperCard
          bigText="3-STEP"
          bigColor={CORAL}
          stillSrc="hero_elder_still.jpg"
          pill="DIRECTOR: ZACK LONDON"
          serif="he built a custom"
          sans="3-STEP AI PIPELINE"
        />
      </Sequence>

      {/* BEAT 10 (25.72 - 35.58s = 772..1068): Interactive Animated 3-Step AI Pipeline + Mid-video Subscribe Pill */}
      <Sequence from={772} durationInFrames={296}>
        <PipelineStage />
      </Sequence>

      {/* BEAT 11 (35.58 - 39.32s = 1068..1180): Bright Cream Stat Card — 30 Crew, 10 Months */}
      <Sequence from={1068} durationInFrames={112}>
        <EditorialPaperCard
          bigText="30 CREW"
          bigColor={EMERALD}
          stillSrc="hero_king_still.jpg"
          stamp="10 MONTHS"
          stampColor={CORAL}
          serif="not built in a day"
          sans="30 CREW • 10 MONTHS"
        />
      </Sequence>

      {/* BEAT 12 (39.32 - 44.50s = 1180..1335): Micro Budget Finish (2 unique clips) */}
      <Sequence from={1180} durationInFrames={64}>
        <TrailerShot src="c10_gorilla.mp4" serif="budget undisclosed" sans="MICRO BUDGET FINISH" badge="MICRO BUDGET ✓" badgeColor={EMERALD} />
      </Sequence>
      <Sequence from={1244} durationInFrames={91}>
        <TrailerShot src="c11_cyber_king.mp4" serif="Hollywood scale" sans="FRACTION OF THE COST" badge="MICRO BUDGET ✓" badgeColor={EMERALD} />
      </Sequence>

      {/* BEAT 13 (44.50 - 49.36s = 1335..1481): Human Touch (Visuals AI, Voice + BGM + SFX Human) */}
      <Sequence from={1335} durationInFrames={64}>
        <TrailerShot src="c14_elder_field.mp4" serif="only visuals are AI" sans="VOICE + BGM = HUMAN" badge="VISUALS: AI • AUDIO: HUMAN">
          <HumanAudioOverlay />
        </TrailerShot>
      </Sequence>
      <Sequence from={1399} durationInFrames={82}>
        <TrailerShot src="c15_final_robot.mp4" serif="real actors & sound" sans="100% HUMAN SOUL" badge="REAL VOICE ACTORS">
          <HumanAudioOverlay />
        </TrailerShot>
      </Sequence>

      {/* BEAT 14 (49.36 - 53.90s = 1481..1617): Changing Filmmaking */}
      <Sequence from={1481} durationInFrames={136}>
        <Loop durationInFrames={102}>
          <TrailerShot
            src="c12_cliff_embers.mp4"
            serif="not just a video tool"
            sans="CHANGING FILMMAKING"
            scaleFrom={1.0}
            scaleTo={1.12}
          />
        </Loop>
      </Sequence>

      {/* BEAT 15 (53.90 - 56.50s = 1617..1695): Bright Cream Callback Card + Subscribe */}
      <Sequence from={1617} durationInFrames={78}>
        <EditorialPaperCard
          bigText="$100M?"
          bigColor={CORAL}
          stillSrc="hero_fire_still.jpg"
          serif="AI cinema is here"
          sans="SUBSCRIBE FOR MORE"
          badges={[
            { text: "FUTURE", bg: EMERALD },
            { text: "THEATERS JAN", bg: CORAL },
          ]}
        />
      </Sequence>

      {/* Subtle coral editorial progress hairline at top */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: `${progress * 100}%`,
          height: 7,
          background: CORAL,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
