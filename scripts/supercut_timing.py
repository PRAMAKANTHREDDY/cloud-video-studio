"""Cut timing for pro_supercut, shared by stitch_final.py (clip audio) and sound_design.py (ticks).

Mirrors supercutSlots() in engines/remotion/src/pro/CutStyles.tsx exactly (same rounding to frames),
so each clip's own audio ("AI!") lands on the frame its picture appears.
"""
from __future__ import annotations

import math
import subprocess
from pathlib import Path
from typing import Any

MAX_CLIP = 0.5
MIN_CLIP = 0.12


def _num(p: dict[str, Any], k: str, d: float) -> float:
    try:
        v = float(p.get(k, d))
        return v if math.isfinite(v) else d
    except (TypeError, ValueError):
        return d


def _round(x: float) -> int:
    # JS Math.round: halves round up
    return int(math.floor(x + 0.5))


def slots(n: int, fps: int, total_frames: int, p: dict[str, Any]) -> list[tuple[int, int]]:
    beats = [float(b) for b in (p.get("beats") or []) if isinstance(b, (int, float)) and b >= 0]
    starts: list[float] = []
    if len(beats) >= n:
        starts = beats[:n]
        if len(beats) > n:
            starts.append(beats[n])
        else:
            prev = beats[n - 2] if n >= 2 else 0.0
            starts.append(beats[n - 1] + (min(MAX_CLIP, beats[n - 1] - prev) or 0.32))
    else:
        bpm = _num(p, "bpm", 0)
        base = (60.0 / bpm) * _num(p, "beatsPerClip", 0.5) if bpm > 0 else _num(p, "clipSec", 0.32)
        clamped = max(MIN_CLIP, min(MAX_CLIP, base))
        accel = 0.92 if p.get("accelerate") else 1.0
        t = _num(p, "startSec", 0)
        for i in range(n):
            starts.append(t)
            t += max(MIN_CLIP, clamped * accel ** i)
        starts.append(t)
    out: list[tuple[int, int]] = []
    for i in range(n):
        s, e = _round(starts[i] * fps), _round(starts[i + 1] * fps)
        if s >= total_frames:
            break
        out.append((s, max(s + 1, min(total_frames, e))))
    return out


def clip_list(props: dict[str, Any]) -> list[dict[str, Any]]:
    out = []
    for c in props.get("clips") or []:
        out.append({"src": c} if isinstance(c, str) else (c if isinstance(c, dict) else {}))
    return out


def build_clip_audio(scene: dict[str, Any], fps: int, out_wav: Path) -> Path | None:
    """One wav, as long as the scene, with each clip's own audio cut to its slot (props.clipAudio)."""
    props = scene.get("props") or {}
    if not props.get("clipAudio"):
        return None
    clips = clip_list(props)
    if not clips:
        return None
    total = _round(float(scene.get("durationSec", 0)) * fps)
    sl = slots(len(clips), fps, total, props)
    inputs: list[str] = []
    parts: list[str] = []
    labels: list[str] = []
    for k, (s, e) in enumerate(sl):
        src = str(clips[k].get("src") or "")
        if not src or not Path(src).exists():
            continue
        start = _num(clips[k], "startSec", 0)
        dur = (e - s) / fps
        idx = len(inputs) // 2
        inputs += ["-i", src]
        # 6 ms fades stop clicks on hard audio cuts
        parts.append(
            f"[{idx}:a]atrim={start:.3f}:{start + dur:.3f},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,"
            f"afade=t=in:d=0.006,afade=t=out:st={max(0.0, dur - 0.006):.3f}:d=0.006,adelay={int(s / fps * 1000)}:all=1[c{idx}]"
        )
        labels.append(f"[c{idx}]")
    if not labels:
        return None
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    graph = ";".join(parts) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,loudnorm=I=-16:TP=-2[out]"
    cmd = ["ffmpeg", "-y", *inputs, "-filter_complex", graph, "-map", "[out]", "-t", f"{total / fps:.3f}", "-ar", "48000", str(out_wav)]
    try:
        subprocess.run(cmd, check=True, capture_output=True)
    except subprocess.CalledProcessError as exc:  # a clip without an audio stream etc.
        print(f"[supercut] clip audio skipped for {scene.get('id')}: {exc.stderr.decode(errors='ignore')[-300:]}")
        return None
    return out_wav
