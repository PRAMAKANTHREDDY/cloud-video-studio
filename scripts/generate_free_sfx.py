#!/usr/bin/env python3
"""
Zero-bloat procedural audio generator for Cloud Video Studio (runs in CI via FFmpeg).
Generates:
  - A subtle dark true-crime ambient drone BGM (`out/auto_bgm.wav`) mixed at -23 dB under voice
  - A crisp cinematic transition whoosh SFX (`out/auto_whoosh.wav`)
No external copyrighted MP3s needed; zero repo bloat.
"""

from __future__ import annotations

import argparse
import subprocess
from pathlib import Path


def run(cmd: list[str]) -> None:
    proc = subprocess.run(cmd, check=False)
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg SFX synthesis failed ({proc.returncode})")


def main() -> int:
    parser = argparse.ArgumentParser(description="Synthesize subtle dark tension BGM & whoosh SFX")
    parser.add_argument("--bgm-out", default="out/auto_bgm.wav")
    parser.add_argument("--whoosh-out", default="out/auto_whoosh.wav")
    parser.add_argument("--duration", type=float, default=120.0)
    args = parser.parse_args()

    bgm_path = Path(args.bgm_out)
    whoosh_path = Path(args.whoosh_out)
    bgm_path.parent.mkdir(parents=True, exist_ok=True)
    whoosh_path.parent.mkdir(parents=True, exist_ok=True)

    # Dark documentary tension drone: warm low D1 (55Hz) + minor fifth (82.4Hz) + slow heartbeat pulse + soft dark air
    dur = max(10.0, args.duration)
    run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            f"aevalsrc=0.35*sin(2*PI*55*t)*(0.75+0.25*sin(2*PI*0.35*t))"
            f"+0.22*sin(2*PI*82.41*t)*(0.7+0.3*sin(2*PI*0.18*t))"
            f"+0.12*sin(2*PI*130.81*t)*(0.5+0.5*sin(2*PI*0.11*t)):s=48000:d={dur:.1f}",
            "-f",
            "lavfi",
            "-i",
            f"anoisesrc=c=pink:r=48000:a=0.06:d={dur:.1f}",
            "-filter_complex",
            "[0:a]lowpass=f=420,aecho=0.6:0.7:180|320:0.35|0.25[drone];"
            "[1:a]bandpass=f=260:w=180,tremolo=f=0.25:d=0.6[air];"
            "[drone][air]amix=inputs=2:duration=first,pan=stereo|c0=c0|c1=c0,alimiter=limit=0.8[out]",
            "-map",
            "[out]",
            "-c:a",
            "pcm_s16le",
            str(bgm_path),
        ]
    )

    # Smooth cinematic transition whoosh (0.42s filtered pink noise swell)
    run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            "anoisesrc=c=pink:r=48000:a=0.65:d=0.42",
            "-af",
            "lowpass=f=1400,highpass=f=120,afade=t=in:st=0:d=0.16,afade=t=out:st=0.20:d=0.22,"
            "pan=stereo|c0=c0|c1=c0",
            "-c:a",
            "pcm_s16le",
            str(whoosh_path),
        ]
    )

    print(f"Synthesized procedural audio: {bgm_path}, {whoosh_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
