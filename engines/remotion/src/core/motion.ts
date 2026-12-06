import { Easing, interpolate, spring } from "remotion";

/**
 * Shared motion language. Rule for every pro template: the frame is NEVER still.
 * The legacy templates animated in during the first ~1s and then held a frozen frame for
 * 2-3s; viewers swipe away on frozen frames. `cameraMove` always drifts, and `beatPulse`
 * adds punch-in zooms on beats (scene start + any emphasis times).
 */

export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

export type CameraMove =
  | "push_in"
  | "pull_out"
  | "pan_left"
  | "pan_right"
  | "drift_up"
  | "handheld"
  | "none";

export interface CameraState {
  scale: number;
  x: number;
  y: number;
  rotate: number;
}

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Continuous camera move across the whole scene (0..1 progress). Amounts are in units of `u`. */
export function cameraMove(move: CameraMove, frame: number, duration: number, u: number, intensity = 1): CameraState {
  const p = interpolate(frame, [0, Math.max(1, duration)], [0, 1], clamp);
  const k = intensity;
  // Tiny organic drift on top of every move so nothing is perfectly static.
  const breathe = Math.sin(frame / 23) * 0.004 * k;
  switch (move) {
    case "push_in":
      return { scale: 1.04 + 0.1 * k * p + breathe, x: 0, y: 0, rotate: 0 };
    case "pull_out":
      return { scale: 1.16 - 0.1 * k * p + breathe, x: 0, y: 0, rotate: 0 };
    case "pan_left":
      return { scale: 1.14 + breathe, x: (40 - 80 * p) * u * k, y: 0, rotate: 0 };
    case "pan_right":
      return { scale: 1.14 + breathe, x: (-40 + 80 * p) * u * k, y: 0, rotate: 0 };
    case "drift_up":
      return { scale: 1.1 + 0.03 * p + breathe, x: 0, y: (30 - 60 * p) * u * k, rotate: 0 };
    case "handheld":
      return {
        scale: 1.08 + 0.04 * p,
        x: (Math.sin(frame / 9) * 5 + Math.sin(frame / 4.3) * 2) * u * k,
        y: (Math.cos(frame / 11) * 4 + Math.sin(frame / 5.1) * 1.5) * u * k,
        rotate: Math.sin(frame / 17) * 0.25 * k,
      };
    default:
      return { scale: 1.02 + breathe, x: 0, y: 0, rotate: 0 };
  }
}

/**
 * Punch-in zoom pulses: a fast 0->peak->settle bump at each beat frame.
 * Returns an extra scale multiplier (1 = none).
 */
export function beatPulse(frame: number, fps: number, beatFrames: number[], strength = 0.06): number {
  let extra = 0;
  for (const b of beatFrames) {
    if (frame < b) continue;
    const s = spring({ frame: frame - b, fps, config: { damping: 11, stiffness: 260, mass: 0.6 } });
    // rises to 1 then holds; turn it into a bump that settles to a small residual zoom
    const bump = interpolate(frame - b, [0, 4, 14], [0, 1, 0.35], clamp);
    extra += strength * Math.max(bump, 0) * Math.min(1, s + 0.2);
  }
  return 1 + extra;
}

/** Short screen shake (impact hit) starting at `start` frame. Returns px offsets. */
export function impactShake(frame: number, start: number, u: number, amount = 14, length = 10): { x: number; y: number } {
  const t = frame - start;
  if (t < 0 || t > length) return { x: 0, y: 0 };
  const decay = 1 - t / length;
  return {
    x: Math.sin(t * 2.7) * amount * decay * u,
    y: Math.cos(t * 3.3) * amount * 0.7 * decay * u,
  };
}

/** Standard entrance: returns 0..1 with a snappy spring. */
export function enter(frame: number, fps: number, delay = 0, snappy = true): number {
  return spring({
    frame: frame - delay,
    fps,
    config: snappy ? { damping: 15, stiffness: 210, mass: 0.7 } : { damping: 20, stiffness: 120 },
  });
}

/** Seconds -> frame list helper (scene-relative). */
export function secondsToFrames(times: unknown, fps: number): number[] {
  if (!Array.isArray(times)) return [];
  return times
    .map((t) => Number(t))
    .filter((t) => Number.isFinite(t) && t >= 0)
    .map((t) => Math.round(t * fps));
}

/** Default beat grid: punch at the cut, then every ~1.6s, never leaving a 2s+ static stretch. */
export function defaultBeats(durationInFrames: number, fps: number): number[] {
  const step = Math.round(1.6 * fps);
  const beats = [0];
  for (let f = step; f < durationInFrames - fps * 0.5; f += step) beats.push(f);
  return beats;
}
