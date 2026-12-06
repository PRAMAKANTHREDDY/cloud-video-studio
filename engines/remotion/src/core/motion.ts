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

/**
 * One smooth, continuous Ken Burns move across the whole shot (0..1 progress, eased in and out).
 * Scale grows 1.00 -> ~1.08 (or shrinks for pull_out) with a gentle drift. No shake, no wobble,
 * no sudden zoom: sub-pixel smooth from the first frame to the last. ("handheld" is now a calm drift.)
 */
export function cameraMove(move: CameraMove, frame: number, duration: number, u: number, intensity = 1): CameraState {
  const lin = interpolate(frame, [0, Math.max(1, duration)], [0, 1], clamp);
  const p = EASE_IN_OUT(lin) * 0.6 + lin * 0.4; // eased, but never stops moving
  const k = Math.min(1.2, Math.max(0.4, intensity));
  const z = 0.08 * k;
  switch (move) {
    case "push_in":
      return { scale: 1 + z * p, x: 0, y: (6 - 12 * p) * u * k, rotate: 0 };
    case "pull_out":
      return { scale: 1 + z - z * p, x: 0, y: 0, rotate: 0 };
    case "pan_left":
      return { scale: 1.06 + 0.02 * p, x: (24 - 48 * p) * u * k, y: 0, rotate: 0 };
    case "pan_right":
      return { scale: 1.06 + 0.02 * p, x: (-24 + 48 * p) * u * k, y: 0, rotate: 0 };
    case "drift_up":
      return { scale: 1.04 + 0.04 * p, x: 0, y: (18 - 36 * p) * u * k, rotate: 0 };
    case "handheld":
      return { scale: 1.02 + 0.06 * p, x: (-10 + 20 * p) * u * k, y: (6 - 12 * p) * u * k, rotate: 0 };
    case "none":
      return { scale: 1, x: 0, y: 0, rotate: 0 };
    default:
      return { scale: 1 + 0.05 * p, x: 0, y: 0, rotate: 0 };
  }
}

/**
 * Beat punch-in zooms are switched off: they read as jitter. Kept as a no-op (returns 1) so every
 * template keeps compiling; emphasis now comes from kinetic words and clean cuts instead.
 */
export function beatPulse(frame: number, fps: number, beatFrames: number[], strength = 0.06): number {
  void frame; void fps; void beatFrames; void strength; void spring;
  return 1;
}

/** Screen shake is switched off everywhere (it looked cheap). Returns zero offsets. */
export function impactShake(frame: number, start: number, u: number, amount = 14, length = 10): { x: number; y: number } {
  void frame; void start; void u; void amount; void length;
  return { x: 0, y: 0 };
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
