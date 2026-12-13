import json
import os
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT / "tests"))
from tts_robust import TTSFailed, synth_robust  # noqa: E402


class TTSRobust(unittest.TestCase):
    def test_hang_is_killed_and_fails_loudly(self):
        with tempfile.TemporaryDirectory() as d:
            t0 = time.time()
            with self.assertRaises(TTSFailed) as cm:
                synth_robust("x", {}, Path(d), timeout=1, synth="fake_tts:hang", keys=["k1"], models=["A"],
                             rounds=1, log=lambda m: None)
            self.assertLess(time.time() - t0, 10)
            self.assertIn("KILLED", str(cm.exception))
            self.assertIn("aistudio", str(cm.exception))

    def test_rotates_keys_and_models_until_one_works(self):
        with tempfile.TemporaryDirectory() as d:
            parts = synth_robust("x", {}, Path(d), timeout=1, synth="fake_tts:hang_unless_second",
                                 keys=["k1", "k2"], models=["A", "B"], rounds=1, log=lambda m: None)
            self.assertTrue(parts[0].exists())

    def test_no_key_is_an_error_not_edge_tts(self):
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaises(TTSFailed):
                synth_robust("x", {}, Path(d), keys=[], log=lambda m: None)

    def test_segments_job_exits_1_when_audio_missing(self):
        with tempfile.TemporaryDirectory() as d:
            spec = Path(d) / "spec.json"
            spec.write_text(json.dumps({"segments": ["a"], "timeoutSec": 1, "rounds": 1}))
            env = dict(os.environ, GEMINI_API_KEY="k1", OUT_DIR=str(Path(d) / "out"),
                       PYTHONPATH=str(ROOT / "tests"))
            code = ("import sys; sys.path.insert(0, %r); import tts_segments; "
                    "sys.exit(tts_segments.main(%r, synth='fake_tts:fail'))" % (str(ROOT / "tools"), str(spec)))
            r = subprocess.run([sys.executable, "-c", code], env=env, capture_output=True, text=True, timeout=120)
            self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
            self.assertIn("MISSING SEGMENTS [0]", r.stdout)

    def test_no_edge_tts_fallback_in_pipeline(self):
        src = (ROOT / "scripts" / "generate_voice_and_captions.py").read_text()
        self.assertNotIn("asyncio.run(synthesize_edge_tts", src)
        self.assertIn('meta.get("voiceSpeed", 1.15)', src)


if __name__ == "__main__":
    unittest.main()
