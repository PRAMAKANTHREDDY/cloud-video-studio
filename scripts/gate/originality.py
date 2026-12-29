"""Originality rules (docs/ORIGINALITY_RULES.md): own voice, varied titles and structures, his own view, proof kept.

Ramakanth, 29 Dec 2026: "Make these as strict rules to follow and merge it to mainline or main branch". The last 12
titles on the channel all ended in "| Telugu Tech". Videos finished before that date are listed in docs/channel_log.json
with "before_rules": true and are not checked. Standard library only.
"""
from __future__ import annotations

import json
import re
from datetime import date
from pathlib import Path

from . import Finding, err, info

ROOT = Path(__file__).resolve().parents[2]
LOG = ROOT / "docs" / "channel_log.json"
STRUCTURES = ("person_story", "mystery", "map_journey", "comparison", "myth_check")
SUFFIX_RE = re.compile(r"\|\s*telugu\s+tech\b", re.I)
HIS_WORDS_RE = re.compile(r"Ramakanth.*(['\"“‘]).{3,}", re.S)
LAST_TITLES, LAST_STRUCTURES, SHAPE_MAX = 10, 3, 3


def load_log(path: Path = LOG) -> dict:
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else {"titles": [], "videos": []}


def exempt(name: str | None, log: dict | None = None) -> bool:
    return any(v.get("name") == name and v.get("before_rules") for v in (log or load_log())["videos"])


def language(m: dict) -> str:
    return "en" if str(m.get("language", "te")).lower().startswith("en") else "te"


def shape(title: str) -> str:
    """The formula of a title: its punctuation in order, without the words. 'X: Y?' gives ':?'."""
    return "".join(re.findall(r"[:?!|]", SUFFIX_RE.sub("", title)))


def words(title: str) -> set[str]:
    return {w.lower() for w in re.findall(r"[^\s:?!|,.#'\"]+", SUFFIX_RE.sub("", title))}


def title_errors(title: str, lang: str = "te", log: dict | None = None) -> list[str]:
    out = []
    if SUFFIX_RE.search(title):
        out.append("title has '| Telugu Tech'. That ending is banned since 29 Dec 2026")
    last = [t["title"] for t in (log or load_log())["titles"] if t.get("language", "te") == lang and t["title"] != title][-LAST_TITLES:]
    s = shape(title)
    same = [t for t in last if shape(t) == s]
    if s and len(same) >= SHAPE_MAX:
        out.append(f"{len(same)} of the last {len(last)} titles have the same formula ('{s}'), such as '{same[-1]}'. Write it differently")
    w = words(title)
    for t in last:
        if w and len(w & words(t)) / len(w | words(t)) >= 0.6:
            out.append(f"title is nearly the same as '{t}'")
    return out


def voice_error(o: dict, lang: str) -> str | None:
    v = str(o.get("voice", "")).lower()
    if lang == "en":
        return None if v in ("charon", "own") else "originality.voice must be 'charon' or 'own'"
    if v == "own":
        return None if str(o.get("recording", "")).strip() else "originality.recording is missing: name the file Ramakanth recorded"
    if v == "charon":
        return None if HIS_WORDS_RE.search(str(o.get("voice_ok", ""))) else (
            "Charon in a Telugu video needs originality.voice_ok: Ramakanth's own words allowing it for this video")
    return "a Telugu video uses Ramakanth's own recorded voice: set originality.voice to 'own'"


def findings(m: dict, base: Path, log: dict | None = None) -> list[Finding]:
    log = log or load_log()
    if exempt(m.get("name"), log):
        return [info("originality", "made before the originality rules of 29 Dec 2026, not checked")]
    o, lang = m.get("originality"), language(m)
    if not isinstance(o, dict):
        return [err("originality", "delivery.json has no 'originality' block (docs/ORIGINALITY_RULES.md)")]
    F: list[Finding] = []
    e = voice_error(o, lang)
    if e:
        F.append(err("originality_voice", e))

    st = o.get("structure")
    recent = [v["structure"] for v in log["videos"]
              if v.get("structure") and v.get("language", "te") == lang and v.get("name") != m.get("name")][-LAST_STRUCTURES:]
    if st not in STRUCTURES:
        F.append(err("originality_structure", f"originality.structure must be one of {', '.join(STRUCTURES)}; got {st!r}"))
    elif st in recent:
        F.append(err("originality_structure", f"'{st}' was used in one of the last {LAST_STRUCTURES} videos ({', '.join(recent)}). Tell this story another way"))

    s = m.get("script") or {}
    sp = base / s["file"] if s.get("file") else None
    flat = lambda x: " ".join(str(x).split())  # noqa: E731
    script = flat(sp.read_text(encoding="utf-8")) if sp and sp.exists() else ""
    view = flat(o.get("own_view", ""))
    if len(view.split()) < 3 or view not in script:
        F.append(err("originality_view", "originality.own_view must be a full line of the script that gives Ramakanth's own opinion or experience"))
    if not HIS_WORDS_RE.search(str(o.get("own_view_source", ""))):
        F.append(err("originality_view", "originality.own_view_source must quote Ramakanth's own message. Ask him, never invent his view"))

    guide = ROOT / o["guide"] if o.get("guide") else ROOT / "docs" / f"EDITING_GUIDE_{m.get('name')}.md"
    for what, p in (("script", sp), ("source list (script.facts)", base / s["facts"] if s.get("facts") else None), ("editing guide", guide)):
        if p is None or not p.exists():
            F.append(err("originality_proof", f"{what} is missing: keep it as proof of original work"))
    if lang == "en" and len(str(o.get("english_angle", "")).split()) < 5:
        F.append(err("originality_english", "originality.english_angle must say how this differs from the Telugu video, or that there isn't one"))
    if not F:
        F.append(info("originality", f"voice: {o['voice']}, structure: {st}, his own view in the script, proof files kept"))
    return F


def record(m: dict, title: str, path: Path = LOG) -> None:
    """Adds a passed final to the channel log, so the next videos are compared with it."""
    log = load_log(path)
    if exempt(m.get("name"), log):
        return
    lang = language(m)
    log["videos"] = [v for v in log["videos"] if v.get("name") != m["name"]] + [
        {"name": m["name"], "language": lang, "structure": (m.get("originality") or {}).get("structure")}]
    if title and title not in [t["title"] for t in log["titles"]]:
        log["titles"].append({"date": date.today().isoformat(), "language": lang, "title": title})
    path.write_text(json.dumps(log, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
