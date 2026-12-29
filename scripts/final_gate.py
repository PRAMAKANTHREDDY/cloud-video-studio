#!/usr/bin/env python3
"""FINAL GATE: the one check every video must pass before it is shown to Ramakanth as a final.

    python3 scripts/final_gate.py videos/<name>/delivery.json

It checks the FINISHED files, not the storyboard, so it applies however the video was built
(Remotion storyboard, cinematic-film skill, kaz-documentary-2, a one-off ffmpeg script, Blender ...).
Exit code 0 = pass and writes QA_PASS.json next to the video (with the video's sha256); exit 1 = fail
and writes QA_FAIL.json. A video without a matching QA_PASS.json is not a final.

Checks (each one is a mistake that reached Ramakanth more than once, see docs/FINAL_GATE.md):
  india_map     India drawn from the official boundary, nothing drawn over J&K / Ladakh
  cutout        every cut-out complete (no missing head / shoulder / half a car), no holes
  repeat        the same picture in at most one shot (plus a loop-back ending)
  voice_*       no gaps between lines, 1.15x speed applied, one TTS take, no voice change; every line file hashed
                to ONE take (voice.lines_dir + voice.qa) and the take word-checked (voice.asr, tools/asr_check.py)
  music         music present, 10-22 dB under the voice while he speaks
  sfx           sound only on key beats, at most one alarm
  script_*      full sentences (no baby talk), no clock-time trivia, payoff in line 1, every number sourced
  hook / glitch / plain_frames   bright first frame, no black / fade frames, no broken or plain slides
  publish       one title, one description, hashtags AND tags (check_publish_text.py)
  style_map     every shot uses its line's best style or a listed fallback (scripts/style_map.py,
                docs/STYLE_MAP.md); shot 1 is a hook style; illustrated styles <= 20 %, never two in a row
  originality_* his own voice, a structure unlike the last three, his own view, proof files (docs/ORIGINALITY_RULES.md)
  monetization  Green-$ ad-suitability, reused-content limits, watermark/logo scan, BGM copyright,
                dangerous-tech policy, and YouTube Altered/Synthetic AI disclosure (gate/monetization.py)

delivery.json (paths relative to the file):
{
  "name": "jeep_ai", "format": "short",                      # or "long" (chapters may be separate takes)
  "video": "jeep_ai_final.mp4",
  "voice": {"final": "voice_final.wav", "raw": "voice_take.wav", "speed": 1.15, "takes": 1,
            "allowed_pauses": [[23.1, 23.6]]},               # deliberate beats only
  "music": {"stem": "music_ducked.wav"},                     # or {"none_reason": "Ramakanth adds music himself (13 Dec, 'just remove the BG music')"}
  "sfx": {"cues": [{"t": 0.0, "name": "hit"}, {"t": 24.0, "name": "riser"}]},
  "script": {"file": "script.txt", "facts": "facts.txt", "payoff_keywords": ["AI", "hack"], "allow": []},
  "publish": {"file": "title_and_description.txt", "keywords": ["Claude Code", "Jeep Cherokee"]},
  "language": "te",                                          # or "en"
  "originality": {"voice": "own", "recording": "...", "structure": "mystery",   # docs/ORIGINALITY_RULES.md
                  "own_view": "<line in script.txt>", "own_view_source": "Ramakanth, <date>: '<his words>'"},
  "shots": "shots.json",                                     # [{id, line, style, durationSec}] in order (make_video writes it)
  "maps": [{"file": "map_india.json", "overlays": [[78.4, 17.4]]}],
  "images": [{"file": "cutouts/jeep_side.png", "full": "cutouts/jeep_side_full.png",  # rembg output on the photo canvas
              "kind": "object", "shots": ["s01"], "loop_end": false}],
  "overrides": {"music": "Ramakanth: 'just remove the BG music, I will find it myself' (13 Dec 04:55)"}
}
An override turns that check's errors into warnings; it must quote Ramakanth's own words.

Preview first (saves a whole preview round): python3 scripts/final_gate.py videos/<name>/delivery.json --preview <preview.mp4>
runs every check above on the preview render and writes QA_PREVIEW.json (never QA_PASS.json).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gate import Finding, err, info, warn  # noqa: E402
from gate import audio, images, india_map, monetization, originality, script_lint  # noqa: E402
import style_map  # noqa: E402
import check_publish_text  # noqa: E402


def sha256(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def detect_cuts(video: Path) -> list[float]:
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(video), "-an", "-vf", "select='gt(scene,0.32)',showinfo",
                        "-f", "null", "-"], capture_output=True, text=True)
    return [float(t) for t in re.findall(r"pts_time:([\d.]+)", r.stderr)]


def run(manifest_path: Path, skip_video: bool = False) -> tuple[list[Finding], dict]:
    base = manifest_path.parent
    m = json.loads(manifest_path.read_text(encoding="utf-8"))
    P = lambda rel: (base / rel) if rel else None  # noqa: E731
    F: list[Finding] = []
    long_form = m.get("format") == "long"

    video = P(m.get("video"))
    if not video or not video.exists():
        F.append(err("video", f"video not found: {m.get('video')}"))
    elif not skip_video:
        from gate import frames
        F += frames.frame_findings(video)

    v = m.get("voice") or {}
    if not v.get("final"):
        F.append(err("voice", "voice.final (the voice stem as it is in the mix) is missing"))
    else:
        # his own recording: his natural pace, and he may record it in parts
        own = (m.get("originality") or {}).get("voice") == "own"
        F += audio.voice_findings(P(v["final"]), v.get("speed"), P(v.get("raw")), v.get("allowed_pauses", []),
                                  min_speed=1.0 if own else 1.15, takes=v.get("takes"), long_form=long_form or own)
        F += audio.provenance_findings(P(v.get("lines_dir")), P(v.get("qa")), P(v.get("asr")), v.get("asr_allow"),
                                       max_takes=99 if own else 1)

    mu = m.get("music") or {}
    F += audio.music_findings(P(v.get("final")) if v.get("final") else None, P(mu.get("stem")), mu.get("none_reason", ""))

    sfx = m.get("sfx")
    if sfx is None:
        F.append(err("sfx", "sfx.cues missing: list every sound effect in the mix as {t, name} (empty list if none)"))
    else:
        cues = sfx.get("cues", [])
        if isinstance(cues, str):
            cues = json.loads(P(cues).read_text(encoding="utf-8"))
        cuts = m.get("cuts") or (detect_cuts(video) if video and video.exists() and not skip_video else [])
        F += audio.sfx_findings(cues, cuts)

    s = m.get("script") or {}
    if not s.get("file"):
        F.append(err("script", "script.file missing"))
    else:
        F += script_lint.script_findings(P(s["file"]), P(s.get("facts")), s.get("payoff_keywords", []), s.get("allow", []))

    pub = m.get("publish") or {}
    if not pub.get("file"):
        F.append(err("publish", "publish.file (title_and_description.txt) missing"))
    else:
        errors, warnings = check_publish_text.check(P(pub["file"]), pub.get("keywords", []),
                                                    language=originality.language(m), old=originality.exempt(m.get("name")))
        F += [err("publish", e) for e in errors] + [warn("publish", w) for w in warnings]

    shots = m.get("shots")
    if isinstance(shots, str):
        sp = P(shots)
        shots = json.loads(sp.read_text(encoding="utf-8")) if sp.exists() else None
        if shots is None:
            F.append(err("style_map", f"shots file not found: {m.get('shots')}"))
    if shots is not None or "shots" not in m:
        F += style_map.shot_findings(shots or [], long_form=long_form)

    for entry in m.get("maps", []):
        F += india_map.check_map_entry(entry, base)

    ims = m.get("images", [])
    for im in ims:
        p = P(im["file"])
        if not p.exists():
            F.append(err("images", f"image not found: {im['file']}"))
        elif im.get("kind") in ("person", "object"):
            F += images.cutout_findings(p, im["kind"], P(im.get("full")))
    F += images.repeat_findings(ims, base)
    F += monetization.delivery_findings(m, base, skip_video=skip_video)
    F += originality.findings(m, base)

    # overrides: only with Ramakanth's own words
    for chk, reason in (m.get("overrides") or {}).items():
        if not re.search(r"Ramakanth|user said|'.+'|\".+\"", str(reason)):
            F.append(err("overrides", f"override for '{chk}' must quote Ramakanth's own message"))
            continue
        for f in F:
            if f.level == "ERROR" and (f.check == chk or f.check.startswith(chk + "_")):
                f.level, f.msg = "WARN", f"(overridden: {reason}) {f.msg}"
    return F, m


def preview_gate(mp: Path, preview: Path) -> int:
    """The final gate on a preview render: same checks, so the final render only has to repeat a pass."""
    m = json.loads(mp.read_text(encoding="utf-8"))
    tmp = mp.with_name("_delivery.preview.json")
    try:
        rel = preview.resolve().relative_to(mp.parent.resolve()).as_posix()
    except ValueError:
        rel = str(preview.resolve())
    tmp.write_text(json.dumps({**m, "video": rel}, ensure_ascii=False), encoding="utf-8")
    try:
        F, _ = run(tmp)
    finally:
        tmp.unlink(missing_ok=True)
    errors = [f for f in F if f.level == "ERROR"]
    for f in sorted(F, key=lambda f: {"ERROR": 0, "WARN": 1, "INFO": 2}[f.level]):
        print(f)
    report = {"manifest": str(mp), "preview": str(preview), "time": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
              "errors": [str(f) for f in errors], "warnings": [str(f) for f in F if f.level == "WARN"]}
    (mp.parent / "QA_PREVIEW.json").write_text(json.dumps(report, indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"\nPREVIEW GATE {'FAILED' if errors else 'passed'}: {len(errors)} error(s). "
          + ("Fix them before showing the preview." if errors else
             "Show the preview. After 'go', render the final and run the gate again without --preview (QA_PASS.json)."))
    return 1 if errors else 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("manifest")
    ap.add_argument("--skip-video", action="store_true", help="pre-render run: check script, voice, music, images, maps, publish only")
    ap.add_argument("--preview", default="", metavar="MP4",
                    help="run EVERY check (frames, audio dB, repeats, sfx, title file ...) on this preview MP4 before it is "
                         "shown, so problems are fixed in the first preview round, not after the final render. "
                         "Writes QA_PREVIEW.json, never QA_PASS.json")
    a = ap.parse_args()
    mp = Path(a.manifest)
    if a.preview:
        return preview_gate(mp, Path(a.preview))
    F, m = run(mp, a.skip_video)
    errors = [f for f in F if f.level == "ERROR"]
    for f in sorted(F, key=lambda f: {"ERROR": 0, "WARN": 1, "INFO": 2}[f.level]):
        print(f)
    video = mp.parent / m.get("video", "")
    report = {"manifest": str(mp), "time": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "skip_video": a.skip_video,
              "errors": [str(f) for f in errors], "warnings": [str(f) for f in F if f.level == "WARN"]}
    for stale in ("QA_PASS.json", "QA_FAIL.json"):
        (mp.parent / stale).unlink(missing_ok=True)
    if errors or a.skip_video:
        name = "QA_FAIL.json" if errors else "QA_PRECHECK.json"
        (mp.parent / name).write_text(json.dumps(report, indent=1, ensure_ascii=False), encoding="utf-8")
        print(f"\nFINAL GATE {'FAILED' if errors else 'pre-check passed'}: {len(errors)} error(s). "
              f"{'Fix them before showing anything to Ramakanth.' if errors else 'Render, then run again without --skip-video.'}")
        return 1 if errors else 0
    report["video_sha256"] = sha256(video)
    (mp.parent / "QA_PASS.json").write_text(json.dumps(report, indent=1, ensure_ascii=False), encoding="utf-8")
    sb_path = mp.parent / (m.get("storyboard") or "storyboard.json")
    sb_dict = json.loads(sb_path.read_text(encoding="utf-8")) if sb_path.exists() else None
    checklist_md = monetization.yt_studio_checklist(sb=sb_dict, manifest=m, findings=F)
    (mp.parent / "yt_studio_checklist.md").write_text(checklist_md, encoding="utf-8")
    pub = mp.parent / str((m.get("publish") or {}).get("file") or "")
    if pub.is_file():
        originality.record(m, " ".join(check_publish_text.split_sections(pub.read_text(encoding="utf-8").splitlines(), [])[0]))
    print(f"\nFINAL GATE PASSED. QA_PASS.json + yt_studio_checklist.md written for {video.name} (sha256 {report['video_sha256'][:12]}).")
    print("\n" + checklist_md)
    return 0


if __name__ == "__main__":
    sys.exit(main())
