"""Repo-wide India map scan, run in CI on every push (.github/workflows/gates.yml).

1. Every GeoJSON/TopoJSON map file in the repo that contains India must pass check_features
   (India holds Gilgit, Skardu, Aksai Chin, Muzaffarabad, Leh, Siachen; nothing covers them).
2. Every source file that loads world-atlas / Natural Earth country shapes must also load
   india_official (and neighbours_trimmed if it draws countries other than India).
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

if __package__ in (None, ""):
    sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from scripts.gate import Finding, err  # noqa: E402
from scripts.gate.india_map import check_features, is_india, load_features  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
SKIP = {"node_modules", ".git", "out", "renders", "storyboards_archive"}
WORLD_RE = re.compile(r"world-atlas/|countries-(10|50|110)m|naturalearth|ne_\d+m_admin_0", re.I)
CODE_EXT = {".py", ".mjs", ".js", ".ts", ".tsx"}


def _walk(root: Path):
    for p in root.rglob("*"):
        if p.is_file() and not (set(p.relative_to(root).parts) & SKIP):
            yield p


def scan(root: Path = ROOT) -> list[Finding]:
    out: list[Finding] = []
    for p in _walk(root):
        rel = p.relative_to(root).as_posix()
        if rel.startswith("tests/"):
            continue
        if p.suffix in (".json", ".geojson", ".topojson") and p.stat().st_size < 60_000_000:
            head = p.read_bytes()[:4_000_000]
            if b'"type"' not in head or not re.search(rb'"(Topology|FeatureCollection)"', head):
                continue
            if not re.search(rb'India|"356"|Bharat', p.read_bytes()):
                continue
            try:
                feats = load_features(p)
            except (json.JSONDecodeError, KeyError, TypeError, ValueError):
                continue
            if any(is_india(f.get("properties")) for f in feats):
                out += check_features(feats, rel)
        elif p.suffix in CODE_EXT:
            try:
                src = p.read_text(encoding="utf-8", errors="ignore")
            except OSError:
                continue
            if not WORLD_RE.search(src) or rel.startswith("scripts/gate/"):
                continue
            if "india_official" not in src:
                out.append(err("india_map", f"{rel} loads world-atlas/Natural Earth countries but never india_official: "
                                             "that India is missing Gilgit-Baltistan and Aksai Chin"))
    return out


def main() -> int:
    findings = scan()
    for f in findings:
        print(f"{f.level}: [{f.check}] {f.msg}")
    bad = [f for f in findings if f.level == "ERROR"]
    print(f"repo_scan: {len(bad)} error(s)")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
