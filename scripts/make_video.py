#!/usr/bin/env python3
"""
One step: Telugu script (.txt) -> finished vertical Short, rendered on this laptop.

    python scripts/make_video.py my_script.txt

What it does
  1. Reads your script exactly as written (it is never rewritten: the voice says your words).
  2. Asks Gemini to plan the edit: where each scene starts (exact words from your script), which
     style it uses (cards, window, versus, full-bleed, stat card, phone ...), the short Telugu
     sticker, and what real pictures / footage / news clips each scene needs.
  3. Turns that plan into a storyboard (videos/<name>/storyboard.json) with real media requests:
       photos  -> Wikimedia / Openverse (+ Pexels / Pixabay / Unsplash / Flickr if you add their keys to .env),
                  then a no-key web image search for named films / people
       footage -> Pexels / Pixabay / Wikimedia / Internet Archive
       news    -> a short muted YouTube news clip (fair use: max 4 s, credited, under your narration)
     Every item has backups, and every download goes through the media guards (no subtitles or
     tickers, right country, right subject, nothing cropped).
  4. Runs scripts/render_local.py at low priority: voice (Gemini Charon), captions, clips, music,
     QA. Then copies the video and credits.txt to videos/<name>/.

Options
  --name NAME       folder name (default: the script file name)
  --plan-only       stop after writing the storyboard, so you can look at / edit it first
  --plan FILE       use an existing plan JSON instead of asking Gemini (for re-runs / edits)
  --voice-style TXT tone for the voice (default: friendly Telangana creator)
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fetch_media import subject_names  # noqa: E402
from gate import monetization  # noqa: E402
import style_map  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
PY = sys.executable

STYLES = {
    "fullbleed": "one picture/clip filling the screen softly + a small sticker. Good for hooks and emotional beats.",
    "window": "framed footage window with a small kicker above and a lower-third label. Best for news/real footage.",
    "cards": "1-3 photo cards sliding in from the sides with short labels. Good for lists, people, places, 'this and this'.",
    "versus": "two pictures, A vs B, with a VS badge and an optional question. For comparisons.",
    "stat": "one number counting up on a glass card over a picture (value, prefix, suffix, label). For numbers in the script.",
    "phone": "a phone ringing / in a call / call ended. Only for scripts about calls.",
    "payment": "a payment screen with an amount and a SCAM stamp. Only for money-transfer scams.",
    "share": "family chat with the video being shared. Good for the last 'share this' line.",
    "mystery": "OPEN LOOP: the picture is hidden behind blur and a big '?'. Use early, then pay it off later with a scene that has \"sameAs\" pointing to this scene.",
    "rank": "countdown item '#3', '#2', '#1' with one picture and a label. Only when the script lists ranked/numbered items (one scene per item, set \"rank\").",
    "slider": "before/after or A-vs-B: a divider sweeps across one frame from picture A to B (exactly 2 media). For changes over time or two-country comparisons.",
    "ticker": "a live counter that keeps climbing (money lost, people affected) over a picture. Only for a running total said in the script (set \"ticker\").",
    "typed": "a short line types itself out in a small message/search card over a picture (set \"text\": max 8 words, a quote or message from the script).",
    "montage": "3-5 very fast cuts that speed up toward the climax (3-5 media). For lists of examples or the build-up before a reveal.",
    "map": "paper-look animated map: flies from the globe into the place, the real outline of the country/state/district/city draws itself in and glows while everything else dims, plus pins, glowing routes/arrows and range circles (set \"map\"). For any place, distance, route or range in the script. No media needed.",
    "popout": "the subject pops out of its photo with a glow (1 photo with ONE clear subject: a robot, a weapon, a person). Use it for the 1-2 strongest moments only.",
    "article": "Vox news article on warm crumpled paper: red date badge, serif headline with a yellow marker sweep over the key words, the photo below (set \"headline\": the headline in short Telugu/English, optional \"date\"). For news, reports, court cases, announcements.",
    "odometer": "one big number rolls in on vertical scrolling digits with a light sweep (value, prefix, suffix, label in \"stat\"). Alternative to stat for money / big numbers.",
    "character": "minimal pop-out: the PERSON is cut out and stands in a coloured rounded box with the head breaking out of the top, name + role below (1 clear photo of ONE person). For introducing a person / founder.",
    "hero": "faceless steady character: big bold word + red cross on top, the person's photo framed in the middle, 2-3 floating stat badges (set \"badges\": max 3 short labels). For a person with key facts.",
    "protocol": "Arthur Brooks 3D wireframe gravity-well funnel + pearlescent sphere connecting to 6 glass nodes + top progress stepper + glowing inline serif caption. Best for AI pipelines, how a system/network works step-by-step, or space/physics mechanisms.",
    "orbital": "Arthur Brooks cosmic tilted orbital rings around a translucent glass sphere revealing 3 nested glowing sub-spheres + top stepper + serif caption. Best for brain/quantum/AI 3-pillar architectures.",
    "split_pill": "Arthur Brooks uncropped 16:9 widescreen cinema frame on midnight canvas with a rounded white pill hook banner above and glowing serif caption below. Best for horizontal real footage/news clips without cropping.",
}

PLAN_PROMPT = """You are the editor of a Telugu YouTube Shorts channel (spoken Telangana Telugu, vertical 9:16).
Plan the edit for the voice-over script below. The script is final: never change, translate or add words.

SCRIPT:
<<<
{script}
>>>

Return ONLY JSON in this shape:
{{
  "title": "short Telugu title for the video",
  "keywords": ["2-5 ENGLISH tech keywords and names people type in YouTube search, primary first, e.g. AI Singularity, Elon Musk"],
  "voiceStyle": "one English sentence: how the narrator should sound for this topic",
  "scenes": [
    {{
      "anchorText": "2-5 consecutive words copied EXACTLY (same spelling and punctuation) from the script where this scene starts",
      "style": one of {styles},
      "mood": "calm" | "tension" | "heartbeat" | "reveal" | "drive" | "proud",
      "grade": "danger" | "tech" | "warm" | "proud" | "none",
      "kicker": "optional tiny English tag, max 4 words, e.g. 'CHINA • AUG 2026'",
      "sticker": "short Telugu sticker, max 5 words, Telangana style, may end with one emoji",
      "label": "optional short Telugu label for the picture (max 5 words)",
      "media": [ {{ "type": "news" | "footage" | "photo", "query": "English search words", "expect": "what the picture must clearly show, incl. country/organisation" }} ],
      "stat": {{ "value": 70, "prefix": "", "suffix": "kg", "label": "Telugu label" }},
      "versus": {{ "a": "label A", "b": "label B", "prompt": "Telugu question" }},
      "amount": 20000,
      "rank": 3,
      "ticker": {{ "from": 0, "to": 500000, "prefix": "₹", "suffix": "", "label": "Telugu label" }},
      "text": "short typed line",
      "sameAs": 1,
      "revealAtSec": 1.2,
      "map": {{ "camera": [{{"lon": 60, "lat": 20, "zoom": 1, "atSec": 0}}, {{"lon": 78.5, "lat": 17.4, "zoom": 5, "atSec": 2}}],
               "pins": [{{"lon": 78.47, "lat": 17.38, "label": "హైదరాబాద్"}}], "routes": [{{"from": [lon, lat], "to": [lon, lat]}}],
               "rings": [{{"lon": 0, "lat": 0, "km": 450, "label": "450 km"}}],
               "outlines": [{{"name": "Telangana", "kind": "state", "label": "తెలంగాణ", "atSec": 0.8}},
                            {{"name": "Hyderabad", "kind": "district", "state": "Telangana", "label": "హైదరాబాద్", "atSec": 2.4}}] }}
    }}
  ]
}}

Rules:
- About {n_scenes} scenes (one every 2.5-4 seconds of speech, about 7-11 words each). Scenes follow the script in order.
  The first scene's anchorText is the first words of the script. Each anchorText must appear in the script exactly once and after the previous one.
- Styles: {style_help}
  Never make a scene that is only big text. Every scene shows a real picture, footage or a UI (phone/payment/share). Vary the styles; no style more than 3 times in a row.
- Media: every non-UI scene needs 1 media item ("cards" 1-3, "versus"/"slider" exactly 2, "montage" 3-5, others 1). A scene with "sameAs" needs no media.
  Use "news" for specific real events, products, people, weapons, launches, incidents (a short news clip will be found on YouTube).
  Use "footage" for general moving b-roll (city, phone use, money, crowd, nature...). Use "photo" for specific things where a still is fine.
  Aim for at least 40% news or footage when the topic is about real events. Queries in English, concrete, 3-7 words.
  "expect" must name the country/organisation when it matters (e.g. "Indian Army soldiers in Indian uniforms", not "soldiers").
  Never ask for logos or brand screenshots of real apps or companies. Never ask for gore.
- Stickers and labels: spoken Telangana Telugu like the script, very short. English words only where the script uses them.
- "stat" only for a number said in the script; "versus" only when two things are compared; "amount" only for payment.
- mood (music + sound): tension for danger/problems, heartbeat for the scariest tense lines (a quiet heartbeat bed), reveal for
  twists (the music drops out for half a second before it, then a hit), drive for fast lists and numbers, calm for fixes and
  solutions, proud for a proud India moment or an uplifting ending (warm rising music).
- grade (colour): danger = red tint for threats/scams/war, tech = blue for technology/AI/weapons tech, warm = family/people,
  proud = saffron glow for proud India moments, none otherwise. Keep neighbouring scenes consistent; do not flip every scene.
- Emotion: at emotional beats (fear, worry, relief, pride) ask for a real human face showing that emotion
  ("worried Indian mother on phone", "relieved Indian family"), never a generic object.
- Numbers said in the script deserve a "stat" scene (the number counts up and lands with a punch).
- Brain hooks (pick what fits the script, do not force them):
  * Open loop: if the script holds back an answer, show it early as "mystery" and pay it off later with a scene whose
    "sameAs" is the mystery scene's number (1-based); that scene reuses the same picture, now revealed.
  * Countdown: ranked items -> "rank" scenes #N..#1. Comparisons -> "slider" or "versus". Running totals -> "ticker".
  * Fake-out and flip: when the script says "but actually / కానీ అసలు", make that scene mood "reveal" (silence + hit).
  * Build-up: a "montage" of 3-5 fast cuts right before the climax.
  * Callback: the last scene uses "sameAs": 1 so the ending repeats the opening picture.
  * Maps: whenever the script names a place, a distance, a route or a range, use a "map" scene. Real coordinates only;
    zoom 1 = whole globe, 4-6 = a country, 10-20 = a city region. Distances/ranges ONLY as stated in the script.
    When the script names a country, Indian state, district, city or area, add it to "outlines" (kind = country|state|
    district|city|area, English name for lookup, Telugu label). Go from big to small (India -> state -> district), one
    outline every 1.5-2.5 s; leave out "camera" and the camera flies to each outline by itself. India always uses its
    official boundary. Never outline disputed areas on their own (PoK, Aksai Chin, Gilgit-Baltistan).
- Retention (this channel is fact-based; never invent facts, numbers or claims that are not in the script):
  * Scene 1 is the hook: the single most striking real visual of the whole topic (news or footage), sticker = the boldest fact
    from the script in 2-4 words. No intro, no logo, no title card.
  * Change the picture every 2-3 seconds. Prefer moving footage and news over stills.
  * Tease, then pay off: if the script reveals something later, the early stickers raise the question ("ఎందుకు?", "అసలు ట్విస్ట్ 👀")
    and the reveal scene uses mood "reveal".
  * Last scene: the comment question or share line of the script as the sticker, and reuse the hook's media type/query so the
    loop back to the opening feels seamless.
- Style map: after you answer, scripts/style_map.py sets each scene's style to the studio's best style for what its line
  does (number -> stat, place -> map, A vs B -> versus/slider, ranking -> rank, running total -> ticker, AI chat / code ->
  typed, list -> montage, twist -> popout, ending -> share). So ALWAYS fill the data that style needs, even if you picked
  another style: "stat" for every number, "map" for every place, 2 media for every comparison, 3-5 media for every list,
  "ticker" for running totals, "rank" for rankings, "text" for quotes / prompts / code.
"""


def log(msg: str) -> None:
    print(f"[make_video] {msg}", flush=True)


def load_dotenv() -> None:
    env_file = ROOT / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def ask_gemini(script: str, n_scenes: int) -> dict[str, Any]:
    if not os.environ.get("GEMINI_API_KEY"):
        sys.exit("GEMINI_API_KEY is not set (put it in .env). It is needed to plan the edit.")
    from google import genai  # type: ignore
    from google.genai import types  # type: ignore

    from media_guard import gemini_client, gemini_generate

    client = gemini_client()
    prompt = PLAN_PROMPT.format(script=script, styles=json.dumps(list(STYLES)), n_scenes=n_scenes,
                                style_help=" ".join(f'"{k}" = {v}' for k, v in STYLES.items()))
    last: Exception | None = None
    log("planning the edit with Gemini ...")
    for _ in range(2):  # a second try if the answer was not usable JSON
        try:
            resp = gemini_generate(client, "pro", log=log, contents=prompt,
                                   config=types.GenerateContentConfig(response_mime_type="application/json", temperature=0.6))
            plan = json.loads(resp.text or "{}")
            if plan.get("scenes"):
                return plan
            last = RuntimeError("plan had no scenes")
        except (ValueError, RuntimeError) as exc:
            last = exc
            if "Gemini failed" in str(exc):
                break
    sys.exit(f"Could not get a plan from Gemini: {last}")


PUBLISH_PROMPT = """You help a fact-based Telugu YouTube Shorts channel (spoken Telangana Telugu; topics: facts, scams, military tech,
science) get views WITHOUT clickbait lies. Use Google Search to check the facts. Write in Markdown, in this order:

## Fact check
A table: | Claim in the script | Verdict (✅ correct / ⚠️ needs fix / ❓ could not verify) | Source (title + URL) |
One row per factual claim (numbers, dates, names, events). Be strict. If something is wrong, say what the correct fact is.

(The title and description are NOT written here: they go to title_and_description.txt, one of each.)

## Cover text
2 options of 2-4 big words for the thumbnail / first frame.

## Pinned comment
One question that makes people comment (opinion or experience), in Telangana Telugu.

## Hook check
Score the first sentence of the script for stopping the scroll (1-10). If below 8, suggest one stronger first line that uses
ONLY facts already in the script. Also say if the ending could loop back into the first line, with a one-line suggestion.

SCRIPT:
<<<
{script}
>>>
"""

IMPROVE_PROMPT = """Rewrite this Telugu YouTube Shorts script for maximum retention, keeping EVERY fact exactly as it is (no new
numbers, names or claims). Spoken Telangana Telugu, like the original. Rules: first sentence = the boldest fact or a
myth-bust ("అందరూ X అనుకుంటరు, కానీ..."), no intro; short sentences; tease the key reveal early and pay it off near the end;
speak to "మీరు / మీ అమ్మనాన్నలు"; mention Hyderabad/Telangana only if the original does; end with one comment question
and (for safety topics) "మీ ఫ్యామిలీ గ్రూప్ లో షేర్ చేయండి"; make the last line flow back into the first line. Same length (+-10%).
Return only the new script text.

ORIGINAL:
<<<
{script}
>>>
"""


def gemini_text(prompt: str, search: bool = False) -> str:
    from google import genai  # type: ignore
    from google.genai import types  # type: ignore

    from media_guard import gemini_client, gemini_generate

    client = gemini_client()
    cfg = types.GenerateContentConfig(temperature=0.5, tools=[types.Tool(google_search=types.GoogleSearch())] if search else None)
    resp = gemini_generate(client, "pro", log=log, contents=prompt, config=cfg)
    if not resp.text:
        raise RuntimeError("Gemini gave an empty answer")
    return resp.text


TITLE_DESC_PROMPT = """Write the YouTube title and description for this Telugu tech Short. Use Google Search to check every
fact and to find the real sources. Write EXACTLY ONE title and EXACTLY ONE description: no options, no numbering,
no alternatives, no extra sections beyond TITLE, DESCRIPTION and TAGS. Return only this text, nothing before or after it:

TITLE
<a natural Telugu / Tenglish title that contains keywords[0] anywhere. Under 70 characters. No emoji. Never end with
"| Telugu Tech" or any channel name. Don't copy the wording or the punctuation pattern of these recent titles:
{recent}>

DESCRIPTION
<line 1: English only, every keyword below and the main names, e.g. "AI Singularity explained in Telugu: Elon Musk, Sam Altman, AGI">
<2-3 lines: Telugu / Tenglish summary that matches the script's claims>
<if people are quoted: one line each, "Name (where, date): \"exact quote\"", only real dated quotes>
<"Sources:" then the real URLs, one per line>
<the credits block below, if any>
Send this to a friend in tech
<the closing comment question from the script, one line ending in ?>
<last line: 5-7 hashtags, always #TeluguTech #Tech #Shorts plus topic tags such as #AI #ElonMusk>

TAGS
<one line: 10-15 comma-separated YouTube tags, no '#', under 500 characters in total. Include every keyword
below exactly, the main names, and at least one Telugu tag such as "tech news Telugu" or "AI Telugu".>

No emoji at the top. No hashtags anywhere except the last line.

KEYWORDS (English, primary first): {keywords}

CREDITS:
{credits}

SCRIPT:
<<<
{script}
>>>
"""


def write_title_and_description(vdir: Path, script: str, credits: str, sb_path: Path) -> bool:
    """ONE title + ONE description + TAGS in title_and_description.txt, checked by scripts/check_publish_text.py.
    Returns False when the file still fails the check (the build then fails)."""
    meta = json.loads(sb_path.read_text(encoding="utf-8")).get("meta", {})
    kws = (meta.get("publish") or {}).get("keywords") or []
    out = vdir / "title_and_description.txt"
    from gate import originality
    recent = "\n".join(t["title"] for t in originality.load_log()["titles"][-10:])
    prompt = TITLE_DESC_PROMPT.format(keywords=", ".join(kws), credits=credits or "(none)", script=script, recent=recent)
    for attempt in range(2):
        try:
            text = gemini_text(prompt, search=True).strip().strip("`").strip()
        except Exception as exc:  # noqa: BLE001
            log(f"title/description: Gemini failed ({exc})")
            break
        out.write_text(text + "\n", encoding="utf-8")
        chk = subprocess.run([PY, "scripts/check_publish_text.py", str(out), "--storyboard", str(sb_path)],
                             cwd=ROOT, capture_output=True, text=True)
        print(chk.stdout, end="")
        if chk.returncode == 0:
            log(f"title + description: {out.relative_to(ROOT)} (one of each, check passed)")
            return True
        prompt += "\n\nYour last answer failed these checks; fix every one:\n" + chk.stdout
    log(f"title/description check FAILED: fix {out.relative_to(ROOT)} by hand, then run python scripts/check_publish_text.py "
        f"{out.relative_to(ROOT)} --storyboard {sb_path.relative_to(ROOT)}")
    return False


def write_publish_kit(vdir: Path, script: str, credits: str, sb: dict[str, Any] | None = None) -> None:
    """Fact check with sources, cover text, pinned comment, hook check + mandatory YT Studio checklist."""
    checklist_md = monetization.yt_studio_checklist(sb=sb)
    (vdir / "yt_studio_checklist.md").write_text(checklist_md, encoding="utf-8")
    try:
        text = gemini_text(PUBLISH_PROMPT.format(script=script), search=True)
        (vdir / "publish.md").write_text(text.rstrip() + "\n\n" + checklist_md, encoding="utf-8")
        log(f"publish kit: {(vdir / 'publish.md').relative_to(ROOT)} (fact check, pinned comment + YT Studio checklist)")
        if "⚠️" in text:
            log("FACT CHECK: some claims need a fix. Read publish.md before you upload.")
    except Exception as exc:  # noqa: BLE001
        log(f"publish kit skipped: {exc} (YT Studio checklist still saved to {(vdir / 'yt_studio_checklist.md').relative_to(ROOT)})")


# ---------------------------------------------------------------------------------------------
def norm(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip()


def fix_anchors(script: str, scenes: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Keep only anchors that really are in the script, in order. Scenes whose anchor is wrong are
    merged into the previous scene's time (the media is kept by turning them into extra beats)."""
    flat = norm(script)
    pos = -1
    out = []
    for i, sc in enumerate(scenes):
        a = norm(str(sc.get("anchorText", "")))
        if i == 0:
            sc["anchorText"] = ""
            out.append(sc)
            continue
        idx = flat.find(a, pos + 1) if a else -1
        if idx < 0 and a:
            # try a shorter anchor (first 2-3 words), Gemini sometimes adds a word
            words = a.split(" ")
            for k in (3, 2):
                if len(words) >= k:
                    idx = flat.find(" ".join(words[:k]), pos + 1)
                    if idx >= 0:
                        a = " ".join(words[:k])
                        break
        if idx < 0:
            log(f"scene {i + 1}: anchor '{sc.get('anchorText')}' not found in the script; dropped")
            continue
        if flat.count(a) > 1:
            # make it unique by extending with the next words
            tail = flat[idx:].split(" ")
            for k in range(len(a.split(" ")) + 1, min(len(tail), 8) + 1):
                cand = " ".join(tail[:k])
                if flat.count(cand) == 1:
                    a = cand
                    break
        sc["anchorText"] = a
        pos = idx
        out.append(sc)
    return out


MAX_WORDS = 9  # ~3 s of Telugu speech: a new picture at least this often keeps people watching


def split_long(script: str, scenes: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """A scene that covers too many words would sit on one picture too long: cut it in two with a
    full-screen shot of a photo for the same subject (a new, separate picture)."""
    flat = norm(script)
    words = flat.split(" ")
    starts = []
    for sc in scenes:
        a = sc.get("anchorText") or ""
        starts.append(len(flat[: flat.find(a)].split(" ")) - 1 if a else 0)
    out = []
    for k, sc in enumerate(scenes):
        out.append(sc)
        a, b = starts[k], (starts[k + 1] if k + 1 < len(scenes) else len(words))
        n_parts = max(1, -(-(b - a) // MAX_WORDS))
        for part in range(1, n_parts):
            w = a + round((b - a) * part / n_parts)
            for L in (3, 4, 5, 6):
                cand = " ".join(words[w:w + L])
                if flat.count(cand) == 1:
                    break
            else:
                continue
            extra = sc.get("_extra") or []
            if extra:  # hand-picked second shot from the media list
                ex = extra[(part - 1) % len(extra)]
                shots = ex if isinstance(ex, list) else [ex]  # one item, or a list = several shots
                out.append({"anchorText": cand, "style": "fullbleed", "mood": sc.get("mood", ""), "sticker": str(sc.get("_extraSticker", "")),
                            "media": [dict(m, query=m.get("query") or sc.get("anchorText", "")) for m in shots if isinstance(m, dict)]})
                continue
            reqs = [r for r in (sc.get("media") or []) if isinstance(r, dict)] or [{"type": "photo", "query": "Hyderabad city"}]
            r = reqs[part % len(reqs)]
            out.append({"anchorText": cand, "style": "fullbleed", "mood": sc.get("mood", ""), "sticker": "",
                        "media": [{"type": "photo", "query": f"{r.get('query', '')} close up".strip(), "expect": r.get("expect", r.get("query", ""))}]})
    return out


VIDEO_EXTS = (".mp4", ".webm", ".mov", ".m4v")


def pinned_item(r: dict[str, Any], base: str, backup: dict[str, Any]) -> dict[str, Any]:
    """A hand-picked media item (media list / plan entry with "url"). Downloaded as is: no automated search
    and no Gemini check (only the burned-text guard for clips). If the URL fails, the normal search runs."""
    url = str(r["url"]).strip()
    video = str(r.get("type", "")).lower() in ("video", "footage", "news", "clip") or "youtube.com" in url or "youtu.be" in url \
        or url.lower().split("?")[0].endswith(VIDEO_EXTS)
    usage = str(r.get("usage") or ("fair_use" if str(r.get("license", "")).lower() in ("", "fair use", "fair-use", "fair_use") else "licensed"))
    common = {"pinned": True, "optional": True, "credit": str(r.get("credit", "")), "license": str(r.get("license", "")),
              "page": str(r.get("page") or ""), "provider": str(r.get("provider") or ""), "usage": usage,
              "expect": norm(str(r.get("expect", "")))}
    if usage == "fair_use":
        common["fairUse"] = {"purpose": str(r.get("purpose") or "news commentary, discussed in our own Telugu narration"),
                             "credit": str(r.get("credit") or "auto")}
    if video:
        start = float(r.get("startSec", 0) or 0)
        end = float(r.get("endSec", 0) or 0)
        dur = (end - start) if end > start else float(r.get("durationSec", 4) or 4)
        if usage == "fair_use":
            dur = min(dur, 4.0)
        item = {"kind": "video_url", "url": url, "out": f"{base}_pin.mp4", "startSec": start, "durationSec": round(dur, 2),
                "maxHeight": 1080, **common, "fallback": [backup["out"], "assets/images/bg_dark.png"]}
    else:
        item = {"kind": "image_url", "url": url, "out": f"{base}_pin.jpg", "maxSize": 1920, **common,
                "fallbackSearch": {k: v for k, v in backup.items() if k not in ("out", "fallback")}, "fallback": ["assets/images/bg_dark.png"]}
    return item


def load_media_list_meta(path: str) -> dict[str, Any]:
    """Optional top-level "meta" of a media list (voice file, sound, captions...): merged into the storyboard meta."""
    if not path:
        return {}
    m = json.loads(Path(path).read_text(encoding="utf-8")).get("meta")
    return m if isinstance(m, dict) else {}


def load_media_list(path: str) -> list[dict[str, Any]]:
    """media_lists/NAME.json: {"scenes": [{"anchor": "...", "media": [...], "extra": [...], "edit": {...}}]}"""
    if not path:
        return []
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    return [x for x in (data.get("scenes") or []) if isinstance(x, dict) and x.get("anchor")]


EDIT_SCENE_KEYS = ("style", "sticker", "kicker", "label", "text", "mood", "grade", "stat", "versus", "map", "sameAs")


def apply_media_list(plan: dict[str, Any], entries: list[dict[str, Any]]) -> int:
    """Pins hand-picked media and edit choices onto the plan's scenes (matched by anchorText)."""
    pinned = 0
    for e in entries:
        anchor = norm(str(e["anchor"]))
        sc = next((x for x in plan.get("scenes") or [] if norm(str(x.get("anchorText", ""))) == anchor), None)
        if sc is None:
            log(f"media list: no plan scene starts with '{e['anchor']}' (skipped)")
            continue
        if isinstance(e.get("media"), list):
            sc["media"] = [dict(m, query=m.get("query") or sc.get("anchorText", "")) for m in e["media"] if isinstance(m, dict)]
            pinned += 1 if any(m.get("url") for m in sc["media"]) else 0
        if isinstance(e.get("extra"), list):
            sc["_extra"] = [m for m in e["extra"] if isinstance(m, (dict, list))]
        if e.get("extraSticker"):
            sc["_extraSticker"] = str(e["extraSticker"])
        ed = e.get("edit") or {}
        for k in EDIT_SCENE_KEYS:
            if k in ed:
                sc[k] = ed[k]
        if "style" in ed:
            sc["_pinStyle"] = True  # chosen by hand: the style map keeps it
        sc["_edit"] = {k: ed[k] for k in ("motion", "transition", "fx", "startSec") if k in ed}
    return pinned


def media_items(name: str, i: int, reqs: list[dict[str, Any]]) -> tuple[list[str], list[dict[str, Any]], list[str]]:
    """Returns (paths used by the scene, meta.media entries, photo paths) with backups for every request."""
    paths, items, photos = [], [], []
    for k, r in enumerate(reqs[:5]):
        typ = str(r.get("type", "photo")).lower()
        q = norm(str(r.get("query", "")))[:80] or "city skyline india"
        expect = norm(str(r.get("expect", ""))) or q
        base = f"assets/fetched/{name}/s{i:02d}_{k}"
        backup = {"kind": "image_search", "query": q, "expect": expect, "out": f"{base}_photo.jpg",
                  "provider": "wikimedia,openverse,pexels,pixabay,unsplash,flickr", "minWidth": 900, "optional": True,
                  "fallback": ["assets/images/bg_dark.png"]}
        # no-key web image search only for a named film / person / event (news items, or photos of a named subject)
        if typ in ("photo", "news") and (typ == "news" or r.get("web") or subject_names(q)) and r.get("web") is not False:
            backup["webSearch"] = True
            backup["fairUse"] = {"purpose": f"news commentary: {expect}, discussed in our own Telugu narration", "credit": "auto"}
        if r.get("url"):
            items.append(pinned_item(r, base, backup))
            out = items[-1]["out"]
            paths.append(out)
            if items[-1]["kind"] == "image_url":
                photos.append(out)
            else:
                photos.append(backup["out"])
                items.append(backup)  # a still of the same subject for still-only styles (searched)
            continue
        photos.append(backup["out"])
        if typ == "photo":
            items.append(backup)
            paths.append(backup["out"])
            continue
        if typ == "news":
            vid = {"kind": "video_search", "provider": "youtube", "query": f"{q} news", "expect": expect,
                   "out": f"{base}_news.mp4", "durationSec": 4, "pickBest": True, "searchSec": 60, "maxHeight": 1080,
                   "optional": True, "fallback": [backup["out"], "assets/images/bg_dark.png"],
                   "fairUse": {"purpose": f"news commentary: {expect}, discussed in our own Telugu narration", "credit": "auto"}}
        else:
            vid = {"kind": "video_search", "provider": "pexels,pixabay,wikimedia,archive", "query": q, "expect": expect,
                   "out": f"{base}_clip.mp4", "durationSec": 5, "maxHeight": 1080, "optional": True,
                   "fallback": [backup["out"], "assets/images/bg_dark.png"]}
        items += [backup, vid]
        paths.append(vid["out"])
    return paths, items, photos


def build_scene(name: str, i: int, sc: dict[str, Any]) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    style = str(sc.get("style", "fullbleed")).lower()
    if style not in STYLES:
        style = "fullbleed"
    reqs = [r for r in (sc.get("media") or []) if isinstance(r, dict)]
    paths, items, photos = media_items(name, i, reqs[:5] if style == "montage" else reqs)
    if sc.get("_same"):
        # pay-off / callback: reuse the earlier scene's pictures (no new download)
        paths, photos, items = list(sc["_same"][0]), list(sc["_same"][1]), []
    m0 = paths[0] if paths else "assets/images/bg_dark.png"
    p0 = photos[0] if photos else "assets/images/bg_dark.png"  # UI styles draw their background as a still
    sc["_paths"] = (paths, photos)
    sticker = norm(str(sc.get("sticker", "")))[:40]
    label = norm(str(sc.get("label", "")))[:40] or sticker
    kicker = norm(str(sc.get("kicker", "")))[:28]
    sides = ["left", "right", "left"]
    if style == "window":
        typ, props = "pro_window", {"media": m0, "kicker": kicker, "label": label}
    elif style == "cards":
        labels = [label] + [norm(str(r.get("label", ""))) for r in reqs[1:]]
        typ = "pro_cards"
        props = {"items": [{"media": p, "from": sides[k], "label": (labels[k] if k < len(labels) and labels[k] else (sticker if k == 0 else "")), **({"atSec": 0.7 * k} if k else {})}
                           for k, p in enumerate(paths or [m0])]}
    elif style == "versus":
        v = sc.get("versus") or {}
        b = paths[1] if len(paths) > 1 else m0
        typ, props = "pro_versus", {"a": {"media": m0, "label": str(v.get("a", ""))[:24]}, "b": {"media": b, "label": str(v.get("b", ""))[:24]}, "prompt": str(v.get("prompt", sticker))[:40]}
    elif style == "stat":
        st = sc.get("stat") or {}
        try:
            val = float(st.get("value", 0))
        except (TypeError, ValueError):
            val = 0
        typ, props = "pro_stat_card", {"media": m0, "kicker": kicker, "value": int(val) if val == int(val) else val,
                                        "prefix": str(st.get("prefix", "")), "suffix": str(st.get("suffix", "")),
                                        "label": str(st.get("label", label))[:40], "from": sides[i % 2]}
    elif style == "phone":
        typ, props = "pro_phone", {"caller": "Unknown Number", "number": "+91 9••••• ••087", "bg": p0, "sticker": sticker, "stickerAtSec": 1.2}
    elif style == "payment":
        try:
            amt = int(float(sc.get("amount") or 10000))
        except (TypeError, ValueError):
            amt = 10000
        typ, props = "pro_payment", {"amount": amt, "bg": p0, "warnAtSec": 2.0}
    elif style == "mystery":
        typ, props = "pro_mystery", {"media": m0, "sticker": sticker or "ఇది ఏంటో తెలుసా? 🤔", "kicker": kicker}
        if sc.get("revealAtSec") is not None:
            props["revealAtSec"] = float(sc["revealAtSec"])
    elif style == "rank":
        typ, props = "pro_rank", {"rank": int(sc.get("rank") or 1), "media": m0, "label": label, "kicker": kicker}
    elif style == "slider":
        b = paths[1] if len(paths) > 1 else m0
        v = sc.get("versus") or {}
        typ, props = "pro_slider", {"a": {"media": m0, "label": str(v.get("a", ""))[:24]}, "b": {"media": b, "label": str(v.get("b", ""))[:24]}}
    elif style == "ticker":
        tk = sc.get("ticker") or {}
        try:
            fr, to = float(tk.get("from", 0)), float(tk.get("to", 0))
        except (TypeError, ValueError):
            fr, to = 0.0, 0.0
        typ, props = "pro_ticker", {"media": p0, "from": fr, "to": to or 100000, "prefix": str(tk.get("prefix", "")), "suffix": str(tk.get("suffix", "")), "label": str(tk.get("label", label))[:40], "kicker": kicker or "LIVE"}
    elif style == "typed":
        typ, props = "pro_typed", {"media": p0, "text": norm(str(sc.get("text", sticker)))[:60], "kicker": kicker}
    elif style == "map":
        mp = sc.get("map") if isinstance(sc.get("map"), dict) else {}
        typ = "pro_map"
        props = {k: mp[k] for k in ("camera", "pins", "routes", "rings", "highlight", "outlines") if isinstance(mp.get(k), list)}
        if props.get("outlines") and "camera" in props and not any(o.get("fit") is False for o in props["outlines"] if isinstance(o, dict)):
            props.pop("camera")  # outlines frame themselves
        props.update({"kicker": kicker, "sticker": sticker})
        for it in items:  # a map needs no downloads
            it["_drop"] = True
    elif style == "montage":
        typ, props = "pro_montage", {"media": paths or [m0], "accelerate": True, "sticker": sticker}
    elif style == "popout":
        typ = "pro_popout"
        cut = f"assets/cutouts/{name}/s{i:02d}.png"
        glow = {"danger": "#EF4444", "tech": "#38BDF8", "proud": "#FF9933", "warm": "#FDBA74"}.get(str(sc.get("grade", "")).lower(), "#F5C518")
        props = {"image": p0, "cutout": cut, "sticker": sticker, "kicker": kicker, "glow": glow}
        sc["_cutout"] = {"src": p0, "out": cut, "keepFrame": True, "fallback": p0}
    elif style == "share":
        typ, props = "pro_share", {"group": "ఫ్యామిలీ ❤️", "sticker": sticker, "bg": p0}
    elif style == "article":
        head = norm(str(sc.get("headline") or sticker or sc.get("anchorText") or label))[:110]
        hl = norm(str(sc.get("highlight") or label or ""))[:40]
        typ, props = "pro_vox_article", {"media": p0, "headline": head, "highlight": hl if hl and hl.lower() in head.lower() else "",
                                         "date": norm(str(sc.get("date", "")))[:16], "source": kicker or "NEWS REPORT",
                                         "body": norm(str(sc.get("body", "")))[:160]}
    elif style == "odometer":
        st = sc.get("stat") or {}
        try:
            val = float(st.get("value", 0))
        except (TypeError, ValueError):
            val = 0
        typ, props = "pro_scroll_number", {"media": p0, "value": str(int(val) if val == int(val) else val),
                                           "prefix": str(st.get("prefix", "")), "suffix": str(st.get("suffix", "")),
                                           "eyebrow": kicker, "subhead": str(st.get("label", label))[:40]}
    elif style == "character":
        typ = "pro_minimal_char"
        cut = f"assets/cutouts/{name}/s{i:02d}.png"
        props = {"media": p0, "cutout": cut, "name": label or sticker, "role": kicker}
        sc["_cutout"] = {"src": p0, "out": cut, "keepFrame": True, "fallback": p0}
    elif style == "hero":
        badges = [norm(str(b))[:18] for b in (sc.get("badges") or []) if str(b).strip()][:3]
        typ, props = "pro_faceless_hero", {"media": p0, "backdropWord": (kicker or sticker or "WHO")[:10],
                                           "caption": label or sticker, "badges": badges}
    elif style == "protocol":
        cap = norm(str(sc.get("text") or label or sticker))[:85]
        hl = norm(str(sc.get("highlight") or sticker))[:32]
        typ, props = "pro_ab_protocol", {"media": p0, "kicker": kicker or "SYSTEM ARCHITECTURE",
                                         "stepTitle": (sticker or label or "HOW IT CONNECTS")[:26],
                                         "caption": cap, "highlight": hl if hl and hl.lower() in cap.lower() else ""}
    elif style == "orbital":
        cap = norm(str(sc.get("text") or label or sticker))[:85]
        hl = norm(str(sc.get("highlight") or sticker))[:32]
        pillars = [norm(str(b))[:12] for b in (sc.get("badges") or []) if str(b).strip()][:3] or ["CORE", "DATA", "SCALE"]
        typ, props = "pro_ab_orbital", {"media": p0, "kicker": kicker or "CORE ARCHITECTURE",
                                        "pillars": pillars, "caption": cap,
                                        "highlight": hl if hl and hl.lower() in cap.lower() else ""}
    elif style == "split_pill":
        pill = norm(str(sc.get("headline") or sticker or label or kicker))[:64]
        cap = norm(str(sc.get("text") or label))[:85]
        typ, props = "pro_ab_split_pill", {"media": m0, "pillText": pill or "Watch what happens here",
                                           "caption": cap if cap != pill else ""}
    else:
        typ, props = "pro_fullbleed", {"media": m0, "kicker": kicker, "sticker": sticker}
        if len(paths) > 1:  # more pictures for this beat: the scene cuts to them (~1.2-2 s a shot)
            props["alts"] = paths[1:4]
    scene = {"id": f"s{i:02d}_{style}", "engine": "remotion", "type": typ, "durationSec": 3.0,
             # hard cuts on the word; a whip / flash only at section changes (every 4th scene)
             "transition": "cut" if i == 0 or i % 4 else ("flash" if str(sc.get("mood", "")).lower() == "reveal" else "whip"),
             "transitionDurationSec": 0.2, "props": props}
    if sc.get("anchorText"):
        scene["anchorText"] = sc["anchorText"]
    mood = str(sc.get("mood", "")).lower()
    if mood == "reveal" and isinstance(scene.get("props"), dict) and sc.get("_orig") is not None:
        scene["props"].setdefault("fx", ["light_leak"])  # warm light-leak flash on reveal moments
    if mood in {"calm", "tension", "reveal", "drive", "heartbeat", "proud"}:
        scene["mood"] = mood
    grade = str(sc.get("grade", "")).lower()
    if grade in {"danger", "tech", "warm", "proud", "none"}:
        scene["props"]["grade"] = grade
    ed = sc.get("_edit") or {}
    if ed.get("transition") and i > 0:
        scene["transition"] = str(ed["transition"])
    if ed.get("motion"):
        scene["props"]["motion"] = str(ed["motion"])
    if isinstance(ed.get("fx"), list):
        scene["props"]["fx"] = [str(x) for x in ed["fx"]]
    if ed.get("startSec") is not None:
        scene["props"]["startSec"] = float(ed["startSec"])
    return scene, items


def build_storyboard(name: str, script: str, plan: dict[str, Any], voice_style: str) -> dict[str, Any]:
    base = json.loads((ROOT / "examples" / "ai_voice_scam.json").read_text(encoding="utf-8"))
    meta = {k: v for k, v in base["meta"].items() if k not in ("media", "thumbnail", "sources", "cutouts")}
    meta["title"] = str(plan.get("title") or name)
    kws = [str(k).strip() for k in (plan.get("keywords") or []) if str(k).strip()]
    meta["publish"] = {"keywords": kws[:5]}  # validator R20; scripts/check_publish_text.py checks the title / description
    meta["tts"] = {**meta["tts"], "script": script,
                   "style": voice_style or ("Speak like a friendly 28-year-old Hyderabadi / Telangana urban creator: " + str(plan.get("voiceStyle", "conversational, clear, natural pauses")) + ", natural and human:")}
    meta["fairUse"] = {"maxClipSec": 4, "maxSharePct": 50,
                       "note": "News excerpts: max 4 s each, muted, shown inside frames under our own Telugu commentary, on-screen Source credit, credits.txt in the description."}
    meta["cutouts"] = []
    scenes, media, seen = [], [], set()
    cutouts: list[dict[str, Any]] = []
    scene_media: list[tuple[list[str], list[str]]] = []
    popouts = 0
    qcount: dict[str, int] = {}
    raw = [dict(x, _orig=k) for k, x in enumerate(plan.get("scenes") or []) if isinstance(x, dict)]
    orig_map: dict[int, int] = {}
    # the first words of every paragraph: a new section starts there (one smooth move between sections)
    para_starts = [" ".join(norm(p).split()[:2]) for p in re.split(r"\n\s*\n", script) if p.strip()]
    for i, sc in enumerate(split_long(script, fix_anchors(script, raw))):
        if str(sc.get("style", "")).lower() == "popout":
            popouts += 1
            if popouts > 2 and sc.get("_beat") in (None, "story"):  # keep it special; the style map may need more
                sc["style"] = "fullbleed"
        try:
            ref = int(sc.get("sameAs") or 0)
        except (TypeError, ValueError):
            ref = 0
        if ref > 0 and (ref - 1) in orig_map:
            sc["_same"] = scene_media[orig_map[ref - 1]]
        scene, items = build_scene(name, i, sc)
        if i > 0 and not (sc.get("_edit") or {}).get("transition"):
            anchor = norm(str(sc.get("anchorText", "")))
            if str(sc.get("mood", "")).lower() == "reveal" and str(scenes[-1].get("mood", "")) != "reveal":
                scene["transition"], scene["transitionDurationSec"] = "fadeblack", 0.2  # a black blink before a reveal
            elif any(ps and anchor.startswith(ps) for ps in para_starts):
                scene["transition"], scene["transitionDurationSec"] = ("zoom" if len(scenes) % 2 else "whip"), 0.25
            else:
                scene["transition"] = "cut"  # clean cuts on the words
        if sc.get("_orig") is not None and sc["_orig"] not in orig_map:
            orig_map[sc["_orig"]] = len(scene_media)
        scene_media.append(sc.get("_paths") or ([], []))
        if sc.get("_cutout"):
            cutouts.append(sc.pop("_cutout"))
        scenes.append(scene)
        items = [it for it in items if not it.pop("_drop", False)]
        for it in items:
            if it["kind"] == "image_search":
                key = it["query"].lower().replace(" close up", "")
                if qcount.get(key):
                    it["skip"] = qcount[key]
                qcount[key] = qcount.get(key, 0) + 1
            if it["out"] not in seen:
                seen.add(it["out"])
                media.append(it)
    meta["media"] = media
    meta["cutouts"] = cutouts
    return {"meta": meta, "scenes": scenes}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("script", help="text file with the Telugu script")
    ap.add_argument("--name", default="")
    ap.add_argument("--plan-only", action="store_true")
    ap.add_argument("--plan", default="", help="use this plan JSON instead of asking Gemini")
    ap.add_argument("--media-list", default="", help="media_lists/NAME.json: hand-picked media + edit per scene (see docs/MAKE_VIDEO.md)")
    ap.add_argument("--voice-style", default="")
    ap.add_argument("--series", default="", help='e.g. "Part 3": small tag on the first scene')
    ap.add_argument("--improve", action="store_true", help="only write a stronger draft of your script (same facts) to videos/<name>/script_suggested.txt")
    ap.add_argument("--no-publish-kit", action="store_true")
    ap.add_argument("--preview", action="store_true", help="half-size preview + the full final gate on it (QA_PREVIEW.json); "
                    "the final is the same command without --preview, and only re-renders at full size")
    args = ap.parse_args()

    os.chdir(ROOT)
    load_dotenv()
    script_path = Path(args.script)
    script = script_path.read_text(encoding="utf-8-sig").strip()
    script = re.sub(r"[ \t]*([—–]|…)[ \t]*", r" \1 ", script.replace("**", ""))
    script = re.sub(r"[ \t]{2,}", " ", script)
    if len(script) < 20:
        sys.exit("The script file is empty or too short.")
    mon_findings = monetization.check_script_text(script)
    for mf in mon_findings:
        log(str(mf))
    mon_errors = [mf for mf in mon_findings if mf.level == "ERROR"]
    if mon_errors:
        sys.exit(f"Monetization check failed ({len(mon_errors)} error(s)): fix advertiser-blocked or policy-violating lines above before building.")
    name = re.sub(r"[^A-Za-z0-9_-]+", "_", args.name or script_path.stem).strip("_").lower() or "video"
    vdir = ROOT / "videos" / name
    vdir.mkdir(parents=True, exist_ok=True)
    (ROOT / "assets" / "fetched" / name).mkdir(parents=True, exist_ok=True)

    if args.improve:
        if not os.environ.get("GEMINI_API_KEY"):
            sys.exit("GEMINI_API_KEY is not set (put it in .env).")
        out = vdir / "script_suggested.txt"
        out.write_text(gemini_text(IMPROVE_PROMPT.format(script=script)).strip() + "\n", encoding="utf-8")
        log(f"suggested script: {out.relative_to(ROOT)}. Read it, keep what you like in your own .txt, then run make_video on that file.")
        return 0

    words = len(script.split())
    n_scenes = max(6, min(30, round(words / 3.1 / 3.2)))
    if args.plan:
        plan = json.loads(Path(args.plan).read_text(encoding="utf-8"))
    else:
        plan = ask_gemini(script, n_scenes)
    (vdir / "plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2), encoding="utf-8")
    ml = args.media_list or (str(ROOT / "media_lists" / f"{name}.json") if (ROOT / "media_lists" / f"{name}.json").exists() else "")
    if ml:
        log(f"media list {ml}: hand-picked media pinned on {apply_media_list(plan, load_media_list(ml))} scene(s)")

    # STYLE MAP (docs/STYLE_MAP.md): every scene gets the best style for its beat that we can build
    pinned = {i for i, x in enumerate(plan.get("scenes") or []) if isinstance(x, dict) and x.get("_pinStyle")}
    smap = style_map.pick_make_video_styles(script, plan, pinned)
    (vdir / "style_map.json").write_text(json.dumps(smap, ensure_ascii=False, indent=2), encoding="utf-8")
    changed = [r for r in smap if r.get("chosen") != r.get("planned")]
    log(f"style map: {len(changed)}/{len(smap)} scene style(s) changed to the best for their line (videos/{name}/style_map.json)")
    for r in changed:
        log(f"  s{r['scene']:02d} {r['beat']}: {r['planned']} -> {r['chosen']}  ({r['line'][:40]})")
    for r in smap:
        for miss in r.get("missing") or []:
            log(f"  s{r['scene']:02d} {r['beat']}: best style not buildable, {miss} (add it to plan.json and re-run with --plan)")

    sb = build_storyboard(name, script, plan, args.voice_style)
    for k, v in load_media_list_meta(ml).items():  # e.g. voiceSource "file" + voiceover, sound
        sb["meta"][k] = {**sb["meta"][k], **v} if isinstance(v, dict) and isinstance(sb["meta"].get(k), dict) else v
    if args.series and sb["scenes"]:
        sb["scenes"][0]["props"]["kicker"] = args.series[:20]
    if sb["scenes"]:
        # loop ending: the last scene shows the hook's picture again, so the replay flows on
        first_media = next((v for k, v in sb["scenes"][0]["props"].items() if k in ("media", "bg")), "")
        last = sb["scenes"][-1]
        if first_media and last["type"] in ("pro_fullbleed", "pro_window"):
            if isinstance(first_media, list):  # a montage hook: run its shots so the LAST one is the first frame
                fm = [x for x in first_media if isinstance(x, str)]
                last["props"]["media"] = fm[1 % len(fm)]
                if last["type"] == "pro_fullbleed" and len(fm) > 1:
                    last["props"]["alts"] = fm[2:]
                    last["props"]["loopTo"] = fm[0]  # however long the scene is, it ends on the first frame
            else:
                last["props"]["media"] = first_media
    sb_path = vdir / "storyboard.json"
    sb_path.write_text(json.dumps(sb, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    # shots.json: line + style per shot, for delivery.json "shots" (the final gate checks the style map on it)
    # a planned scene's line spans its anchor to the next planned anchor; the extra shots split_long adds
    # inside a long scene are marked "continues" (same beat, a second picture)
    pscenes = [x for x in plan.get("scenes") or [] if isinstance(x, dict)]
    plan_line = {norm(str(x.get("anchorText", ""))): ln for x, ln in zip(pscenes, style_map.scene_lines(script, pscenes))}
    pin_anchors = {norm(str(x.get("anchorText", ""))) for x in pscenes if x.get("_pinStyle")}
    shots = []
    for s, ln in zip(sb["scenes"], style_map.scene_lines(script, sb["scenes"])):
        a = norm(str(s.get("anchorText", "")))
        sh: dict[str, Any] = {"id": s["id"], "line": plan_line.get(a, ln), "style": s["type"], "durationSec": s.get("durationSec")}
        if a not in plan_line and shots:
            sh["continues"] = shots[-1]["id"]
        if a in pin_anchors:
            sh["pinned"] = "style set by hand in the media list"
        shots.append(sh)
    (vdir / "shots.json").write_text(json.dumps(shots, ensure_ascii=False, indent=2), encoding="utf-8")
    style_errors = [f for f in style_map.shot_findings(json.loads((vdir / "shots.json").read_text(encoding="utf-8")))
                    if f.level == "ERROR"]
    for f in style_errors:
        log(str(f))
    if style_errors:  # fail now, not after a 40-minute render (the final gate runs the same check)
        sys.exit(f"Style map: {len(style_errors)} shot(s) don't use the best style for their line (see above). Add the missing "
                 f"data (stat / map / 2 media ...) to videos/{name}/plan.json and re-run with --plan videos/{name}/plan.json, "
                 f"or pin a style by hand in a media list.")
    log(f"storyboard: {sb_path.relative_to(ROOT)} ({len(sb['scenes'])} scenes, {len(sb['meta']['media'])} media requests)")

    val = subprocess.run(["node", "scripts/validate_storyboard.mjs", str(sb_path)], cwd=ROOT)
    if val.returncode != 0:
        sys.exit("The storyboard did not pass validation (see above). Fix videos/<name>/plan.json and re-run with --plan.")
    (vdir / "yt_studio_checklist.md").write_text(monetization.yt_studio_checklist(sb=sb), encoding="utf-8")
    if not args.no_publish_kit and os.environ.get("GEMINI_API_KEY"):
        write_publish_kit(vdir, script, "", sb=sb)
    if args.plan_only:
        log("plan only: look at the storyboard, then run again without --plan-only (add --plan videos/%s/plan.json to keep this plan)" % name)
        return 0

    out_dir = f"out/{name}"
    rcmd = [PY, "scripts/render_local.py", "--storyboard", str(sb_path.relative_to(ROOT)), "--out-dir", out_dir]
    rc = subprocess.run(rcmd + (["--preview"] if args.preview else []), cwd=ROOT).returncode
    if rc != 0:
        return rc
    if args.preview:
        prev = ROOT / out_dir / "preview_video_vertical.mp4"
        dst = vdir / f"{name}_preview.mp4"
        shutil.copy2(prev, dst)
        for extra in ("credits.txt", "contact_sheet_preview.jpg", "qa_report_preview.json"):
            if (ROOT / out_dir / extra).exists():
                shutil.copy2(ROOT / out_dir / extra, vdir / extra)
        if not args.no_publish_kit and os.environ.get("GEMINI_API_KEY") and not (vdir / "title_and_description.txt").exists():
            credits = (vdir / "credits.txt").read_text(encoding="utf-8") if (vdir / "credits.txt").exists() else ""
            write_title_and_description(vdir, script, credits, sb_path)
        delivery = vdir / "delivery.json"
        if not delivery.exists():
            log(f"preview: videos/{name}/{name}_preview.mp4. Write videos/{name}/delivery.json now and run "
                f"python3 scripts/final_gate.py videos/{name}/delivery.json --preview {dst.relative_to(ROOT)} before showing it")
            return 3
        gate_rc = subprocess.run([PY, "scripts/final_gate.py", str(delivery), "--preview", str(dst)], cwd=ROOT).returncode
        if gate_rc != 0:
            log(f"PREVIEW GATE FAILED: see videos/{name}/QA_PREVIEW.json. Fix before showing the preview.")
            return gate_rc
        log(f"preview ready: videos/{name}/{name}_preview.mp4 passed every gate check (QA_PREVIEW.json). "
            "Wait for 'go', then run the same command without --preview for the full-size final.")
        return 0
    final = ROOT / out_dir / "final_video_vertical.mp4"
    if final.exists():
        shutil.copy2(final, vdir / f"{name}.mp4")
        for extra in ("credits.txt", "qa_report.json", "contact_sheet.jpg"):
            if (ROOT / out_dir / extra).exists():
                shutil.copy2(ROOT / out_dir / extra, vdir / extra)
        if not args.no_publish_kit and os.environ.get("GEMINI_API_KEY") and (vdir / "credits.txt").exists():
            write_publish_kit(vdir, script, (vdir / "credits.txt").read_text(encoding="utf-8"))
        if not args.no_publish_kit:
            credits = (vdir / "credits.txt").read_text(encoding="utf-8") if (vdir / "credits.txt").exists() else ""
            if not os.environ.get("GEMINI_API_KEY"):
                log(f"write videos/{name}/title_and_description.txt by hand (one title, one description) and run scripts/check_publish_text.py on it")
            elif not write_title_and_description(vdir, script, credits, sb_path):
                return 1
        log(f"rendered: videos/{name}/{name}.mp4  (title + description: videos/{name}/title_and_description.txt; fact check: videos/{name}/publish.md)")
        # FINAL GATE (docs/FINAL_GATE.md): no video is a final without QA_PASS.json
        delivery = vdir / "delivery.json"
        if not delivery.exists():
            log(f"NOT A FINAL YET: write videos/{name}/delivery.json (see scripts/final_gate.py) and run "
                f"python3 scripts/final_gate.py videos/{name}/delivery.json")
            return 3
        gate_rc = subprocess.run([PY, "scripts/final_gate.py", str(delivery)], cwd=ROOT).returncode
        if gate_rc != 0:
            log(f"FINAL GATE FAILED: see videos/{name}/QA_FAIL.json. Fix and re-run; do not show this as a final.")
            return gate_rc
        log(f"done: videos/{name}/{name}.mp4 passed the final gate (QA_PASS.json)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
