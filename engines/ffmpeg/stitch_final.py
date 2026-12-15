#!/usr/bin/env python3
"""
Master video stitcher & audio mastering pipeline for Cloud Video Studio.

Features:
  1. Strictly sorts downloaded parallel clips by leading `<index>_` numeric prefix.
  2. Normalizes every clip to exact meta.width x meta.height @ meta.fps (yuv420p, setsar=1).
  3. Chains per-scene FFmpeg xfade transitions (fade, fadeblack, wipeleft, smoothleft, zoomin, etc.)
     or clean cuts, tracking exact transition-adjusted timeline offsets.
  4. Mixes voiceover, sidechain auto-ducked background music, per-scene SFX, and optional transition SFX,
     then masters output audio to YouTube standard -14 LUFS (loudnorm).
  5. Burns optional animated .ass karaoke captions.
  6. Generates a lightweight visual QA `out/contact_sheet.jpg` (1 labeled frame per scene + audio waveform).
"""

from __future__ import annotations

import argparse
import json
import math
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

VALID_XFADES = {
    "fade",
    "fadeblack",
    "wipeleft",
    "wiperight",
    "slideleft",
    "smoothleft",
    "zoomin",
    "dissolve",
    # trending fast-cut transitions (use 0.1-0.25s)
    "fadewhite",
    "smoothright",
    "smoothup",
    "smoothdown",
    "slideup",
    "slidedown",
    "hblur",
    "circleopen",
    "radial",
    "pixelize",
    "squeezeh",
}

# Friendly aliases used in storyboards -> real ffmpeg xfade names
TRANSITION_ALIASES = {
    "whip": "smoothleft",
    "whip_left": "smoothleft",
    "whip_right": "smoothright",
    "whip_up": "smoothup",
    "flash": "fadewhite",
    "blur": "hblur",
    "zoom": "zoomin",
    "glitch": "pixelize",
    "swipe": "slideleft",
    "swipe_right": "slideright",
    "swipe_up": "slideup",
}


def run_cmd(cmd: list[str], capture: bool = False) -> str:
    print("Running:", " ".join(cmd), flush=True)
    proc = subprocess.run(
        cmd,
        stdin=subprocess.DEVNULL,
        check=False,
        stdout=subprocess.PIPE if capture else None,
        stderr=subprocess.PIPE if capture else None,
        text=True,
    )
    if proc.returncode != 0:
        if capture:
            print(proc.stderr, file=sys.stderr)
        raise RuntimeError(f"Command failed ({proc.returncode}): {' '.join(cmd[:6])} ...")
    return proc.stdout.strip() if capture else ""


def probe_duration(video_path: Path) -> float:
    out = run_cmd(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(video_path),
        ],
        capture=True,
    )
    try:
        return max(0.1, float(out))
    except ValueError:
        return 1.0


def find_sorted_clips(clips_dir: Path) -> list[tuple[int, Path]]:
    indexed: list[tuple[int, Path]] = []
    for p in clips_dir.rglob("*.mp4"):
        match = re.match(r"^(\d+)_", p.name)
        if match:
            indexed.append((int(match.group(1), 10), p))
    indexed.sort(key=lambda item: (item[0], item[1].name))
    return indexed


def normalize_clip(src: Path, dst: Path, width: int, height: int, fps: int) -> float:
    dst.parent.mkdir(parents=True, exist_ok=True)
    vf = (
        f"scale={width}:{height}:force_original_aspect_ratio=decrease,"
        f"pad={width}:{height}:(ow-iw)/2:(oh-ih)/2:color=#0B0E14,"
        f"fps={fps},format=yuv420p,setsar=1"
    )
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(src),
            "-vf",
            vf,
            "-an",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-preset",
            "veryfast",
            "-crf",
            "17",
            "-video_track_timescale",
            "90000",
            str(dst),
        ]
    )
    return probe_duration(dst)


def escape_filter_path(path: Path) -> str:
    # Escape backslashes and colons for FFmpeg filtergraph paths (Windows & Linux safe)
    s = path.resolve().as_posix()
    return s.replace(":", "\\:").replace("'", "\\'")


def build_video_track(
    norm_clips: list[Path],
    durations: list[float],
    scenes_meta: list[dict[str, Any]],
    captions_path: Path | None,
    out_video: Path,
    progress_bar: dict[str, Any] | None = None,
) -> tuple[list[float], list[float], float]:
    """
    Stitches normalized clips into `out_video` (video-only H.264) and returns:
      - scene_starts: exact start timestamp (sec) of each scene in the stitched timeline
      - transition_times: timestamps (sec) where non-cut transitions occur
      - total_duration: total stitched video duration (sec)
    """
    n = len(norm_clips)
    if n == 0:
        raise ValueError("No clips to stitch.")

    scene_starts: list[float] = [0.0]
    transition_times: list[float] = []
    cmd = ["ffmpeg", "-y"]
    for clip in norm_clips:
        cmd.extend(["-i", str(clip)])

    # Transitions must NOT eat into the timeline, or every crossfade pulls later scenes earlier and the
    # pictures drift ahead of the voice (8 transitions x 0.35s = ~3s drift). So each crossfade is centred
    # on the scene boundary: the outgoing clip is extended by td/2 (last frame held) and the incoming clip
    # gets td/2 of its first frame in front. Every scene's real content starts exactly at its planned time.
    tds: list[float] = [0.0] * n  # td of the transition INTO scene i
    for i in range(1, n):
        scene = scenes_meta[i] if i < len(scenes_meta) else {}
        tr_name = str(scene.get("transition", "cut") or "cut").lower()
        tr_name = TRANSITION_ALIASES.get(tr_name, tr_name)
        raw_td = float(scene.get("transitionDurationSec", 0.35 if tr_name in VALID_XFADES else 0.0))
        if tr_name in VALID_XFADES and raw_td > 0.05:
            tds[i] = min(raw_td, durations[i - 1] * 0.35, durations[i] * 0.35)

    filter_parts: list[str] = []
    for i in range(n):
        pre = tds[i] / 2
        post = tds[i + 1] / 2 if i + 1 < n else 0.0
        pad = ""
        if pre > 0 or post > 0:
            pad = f",tpad=start_mode=clone:start_duration={pre:.3f}:stop_mode=clone:stop_duration={post:.3f}"
        filter_parts.append(f"[{i}:v]setpts=PTS-STARTPTS{pad},settb=AVTB[v{i}]")

    if n == 1:
        last_label = "[v0]"
        total_duration = durations[0]
    else:
        current_label = "[v0]"
        current_duration = durations[0]
        for i in range(1, n):
            scene = scenes_meta[i] if i < len(scenes_meta) else {}
            tr_name = str(scene.get("transition", "cut") or "cut").lower()
            tr_name = TRANSITION_ALIASES.get(tr_name, tr_name)
            td = tds[i]
            if td > 0:
                # current_duration = planned end of the previous scene (its stream runs td/2 longer)
                offset = max(0.0, current_duration - td / 2)
                out_label = f"[vx{i}]"
                filter_parts.append(
                    f"{current_label}[v{i}]xfade=transition={tr_name}:duration={td:.3f}:offset={offset:.3f}{out_label}"
                )
                scene_starts.append(current_duration)
                transition_times.append(offset)
                current_duration = current_duration + durations[i]
                current_label = out_label
            else:
                out_label = f"[vx{i}]"
                filter_parts.append(f"{current_label}[v{i}]concat=n=2:v=1:a=0{out_label}")
                scene_starts.append(current_duration)
                current_duration += durations[i]
                current_label = out_label

        last_label = current_label
        total_duration = current_duration

    if progress_bar:
        # Thin retention progress bar at the top edge (bottom edge is covered by Shorts UI).
        bar_h = max(6, int(progress_bar.get("height", 10)))
        color = str(progress_bar.get("color", "#F5C518")).lstrip("#")
        idx_bar = len(norm_clips)
        cmd.extend(["-f", "lavfi", "-i", f"color=c=0x{color}:s=4096x{bar_h}:r=30"])
        # bar is 4096px wide; slide it so its right edge sits at W*t/D (visible length grows with time)
        filter_parts.append(
            f"{last_label}[{idx_bar}:v]overlay=x='W*t/{max(total_duration, 0.1):.3f}-w':y=0:shortest=1[vbar]"
        )
        last_label = "[vbar]"

    if captions_path and captions_path.exists():
        esc = escape_filter_path(captions_path)
        filter_parts.append(f"{last_label}ass='{esc}'[vfinal]")
        last_label = "[vfinal]"
    else:
        filter_parts.append(f"{last_label}format=yuv420p[vfinal]")
        last_label = "[vfinal]"

    cmd.extend(
        [
            "-filter_complex",
            ";".join(filter_parts),
            "-map",
            last_label,
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-preset",
            "medium",
            "-crf",
            "18",
            "-movflags",
            "+faststart",
            str(out_video),
        ]
    )
    run_cmd(cmd)
    return scene_starts, transition_times, total_duration


def build_mastered_audio(
    meta: dict[str, Any],
    scenes_meta: list[dict[str, Any]],
    scene_starts: list[float],
    transition_times: list[float],
    total_duration: float,
    voiceover_override: Path | None,
    out_audio: Path,
    extra_sfx: list[tuple[Path, float, float]] | None = None,
) -> None:
    """Mixes voiceover + sidechain-ducked bgMusic + per-scene SFX + transition SFX -> -14 LUFS AAC."""
    voice_path = voiceover_override or (Path(meta["voiceover"]) if meta.get("voiceover") else None)
    if voice_path and not voice_path.exists():
        print(f"[warn] voiceover not found at {voice_path}; continuing without voiceover.", file=sys.stderr)
        voice_path = None

    music_path = Path(meta["bgMusic"]) if meta.get("bgMusic") else None
    if music_path and not music_path.exists():
        print(f"[warn] bgMusic not found at {music_path}; continuing without bgMusic.", file=sys.stderr)
        music_path = None

    music_db = meta.get("bgMusicDb")
    if music_db is not None:
        music_vol_filter = f"volume={float(music_db):.1f}dB"
    elif meta.get("bgMusicVolume") is not None:
        music_vol_filter = f"volume={float(meta['bgMusicVolume']):.3f}"
    else:
        # Step 5 default: subtle BGM at -23 dB under voice
        music_vol_filter = "volume=-23.0dB"
    transition_sfx = Path(meta["transitionSfx"]) if meta.get("transitionSfx") else None
    if transition_sfx and not transition_sfx.exists():
        transition_sfx = None
    transition_sfx_vol = float(meta.get("transitionSfxVolume", 0.45))

    sfx_events: list[tuple[Path, float, float]] = []
    for idx, scene in enumerate(scenes_meta):
        sfx_raw = scene.get("sfx")
        if sfx_raw:
            p = Path(str(sfx_raw))
            if p.exists() and idx < len(scene_starts):
                sfx_events.append((p, scene_starts[idx], float(scene.get("sfxVolume", 0.65))))

    # pro_supercut with props.clipAudio: each clip's own audio ("AI!") cut to its slot
    fps_i = int(meta.get("fps", 30) or 30)
    for idx, scene in enumerate(scenes_meta):
        if scene.get("type") == "pro_supercut" and (scene.get("props") or {}).get("clipAudio") and idx < len(scene_starts):
            sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts"))
            import supercut_timing  # noqa: E402

            wav = supercut_timing.build_clip_audio(scene, fps_i, out_audio.parent / f"_supercut_{idx:03d}.wav")
            if wav:
                sfx_events.append((wav, scene_starts[idx], float((scene.get("props") or {}).get("clipAudioVolume", 1.0))))

    if extra_sfx:
        sfx_events.extend(extra_sfx)

    if transition_sfx:
        # Sound on KEY BEATS only (docs/TECH_SHORTS_PLAYBOOK.md): a transition sound plays only into a
        # scene marked "beat": true, unless meta.sound.cutSfx == "all" (legacy, not recommended).
        every_cut = str((meta.get("sound") or {}).get("cutSfx", "beats")).lower() == "all"
        for t in transition_times:
            idx = min(range(len(scene_starts)), key=lambda k: abs(scene_starts[k] - t)) if scene_starts else -1
            is_beat = 0 <= idx < len(scenes_meta) and bool(scenes_meta[idx].get("beat"))
            if every_cut or is_beat:
                sfx_events.append((transition_sfx, max(0.0, t - 0.08), transition_sfx_vol))

    if not voice_path and not music_path and not sfx_events:
        run_cmd(
            [
                "ffmpeg",
                "-y",
                "-f",
                "lavfi",
                "-i",
                "anullsrc=r=48000:cl=stereo",
                "-t",
                f"{total_duration:.3f}",
                "-c:a",
                "aac",
                "-b:a",
                "192k",
                str(out_audio),
            ]
        )
        return

    cmd = ["ffmpeg", "-y"]
    filter_parts: list[str] = []
    mix_labels: list[str] = []
    input_idx = 0

    voice_idx: int | None = None
    if voice_path:
        cmd.extend(["-i", str(voice_path)])
        voice_idx = input_idx
        input_idx += 1
        filter_parts.append(
            f"[{voice_idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
            f"apad=whole_dur={total_duration:.3f},atrim=0:{total_duration:.3f}[voice_raw]"
        )
        if music_path:
            filter_parts.append("[voice_raw]asplit=2[voice_mix][voice_sc]")
            mix_labels.append("[voice_mix]")
        else:
            mix_labels.append("[voice_raw]")

    if music_path:
        cmd.extend(["-stream_loop", "-1", "-i", str(music_path)])
        m_idx = input_idx
        input_idx += 1
        fade_out_start = max(0.0, total_duration - 1.2)
        filter_parts.append(
            f"[{m_idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
            f"atrim=0:{total_duration:.3f},{music_vol_filter},"
            f"afade=t=in:st=0:d=0.6,afade=t=out:st={fade_out_start:.3f}:d=1.2[music_base]"
        )
        if voice_path:
            # Sidechain auto-ducking: music dips cleanly when narration is active
            filter_parts.append(
                "[music_base][voice_sc]sidechaincompress=threshold=0.02:ratio=7:attack=30:release=450:makeup=1[music_ducked]"
            )
            mix_labels.append("[music_ducked]")
        else:
            mix_labels.append("[music_base]")

    for ev_i, (sfx_path, start_sec, vol) in enumerate(sfx_events):
        cmd.extend(["-i", str(sfx_path)])
        s_idx = input_idx
        input_idx += 1
        delay_ms = max(0, int(round(start_sec * 1000)))
        lbl = f"[sfx{ev_i}]"
        filter_parts.append(
            f"[{s_idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
            f"volume={vol:.3f},adelay={delay_ms}|{delay_ms},apad=whole_dur={total_duration:.3f},atrim=0:{total_duration:.3f}{lbl}"
        )
        mix_labels.append(lbl)

    if len(mix_labels) == 1:
        filter_parts.append(
            f"{mix_labels[0]}loudnorm=I=-14.0:TP=-1.0:LRA=11[amaster]"
        )
    else:
        filter_parts.append(
            f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=first:normalize=0,"
            "loudnorm=I=-14.0:TP=-1.0:LRA=11[amaster]"
        )

    cmd.extend(
        [
            "-filter_complex",
            ";".join(filter_parts),
            "-map",
            "[amaster]",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            str(out_audio),
        ]
    )
    run_cmd(cmd)


def generate_contact_sheet(
    norm_clips: list[Path],
    durations: list[float],
    scenes_meta: list[dict[str, Any]],
    final_video: Path,
    out_sheet: Path,
    width: int = 1920,
    height: int = 1080,
) -> None:
    """Generates a crisp aspect-aware QA contact sheet AND individual high-res per-scene QA frames."""
    tmp_dir = out_sheet.parent / "_qa_frames"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    qa_export_dir = out_sheet.parent / "qa_frames"
    qa_export_dir.mkdir(parents=True, exist_ok=True)
    thumbs: list[Path] = []

    is_vertical = height > width
    tile_w, tile_h = (360, 640) if is_vertical else (480, 270)
    hi_w, hi_h = (540, 960) if is_vertical else (960, 540)

    for i, clip in enumerate(norm_clips):
        mid = max(0.05, durations[i] * 0.55)
        scene_id = scenes_meta[i].get("id", f"scene_{i}") if i < len(scenes_meta) else f"scene_{i}"
        label = f"{i:03d} {scene_id} ({durations[i]:.1f}s)".replace(":", "\\:").replace("'", "\\'")
        thumb = tmp_dir / f"thumb_{i:03d}.png"
        hi_frame = qa_export_dir / f"{i:03d}_{scene_id}.jpg"

        # High-resolution individual frame for strict per-scene QA inspection
        run_cmd(
            [
                "ffmpeg",
                "-y",
                "-ss",
                f"{mid:.3f}",
                "-i",
                str(clip),
                "-frames:v",
                "1",
                "-vf",
                f"scale={hi_w}:{hi_h}:force_original_aspect_ratio=decrease,pad={hi_w}:{hi_h}:(ow-iw)/2:(oh-ih)/2:color=#0B0E14",
                "-q:v",
                "3",
                str(hi_frame),
            ]
        )

        run_cmd(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(hi_frame),
                "-frames:v",
                "1",
                "-vf",
                (
                    f"scale={tile_w}:{tile_h},"
                    f"drawbox=x=0:y=0:w={tile_w}:h=34:color=black@0.76:t=fill,"
                    f"drawtext=text='{label}':fontcolor=white:fontsize=16:x=8:y=9"
                ),
                str(thumb),
            ]
        )
        thumbs.append(thumb)

    cols = min(4 if is_vertical else 3, max(1, len(thumbs)))
    rows = math.ceil(len(thumbs) / cols)
    grid_path = tmp_dir / "grid.png"
    wave_path = tmp_dir / "wave.png"

    grid_cmd = ["ffmpeg", "-y"]
    for t in thumbs:
        grid_cmd.extend(["-i", str(t)])
    concat_in = "".join(f"[{i}:v]" for i in range(len(thumbs)))
    grid_cmd.extend(
        [
            "-filter_complex",
            f"{concat_in}concat=n={len(thumbs)}:v=1:a=0,tile={cols}x{rows}:padding=8:margin=8:color=#0B0E14[grid]",
            "-map",
            "[grid]",
            "-frames:v",
            "1",
            str(grid_path),
        ]
    )
    run_cmd(grid_cmd)

    grid_w = cols * tile_w + (cols + 1) * 8
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(final_video),
            "-filter_complex",
            f"[0:a]showwavespic=s={grid_w}x140:colors=#38BDF8|#FACC15:scale=sqrt[w]",
            "-map",
            "[w]",
            "-frames:v",
            "1",
            str(wave_path),
        ]
    )

    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(grid_path),
            "-i",
            str(wave_path),
            "-filter_complex",
            "[0:v][1:v]vstack=inputs=2[sheet]",
            "-map",
            "[sheet]",
            "-q:v",
            "4",
            str(out_sheet),
        ]
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="Stitch parallel rendered clips into final mastered MP4")
    parser.add_argument("--storyboard", default="storyboard.json", help="Path to storyboard.json")
    parser.add_argument("--clips-dir", default="out/downloaded_clips", help="Directory containing <index>_<id>.mp4 clips")
    parser.add_argument("--out", default="out/final_video.mp4", help="Final stitched MP4 output path")
    parser.add_argument("--captions", default="out/captions.ass", help="Optional .ass subtitles file to burn in")
    parser.add_argument("--voiceover", default="", help="Optional voiceover file override (e.g. CI-generated TTS)")
    parser.add_argument("--contact-sheet", default="out/contact_sheet.jpg", help="Output path for visual QA contact sheet")
    args = parser.parse_args()

    sb = json.loads(Path(args.storyboard).read_text(encoding="utf-8"))
    meta = sb.get("meta") or {}
    scenes = sb.get("scenes") or []

    width = int(meta.get("width", 1920))
    height = int(meta.get("height", 1080))
    fps = int(meta.get("fps", 30))

    clips_dir = Path(args.clips_dir)
    indexed_clips = find_sorted_clips(clips_dir)
    # Only use the clip that belongs to each scene of THIS storyboard (<index>_<id>.mp4). Old clips left
    # in the folder by an earlier version of the video must never be stitched in (that doubled a video once).
    if scenes and all(s.get("id") for s in scenes):
        by_name = {p.name: (i, p) for i, p in indexed_clips}
        exact = [by_name.get(f"{i:03d}_{s['id']}.mp4") for i, s in enumerate(scenes)]
        if all(exact):
            ignored = len(indexed_clips) - len(exact)
            if ignored:
                print(f"[stitch] ignoring {ignored} stale clip(s) that are not in this storyboard")
            indexed_clips = [e for e in exact if e]
        else:
            missing = [f"{i:03d}_{s['id']}.mp4" for i, s in enumerate(scenes) if not exact[i]]
            if len(indexed_clips) != len(scenes):
                if not any(exact):
                    raise FileNotFoundError(f"Clips missing for this storyboard: {', '.join(missing[:6])}")
                # fail soft: a scene whose clip failed to render gets its neighbour's clip for the same length
                sub_dir = Path(args.out).parent / "_substitutes"
                sub_dir.mkdir(parents=True, exist_ok=True)
                fixed: list[tuple[int, Path]] = []
                for i, s in enumerate(scenes):
                    if exact[i]:
                        fixed.append(exact[i])
                        continue
                    near = next((exact[j] for j in range(i - 1, -1, -1) if exact[j]), None) or next(exact[j] for j in range(i + 1, len(scenes)) if exact[j])
                    dur = float(s.get("durationSec") or 0) or probe_duration(near[1])
                    dst = sub_dir / f"{i:03d}_{s['id']}.mp4"
                    run_cmd(["ffmpeg", "-y", "-stream_loop", "-1", "-i", str(near[1]), "-t", f"{dur:.3f}", "-an",
                             "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "veryfast", "-crf", "18", str(dst)])
                    print(f"[stitch] WARNING: {i:03d}_{s['id']}.mp4 is missing; using {near[1].name} for {dur:.2f}s in its place")
                    fixed.append((i, dst))
                indexed_clips = fixed
    if not indexed_clips:
        raise FileNotFoundError(f"No `<index>_*.mp4` clips found under {clips_dir}")

    print(f"Found {len(indexed_clips)} clips in strict index order:")
    for idx, p in indexed_clips:
        print(f"  [{idx:03d}] {p.name}")

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    norm_dir = out_path.parent / "_norm"

    norm_clips: list[Path] = []
    durations: list[float] = []
    ordered_scenes: list[dict[str, Any]] = []
    for idx, src in indexed_clips:
        dst = norm_dir / f"{idx:03d}.mp4"
        dur = normalize_clip(src, dst, width, height, fps)
        norm_clips.append(dst)
        durations.append(dur)
        ordered_scenes.append(scenes[idx] if 0 <= idx < len(scenes) else {"id": src.stem})

    stitched_video = out_path.parent / "_video_only.mp4"
    mastered_audio = out_path.parent / "_audio_master.m4a"
    cap_cfg = meta.get("captions") or {}
    burn_enabled = cap_cfg.get("burn") if "burn" in cap_cfg else meta.get("burnCaptions", True)
    captions_path = (
        Path(args.captions)
        if burn_enabled is not False and args.captions and Path(args.captions).exists()
        else None
    )
    voice_override = Path(args.voiceover) if args.voiceover and Path(args.voiceover).exists() else None

    scene_starts, transition_times, total_duration = build_video_track(
        norm_clips=norm_clips,
        durations=durations,
        scenes_meta=ordered_scenes,
        captions_path=captions_path,
        out_video=stitched_video,
        progress_bar=(
            {"color": (meta.get("theme") or {}).get("accent", "#F5C518"), **(meta["progressBar"] if isinstance(meta.get("progressBar"), dict) else {})}
            if meta.get("progressBar")
            else None
        ),
    )

    # Scene timeline for the QA step (scripts/qa_video.py)
    timeline = [
        {"index": i, "id": str(sc.get("id", i)), "type": sc.get("type", sc.get("engine")), "start": round(st, 3), "duration": round(du, 3)}
        for i, (sc, st, du) in enumerate(zip(ordered_scenes, scene_starts, durations))
    ]
    (out_path.parent / (out_path.stem + ".timeline.json")).write_text(json.dumps(timeline, indent=1, ensure_ascii=False), encoding="utf-8")

    voice_dur = probe_duration(voice_override) if voice_override else (
        probe_duration(Path(meta["voiceover"])) if meta.get("voiceover") and Path(meta["voiceover"]).exists() else 0.0
    )
    master_duration = max(total_duration, voice_dur + 0.4)

    extra_sfx: list[tuple[Path, float, float]] = []
    if isinstance(meta.get("sound"), dict) and meta["sound"].get("enabled", True):
        # Situation-aware music bed + sound effects (scripts/sound_design.py)
        sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts"))
        import sound_design  # noqa: E402

        sd = sound_design.design(meta, ordered_scenes, scene_starts, durations, max(total_duration, voice_dur + 0.4), out_path.parent / "_sound")
        if sd.get("music"):
            meta["bgMusic"] = str(sd["music"])
            meta["bgMusicDb"] = sd["musicDb"]
        elif meta["sound"].get("music") == "none":
            meta["bgMusic"] = ""
        meta["transitionSfx"] = ""  # the designer places whooshes itself
        if sd.get("sfx"):
            extra_sfx.append((Path(sd["sfx"]), 0.0, 1.0))

    build_mastered_audio(
        meta=meta,
        scenes_meta=ordered_scenes,
        scene_starts=scene_starts,
        transition_times=transition_times,
        total_duration=master_duration,
        voiceover_override=voice_override,
        out_audio=mastered_audio,
        extra_sfx=extra_sfx,
    )

    # Never chop off voiceover! If audio is slightly longer than video, freeze-hold the final frame cleanly.
    extra_pad = max(0.0, master_duration - total_duration)
    if extra_pad > 0.08:
        run_cmd(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(stitched_video),
                "-i",
                str(mastered_audio),
                "-filter_complex",
                f"[0:v]tpad=stop_mode=clone:stop_duration={extra_pad:.3f}[vpad]",
                "-map",
                "[vpad]",
                "-map",
                "1:a",
                "-c:v",
                "libx264",
                "-pix_fmt",
                "yuv420p",
                "-preset",
                "veryfast",
                "-crf",
                "18",
                "-c:a",
                "copy",
                "-t",
                f"{master_duration:.3f}",
                "-movflags",
                "+faststart",
                str(out_path),
            ]
        )
    else:
        run_cmd(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(stitched_video),
                "-i",
                str(mastered_audio),
                "-c:v",
                "copy",
                "-c:a",
                "copy",
                "-t",
                f"{master_duration:.3f}",
                "-movflags",
                "+faststart",
                str(out_path),
            ]
        )

    if args.contact_sheet:
        try:
            generate_contact_sheet(
                norm_clips=norm_clips,
                durations=durations,
                scenes_meta=ordered_scenes,
                final_video=out_path,
                out_sheet=Path(args.contact_sheet),
                width=width,
                height=height,
            )
        except Exception as exc:  # noqa: BLE001 - QA aid only; never fail the finished video
            print(f"[warn] labeled contact sheet failed ({exc}); writing a plain frame grid instead", flush=True)
            try:
                run_cmd(["ffmpeg", "-y", "-v", "error", "-i", str(out_path), "-vf",
                         f"fps=20/{max(total_duration, 1):.2f},scale=270:-2,tile=5x4",
                         "-frames:v", "1", str(args.contact_sheet)])
            except Exception as exc2:  # noqa: BLE001
                print(f"[warn] plain contact sheet also failed: {exc2}", flush=True)

    print(f"Final mastered video written to: {out_path} ({total_duration:.2f}s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
