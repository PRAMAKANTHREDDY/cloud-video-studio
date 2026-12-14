#!/usr/bin/env python3
"""Standalone CLI to run YouTube Demonetization & Ad-Suitability checks on any target:

  - a raw Telugu/English script (`.txt` / segments `.json`)
  - a `storyboard.json`
  - a `title_and_description.txt`
  - a `delivery.json` manifest
  - a rendered `.mp4` video file

Usage:
    python scripts/monetization_check.py scripts_in/my_script.txt
    python scripts/monetization_check.py videos/my_short/storyboard.json
    python scripts/monetization_check.py videos/my_short/delivery.json

Exits 1 on any ERROR (or on WARN when `--strict` is passed).
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import check_publish_text  # noqa: E402
from gate import Finding, err, warn  # noqa: E402
from gate import monetization  # noqa: E402


def check_target(target: Path) -> list[Finding]:
    if not target.exists():
        return [err("monetization", f"file not found: {target}")]

    suf = target.suffix.lower()
    if suf in (".mp4", ".mov", ".mkv", ".webm"):
        return monetization.corner_watermark_findings(target)

    if suf == ".json":
        data = json.loads(target.read_text(encoding="utf-8"))
        if isinstance(data, dict):
            if "scenes" in data and "meta" in data:
                return monetization.check_storyboard_dict(data)
            if "video" in data and ("voice" in data or "script" in data):
                return monetization.delivery_findings(data, target.parent)
            if "segments" in data or "lines" in data or "script" in data:
                return monetization.check_script_file(target)

    txt = target.read_text(encoding="utf-8-sig")
    if "TITLE" in txt and "DESCRIPTION" in txt:
        lines = txt.splitlines()
        errs: list[str] = []
        title, desc = check_publish_text.split_sections(lines, errs)
        tags = check_publish_text.split_tags(lines)
        m_err, m_warn = monetization.check_publish_lines(title, desc, tags)
        return [err("monetization_publish", e) for e in m_err] + [warn("monetization_publish", w) for w in m_warn]

    return monetization.check_script_text(txt)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("targets", nargs="+", help="script.txt, storyboard.json, title_and_description.txt, delivery.json, or video.mp4")
    ap.add_argument("--strict", action="store_true", help="treat monetization warnings (Yellow-$ risks) as exit-1 errors")
    ap.add_argument("--checklist", action="store_true", help="print the video-specific YouTube Studio upload settings checklist")
    args = ap.parse_args()

    all_findings: list[Finding] = []
    last_sb = None
    last_manifest = None
    for raw in args.targets:
        p = Path(raw)
        if p.exists() and p.suffix.lower() == ".json":
            try:
                d = json.loads(p.read_text(encoding="utf-8"))
                if isinstance(d, dict) and "scenes" in d and "meta" in d:
                    last_sb = d
                elif isinstance(d, dict) and "video" in d:
                    last_manifest = d
            except Exception:
                pass
        findings = check_target(p)
        print(f"=== {p} ===")
        if not findings:
            print("  [OK] No demonetization or Yellow-$ risks found.")
        for f in findings:
            print(f"  {f}")
        all_findings.extend(findings)

    if args.checklist or last_sb is not None or last_manifest is not None:
        print("\n" + monetization.yt_studio_checklist(sb=last_sb, manifest=last_manifest, findings=all_findings))

    errors = [f for f in all_findings if f.level == "ERROR"]
    warnings = [f for f in all_findings if f.level == "WARN"]
    if errors or (args.strict and warnings):
        print(f"\nMONETIZATION GATE FAILED: {len(errors)} error(s), {len(warnings)} warning(s).")
        return 1
    print(f"\nMONETIZATION GATE PASSED ({len(warnings)} warning(s)).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
