#!/usr/bin/env python3
"""
Single-clip & batched FFmpeg clip renderer for Cloud Video Studio.

Supports:
  - raw_clip: trims/loops an existing video file to exact durationSec, normalized to WxH@FPS
  - photo_pan: ultra-smooth 4x-supersampled Ken Burns zoom/pan with optional vignette & film grain
  - color_card: clean gradient/solid fallback card (lets sample storyboards render without binary assets)

Usage (single clip):
  python3 engines/ffmpeg/render_single_clip.py --index 003 --out out/clips/003_photo.mp4

Usage (batched clips in 1 runner to save GitHub Actions boot overhead):
  python3 engines/ffmpeg/render_single_clip.py --indices "003,005" --out-dir out/clips
"""

from __future__ import annotations

import argparse
import json
import math
import subprocess
import sys
from pathlib import Path
from typing import Any


def run_ffmpeg(cmd: list[str]) -> None:
    print("Running:", " ".join(cmd), flush=True)
    result = subprocess.run(cmd, check=False)
    if result.returncode != 0:
        raise RuntimeError(f"FFmpeg failed with exit code {result.returncode}")


def escape_drawtext(text: str) -> str:
    return (
        text.replace("\\", "\\\\")
        .replace(":", "\\:")
        .replace("'", "\\'")
        .replace("%", "\\%")
    )


def build_look_filters(meta: dict[str, Any], props: dict[str, Any]) -> list[str]:
    filters: list[str] = []
    theme = meta.get("theme") or {}
    if props.get("vignette", True):
        filters.append("vignette=PI/5")
    if props.get("filmGrain", theme.get("filmGrain", True)):
        filters.append("noise=alls=5:allf=t+u")
    return filters


def build_credit_drawtext(props: dict[str, Any], width: int, height: int) -> str | None:
    credit = str(props.get("sourceCredit", "")).strip()
    if not credit:
        return None
    pos = str(props.get("creditPosition", "bottom_right")).lower()
    font_size = max(18, int(min(width, height) * 0.024))
    pad_x = max(24, int(width * 0.03))
    pad_y = max(24, int(height * 0.03))
    if pos == "top_right":
        xy = f"x=w-tw-{pad_x}:y={pad_y}"
    elif pos == "top_left":
        xy = f"x={pad_x}:y={pad_y}"
    elif pos == "bottom_left":
        xy = f"x={pad_x}:y=h-th-{pad_y}"
    else:  # bottom_right default
        xy = f"x=w-tw-{pad_x}:y=h-th-{pad_y}"
    font_opt = resolve_fontfile_opt()
    return (
        f"drawtext={font_opt}text='{escape_drawtext(credit)}':fontcolor=#F8FAFC@0.92:"
        f"fontsize={font_size}:box=1:boxcolor=#0B0E14@0.65:boxborderw=10:{xy}"
    )


def render_raw_clip(meta: dict[str, Any], scene: dict[str, Any], out_path: Path) -> None:
    src = Path(str(scene.get("input", "")))
    if not src.exists():
        raise FileNotFoundError(f"raw_clip input not found: {src}")

    width = int(meta.get("width", 1920))
    height = int(meta.get("height", 1080))
    fps = int(meta.get("fps", 30))
    duration = max(0.2, float(scene.get("durationSec", 4.0)))
    start_time = max(0.0, float(scene.get("startTime", 0.0)))
    props = scene.get("props") or {}
    # Default: wide footage in a vertical frame is shown whole over a blurred fill (never cropped text).
    fit_mode = str(props.get("fit", "blur_pad" if height > width else "cover")).lower()

    look_filters = build_look_filters(meta, props)
    credit_filter = build_credit_drawtext(props, width, height)
    if credit_filter:
        look_filters.append(credit_filter)

    cmd = [
        "ffmpeg",
        "-y",
        "-stream_loop",
        "-1",
        "-ss",
        f"{start_time:.3f}",
        "-i",
        str(src),
        "-t",
        f"{duration:.3f}",
    ]

    if fit_mode in ("blur_pad", "contain"):
        tail = ",".join([f"fps={fps}", "setsar=1", *look_filters])
        filter_complex = (
            f"[0:v]split=2[bg][fg];"
            f"[bg]scale={width}:{height}:force_original_aspect_ratio=increase,"
            f"crop={width}:{height},boxblur=24:6,eq=brightness=-0.12[bgb];"
            f"[fg]scale={width}:{height}:force_original_aspect_ratio=decrease[fgf];"
            f"[bgb][fgf]overlay=(W-w)/2:(H-h)/2,{tail}[vout]"
        )
        cmd += ["-filter_complex", filter_complex, "-map", "[vout]"]
    else:
        vf_parts = [
            f"scale={width}:{height}:force_original_aspect_ratio=increase",
            f"crop={width}:{height}",
            f"fps={fps}",
            "setsar=1",
            *look_filters,
        ]
        cmd += ["-vf", ",".join(vf_parts)]

    cmd += [
        "-an",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-preset",
        "veryfast",
        "-crf",
        "18",
        "-movflags",
        "+faststart",
        str(out_path),
    ]
    run_ffmpeg(cmd)


def render_photo_pan(meta: dict[str, Any], scene: dict[str, Any], out_path: Path) -> None:
    src = Path(str(scene.get("input", "")))
    if not src.exists():
        print(
            f"[warn] photo_pan input '{src}' not found; falling back to color_card for {scene.get('id')}",
            file=sys.stderr,
        )
        render_color_card(meta, scene, out_path)
        return

    width = int(meta.get("width", 1920))
    height = int(meta.get("height", 1080))
    fps = int(meta.get("fps", 30))
    duration = max(0.2, float(scene.get("durationSec", 4.0)))
    total_frames = max(1, int(round(duration * fps)))
    props = scene.get("props") or {}

    motion = str(props.get("motion", "zoom_in"))
    zoom_amount = float(props.get("zoomAmount", 0.14))
    # 2x supersampling avoids classic FFmpeg zoompan micro-jitter while staying fast on CPU
    super_w = width * 2
    super_h = height * 2

    if motion == "zoom_out":
        z_expr = f"{1.0 + zoom_amount:.4f}-{zoom_amount:.4f}*on/{total_frames}"
        x_expr = "iw/2-(iw/zoom/2)"
        y_expr = "ih/2-(ih/zoom/2)"
    elif motion == "pan_right":
        z_expr = f"{1.0 + zoom_amount:.4f}"
        x_expr = f"(iw-iw/zoom)*on/{total_frames}"
        y_expr = "ih/2-(ih/zoom/2)"
    elif motion == "pan_left":
        z_expr = f"{1.0 + zoom_amount:.4f}"
        x_expr = f"(iw-iw/zoom)*(1-on/{total_frames})"
        y_expr = "ih/2-(ih/zoom/2)"
    elif motion == "pan_up":
        z_expr = f"{1.0 + zoom_amount:.4f}"
        x_expr = "iw/2-(iw/zoom/2)"
        y_expr = f"(ih-ih/zoom)*(1-on/{total_frames})"
    else:  # zoom_in / cinematic default
        z_expr = f"1.0+{zoom_amount:.4f}*on/{total_frames}"
        x_expr = "iw/2-(iw/zoom/2)"
        y_expr = "ih/2-(ih/zoom/2)"

    vf_parts = [
        f"scale={super_w}:{super_h}:force_original_aspect_ratio=increase",
        f"crop={super_w}:{super_h}",
        f"zoompan=z='{z_expr}':x='{x_expr}':y='{y_expr}':d={total_frames}:s={width}x{height}:fps={fps}",
        "setsar=1",
        *build_look_filters(meta, props),
    ]
    credit_filter = build_credit_drawtext(props, width, height)
    if credit_filter:
        vf_parts.append(credit_filter)

    cmd = [
        "ffmpeg",
        "-y",
        "-loop",
        "1",
        "-i",
        str(src),
        "-t",
        f"{duration:.3f}",
        "-vf",
        ",".join(vf_parts),
        "-an",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-preset",
        "veryfast",
        "-crf",
        "18",
        "-movflags",
        "+faststart",
        str(out_path),
    ]
    run_ffmpeg(cmd)


def resolve_fontfile_opt() -> str:
    candidates = [
        Path("/usr/share/fonts/truetype/noto/NotoSansTelugu-Bold.ttf"),
        Path("/usr/share/fonts/truetype/noto/NotoSansTelugu-Regular.ttf"),
        Path("/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"),
    ]
    for p in candidates:
        if p.exists():
            return f"fontfile='{p.as_posix()}':"
    return ""


def render_color_card(meta: dict[str, Any], scene: dict[str, Any], out_path: Path) -> None:
    width = int(meta.get("width", 1920))
    height = int(meta.get("height", 1080))
    fps = int(meta.get("fps", 30))
    duration = max(0.2, float(scene.get("durationSec", 3.0)))
    props = scene.get("props") or {}
    theme = meta.get("theme") or {}

    bg = str(props.get("color", theme.get("background", "#0B0E14"))).lstrip("#")
    headline = str(props.get("title", scene.get("id", "SCENE")))
    subtitle = str(props.get("subtitle", ""))

    vf_parts = ["setsar=1", *build_look_filters(meta, props)]
    font_size_main = max(36, int(min(width, height) * 0.06))
    font_size_sub = max(24, int(min(width, height) * 0.032))
    font_opt = resolve_fontfile_opt()

    vf_parts.append(
        f"drawtext={font_opt}text='{escape_drawtext(headline)}':fontcolor=white:fontsize={font_size_main}:"
        "x=(w-text_w)/2:y=(h-text_h)/2-24"
    )
    if subtitle:
        vf_parts.append(
            f"drawtext={font_opt}text='{escape_drawtext(subtitle)}':fontcolor=#94A3B8:fontsize={font_size_sub}:"
            f"x=(w-text_w)/2:y=(h-text_h)/2+{int(font_size_main * 0.95)}"
        )

    cmd = [
        "ffmpeg",
        "-y",
        "-f",
        "lavfi",
        "-i",
        f"color=c=0x{bg}:s={width}x{height}:r={fps}:d={duration:.3f}",
        "-vf",
        ",".join(vf_parts),
        "-an",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-preset",
        "veryfast",
        "-crf",
        "18",
        "-movflags",
        "+faststart",
        str(out_path),
    ]
    run_ffmpeg(cmd)


def render_one(storyboard: dict[str, Any], idx: int, out_path: Path) -> None:
    scenes = storyboard.get("scenes", [])
    if idx < 0 or idx >= len(scenes):
        raise IndexError(f"Scene index {idx} out of range (0..{len(scenes) - 1})")

    meta = storyboard.get("meta") or {}
    scene = scenes[idx]
    scene_type = str(scene.get("type", "photo_pan"))
    out_path.parent.mkdir(parents=True, exist_ok=True)

    if scene_type == "raw_clip":
        render_raw_clip(meta, scene, out_path)
    elif scene_type == "color_card":
        render_color_card(meta, scene, out_path)
    else:
        render_photo_pan(meta, scene, out_path)


def main() -> int:
    parser = argparse.ArgumentParser(description="Render single or batched FFmpeg storyboard clips")
    parser.add_argument("--storyboard", default="storyboard.json", help="Path to storyboard JSON")
    parser.add_argument("--index", help="Single scene index (e.g. 003 or 3)")
    parser.add_argument("--out", help="Output MP4 path (for --index)")
    parser.add_argument("--indices", help="Comma-separated indices for batched execution (e.g. 003,005)")
    parser.add_argument("--out-dir", default="out/clips", help="Output directory (for --indices)")
    args = parser.parse_args()

    storyboard = json.loads(Path(args.storyboard).read_text(encoding="utf-8"))
    scenes = storyboard.get("scenes", [])

    if args.indices:
        out_dir = Path(args.out_dir)
        out_dir.mkdir(parents=True, exist_ok=True)
        for token in [t.strip() for t in args.indices.split(",") if t.strip()]:
            idx = int(token, 10)
            scene_id = scenes[idx]["id"]
            out_path = out_dir / f"{idx:03d}_{scene_id}.mp4"
            render_one(storyboard, idx, out_path)
        return 0

    if args.index is None or not args.out:
        parser.error("Provide either (--index and --out) or (--indices and --out-dir).")

    idx = int(args.index, 10)
    render_one(storyboard, idx, Path(args.out))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
