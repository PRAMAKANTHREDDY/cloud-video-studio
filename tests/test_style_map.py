"""Style map (scripts/style_map.py): every beat must get its best style, and each check must fail a bad input.

    python3 -m unittest tests.test_style_map -v

Why: Ramakanth, 13 Dec 2026: "find all the styles we have, map them: if it is part of the script then that
style is the best, so it should be used". See docs/STYLE_MAP.md.
"""
from __future__ import annotations

import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import style_map as sm  # noqa: E402


def errs(F):
    return [f for f in F if f.level == "ERROR"]


class Classify(unittest.TestCase):
    def beat(self, line, i=1, n=5):
        return sm.classify(line, i, n).beat

    def test_beats(self):
        self.assertEqual(self.beat("ఏకంగా పది లక్షల శాటిలైట్లతో!"), "number")
        self.assertEqual(self.beat("దీనికి అమెరికా గవర్నమెంట్ కూడా గ్రీన్ సిగ్నల్ ఇచ్చేసింది."), "place")
        self.assertEqual(self.beat("మస్క్ ఏమన్నాడంటే ఇది ఫ్యూచర్ అని అన్నాడు"), "quote")
        self.assertEqual(self.beat("ఇప్పుడు ఉన్న మొత్తం శాటిలైట్లకంటే ఎక్కువ"), "compare")
        self.assertEqual(self.beat("మనం వాడే చాట్‌జీపీటీ లాంటి ఏఐ నడవాలంటే,"), "ai_chat")
        self.assertEqual(self.beat("ఆ ఏఐ కారు కంప్యూటర్‌నే హ్యాక్ చేసింది"), "code")
        self.assertEqual(self.beat("రెండు వేల పద్దెనిమిది లోనే చైనాలో"), "timeline")
        self.assertEqual(self.beat("ఇక్కడే ట్విస్ట్ ఉంది."), "reveal")
        self.assertEqual(self.beat("కామెంట్ చేయండి!", 4, 5), "cta")
        self.assertEqual(self.beat("మీరైతే ఏం చేస్తారు?", 4, 5), "cta")
        self.assertEqual(self.beat("ఆ రాత్రి అతను ఇంటికి వెళ్ళాడు."), "story")

    def test_no_false_hits_inside_words(self):
        # "టాప్" (top) is inside "ల్యాప్‌టాప్" (laptop); "uk" inside "duke"
        self.assertNotEqual(self.beat("బోర్డుని ల్యాప్‌టాప్‌కి కనెక్ట్ చేసింది"), "rank")
        self.assertNotEqual(self.beat("the duke said hello"), "place")

    def test_cta_only_at_the_end(self):
        self.assertNotEqual(self.beat("కామెంట్ చేయండి!", 1, 10), "cta")

    def test_hook_styles_can_open(self):
        c = sm.classify("ఏకంగా పది లక్షల శాటిలైట్లతో!", 0, 5)
        self.assertTrue(all(sm.CATALOGUE[s].hook for s in c.styles))
        self.assertEqual(c.styles[0], "pro_cutout_stage")

    def test_place_already_mapped_is_not_a_new_place(self):
        self.assertEqual(sm.classify("అమెరికాలో మళ్లీ", 2, 5, {"United States of America"}).beat, "story")

    def test_new_beats(self):  # second sweep: imported Ref templates, engines and skills
        self.assertEqual(self.beat("కొత్త చట్టం వచ్చింది"), "law")
        self.assertEqual(self.beat("ఎన్నికల్లో ఓట్లు ఎవరికి"), "election")
        self.assertEqual(self.beat("స్టాక్ మార్కెట్ క్రాష్ అయింది"), "market_crash")
        self.assertEqual(self.beat("బ్లాక్ హోల్ దగ్గర టైమ్ ఆగిపోతుంది"), "space")
        self.assertEqual(self.beat("పిల్లల డీఎన్ఏ మార్చేస్తారు"), "dna")
        self.assertEqual(self.beat("సీసీటీవీ కెమెరాలు మిమ్మల్ని ట్రాక్ చేస్తున్నాయి"), "surveillance")
        self.assertEqual(self.beat("మీ పాస్‌వర్డ్ ఎవరైనా చూడొచ్చు"), "security")
        self.assertEqual(self.beat("ఇక్కడ చూడండి, ఈ చిన్న చిప్"), "look_at_this")

    def test_numbers_are_stable(self):  # numbers Ramakanth uses must never move (append only)
        self.assertEqual(sm.NUM["pro_cutout_stage"], "S001")
        self.assertEqual(sm.NUM["pro_map"], "S027")
        self.assertEqual(sm.NUM["fs_tall_tale_3d"], "S128")
        self.assertEqual(len(set(sm.NUM.values())), len(sm.CATALOGUE))

    def test_every_style_is_mapped(self):
        used = {x for b in sm.BEATS for x in b.styles} | set(sm.HOOK_FALLBACKS) | {"pro_cold_open"}
        self.assertEqual([k for k in sm.CATALOGUE if k not in used], [])

    def test_catalogue_is_consistent(self):
        for b in sm.BEATS:
            for s in b.styles:
                self.assertIn(s, sm.CATALOGUE, f"{b.id}: {s}")
            for k in b.mv:
                self.assertIn(sm.MV_STYLE[k], b.styles, f"{b.id}: make_video '{k}' must be an accepted style")


class Doc(unittest.TestCase):
    def test_doc_matches_code(self):
        doc = (ROOT / "docs/STYLE_MAP.md").read_text(encoding="utf-8")
        beat, cat = sm.markdown_tables().split("\n\n", 1)
        self.assertIn(beat, doc, "docs/STYLE_MAP.md is out of date: python3 scripts/style_map.py --write-doc")
        self.assertIn(cat, doc, "docs/STYLE_MAP.md is out of date: python3 scripts/style_map.py --write-doc")


class Shots(unittest.TestCase):
    GOOD = [
        {"id": "s1", "line": "ఏకంగా పది లక్షల శాటిలైట్లతో!", "style": "pro_cutout_stage"},
        {"id": "s2", "line": "దీనికి అమెరికా గవర్నమెంట్ కూడా గ్రీన్ సిగ్నల్ ఇచ్చేసింది.", "style": "pro_map"},
        {"id": "s3", "line": "మనం వాడే చాట్‌జీపీటీ లాంటి ఏఐ నడవాలంటే,", "style": "pro_ai_chat"},
        {"id": "s4", "line": "ఆ రాత్రి అతను ఇంటికి వెళ్ళాడు.", "style": "pro_footage_story"},
        {"id": "s5", "line": "ఇక్కడే ట్విస్ట్ ఉంది.", "style": "pro_popout"},
        {"id": "s6", "line": "కామెంట్ చేయండి!", "style": "pro_poll_ender"},
    ]

    def run_with(self, k, **kw):
        shots = [dict(x) for x in self.GOOD]
        shots[k].update(kw)
        return errs(sm.shot_findings(shots))

    def test_good_passes(self):
        self.assertEqual([str(f) for f in errs(sm.shot_findings(self.GOOD))], [])

    def test_missing_shots_fail(self):
        self.assertTrue(errs(sm.shot_findings([])))

    def test_place_without_map_fails(self):
        self.assertTrue(self.run_with(1, style="pro_fullbleed"))

    def test_number_without_number_style_fails(self):
        self.assertTrue(self.run_with(0, style="pro_window"))

    def test_plain_text_opening_fails(self):
        self.assertTrue(self.run_with(0, style="pro_kinetic"))

    def test_unknown_style_fails(self):
        self.assertTrue(self.run_with(3, style="made_up_style"))

    def test_two_text_styles_in_a_row_fail(self):
        shots = [dict(x) for x in self.GOOD]
        shots[3] = {"id": "s4", "line": "ఇంటర్నెట్ నెట్‌వర్క్ అంతా కనెక్ట్ అయి ఉంది", "style": "pro_particle_network"}
        self.assertTrue(errs(sm.shot_findings(shots)))

    def test_text_punctuation_too_long_fails(self):
        self.assertTrue(self.run_with(4, style="pro_keynote_glow", durationSec=3.0))

    def test_style_by_number(self):
        self.assertFalse(self.run_with(1, style="S027"))  # pro_map
        self.assertTrue(self.run_with(1, style="S004"))   # pro_fullbleed on a place line

    def test_pinned_and_continuation_are_not_blocked(self):
        self.assertFalse(self.run_with(1, style="pro_fullbleed", pinned="Ramakanth picked it"))
        self.assertFalse(self.run_with(1, style="pro_fullbleed", continues="s1"))


class Picker(unittest.TestCase):
    SCRIPT = ("ఏకంగా 10 లక్షల శాటిలైట్లను లాంచ్ చేయబోతోంది. ఆ రాత్రి అతను ఇంటికి వెళ్ళాడు. "
              "హైదరాబాద్ లో ఒక స్టార్టప్ దీన్ని మొదలుపెట్టింది. ఇక్కడే ట్విస్ట్ ఉంది. కామెంట్ చేయండి!")

    def plan(self):
        return {"scenes": [
            {"anchorText": "ఏకంగా 10 లక్షల", "style": "fullbleed", "media": [{"type": "photo", "query": "satellites"}]},
            {"anchorText": "ఆ రాత్రి అతను", "style": "cards", "media": [{"type": "photo", "query": "night"}]},
            {"anchorText": "హైదరాబాద్ లో ఒక", "style": "window", "media": [{"type": "footage", "query": "Hyderabad"}]},
            {"anchorText": "ఇక్కడే ట్విస్ట్ ఉంది", "style": "fullbleed", "media": [{"type": "photo", "query": "x"}]},
            {"anchorText": "కామెంట్ చేయండి", "style": "fullbleed", "media": [{"type": "photo", "query": "y"}]},
        ]}

    def test_best_style_enforced(self):
        p = self.plan()
        rep = sm.pick_make_video_styles(self.SCRIPT, p)
        got = [s["style"] for s in p["scenes"]]
        self.assertEqual(got, ["stat", "cards", "map", "popout", "share"], rep)
        self.assertEqual(p["scenes"][0]["stat"]["value"], 10.0)  # number taken from the line
        outl = [o["name"] for o in p["scenes"][2]["map"]["outlines"]]
        self.assertEqual(outl[0], "India")  # official India outline first, then the pin
        self.assertEqual(p["scenes"][2]["map"]["pins"][0]["label"], "Hyderabad")

    def test_pinned_style_kept(self):
        p = self.plan()
        sm.pick_make_video_styles(self.SCRIPT, p, pinned={2})
        self.assertEqual(p["scenes"][2]["style"], "window")


if __name__ == "__main__":
    unittest.main()
