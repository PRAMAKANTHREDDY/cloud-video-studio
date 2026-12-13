"""Picture checks on the finished MP4.

  - dark / black first frame, fade or black frame in 0-3 s (SpaceX; reuses qa_video.hook_issues)
  - single broken frames anywhere (AI singularity "kind of glitch in the first few secs"; qa_video.glitch_frames)
  - plain text-on-background frames ("this is plain, no images, boring" on 8 frames of the AI singularity
    preview; Smart TV clip-art on flat gradients): a sampled frame where one flat colour fills >= 80 %
    of the picture. Allowed for at most 15 % of the video and never for more than 1.5 s in a row.
"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

from . import Finding, err, info, warn

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import qa_video  # noqa: E402


def sample(video: Path, step: float = 0.5, w: int = 96):
    import numpy as np
    info_ = qa_video.probe(video)
    vs = next((s for s in info_.get("streams", []) if s.get("codec_type") == "video"), {})
    W, H = int(vs.get("width", 1080)), int(vs.get("height", 1920))
    h = max(2, int(round(H * w / W / 2)) * 2)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-an", "-vf", f"fps={1 / step},scale={w}:{h}",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    n = len(raw) // (w * h * 3)
    return np.frombuffer(raw[: n * w * h * 3], dtype=np.uint8).reshape(n, h, w, 3)


def flat_share(frame) -> float:
    """Share of the frame covered by the most common colour (quantised to 16 levels per channel)."""
    import numpy as np
    q = (frame // 16).reshape(-1, 3).astype(np.int32)
    keys = q[:, 0] * 256 + q[:, 1] * 16 + q[:, 2]
    counts = np.bincount(keys)
    top = np.sort(counts)[-2:].sum()  # a gradient spans two buckets
    return float(top) / len(keys)


def frame_findings(video: Path, step: float = 0.5) -> list[Finding]:
    out: list[Finding] = []
    for lvl, chk, msg, t in qa_video.hook_issues(video):
        out.append(Finding(lvl, "hook", msg))
    gl = qa_video.glitch_frames(video)
    if gl:
        out.append(err("glitch", f"{len(gl)} broken single frame(s), first at {gl[0]:.2f}s"))
    fr = sample(video, step)
    flags = [flat_share(f) >= 0.80 for f in fr]
    if flags:
        share = sum(flags) / len(flags)
        run = best = 0
        for i, v in enumerate(flags):
            run = run + 1 if v else 0
            if run > best:
                best, at = run, (i - run + 1) * step
        if share > 0.15 or best * step > 1.5:
            out.append(err("plain_frames", f"{sum(flags)} of {len(flags)} sampled frames are plain text / colour on a flat background "
                                           f"(longest {best * step:.1f}s from {at:.1f}s). Every shot is built on a real photo, cut-out or footage"))
    if not [f for f in out if f.level == "ERROR"]:
        out.append(info("frames", "bright first frame, no black / fade frames in 0-3 s, no glitches, no plain slides"))
    return out
