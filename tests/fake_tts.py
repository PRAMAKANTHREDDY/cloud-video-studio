"""Fake TTS backends for tests: one hangs forever, one fails, one works only on a given model/key."""
import os
import time
import wave
from pathlib import Path


def _wav(out_dir: Path) -> list:
    out_dir.mkdir(parents=True, exist_ok=True)
    p = out_dir / "part_01.wav"
    with wave.open(str(p), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(b"\x01\x00" * 24000)
    return [p]


def hang(text, cfg, out_dir):
    time.sleep(3600)


def fail(text, cfg, out_dir):
    raise RuntimeError("503 overloaded")


def hang_unless_second(text, cfg, out_dir):
    """Hangs on the first model and first key; works with key 2 on model B."""
    if cfg["model"] == "B" and os.environ["GEMINI_API_KEY"] == "k2":
        return _wav(Path(out_dir))
    time.sleep(3600)
