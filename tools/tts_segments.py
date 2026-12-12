#!/usr/bin/env python3
"""Charon voice, one Gemini TTS call per script segment, so every shot can be cut exactly on the voice.

Input JSON: {"voice": "Charon", "temperature": 0.85, "segments": ["...", ...]}
Output: voice_out/seg_XX.wav (24 kHz mono as returned) + voice_out/segments.json with durations.
No pitch shift, no speed-up. Runs in GitHub Actions with the GEMINI_API_KEY secret.
"""
import json, signal, subprocess, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from generate_voice_and_captions import synthesize_gemini_tts  # noqa: E402


def dur(p: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout
    return float(out.strip())


def main(spec_path: str) -> int:
    spec = json.loads(Path(spec_path).read_text(encoding="utf-8"))
    out = Path("voice_out"); out.mkdir(exist_ok=True)
    cfg = {"voice": spec.get("voice", "Charon"), "temperature": spec.get("temperature", 0.85)}
    if spec.get("style"):
        cfg["style"] = spec["style"]
    limit = int(spec.get("timeoutSec", 90))

    def _t(*_):
        raise TimeoutError(f"TTS call took longer than {limit} s")
    signal.signal(signal.SIGALRM, _t)
    if spec.get("single"):
        # One call for the whole script so pitch and tone stay the same across lines; split later on pauses.
        text = "\n\n".join(spec["segments"])
        for k, temp in enumerate(spec.get("takes", [cfg["temperature"]])):
            c = dict(cfg, temperature=temp)
            for attempt in range(4):
                try:
                    signal.alarm(limit)
                    parts = synthesize_gemini_tts(text, c, out / f"_raw_take{k}")
                    signal.alarm(0)
                    break
                except Exception as exc:  # noqa: BLE001
                    signal.alarm(0)
                    print(f"take {k} attempt {attempt + 1} failed: {exc}", flush=True)
                    time.sleep(20 * (attempt + 1))
            else:
                continue
            wav = out / f"full_take{k}_t{temp}.wav"
            parts[0].replace(wav)
            print({"take": k, "temperature": temp, "file": wav.name, "dur": round(dur(wav), 3)}, flush=True)
        return 0
    res = []
    only = {int(x) for x in str(spec.get("only", "")).split(",") if x.strip()}

    def _timeout(*_):
        raise TimeoutError(f"TTS call took longer than {limit} s")
    signal.signal(signal.SIGALRM, _timeout)
    limit = int(spec.get("timeoutSec", 90))
    for i, text in enumerate(spec["segments"]):
        if only and i not in only:
            continue
        for attempt in range(4):
            try:
                signal.alarm(limit)
                parts = synthesize_gemini_tts(text, cfg, out / f"_raw_{i:02d}")
                signal.alarm(0)
                break
            except Exception as exc:  # noqa: BLE001
                signal.alarm(0)
                print(f"segment {i} attempt {attempt + 1} failed: {exc}", flush=True)
                time.sleep(20 * (attempt + 1))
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
