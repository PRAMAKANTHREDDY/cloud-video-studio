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
       photos  -> Wikimedia / Openverse (+ Pexels / Pixabay if you add their keys to .env)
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
      "amount": 20000
    }}
  ]
}}

Rules:
- About {n_scenes} scenes (one every 2.5-4 seconds of speech, about 7-11 words each). Scenes follow the script in order.
  The first scene's anchorText is the first words of the script. Each anchorText must appear in the script exactly once and after the previous one.
- Styles: {style_help}
  Never make a scene that is only big text. Every scene shows a real picture, footage or a UI (phone/payment/share). Vary the styles; no style more than 3 times in a row.
- Media: every non-UI scene needs 1 media item ("cards" 1-3, "versus" exactly 2, others 1).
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
- Retention (this channel is fact-based; never invent facts, numbers or claims that are not in the script):
  * Scene 1 is the hook: the single most striking real visual of the whole topic (news or footage), sticker = the boldest fact
    from the script in 2-4 words. No intro, no logo, no title card.
  * Change the picture every 2-3 seconds. Prefer moving footage and news over stills.
  * Tease, then pay off: if the script reveals something later, the early stickers raise the question ("ఎందుకు?", "అసలు ట్విస్ట్ 👀")
    and the reveal scene uses mood "reveal".
  * Last scene: the comment question or share line of the script as the sticker, and reuse the hook's media type/query so the
    loop back to the opening feels seamless.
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

    client = genai.Client()
    prompt = PLAN_PROMPT.format(script=script, styles=json.dumps(list(STYLES)), n_scenes=n_scenes,
                                style_help=" ".join(f'"{k}" = {v}' for k, v in STYLES.items()))
    models = [m for m in [os.environ.get("CVS_PLAN_MODEL"), "gemini-pro-latest", "gemini-flash-latest"] if m]
    last: Exception | None = None
    for model in models:
        try:
            log(f"planning the edit with {model} ...")
            resp = client.models.generate_content(
                model=model, contents=prompt,
                config=types.GenerateContentConfig(response_mime_type="application/json", temperature=0.6),
            )
            plan = json.loads(resp.text or "{}")
            if plan.get("scenes"):
                return plan
        except Exception as exc:  # noqa: BLE001
            last = exc
            log(f"{model} failed: {exc}")
    sys.exit(f"Could not get a plan from Gemini: {last}")


PUBLISH_PROMPT = """You help a fact-based Telugu YouTube Shorts channel (spoken Telangana Telugu; topics: facts, scams, military tech,
science) get views WITHOUT clickbait lies. Use Google Search to check the facts. Write in Markdown, in this order:

## Fact check
A table: | Claim in the script | Verdict (✅ correct / ⚠️ needs fix / ❓ could not verify) | Source (title + URL) |
One row per factual claim (numbers, dates, names, events). Be strict. If something is wrong, say what the correct fact is.

## Titles (pick one)
3 YouTube Shorts titles, max 60 characters each, Telugu with English keywords people search, curiosity + a number when the
script has one. Every title must be true to the script.

## Cover text
2 options of 2-4 big words for the thumbnail / first frame.

## Description
3-4 lines in Telugu+English, then "Sources:" with the URLs from the fact check, then the credits block:
{credits}
then 8-12 hashtags (#telugu #telanganatelugu plus topic tags).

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

    client = genai.Client()
    cfg = types.GenerateContentConfig(temperature=0.5, tools=[types.Tool(google_search=types.GoogleSearch())] if search else None)
    last: Exception | None = None
    for model in [m for m in [os.environ.get("CVS_PLAN_MODEL"), "gemini-pro-latest", "gemini-flash-latest"] if m]:
        try:
            resp = client.models.generate_content(model=model, contents=prompt, config=cfg)
            if resp.text:
                return resp.text
        except Exception as exc:  # noqa: BLE001
            last = exc
            log(f"{model} failed: {exc}")
    raise RuntimeError(f"Gemini failed: {last}")


def write_publish_kit(vdir: Path, script: str, credits: str) -> None:
    """Fact check with sources, 3 titles, cover text, description + hashtags, pinned comment, hook check."""
    try:
        text = gemini_text(PUBLISH_PROMPT.format(script=script, credits=credits or "(credits.txt is written after the render)"), search=True)
        (vdir / "publish.md").write_text(text, encoding="utf-8")
        log(f"publish kit: {(vdir / 'publish.md').relative_to(ROOT)} (fact check, titles, description, hashtags)")
        if "⚠️" in text:
            log("FACT CHECK: some claims need a fix. Read publish.md before you upload.")
    except Exception as exc:  # noqa: BLE001
        log(f"publish kit skipped: {exc}")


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
            reqs = [r for r in (sc.get("media") or []) if isinstance(r, dict)] or [{"type": "photo", "query": "Hyderabad city"}]
            r = reqs[part % len(reqs)]
            out.append({"anchorText": cand, "style": "fullbleed", "mood": sc.get("mood", ""), "sticker": "",
                        "media": [{"type": "photo", "query": f"{r.get('query', '')} close up".strip(), "expect": r.get("expect", r.get("query", ""))}]})
    return out


def media_items(name: str, i: int, reqs: list[dict[str, Any]]) -> tuple[list[str], list[dict[str, Any]], list[str]]:
    """Returns (paths used by the scene, meta.media entries, photo paths) with backups for every request."""
    paths, items, photos = [], [], []
    for k, r in enumerate(reqs[:3]):
        typ = str(r.get("type", "photo")).lower()
        q = norm(str(r.get("query", "")))[:80] or "city skyline india"
        expect = norm(str(r.get("expect", ""))) or q
        base = f"assets/fetched/{name}/s{i:02d}_{k}"
        backup = {"kind": "image_search", "query": q, "expect": expect, "out": f"{base}_photo.jpg",
                  "provider": "wikimedia,openverse,pexels,pixabay", "minWidth": 900, "optional": True,
                  "fallback": ["assets/images/bg_dark.png"]}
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
    paths, items, photos = media_items(name, i, reqs)
    m0 = paths[0] if paths else "assets/images/bg_dark.png"
    p0 = photos[0] if photos else "assets/images/bg_dark.png"  # UI styles draw their background as a still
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
    elif style == "share":
        typ, props = "pro_share", {"group": "ఫ్యామిలీ ❤️", "sticker": sticker, "bg": p0}
    else:
        typ, props = "pro_fullbleed", {"media": m0, "kicker": kicker, "sticker": sticker}
    scene = {"id": f"s{i:02d}_{style}", "engine": "remotion", "type": typ, "durationSec": 3.0,
             "transition": "cut" if i == 0 else ["swipe", "cut", "whip", "cut"][i % 4], "props": props}
    if sc.get("anchorText"):
        scene["anchorText"] = sc["anchorText"]
    mood = str(sc.get("mood", "")).lower()
    if mood in {"calm", "tension", "reveal", "drive", "heartbeat", "proud"}:
        scene["mood"] = mood
    grade = str(sc.get("grade", "")).lower()
    if grade in {"danger", "tech", "warm", "proud", "none"}:
        scene["props"]["grade"] = grade
    return scene, items


def build_storyboard(name: str, script: str, plan: dict[str, Any], voice_style: str) -> dict[str, Any]:
    base = json.loads((ROOT / "examples" / "ai_voice_scam.json").read_text(encoding="utf-8"))
    meta = {k: v for k, v in base["meta"].items() if k not in ("media", "thumbnail", "sources", "cutouts")}
    meta["title"] = str(plan.get("title") or name)
    meta["tts"] = {**meta["tts"], "script": script,
                   "style": voice_style or ("Speak like a friendly 28-year-old Hyderabadi / Telangana urban creator: " + str(plan.get("voiceStyle", "conversational, clear, natural pauses")) + ", natural and human:")}
    meta["fairUse"] = {"maxClipSec": 4, "maxSharePct": 50,
                       "note": "News excerpts: max 4 s each, muted, shown inside frames under our own Telugu commentary, on-screen Source credit, credits.txt in the description."}
    meta["cutouts"] = []
    scenes, media, seen = [], [], set()
    qcount: dict[str, int] = {}
    for i, sc in enumerate(split_long(script, fix_anchors(script, list(plan.get("scenes") or [])))):
        scene, items = build_scene(name, i, sc)
        scenes.append(scene)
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
    return {"meta": meta, "scenes": scenes}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("script", help="text file with the Telugu script")
    ap.add_argument("--name", default="")
    ap.add_argument("--plan-only", action="store_true")
    ap.add_argument("--plan", default="", help="use this plan JSON instead of asking Gemini")
    ap.add_argument("--voice-style", default="")
    ap.add_argument("--series", default="", help='e.g. "Part 3": small tag on the first scene')
    ap.add_argument("--improve", action="store_true", help="only write a stronger draft of your script (same facts) to videos/<name>/script_suggested.txt")
    ap.add_argument("--no-publish-kit", action="store_true")
    args = ap.parse_args()

    os.chdir(ROOT)
    load_dotenv()
    script_path = Path(args.script)
    script = script_path.read_text(encoding="utf-8-sig").strip()
    if len(script) < 20:
        sys.exit("The script file is empty or too short.")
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

    sb = build_storyboard(name, script, plan, args.voice_style)
    if args.series and sb["scenes"]:
        sb["scenes"][0]["props"]["kicker"] = args.series[:20]
    if sb["scenes"]:
        # loop ending: the last scene shows the hook's picture again, so the replay flows on
        first_media = next((v for k, v in sb["scenes"][0]["props"].items() if k in ("media", "bg")), "")
        last = sb["scenes"][-1]
        if first_media and last["type"] in ("pro_fullbleed", "pro_window"):
            last["props"]["media"] = first_media
    sb_path = vdir / "storyboard.json"
    sb_path.write_text(json.dumps(sb, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    log(f"storyboard: {sb_path.relative_to(ROOT)} ({len(sb['scenes'])} scenes, {len(sb['meta']['media'])} media requests)")

    val = subprocess.run(["node", "scripts/validate_storyboard.mjs", str(sb_path)], cwd=ROOT)
    if val.returncode != 0:
        sys.exit("The storyboard did not pass validation (see above). Fix videos/<name>/plan.json and re-run with --plan.")
    if not args.no_publish_kit and os.environ.get("GEMINI_API_KEY"):
        write_publish_kit(vdir, script, "")
    if args.plan_only:
        log("plan only: look at the storyboard, then run again without --plan-only (add --plan videos/%s/plan.json to keep this plan)" % name)
        return 0

    out_dir = f"out/{name}"
    rc = subprocess.run([PY, "scripts/render_local.py", "--storyboard", str(sb_path.relative_to(ROOT)), "--out-dir", out_dir], cwd=ROOT).returncode
    if rc != 0:
        return rc
    final = ROOT / out_dir / "final_video_vertical.mp4"
    if final.exists():
        shutil.copy2(final, vdir / f"{name}.mp4")
        for extra in ("credits.txt", "qa_report.json", "contact_sheet.jpg"):
            if (ROOT / out_dir / extra).exists():
                shutil.copy2(ROOT / out_dir / extra, vdir / extra)
        if not args.no_publish_kit and os.environ.get("GEMINI_API_KEY") and (vdir / "credits.txt").exists():
            write_publish_kit(vdir, script, (vdir / "credits.txt").read_text(encoding="utf-8"))
        log(f"done: videos/{name}/{name}.mp4  (titles, description, hashtags and fact check: videos/{name}/publish.md)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
