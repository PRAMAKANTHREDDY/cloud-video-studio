#!/usr/bin/env python3
"""
Headless CI Voiceover & Telugu Word-Level Animated Captions Pipeline.

Runs ONLY in GitHub Actions (never on the 8 GB laptop). Supports 3 voice modes:
  1. Manual Google AI Studio `.wav` parts (`meta.voiceParts` or `assets/voice_parts/*.wav`)
  2. Automated Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts`, voice `Charon`, Telangana style prompt,
     auto-chunked at ~450-500 words, requires `GEMINI_API_KEY` repo secret)
  3. (Edge-TTS fallback REMOVED: the user rejected it. Missing voice = hard error with AI Studio steps.)

Step 5 Voice Post-Processing (strictly pitch-preserving):
  - Gently trims overly long dead-air silences (>0.4s)
  - Matches RMS volume across parts to ~ -16.0 dB via pure gain
  - Optionally speeds up playback cleanly via pitch-preserving FFmpeg `atempo` (`meta.voiceSpeed`, default 1.15)
  - NEVER applies pitch-shifting (no asetrate / rubberband)
"""

from __future__ import annotations

import argparse
import asyncio
import base64
import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

DEFAULT_TELANGANA_STYLE = (
    "Speak casually, warmly, and naturally like a sharp 28-year-old Telangana / Hyderabadi "
    "YouTube creator telling a jaw-dropping real-life story to a friend — expressive human pitch "
    "variation, conversational rhythm, genuine curiosity and shock on plot twists, ZERO stiff "
    "news-anchor or robotic narrator tone:"
)


def natural_sort_key(path: Path) -> list[Any]:
    return [int(tok) if tok.isdigit() else tok.lower() for tok in re.split(r"(\d+)", path.name)]


def run_ffmpeg(cmd: list[str], capture_stderr: bool = False) -> str:
    proc = subprocess.run(
        cmd,
        check=False,
        stdout=subprocess.PIPE if capture_stderr else None,
        stderr=subprocess.PIPE if capture_stderr else None,
        text=True,
    )
    if proc.returncode != 0:
        if capture_stderr:
            print(proc.stderr, file=sys.stderr)
        raise RuntimeError(f"FFmpeg failed ({proc.returncode}): {' '.join(cmd[:6])}")
    return proc.stderr if capture_stderr else ""


def split_script_into_chunks(script: str, max_words: int = 480, max_chars: int = 3300) -> list[str]:
    """Splits long Telugu scripts at natural paragraph/sentence breaks (~450-550 words / ~3.5-4 min)."""
    paragraphs = [p.strip() for p in re.split(r"\n\s*\n+", script.strip()) if p.strip()]
    chunks: list[str] = []
    buf: list[str] = []
    buf_words = 0
    buf_chars = 0

    def flush() -> None:
        nonlocal buf, buf_words, buf_chars
        if buf:
            chunks.append("\n\n".join(buf))
            buf = []
            buf_words = 0
            buf_chars = 0

    for para in paragraphs:
        sentences = [s.strip() for s in re.split(r"(?<=[.!?।])\s+", para) if s.strip()]
        for sent in sentences:
            w = len(sent.split())
            c = len(sent)
            if buf and (buf_words + w > max_words or buf_chars + c > max_chars):
                flush()
            buf.append(sent)
            buf_words += w
            buf_chars += c

    flush()
    return chunks or [script.strip()]


def measure_mean_db(audio_path: Path) -> float | None:
    stderr = run_ffmpeg(
        ["ffmpeg", "-hide_banner", "-i", str(audio_path), "-af", "volumedetect", "-f", "null", "-"],
        capture_stderr=True,
    )
    match = re.search(r"mean_volume:\s*(-?\d+(?:\.\d+)?)\s*dB", stderr)
    return float(match.group(1)) if match else None


def build_atempo_filter(speed: float) -> str | None:
    """Clamps speed to [0.5, 2.0] and returns FFmpeg pitch-preserving atempo filter (or None if ~1.0x)."""
    clamped = max(0.5, min(2.0, float(speed)))
    if abs(clamped - 1.0) <= 1e-4:
        return None
    return f"atempo={clamped:.4f}"


def postprocess_and_join_parts(
    part_files: list[Path],
    out_wav: Path,
    target_rms_db: float = -16.0,
    max_silence_sec: float = 0.4,
    trim_silence: bool = True,
    voice_speed: float = 1.0,
) -> Path:
    """
    Step 5 Pitch-Preserving Voice Post-Processing:
      1. Optionally gently trim dead-air silences >0.4s without touching natural breaths.
      2. Match RMS volume between parts (~ -16 dB) with pure linear gain (ZERO pitch shift).
      3. Concatenate cleanly into 48 kHz stereo PCM WAV.
      4. Optionally apply pitch-preserving FFmpeg `atempo` (`voice_speed`).
    """
    tmp_dir = out_wav.parent / "_voice_parts_proc"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    processed: list[Path] = []

    for idx, src in enumerate(part_files):
        trimmed = tmp_dir / f"part_{idx:02d}_trim.wav"
        matched = tmp_dir / f"part_{idx:02d}_rms.wav"

        if trim_silence:
            # Trim ONLY overly long dead air (> max_silence_sec) — never pitch-shift!
            run_ffmpeg(
                [
                    "ffmpeg",
                    "-y",
                    "-i",
                    str(src),
                    "-af",
                    (
                        f"silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB:"
                        f"stop_periods=-1:stop_duration={max_silence_sec:.2f}:stop_threshold=-42dB"
                    ),
                    "-ar",
                    "48000",
                    "-ac",
                    "2",
                    "-c:a",
                    "pcm_s16le",
                    str(trimmed),
                ]
            )
        else:
            run_ffmpeg(
                [
                    "ffmpeg",
                    "-y",
                    "-i",
                    str(src),
                    "-ar",
                    "48000",
                    "-ac",
                    "2",
                    "-c:a",
                    "pcm_s16le",
                    str(trimmed),
                ]
            )

        # Fallback if aggressive silence detection emptied a very quiet clip
        if not trimmed.exists() or trimmed.stat().st_size < 4096:
            run_ffmpeg(
                [
                    "ffmpeg",
                    "-y",
                    "-i",
                    str(src),
                    "-ar",
                    "48000",
                    "-ac",
                    "2",
                    "-c:a",
                    "pcm_s16le",
                    str(trimmed),
                ]
            )

        mean_db = measure_mean_db(trimmed)
        if mean_db is not None:
            gain_db = max(-12.0, min(12.0, target_rms_db - mean_db))
            print(f"  Part {idx + 1} ({src.name}): mean={mean_db:.1f} dB -> applying {gain_db:+.1f} dB (target {target_rms_db:.1f} dB)")
        else:
            gain_db = 0.0

        run_ffmpeg(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(trimmed),
                "-af",
                f"volume={gain_db:.2f}dB,alimiter=limit=0.95",
                "-ar",
                "48000",
                "-ac",
                "2",
                "-c:a",
                "pcm_s16le",
                str(matched),
            ]
        )
        processed.append(matched)

    out_wav.parent.mkdir(parents=True, exist_ok=True)
    atempo_filter = build_atempo_filter(voice_speed)
    joined_target = tmp_dir / "joined_1x.wav" if atempo_filter else out_wav

    if len(processed) == 1:
        run_ffmpeg(["ffmpeg", "-y", "-i", str(processed[0]), "-c:a", "copy", str(joined_target)])
    else:
        # Insert subtle 0.15s natural breath gap between multi-part chunks
        gap_wav = tmp_dir / "gap_150ms.wav"
        run_ffmpeg(
            [
                "ffmpeg",
                "-y",
                "-f",
                "lavfi",
                "-i",
                "anullsrc=r=48000:cl=stereo",
                "-t",
                "0.15",
                "-c:a",
                "pcm_s16le",
                str(gap_wav),
            ]
        )

        concat_list = tmp_dir / "concat.txt"
        lines: list[str] = []
        for idx, p in enumerate(processed):
            lines.append(f"file '{p.resolve().as_posix()}'")
            if idx < len(processed) - 1:
                lines.append(f"file '{gap_wav.resolve().as_posix()}'")
        concat_list.write_text("\n".join(lines) + "\n", encoding="utf-8")

        run_ffmpeg(
            [
                "ffmpeg",
                "-y",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(concat_list),
                "-c:a",
                "pcm_s16le",
                str(joined_target),
            ]
        )

    if atempo_filter:
        print(f"  Applying pitch-preserving playback speed: {float(voice_speed):.2f}x ({atempo_filter})", flush=True)
        run_ffmpeg(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(joined_target),
                "-af",
                atempo_filter,
                "-ar",
                "48000",
                "-ac",
                "2",
                "-c:a",
                "pcm_s16le",
                str(out_wav),
            ]
        )
    return out_wav


def synthesize_gemini_tts(
    script: str,
    tts_cfg: dict[str, Any],
    out_dir: Path,
) -> list[Path]:
    """Calls Gemini 3.8 Flash TTS (single-speaker Charon + Telangana style prompt) via google-genai SDK."""
    from google import genai

    model = str(tts_cfg.get("model", "gemini-3.8-flash-tts"))
    if model.startswith("gemini-2.5"):
        return _synthesize_gemini25(script, tts_cfg, out_dir, model)
    client = genai.Client(http_options={"api_version": "v1beta"})
    voice = str(tts_cfg.get("voice", "Charon"))
    style = str(tts_cfg.get("style", DEFAULT_TELANGANA_STYLE))

    # oneCall: a separate call per chunk is a slightly different voice each time (heard on the Telugu USA film)
    chunks = [script.strip()] if tts_cfg.get("oneCall") else split_script_into_chunks(script)
    is_multipart = len(chunks) > 1
    default_temp = 0.85 if is_multipart else 1.1
    temperature = float(tts_cfg.get("temperature", default_temp))

    print(
        f"Synthesizing {len(chunks)} chunk(s) with {model} (voice={voice}, temperature={temperature}) ..."
    )
    out_dir.mkdir(parents=True, exist_ok=True)
    part_paths: list[Path] = []

    for idx, chunk_text in enumerate(chunks):
        part_wav = out_dir / f"gemini_part_{idx + 1:02d}.wav"
        interaction = client.interactions.create(
            model=model,
            input=[
                {
                    "type": "user_input",
                    "content": [
                        {
                            "type": "text",
                            "text": chunk_text,
                            "annotations": [
                                {
                                    "type": "speech_metadata",
                                    "style": style,
                                }
                            ],
                        }
                    ],
                }
            ],
            response_format={"type": "audio"},
            generation_config={
                "temperature": temperature,
                "speech_config": [{"voice": voice}],
            },
        )
        if not interaction.output_audio or not interaction.output_audio.data:
            raise RuntimeError(f"Gemini TTS returned no audio for chunk {idx + 1}")
        part_wav.write_bytes(base64.b64decode(interaction.output_audio.data))
        part_paths.append(part_wav)
        print(f"  Generated {part_wav.name} ({part_wav.stat().st_size:,} bytes)")

    return part_paths


def _synthesize_gemini25(script: str, tts_cfg: dict[str, Any], out_dir: Path, model: str) -> list[Path]:
    """Older gemini-2.5-*-tts models use generate_content (fallback when 3.x is overloaded or hangs)."""
    import wave

    from google import genai
    from google.genai import types

    # v1beta: the plain v1 endpoint rejects speech_config ("Unknown name speechConfig", 20 Dec 2026)
    client = genai.Client(http_options={"api_version": "v1beta"})
    style = str(tts_cfg.get("style", DEFAULT_TELANGANA_STYLE))
    out_dir.mkdir(parents=True, exist_ok=True)
    parts: list[Path] = []
    for idx, chunk_text in enumerate(split_script_into_chunks(script)):
        r = client.models.generate_content(
            model=model,
            contents=(style + "\n\n" if style else "") + chunk_text,
            config=types.GenerateContentConfig(
                response_modalities=["AUDIO"],
                temperature=float(tts_cfg.get("temperature", 0.85)),
                speech_config=types.SpeechConfig(voice_config=types.VoiceConfig(
                    prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=str(tts_cfg.get("voice", "Charon"))))),
            ),
        )
        pcm = r.candidates[0].content.parts[0].inline_data.data
        wav = out_dir / f"gemini_part_{idx + 1:02d}.wav"
        with wave.open(str(wav), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
        parts.append(wav)
    return parts


async def synthesize_edge_tts(text: str, voice: str, rate: str, out_mp3: Path) -> Path:
    import edge_tts

    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
    await communicate.save(str(out_mp3))
    return out_mp3


def extract_words(
    audio_path: Path,
    language: str | None = "te",
    model_size: str = "small",
) -> tuple[list[dict[str, Any]], float]:
    from faster_whisper import WhisperModel

    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    kwargs: dict[str, Any] = {"word_timestamps": True, "vad_filter": True}
    if language and language.lower() != "auto":
        kwargs["language"] = language
    segments, info = model.transcribe(str(audio_path), **kwargs)
    words: list[dict[str, Any]] = []
    for seg in segments:
        if not seg.words:
            continue
        for w in seg.words:
            token = (w.word or "").strip()
            if token:
                words.append({"word": token, "start": float(w.start), "end": float(w.end)})
    total_dur = float(getattr(info, "duration", 0.0) or 0.0)
    if total_dur <= 0 and words:
        total_dur = words[-1]["end"] + 0.4
    return words, total_dur


def write_karaoke_ass(
    words: list[dict[str, Any]],
    out_ass: Path,
    width: int,
    height: int,
    font_name: str = "Noto Sans Telugu",
    max_words_per_line: int = 3,
) -> None:
    import pysubs2

    subs = pysubs2.SSAFile()
    subs.info["PlayResX"] = str(width)
    subs.info["PlayResY"] = str(height)
    subs.info["ScaledBorderAndShadow"] = "yes"

    is_vertical = height > width
    style = pysubs2.SSAStyle()
    style.fontname = font_name
    style.fontsize = 62 if is_vertical else 52
    style.bold = True
    style.primarycolor = pysubs2.Color(250, 204, 21, 0)    # Active highlight yellow (#FACC15)
    style.secondarycolor = pysubs2.Color(248, 250, 252, 0)  # White
    style.outlinecolor = pysubs2.Color(11, 14, 20, 0)
    style.backcolor = pysubs2.Color(0, 0, 0, 128)
    style.outline = 4.5
    style.shadow = 2.0
    style.alignment = 2  # Bottom-center
    style.marginv = 260 if is_vertical else 76
    subs.styles["Viral"] = style

    for chunk_start in range(0, len(words), max_words_per_line):
        chunk = words[chunk_start : chunk_start + max_words_per_line]
        if not chunk:
            continue
        for active_idx, active_word in enumerate(chunk):
            start_ms = int(round(active_word["start"] * 1000))
            end_ms = int(
                round(
                    (
                        chunk[active_idx + 1]["start"]
                        if active_idx + 1 < len(chunk)
                        else active_word["end"] + 0.08
                    )
                    * 1000
                )
            )
            if end_ms <= start_ms:
                end_ms = start_ms + 80

            rendered_tokens: list[str] = []
            for j, token_obj in enumerate(chunk):
                clean = token_obj["word"].replace("{", "").replace("}", "")
                if j == active_idx:
                    rendered_tokens.append(
                        f"{{\\c&H0015CCFA&\\fscx110\\fscy110}}{clean}{{\\fscx100\\fscy100\\c&H00FCFAF8&}}"
                    )
                else:
                    rendered_tokens.append(f"{{\\c&H00FCFAF8&}}{clean}")

            subs.events.append(
                pysubs2.SSAEvent(
                    start=start_ms,
                    end=end_ms,
                    style="Viral",
                    text=" ".join(rendered_tokens),
                )
            )

    out_ass.parent.mkdir(parents=True, exist_ok=True)
    subs.save(str(out_ass))


def _token_sim(a: str, b: str) -> float:
    if not a or not b:
        return 0.0
    if a == b:
        return 1.0
    if a in b or b in a:
        return min(len(a), len(b)) / max(len(a), len(b))
    # Character bigram Dice coefficient (works cleanly on Telugu Unicode syllables)
    if len(a) < 2 or len(b) < 2:
        return 0.0
    sa = {a[i : i + 2] for i in range(len(a) - 1)}
    sb = {b[i : i + 2] for i in range(len(b) - 1)}
    return (2.0 * len(sa & sb)) / (len(sa) + len(sb))


def sync_anchor_timings(
    storyboard: dict[str, Any],
    words: list[dict[str, Any]],
    total_audio_sec: float,
    voice_speed: float = 1.0,
) -> dict[str, Any]:
    """
    Voice-First Exact Beat Sync:
      - Matches each scene's `anchorText` against Whisper word timestamps using exact + fuzzy Telugu similarity.
      - Scales explicit 1.0x `startSec` anchors by `1 / voice_speed` when playback speed != 1.0x.
      - Interpolates smoothly if any intermediate beat isn't matched explicitly.
      - Compensates for xfade transition overlaps so every cut lands frame-accurately on the spoken beat.
      - Pads the final scene to `total_audio_sec + 0.65s` so the ending is NEVER cut off.
    """
    scenes = storyboard.get("scenes") or []
    if not scenes or total_audio_sec <= 0:
        return storyboard

    eff_speed = max(0.5, min(2.0, float(voice_speed or 1.0)))
    n = len(scenes)
    norm_words = [re.sub(r"[^\w\u0C00-\u0C7F]+", "", w["word"].lower()) for w in words]
    anchors: dict[int, float] = {0: 0.0}
    search_from = 0

    for idx, scene in enumerate(scenes):
        if idx == 0:
            continue
        # Priority 1: Explicit exact `startSec` locked directly to the real audio take (scaled if sped up)
        if isinstance(scene.get("startSec"), (int, float)) and float(scene["startSec"]) >= 0:
            raw_start = float(scene["startSec"])
            scaled_start = raw_start / eff_speed
            anchors[idx] = scaled_start
            if abs(eff_speed - 1.0) > 1e-4:
                print(
                    f"  [sync] Scene {idx:02d} ({scene['id']}) -> {scaled_start:.2f}s "
                    f"(startSec {raw_start:.2f}s @ {eff_speed:.2f}x)"
                )
            else:
                print(f"  [sync] Scene {idx:02d} ({scene['id']}) -> {anchors[idx]:.2f}s (exact startSec)")
            continue
        anchor = str(scene.get("anchorText") or "").strip()
        if not anchor or not words:
            continue
        tokens = [
            re.sub(r"[^\w\u0C00-\u0C7F]+", "", t.lower())
            for t in anchor.split()
            if re.sub(r"[^\w\u0C00-\u0C7F]+", "", t.lower())
        ]
        if not tokens:
            continue

        best_pos = -1
        best_score = 0.0
        # Search forward monotonically within a generous window so repeated words match the right beat
        for pos in range(search_from, len(norm_words) - len(tokens) + 1):
            score = sum(_token_sim(norm_words[pos + j], tokens[j]) for j in range(len(tokens))) / len(tokens)
            if score > best_score:
                best_score = score
                best_pos = pos
                if score >= 0.98:
                    break

        if best_pos >= 0 and best_score >= 0.58:
            anchors[idx] = max(0.0, words[best_pos]["start"] - 0.06)
            search_from = best_pos + 1
            print(f"  [sync] Scene {idx:02d} ({scene['id']}) -> {anchors[idx]:.2f}s (match={best_score:.2f} '{anchor}')")

    # Fill any unmatched scenes proportionally by their nominal durationSec between known anchors
    known_indices = sorted(anchors.keys())
    starts = [0.0] * n
    for k, start_i in enumerate(known_indices):
        starts[start_i] = anchors[start_i]
        next_i = known_indices[k + 1] if k + 1 < len(known_indices) else n
        if next_i - start_i > 1:
            t0 = anchors[start_i]
            t1 = anchors[next_i] if next_i < n else total_audio_sec
            span = max(0.5, t1 - t0)
            weights = [max(0.5, float(scenes[m].get("durationSec", 3.0))) for m in range(start_i, next_i)]
            wsum = sum(weights)
            acc = t0
            for offset, m in enumerate(range(start_i, next_i)):
                starts[m] = acc
                acc += span * (weights[offset] / wsum)

    # Beat start times -> clip durations, frame-exact and without drift:
    #  - stitch_final.py centres every xfade on the boundary (it pads both clips), so durations must NOT
    #    be lengthened for transitions here (that pushed every later scene late);
    #  - boundaries are rounded to whole frames FROM THE ABSOLUTE START TIMES, so rounding never adds up;
    #  - a too-short scene borrows time from the next one instead of pushing every later cut late.
    fps = int((storyboard.get("meta") or {}).get("fps", 30) or 30)
    final_end = total_audio_sec + 0.65
    min_gap = 0.5
    for idx in range(1, n):
        starts[idx] = max(starts[idx], starts[idx - 1] + min_gap)
    frames = [round(t * fps) for t in starts] + [max(round(final_end * fps), round(starts[-1] * fps) + round(min_gap * fps))]
    for idx in range(n):
        scenes[idx]["durationSec"] = round((frames[idx + 1] - frames[idx]) / fps, 6)

    print(f"Synced {n} scenes to real audio ({total_audio_sec:.2f}s -> video target {final_end:.2f}s).")
    return storyboard


def resolve_voice_parts(meta: dict[str, Any]) -> list[Path]:
    parts: list[Path] = []
    if isinstance(meta.get("voiceParts"), list):
        for item in meta["voiceParts"]:
            p = Path(str(item))
            if p.exists():
                parts.append(p)
    if not parts:
        parts_dir = Path(str(meta.get("voicePartsDir", "assets/voice_parts")))
        if parts_dir.exists() and parts_dir.is_dir():
            found = [
                p
                for p in parts_dir.iterdir()
                if p.is_file() and p.suffix.lower() in {".wav", ".mp3", ".m4a", ".flac"}
            ]
            parts = sorted(found, key=natural_sort_key)
    return parts


def probe_audio_duration(audio_path: Path) -> float:
    proc = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(audio_path),
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    try:
        return max(0.5, float(proc.stdout.strip()))
    except ValueError:
        return 0.0


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate/process Telangana Telugu voiceover & captions")
    parser.add_argument("--storyboard", default="storyboard.json")
    parser.add_argument("--out-storyboard", default="out/storyboard.resolved.json")
    parser.add_argument("--out-voiceover", default="out/voiceover.wav")
    parser.add_argument("--out-captions", default="out/captions.ass")
    parser.add_argument("--generate-captions", default="false")
    args = parser.parse_args()

    sb = json.loads(Path(args.storyboard).read_text(encoding="utf-8"))
    meta = sb.get("meta") or {}
    out_sb = Path(args.out_storyboard)
    out_sb.parent.mkdir(parents=True, exist_ok=True)
    out_voice = Path(args.out_voiceover)

    language = str(meta.get("language", "te"))
    target_rms = float(meta.get("voiceTargetRmsDb", -16.0))
    max_silence = float(meta.get("voiceMaxSilenceSec", 0.4))
    trim_silence = bool(meta.get("voiceTrimSilence", True))
    voice_speed = float(meta.get("voiceSpeed", 1.15))

    voice_path: Path | None = Path(meta["voiceover"]) if meta.get("voiceover") else None
    manual_parts = resolve_voice_parts(meta)
    tts_cfg = meta.get("tts") or {}

    # Guard against the "stale voiceover" bug: old .wav parts silently overriding a NEW script.
    # meta.voiceSource makes the choice explicit: "tts" | "parts" | "file".
    voice_source = str(meta.get("voiceSource", "")).lower().strip()
    tts_ready = bool(tts_cfg.get("enabled") and tts_cfg.get("script"))
    if not voice_source:
        if manual_parts and tts_ready:
            raise RuntimeError(
                "AMBIGUOUS VOICE: assets/voice_parts has .wav files AND meta.tts has an enabled script. "
                "Old parts would silently replace the new script's voice. Set meta.voiceSource to "
                "\"tts\" (generate from script) or \"parts\" (use the .wav files), or move the old parts away."
            )
        voice_source = "parts" if manual_parts else ("file" if voice_path and voice_path.exists() else "tts")
    if voice_source == "tts":
        manual_parts = []
        voice_path = None
    elif voice_source == "parts" and not manual_parts:
        raise RuntimeError("meta.voiceSource is \"parts\" but no .wav/.mp3 parts were found in assets/voice_parts/.")
    elif voice_source == "file":
        manual_parts = []
    print(f"Voice source: {voice_source}")

    if manual_parts:
        print(
            f"Found {len(manual_parts)} manual AI Studio voice part(s); applying Step 5 post-processing "
            f"(trim_silence={trim_silence}, target_rms={target_rms} dB, speed={voice_speed:.2f}x, ZERO pitch shift) ..."
        )
        voice_path = postprocess_and_join_parts(manual_parts, out_voice, target_rms, max_silence, trim_silence, voice_speed)
        meta["voiceover"] = voice_path.as_posix()
    elif voice_path and voice_path.exists():
        print(f"Using provided voiceover {voice_path}; applying Step 5 RMS match (speed={voice_speed:.2f}x) ...")
        voice_path = postprocess_and_join_parts([voice_path], out_voice, target_rms, max_silence, trim_silence, voice_speed)
        meta["voiceover"] = voice_path.as_posix()
    elif tts_cfg.get("enabled") and tts_cfg.get("script"):
        provider = str(tts_cfg.get("provider", "gemini")).lower()
        script = str(tts_cfg["script"])
        api_key = os.environ.get("GEMINI_API_KEY", "").strip()

        if provider == "gemini" and api_key:
            from tts_robust import synth_robust  # hard-kill timeout + key/model rotation, never Edge-TTS

            raw_parts = synth_robust(script, tts_cfg, out_voice.parent / "_gemini_raw",
                                     timeout=float(tts_cfg.get("timeoutSec", 150)))
            voice_path = postprocess_and_join_parts(raw_parts, out_voice, target_rms, max_silence, True, voice_speed)
            meta["voiceover"] = voice_path.as_posix()
        elif provider == "gemini" and not api_key:
            fallback_parts = resolve_voice_parts(meta)
            parts_dir = Path(str(meta.get("voicePartsDir", "assets/voice_parts")))
            stamp_file = parts_dir / "script.sha256"
            want_sha = hashlib.sha256(script.strip().encode("utf-8")).hexdigest()
            if fallback_parts and stamp_file.exists() and stamp_file.read_text(encoding="utf-8").strip() != want_sha:
                raise RuntimeError(
                    "STALE VOICE PART: assets/voice_parts/script.sha256 does not match current meta.tts.script, "
                    "and GEMINI_API_KEY is not set to regenerate Charon TTS."
                )
            if fallback_parts:
                print(
                    f"GEMINI_API_KEY not set; using {len(fallback_parts)} pre-generated Charon voice part(s) "
                    f"from {parts_dir} (Step 5 post-processing, speed={voice_speed:.2f}x, ZERO pitch shift) ..."
                )
                voice_path = postprocess_and_join_parts(
                    fallback_parts, out_voice, target_rms, max_silence, trim_silence, voice_speed
                )
                meta["voiceover"] = voice_path.as_posix()
            else:
                raise RuntimeError(
                    "REFUSING robotic fallback: meta.tts.provider is 'gemini' (Gemini 3.8 Flash TTS / Charon), "
                    "but neither GEMINI_API_KEY secret nor manual AI Studio .wav files in assets/voice_parts/ were found. "
                    "Drop your Charon .wav in assets/voice_parts/part1.wav or add GEMINI_API_KEY to GitHub Secrets."
                )
        else:
            raise RuntimeError(
                f"meta.tts.provider={provider!r} is not allowed. The channel voice is Gemini Charon only; "
                "Edge-TTS was rejected as robotic. Use provider 'gemini' or AI Studio .wav parts."
            )

    cli_want_captions = str(args.generate_captions).lower() in ("1", "true", "yes")
    meta_burn_captions = meta.get("burnCaptions")
    # Default OFF for Telugu to avoid Whisper Devanagari/Hindi hallucinations unless explicitly enabled
    want_captions = (
        bool(meta_burn_captions)
        if meta_burn_captions is not None
        else (cli_want_captions and language != "te")
    )

    scenes = sb.get("scenes") or []
    needs_whisper_anchors = any(
        s.get("anchorText") and not isinstance(s.get("startSec"), (int, float))
        for s in scenes[1:]
    )

    cap_cfg = meta.get("captions") or {}
    caption_mode = str(cap_cfg.get("mode", "script")).lower()
    script_captions = bool(cap_cfg.get("enabled")) and caption_mode in ("script", "keywords")
    if script_captions and voice_path and voice_path.exists():
        # Telugu-safe captions: exact script text, timed to the voice (no Whisper transcription).
        cmd = [
            sys.executable,
            str(Path(__file__).with_name("script_captions.py")),
            "--voice", str(voice_path),
            "--storyboard", str(args.storyboard),
            "--out", str(args.out_captions),
            "--words-json", str(Path(args.out_captions).with_suffix(".words.json")),
        ]
        subprocess.run(cmd, check=True)
        want_captions = False  # already written; don't let Whisper overwrite them

    script_words: list[dict[str, Any]] = []
    words_json = Path(args.out_captions).with_suffix(".words.json")
    if script_captions and words_json.exists():
        script_words = [
            {"word": w["text"], "start": float(w["start"]), "end": float(w["end"])}
            for w in json.loads(words_json.read_text(encoding="utf-8"))
        ]

    if voice_path and voice_path.exists():
        total_dur = probe_audio_duration(voice_path)
        words: list[dict[str, Any]] = []
        if script_words:
            # Scene anchors (anchorText) sync to the script-timed words: no Whisper needed for Telugu.
            words = script_words
            print(f"Using {len(words)} script-timed words for anchorText scene sync.")
        elif want_captions or needs_whisper_anchors:
            whisper_model = str(tts_cfg.get("whisperModel", "small" if language == "te" else "base"))
            print(f"Extracting word timestamps (faster-whisper model={whisper_model}, lang={language}) ...")
            words, w_dur = extract_words(voice_path, language=language, model_size=whisper_model)
            if w_dur > 0:
                total_dur = w_dur
            if want_captions and words:
                caption_font = str(meta.get("captionFont", "Noto Sans Telugu" if language == "te" else "Noto Sans"))
                write_karaoke_ass(
                    words=words,
                    out_ass=Path(args.out_captions),
                    width=int(meta.get("width", 1920)),
                    height=int(meta.get("height", 1080)),
                    font_name=caption_font,
                )
                print(f"Wrote {len(words)} timed words ({caption_font}) to {args.out_captions}")
        else:
            print(f"Captions disabled (burnCaptions=false) and exact startSec sync active; audio={total_dur:.2f}s.")

        sb = sync_anchor_timings(sb, words, total_dur, voice_speed=voice_speed)
    else:
        print("Skipping captions and audio sync (no voiceover available).")

    out_sb.write_text(json.dumps(sb, indent=2, ensure_ascii=False), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
