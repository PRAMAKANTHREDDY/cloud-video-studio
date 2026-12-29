"""Proof that every final-gate check FAILS on a bad input and passes a good one.

    python3 -m unittest discover -s tests -v

Each bad input recreates a mistake that reached Ramakanth (see docs/FINAL_GATE.md). Runs in CI
(.github/workflows/gates.yml) on every push, so a check cannot be weakened or broken silently.
Needs numpy, Pillow and ffmpeg.
"""
from __future__ import annotations

import json
import math
import shutil
import subprocess
import sys
import tempfile
import unittest
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from gate import audio, images, india_map, script_lint  # noqa: E402
from gate import frames  # noqa: E402
import check_publish_text  # noqa: E402
import final_gate  # noqa: E402

SR = 24000


def errors(findings, check=None):
    return [f for f in findings if f.level == "ERROR" and (check is None or f.check.startswith(check))]


def write_wav(path: Path, x: np.ndarray) -> Path:
    y = np.clip(x, -1, 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((y * 32767).astype(np.int16).tobytes())
    return path


def speech_like(n_lines=8, line_sec=1.6, gap=0.06, f0=130.0, f0_jump=None, seed=1) -> np.ndarray:
    """Harmonic 'syllables' with short dips between words: a stand-in for a voice line."""
    rng = np.random.default_rng(seed)
    parts = []
    for i in range(n_lines):
        t = np.arange(int(line_sec * SR)) / SR
        f = (f0_jump if (f0_jump and i >= n_lines // 2) else f0) * (1 + 0.04 * np.sin(2 * np.pi * 0.7 * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = sum(np.sin(k * ph) / k for k in range(1, 6))
        env = 0.55 + 0.45 * np.sin(2 * np.pi * 4 * t) ** 2  # syllable rhythm, never silent inside a line
        parts.append(0.25 * x * env + 0.002 * rng.standard_normal(len(t)))
        parts.append(np.zeros(int(gap * SR)))
    return np.concatenate(parts)


def noise_like(n, level_db, seed=2):
    rng = np.random.default_rng(seed)
    x = np.convolve(rng.standard_normal(n), np.ones(8) / 8, "same")
    x /= np.sqrt((x ** 2).mean())
    return x * 10 ** (level_db / 20)


class Tmp(unittest.TestCase):
    def setUp(self):
        self.d = Path(tempfile.mkdtemp())

    def tearDown(self):
        shutil.rmtree(self.d, ignore_errors=True)


# ---------------------------------------------------------------- India map (raised 3 times)
class IndiaMap(Tmp):
    def official(self):
        return india_map.load_features(ROOT / "assets/maps/india_official.json")

    def test_official_boundary_passes(self):
        feats = self.official() + india_map.load_features(ROOT / "assets/maps/neighbours_trimmed.json")
        self.assertEqual(errors(india_map.check_features(feats, "official")), [])

    def test_natural_earth_style_india_fails(self):
        # world-atlas India stops at the Line of Control: emulate by cutting the official outline at 34.4N
        f = self.official()[0]
        geom = json.loads(json.dumps(f["geometry"]))
        for poly in geom["coordinates"]:
            for ring in poly:
                for p in ring:
                    p[1] = min(p[1], 34.4)
        bad = [{"properties": {"name": "India"}, "geometry": geom}]
        self.assertTrue(errors(india_map.check_features(bad, "ne-india")))

    def test_neighbour_drawn_over_kashmir_fails(self):
        pak = {"properties": {"name": "Pakistan"}, "geometry": {"type": "Polygon", "coordinates": [[[70, 30], [76, 30], [76, 37], [70, 37], [70, 30]]]}}
        self.assertTrue(errors(india_map.check_features(self.official() + [pak], "pak over gb")))

    def test_route_over_ladakh_fails(self):
        self.assertTrue(errors(india_map.check_overlays([[78.4, 17.4], [77.6, 34.2]], "route")))
        self.assertEqual(errors(india_map.check_overlays([[78.4, 17.4], [72.8, 19.0]], "route")), [])

    def test_squashed_projection_fails(self):
        wide = {"regions": {"India": [[[0, 0], [10, 0], [10, 6], [0, 6]]]}}
        tall = {"regions": {"India": [[[0, 0], [10, 0], [10, 11], [0, 11]]]}}
        self.assertTrue(errors(india_map.check_projected(wide, "flat")))
        self.assertEqual(errors(india_map.check_projected(tall, "albers")), [])


# ---------------------------------------------------------------- cut-outs and repeats
def person(size=(400, 600), cut_top=False, head_only=False, hole=False):
    """Full-canvas cut-out (as rembg returns it): transparent photo canvas with the subject on it."""
    im = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    w, h = size
    top = -60 if cut_top else 40
    d.ellipse([w * 0.35, top, w * 0.65, top + 150], fill=(200, 160, 130, 255))  # head
    if not head_only:
        d.rectangle([w * 0.45, top + 140, w * 0.55, top + 190], fill=(200, 160, 130, 255))  # neck
        d.polygon([(w * 0.08, h), (w * 0.15, top + 190), (w * 0.85, top + 190), (w * 0.92, h)], fill=(40, 60, 120, 255))
    if hole:
        d.ellipse([w * 0.4, h * 0.6, w * 0.6, h * 0.8], fill=(0, 0, 0, 0))
    return im


def car(cut_right=False):
    """Full-canvas car cut-out; cut_right = the photo's frame cuts the back of the car (Jeep preview v1)."""
    im = Image.new("RGBA", (800, 420), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x1 = 1000 if cut_right else 760
    d.rounded_rectangle([40, 150, x1, 320], 40, fill=(180, 20, 20, 255))
    d.rounded_rectangle([200, 70, min(x1, 600), 170], 40, fill=(160, 20, 20, 255))
    d.ellipse([110, 260, 230, 380], fill=(20, 20, 20, 255)); d.ellipse([560, 260, 680, 380], fill=(20, 20, 20, 255))
    return im


def tight(im):
    return im.crop(im.getchannel("A").getbbox())


class Cutouts(Tmp):
    def check(self, full_im, kind, used=None):
        full = self.d / "full.png"
        full_im.save(full)
        u = self.d / "used.png"
        (used or tight(full_im)).save(u)
        return images.cutout_findings(u, kind, full)

    def test_complete_person_passes(self):
        self.assertEqual(errors(self.check(person(), "person")), [])

    def test_head_cut_off_fails(self):  # "Elon Musk with no right side" / missing head
        self.assertTrue(errors(self.check(person(cut_top=True), "person")))

    def test_head_only_fails(self):  # "take full upper body"
        self.assertTrue(errors(self.check(person(head_only=True), "person")))

    def test_hole_fails(self):
        self.assertTrue(errors(self.check(person(hole=True), "person")))

    def test_complete_car_passes(self):
        self.assertEqual(errors(self.check(car(), "object")), [])

    def test_car_cut_off_by_photo_fails(self):  # Jeep: "this car image is not complete"
        self.assertTrue(errors(self.check(car(cut_right=True), "object")))

    def test_car_cropped_by_builder_fails(self):
        c = tight(car())
        self.assertTrue(errors(self.check(car(), "object", used=c.crop((0, 0, int(c.width * 0.7), c.height)))))

    def test_without_full_canvas_fails(self):
        u = self.d / "u.png"
        tight(car()).save(u)
        self.assertTrue(errors(images.cutout_findings(u, "object", None)))

    def test_boxed_photo_fails(self):
        p = self.d / "box.png"
        Image.new("RGB", (300, 300), "white").save(p)
        self.assertTrue(errors(images.cutout_findings(p, "person", p)))

    def test_same_picture_in_many_shots_fails(self):  # Jeep: "it repeats multiple times"
        a = self.d / "jeep_a.png"
        tight(car()).save(a)
        shutil.copy(a, self.d / "jeep_b.png")
        ims = [{"file": "jeep_a.png", "shots": ["s01", "s05"]}, {"file": "jeep_b.png", "shots": ["s09"]}]
        self.assertTrue(errors(images.repeat_findings(ims, self.d)))
        ok = [{"file": "jeep_a.png", "shots": ["s01"]}, {"file": "jeep_b.png", "shots": ["s12"], "loop_end": True}]
        self.assertEqual(errors(images.repeat_findings(ok, self.d)), [])


# ---------------------------------------------------------------- voice, music, sfx
class Voice(Tmp):
    def test_clean_voice_passes(self):
        p = write_wav(self.d / "v.wav", speech_like())
        self.assertEqual(errors(audio.voice_findings(p, 1.15, takes=1)), [])

    def test_gap_between_lines_fails(self):  # "there is a gap between sentences"
        p = write_wav(self.d / "v.wav", speech_like(gap=0.6))
        self.assertTrue(errors(audio.voice_findings(p, 1.15, takes=1), "voice_gaps"))

    def test_planned_pause_is_allowed(self):
        x = speech_like(n_lines=2, gap=0.06)
        x = np.concatenate([x, np.zeros(int(0.7 * SR)), speech_like(n_lines=2)])
        p = write_wav(self.d / "v.wav", x)
        t0 = 2 * (1.6 + 0.06)
        self.assertTrue(errors(audio.voice_findings(p, 1.15, takes=1), "voice_gaps"))
        self.assertEqual(errors(audio.voice_findings(p, 1.15, takes=1, allowed_pauses=[[t0 - 0.1, t0 + 0.8]]), "voice_gaps"), [])

    def test_slow_voice_fails(self):  # "make it 1.15X" asked 3 times
        p = write_wav(self.d / "v.wav", speech_like())
        self.assertTrue(errors(audio.voice_findings(p, 1.0, takes=1), "voice_speed"))
        self.assertTrue(errors(audio.voice_findings(p, None, takes=1), "voice_speed"))

    def test_speed_claimed_but_not_applied_fails(self):
        x = speech_like()
        raw, fin = write_wav(self.d / "raw.wav", x), write_wav(self.d / "fin.wav", x)
        self.assertTrue(errors(audio.voice_findings(fin, 1.15, raw=raw, takes=1), "voice_speed"))

    def test_stitched_takes_fail(self):  # SpaceX v1 / awareness intro: voice changes between lines
        p = write_wav(self.d / "v.wav", speech_like())
        self.assertTrue(errors(audio.voice_findings(p, 1.15, takes=6), "voice_takes"))
        self.assertEqual(errors(audio.voice_findings(p, 1.15, takes=6, long_form=True), "voice_takes"), [])

    def test_late_start_fails(self):
        p = write_wav(self.d / "v.wav", np.concatenate([np.zeros(int(0.8 * SR)), speech_like()]))
        self.assertTrue(errors(audio.voice_findings(p, 1.15, takes=1), "voice_gaps"))


class Music(Tmp):
    def mix(self, under_db):
        v = speech_like()
        vrms = np.sqrt((v[np.abs(v) > 0.01] ** 2).mean())
        m = noise_like(len(v), 20 * np.log10(vrms) - under_db)
        return write_wav(self.d / "v.wav", v), write_wav(self.d / "m.wav", m)

    def test_balanced_music_passes(self):
        v, m = self.mix(15)
        self.assertEqual(errors(audio.music_findings(v, m)), [])

    def test_music_drowning_voice_fails(self):  # "music must not dominate the voice"
        v, m = self.mix(3)
        self.assertTrue(errors(audio.music_findings(v, m)))

    def test_inaudible_music_fails(self):  # Jeep final: 29 dB under = not there on a phone
        v, m = self.mix(29)
        self.assertTrue(errors(audio.music_findings(v, m)))

    def test_missing_music_fails_unless_user_said_so(self):  # "where is the background music"
        v, _ = self.mix(15)
        self.assertTrue(errors(audio.music_findings(v, None)))
        self.assertEqual(errors(audio.music_findings(v, None, "Ramakanth: 'just remove the BG music'")), [])


class Sfx(unittest.TestCase):
    def test_two_alarms_fail(self):
        self.assertTrue(errors(audio.sfx_findings([{"t": 3, "name": "alarm"}, {"t": 30, "name": "siren"}], [])))

    def test_sound_on_every_cut_fails(self):
        cuts = [2.0 * i for i in range(1, 11)]
        self.assertTrue(errors(audio.sfx_findings([{"t": c, "name": "whoosh"} for c in cuts], cuts)))
        self.assertEqual(errors(audio.sfx_findings([{"t": cuts[0], "name": "hit"}, {"t": cuts[5], "name": "riser"}], cuts)), [])


# ---------------------------------------------------------------- script
GOOD = """కాలిఫోర్నియాలో ఒకతను తన 32 ఏళ్ల పాత Jeep ని మెకానిక్ దగ్గరికి కాకుండా AI దగ్గరికి తీసుకెళ్లాడు, ఆ AI కారు కంప్యూటర్‌నే hack చేసి Pollution Test పాస్ చేయించింది.
అమెరికాకు చెందిన Muhammad Zulali తన 1994 Jeep Cherokee తో చాలా రోజులుగా ఇబ్బంది పడుతున్నాడు, ఎందుకంటే అది Pollution Test లో పదేపదే ఫెయిల్ అవుతోంది.
ఒక్కోసారి మళ్లీ టెస్ట్ చేయించుకోవాలంటే దాదాపు 100 డాలర్లు ఖర్చవుతోంది, కానీ ఏ scanner కూడా ఆ పాత కారుతో మాట్లాడలేకపోయింది.
అందుకే ఆయన ఈ పనిని Claude Code కి అప్పగించాడు, అది పాత protocol ని గుర్తుపట్టి మూడు డాలర్ల Arduino ని translator గా మార్చింది."""
FACTS = """32 year old 1994 Jeep Cherokee passed the smog test | https://www.tomshardware.com/x
retest costs about 100 dollars | https://www.motorbiscuit.com/y
"""


class Script(Tmp):
    def files(self, script, facts=FACTS):
        s, f = self.d / "script.txt", self.d / "facts.txt"
        s.write_text(script, encoding="utf-8"); f.write_text(facts, encoding="utf-8")
        return s, f

    def test_good_script_passes(self):
        s, f = self.files(GOOD)
        self.assertEqual(errors(script_lint.script_findings(s, f, ["AI", "hack"])), [])

    def test_baby_talk_fails(self):  # Jeep v1
        s, f = self.files("32 ఏళ్ల పాత Jeep. మెకానిక్ ఫెయిల్. కానీ AI. బ్రెయిన్ హ్యాక్! కారు మాట్లాడింది. టెస్ట్ పాస్. వావ్!")
        self.assertTrue(errors(script_lint.script_findings(s, f, ["AI"]), "script_style"))

    def test_clock_time_fails(self):  # "రాత్రి 1:30 కి" was "completely unnecessary"
        s, f = self.files(GOOD + "\nఅలా రాత్రి 1:30 కి ఆ Jeep మొదటిసారి తన డేటాని బయటపెట్టింది, అది చూసి అతను ఆశ్చర్యపోయాడు.")
        self.assertTrue(errors(script_lint.script_findings(s, f, ["AI"]), "script_detail"))
        s, f = self.files(GOOD + "\nఅలా రాత్రి ఒకటిన్నరకి ఆ Jeep మొదటిసారి తన డేటాని బయటపెట్టింది, అది చూసి అతను ఆశ్చర్యపోయాడు.")
        self.assertTrue(errors(script_lint.script_findings(s, f, ["AI"]), "script_detail"))

    def test_hook_without_payoff_fails(self):
        s, f = self.files("\n".join(GOOD.splitlines()[1:]))
        self.assertTrue(errors(script_lint.script_findings(s, f, ["hack", "పాస్"]), "script_hook"))

    def test_unsourced_number_fails(self):  # made-up claims
        s, f = self.files(GOOD + "\nఇప్పటికే 5000 మంది ఇదే పద్ధతిలో తమ పాత కార్లను బాగు చేసుకున్నారని అంటున్నారు, ఇది ఇంకా పెద్ద ట్రెండ్ అవుతోంది.")
        self.assertTrue(errors(script_lint.script_findings(s, f, ["AI"]), "script_facts"))

    def test_fact_without_url_fails(self):
        s, f = self.files(GOOD, FACTS + "mechanic failed to fix it\n")
        self.assertTrue(errors(script_lint.script_findings(s, f, ["AI"]), "script_facts"))


# ---------------------------------------------------------------- frames
def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


class Frames(Tmp):
    def test_good_video_passes(self):
        v = self.d / "good.mp4"
        ffmpeg("-f", "lavfi", "-i", "testsrc2=s=270x480:r=30:d=6", "-vf", "eq=brightness=0.08", "-pix_fmt", "yuv420p", str(v))
        self.assertEqual(errors(frames.frame_findings(v)), [])

    def test_dark_first_frame_fails(self):  # SpaceX: 55 % swiped away in 3 s
        v = self.d / "dark.mp4"
        ffmpeg("-f", "lavfi", "-i", "color=c=black:s=270x480:r=30:d=0.6", "-f", "lavfi", "-i", "testsrc2=s=270x480:r=30:d=5",
               "-filter_complex", "[0][1]concat=n=2:v=1[v]", "-map", "[v]", "-pix_fmt", "yuv420p", str(v))
        self.assertTrue(errors(frames.frame_findings(v), "hook"))

    def test_plain_slides_fail(self):  # AI singularity: "plain, no images, boring"
        v = self.d / "plain.mp4"
        ffmpeg("-f", "lavfi", "-i", "testsrc2=s=270x480:r=30:d=1.5", "-f", "lavfi", "-i", "color=c=0x2a4bd7:s=270x480:r=30:d=4",
               "-filter_complex", "[1]drawbox=x=40:y=200:w=190:h=60:color=white@1:t=fill[t];[0][t]concat=n=2:v=1[v]",
               "-map", "[v]", "-pix_fmt", "yuv420p", str(v))
        self.assertTrue(errors(frames.frame_findings(v), "plain_frames"))


# ---------------------------------------------------------------- publish text
class Publish(unittest.TestCase):
    def test_missing_tags_fails(self):  # Jeep: "tags?"
        ex = (ROOT / "examples/title_and_description_ai_singularity.txt").read_text(encoding="utf-8")
        no_tags = ex.split("\nTAGS")[0]
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "t.txt"
            p.write_text(no_tags, encoding="utf-8")
            e, _ = check_publish_text.check(p, ["AI Singularity", "Elon Musk", "Sam Altman"])
            self.assertTrue(any("P5 tags" in x for x in e))
            p.write_text(ex, encoding="utf-8")
            e, _ = check_publish_text.check(p, ["AI Singularity", "Elon Musk", "Sam Altman"])
            self.assertEqual(e, [])


# ---------------------------------------------------------------- voice provenance (Musk UHI, 20 Dec 2026)
def write_provenance(d: Path, v, n=3, mismatches=()):
    """Lines cut from one take, as voice_prep writes them, plus a clean (or not) asr_check report."""
    import hashlib
    (d / "lines").mkdir(exist_ok=True)
    write_wav(d / "take.wav", v)
    take_sha = hashlib.sha256((d / "take.wav").read_bytes()).hexdigest()
    qa = []
    for i, part in enumerate(np.array_split(v, n)):
        write_wav(d / "lines" / f"seg{i:02d}.wav", part)
        qa.append({"i": i, "sha256": hashlib.sha256((d / "lines" / f"seg{i:02d}.wav").read_bytes()).hexdigest()})
    (d / "lines" / "qa_voice.json").write_text(json.dumps({"lines": qa, "takes": [{"file": "take.wav", "sha256": take_sha}]}))
    (d / "asr_report.json").write_text(json.dumps({"takes": [{"sha256": take_sha, "mismatches": list(mismatches)}]}))


class Provenance(Tmp):
    def test_one_clean_take_passes(self):
        write_provenance(self.d, speech_like(n_lines=3))
        F = audio.provenance_findings(self.d / "lines", self.d / "lines" / "qa_voice.json", self.d / "asr_report.json")
        self.assertEqual(errors(F, "voice"), [])

    def test_spliced_retake_fails(self):  # "after 0:53 voice is different from the previous"
        write_provenance(self.d, speech_like(n_lines=3))
        write_wav(self.d / "lines" / "seg02.wav", speech_like(n_lines=1, seed=7))  # a line from another TTS call
        F = audio.provenance_findings(self.d / "lines", self.d / "lines" / "qa_voice.json", self.d / "asr_report.json")
        self.assertTrue(errors(F, "voice_provenance"))

    def test_misread_word_fails_and_missing_report_fails(self):  # anukintunna for అనుకుంటున్న
        write_provenance(self.d, speech_like(n_lines=3), mismatches=[{"expected": "అనుకుంటున్న", "heard": "అనుకింటున్న"}])
        F = audio.provenance_findings(self.d / "lines", self.d / "lines" / "qa_voice.json", self.d / "asr_report.json")
        self.assertTrue(errors(F, "voice_words"))
        F = audio.provenance_findings(self.d / "lines", self.d / "lines" / "qa_voice.json", None)
        self.assertTrue(errors(F, "voice_words"))

    def test_missing_provenance_fails(self):
        self.assertTrue(errors(audio.provenance_findings(None, None, None), "voice_provenance"))


# ---------------------------------------------------------------- end to end
class EndToEnd(Tmp):
    def build(self):
        d = self.d
        v = speech_like(n_lines=4)
        write_wav(d / "voice.wav", v)
        vr = np.sqrt((v[np.abs(v) > 0.01] ** 2).mean())
        write_wav(d / "music.wav", noise_like(len(v), 20 * np.log10(vr) - 15))
        ffmpeg("-f", "lavfi", "-i", "testsrc2=s=270x480:r=30:d=6", "-vf", "eq=brightness=0.08", "-pix_fmt", "yuv420p", str(d / "final.mp4"))
        (d / "script.txt").write_text(GOOD, encoding="utf-8")
        (d / "facts.txt").write_text(FACTS, encoding="utf-8")
        shutil.copy(ROOT / "examples/title_and_description_ai_singularity.txt", d / "td.txt")
        car().save(d / "jeep_full.png")
        tight(car()).save(d / "jeep.png")
        shutil.copy(ROOT / "assets/maps/india_official.json", d / "india.json")
        write_provenance(d, v)
        m = {"name": "t", "format": "short", "video": "final.mp4",
             "voice": {"final": "voice.wav", "speed": 1.15, "takes": 1,
                       "lines_dir": "lines", "qa": "lines/qa_voice.json", "asr": "asr_report.json"},
             "music": {"stem": "music.wav"}, "sfx": {"cues": [{"t": 0.0, "name": "hit"}]},
             "script": {"file": "script.txt", "facts": "facts.txt", "payoff_keywords": ["AI"]},
             "publish": {"file": "td.txt", "keywords": ["AI Singularity", "Elon Musk", "Sam Altman"]},
             "originality": {"voice": "charon", "voice_ok": "Ramakanth, 1 Jan 2027: 'use Charon for this one'", "structure": "comparison",
                             "own_view": GOOD.strip().splitlines()[0], "own_view_source": "Ramakanth, 1 Jan 2027: 'I think so too'",
                             "guide": "docs/EDITING_GUIDE_jeep_ai.md"},
             "maps": [{"file": "india.json", "overlays": [[78.4, 17.4]]}],
             "images": [{"file": "jeep.png", "full": "jeep_full.png", "kind": "object", "shots": ["s01"]}],
             "shots": [{"id": "s01", "line": "AI ఒక పాత జీప్ కంప్యూటర్‌ని హ్యాక్ చేసింది.", "style": "pro_cutout_stage"},
                       {"id": "s02", "line": "కాలిఫోర్నియాలో ఒకతను తన జీప్‌ని ఫిక్స్ చేయలేకపోయాడు.", "style": "pro_map"}]}
        (d / "delivery.json").write_text(json.dumps(m), encoding="utf-8")
        return m

    def test_good_delivery_passes_and_bad_one_fails(self):
        m = self.build()
        F, _ = final_gate.run(self.d / "delivery.json")
        self.assertEqual([str(f) for f in errors(F)], [])
        m["voice"]["speed"] = 1.0
        m["music"] = {}
        (self.d / "delivery.json").write_text(json.dumps(m), encoding="utf-8")
        F, _ = final_gate.run(self.d / "delivery.json")
        self.assertTrue(errors(F, "voice_speed") and errors(F, "music"))

    def test_shots_required_and_style_checked(self):  # "if it is part of the script then that style should be used"
        m = self.build()
        del m["shots"]
        (self.d / "delivery.json").write_text(json.dumps(m), encoding="utf-8")
        F, _ = final_gate.run(self.d / "delivery.json")
        self.assertTrue(errors(F, "style_map"))
        m = self.build()
        m["shots"][1]["style"] = "pro_fullbleed"  # a place line without a map
        (self.d / "delivery.json").write_text(json.dumps(m), encoding="utf-8")
        F, _ = final_gate.run(self.d / "delivery.json")
        self.assertTrue(errors(F, "style_map"))

    def test_override_needs_users_words(self):
        m = self.build()
        m["music"] = {}
        m["overrides"] = {"music": "skip it"}
        (self.d / "delivery.json").write_text(json.dumps(m), encoding="utf-8")
        F, _ = final_gate.run(self.d / "delivery.json")
        self.assertTrue(errors(F, "overrides"))
        m["overrides"] = {"music": "Ramakanth: 'just remove the BG music i will find it my self'"}
        (self.d / "delivery.json").write_text(json.dumps(m), encoding="utf-8")
        F, _ = final_gate.run(self.d / "delivery.json")
        self.assertEqual([str(f) for f in errors(F)], [])


if __name__ == "__main__":
    unittest.main()
