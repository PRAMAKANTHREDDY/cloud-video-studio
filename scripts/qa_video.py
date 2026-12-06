#!/usr/bin/env python3
"""
Automatic QA for a finished video. Catches the recurring problems BEFORE you upload:

  black      black/blank gaps longer than 0.25s (e.g. the dip at 15.7s in the McAfee short)
  frozen     stretches where nothing moves for > 0.9s (the "animates in, then freezes" problem)
  empty      scenes whose frame is mostly one flat color (big empty areas)
  loudness   integrated loudness far from YouTube's -14 LUFS
  duration   Shorts longer than 60s / 3 min limit warnings
  captions   captions were enabled but no caption file was burned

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


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--timeline", default="")
    ap.add_argument("--storyboard", default="")
    ap.add_argument("--captions", default="")
    ap.add_argument("--report", default="")
    ap.add_argument("--strict", action="store_true")
    ap.add_argument("--freeze-sec", type=float, default=0.9)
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
        level = "WARN" if is_tail else ("ERROR" if d >= 1.5 else "WARN")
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
    elif vertical and duration > 60.5:
        add("WARN", "duration", f"Vertical video is {duration:.1f}s (over 60s)")

    # 6: captions
    if args.storyboard and Path(args.storyboard).exists():
        meta = (json.loads(Path(args.storyboard).read_text(encoding="utf-8")).get("meta") or {})
        if (meta.get("captions") or {}).get("burn") and not (args.captions and Path(args.captions).exists()):
            add("ERROR", "captions", "Captions are enabled in the storyboard but no caption file was produced")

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
