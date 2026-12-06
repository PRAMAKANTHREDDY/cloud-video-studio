import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { beatPulse, cameraMove, CameraMove } from "./motion";
import { useLayout } from "./layout";

const VIDEO_RE = /\.(mp4|mov|webm|m4v|mkv)$/i;

export function resolveAsset(raw: unknown): string {
  if (typeof raw !== "string" || !raw.trim()) return "";
  const v = raw.trim().replace(/\\/g, "/");
  if (/^https?:\/\//i.test(v)) return v;
  return staticFile(v.replace(/^assets\//, "").replace(/^\/+/, ""));
}

export function isVideo(raw: unknown): boolean {
  return typeof raw === "string" && VIDEO_RE.test(raw.trim());
}

/**
 * Shows a picture or clip WHOLE inside its box: a blurred, darkened copy fills the box (decoration
 * only) and the real picture sits on top with object-fit: contain. Motion is a gentle zoom between
 * 92% and 100% plus a small drift that stays inside the margin, so nothing is ever cut off.
 */
export const WholePicture: React.FC<{
  render: (style: React.CSSProperties) => React.ReactNode;
  cam?: { scale: number; x: number; y: number; rotate: number };
  pulse?: number;
  blur?: number;
}> = ({ render, cam = { scale: 1, x: 0, y: 0, rotate: 0 }, pulse = 1, blur }) => {
  const L = useLayout();
  // camera scales run ~1.0-1.2; map them into 0.92-1.0 so the picture never grows past its box
  const s = Math.min(1, 0.92 + Math.max(0, cam.scale * pulse - 1) * 0.45);
  const margin = (1 - s) / 2; // share of the box free on each side
  const mx = Math.max(-margin * L.width, Math.min(margin * L.width, cam.x * 0.5));
  const my = Math.max(-margin * L.height, Math.min(margin * L.height, cam.y * 0.5));
  return (
    <>
      <AbsoluteFill style={{ transform: "scale(1.3)", filter: `blur(${(blur ?? 36) * L.u}px) brightness(0.5) saturate(1.2)` }}>
        {render({ width: "100%", height: "100%", objectFit: "cover" })}
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate(${mx}px, ${my}px) scale(${s})` }}>
        {render({ width: "100%", height: "100%", objectFit: "contain" })}
      </AbsoluteFill>
    </>
  );
};

/**
 * Full-frame media that is never static and never badly cropped.
 *
 * NO-CROP RULE: pictures and footage are always shown whole. "cover", "blur_pad" and "auto" all
 * draw the WHOLE picture (object-fit: contain) on top of a blurred copy of itself; when the picture
 * already has the frame's shape it simply fills the frame. Camera moves never zoom past 100%, so
 * no edge of the picture is ever pushed out of view.
 *  - "crop"  the old fill-and-cut behaviour. Only for a storyboard that explicitly sets fit "crop".
 */
export const SmartMedia: React.FC<{
  src: string;
  fit?: "cover" | "blur_pad" | "auto" | "crop";
  /** width/height of the source if known (e.g. 16/9). Used by fit=auto. */
  sourceAspect?: number;
  move?: CameraMove;
  beats?: number[];
  intensity?: number;
  darken?: number;
  focusY?: number;
  /** horizontal crop focus 0-100 for wide footage in cover mode */
  focusX?: number;
  /** start a video this many seconds in (lets one downloaded clip serve two scenes) */
  startSec?: number;
  muted?: boolean;
  /** video playback speed: 0.5 = slow-mo, 1.5 = speed-up (speed ramps feel sharp on action shots) */
  speed?: number;
}> = ({ src, fit = "auto", sourceAspect, move = "push_in", beats = [0], intensity = 1, darken = 0.15, focusY = 50, focusX = 50, startSec = 0, muted = true, speed = 1 }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const url = resolveAsset(src);
  if (!url) return <AbsoluteFill style={{ background: "#0B0E14" }} />;

  void sourceAspect;
  const mode = fit === "crop" ? "crop" : "whole";

  const cam = cameraMove(move, frame, L.durationInFrames, L.u, intensity);
  const pulse = beatPulse(frame, L.fps, beats, 0.05 * intensity);
  const transform = `translate(${cam.x}px, ${cam.y}px) scale(${cam.scale * pulse}) rotate(${cam.rotate}deg)`;

  const media = (style: React.CSSProperties) =>
    isVideo(src) ? (
      <OffthreadVideo src={url} muted={muted} style={style} startFrom={Math.round(startSec * L.fps)} playbackRate={Math.max(0.25, Math.min(4, speed || 1))} />
    ) : (
      <Img src={url} style={style} />
    );

  if (mode === "whole") {
    return (
      <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
        <WholePicture render={media} cam={cam} pulse={pulse} />
        <AbsoluteFill style={{ background: `rgba(0,0,0,${darken})` }} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform }}>
        {media({ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${focusX}% ${focusY}%` })}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(0,0,0,${darken})` }} />
    </AbsoluteFill>
  );
};

/** Gradient scrims that keep text readable over any picture (top for headlines, bottom for captions). */
export const Scrims: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.75, bottom = 0.7 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, rgba(0,0,0,${top}) 0%, rgba(0,0,0,${top * 0.45}) 28%, rgba(0,0,0,0) 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,${bottom * 0.6}) 78%, rgba(0,0,0,${bottom}) 100%)`,
      }}
    />
  </AbsoluteFill>
);
