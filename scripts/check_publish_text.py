#!/usr/bin/env python3
"""Check title_and_description.txt before a video is delivered (channel rule P1, 12 Dec 2026).

Why: the AI singularity Short shipped with three Telugu-first title options and a description with almost
no English tech keywords. YouTube search then sent it to non-tech viewers ("sheru bhai photos",
"charizard"). Every video now gets exactly ONE title and ONE description, keyword first.

The file has exactly three sections, nothing else (TAGS added 13 Dec 2026):

    TITLE
    AI Singularity వచ్చేసిందా? Musk, Altman ఏమన్నారు | Telugu Tech

    DESCRIPTION
    AI Singularity explained: Elon Musk, Sam Altman, super AI, AGI           <- line 1: English keywords + names
    <2-3 lines Telugu / Tenglish summary>
    <sources, dated quotes ("Elon Musk (X, 4 Jan 2026): ..."), photo credits>
    Send this to a friend in tech                                             <- exactly one share prompt
    <closing question ending in ?>                                            <- the comment question
    #AISingularity #AI #ElonMusk #SamAltman #TeluguTech #Tech #Shorts         <- last line: 5-7 hashtags

    TAGS
    AI Singularity, Elon Musk, Sam Altman, AGI, super AI, ...                  <- one line, >= 10 tags, <= 500 chars

Usage:
    python scripts/check_publish_text.py videos/<name>/title_and_description.txt --storyboard storyboard.json
    python scripts/check_publish_text.py <file> --keywords "AI Singularity,Elon Musk,Sam Altman"

Keywords come from --keywords or the storyboard's meta.publish.keywords (English, primary keyword first).
Exit code 1 on any error, so a build or delivery step stops. Standard library only.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gate import monetization  # noqa: E402

SHARE_PROMPT = "Send this to a friend in tech"
TITLE_SUFFIX = "Telugu Tech"
REQUIRED_TAGS = ("#TeluguTech", "#Tech", "#Shorts")
TITLE_SOFT_MAX = 70   # warning above this (Shorts titles get cut on phones)
TITLE_HARD_MAX = 100  # YouTube's limit
HEADER_RE = re.compile(r"^\s*(TITLE|DESCRIPTION|TAGS)\s*:?\s*$", re.I)
TAGS_MAX_CHARS = 500  # YouTube's limit for the Tags box
TAGS_MIN = 10
OPTION_RE = re.compile(r"(\boptions?\b|\balternatives?\b|\bpick one\b|\bor\s*:|^\s*(\d+[.)]|[-*•]|[A-C][.)])\s+\S)", re.I)
EXTRA_SECTION_RE = re.compile(r"^\s*(TITLE OPTIONS|TITLES|ALT(ERNATE|ERNATIVE)? TITLES?|ENGLISH SUMMARY|HASHTAGS|SOURCES|PHOTO CREDITS)\s*:?\s*$")
EMOJI_RE = re.compile("[\U0001F000-\U0001FAFF☀-➿⬀-⯿️]")
TELUGU_RE = re.compile(r"[ఀ-౿]")
HASHTAG_RE = re.compile(r"^#[A-Za-z0-9_]+$")
YEAR_RE = re.compile(r"\b(19|20)\d{2}\b")
QUOTE_RE = re.compile(r"[\"“”]([^\"“”]{6,})[\"“”]")


def load_keywords(args: argparse.Namespace) -> list[str]:
    if args.keywords:
        return [k.strip() for k in args.keywords.split(",") if k.strip()]
    if args.storyboard:
        meta = json.loads(Path(args.storyboard).read_text(encoding="utf-8")).get("meta", {})
        kws = (meta.get("publish") or {}).get("keywords") or []
        return [str(k).strip() for k in kws if str(k).strip()]
    return []


def split_sections(lines: list[str], errors: list[str]) -> tuple[list[str], list[str]]:
    heads = [(i, HEADER_RE.match(l).group(1).upper()) for i, l in enumerate(lines) if HEADER_RE.match(l)]
    for l in lines:
        if EXTRA_SECTION_RE.match(l):
            errors.append(f"[P1 one option] extra section '{l.strip()}'. The file has only TITLE and DESCRIPTION (sources, credits and hashtags go inside the description).")
    names = [h for _, h in heads]
    if names.count("TITLE") != 1 or names.count("DESCRIPTION") != 1:
        errors.append(f"[P1 one option] need exactly one TITLE and one DESCRIPTION section; found TITLE x{names.count('TITLE')}, DESCRIPTION x{names.count('DESCRIPTION')}.")
        return [], []
    if names not in (["TITLE", "DESCRIPTION"], ["TITLE", "DESCRIPTION", "TAGS"]):
        errors.append("[P1 format] sections must be TITLE, then DESCRIPTION, then TAGS.")
        return [], []
    t0, d0 = heads[0][0], heads[1][0]
    g0 = heads[2][0] if len(heads) > 2 else len(lines)
    if any(l.strip() for l in lines[:t0]):
        errors.append("[P1 format] text before the TITLE header. Nothing goes above it.")
    title = [l.strip() for l in lines[t0 + 1:d0] if l.strip()]
    desc = [l.rstrip() for l in lines[d0 + 1:g0]]
    while desc and not desc[0].strip():
        desc.pop(0)
    while desc and not desc[-1].strip():
        desc.pop()
    return title, desc


def split_tags(lines: list[str]) -> list[str] | None:
    """The TAGS section (YouTube's Tags box): one comma-separated line. None when the section is missing."""
    idx = next((i for i, l in enumerate(lines) if re.match(r"^\s*TAGS\s*:?\s*$", l, re.I)), None)
    if idx is None:
        return None
    body = " ".join(l.strip() for l in lines[idx + 1:] if l.strip())
    return [t.strip() for t in body.split(",") if t.strip()]


def check_tags(tags: list[str] | None, keywords: list[str], errors: list[str], language: str = "te") -> None:
    """Rule P5 (13 Dec 2026): the Jeep Short was delivered without tags and Ramakanth had to ask ("tags?")."""
    if tags is None:
        errors.append("[P5 tags] no TAGS section. Add one comma-separated line for YouTube's Tags box (English tech keywords first).")
        return
    joined = ",".join(tags)
    if len(tags) < TAGS_MIN:
        errors.append(f"[P5 tags] {len(tags)} tags; use at least {TAGS_MIN} (keywords, names, product terms, 'Telugu tech').")
    if len(joined) > TAGS_MAX_CHARS:
        errors.append(f"[P5 tags] tags are {len(joined)} characters; YouTube allows {TAGS_MAX_CHARS}.")
    if any(t.startswith("#") for t in tags):
        errors.append("[P5 tags] tags have no '#'; hashtags stay on the description's last line.")
    low = {t.lower() for t in tags}
    for kw in keywords:
        if kw.lower() not in low:
            errors.append(f"[P5 tags] keyword '{kw}' is not a tag.")
    if language == "te" and not any("telugu" in t for t in low):
        errors.append("[P5 tags] add a 'Telugu tech' style tag so the video reaches Telugu viewers.")
    if len({t for t in low}) != len(tags):
        errors.append("[P5 tags] duplicate tag.")


def check_title(title_lines: list[str], keywords: list[str], errors: list[str], warnings: list[str], language: str = "te") -> None:
    if len(title_lines) != 1:
        errors.append(f"[P1 one option] the TITLE section has {len(title_lines)} lines. Write exactly ONE refined title, no alternatives.")
        if not title_lines:
            return
    t = title_lines[0]
    if OPTION_RE.search(t):
        errors.append(f"[P1 one option] title '{t}' looks like a numbered / listed option. Write one title, no numbering.")
    if not re.match(r"^[A-Za-z0-9]", t):
        errors.append(f"[P2 title] title must START with the English tech keyword (e.g. 'AI Singularity', 'Neuralink'); it starts with '{t[:12]}'.")
    if keywords and not t.lower().startswith(keywords[0].lower()):
        errors.append(f"[P2 title] title must start with the primary keyword '{keywords[0]}' (meta.publish.keywords[0]).")
    if language == "te" and not re.search(r"\|\s*" + re.escape(TITLE_SUFFIX) + r"\s*$", t):
        errors.append(f"[P2 title] title must end with '| {TITLE_SUFFIX}'.")
    hook = re.sub(r"\|\s*" + re.escape(TITLE_SUFFIX) + r"\s*$", "", t)
    if keywords:
        hook = re.sub(re.escape(keywords[0]), "", hook, count=1, flags=re.I)
    if len(re.sub(r"[\W_]+", "", hook)) < 3:
        errors.append("[P2 title] no hook between the keyword and 'Telugu Tech'. Add a short Telugu / Tenglish hook.")
    if EMOJI_RE.search(t):
        errors.append("[P2 title] no emoji in the title.")
    n = len(t)
    if n > TITLE_HARD_MAX:
        errors.append(f"[P2 title] title is {n} characters; YouTube allows {TITLE_HARD_MAX}. Aim for under {TITLE_SOFT_MAX}.")
    elif n > TITLE_SOFT_MAX:
        warnings.append(f"[P2 title] title is {n} characters; keep it under ~{TITLE_SOFT_MAX} so it is not cut on phones.")


def check_description(desc: list[str], keywords: list[str], errors: list[str], warnings: list[str], language: str = "te") -> None:
    required = REQUIRED_TAGS if language == "te" else tuple(t for t in REQUIRED_TAGS if "Telugu" not in t)
    body = [l for l in desc if l.strip()]
    if len(body) < 5:
        errors.append(f"[P3 description] description has {len(body)} lines; it needs keywords, summary, share prompt, question and hashtags.")
        return
    text = "\n".join(desc)
    first = body[0].strip()
    # one description only
    if re.search(r"^\s*(DESCRIPTION|TITLE)\b", text, re.I | re.M) or re.search(r"\b(option|version)\s*[2-9]\b", text, re.I):
        errors.append("[P1 one option] the description holds a second option / version. Write exactly ONE description.")
    # line 1: English keywords, no emoji
    if not re.match(r"^[A-Za-z0-9]", first) or TELUGU_RE.search(first):
        errors.append(f"[P3 description] line 1 must be English keywords and names (what people search); got '{first[:40]}'.")
    for kw in keywords:
        if kw.lower() not in first.lower():
            errors.append(f"[P3 description] line 1 is missing the keyword '{kw}'.")
    if any(EMOJI_RE.search(l) for l in body[:3]):
        errors.append("[P3 description] no emoji at the top (first 3 lines).")
    # summary: some Telugu / Tenglish lines after line 1
    summary = [l for l in body[1:-3] if not l.lstrip().startswith(("-", "http", "Source", "Photo", "Credit"))]
    if len(summary) < 2:
        warnings.append("[P3 description] add a 2-3 line Telugu / Tenglish summary under the keyword line.")
    # share prompt: exactly one
    n_share = text.count(SHARE_PROMPT)
    if n_share != 1:
        errors.append(f"[P3 description] needs the share prompt '{SHARE_PROMPT}' exactly once (found {n_share}).")
    # hashtags: last line, 5-7, includes the channel tags + topic tags, nowhere else
    tags_line = body[-1].strip()
    tags = tags_line.split()
    if not tags or not all(HASHTAG_RE.match(x) for x in tags):
        errors.append(f"[P4 hashtags] the last line must be hashtags only (#TeluguTech #Tech #Shorts + topic tags); got '{tags_line[:50]}'.")
    else:
        if not 5 <= len(tags) <= 7:
            errors.append(f"[P4 hashtags] {len(tags)} hashtags on the last line; use 5-7.")
        missing = [x for x in required if x not in tags]
        if missing:
            errors.append(f"[P4 hashtags] missing {' '.join(missing)} (always {' '.join(required)}).")
        if len({x.lower() for x in tags}) != len(tags):
            errors.append("[P4 hashtags] duplicate hashtag.")
        if len([x for x in tags if x not in REQUIRED_TAGS]) < 2:
            errors.append("[P4 hashtags] add at least 2 topic hashtags (e.g. #AI #ElonMusk).")
        if keywords:
            kw_tags = {"#" + re.sub(r"[^A-Za-z0-9]", "", k).lower() for k in keywords}
            if not kw_tags & {x.lower() for x in tags}:
                errors.append(f"[P4 hashtags] no hashtag for the keywords ({', '.join(keywords)}); add e.g. #{re.sub(r'[^A-Za-z0-9]', '', keywords[0])}.")
    if any("#" in l and re.search(r"(^|\s)#[A-Za-z]", l) for l in body[:-1]):
        errors.append("[P4 hashtags] hashtags must be only on the last line.")
    # closing question: the line just above the hashtags, after the share prompt
    q = body[-2].strip() if len(body) >= 2 else ""
    if not q.endswith("?"):
        errors.append("[P3 description] the line above the hashtags must be the closing question (ending in '?').")
    share_idx = next((i for i, l in enumerate(body) if SHARE_PROMPT in l), -1)
    if share_idx != -1 and share_idx > len(body) - 2:
        errors.append("[P3 description] order: share prompt, then closing question, then hashtags.")
    # quotes need a date and the description needs a source link
    for l in body:
        if QUOTE_RE.search(l) and not YEAR_RE.search(l):
            errors.append(f"[P3 sources] quote without a date: '{l.strip()[:60]}'. Write who, where and when: 'Elon Musk (X, 4 Jan 2026): \"...\"'.")
    if QUOTE_RE.search(text) and "http" not in text:
        errors.append("[P3 sources] the description quotes people but has no source link. Add the real sources (URLs).")


def check(path: Path, keywords: list[str], language: str = "te") -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []
    if not path.exists():
        return [f"[P1] {path} does not exist. Every final video needs title_and_description.txt."], warnings
    if not keywords:
        errors.append("[P2 keywords] no keywords. Set meta.publish.keywords in the storyboard (English, primary first, e.g. [\"AI Singularity\", \"Elon Musk\"]) or pass --keywords.")
    elif any(TELUGU_RE.search(k) for k in keywords):
        errors.append("[P2 keywords] keywords must be English (what people type in YouTube search).")
    lines = path.read_text(encoding="utf-8").splitlines()
    title, desc = split_sections(lines, errors)
    if title or desc:
        tags = split_tags(lines)
        check_title(title, keywords, errors, warnings, language)
        check_description(desc, keywords, errors, warnings, language)
        check_tags(tags, keywords, errors, language)
        if language == "en" and any(TELUGU_RE.search(l) for l in lines):
            errors.append("[P6 English] Telugu script in the English channel's title, description or tags.")
        m_err, m_warn = monetization.check_publish_lines(title, desc, tags)
        errors.extend(m_err)
        warnings.extend(m_warn)
    return errors, warnings


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("file", help="title_and_description.txt")
    ap.add_argument("--storyboard", help="storyboard.json with meta.publish.keywords")
    ap.add_argument("--keywords", help="comma-separated English keywords, primary first")
    ap.add_argument("--language", choices=["te", "en"], default="te", help="en = the separate English channel")
    args = ap.parse_args()
    errors, warnings = check(Path(args.file), load_keywords(args), args.language)
    for w in warnings:
        print(f"WARN  {w}")
    for e in errors:
        print(f"ERROR {e}")
    if errors:
        print(f"title/description check FAILED: {len(errors)} error(s). Fix {args.file} before delivery.")
        return 1
    print(f"title/description check passed ({len(warnings)} warning(s)).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
