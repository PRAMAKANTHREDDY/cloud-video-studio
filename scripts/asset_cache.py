#!/usr/bin/env python3
"""Shared asset cache: reuse cut-outs, TTS takes and downloaded media ACROSS videos.

A cut-out of the same photo, a TTS take of the same script with the same voice settings, or the
same footage trim is made once and copied from here next time, instead of calling rembg, Gemini
or yt-dlp again. Files are keyed by the content that made them, so a changed input is a miss.

    python scripts/asset_cache.py stats        # size per kind
    python scripts/asset_cache.py clear [kind] # delete the cache (or one kind: cutout / tts / media)

Location: $CVS_CACHE_DIR, default ~/.cvs_cache (outside the repo, so it outlives every video folder).
Turn a kind off for one run with CVS_CACHE_OFF=tts,media (render_local.py does this for
--fresh-voice / --fresh-media), or everything with CVS_CACHE_OFF=all.
"""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import sys
from pathlib import Path
from typing import Any


def root() -> Path:
    return Path(os.environ.get("CVS_CACHE_DIR") or Path.home() / ".cvs_cache")


def enabled(kind: str) -> bool:
    off = {k.strip() for k in os.environ.get("CVS_CACHE_OFF", "").split(",") if k.strip()}
    return not ({"all", kind} & off)


def file_sha(p: Path) -> str:
    h = hashlib.sha256()
    with Path(p).open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def key(*parts: Any) -> str:
    return hashlib.sha256(json.dumps(parts, sort_keys=True, ensure_ascii=False, default=str).encode("utf-8")).hexdigest()[:32]


def _dir(kind: str, k: str) -> Path:
    return root() / kind / k[:2] / k


def get(kind: str, k: str) -> tuple[list[Path], dict] | None:
    """Returns (files, info) when cached and complete, else None."""
    if not enabled(kind):
        return None
    d = _dir(kind, k)
    meta = d / "_info.json"
    if not meta.exists():
        return None
    try:
        info = json.loads(meta.read_text(encoding="utf-8"))
        files = [d / n for n in info.get("_files", [])]
    except (ValueError, OSError):
        return None
    if not files or not all(f.exists() and f.stat().st_size > 0 for f in files):
        return None
    return files, info


def put(kind: str, k: str, files: list[Path], info: dict | None = None) -> None:
    """Stores copies of files (best effort: a full disk or a locked file never breaks a render)."""
    if not enabled(kind):
        return
    try:
        d = _dir(kind, k)
        tmp = d.with_name(d.name + ".tmp")
        shutil.rmtree(tmp, ignore_errors=True)
        tmp.mkdir(parents=True, exist_ok=True)
        names = []
        for i, f in enumerate(files):
            n = f"{i:02d}_{Path(f).name}"
            shutil.copy2(f, tmp / n)
            names.append(n)
        (tmp / "_info.json").write_text(json.dumps({**(info or {}), "_files": names}, ensure_ascii=False, indent=1), encoding="utf-8")
        shutil.rmtree(d, ignore_errors=True)
        tmp.rename(d)
    except OSError as exc:
        print(f"[asset-cache] could not store {kind}: {exc}", flush=True)


def restore(kind: str, k: str, dest: Path) -> dict | None:
    """Single-file helper: copies the cached file to dest; returns its info or None on a miss."""
    hit = get(kind, k)
    if not hit:
        return None
    files, info = hit
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(files[0], dest)
    return info


def main(argv: list[str]) -> int:
    cmd = argv[0] if argv else "stats"
    if cmd == "stats":
        if not root().exists():
            print(f"{root()}: empty")
            return 0
        for kd in sorted(p for p in root().iterdir() if p.is_dir()):
            items = [p for p in kd.glob("*/*") if p.is_dir()]
            size = sum(f.stat().st_size for f in kd.rglob("*") if f.is_file())
            print(f"{kd.name:8s} {len(items):5d} item(s) {size / 1e6:9.1f} MB")
        return 0
    if cmd == "clear":
        target = root() / argv[1] if len(argv) > 1 else root()
        shutil.rmtree(target, ignore_errors=True)
        print(f"cleared {target}")
        return 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
