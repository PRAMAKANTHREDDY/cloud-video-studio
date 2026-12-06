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


def license_blocked(lic: Any) -> bool:
    """True for non-commercial (NC) or no-derivatives (ND) licences, e.g. 'by-nc-sa', 'CC BY-ND 4.0'."""
    import re
    return bool(re.search(r"(^|[^A-Z])(NC|ND)([^A-Z]|$)", str(lic or "").upper()))


# Plain backgrounds that a failed download falls back to: on screen they are an empty dark frame.
PLACEHOLDERS = {"assets/images/bg_dark.png"}
VIDEO_EXT = {".mp4", ".mov", ".webm", ".m4v", ".mkv"}
STILL_EXT = {".jpg", ".jpeg", ".png", ".webp"}


def _norm(p: str) -> str:
    return p.strip().replace("\\", "/")


def _is_media_path(p: str) -> bool:
    return p.startswith("assets/") and Path(p).suffix.lower() in VIDEO_EXT | STILL_EXT


def _still_of(video: str) -> str:
    """A still frame (JPEG next to the clip) for slots that need a picture, not a clip. '' on failure."""
    import subprocess
    still = str(Path(video).with_suffix("")) + "_still.jpg"
    if Path(still).exists():
        return _norm(still)
    try:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "1", "-i", video, "-frames:v", "1", "-q:v", "2", still],
                       check=True, timeout=60, capture_output=True)
    except Exception:  # noqa: BLE001
        return ""
    return _norm(still) if Path(still).exists() else ""


def fill_blank_scenes(sb: dict[str, Any], by_out: dict[str, Any], failed: set[str]) -> None:
    """Never leave a blank screen: any media slot that still points at a placeholder or at a failed /
    missing file gets the nearest good (downloaded, guard-passed, licence-ok) media of this video.
    Prefers a neighbouring scene's media that the scenes right next to it are not showing; a montage
    first reuses its own good items; two-sided scenes (versus / slider) get two different pictures.
    If nothing else fits, the hook scene's media is used. Pictures are only ever substituted, never cropped."""
    scenes = sb.get("scenes") or []

    def good(p: str) -> bool:
        e = by_out.get(p)
        if not e or p in failed or not p.startswith("assets/fetched/") or not Path(p).exists():
            return False
        vc = e.get("vision")
        return not (isinstance(vc, dict) and vc.get("ok") is False)

    def bad(p: str) -> bool:
        return p in PLACEHOLDERS or (_is_media_path(p) and (p in failed or not Path(p).exists()))

    def paths_in(value: Any) -> list[str]:
        found: list[str] = []
        def walk(v: Any) -> None:
            if isinstance(v, str):
                n = _norm(v)
                if _is_media_path(n):
                    found.append(n)
            elif isinstance(v, list):
                for x in v:
                    walk(x)
            elif isinstance(v, dict):
                for x in v.values():
                    walk(x)
        walk(value)
        return found

    def scene_paths(i: int) -> list[str]:
        if 0 <= i < len(scenes):
            s = scenes[i]
            return paths_in(s.get("props") or {}) + ([_norm(str(s["input"]))] if s.get("input") else [])
        return []

    goods = [[p for p in dict.fromkeys(scene_paths(i)) if good(p)] for i in range(len(scenes))]
    if not any(goods):
        print("[credits] WARNING: no downloaded media at all in this video; blank scenes stay blank")
        return

    def as_slot(p: str, want_still: bool) -> str:
        """Same media, in the form the slot needs (a still frame for still-only slots)."""
        if want_still and Path(p).suffix.lower() in VIDEO_EXT:
            st = _still_of(p)
            if st:
                by_out.setdefault(st, by_out[p])
            return st
        return p

    def base(p: str) -> str:  # a clip and its still count as the same picture
        return p[:-len("_still.jpg")] if p.endswith("_still.jpg") else str(Path(p).with_suffix(""))

    def choose(i: int, want_still: bool) -> tuple[str, int]:
        cur = [base(p) for p in scene_paths(i)]
        if scenes[i].get("type") == "pro_montage" and goods[i]:
            # a montage repeats its own good shots, least-used first
            p = min(goods[i], key=lambda g: cur.count(base(g)))
            slot = as_slot(p, want_still)
            if slot:
                return slot, i
        own = set(cur)
        near = {base(p) for p in scene_paths(i - 1) + scene_paths(i + 1)}
        order = sorted(range(len(scenes)), key=lambda j: (abs(j - i), j > i))
        for avoid_near in (True, False):
            for j in order:
                for p in goods[j]:
                    b = base(p)
                    if b in own or (avoid_near and b in near):
                        continue
                    slot = as_slot(p, want_still)
                    if slot:
                        return slot, j
        hook = next((j for j in range(len(scenes)) if goods[j]), -1)
        return (as_slot(goods[hook][0], want_still) if hook >= 0 else ""), hook

    still_types = {"pro_mystery", "pro_ticker", "pro_typed"}  # these draw their media as a still

    def fix(i: int, value: Any, key: str = "") -> Any:
        if isinstance(value, str):
            n = _norm(value)
            if not bad(n):
                return value
            want_still = key in {"bg", "image", "cutout"} or scenes[i].get("type") in still_types
            new, j = choose(i, want_still)
            if not new:
                print(f"[credits] WARNING {scenes[i].get('id')}: no clean media and nothing to reuse")
                return value
            src = scenes[j].get("id", f"scene {j}") if j >= 0 else "?"
            print(f"[credits] {scenes[i].get('id')}: no clean media, reusing {new} from {src}")
            return new
        if isinstance(value, list):
            for k in range(len(value)):
                value[k] = fix(i, value[k], key)  # written back at once so the next slot sees it as used
            return value
        if isinstance(value, dict):
            for k in list(value.keys()):
                value[k] = fix(i, value[k], k)
            return value
        return value

    for i, s in enumerate(scenes):
        s["props"] = fix(i, s.get("props") or {})
        if s.get("input"):
            s["input"] = fix(i, s["input"])


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--storyboard", required=True)
    ap.add_argument("--manifest", required=True)
    ap.add_argument("--credits-out", default="out/credits.txt")
    ap.add_argument("--publish", default="", help="publish.md to append the 'Fair use items' section to (if it exists)")
    args = ap.parse_args()

    sb_path = Path(args.storyboard)
    sb = json.loads(sb_path.read_text(encoding="utf-8"))
    mpath = Path(args.manifest)
    items = json.loads(mpath.read_text(encoding="utf-8")).get("items", []) if mpath.exists() else []
    # The channel is monetised: non-commercial (NC) or no-derivatives (ND) licences count as failed.
    for e in items:
        if e.get("status") != "failed" and license_blocked(e.get("license")):
            print(f"[credits] {e.get('out')} dropped: licence '{e.get('license')}' is NC/ND (channel is monetised)")
            e["status"] = "failed"
            e["error"] = f"licence {e.get('license')} not allowed (NC/ND)"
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

    # a pop-out whose cut-out file is missing (rembg not run / artifact lost) zooms the photo instead
    for scene in sb.get("scenes") or []:
        props = scene.get("props") or {}
        cut = str(props.get("cutout") or "").strip().replace("\\", "/")
        if scene.get("type") == "pro_popout" and cut:
            here = [Path(cut), Path("assets") / cut.removeprefix("assets/"), Path(cut.removeprefix("assets/"))]
            if not any(p.is_file() for p in here):
                props["cutout"] = ""
                print(f"[credits] {scene.get('id')}: no cut-out file, pop-out uses a zoom instead")

    fill_blank_scenes(sb, by_out, failed)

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
    fair_lines: list[str] = []
    if fair:
        fair_lines.append("Fair use items (short excerpts used for news commentary, discussed in our own narration):")
        for e in fair:
            key = str(e.get("sourceUrl"))
            if key in seen:
                continue
            seen.add(key)
            clip = f", {float(e['clipSec']):.1f} s clip" if e.get("clipSec") else ""
            fair_lines.append(f"- {short_credit(e)}{clip}: {e.get('sourceUrl', '')}")
        lines += fair_lines + [""]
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
    pub = Path(args.publish) if args.publish else None
    if pub and pub.exists() and fair_lines:
        text = pub.read_text(encoding="utf-8").split("\n## Fair use items")[0].rstrip()
        pub.write_text(text + "\n\n## Fair use items\n\n" + "\n".join(fair_lines[1:]) + "\n", encoding="utf-8")
    print(f"[credits] on-screen credit added to {tagged} scene(s); {len(fair)} fair-use + {len(lic)} licensed item(s) -> {args.credits_out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
