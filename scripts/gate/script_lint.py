"""Script checks (raised on the Jeep, AI documentary, Neuralink, Smart TV scripts).

  - "script sucks, why make small sentences that sound like we are talking to a baby" (Jeep v1)
  - "completely unnecessary about the time" ("రాత్రి 1:30 కి", Jeep v1)
  - "a made-up claim": "mechanic failed" was never in any source (Jeep v1 hook)
  - "payoff / shock goes in the first line" (channel rule; SpaceX lost 55 % in 3 s)
Input: the spoken script as plain text (blank-line or line separated) or a segments JSON
({"segments": [...]} / {"lines": [...]}) and a facts file: every claim line is "claim | URL".
Standard library only.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from . import Finding, err, info, warn

SENT_SPLIT = re.compile(r"(?<=[.!?…।])\s+|\n+")
CLOCK = re.compile(r"(\b\d{1,2}[:.]\d{2}\s*(?:am|pm|AM|PM|a\.m\.|p\.m\.)?(?=\s|$|[^\d]))|(\b\d{1,2}\s*(?:am|pm|AM|PM|o'clock)\b)|"
                   r"(రాత్రి\s*\S*న్నర)|(ఉదయం\s*\d)|(\d+\s*గంటలకి)|(\d+\s*గంటకి)|(ఒకటిన్నరకి)|(రెండున్నరకి)")
URL = re.compile(r"https?://\S+")
NUM = re.compile(r"\d[\d,]*(?:\.\d+)?")


def load_lines(path: Path) -> list[str]:
    txt = path.read_text(encoding="utf-8")
    if path.suffix == ".json":
        d = json.loads(txt)
        lines = d.get("segments") or d.get("lines") or ([d["script"]] if "script" in d else [])
        return [str(x if isinstance(x, str) else x.get("text", "")) for x in lines]
    # markdown script: drop headings, stage directions, on-screen notes and fact tables
    out = []
    for ln in txt.splitlines():
        s = ln.strip()
        if not s or s.startswith(("#", "|", ">", "*(", "(", "[", "On screen", "on screen", "Visual", "http", "---")):
            continue
        s = re.sub(r"\*\*[^*]{0,40}:\*\*", "", s)   # "**Hook:**" labels
        s = re.sub(r"[*_`]", "", s).strip()
        if s:
            out.append(s)
    return out


def sentences(lines: list[str]) -> list[str]:
    out = []
    for ln in lines:
        out += [s.strip() for s in SENT_SPLIT.split(ln) if s and s.strip()]
    return out


def script_findings(script: Path, facts: Path | None, payoff_keywords: list[str], allow: list[str] = ()) -> list[Finding]:
    out: list[Finding] = []
    lines = load_lines(script)
    if not lines:
        return [err("script", f"{script.name}: no spoken lines found")]
    sents = sentences(lines)
    words = [len(s.split()) for s in sents]
    short = sum(1 for w in words if w < 5)
    med = sorted(words)[len(words) // 2]
    if len(sents) >= 4 and (med < 7 or short / len(sents) > 0.40):
        out.append(err("script_style", f"choppy baby-talk sentences: median {med} words, {short} of {len(sents)} sentences under 5 words. "
                                       "Write full, flowing sentences a tech-savvy friend would say (Jeep v1 was rejected for this)"))
    for s in sents:
        m = CLOCK.search(s)
        if m and not any(a in s for a in allow):
            out.append(err("script_detail", f"clock time '{m.group(0).strip()}' in \"{s[:70]}\": needless detail, cut it "
                                            "(or list it in script.allow if the time IS the story)"))
    first = sents[0]
    if payoff_keywords:
        if not any(k.lower() in first.lower() for k in payoff_keywords):
            out.append(err("script_hook", f"line 1 does not carry the payoff ({', '.join(payoff_keywords)}): \"{first[:90]}\". "
                                          "The shock / result is the first thing said"))
    else:
        out.append(err("script_hook", "hook.payoff_keywords not set in the manifest (the words that make line 1 the payoff)"))
    if len(first.split()) > 32:
        out.append(warn("script_hook", f"line 1 is {len(first.split())} words; the payoff should land within about 3 s"))
    # facts: every number said in the script must be backed by a sourced fact line
    if facts is None or not facts.exists():
        out.append(err("script_facts", "no facts file (one line per claim: 'claim | https://source'); unsourced claims get made up"))
    else:
        flines = [l for l in facts.read_text(encoding="utf-8").splitlines() if l.strip()]
        sourced = [l for l in flines if URL.search(l)]
        unsourced = [l for l in flines if not URL.search(l) and not l.lstrip().startswith("#")]
        if unsourced:
            out.append(err("script_facts", f"{len(unsourced)} fact line(s) without a source URL, e.g. \"{unsourced[0][:80]}\""))
        fact_nums = {n.replace(",", "") for l in sourced for n in NUM.findall(URL.sub("", l))}
        missing = sorted({n.replace(",", "") for s in sents for n in NUM.findall(s)} - fact_nums, key=lambda v: (len(v), v))
        if missing:
            out.append(err("script_facts", f"number(s) {', '.join(missing[:10])} in the script are not in any sourced fact line. "
                                           "Source them or cut them (no made-up claims)"))
    if not [f for f in out if f.level == "ERROR"]:
        out.append(info("script", f"{len(sents)} sentences, median {med} words, payoff in line 1, numbers sourced"))
    return out
