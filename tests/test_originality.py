"""Originality rules (docs/ORIGINALITY_RULES.md, Ramakanth 29 Dec 2026): every bad input must fail."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from gate import originality as og  # noqa: E402
import preflight  # noqa: E402

LOG = {"titles": [{"title": t, "language": "te"} for t in (
           "Vikarabad Navy Station: ఎందుకు? | Telugu Tech", "Saudi Desert Circles: ఏంటి? | Telugu Tech",
           "AI Scientists Resigning: ఎందుకు? | Telugu Tech", "Hyderabad magnet plant costs more")],
       "videos": [{"name": "old", "before_rules": True}, {"name": "a", "structure": "mystery"},
                  {"name": "b", "structure": "myth_check"}, {"name": "c", "structure": "map_journey"}]}
VIEW = "నాకైతే ఇది మంచి పనే అనిపిస్తోంది."


class Originality(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.d = Path(self.tmp.name)
        (self.d / "script.txt").write_text("మొదటి లైన్.\n" + VIEW, encoding="utf-8")
        (self.d / "facts.txt").write_text("x | https://example.com", encoding="utf-8")

    def tearDown(self):
        self.tmp.cleanup()

    def bad(self, lang="te", name="new", **change):
        o = {"voice": "own", "recording": "take.m4a", "structure": "comparison", "own_view": VIEW,
             "own_view_source": "Ramakanth, 1 Jan 2027: 'manchi pane'", "guide": "docs/EDITING_GUIDE_jeep_ai.md"}
        o.update(change)
        m = {"name": name, "language": lang, "originality": o, "script": {"file": "script.txt", "facts": "facts.txt"}}
        return [f.check for f in og.findings(m, self.d, LOG) if f.level == "ERROR"]

    def test_good_passes_and_missing_block_fails(self):
        self.assertEqual(self.bad(), [])
        self.assertTrue([f for f in og.findings({"name": "new"}, self.d, LOG) if f.level == "ERROR"])

    def test_videos_before_the_rules_are_left_alone(self):
        self.assertFalse([f for f in og.findings({"name": "old"}, self.d, LOG) if f.level == "ERROR"])

    def test_voice(self):
        self.assertEqual(self.bad(voice="charon"), ["originality_voice"])
        self.assertEqual(self.bad(voice="charon", voice_ok="coordinator said fine"), ["originality_voice"])
        self.assertEqual(self.bad(voice="charon", voice_ok="Ramakanth, 1 Jan 2027: 'use Charon here'"), [])
        self.assertEqual(self.bad(recording=""), ["originality_voice"])

    def test_structure_like_a_recent_video(self):
        self.assertEqual(self.bad(structure="map_journey"), ["originality_structure"])
        self.assertEqual(self.bad(structure="list"), ["originality_structure"])

    def test_view_must_be_his_and_in_the_script(self):
        self.assertEqual(self.bad(own_view="ఇది స్క్రిప్ట్‌లో లేని ఒక లైన్"), ["originality_view"])
        self.assertEqual(self.bad(own_view_source="written by Claude"), ["originality_view"])

    def test_proof_and_english_angle(self):
        (self.d / "facts.txt").unlink()
        self.assertEqual(self.bad(), ["originality_proof"])
        (self.d / "facts.txt").write_text("x", encoding="utf-8")
        self.assertEqual(self.bad(lang="en", voice="charon"), ["originality_english"])
        self.assertEqual(self.bad(lang="en", voice="charon", english_angle="told as a price fight, not a map"), [])

    def test_titles(self):
        self.assertTrue(og.title_errors("Brand new words here | Telugu Tech", log=LOG))
        self.assertTrue(og.title_errors("Kakinada Port: ఏం జరుగుతోంది?", log=LOG))        # the fourth "X: Y?" in a row
        self.assertTrue(og.title_errors("Hyderabad magnet plant costs even more", log=LOG))   # nearly the same words
        self.assertEqual(og.title_errors("Kakinada port లో కొత్త రోబో పని చేస్తోంది", log=LOG), [])

    def test_record_adds_a_final_once(self):
        p = self.d / "log.json"
        p.write_text(json.dumps(LOG), encoding="utf-8")
        for _ in range(2):
            og.record({"name": "new", "originality": {"structure": "comparison"}}, "A new title", p)
        log = og.load_log(p)
        self.assertEqual([v["name"] for v in log["videos"]].count("new"), 1)
        self.assertEqual([t["title"] for t in log["titles"]].count("A new title"), 1)

    def test_preflight_refuses_charon_for_telugu(self):
        said = lambda meta: [m for l, m in preflight.check({"meta": meta, "scenes": []}) if l == "ERROR" and "voice" in m.lower()]
        self.assertTrue(said({"language": "te"}))
        self.assertFalse(said({"language": "en"}))
        self.assertFalse(said({"originality": {"voice": "charon", "voice_ok": "Ramakanth, 1 Jan 2027: 'Charon is ok'"}}))


if __name__ == "__main__":
    unittest.main()
