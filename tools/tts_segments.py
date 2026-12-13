#!/usr/bin/env python3
"""Charon voice, one Gemini TTS call per script segment, so every shot can be cut exactly on the voice.

Input JSON: {"voice": "Charon", "temperature": 0.85, "segments": ["...", ...]}
Output: voice_out/seg_XX.wav (24 kHz mono as returned) + voice_out/segments.json with durations.
No pitch shift, no speed-up. Runs in GitHub Actions with the GEMINI_API_KEY secret.
"""
import json, os, signal, subprocess, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from generate_voice_and_captions import synthesize_gemini_tts as _synth_new  # noqa: E402


def synthesize_gemini_tts(text, cfg, out_dir):
    """Gemini 3.x via interactions; gemini-2.5-*-tts via generate_content (fallback when 3.x is overloaded)."""
    model = cfg.get("model") or ""
    if not model.startswith("gemini-2.5"):
        return _synth_new(text, cfg, out_dir)
    import wave
    from google import genai
    from google.genai import types
    client = genai.Client()
    style = cfg.get("style", "")
    prompt = (style + "\n\n" if style else "") + text
    r = client.models.generate_content(model=model, contents=prompt, config=types.GenerateContentConfig(
        response_modalities=["AUDIO"], temperature=cfg.get("temperature", 0.7),
        speech_config=types.SpeechConfig(voice_config=types.VoiceConfig(
            prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=cfg.get("voice", "Charon"))))))
    pcm = r.candidates[0].content.parts[0].inline_data.data
    Path(out_dir).mkdir(parents=True, exist_ok=True)
    wav = Path(out_dir) / "part_01.wav"
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
    return [wav]


def dur(p: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout
    return float(out.strip())


def main(spec_path: str) -> int:
    spec = json.loads(Path(spec_path).read_text(encoding="utf-8"))
    out = Path("voice_out"); out.mkdir(exist_ok=True)
    cfg = {"voice": spec.get("voice", "Charon"), "temperature": spec.get("temperature", 0.85)}
    if os.environ.get("MODEL") or spec.get("model"):
        cfg["model"] = os.environ.get("MODEL") or spec.get("model")
    if spec.get("style") and cfg.get("model", "").startswith("gemini-2.5"):
        cfg["style"] = spec["style"]
    res = []
    only = {int(x) for x in str(os.environ.get("ONLY") or spec.get("only", "")).split(",") if x.strip()}

    def _timeout(*_):
        raise TimeoutError(f"TTS call took longer than {limit} s")
    signal.signal(signal.SIGALRM, _timeout)
    limit = int(spec.get("timeoutSec", 90))
    for i, text in enumerate(spec["segments"]):
        if only and i not in only:
            continue
        for attempt in range(int(os.environ.get("ATTEMPTS") or spec.get("attempts", 4))):
            try:
                signal.alarm(limit)
                parts = synthesize_gemini_tts(text, cfg, out / f"_raw_{i:02d}")
                signal.alarm(0)
                break
            except Exception as exc:  # noqa: BLE001
                signal.alarm(0)
                print(f"segment {i} attempt {attempt + 1} failed: {exc}", flush=True)
                time.sleep(min(60, 10 * (attempt + 1)))
        else:
            print(f"FAILED segment {i}, skipping (resume later with \"only\")", flush=True); continue
        wav = out / f"seg_{i:02d}.wav"
        parts[0].replace(wav)
        res.append({"i": i, "text": text, "file": wav.name, "dur": round(dur(wav), 3)})
        print(res[-1], flush=True)
        (out / "segments.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
    (out / "segments.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
