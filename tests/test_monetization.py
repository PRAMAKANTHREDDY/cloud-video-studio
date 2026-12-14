"""Unit tests proving every YouTube demonetization & Yellow-$ check catches bad inputs and passes clean ones.

Run via:
    python -m unittest discover -s tests -v
"""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import check_publish_text  # noqa: E402
from gate import monetization  # noqa: E402


def errs(findings, prefix: str | None = None):
    return [f for f in findings if f.level == "ERROR" and (prefix is None or f.check.startswith(prefix))]


def warns(findings, prefix: str | None = None):
    return [f for f in findings if f.level == "WARN" and (prefix is None or f.check.startswith(prefix))]


class MonetizationGateTests(unittest.TestCase):
    def setUp(self):
        self.d = Path(tempfile.mkdtemp())

    def tearDown(self):
        shutil.rmtree(self.d, ignore_errors=True)

    def test_clean_telugu_tech_script_passes_including_legit_hack_news(self):
        script = (
            "AI ఒక పాత జీప్ కంప్యూటర్‌ని హ్యాక్ చేసింది! "
            "కాలిఫోర్నియాలో ఒక సాఫ్ట్‌వేర్ ఇంజనీర్ తన కారుని రిపేర్ చేయడానికి AI వాడాడు. "
            "కేవలం పది నిమిషాల్లో సమస్య ఎక్కడుందో కనిపెట్టింది."
        )
        f = monetization.check_script_text(script)
        self.assertEqual(errs(f), [])
        self.assertEqual(warns(f), [])

    def test_hard_ad_bans_and_betting_promos_fail(self):
        self.assertTrue(errs(monetization.check_script_text("This fucking AI update broke everything."), "monetization_ad_words"))
        self.assertTrue(errs(monetization.check_script_text("ఇప్పుడే 1xbet లేదా బెట్టింగ్ యాప్ లింక్ క్లిక్ చేయండి."), "monetization_ad_words"))
        self.assertTrue(errs(monetization.check_script_text("Step by step bomb making guide."), "monetization_ad_words"))

    def test_dangerous_tech_and_piracy_fail_while_news_passes(self):
        self.assertTrue(errs(monetization.check_script_text("Today I show how to hack wifi and crack any password."), "monetization_tech_policy"))
        self.assertTrue(errs(monetization.check_script_text("Get Spotify premium mod apk download and ibomma link free."), "monetization_tech_policy"))
        self.assertTrue(errs(monetization.check_script_text("వైఫై హ్యాక్ చేయడం ఎలా అనేది ఇప్పుడు చూద్దాం."), "monetization_tech_policy"))

    def test_opening_15s_sensitive_shock_words_warn(self):
        # Shock word in sentence 1 -> Yellow-$ warning
        f_early = monetization.check_script_text("ఇది ఒక దారుణమైన హత్య కేసు! పోలీసులు AI తో కనిపెట్టారు.")
        self.assertEqual(errs(f_early), [])
        self.assertTrue(warns(f_early, "monetization_ad_words"))

        # Same word in sentence 4 (after 15s) -> no opening-window warning
        f_late = monetization.check_script_text(
            "పోలీసులు ఇప్పుడు కొత్త AI కెమెరాలు వాడుతున్నారు. "
            "ఇవి రోడ్డు మీద ప్రతి కారుని సెకనులో స్కాన్ చేస్తాయి. "
            "ఫోరెన్సిక్ టీమ్ కూడా ఈ టెక్నాలజీని టెస్ట్ చేసింది. "
            "పాత హత్య కేసుల్లో ఆధారాలు వెతకడానికి ఇది సాయపడుతుంది."
        )
        self.assertEqual(warns(f_late, "monetization_ad_words"), [])

    def test_reused_content_and_watermark_storyboard_checks(self):
        sb = {
            "meta": {
                "title": "Test",
                "width": 1080,
                "height": 1920,
                "fps": 30,
                "bgMusic": "assets/music/tollywood_movie_bgm.mp3",
                "media": [
                    {"kind": "video_url", "url": "https://www.tiktok.com/@someone/video/123", "out": "assets/fetched/t/s0.mp4"},
                    {"kind": "image_url", "url": "https://img.shutterstock.com/preview/x.jpg", "out": "assets/fetched/t/s1.jpg"},
                    {"kind": "video_url", "url": "https://www.youtube.com/watch?v=abc12345", "durationSec": 9, "keepAudio": True, "out": "assets/fetched/t/s2.mp4"},
                ],
                "publish": {"keywords": ["AI", "Tech"]},
            },
            "scenes": [
                {"id": "s1", "engine": "remotion", "type": "pro_fullbleed", "durationSec": 6, "props": {"media": "assets/fetched/t/s2.mp4"}},
                {"id": "s2", "engine": "remotion", "type": "pro_fullbleed", "durationSec": 4, "props": {"media": "assets/images/capcut_export.jpg"}},
            ],
        }
        f = monetization.check_storyboard_dict(sb)
        self.assertTrue(errs(f, "monetization_music"))
        self.assertTrue(errs(f, "monetization_reused"))
        self.assertTrue(errs(f, "monetization_watermark"))

        # Also verify the fast Node validator R21 catches the exact same storyboard
        sb_file = self.d / "bad_sb.json"
        sb_file.write_text(json.dumps(sb), encoding="utf-8")
        res = subprocess.run(["node", str(ROOT / "scripts/validate_storyboard.mjs"), str(sb_file)], capture_output=True, text=True)
        self.assertNotEqual(res.returncode, 0)
        self.assertIn("[R21 monetization]", res.stderr)

    def test_placeholder_mass_produced_and_synthetic_disclosure(self):
        sb = {
            "meta": {"title": "Test", "width": 1080, "height": 1920, "fps": 30},
            "scenes": [
                {"id": f"s{i}", "engine": "remotion", "type": "pro_fullbleed", "durationSec": 3,
                 "props": {"media": "assets/images/bg_dark.png" if i < 3 else "assets/images/flow_pigeon.mp4"}}
                for i in range(4)
            ],
        }
        f = monetization.check_storyboard_dict(sb)
        self.assertTrue(errs(f, "monetization_inauthentic"))
        self.assertTrue(warns(f, "monetization_synthetic"))

        # Setting syntheticDisclosure: True clears the synthetic warning
        sb["meta"]["syntheticDisclosure"] = True
        for i in range(4):
            sb["scenes"][i]["props"]["media"] = f"assets/images/flow_clip_{i}.mp4"
        f2 = monetization.check_storyboard_dict(sb)
        self.assertEqual(errs(f2), [])
        self.assertEqual(warns(f2, "monetization_synthetic"), [])

    def test_publish_text_blocks_competitor_tags_hashtag_spam_and_sub4sub(self):
        base_td = (ROOT / "examples/title_and_description_ai_singularity.txt").read_text(encoding="utf-8")
        bad_td = base_td.replace("#Shorts", "#Shorts #TeluguReels #TikTok #CapCut " + " ".join(f"#Tag{i}" for i in range(15)))
        bad_td = bad_td.replace("Send this to a friend in tech", "Send this to a friend in tech — sub4sub guaranteed 100x crypto")
        p = self.d / "td.txt"
        p.write_text(bad_td, encoding="utf-8")
        e, _ = check_publish_text.check(p, ["AI Singularity", "Elon Musk", "Sam Altman"])
        self.assertTrue(any("[P6 monetization]" in x for x in e), e)

    def test_corner_watermark_detector_flags_burned_corner_logo(self):
        import numpy as np
        from PIL import Image
        vid = self.d / "wm.mp4"
        w, h, fps, secs = 240, 426, 5, 6
        rng = np.random.default_rng(7)
        for idx in range(fps * secs):
            arr = rng.integers(30, 200, size=(h, w, 3), dtype=np.uint8)
            # Pin a crisp high-contrast logo/watermark in top-right corner across all frames
            arr[10:36, 184:230, :] = 250
            for x in range(188, 226, 8):
                arr[13:33, x:x + 4, :] = 10
            Image.fromarray(arr).save(self.d / f"fr-{idx:03d}.jpg", quality=92)
        subprocess.run([
            "ffmpeg", "-y", "-v", "error", "-framerate", str(fps),
            "-i", str(self.d / "fr-%03d.jpg"),
            "-c:v", "libx264", "-pix_fmt", "yuv420p", str(vid),
        ], check=True)
        f = monetization.corner_watermark_findings(vid)
        self.assertTrue(warns(f, "monetization_watermark"), f)

    def test_yt_studio_checklist_toggles_altered_content_automatically(self):
        clean_sb = {
            "meta": {"title": "Clean", "width": 1080, "height": 1920},
            "scenes": [{"id": "s1", "props": {"media": "assets/images/real_photo.jpg"}}],
        }
        ai_sb = {
            "meta": {"title": "AI", "width": 1080, "height": 1920},
            "scenes": [{"id": "s1", "props": {"media": "assets/images/flow_pigeon.mp4"}}],
        }
        c_clean = monetization.yt_studio_checklist(sb=clean_sb)
        c_ai = monetization.yt_studio_checklist(sb=ai_sb)
        self.assertIn("**No**", c_clean)
        self.assertIn("Science & Technology", c_clean)
        self.assertIn("Video language = **Telugu**", c_clean)
        self.assertIn("YES — Tick 'Yes' (REQUIRED)", c_ai)
        self.assertIn("flow_pigeon.mp4", c_ai)


if __name__ == "__main__":
    unittest.main()
