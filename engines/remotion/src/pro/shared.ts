import { ProTheme } from "../core/ProScene";
import { CameraMove } from "../core/motion";

export interface ProTemplateProps {
  props: Record<string, unknown>;
  theme: ProTheme;
  /** scene-relative beat frames (punch-ins). */
  beats: number[];
  debugSafe: boolean;
}

export const str = (p: Record<string, unknown>, k: string, d = ""): string =>
  typeof p[k] === "string" ? String(p[k]) : typeof p[k] === "number" ? String(p[k]) : d;

export const num = (p: Record<string, unknown>, k: string, d: number): number => {
  const v = Number(p[k]);
  return Number.isFinite(v) ? v : d;
};

export const list = (p: Record<string, unknown>, k: string): string[] =>
  Array.isArray(p[k]) ? (p[k] as unknown[]).map((x) => String(x)).filter(Boolean) : typeof p[k] === "string" && p[k] ? [String(p[k])] : [];

export const objs = (p: Record<string, unknown>, k: string): Record<string, unknown>[] =>
  Array.isArray(p[k]) ? (p[k] as unknown[]).filter((x): x is Record<string, unknown> => !!x && typeof x === "object") : [];

const MOVES = new Set(["push_in", "pull_out", "pan_left", "pan_right", "drift_up", "handheld", "none"]);
export const move = (p: Record<string, unknown>, d: CameraMove): CameraMove =>
  typeof p.motion === "string" && MOVES.has(p.motion) ? (p.motion as CameraMove) : d;
