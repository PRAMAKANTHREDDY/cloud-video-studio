"""Pre-flight must flag blocked links before a build; the asset cache must round-trip and honour CVS_CACHE_OFF."""
import os
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import asset_cache  # noqa: E402
import preflight  # noqa: E402


class PreflightTest(unittest.TestCase):
    def test_x_video_without_fallback_is_an_error(self):
        sb = {"meta": {"voiceSpeed": 1.15, "media": [{"kind": "video_url", "url": "https://x.com/a/status/1", "out": "assets/fetched/t/a.mp4"}]}, "scenes": []}
        self.assertTrue(any(l == "ERROR" and "X / Twitter" in m for l, m in preflight.check(sb)))

    def test_blocked_link_with_fallback_is_a_warning(self):
        sb = {"meta": {"voiceSpeed": 1.15, "media": [{"kind": "video_url", "url": "https://www.instagram.com/reel/1", "optional": True, "out": "assets/fetched/t/b.mp4"}]}, "scenes": []}
        lv = [l for l, m in preflight.check(sb) if "Instagram" in m]
        self.assertEqual(lv, ["WARN"])

    def test_music_site_and_missing_music(self):
        sb = {"meta": {"voiceSpeed": 1.15, "bgMusic": "assets/music/nope_404.mp3",
                       "media": [{"kind": "image_url", "url": "https://open.spotify.com/track/1", "out": "assets/fetched/t/c.jpg"}]}, "scenes": []}
        msgs = [m for l, m in preflight.check(sb) if l == "ERROR"]
        self.assertTrue(any("music site" in m for m in msgs))
        self.assertTrue(any("bgMusic" in m for m in msgs))

    def test_clean_youtube_link_passes(self):
        sb = {"meta": {"voiceSpeed": 1.15, "media": [{"kind": "video_url", "url": "https://www.youtube.com/watch?v=x", "out": "assets/fetched/t/d.mp4"}]}, "scenes": []}
        self.assertFalse([m for l, m in preflight.check(sb) if "media" in m])


class AssetCacheTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        os.environ["CVS_CACHE_DIR"] = self.tmp.name
        os.environ.pop("CVS_CACHE_OFF", None)

    def tearDown(self):
        os.environ.pop("CVS_CACHE_DIR", None)
        os.environ.pop("CVS_CACHE_OFF", None)
        self.tmp.cleanup()

    def test_round_trip_and_off_switch(self):
        src = Path(self.tmp.name) / "a.png"
        src.write_bytes(b"x" * 2000)
        k = asset_cache.key("cutout", "sha", {"kind": "person"})
        self.assertIsNone(asset_cache.get("cutout", k))
        asset_cache.put("cutout", k, [src], {"src": "a"})
        dst = Path(self.tmp.name) / "out" / "b.png"
        self.assertEqual(asset_cache.restore("cutout", k, dst)["src"], "a")
        self.assertEqual(dst.read_bytes(), src.read_bytes())
        os.environ["CVS_CACHE_OFF"] = "tts,cutout"
        self.assertIsNone(asset_cache.get("cutout", k))

    def test_key_changes_with_settings(self):
        self.assertNotEqual(asset_cache.key("tts", "text", {"voice": "Charon"}), asset_cache.key("tts", "text", {"voice": "Puck"}))


if __name__ == "__main__":
    unittest.main()
