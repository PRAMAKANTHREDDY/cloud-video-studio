import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { LightSweep, WindowShadowOverlay } from "./FxPack";

const resolveMedia = (src?: string): string => {
  if (!src) return "";
  if (/^(https?:|data:|\/)/i.test(src)) return src;
  return staticFile(src.replace(/^assets\//i, ""));
};

const FONT_SANS = "'Inter', 'Noto Sans Telugu', system-ui, sans-serif";
const FONT_DISPLAY = "'Bebas Neue', 'Anton', 'Noto Sans Telugu', sans-serif";
const FONT_SERIF = "'Instrument Serif', 'Playfair Display', Georgia, 'Times New Roman', serif";

const EASE_OUT = (t: number) => 1 - Math.pow(1 - t, 3);

// -----------------------------------------------------------------------------
// 1. pro_scroll_number — Vertical Odometer Scrolling Numbers + Light Sweep
// -----------------------------------------------------------------------------
export const ProScrollNumber: React.FC<{
  value?: string;
  prefix?: string;
  suffix?: string;
  eyebrow?: string;
  subhead?: string;
  media?: string;
  accent?: string;
  lightSweep?: boolean;
}> = ({
  value = "100",
  prefix = "$",
  suffix = "M",
  eyebrow = "SCROLLING NUMBERS",
  subhead = "HOLLYWOOD VISUALS • MICRO BUDGET",
  media,
  accent = "#FACC15",
  lightSweep = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const digits = String(value).split("");
  const cellH = Math.round(170 * u);

  const bgUrl = media ? resolveMedia(media) : "";
  const bgScale = interpolate(frame, [0, 90], [1.04, 1.12], { extrapolateRight: "clamp" });
  const cardIn = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ background: "#07090F", fontFamily: FONT_SANS, overflow: "hidden" }}>
      {bgUrl ? (
        <Img
          src={bgUrl}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${bgScale})`,
            filter: "brightness(0.28) saturate(0.85)",
          }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(250,204,21,0.14), rgba(7,9,15,0.88) 65%)",
        }}
      />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24 * u,
          transform: `scale(${interpolate(cardIn, [0, 1], [0.92, 1])})`,
          opacity: cardIn,
        }}
      >
        {eyebrow ? (
          <div
            style={{
              fontSize: 28 * u,
              fontWeight: 800,
              letterSpacing: 6 * u,
              color: accent,
              textTransform: "uppercase",
            }}
          >
            {eyebrow}
          </div>
        ) : null}

        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: `${26 * u}px ${56 * u}px`,
            borderRadius: 28 * u,
            background: "rgba(255,255,255,0.06)",
            border: "1.5px solid rgba(255,255,255,0.18)",
            boxShadow: "0 24px 70px rgba(0,0,0,0.55)",
            overflow: "hidden",
          }}
        >
          {prefix ? (
            <span
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: 155 * u,
                lineHeight: 1,
                color: accent,
                marginRight: 8 * u,
              }}
            >
              {prefix}
            </span>
          ) : null}

          {digits.map((ch, idx) => {
            const isNum = /\d/.test(ch);
            if (!isNum) {
              return (
                <span
                  key={idx}
                  style={{
                    fontFamily: FONT_DISPLAY,
                    fontSize: 155 * u,
                    lineHeight: 1,
                    color: "#FFFFFF",
                    padding: `0 ${4 * u}px`,
                  }}
                >
                  {ch}
                </span>
              );
            }
            const target = Number(ch);
            const totalSteps = 10 + target;
            const delay = idx * 4;
            const prog = interpolate(frame, [delay, delay + 26], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: EASE_OUT,
            });
            const yOffset = -prog * totalSteps * cellH;
            const strip = Array.from({ length: totalSteps + 1 }, (_, k) => k % 10);

            return (
              <div
                key={idx}
                style={{
                  height: cellH,
                  overflow: "hidden",
                  display: "inline-flex",
                  flexDirection: "column",
                  minWidth: 88 * u,
                  alignItems: "center",
                }}
              >
                <div style={{ transform: `translateY(${yOffset}px)` }}>
                  {strip.map((d, k) => (
                    <div
                      key={k}
                      style={{
                        height: cellH,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: FONT_DISPLAY,
                        fontSize: 155 * u,
                        lineHeight: 1,
                        color: "#FFFFFF",
                        textShadow: "0 8px 28px rgba(0,0,0,0.5)",
                      }}
                    >
                      {d}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {suffix ? (
            <span
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: 130 * u,
                lineHeight: 1,
                color: accent,
                marginLeft: 8 * u,
              }}
            >
              {suffix}
            </span>
          ) : null}

          {lightSweep ? <LightSweep atSec={0.5} durationSec={0.85} opacity={0.62} /> : null}
        </div>

        {subhead ? (
          <div
            style={{
              fontSize: 34 * u,
              fontWeight: 700,
              letterSpacing: 2 * u,
              color: "rgba(255,255,255,0.88)",
              textAlign: "center",
              maxWidth: "84%",
            }}
          >
            {subhead}
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 2. pro_vox_article — Exact Vox News Article (W7G_ZIZEdio) — 9:16 & 16:9
// Warm crumpled tan parchment, crimson date badge, direct-on-parchment serif
// headline, animated yellow marker sweep, monochrome bottom cutout/portrait
// with outline glow, smooth 3D camera push-in.
// -----------------------------------------------------------------------------
export const ProVoxArticle: React.FC<{
  source?: string;
  date?: string;
  headline?: string;
  highlight?: string;
  body?: string;
  media?: string;
  accent?: string;
}> = ({
  source = "NEW ATLAS • TECH REPORT",
  date = "DEC 2026",
  headline = "Russian startup implants neural chips inside live pigeons to steer them like drones.",
  highlight = "neural chips inside live pigeons",
  body = "Neiry's PJN-1 biodrones carry solar GPS backpacks and chest cameras, claiming flights up to 400 kilometers in a single day.",
  media,
  accent = "#FACC15",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const isLandscape = width > height;
  const u = Math.min(width, height) / 1080;

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  const zoom = interpolate(frame, [0, 90], [1.0, 1.07], { extrapolateRight: "clamp" });
  const tiltY = interpolate(frame, [0, 90], [-2.5, 2.5], { extrapolateRight: "clamp" });
  const tiltX = interpolate(frame, [0, 90], [1.2, -1.0], { extrapolateRight: "clamp" });
  const markerProg = interpolate(frame, [14, 42], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });

  const imgUrl = media ? resolveMedia(media) : "";
  const idx = highlight ? headline.toLowerCase().indexOf(highlight.toLowerCase()) : -1;
  const before = idx >= 0 ? headline.slice(0, idx) : headline;
  const match = idx >= 0 ? headline.slice(idx, idx + highlight.length) : "";
  const after = idx >= 0 ? headline.slice(idx + highlight.length) : "";

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 32% 28%, #EFE2C6 0%, #D9C39A 52%, #BFA476 100%)",
        overflow: "hidden",
        perspective: 1400 * u,
      }}
    >
      {/* Crumpled parchment texture & subtle vignette */}
      <AbsoluteFill
        style={{
          opacity: 0.32,
          backgroundImage:
            "repeating-linear-gradient(128deg, rgba(90,62,28,0.12) 0px, transparent 3px, transparent 22px), repeating-linear-gradient(38deg, rgba(255,248,230,0.22) 0px, transparent 2px, transparent 18px)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 50%, transparent 48%, rgba(45,30,12,0.45) 100%)",
        }}
      />

      {/* Camera-rigged parchment stage (identical editorial grammar in 9:16 & 16:9) */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: isLandscape ? "row" : "column",
          alignItems: "center",
          justifyContent: "center",
          padding: isLandscape ? `${60 * u}px ${110 * u}px` : `${120 * u}px ${66 * u}px`,
          gap: isLandscape ? 54 * u : 34 * u,
          transform: `scale(${zoom * interpolate(enter, [0, 1], [0.94, 1])}) rotateY(${tiltY}deg) rotateX(${tiltX}deg)`,
          opacity: enter,
        }}
      >
        {/* Text column directly blended onto parchment (W7G_ZIZEdio look) */}
        <div
          style={{
            flex: isLandscape ? 1.15 : undefined,
            width: isLandscape ? undefined : "100%",
            display: "flex",
            flexDirection: "column",
            gap: 20 * u,
          }}
        >
          {/* Red date pill + publication tag */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 * u }}>
            <span
              style={{
                background: "#DC2626",
                color: "#FFFFFF",
                fontFamily: FONT_SANS,
                fontWeight: 900,
                fontSize: 22 * u,
                letterSpacing: 1.5 * u,
                padding: `${7 * u}px ${16 * u}px`,
                textTransform: "uppercase",
                boxShadow: "0 4px 12px rgba(220,38,38,0.35)",
              }}
            >
              {date}
            </span>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontWeight: 700,
                fontSize: 20 * u,
                letterSpacing: 2 * u,
                color: "#4B3B24",
                textTransform: "uppercase",
              }}
            >
              {source}
            </span>
          </div>

          {/* Serif headline with animated yellow highlighter sweep */}
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontWeight: 700,
              fontSize: (isLandscape ? 64 : 66) * u,
              lineHeight: 1.12,
              color: "#171411",
              letterSpacing: -0.5 * u,
            }}
          >
            {before}
            {match ? (
              <span
                style={{
                  position: "relative",
                  display: "inline",
                  backgroundImage: `linear-gradient(90deg, ${accent} 0%, ${accent} 100%)`,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: `${markerProg}% 88%`,
                  backgroundPosition: "0 80%",
                  padding: `0 ${6 * u}px`,
                }}
              >
                {match}
              </span>
            ) : null}
            {after}
          </div>

          {/* Body copy with subtle red underline accent */}
          {body ? (
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: (isLandscape ? 30 : 32) * u,
                lineHeight: 1.42,
                color: "#2C241A",
                borderLeft: `${5 * u}px solid #DC2626`,
                paddingLeft: 20 * u,
              }}
            >
              {body}
            </div>
          ) : null}
        </div>

        {/* Monochrome high-contrast cutout / photo card with colored outline stroke */}
        {imgUrl ? (
          <div
            style={{
              flex: isLandscape ? 0.85 : undefined,
              width: isLandscape ? undefined : "92%",
              height: isLandscape ? 540 * u : 460 * u,
              position: "relative",
              borderRadius: 12 * u,
              border: `${6 * u}px solid #FFFFFF`,
              outline: `${3 * u}px solid rgba(220,38,38,0.75)`,
              boxShadow: "0 24px 55px rgba(40,26,10,0.42)",
              overflow: "hidden",
              transform: `rotate(${isLandscape ? 1.4 : -1.2}deg)`,
            }}
          >
            <Img
              src={imgUrl}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "grayscale(0.75) contrast(1.18)",
              }}
            />
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 3. pro_faceless_hero — Fixed Iman Gadzhi Faceless Steady Character (Dd_eEa_snT4)
// Unobstructed giant backdrop word + crisp crimson X ABOVE the subject,
// soft-feathered portrait frame, floating dark-glass stat badges, safe-zone title.
// -----------------------------------------------------------------------------
export const ProFacelessHero: React.FC<{
  media?: string;
  backdropWord?: string;
  caption?: string;
  badges?: string[];
  accent?: string;
  lightSweep?: boolean;
}> = ({
  media,
  backdropWord = "HOW",
  caption = "FACELESS STEADY CHARACTER",
  badges = ["2045 FORECAST", "10X SPEED", "AI ERA"],
  accent = "#EF4444",
  lightSweep = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const imgUrl = media ? resolveMedia(media) : "";

  const heroIn = spring({ frame, fps, config: { damping: 16, stiffness: 115 } });
  const wordIn = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 15, stiffness: 120 } });
  const floatY = Math.sin(frame / 18) * 7 * u;

  return (
    <AbsoluteFill style={{ background: "#050609", fontFamily: FONT_SANS, overflow: "hidden" }}>
      {/* Subtle dark grid + crimson backlight */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: `${48 * u}px ${48 * u}px`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 24%, ${accent}38 0%, transparent 52%), radial-gradient(circle at 50% 70%, rgba(59,130,246,0.18), transparent 55%)`,
        }}
      />

      {/* TOP HEADER ZONE: 100% visible giant word + bold crimson cross (never covered by photo!) */}
      <div
        style={{
          position: "absolute",
          top: 90 * u,
          left: 0,
          right: 0,
          height: 290 * u,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${interpolate(wordIn, [0, 1], [0.85, 1])})`,
          opacity: wordIn,
        }}
      >
        {/* Full visible crimson X behind the word */}
        <svg
          width={360 * u}
          height={260 * u}
          viewBox="0 0 360 260"
          style={{ position: "absolute", opacity: 0.72 }}
        >
          <line x1="40" y1="20" x2="320" y2="240" stroke={accent} strokeWidth="22" strokeLinecap="round" />
          <line x1="320" y1="20" x2="40" y2="240" stroke={accent} strokeWidth="22" strokeLinecap="round" />
        </svg>
        <div
          style={{
            position: "relative",
            fontFamily: FONT_DISPLAY,
            fontSize: 215 * u,
            lineHeight: 0.9,
            letterSpacing: 10 * u,
            color: "#FFFFFF",
            textShadow: `0 12px 44px rgba(0,0,0,0.85), 0 0 40px ${accent}55`,
          }}
        >
          {backdropWord}
        </div>
      </div>

      {/* CENTER SUBJECT STAGE: sits cleanly below header zone with subtle glow border */}
      <div
        style={{
          position: "absolute",
          top: 410 * u,
          left: "50%",
          width: 780 * u,
          height: 920 * u,
          transform: `translateX(-50%) translateY(${floatY}px) scale(${interpolate(heroIn, [0, 1], [0.92, 1])})`,
          borderRadius: 32 * u,
          overflow: "hidden",
          border: `2px solid rgba(255,255,255,0.16)`,
          boxShadow: `0 30px 90px rgba(0,0,0,0.8), 0 0 45px ${accent}25`,
          opacity: heroIn,
        }}
      >
        {imgUrl ? (
          <Img
            src={imgUrl}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 18%",
            }}
          />
        ) : null}
        {/* Subtle bottom vignette fade inside portrait */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, transparent 62%, rgba(5,6,9,0.75) 100%)",
          }}
        />
        {lightSweep ? <LightSweep atSec={0.5} durationSec={0.85} opacity={0.45} /> : null}
      </div>

      {/* Floating glass stat badges around the subject */}
      {badges.slice(0, 3).map((b, i) => {
        const bSpring = spring({ frame: Math.max(0, frame - (10 + i * 6)), fps, config: { damping: 14, stiffness: 130 } });
        const positions = [
          { top: 520 * u, left: 48 * u },
          { top: 760 * u, right: 48 * u },
          { top: 1040 * u, left: 56 * u },
        ];
        const pos = positions[i];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              ...pos,
              padding: `${16 * u}px ${26 * u}px`,
              borderRadius: 16 * u,
              background: "rgba(10,12,18,0.88)",
              border: `1.5px solid ${accent}BB`,
              boxShadow: `0 12px 32px rgba(0,0,0,0.65), 0 0 22px ${accent}33`,
              color: "#FFFFFF",
              fontWeight: 800,
              fontSize: 27 * u,
              letterSpacing: 1.4 * u,
              transform: `scale(${bSpring}) translateY(${Math.sin((frame + i * 15) / 16) * 5 * u}px)`,
              opacity: bSpring,
            }}
          >
            {b}
          </div>
        );
      })}

      {/* Bottom caption well above Shorts player bar safe zone */}
      {caption ? (
        <div
          style={{
            position: "absolute",
            bottom: 240 * u,
            left: 60 * u,
            right: 60 * u,
            textAlign: "center",
            fontFamily: FONT_DISPLAY,
            fontSize: 64 * u,
            letterSpacing: 4 * u,
            color: "#FFFFFF",
            textShadow: "0 6px 24px rgba(0,0,0,0.9)",
          }}
        >
          {caption}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 4. pro_minimal_reel — Object-Centered Minimal Reel (MJHpo7pOaLg Type #1)
// Clean white studio + sunlit WindowShadowOverlay + monochrome object in bold
// circle with concentric dashed orbital ring + LightSweep.
// -----------------------------------------------------------------------------
export const ProMinimalReel: React.FC<{
  title?: string;
  badge?: string;
  media?: string;
  dark?: boolean;
  windowShadow?: boolean;
  lightSweep?: boolean;
}> = ({
  title = "Creativity",
  badge = "MINIMAL REEL • OBJECT",
  media,
  dark = false,
  windowShadow = true,
  lightSweep = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const imgUrl = media ? resolveMedia(media) : "";

  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const rot = frame * 0.45;
  const bg = dark ? "#0B0D12" : "#F5F6F8";
  const fg = dark ? "#FFFFFF" : "#0F172A";

  return (
    <AbsoluteFill style={{ background: bg, fontFamily: FONT_SANS, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: dark
            ? "radial-gradient(circle at 50% 48%, rgba(255,255,255,0.06), transparent 65%)"
            : "radial-gradient(circle at 50% 48%, #FFFFFF 15%, #DDE2EA 100%)",
        }}
      />
      {windowShadow && !dark ? <WindowShadowOverlay opacity={0.14} /> : null}

      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 54 * u,
        }}
      >
        <div
          style={{
            fontSize: 96 * u,
            fontWeight: 800,
            letterSpacing: -2 * u,
            color: fg,
            transform: `translateY(${interpolate(pop, [0, 1], [-24 * u, 0])}px)`,
            opacity: pop,
          }}
        >
          {title}
        </div>

        {/* Concentric dashed orbital ring + bold circular object */}
        <div
          style={{
            position: "relative",
            width: 580 * u,
            height: 580 * u,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${interpolate(pop, [0, 1], [0.82, 1])})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: `2.5px dashed ${dark ? "rgba(255,255,255,0.28)" : "rgba(15,23,42,0.24)"}`,
              transform: `rotate(${rot}deg)`,
            }}
          />
          <div
            style={{
              width: 480 * u,
              height: 480 * u,
              borderRadius: "50%",
              overflow: "hidden",
              background: "#0B0D12",
              boxShadow: "0 28px 75px rgba(15,23,42,0.28)",
              position: "relative",
            }}
          >
            {imgUrl ? (
              <Img
                src={imgUrl}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: "grayscale(1) contrast(1.2)",
                }}
              />
            ) : null}
            {lightSweep ? <LightSweep atSec={0.4} durationSec={0.8} opacity={0.55} /> : null}
          </div>
        </div>

        {badge ? (
          <div
            style={{
              padding: `${16 * u}px ${36 * u}px`,
              borderRadius: 999,
              background: fg,
              color: bg,
              fontWeight: 800,
              fontSize: 28 * u,
              letterSpacing: 3 * u,
            }}
          >
            {badge}
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 5. pro_minimal_char — Character Pop-Out Minimal (MJHpo7pOaLg Type #2, 5:48)
// Light studio + visible grid + soft diagonal light beams + solid gradient rounded
// box; the CUTOUT person stands in the box with head/shoulders breaking out of
// the top edge (bottom stays clipped to the box). Falls back to a framed photo.
// -----------------------------------------------------------------------------
export const ProMinimalChar: React.FC<{
  name?: string;
  role?: string;
  media?: string;
  cutout?: string;
  gradientFrom?: string;
  gradientTo?: string;
}> = ({
  name = "",
  role = "",
  media,
  cutout,
  gradientFrom = "#E3141B",
  gradientTo = "#8A0B10",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const cutUrl = cutout ? resolveMedia(cutout) : "";
  const imgUrl = media ? resolveMedia(media) : "";
  const boxIn = spring({ frame, fps, config: { damping: 15, stiffness: 120 } });
  const personIn = spring({ frame: Math.max(0, frame - 5), fps, config: { damping: 14, stiffness: 110 } });
  const beam = interpolate(frame, [0, 90], [-6, 6]);

  const boxW = 600 * u;
  const boxH = 680 * u;
  const boxTop = height * 0.5 - boxH * 0.38; // box sits a bit low so the head has room
  const popUp = 330 * u; // how far the cut-out may rise above the box top

  return (
    <AbsoluteFill style={{ background: "#ECEEF1", fontFamily: FONT_SANS, overflow: "hidden" }}>
      {/* Visible studio grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(15,23,42,0.13) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(15,23,42,0.13) 1.5px, transparent 1.5px)",
          backgroundSize: `${135 * u}px ${135 * u}px`,
          backgroundPosition: "center center",
        }}
      />
      {/* Soft diagonal light beams */}
      <AbsoluteFill
        style={{
          transform: `translateX(${beam}%)`,
          background:
            "linear-gradient(118deg, transparent 8%, rgba(255,255,255,0.85) 16%, transparent 27%, transparent 46%, rgba(255,255,255,0.7) 56%, transparent 66%, transparent 78%, rgba(255,255,255,0.6) 86%, transparent 94%)",
          filter: `blur(${22 * u}px)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 55%, rgba(15,23,42,0.10) 100%)" }} />

      {/* Gradient box */}
      <div
        style={{
          position: "absolute",
          left: (width - boxW) / 2,
          top: boxTop,
          width: boxW,
          height: boxH,
          borderRadius: 44 * u,
          background: `linear-gradient(150deg, ${gradientFrom} 0%, ${gradientTo} 100%)`,
          boxShadow: `0 ${30 * u}px ${70 * u}px ${gradientTo}55`,
          transform: `scale(${interpolate(boxIn, [0, 1], [0.7, 1])})`,
          opacity: boxIn,
        }}
      />

      {/* Person: clipped at the box bottom, free to break out of the top */}
      <div
        style={{
          position: "absolute",
          left: (width - boxW) / 2 - 150 * u,
          width: boxW + 300 * u,
          top: boxTop - popUp,
          height: boxH + popUp,
          overflow: "hidden",
          borderBottomLeftRadius: 44 * u,
          borderBottomRightRadius: 44 * u,
          opacity: personIn,
        }}
      >
        {cutUrl ? (
          <Img
            src={cutUrl}
            style={{
              position: "absolute",
              left: "50%",
              bottom: 0,
              height: "auto",
              width: "auto",
              maxHeight: "98%",
              maxWidth: "100%",
              transform: `translateX(-50%) translateY(${interpolate(personIn, [0, 1], [140 * u, 0])}px)`,
              filter: `drop-shadow(0 ${18 * u}px ${30 * u}px rgba(0,0,0,0.35))`,
            }}
          />
        ) : imgUrl ? (
          <Img
            src={imgUrl}
            style={{
              position: "absolute",
              left: 150 * u + 40 * u,
              right: 150 * u + 40 * u,
              bottom: 40 * u,
              height: boxH * 0.9,
              objectFit: "cover",
              borderRadius: 32 * u,
              border: `${8 * u}px solid #FFFFFF`,
              transform: `translateY(${interpolate(personIn, [0, 1], [80 * u, 0])}px)`,
            }}
          />
        ) : null}
      </div>

      {name ? (
        <div
          style={{
            position: "absolute",
            top: boxTop + boxH + 50 * u,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: personIn,
          }}
        >
          <div style={{ fontSize: 66 * u, fontWeight: 900, color: "#0F172A", letterSpacing: -1 * u }}>{name}</div>
          {role ? (
            <div
              style={{
                marginTop: 12 * u,
                display: "inline-block",
                padding: `${10 * u}px ${28 * u}px`,
                borderRadius: 999,
                background: "#0F172A",
                color: "#FFFFFF",
                fontWeight: 800,
                fontSize: 26 * u,
                letterSpacing: 3 * u,
              }}
            >
              {role}
            </div>
          ) : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 6. pro_minimal_text — Text-Centered Minimal (MJHpo7pOaLg Type #3, 8:55)
// White studio + WindowShadowOverlay + huge 18% outlined italic watermark behind
// + stacked mixed-weight foreground typography with bold crimson highlight word.
// -----------------------------------------------------------------------------
export const ProMinimalText: React.FC<{
  watermark?: string;
  line1?: string;
  highlight?: string;
  line2?: string;
  accent?: string;
}> = ({
  watermark = "FOCUS",
  line1 = "Hesitation",
  highlight = "STEALS YOUR BIGGEST",
  line2 = "opportunities",
  accent = "#DC2626",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const p1 = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const p2 = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 130 } });
  const p3 = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ background: "#F7F8FA", fontFamily: FONT_SANS, overflow: "hidden" }}>
      <WindowShadowOverlay opacity={0.16} />

      {/* Giant 18%-opacity italic outlined watermark behind (exact MJHpo7pOaLg 9:12) */}
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontStyle: "italic",
            fontSize: 340 * u,
            color: "transparent",
            WebkitTextStroke: `${3 * u}px rgba(15,23,42,0.16)`,
            letterSpacing: 12 * u,
            transform: `scale(${interpolate(frame, [0, 60], [0.95, 1.06], { extrapolateRight: "clamp" })})`,
            userSelect: "none",
          }}
        >
          {watermark}
        </div>
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: `0 ${72 * u}px`,
          textAlign: "center",
          gap: 14 * u,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 88 * u,
            fontWeight: 500,
            color: "#334155",
            transform: `translateY(${interpolate(p1, [0, 1], [24 * u, 0])}px)`,
            opacity: p1,
          }}
        >
          {line1}
        </div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 118 * u,
            lineHeight: 0.96,
            letterSpacing: 2 * u,
            color: accent,
            transform: `scale(${interpolate(p2, [0, 1], [0.85, 1])})`,
            opacity: p2,
          }}
        >
          {highlight}
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontStyle: "italic",
            fontSize: 96 * u,
            color: "#0F172A",
            transform: `translateY(${interpolate(p3, [0, 1], [24 * u, 0])}px)`,
            opacity: p3,
          }}
        >
          {line2}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 7. pro_reel_fan — Fanned Viral Reel Cards + Glowing Counter (MJHpo7pOaLg 0:02)
// All 3 cards fully readable: side cards sit beside (not behind) the centre card.
// -----------------------------------------------------------------------------
export const ProReelFan: React.FC<{
  counter?: string;
  label?: string;
  cards?: { title: string; media?: string }[];
  accent?: string;
}> = ({
  counter = "1,000,000+",
  label = "VIRAL VIEWS",
  cards = [{ title: "DESTROY" }, { title: "BROUGHT" }, { title: "MINIMAL" }],
  accent = "#3B82F6",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const fan = spring({ frame, fps, config: { damping: 15, stiffness: 105 } });
  const cardW = 300 * u;
  const cardH = 520 * u;

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 50% 55%, #1B3366 0%, #0A1428 45%, #04060C 85%)",
        fontFamily: FONT_SANS,
        overflow: "hidden",
      }}
    >
      {/* soft floor spotlight under the cards */}
      <div
        style={{
          position: "absolute",
          left: "10%",
          right: "10%",
          top: height * 0.5 + 200 * u,
          height: 160 * u,
          background: `radial-gradient(ellipse at 50% 50%, ${accent}55, transparent 70%)`,
          filter: `blur(${20 * u}px)`,
        }}
      />

      <div style={{ position: "absolute", top: 240 * u, left: 0, right: 0, textAlign: "center", opacity: fan }}>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 150 * u,
            color: "#FFFFFF",
            letterSpacing: 4 * u,
            textShadow: `0 0 34px ${accent}`,
          }}
        >
          {counter}
        </div>
        <div style={{ fontSize: 32 * u, fontWeight: 800, letterSpacing: 6 * u, color: "#BFDBFE" }}>{label}</div>
      </div>

      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 260 * u }}>
        {cards.slice(0, 3).map((c, i) => {
          const offset = i - 1;
          const delay = i === 1 ? 0 : 4;
          const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 15, stiffness: 105 } });
          const rot = offset * 8 * p;
          const tx = offset * 335 * u * p;
          const ty = Math.abs(offset) * 40 * u;
          const url = c.media ? resolveMedia(c.media) : "";
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                width: cardW,
                height: cardH,
                borderRadius: 26 * u,
                background: "#FFFFFF",
                border: `${4 * u}px solid ${i === 1 ? "#60A5FA" : accent}`,
                boxShadow: `0 ${26 * u}px ${60 * u}px rgba(0,0,0,0.6), 0 0 ${28 * u}px ${accent}55`,
                transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${i === 1 ? 1.04 : 0.95})`,
                zIndex: i === 1 ? 3 : 1,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                opacity: p,
              }}
            >
              <div
                style={{
                  padding: `${16 * u}px ${10 * u}px`,
                  textAlign: "center",
                  fontFamily: FONT_DISPLAY,
                  fontSize: 50 * u,
                  lineHeight: 1,
                  color: "#0F172A",
                  background: "#FFFFFF",
                }}
              >
                {c.title}
              </div>
              <div style={{ flex: 1, position: "relative", background: "#1E293B" }}>
                {url ? (
                  <Img
                    src={url}
                    style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(1.12) contrast(1.05)" }}
                  />
                ) : null}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 8. pro_minimal_bullets — Minimal Diamond Bullet Breakdown (MJHpo7pOaLg 0:06)
// -----------------------------------------------------------------------------
export const ProMinimalBullets: React.FC<{
  title?: string;
  media?: string;
  bullets?: string[];
  accent?: string;
}> = ({
  title = "WHY IT WORKS",
  media,
  bullets = ["Clean white studio design", "Minimal vector graphics", "Smooth spring shapes"],
  accent = "#2563EB",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const imgUrl = media ? resolveMedia(media) : "";
  const cardIn = spring({ frame, fps, config: { damping: 16, stiffness: 115 } });

  return (
    <AbsoluteFill style={{ background: "#F8FAFC", fontFamily: FONT_SANS, overflow: "hidden" }}>
      <WindowShadowOverlay opacity={0.15} />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: `${90 * u}px ${74 * u}px`,
          gap: 54 * u,
        }}
      >
        {/* Top framed mini reel card */}
        <div
          style={{
            width: 440 * u,
            height: 540 * u,
            borderRadius: 32 * u,
            background: "#FFFFFF",
            border: `4px solid ${accent}`,
            boxShadow: "0 24px 60px rgba(15,23,42,0.18)",
            overflow: "hidden",
            transform: `scale(${cardIn})`,
          }}
        >
          <div
            style={{
              padding: `${16 * u}px`,
              textAlign: "center",
              fontWeight: 900,
              fontSize: 30 * u,
              color: accent,
              letterSpacing: 2 * u,
            }}
          >
            {title}
          </div>
          {imgUrl ? (
            <Img src={imgUrl} style={{ width: "100%", height: "86%", objectFit: "cover" }} />
          ) : null}
        </div>

        {/* Staggered diamond bullet points */}
        <div style={{ display: "flex", flexDirection: "column", gap: 26 * u, width: "100%" }}>
          {bullets.slice(0, 4).map((b, i) => {
            const sp = spring({ frame: Math.max(0, frame - (10 + i * 7)), fps, config: { damping: 15, stiffness: 130 } });
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 22 * u,
                  transform: `translateX(${interpolate(sp, [0, 1], [-40 * u, 0])}px)`,
                  opacity: sp,
                }}
              >
                <div
                  style={{
                    width: 24 * u,
                    height: 24 * u,
                    background: accent,
                    transform: "rotate(45deg)",
                    flexShrink: 0,
                  }}
                />
                <div style={{ fontSize: 44 * u, fontWeight: 700, color: "#0F172A" }}>{b}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 9. pro_glow_chapter — Glowing Numbered Section Pivot (MJHpo7pOaLg 0:42-0:54)
// Huge metallic #1 / #2 / #3 behind + neon-glowing title cutting across front.
// -----------------------------------------------------------------------------
export const ProGlowChapter: React.FC<{
  number?: string;
  title?: string;
  subtitle?: string;
  accent?: string;
}> = ({
  number = "#1",
  title = "Object-Centered",
  subtitle = "STYLE BREAKDOWN",
  accent = "#38BDF8",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 50%, ${accent}22 0%, #04060B 66%)`,
        fontFamily: FONT_SANS,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${interpolate(pop, [0, 1], [0.82, 1])})`,
          opacity: pop,
        }}
      >
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontStyle: "italic",
            fontSize: 380 * u,
            lineHeight: 0.85,
            background: "linear-gradient(180deg, #FFFFFF 0%, #64748B 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            opacity: 0.88,
          }}
        >
          {number}
        </div>
        <div
          style={{
            position: "relative",
            zIndex: 2,
            marginTop: -90 * u,
            fontSize: 84 * u,
            fontWeight: 900,
            color: accent,
            textShadow: `0 0 36px ${accent}, 0 6px 24px rgba(0,0,0,0.95)`,
            textAlign: "center",
          }}
        >
          {title}
        </div>
        {subtitle ? (
          <div
            style={{
              marginTop: 22 * u,
              fontSize: 28 * u,
              fontWeight: 700,
              letterSpacing: 6 * u,
              color: "rgba(255,255,255,0.68)",
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 10. pro_iman_grid_card — Iman Gadzhi Dark Grid 3D Floating Card (Dd_eEa_snT4)
// Pure black fine-grid studio + floating 3D-tilted card/book/product + LightSweep
// -----------------------------------------------------------------------------
export const ProImanGridCard: React.FC<{
  media?: string;
  label?: string;
  caption?: string;
  accent?: string;
}> = ({
  media,
  label = "KEY ARTIFACT",
  caption = "3D FLOATING GRID STAGE",
  accent = "#F59E0B",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const imgUrl = media ? resolveMedia(media) : "";
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 105 } });
  const rotY = interpolate(frame, [0, 60], [-14, 10], { extrapolateRight: "clamp" });
  const floatY = Math.sin(frame / 16) * 10 * u;

  return (
    <AbsoluteFill
      style={{
        background: "#050507",
        fontFamily: FONT_SANS,
        overflow: "hidden",
        perspective: 1400 * u,
      }}
    >
      {/* Pure fine-grid studio background */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: `${44 * u}px ${44 * u}px`,
          WebkitMaskImage: "radial-gradient(circle at 50% 50%, black 35%, transparent 82%)",
          maskImage: "radial-gradient(circle at 50% 50%, black 35%, transparent 82%)",
        }}
      />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 48 * u,
        }}
      >
        <div
          style={{
            fontSize: 28 * u,
            fontWeight: 800,
            letterSpacing: 6 * u,
            color: accent,
            opacity: pop,
          }}
        >
          {label}
        </div>

        <div
          style={{
            width: 520 * u,
            height: 700 * u,
            borderRadius: 24 * u,
            overflow: "hidden",
            border: `2px solid ${accent}99`,
            boxShadow: `0 36px 90px rgba(0,0,0,0.85), 0 0 60px ${accent}33`,
            transform: `translateY(${floatY}px) rotateY(${rotY}deg) scale(${pop})`,
            position: "relative",
            background: "#11131A",
          }}
        >
          {imgUrl ? <Img src={imgUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
          <LightSweep atSec={0.35} durationSec={0.85} opacity={0.62} />
        </div>

        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 58 * u,
            letterSpacing: 4 * u,
            color: "#FFFFFF",
            opacity: pop,
          }}
        >
          {caption}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// 11. pro_iman_arc_word — Iman Gadzhi Moody Serif + Animated White Arc (Dd_eEa_snT4)
// -----------------------------------------------------------------------------
export const ProImanArcWord: React.FC<{
  word?: string;
  subtext?: string;
  media?: string;
}> = ({
  word = "TIME",
  subtext = "THE ONLY ASSET THAT MATTERS",
  media,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const imgUrl = media ? resolveMedia(media) : "";
  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const arcLen = 900;
  const arcDraw = interpolate(frame, [6, 32], [arcLen, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT,
  });

  return (
    <AbsoluteFill style={{ background: "#05070E", fontFamily: FONT_SANS, overflow: "hidden" }}>
      {imgUrl ? (
        <Img
          src={imgUrl}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "brightness(0.45) contrast(1.18) saturate(0.8)",
            transform: `scale(${interpolate(frame, [0, 60], [1.02, 1.1], { extrapolateRight: "clamp" })})`,
          }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 25% 30%, rgba(37,99,235,0.28), transparent 55%), linear-gradient(180deg, rgba(5,7,14,0.35), rgba(5,7,14,0.85))",
        }}
      />

      {/* Animated hand-drawn white swoosh arc across the frame */}
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
      >
        <path
          d="M 80 1220 Q 480 620 1020 760"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={arcLen}
          strokeDashoffset={arcDraw}
          opacity="0.88"
        />
      </svg>

      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24 * u,
          transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
          opacity: pop,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 210 * u,
            letterSpacing: 16 * u,
            color: "#FFFFFF",
            textShadow: "0 12px 50px rgba(0,0,0,0.85)",
          }}
        >
          {word}
        </div>
        <div
          style={{
            fontSize: 30 * u,
            fontWeight: 700,
            letterSpacing: 5 * u,
            color: "rgba(255,255,255,0.82)",
          }}
        >
          {subtext}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const wrap = (C: React.FC<any>): React.FC<any> => (raw) => <C {...(raw?.props ?? raw)} />;

export const VIRAL_STYLES: Record<string, React.FC<any>> = {
  pro_scroll_number: wrap(ProScrollNumber),
  pro_vox_article: wrap(ProVoxArticle),
  pro_faceless_hero: wrap(ProFacelessHero),
  pro_minimal_reel: wrap(ProMinimalReel),
  pro_minimal_char: wrap(ProMinimalChar),
  pro_minimal_text: wrap(ProMinimalText),
  pro_reel_fan: wrap(ProReelFan),
  pro_minimal_bullets: wrap(ProMinimalBullets),
  pro_glow_chapter: wrap(ProGlowChapter),
  pro_iman_grid_card: wrap(ProImanGridCard),
  pro_iman_arc_word: wrap(ProImanArcWord),
};
