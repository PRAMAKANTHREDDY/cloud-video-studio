#!/usr/bin/env python3
"""
Puts a source credit on screen for every scene that uses fetched media, and writes a credits
list for the YouTube description.

- Scenes that use material marked usage="fair_use" (YouTube, news sites, screenshots) ALWAYS get
  an on-screen credit ("Source: <channel/site>"). This is part of the fair-use safeguards.
- Licensed media (Pexels, Pixabay, Wikimedia, Openverse, Archive) gets an on-screen credit only
  when the license asks for attribution (CC BY / BY-SA), otherwise it is listed in credits.txt.

Usage:
  python3 scripts/apply_credits.py --storyboard out/storyboard.resolved.json \
      --manifest out/media_manifest.json --credits-out out/credits.txt
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any


def walk_paths(value: Any, found: set[str]) -> None:
    if isinstance(value, str):
        found.add(value.strip().replace("\\", "/"))
    elif isinstance(value, list):
        for v in value:
            walk_paths(v, found)
    elif isinstance(value, dict):
        for v in value.values():
            walk_paths(v, found)


def latin_only(text: str) -> str:
    """Drop CJK and other non-Latin characters (the burned-in font can't draw them)."""
    import re
    out = "".join(ch for ch in text if ord(ch) < 0x0250 or ch in "–—’")
    return re.sub(r"\s{2,}", " ", out).strip(" -|/·")


def short_credit(e: dict[str, Any], on_screen: bool = False) -> str:
    who = str(e.get("credit") or "").strip()
    prov = str(e.get("provider") or "").strip()
    try:  # repair cp1252 mojibake from older manifests
        who = who.encode("cp1252").decode("utf-8")
    except (UnicodeEncodeError, UnicodeDecodeError):
        pass
    if on_screen:
        who = latin_only(who)
    nice = {"yt-dlp": "YouTube", "youtube": "YouTube", "pexels": "Pexels", "pixabay": "Pixabay", "wikimedia": "Wikimedia Commons", "openverse": "Openverse", "archive": "Internet Archive", "wikipedia": "Wikipedia"}.get(prov.lower(), prov)
    if who and nice and nice.lower() not in who.lower():
        return f"{who[:40]} / {nice}"
    return (who or nice)[:48]


def needs_onscreen(e: dict[str, Any]) -> bool:
    if e.get("usage") == "fair_use":
        return True
    lic = str(e.get("license") or "").upper()
    return "BY" in lic and "CC0" not in lic


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--storyboard", required=True)
    ap.add_argument("--manifest", required=True)
    ap.add_argument("--credits-out", default="out/credits.txt")
    args = ap.parse_args()

    sb_path = Path(args.storyboard)
    sb = json.loads(sb_path.read_text(encoding="utf-8"))
    mpath = Path(args.manifest)
    items = json.loads(mpath.read_text(encoding="utf-8")).get("items", []) if mpath.exists() else []
    by_out = {str(e.get("out", "")).replace("\\", "/"): e for e in items if e.get("status") != "failed"}

    # Optional media that failed to download (e.g. YouTube blocked the runner) -> swap in its fallback
    media = (sb.get("meta") or {}).get("media") or []
    failed = {str(e.get("out", "")).replace("\\", "/") for e in items if e.get("status") == "failed"}
    def usable(cand: str, expect: str = "") -> bool:
        """A fallback must exist, must not itself have failed, footage must be free of baked-in text,
        and it must show the same subject as the item it replaces (no random jet for a robot wolf)."""
        cand = cand.replace("\\", "/")
        if cand in failed or not Path(cand).exists():
            return False
        if expect and not cand.startswith("assets/images/"):
            try:
                import sys as _s
                _s.path.insert(0, str(Path(__file__).resolve().parent))
                from media_guard import vision_check
                vc = vision_check(Path(cand), expect)
                if vc is not None and not vc["ok"]:
                    print(f"[credits] fallback {cand} skipped: does not show '{expect}' ({vc['why']})")
                    return False
            except Exception as exc:  # noqa: BLE001
                print(f"[credits] could not vision-check fallback {cand}: {exc}")
        if Path(cand).suffix.lower() in {".mp4", ".mov", ".webm", ".m4v", ".mkv"}:
            try:
                import sys as _s
                _s.path.insert(0, str(Path(__file__).resolve().parent))
                from media_guard import has_burned_text
                if has_burned_text(Path(cand)):
                    print(f"[credits] fallback {cand} skipped: subtitles / tickers baked into the picture")
                    return False
            except Exception as exc:  # noqa: BLE001
                print(f"[credits] could not check fallback {cand}: {exc}")
        return True

    def pick(fb: Any, expect: str = "") -> str:
        for cand in (fb if isinstance(fb, list) else [fb]):
            if cand and usable(str(cand), expect):
                return str(cand).replace("\\", "/")
        return ""

    wanted = {str(m.get("out", "")).replace("\\", "/"): m.get("fallback") for m in media if m.get("fallback")}
    expects = {str(m.get("out", "")).replace("\\", "/"): str(m.get("expect") or "") for m in media}
    for c in (sb.get("meta") or {}).get("cutouts") or []:
        if c.get("fallback") and c.get("out"):
            wanted[str(c["out"]).replace("\\", "/")] = c["fallback"]
    swaps = {}
    for k, fb in wanted.items():
        if k in failed or not Path(k).exists():
            chosen = pick(fb, expects.get(k, ""))
            if chosen:
                swaps[k] = chosen
            else:
                print(f"[credits] WARNING: {k} failed and no clean fallback is available")

    def swap(value: Any) -> Any:
        if isinstance(value, str):
            key = value.strip().replace("\\", "/")
            return swaps.get(key, value)
        if isinstance(value, list):
            return [swap(v) for v in value]
        if isinstance(value, dict):
            return {k: swap(v) for k, v in value.items()}
        return value

    if swaps:
        for scene in sb.get("scenes") or []:
            scene["props"] = swap(scene.get("props") or {})
            if scene.get("input"):
                scene["input"] = swap(scene["input"])
        print(f"[credits] using fallback media for {len(swaps)} failed download(s): {', '.join(swaps)}")

    # cutouts inherit the credit of their source image
    for c in (sb.get("meta") or {}).get("cutouts") or []:
        src = str(c.get("src", "")).replace("\\", "/")
        if src in by_out and c.get("out"):
            by_out[str(c["out"]).replace("\\", "/")] = by_out[src]

    tagged = 0
    for scene in sb.get("scenes") or []:
        props = scene.setdefault("props", {})
        used: set[str] = set()
        walk_paths(props, used)
        if scene.get("input"):
            used.add(str(scene["input"]).replace("\\", "/"))
        entries = [by_out[p] for p in sorted(used) if p in by_out]
        show = [e for e in entries if needs_onscreen(e)]
        if show and not props.get("credit"):
            names = []
            for e in show:
                c = short_credit(e, on_screen=True)
                if c and c not in names:
                    names.append(c)
            props["credit"] = "Source: " + ", ".join(names[:2])
            if scene.get("engine") == "ffmpeg" and not props.get("sourceCredit"):
                props["sourceCredit"] = props["credit"]
            tagged += 1

    sb_path.write_text(json.dumps(sb, indent=2, ensure_ascii=False), encoding="utf-8")

    lines = ["Footage & image credits", ""]
    fair = [e for e in by_out.values() if e.get("usage") == "fair_use"]
    lic = [e for e in by_out.values() if e.get("usage") != "fair_use"]
    seen: set[str] = set()
    if fair:
        lines.append("Used under fair use for commentary / news reporting (short excerpts, transformed with commentary):")
        for e in fair:
            key = str(e.get("sourceUrl"))
            if key in seen:
                continue
            seen.add(key)
            lines.append(f"- {short_credit(e)}: {e.get('sourceUrl', '')}")
        lines.append("")
    if lic:
        lines.append("Royalty-free / Creative Commons:")
        for e in lic:
            key = str(e.get("sourceUrl"))
            if key in seen:
                continue
            seen.add(key)
            lines.append(f"- {short_credit(e)} ({e.get('license', '')}): {e.get('sourceUrl', '')}")
    Path(args.credits_out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.credits_out).write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"[credits] on-screen credit added to {tagged} scene(s); {len(fair)} fair-use + {len(lic)} licensed item(s) -> {args.credits_out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
