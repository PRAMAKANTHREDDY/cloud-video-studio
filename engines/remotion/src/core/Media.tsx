import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { cameraMove, CameraMove } from "./motion";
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

/** Width / height of a still (measured once; the render waits for it). Clips return undefined. */
export function useImageAspect(url: string, video: boolean): number | undefined {
  const [aspect, setAspect] = useState<number | undefined>(undefined);
  const [handle] = useState(() => (url && !video ? delayRender(`measure ${url}`, { timeoutInMilliseconds: 20000 }) : null));
  useEffect(() => {
    if (handle === null) return;
    let open = true;
    const finish = () => { if (open) { open = false; continueRender(handle); } };
    const img = new Image();
    img.onload = () => { setAspect(img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : undefined); finish(); };
    img.onerror = () => finish();
    img.src = url;
    return finish; // unmounted before the picture loaded: never leave the render waiting
  }, [handle, url]);
  return aspect;
}

/** How much of a picture may be cut away to fill the box: stills keep >= 62% of each side, clips fill. */
const KEEP_STILL = 0.62;

/**
 * Fills its box with a picture or clip, smartly:
 *  - clips fill the box (cover), centred on focusX/focusY;
 *  - stills fill the box when that keeps at least 62% of the picture, otherwise they are shown as
 *    large as that allows on a blurred copy of themselves (so no face or poster is cut in half).
 * `kb` is one smooth Ken Burns move (scale >= 1 and a small drift) across the whole shot.
 */
export const WholePicture: React.FC<{
  render: (style: React.CSSProperties) => React.ReactNode;
  cam?: { scale: number; x: number; y: number; rotate: number };
  pulse?: number;
  blur?: number;
  /** width/height of the box this sits in (defaults to the frame) */
  boxAspect?: number;
  /** width/height of the picture, when known */
  aspect?: number;
  video?: boolean;
  focusX?: number;
  focusY?: number;
  /** legacy (ignored): direct framing */
  framing?: { s: number; fx: number; fy: number };
}> = ({ render, cam = { scale: 1, x: 0, y: 0, rotate: 0 }, blur, boxAspect, aspect, video = false, focusX = 50, focusY = 50 }) => {
  const L = useLayout();
  const box = boxAspect ?? L.width / L.height;
  let fill = video; // clips always fill
  let z = 1;
  if (!video && aspect) {
    const cover = Math.max(aspect / box, box / aspect); // zoom over "contain" needed to fill the box
    if (1 / cover >= KEEP_STILL) fill = true;
    else z = 1 / KEEP_STILL;
  }
  const kb = `translate(${cam.x}px, ${cam.y}px) scale(${Math.max(1, cam.scale)})`;
  if (fill) {
    return (
      <AbsoluteFill style={{ transform: kb }}>
        {render({ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${focusX}% ${focusY}%` })}
      </AbsoluteFill>
    );
  }
  return (
    <>
      <AbsoluteFill style={{ transform: `scale(1.25)`, filter: `blur(${(blur ?? 40) * L.u}px) brightness(0.45) saturate(1.1)` }}>
        {render({ width: "100%", height: "100%", objectFit: "cover" })}
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `${kb} scale(${z})` }}>
        {render({ width: "100%", height: "100%", objectFit: "contain", filter: `drop-shadow(0 ${18 * L.u}px ${40 * L.u}px rgba(0,0,0,0.6))` })}
      </AbsoluteFill>
    </>
  );
};

/** Legacy helper kept for imports: stills no longer hop between framings (it looked like shaking). */
export function stillFraming(frame: number, fps: number, seed: number, beatSec = 1.6): { s: number; fx: number; fy: number } {
  void frame; void fps; void seed; void beatSec;
  return { s: 1, fx: 0, fy: 0 };
}

export function seedOf(src: string): number {
  let h = 0;
  for (let i = 0; i < src.length; i++) h = (h * 31 + src.charCodeAt(i)) >>> 0;
  return h % 4;
}

/** The Ken Burns direction for a shot when the template does not choose one (varies by picture). */
const KB_MOVES: CameraMove[] = ["push_in", "pan_right", "push_in", "pan_left"];

/**
 * Full-frame media with one smooth Ken Burns move per shot (see WholePicture for the fill rules).
 *  - "crop"  always fill and cut (old behaviour).
 */
export const SmartMedia: React.FC<{
  src: string;
  fit?: "cover" | "blur_pad" | "auto" | "crop";
  /** width/height of the source if known (e.g. 16/9). */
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
  /** video playback speed: 0.5 = slow-mo, 1.5 = speed-up */
  speed?: number;
  /** frames of the shot (defaults to the scene); lets a template run several shots in one scene */
  shotFrames?: number;
}> = ({ src, fit = "auto", sourceAspect, move, beats, intensity = 1, darken = 0.15, focusY = 50, focusX = 50, startSec = 0, muted = true, speed = 1, shotFrames }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const url = resolveAsset(src);
  const video = isVideo(src);
  const measured = useImageAspect(url, video);
  void beats;
  if (!url) return <AbsoluteFill style={{ background: "#0B0E14" }} />;
  const mv: CameraMove = move && move !== "handheld" ? move : KB_MOVES[seedOf(src)];
  const cam = cameraMove(mv, frame, shotFrames ?? L.durationInFrames, L.u, intensity);
  const media = (style: React.CSSProperties) =>
    video ? (
      <OffthreadVideo src={url} muted={muted} style={style} startFrom={Math.round(startSec * L.fps)} playbackRate={Math.max(0.25, Math.min(4, speed || 1))} />
    ) : (
      <Img src={url} style={style} />
    );
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <WholePicture render={media} cam={cam} video={video || fit === "crop"} aspect={sourceAspect ?? measured} focusX={focusX} focusY={focusY} />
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
