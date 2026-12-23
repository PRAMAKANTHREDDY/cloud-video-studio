"""Generate Gemini TTS per segment (Charon), one call per segment, raw takes (no speed-up here).

Input JSON: {"voice": "Charon", "temperature": 0.85, "segments": ["...", ...], "timeoutSec": 150}
Output: voice_out/seg_XX.wav + voice_out/segments.json with durations.
Env: ONLY=0,3 (subset), MODEL=<first model to try>, GEMINI_API_KEY[_2.._9] (rotated).

Every call goes through scripts/tts_robust.synth_robust: hard kill after timeoutSec, rotate keys and
models, never Edge-TTS. EXIT CODE 1 when any requested segment is missing, so CI can no longer show a
green tick with no audio (that happened on the AI UBI and Jeep Shorts).
"""
import json, os, subprocess, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from tts_robust import TTSFailed, synth_robust  # noqa: E402


def dur(p: Path) -> float:
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", str(p)]).decode().strip())


def main(spec_path: str, synth: str = "generate_voice_and_captions:synthesize_gemini_tts") -> int:
    spec = json.loads(Path(spec_path).read_text(encoding="utf-8"))
    out = Path(os.environ.get("OUT_DIR", "voice_out")); out.mkdir(exist_ok=True)
    cfg = {"voice": spec.get("voice", "Charon"), "temperature": spec.get("temperature", 0.85)}
    for k in ("model", "style", "oneCall"):
        if spec.get(k):
            cfg[k] = spec[k]
    only = {int(x) for x in str(os.environ.get("ONLY") or spec.get("only", "")).split(",") if x.strip()}
    # a long one-take needs more than the workflow default: the larger of the two wins
    timeout = max(float(os.environ.get("TTS_TIMEOUT") or 0), float(spec.get("timeoutSec", 0))) or 150.0
    # lockModel: a fallback model reads Charon differently, so the voice changes mid-video. Fail instead.
    models = None
    if spec.get("lockModel"):
        if not cfg.get("model"):
            raise SystemExit("lockModel needs \"model\" in the spec")
        models = [cfg["model"]]
    res, missing = [], []
    for i, text in enumerate(spec["segments"]):
        if only and i not in only:
            continue
        # takes: several candidates of the same short text, so the closest-sounding one can be picked
        n_takes, got = int(spec.get("takes", 1)), 0
        for k in range(n_takes):
            if n_takes > 1 or spec.get("noCache"):
                os.environ["CVS_CACHE_OFF"] = "tts"
            name = f"seg_{i:02d}" + (f"_t{k:02d}" if n_takes > 1 else "")
            try:
                parts = synth_robust(text, cfg, out / f"_raw_{name}", timeout=timeout, synth=synth, models=models,
                                     rounds=int(os.environ.get("ROUNDS") or spec.get("rounds", 2)))
            except TTSFailed as exc:
                print(f"FAILED segment {name}: {exc}", flush=True); continue
            wav = out / f"{name}.wav"
            Path(parts[0]).replace(wav); got += 1
            res.append({"i": i, "text": text, "file": wav.name, "dur": round(dur(wav), 3)})
            print(res[-1]["file"], res[-1]["dur"], flush=True)
            (out / "segments.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
        if not got:
            missing.append(i)
    (out / "segments.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
    (out / "segments.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
    if missing:
        print(f"MISSING SEGMENTS {missing}: rerun with ONLY={','.join(map(str, missing))}", flush=True)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
