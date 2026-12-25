"""Gemini TTS that cannot hang and cannot fail silently.

Why this exists: Charon TTS calls hung for hours (no timeout in the SDK call),
tts_segments.py printed "FAILED ... skipping" and still exited 0, so jobs showed
a green tick with no audio. Edge-TTS was used once as a "fallback" and the user
rejected the robotic voice.

Rules enforced here:
  * every call runs in a child process that is KILLED after `timeout` seconds
    (SIGALRM cannot interrupt a blocked socket read inside the SDK; a kill can)
  * we rotate keys (GEMINI_API_KEY, GEMINI_API_KEY_2 ... _9) and models
    (MODEL_CHAIN) instead of retrying one stuck combination
  * if every combination fails we raise TTSFailed with the manual AI Studio steps;
    there is NO Edge-TTS fallback (a different voice is worse than no voice)
"""
from __future__ import annotations

import json
import multiprocessing as mp
import os
import time
import traceback
from pathlib import Path
from typing import Callable

MODEL_CHAIN = [
    "gemini-3.8-flash-tts",
    "gemini-3.7-flash-tts",
    "gemini-3.5-flash-tts",
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-pro-preview-tts",
]

MANUAL_NOTE = (
    "Every Gemini key/model combination failed or timed out. Do NOT switch to Edge-TTS or any other voice. "
    "Manual route: open https://aistudio.google.com/generate-speech, voice Charon, paste the segment text with the "
    "Telangana style prompt, download the .wav into assets/voice_parts/ and re-run with meta.voiceSource=\"parts\"."
)


class TTSFailed(RuntimeError):
    pass


def api_keys() -> list[str]:
    keys = []
    for name in ["GEMINI_API_KEY"] + [f"GEMINI_API_KEY_{i}" for i in range(2, 10)]:
        v = os.environ.get(name, "").strip()
        if v and v not in keys:
            keys.append(v)
    return keys


def model_chain(cfg: dict) -> list[str]:
    """Only the channel's regular model. Older models also have a "Charon", but it is audibly another voice
    (MISTAKES_LOG 37 and 41), so they are used only when the spec says "allowModelFallback": true."""
    first = os.environ.get("MODEL") or cfg.get("model") or MODEL_CHAIN[0]
    if not cfg.get("allowModelFallback"):
        return [first]
    return [first] + [m for m in MODEL_CHAIN if m != first]


def _child(synth_path: str, text: str, cfg: dict, out_dir: str, key: str, result_file: str) -> None:
    os.environ["GEMINI_API_KEY"] = key
    try:
        mod_name, fn_name = synth_path.rsplit(":", 1)
        import importlib
        fn = getattr(importlib.import_module(mod_name), fn_name)
        parts = fn(text, cfg, Path(out_dir))
        parts = [str(p) for p in parts]
        if not parts or not all(Path(p).exists() and Path(p).stat().st_size > 1000 for p in parts):
            raise RuntimeError("synth returned no usable audio")
        Path(result_file).write_text(json.dumps({"ok": True, "parts": parts}))
    except Exception as exc:  # noqa: BLE001
        Path(result_file).write_text(json.dumps({"ok": False, "error": f"{type(exc).__name__}: {exc}",
                                                 "tb": traceback.format_exc()[-800:]}))


DEFAULT_SYNTH = "generate_voice_and_captions:synthesize_gemini_tts"


def synth_robust(text: str, cfg: dict, out_dir: Path, timeout: float = 150.0,
                 synth: str = DEFAULT_SYNTH,
                 keys: list[str] | None = None, models: list[str] | None = None,
                 rounds: int = 2, log: Callable[[str], None] = print) -> list[Path]:
    """Try every key x model with a hard kill timeout. Returns the audio parts or raises TTSFailed."""
    # shared cache across videos (scripts/asset_cache.py): same text + same voice settings = reuse that take.
    # Only for the real Gemini synth; --fresh-voice sets CVS_CACHE_OFF=tts.
    import shutil
    import sys as _sys
    _sys.path.insert(0, str(Path(__file__).resolve().parent))
    import asset_cache
    use_cache = synth == DEFAULT_SYNTH
    ck = asset_cache.key("tts", text, {k: v for k, v in cfg.items() if "key" not in k.lower()})
    hit = asset_cache.get("tts", ck) if use_cache else None
    if hit:
        out_dir = Path(out_dir)
        out_dir.mkdir(parents=True, exist_ok=True)
        parts = []
        for f in hit[0]:
            dst = out_dir / f.name
            shutil.copy2(f, dst)
            parts.append(dst)
        log(f"TTS reused from the asset cache ({len(parts)} part(s)); use --fresh-voice for a new take")
        return parts
    keys = keys if keys is not None else api_keys()
    if not keys:
        raise TTSFailed("No GEMINI_API_KEY set. " + MANUAL_NOTE)
    models = models or model_chain(cfg)
    out_dir = Path(out_dir)
    # Windows provides spawn instead of fork for multiprocessing children.
    ctx = mp.get_context("spawn" if os.name == "nt" else "fork")
    errors = []
    for rnd in range(rounds):
        for model in models:
            for ki, key in enumerate(keys):
                c = dict(cfg, model=model)
                res = out_dir / f"_result_{rnd}_{model}_{ki}.json"
                out_dir.mkdir(parents=True, exist_ok=True)
                res.unlink(missing_ok=True)
                t0 = time.time()
                p = ctx.Process(target=_child, args=(synth, text, c, str(out_dir), key, str(res)), daemon=True)
                p.start()
                p.join(timeout)
                if p.is_alive():
                    p.kill(); p.join(5)
                    msg = f"{model} key#{ki + 1}: KILLED after {timeout:.0f} s (hung)"
                    errors.append(msg); log("TTS " + msg); continue
                r = json.loads(res.read_text()) if res.exists() else {"ok": False, "error": f"child exit {p.exitcode}"}
                res.unlink(missing_ok=True)
                if r["ok"]:
                    log(f"TTS ok with {model} key#{ki + 1} in {time.time() - t0:.1f} s")
                    parts = [Path(x) for x in r["parts"]]
                    if use_cache:
                        asset_cache.put("tts", ck, parts, {"model": model})
                    return parts
                msg = f"{model} key#{ki + 1}: {r['error']}"
                errors.append(msg); log("TTS " + msg)
        if rnd + 1 < rounds:
            time.sleep(10)
    raise TTSFailed("; ".join(errors[-6:]) + "\n" + MANUAL_NOTE)
