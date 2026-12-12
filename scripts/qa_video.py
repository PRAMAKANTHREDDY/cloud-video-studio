#!/usr/bin/env python3
"""
Automatic QA for a finished video. Catches the recurring problems BEFORE you upload:

  black      black/blank gaps longer than 0.25s (e.g. the dip at 15.7s in the McAfee short)
  frozen     stretches where nothing moves for > 0.9s (warning; an error only above 3 s)
  empty      scenes whose frame is mostly one flat color (big empty areas)
  loudness   integrated loudness far from YouTube's -14 LUFS
  duration   Shorts longer than YouTube's 3 min limit
  captions   captions were enabled but no caption file was burned
  glitch     every frame: a single frame that differs from both neighbours (render glitch) is an ERROR
  hook       first 3 s (tech-channel rules): first frame bright, no black / dark / fade frame,
             checked on EVERY frame (the SpaceX Short had one black frame at 2.9 s that the
             0.25 s blackdetect above cannot see)
  sound      with out/_sound/sound_cues.json: at most one alarm, sound not on every cut

Only needs ffmpeg + Python stdlib. Writes a JSON report and a readable summary; exits 1 with
--strict when any ERROR is found (CI uses this to stop bad videos from being "finished").

Usage:
  python3 scripts/qa_video.py --video out/final_video_vertical.mp4 [--timeline out/final_video_vertical.timeline.json]
         [--storyboard out/storyboard.stitch.json] [--report out/qa_report.json] [--strict]
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path


def ff(args: list[str]) -> str:
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *args], capture_output=True, text=True).stderr


def probe(video: Path) -> dict:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=width,height,codec_type", "-of", "json", str(video)],
        capture_output=True,
        text=True,
    ).stdout
    return json.loads(out or "{}")


def frame_flatness(video: Path, t: float, w: int = 96) -> tuple[float, float]:
    """Returns (share of pixels close to the dominant gray level, mean luma) for the frame at t."""
    h = int(w * 16 / 9)
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", str(video), "-frames:v", "1", "-vf", f"scale={w}:{h},format=gray", "-f", "rawvideo", "-"],
        capture_output=True,
    ).stdout
    if not raw:
        return 0.0, 0.0
    hist = [0] * 32
    for b in raw:
        hist[b >> 3] += 1
    peak = max(range(32), key=lambda i: hist[i])
    near = sum(hist[max(0, peak - 1) : peak + 2])
    return near / len(raw), sum(raw) / len(raw)


def frame_lumas(video: Path, seconds: float) -> list[tuple[float, float]]:
    """(time, mean luma 0-255) for every frame in the first `seconds`."""
    err = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-t", f"{seconds + 0.05:.2f}", "-i", str(video), "-an",
         "-vf", "scale=72:-2,signalstats,metadata=print:key=lavfi.signalstats.YAVG", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    times = [float(x) for x in re.findall(r"pts_time:([\d.]+)", err)]
    vals = [float(x) for x in re.findall(r"lavfi\.signalstats\.YAVG=([\d.]+)", err)]
    return [(t, v) for t, v in zip(times, vals) if t <= seconds + 1e-3]


def glitch_frames(video: Path, w: int = 64) -> list[float]:
    """Times of single broken frames anywhere in the video: a frame that differs a lot from BOTH neighbours
    while the neighbours match each other (e.g. a Chrome tiling glitch, a stray black or white frame)."""
    import numpy as np  # local import: only this check needs numpy
    info = probe(video)
    vs = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"), {})
    W0, H0 = int(vs.get("width", 1080)), int(vs.get("height", 1920))
    h = max(2, int(round(H0 * w / W0 / 2)) * 2)
    fps_s = str(vs.get("avg_frame_rate", "30/1")).split("/")
    fps = float(fps_s[0]) / float(fps_s[1] or 1) if len(fps_s) == 2 and float(fps_s[1] or 0) else 30.0
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-an", "-vf", f"scale={w}:{h},format=gray", "-f", "rawvideo", "-"],
                         capture_output=True).stdout
    n = len(raw) // (w * h)
    if n < 3:
        return []
    fr = np.frombuffer(raw[: n * w * h], dtype=np.uint8).reshape(n, h, w).astype(np.float32)
    out = []
    for i in range(1, n - 1):
        a = np.abs(fr[i] - fr[i - 1]).mean()
        b = np.abs(fr[i] - fr[i + 1]).mean()
        c = np.abs(fr[i + 1] - fr[i - 1]).mean()
        if a > 18 and b > 18 and c < 0.45 * min(a, b):
            out.append(i / fps)
    return out


def hook_issues(video: Path, seconds: float = 3.0, first_min: float = 70.0, first_warn: float = 95.0,
                black_max: float = 28.0) -> list[tuple[str, str, str, float | None]]:
    """The first 3 s decide the swipe (SpaceX: 55% swiped away). Frame 1 must be bright and no frame
    in the window may be black, near black or a fade dip."""
    out: list[tuple[str, str, str, float | None]] = []
    lum = frame_lumas(video, seconds)
    if not lum:
        return [("WARN", "hook", "Could not read the first frames", None)]
    t0, y0 = lum[0]
    if y0 < first_min:
        out.append(("ERROR", "hook", f"First frame is dark (luma {y0:.0f}/255, need >= {first_min:.0f}). Open on a bright, full picture with the payoff on it", t0))
    elif y0 < first_warn:
        out.append(("WARN", "hook", f"First frame is dim (luma {y0:.0f}/255); brighter stops more thumbs (>= {first_warn:.0f})", t0))
    blacks = [(t, y) for t, y in lum if y < black_max]
    if blacks:
        out.append(("ERROR", "hook", f"{len(blacks)} black / near-black frame(s) in the first {seconds:.0f}s (first at {blacks[0][0]:.2f}s, luma {blacks[0][1]:.0f}). Use a hard cut, never a dip to black", blacks[0][0]))
    srt = sorted(y for _, y in lum)
    med = srt[len(srt) // 2]
    dips = [(t, y) for t, y in lum if y >= black_max and y < 0.45 * med and y < 60]
    if dips:
        out.append(("ERROR", "hook", f"Fade / dark dip in the first {seconds:.0f}s at {dips[0][0]:.2f}s (luma {dips[0][1]:.0f} vs median {med:.0f})", dips[0][0]))
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--timeline", default="")
    ap.add_argument("--storyboard", default="")
    ap.add_argument("--captions", default="")
    ap.add_argument("--report", default="")
    ap.add_argument("--strict", action="store_true")
    ap.add_argument("--freeze-sec", type=float, default=0.9)
    ap.add_argument("--hook-sec", type=float, default=3.0, help="window checked frame by frame for dark / black / fade frames")
    ap.add_argument("--sound-cues", default="", help="sound_cues.json from sound_design.py (default: <video dir>/_sound/sound_cues.json)")
    args = ap.parse_args()

    video = Path(args.video)
    issues: list[dict] = []

    def add(level: str, kind: str, msg: str, at: float | None = None, scene: str | None = None) -> None:
        issues.append({"level": level, "kind": kind, "message": msg, "at": at, "scene": scene})

    info = probe(video)
    duration = float((info.get("format") or {}).get("duration", 0) or 0)
    streams = info.get("streams") or []
    v = next((s for s in streams if s.get("codec_type") == "video"), {})
    width, height = int(v.get("width", 0) or 0), int(v.get("height", 0) or 0)
    vertical = height > width

    timeline_path = Path(args.timeline) if args.timeline else video.with_suffix(".timeline.json")
    timeline = json.loads(timeline_path.read_text(encoding="utf-8")) if timeline_path.exists() else []

    def scene_at(t: float) -> str | None:
        cur = None
        for sc in timeline:
            if t >= sc["start"] - 1e-3:
                cur = sc["id"]
        return cur

    # 1+2: black gaps and frozen stretches in one decode pass
    err = ff(["-i", str(video), "-vf", f"blackdetect=d=0.25:pix_th=0.08,freezedetect=n=0.0025:d={args.freeze_sec}", "-an", "-f", "null", "-"])
    for m in re.finditer(r"black_start:([\d.]+) black_end:([\d.]+)", err):
        s, e = float(m.group(1)), float(m.group(2))
        add("ERROR", "black", f"Black screen for {e - s:.2f}s", s, scene_at(s))
    fs = [float(x) for x in re.findall(r"freeze_start: ([\d.]+)", err)]
    fd = [float(x) for x in re.findall(r"freeze_duration: ([\d.]+)", err)]
    fe = [float(x) for x in re.findall(r"freeze_end: ([\d.]+)", err)]
    for i, s in enumerate(fs):
        d = fd[i] if i < len(fd) else ((fe[i] if i < len(fe) else duration) - s)
        is_tail = s + d >= duration - 0.6
        level = "WARN" if is_tail else ("ERROR" if d > 3.0 else "WARN")  # still photos may hold 1-3 s
        add(level, "frozen", f"Nothing moves for {d:.2f}s{' (end hold)' if is_tail else ''}", s, scene_at(s))

    # 3: empty / flat frames — sample the middle of each scene (or every 2s without a timeline)
    samples = [(sc["start"] + sc["duration"] / 2, sc["id"]) for sc in timeline] or [(t + 1.0, None) for t in range(0, int(duration), 2)]
    # Pure-typography scenes (kinetic text, chapter cards) are meant to be bold text on a plain
    # background, so they only fail when the frame is almost totally empty.
    scene_types = {}
    if args.storyboard and Path(args.storyboard).exists():
        for sc in json.loads(Path(args.storyboard).read_text(encoding="utf-8")).get("scenes", []):
            scene_types[sc.get("id")] = sc.get("type", "")
    TYPO_TYPES = {"pro_kinetic", "pro_chapter", "kinetic_text", "chapter_title"}
    for t, sid in samples:
        flat, mean = frame_flatness(video, min(t, max(0.0, duration - 0.1)))
        if scene_types.get(sid) in TYPO_TYPES:
            if flat >= 0.97:
                add("ERROR", "empty", f"Text scene is {flat:.0%} empty — the text is missing or tiny", t, sid)
            continue
        if flat >= 0.82:
            add("ERROR", "empty", f"Frame is {flat:.0%} one flat color (mean luma {mean:.0f})", t, sid)
        elif flat >= 0.68:
            add("WARN", "empty", f"Frame is {flat:.0%} one flat color — add media or bigger elements", t, sid)

    # 4: loudness
    err = ff(["-i", str(video), "-vn", "-af", "ebur128=framelog=quiet", "-f", "null", "-"])
    m = re.search(r"I:\s+(-?[\d.]+) LUFS", err.split("Summary:")[-1]) if "Summary:" in err else None
    if m:
        lufs = float(m.group(1))
        if abs(lufs + 14) > 2.5:
            add("WARN", "loudness", f"Integrated loudness {lufs:.1f} LUFS (target -14)")
    else:
        add("WARN", "loudness", "No audio track found")

    # 5: duration
    if vertical and duration > 180.5:
        add("ERROR", "duration", f"Vertical video is {duration:.1f}s; Shorts must be <= 3 minutes")

    # 6: captions
    if args.storyboard and Path(args.storyboard).exists():
        meta = (json.loads(Path(args.storyboard).read_text(encoding="utf-8")).get("meta") or {})
        if (meta.get("captions") or {}).get("burn") and not (args.captions and Path(args.captions).exists()):
            add("ERROR", "captions", "Captions are enabled in the storyboard but no caption file was produced")

    # 7: hook — first frame bright, no black / fade frame in the first 3 s (every frame)
    for lvl, kind, msg, at in hook_issues(video, args.hook_sec):
        add(lvl, kind, msg, at, scene_at(at) if at is not None else None)

    # 7b: broken single frames anywhere (render glitch, stray black / white frame), every frame checked
    try:
        gl = glitch_frames(video)
    except Exception as e:  # noqa: BLE001
        gl = []
        add("WARN", "glitch", f"Could not run the broken-frame check: {e}")
    if gl:
        add("ERROR", "glitch", f"{len(gl)} broken single frame(s), first at {gl[0]:.2f}s ({', '.join(f'{t:.2f}' for t in gl[:6])}). Re-render those scenes and look at them", gl[0], scene_at(gl[0]))

    # 8: sound rules (key beats only, one alarm max)
    cues_path = Path(args.sound_cues) if args.sound_cues else video.parent / "_sound" / "sound_cues.json"
    if cues_path.exists():
        sc = json.loads(cues_path.read_text(encoding="utf-8"))
        if int(sc.get("alerts", 0)) > 1:
            add("ERROR", "sound", f"{sc['alerts']} alarm/alert sounds; use at most one per video")
        cuts, on = int(sc.get("cuts", 0)), int(sc.get("cutsWithSound", 0))
        if cuts >= 6 and on > 0.5 * cuts:
            add("WARN", "sound", f"{on}/{cuts} slide changes have a sound; keep sounds for the key beats only")

    errors = [i for i in issues if i["level"] == "ERROR"]
    report = {"video": str(video), "duration": duration, "width": width, "height": height, "errors": len(errors), "warnings": len(issues) - len(errors), "issues": issues}
    if args.report:
        Path(args.report).parent.mkdir(parents=True, exist_ok=True)
        Path(args.report).write_text(json.dumps(report, indent=1, ensure_ascii=False), encoding="utf-8")

    print(f"QA {video.name}: {duration:.1f}s {width}x{height} — {len(errors)} error(s), {len(issues) - len(errors)} warning(s)")
    for i in issues:
        where = f" @ {i['at']:.2f}s" if i["at"] is not None else ""
        sc = f" [{i['scene']}]" if i["scene"] else ""
        print(f"  {i['level']:5} {i['kind']:9}{where}{sc}: {i['message']}")
    return 1 if (args.strict and errors) else 0


if __name__ == "__main__":
    raise SystemExit(main())
