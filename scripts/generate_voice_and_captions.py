#!/usr/bin/env python3
"""
Headless CI Voiceover + Word-Level Animated Captions Generator.

Runs ONLY in GitHub Actions (never on the 8 GB laptop):
  1. If meta.voiceover does not exist and meta.tts.enabled is true, generates
     `out/voiceover.mp3` via free Microsoft Edge-TTS (supports English, Telugu, Hindi, etc.).
  2. Runs `faster-whisper` (CPU int8) on the voiceover to extract millisecond word timestamps.
  3. Writes animated karaoke/active-word-highlight subtitles to `out/captions.ass` via `pysubs2`.
  4. Optionally auto-syncs `durationSec` of scenes that specify `anchorText` into `out/storyboard.resolved.json`.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import re
from pathlib import Path
from typing import Any


async def synthesize_edge_tts(text: str, voice: str, rate: str, out_mp3: Path) -> None:
    import edge_tts

    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
    await communicate.save(str(out_mp3))


def extract_words(audio_path: Path, model_size: str = "base") -> tuple[list[dict[str, Any]], float]:
    from faster_whisper import WhisperModel

    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    segments, info = model.transcribe(str(audio_path), word_timestamps=True, vad_filter=True)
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
    max_words_per_line: int = 4,
) -> None:
    import pysubs2

    subs = pysubs2.SSAFile()
    subs.info["PlayResX"] = str(width)
    subs.info["PlayResY"] = str(height)
    subs.info["ScaledBorderAndShadow"] = "yes"

    is_vertical = height > width
    style = pysubs2.SSAStyle()
    style.fontname = "Noto Sans"
    style.fontsize = 68 if is_vertical else 56
    style.bold = True
    style.primarycolor = pysubs2.Color(250, 204, 21, 0)   # Active highlight yellow (#FACC15)
    style.secondarycolor = pysubs2.Color(248, 250, 252, 0) # Upcoming white
    style.outlinecolor = pysubs2.Color(11, 14, 20, 0)
    style.backcolor = pysubs2.Color(0, 0, 0, 128)
    style.outline = 4.5
    style.shadow = 2.0
    style.alignment = 2  # Bottom-center
    style.marginv = 260 if is_vertical else 78
    subs.styles["Viral"] = style

    # Group into punchy 3-4 word chunks with active-word highlight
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
                    rendered_tokens.append(f"{{\\c&H0015CCFA&\\fscx112\\fscy112}}{clean}{{\\fscx100\\fscy100\\c&H00FCFAF8&}}")
                else:
                    rendered_tokens.append(f"{{\\c&H00FCFAF8&}}{clean}")

            event = pysubs2.SSAEvent(
                start=start_ms,
                end=end_ms,
                style="Viral",
                text=" ".join(rendered_tokens),
            )
            subs.events.append(event)

    out_ass.parent.mkdir(parents=True, exist_ok=True)
    subs.save(str(out_ass))


def sync_anchor_timings(
    storyboard: dict[str, Any], words: list[dict[str, Any]], total_audio_sec: float
) -> dict[str, Any]:
    """Updates scene durationSec when scenes declare `anchorText` matching spoken words."""
    scenes = storyboard.get("scenes") or []
    if not words or not any(s.get("anchorText") for s in scenes):
        return storyboard

    norm_words = [re.sub(r"[^\w]+", "", w["word"].lower()) for w in words]
    anchors: dict[int, float] = {}
    search_from = 0

    for idx, scene in enumerate(scenes):
        anchor = str(scene.get("anchorText") or "").strip()
        if not anchor:
            continue
        tokens = [re.sub(r"[^\w]+", "", t.lower()) for t in anchor.split() if re.sub(r"[^\w]+", "", t.lower())]
        if not tokens:
            continue
        for pos in range(search_from, len(norm_words) - len(tokens) + 1):
            if norm_words[pos : pos + len(tokens)] == tokens:
                anchors[idx] = words[pos]["start"]
                search_from = pos + 1
                break

    if not anchors:
        return storyboard

    # Compute durations between consecutive anchored scenes
    sorted_idx = sorted(anchors.keys())
    for k, s_idx in enumerate(sorted_idx):
        start_t = anchors[s_idx]
        end_t = anchors[sorted_idx[k + 1]] if k + 1 < len(sorted_idx) else total_audio_sec
        computed = max(1.0, round(end_t - start_t, 2))
        scenes[s_idx]["durationSec"] = computed

    return storyboard


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate CI voiceover and animated word-level captions")
    parser.add_argument("--storyboard", default="storyboard.json")
    parser.add_argument("--out-storyboard", default="out/storyboard.resolved.json")
    parser.add_argument("--out-voiceover", default="out/voiceover.mp3")
    parser.add_argument("--out-captions", default="out/captions.ass")
    parser.add_argument("--generate-captions", default="true")
    args = parser.parse_args()

    sb = json.loads(Path(args.storyboard).read_text(encoding="utf-8"))
    meta = sb.get("meta") or {}
    out_sb = Path(args.out_storyboard)
    out_sb.parent.mkdir(parents=True, exist_ok=True)

    voice_path = Path(meta["voiceover"]) if meta.get("voiceover") else None
    tts_cfg = meta.get("tts") or {}

    if (not voice_path or not voice_path.exists()) and tts_cfg.get("enabled") and tts_cfg.get("script"):
        out_voice = Path(args.out_voiceover)
        voice_name = str(tts_cfg.get("voice", "en-US-AndrewNeural"))
        rate = str(tts_cfg.get("rate", "+4%"))
        print(f"Generating Edge-TTS voiceover ({voice_name}) -> {out_voice}")
        asyncio.run(synthesize_edge_tts(str(tts_cfg["script"]), voice_name, rate, out_voice))
        voice_path = out_voice
        meta["voiceover"] = out_voice.as_posix()

    want_captions = str(args.generate_captions).lower() in ("1", "true", "yes")
    if want_captions and voice_path and voice_path.exists():
        print(f"Extracting word timestamps with faster-whisper from {voice_path} ...")
        words, total_dur = extract_words(voice_path, model_size=str(tts_cfg.get("whisperModel", "base")))
        if words:
            write_karaoke_ass(
                words=words,
                out_ass=Path(args.out_captions),
                width=int(meta.get("width", 1920)),
                height=int(meta.get("height", 1080)),
            )
            sb = sync_anchor_timings(sb, words, total_dur)
            print(f"Wrote {len(words)} timed words to {args.out_captions}")
        else:
            print("No speech words detected; skipping captions.")
    else:
        print("Skipping captions (no voiceover available or captions disabled).")

    out_sb.write_text(json.dumps(sb, indent=2, ensure_ascii=False), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
