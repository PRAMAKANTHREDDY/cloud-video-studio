import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_IN_OUT, EASE_OUT } from "../core/motion";
import { TELUGU_FONT_STACK, useLayout } from "../core/layout";
import { isVideo, resolveAsset } from "../core/Media";
import { ProScene } from "../core/ProScene";
import { list, num, ProTemplateProps, str } from "./shared";

/**
 * pro_match_cut — visual / object / iris / split match-cut template.
 *
 * Keeps a focal subject locked to the exact same screen coordinate across rapid cuts
 * (photos or video clips), with continuous forward momentum, cut-frame blur/flash punch,
 * optional editorial lock-ring/crosshair guide, and a final hero hold + title slam.
 *
 * Modes:
 *  - "anchor" (default): focal point (focusX, focusY) locked to (anchorX, anchorY) across rapid cuts
 *  - "iris": circular iris-portal wipe expanding from the locked anchor on every cut
 *  - "split": alternating left/right graphic split-axis match-cut
 *
 * Props:
 *  - shots[]: string | { src, focusX (0-1), focusY (0-1), scale, rotate, label, monochrome, startSec }
 *  - mode: "anchor" | "iris" | "split" (default "anchor")
 *  - cutSec: base seconds per shot (default 0.26)
 *  - accelerate: boolean (default true; each shot 8% faster down to 0.11s)
 *  - beats[]: optional explicit cut timestamps in seconds
 *  - holdLastSec: hold duration on final shot for hero reveal (default 1.1s)
 *  - anchorX, anchorY: locked focal point on screen (0-1, default 0.5, 0.48)
 *  - guide: "ring" | "crosshair" | "frame" | "none" (default "ring")
 *  - flash: boolean (default true; subtle 1-frame cut flash + blur punch)
 *  - title, highlight[], kicker, counter (boolean)
 */

type Shot = {
  src: string;
  focusX: number;
  focusY: number;
  scale: number;
  rotate: number;
  label: string;
  monochrome: boolean;
  startSec: number;
};

interface Slot {
  start: number;
  end: number;
  shotIdx: number;
}

const FALLBACK_COLORS = ["#111827", "#7C1D1D", "#1E293B", "#0F2922", "#27183B", "#1A1815"];

function parseShots(raw: unknown): Shot[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === "string") {
        return { src: item, focusX: 0.5, focusY: 0.5, scale: 1, rotate: 0, label: "", monochrome: false, startSec: 0 };
      }
      if (item && typeof item === "object") {
        const o = item as Record<string, unknown>;
        return {
          src: str(o, "src") || str(o, "image") || str(o, "video"),
          focusX: num(o, "focusX", 0.5),
          focusY: num(o, "focusY", 0.5),
          scale: num(o, "scale", 1),
          rotate: num(o, "rotate", 0),
          label: str(o, "label"),
          monochrome: Boolean(o.monochrome),
          startSec: num(o, "startSec", 0),
        };
      }
      return null;
    })
    .filter((x): x is Shot => Boolean(x));
}

function buildSlots(count: number, fps: number, totalFrames: number, props: Record<string, unknown>): Slot[] {
  const beats = Array.isArray(props.beats)
    ? (props.beats as unknown[]).map(Number).filter((t) => Number.isFinite(t) && t >= 0)
    : [];
  const holdLastSec = num(props, "holdLastSec", 1.0);
  const holdFrames = Math.min(Math.round(totalFrames * 0.45), Math.max(0, Math.round(holdLastSec * fps)));
  const activeFrames = Math.max(fps * 0.5, totalFrames - holdFrames);

  if (beats.length >= 2) {
    const out: Slot[] = [];
    for (let i = 0; i < beats.length; i++) {
      const s = Math.round(beats[i] * fps);
      const e = i + 1 < beats.length ? Math.round(beats[i + 1] * fps) : totalFrames;
      if (s >= totalFrames) break;
      out.push({ start: s, end: Math.max(s + 1, Math.min(totalFrames, e)), shotIdx: i % count });
    }
    if (out.length) out[out.length - 1].end = totalFrames;
    return out;
  }

  const base = Math.max(0.1, Math.min(0.8, num(props, "cutSec", 0.26)));
  const accel = props.accelerate !== false ? 0.92 : 1.0;
  const slots: Slot[] = [];
  let t = 0;
  let i = 0;
  const maxCuts = Math.round(num(props, "count", 0)) || 64;
  while (t * fps < activeFrames && i < maxCuts) {
    const dur = Math.max(0.11, base * Math.pow(accel, i));
    const s = Math.round(t * fps);
    const e = Math.round((t + dur) * fps);
    slots.push({ start: s, end: Math.min(totalFrames, Math.max(s + 2, e)), shotIdx: i % count });
    t += dur;
    i++;
    if (num(props, "count", 0) > 0 && i >= maxCuts) break;
  }
  if (!slots.length) {
    slots.push({ start: 0, end: totalFrames, shotIdx: 0 });
  } else {
    slots[slots.length - 1].end = totalFrames;
  }
  return slots;
}

const AnchoredShot: React.FC<{
  shot: Shot;
  anchorX: number;
  anchorY: number;
  extraScale: number;
  extraRotate: number;
  blurPx: number;
  shotIndex: number;
  fps: number;
}> = ({ shot, anchorX, anchorY, extraScale, extraRotate, blurPx, shotIndex, fps }) => {
  const url = resolveAsset(shot.src);
  const dxPct = (anchorX - shot.focusX) * 100;
  const dyPct = (anchorY - shot.focusY) * 100;
  // Overscan slightly so shifting focusX/focusY never exposes empty borders
  const baseScale = Math.max(1.18, shot.scale) * extraScale;
  const mediaStyle: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: `${shot.focusX * 100}% ${shot.focusY * 100}%`,
    filter: [
      shot.monochrome ? "grayscale(1) contrast(1.18)" : "contrast(1.06) saturate(1.04)",
      blurPx > 0.1 ? `blur(${blurPx.toFixed(1)}px)` : "",
    ]
      .filter(Boolean)
      .join(" "),
  };

  return (
    <AbsoluteFill
      style={{
        background: FALLBACK_COLORS[shotIndex % FALLBACK_COLORS.length],
        transformOrigin: `${anchorX * 100}% ${anchorY * 100}%`,
        transform: `translate(${dxPct * 0.22}%, ${dyPct * 0.22}%) scale(${baseScale}) rotate(${shot.rotate + extraRotate}deg)`,
      }}
    >
      {url ? (
        isVideo(shot.src) ? (
          <OffthreadVideo
            src={url}
            muted
            startFrom={Math.max(0, Math.round(shot.startSec * fps))}
            style={mediaStyle}
          />
        ) : (
          <Img src={url} style={mediaStyle} />
        )
      ) : (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${anchorX * 100}% ${anchorY * 100}%, rgba(255,255,255,0.16), transparent 62%)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

const AnchorGuide: React.FC<{
  kind: string;
  cx: number;
  cy: number;
  u: number;
  accent: string;
  pulse: number;
  rot: number;
}> = ({ kind, cx, cy, u, accent, pulse, rot }) => {
  if (kind === "none") return null;
  const r = 195 * u * (1 + 0.06 * pulse);
  return (
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {kind === "ring" ? (
        <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
          <circle cx={0} cy={0} r={r} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={2.5 * u} strokeDasharray={`${26 * u} ${14 * u}`} />
          <circle cx={0} cy={0} r={r * 0.84} fill="none" stroke={accent} strokeWidth={2 * u} opacity={0.85} />
          {[0, 90, 180, 270].map((a) => (
            <line
              key={a}
              x1={Math.cos((a * Math.PI) / 180) * (r + 8 * u)}
              y1={Math.sin((a * Math.PI) / 180) * (r + 8 * u)}
              x2={Math.cos((a * Math.PI) / 180) * (r + 28 * u)}
              y2={Math.sin((a * Math.PI) / 180) * (r + 28 * u)}
              stroke={accent}
              strokeWidth={3.5 * u}
              strokeLinecap="round"
            />
          ))}
        </g>
      ) : kind === "crosshair" ? (
        <g stroke={accent} strokeWidth={2.5 * u} opacity={0.85}>
          <line x1={cx - 110 * u} y1={cy} x2={cx - 26 * u} y2={cy} />
          <line x1={cx + 26 * u} y1={cy} x2={cx + 110 * u} y2={cy} />
          <line x1={cx} y1={cy - 110 * u} x2={cx} y2={cy - 26 * u} />
          <line x1={cx} y1={cy + 26 * u} x2={cx} y2={cy + 110 * u} />
          <circle cx={cx} cy={cy} r={18 * u * (1 + 0.15 * pulse)} fill="none" />
        </g>
      ) : (
        <g stroke="rgba(255,255,255,0.85)" strokeWidth={3 * u} fill="none">
          {[
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ].map(([sx, sy], k) => {
            const x = cx + sx * r;
            const y = cy + sy * r;
            const d = 36 * u;
            return (
              <path
                key={k}
                d={`M ${x - sx * d} ${y} L ${x} ${y} L ${x} ${y - sy * d}`}
                stroke={k % 2 === 0 ? accent : "#FFFFFF"}
              />
            );
          })}
        </g>
      )}
    </svg>
  );
};

export const ProMatchCut: React.FC<ProTemplateProps> = ({ props, theme, debugSafe }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const L = useLayout();

  const shots = parseShots(props.shots);
  const safeShots: Shot[] = shots.length
    ? shots
    : [{ src: "", focusX: 0.5, focusY: 0.5, scale: 1, rotate: 0, label: "SHOT 01", monochrome: false, startSec: 0 }];

  const slots = buildSlots(safeShots.length, fps, durationInFrames, props);
  let idx = 0;
  for (let i = 0; i < slots.length; i++) {
    if (frame >= slots[i].start) idx = i;
  }
  const curSlot = slots[idx];
  const prevSlot = idx > 0 ? slots[idx - 1] : null;
  const local = frame - curSlot.start;
  const isLast = idx === slots.length - 1;

  const mode = str(props, "mode", "anchor") as "anchor" | "iris" | "split";
  const anchorX = num(props, "anchorX", 0.5);
  const anchorY = num(props, "anchorY", 0.48);
  const cx = anchorX * L.width;
  const cy = anchorY * L.height;
  const guide = str(props, "guide", "ring");
  const flashOn = props.flash !== false;

  // Continuous forward camera momentum + rhythmic zoom settle on each cut
  const overallZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.16], { easing: EASE_OUT });
  const cutSettle = interpolate(local, [0, 4], [1.09, 1.0], { extrapolateRight: "clamp", easing: EASE_OUT });
  const cutBlur = flashOn && idx > 0 ? interpolate(local, [0, 3], [5.5 * L.u, 0], { extrapolateRight: "clamp" }) : 0;
  const cutFlash = flashOn && idx > 0 ? interpolate(local, [0, 2], [0.28, 0], { extrapolateRight: "clamp" }) : 0;
  const microRot = (idx % 2 === 0 ? 1 : -1) * interpolate(local, [0, 4], [1.6, 0], { extrapolateRight: "clamp" });

  const shot = safeShots[curSlot.shotIdx];
  const prevShot = prevSlot ? safeShots[prevSlot.shotIdx] : null;

  // Mode-specific transition clip-path on the first 5 frames of each cut
  const transP = interpolate(local, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IN_OUT });
  const maxR = Math.hypot(L.width, L.height) * 0.85;
  let revealClip: string | undefined;
  if (idx > 0 && transP < 0.99) {
    if (mode === "iris") {
      revealClip = `circle(${(120 * L.u + transP * maxR).toFixed(1)}px at ${cx}px ${cy}px)`;
    } else if (mode === "split") {
      const pct = ((1 - transP) * 100).toFixed(1);
      revealClip = idx % 2 === 0 ? `inset(0 ${pct}% 0 0)` : `inset(0 0 0 ${pct}%)`;
    }
  }

  const title = str(props, "title");
  const kicker = str(props, "kicker");
  const hl = new Set(list(props, "highlight").map((w) => w.toLowerCase()));
  const titleP = spring({ frame: isLast ? local - 2 : -10, fps, config: { damping: 14, stiffness: 170 } });
  const showCounter = props.counter !== false;
  const guideRot = frame * 0.7 + idx * 24;
  const guidePulse = interpolate(local, [0, 4], [1, 0], { extrapolateRight: "clamp" });

  return (
    <ProScene
      theme={theme}
      move="none"
      beats={slots.map((s) => s.start)}
      debugSafe={debugSafe}
      background={<AbsoluteFill style={{ background: "#06080C" }} />}
    >
      {/* Previous shot underneath during iris/split transition */}
      {prevShot && revealClip ? (
        <AnchoredShot
          shot={prevShot}
          anchorX={anchorX}
          anchorY={anchorY}
          extraScale={overallZoom}
          extraRotate={0}
          blurPx={0}
          shotIndex={prevSlot!.shotIdx}
          fps={fps}
        />
      ) : null}

      {/* Active match-cut shot */}
      <Sequence key={idx} from={curSlot.start} durationInFrames={Math.max(1, curSlot.end - curSlot.start)} layout="none">
        <AbsoluteFill style={revealClip ? { clipPath: revealClip } : undefined}>
          <AnchoredShot
            shot={shot}
            anchorX={anchorX}
            anchorY={anchorY}
            extraScale={overallZoom * cutSettle}
            extraRotate={microRot}
            blurPx={cutBlur}
            shotIndex={curSlot.shotIdx}
            fps={fps}
          />
          {/* Subtle top/bottom gradient scrim for legibility */}
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.08) 35%, rgba(0,0,0,0.12) 65%, rgba(0,0,0,0.72) 100%)",
              pointerEvents: "none",
            }}
          />
        </AbsoluteFill>
      </Sequence>

      {/* Locked focal-anchor graphic guide */}
      <AnchorGuide kind={guide} cx={cx} cy={cy} u={L.u} accent={theme.accent} pulse={guidePulse} rot={guideRot} />

      {/* Top-left shot counter / match-cut telemetry badge */}
      {showCounter ? (
        <div
          style={{
            position: "absolute",
            left: L.safe.left,
            top: L.safe.top,
            display: "flex",
            alignItems: "center",
            gap: 12 * L.u,
            padding: `${8 * L.u}px ${18 * L.u}px`,
            background: "rgba(6,8,12,0.78)",
            border: `${2 * L.u}px solid ${theme.accent}`,
            borderRadius: 10 * L.u,
            fontFamily: "'Oswald', 'Noto Sans', sans-serif",
            fontWeight: 700,
            fontSize: L.type.label * 0.85,
            letterSpacing: "0.08em",
            color: "#FFFFFF",
          }}
        >
          <span style={{ color: theme.accent }}>{String(idx + 1).padStart(2, "0")}</span>
          <span style={{ opacity: 0.45 }}>/</span>
          <span style={{ opacity: 0.75 }}>{String(slots.length).padStart(2, "0")}</span>
          {shot.label ? (
            <>
              <span style={{ width: 6 * L.u, height: 6 * L.u, borderRadius: "50%", background: theme.accent2 }} />
              <span>{shot.label}</span>
            </>
          ) : null}
        </div>
      ) : null}

      {/* Per-shot label during rapid cuts (when not on final title hold) */}
      {shot.label && !(isLast && title) ? (
        <div
          style={{
            position: "absolute",
            left: L.safe.left,
            width: L.safe.right - L.safe.left,
            top: cy + 235 * L.u,
            textAlign: "center",
            transform: `scale(${interpolate(local, [0, 3], [1.1, 1], { extrapolateRight: "clamp" })})`,
          }}
        >
          <span
            style={{
              display: "inline-block",
              padding: `${8 * L.u}px ${24 * L.u}px`,
              background: "rgba(6,8,12,0.82)",
              borderBottom: `${4 * L.u}px solid ${theme.accent}`,
              fontFamily: "'Anton', 'Noto Sans', sans-serif",
              fontSize: L.type.h2 * 0.9,
              letterSpacing: "0.06em",
              color: "#FFFFFF",
              textTransform: "uppercase",
            }}
          >
            {shot.label}
          </span>
        </div>
      ) : null}

      {/* Final hero hold: kicker + punch-in title slam */}
      {isLast && title ? (
        <div
          style={{
            position: "absolute",
            left: L.safe.left,
            width: L.safe.right - L.safe.left,
            top: L.isVertical ? L.height * 0.64 : L.height * 0.6,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14 * L.u,
            opacity: Math.min(1, titleP * 1.4),
            transform: `translateY(${interpolate(titleP, [0, 1], [34 * L.u, 0])}px) scale(${interpolate(titleP, [0, 1], [1.14, 1])})`,
          }}
        >
          {kicker ? (
            <div
              style={{
                padding: `${6 * L.u}px ${20 * L.u}px`,
                background: theme.accent2,
                color: "#FFFFFF",
                fontFamily: "'Oswald', 'Noto Sans', sans-serif",
                fontWeight: 700,
                fontSize: L.type.label,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
              }}
            >
              {kicker}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: "'Anton', " + TELUGU_FONT_STACK,
              fontWeight: 900,
              fontSize: L.type.display * 1.05,
              lineHeight: 1.02,
              textAlign: "center",
              textTransform: "uppercase",
              letterSpacing: "0.02em",
              color: "#FFFFFF",
              textShadow: `0 ${8 * L.u}px ${28 * L.u}px rgba(0,0,0,0.85)`,
            }}
          >
            {title.split(" ").map((w, wi) => {
              const clean = w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
              const isHl = hl.has(clean);
              return (
                <span
                  key={wi}
                  style={{
                    display: "inline-block",
                    marginRight: "0.24em",
                    color: isHl ? "#0B0E14" : "#FFFFFF",
                    background: isHl ? theme.accent : undefined,
                    padding: isHl ? `0 ${14 * L.u}px` : undefined,
                    borderRadius: isHl ? 8 * L.u : undefined,
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Crisp 1-frame exposure flash on beat cut */}
      {cutFlash > 0.01 ? (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 48%, rgba(255,255,255,0.9), rgba(255,230,170,0.25) 60%, transparent 100%)",
            opacity: cutFlash,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      ) : null}
    </ProScene>
  );
};
