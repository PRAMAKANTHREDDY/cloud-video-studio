#!/usr/bin/env python3
"""
Telugu captions from the SCRIPT, timed to the voice. No speech-recognition model.

Why: Whisper "hears" Telugu speech and writes Hindi/Devanagari, so captions were switched off.
We already know every word (meta.tts.script), so we only need timing:

  1. ffmpeg `silencedetect` finds the pauses in the final voiceover.
  2. Each word gets a weight = number of Telugu syllables (aksharas); numbers/English by length.
  3. Words are laid out on "speech time" (audio minus pauses) proportionally to their weight,
     then mapped back to real time, so pauses fall between words, and sentence ends snap onto
     the nearest detected pause.
  4. Words are grouped into short pages (2-3 words, never across a sentence end) and written as an
     .ass subtitle in the trending Shorts style: big bold text, thick outline, the word being
     spoken highlighted in the accent color with a small pop.

KEYWORD MODE (default for the tech channel, docs/TECH_SHORTS_PLAYBOOK.md): no Telugu script on
screen. `meta.captions.mode = "keywords"` shows big English / Tenglish keyword captions instead
(2-3 words, bold, ~92 px, thick outline, the key word in yellow), each one timed to the moment the
voice says its anchor word:
  "captions": { "enabled": true, "mode": "keywords", "fontPx": 92,
                "keywords": [ { "text": "10 LAKH satellites", "key": "10 LAKH", "anchor": "పది" },
                              { "text": "SPACE lo DATA CENTRE", "key": "SPACE", "atSec": 2.4 } ] }
The voice is still aligned word by word (for scene anchors); only the keyword pages are drawn.

Light enough to run anywhere (only ffmpeg + Python stdlib). Used by CI before stitching.

Usage:
  python3 scripts/script_captions.py --voice out/voiceover.wav --script-file script.txt \
      --out out/captions.ass --width 1080 --height 1920 [--words-per-page 3] [--accent "#F5C518"]
  python3 scripts/script_captions.py --voice out/voiceover.wav --storyboard storyboard.json --out out/captions.ass
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

TELUGU_BASE = re.compile(r"[అ-ఔక-హౘ-ౚౠౡ]")
VIRAMA = "్"
SENTENCE_END = re.compile(r"[.!?।]+[\"'”’)]*$|\.\.\.$|…$")
CLAUSE_END = re.compile(r"[,;:—–-]+[\"'”’)]*$")


def syllables(word: str) -> float:
    """Approximate spoken length of a word in syllables."""
    count = 0
    chars = list(word)
    for i, ch in enumerate(chars):
        if TELUGU_BASE.match(ch):
            # consonant after a virama forms a conjunct with the previous one -> same syllable
            if i > 0 and chars[i - 1] == VIRAMA:
                continue
            count += 1
    latin = re.sub(r"[^A-Za-z0-9]", "", word)
    if latin:
        count += max(1, round(len(latin) / 2.6)) if not latin.isdigit() else len(latin) * 1.2
    return float(max(count, 1))


def detect_pauses(voice: Path, noise_db: float, min_pause: float) -> tuple[list[tuple[float, float]], float]:
    proc = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(voice), "-af", f"silencedetect=noise={noise_db}dB:d={min_pause}", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    err = proc.stderr
    dur_m = re.search(r"Duration: (\d+):(\d+):([\d.]+)", err)
    total = int(dur_m.group(1)) * 3600 + int(dur_m.group(2)) * 60 + float(dur_m.group(3)) if dur_m else 0.0
    starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    pauses = []
    for i, s in enumerate(starts):
        e = ends[i] if i < len(ends) else total
        pauses.append((max(0.0, s), min(total, e)))
    return pauses, total


def tokenize(script: str) -> list[str]:
    text = re.sub(r"\s+", " ", script.replace("‌", "")).strip()
    return [w for w in text.split(" ") if w and re.search(r"[\wఀ-౿]", w)]


def align(words: list[str], pauses: list[tuple[float, float]], total: float) -> list[dict]:
    """Script words -> times. Pauses in the voice are matched to word boundaries (preferring sentence /
    clause ends) with a small monotonic alignment, then words are spread by syllable weight only BETWEEN
    matched pauses. A timing error can no longer build up across the whole voiceover: it resets at every
    matched pause, so scene cuts and captions stay on the spoken word."""
    speech: list[tuple[float, float]] = []
    cur = 0.0
    for s, e in pauses:
        if s - cur > 0.03:
            speech.append((cur, s))
        cur = max(cur, e)
    if total - cur > 0.03:
        speech.append((cur, total))
    if not speech:
        speech = [(0.0, total)]
    speech_total = sum(e - s for s, e in speech) or total or 1.0

    def speech_to_real(t: float, right: bool = False) -> float:
        acc = 0.0
        for k, (s, e) in enumerate(speech):
            seg = e - s
            last = k == len(speech) - 1
            if t < acc + seg - 1e-9 or (not right and t <= acc + seg + 1e-9) or last:
                return min(e, s + max(0.0, t - acc))
            acc += seg
        return speech[-1][1]

    # interior pauses (between two stretches of speech) in speech-time
    interior: list[tuple[float, float, float]] = []  # (speech time, pause start, pause length)
    acc = 0.0
    for k in range(len(speech) - 1):
        acc += speech[k][1] - speech[k][0]
        interior.append((acc, speech[k][1], speech[k + 1][0] - speech[k][1]))

    weights = [syllables(w) for w in words]
    total_w = sum(weights) or 1.0
    cum = []
    run = 0.0
    for wt in weights:
        run += wt
        cum.append(run / total_w)
    n_b = max(0, len(words) - 1)  # boundary j sits after word j
    bonus = [3.0 if SENTENCE_END.search(words[j]) else 2.0 if CLAUSE_END.search(words[j]) else 0.0 for j in range(n_b)]

    M = len(interior)
    INF = float("inf")
    skip = [1.0 + 3.0 * min(1.0, p[2]) for p in interior]

    def match(m: int, j: int) -> float:
        d = abs(cum[j] - interior[m][0] / speech_total)
        return INF if d > 0.06 else 100.0 * d - bonus[j]

    # dp[m][j]: best cost using the first m pauses and the first j boundaries
    dp = [[0.0] * (n_b + 1) for _ in range(M + 1)]
    bt = [[0] * (n_b + 1) for _ in range(M + 1)]  # 0 = boundary unused, 1 = pause skipped, 2 = matched
    for m in range(1, M + 1):
        dp[m][0] = dp[m - 1][0] + skip[m - 1]
        bt[m][0] = 1
        for j in range(1, n_b + 1):
            best, how = dp[m][j - 1], 0
            c = dp[m - 1][j] + skip[m - 1]
            if c < best:
                best, how = c, 1
            mc = match(m - 1, j - 1)
            if mc < INF:
                c = dp[m - 1][j - 1] + mc
                if c < best:
                    best, how = c, 2
            dp[m][j], bt[m][j] = best, how
    knots: list[tuple[float, float]] = []  # (weight fraction, speech time) at matched boundaries
    m, j = M, n_b
    while m > 0 and j > 0:
        how = bt[m][j]
        if how == 2:
            knots.append((cum[j - 1], interior[m - 1][0]))
            m, j = m - 1, j - 1
        elif how == 1:
            m -= 1
        else:
            j -= 1
    knots.reverse()
    knots = [(0.0, 0.0)] + knots + [(1.0, speech_total)]

    def w_to_speech(f: float) -> float:
        for (f0, t0), (f1, t1) in zip(knots, knots[1:]):
            if f <= f1 + 1e-12:
                return t0 + (t1 - t0) * ((f - f0) / (f1 - f0) if f1 > f0 else 0.0)
        return speech_total

    out = []
    prev = 0.0
    for w, c in zip(words, cum):
        a, b = w_to_speech(prev), w_to_speech(c)
        out.append({"text": w, "start": speech_to_real(a, right=True), "end": speech_to_real(b)})
        prev = c
    for i in range(1, len(out)):
        out[i]["start"] = max(out[i]["start"], out[i - 1]["start"] + 0.04)
        out[i - 1]["end"] = max(out[i - 1]["start"] + 0.06, min(out[i - 1]["end"], out[i]["start"]))
    print(f"[captions] aligned {len(knots) - 2} of {M} pauses to word boundaries", file=sys.stderr)
    return out


def pages(words: list[dict], per_page: int, max_chars: int) -> list[list[dict]]:
    result: list[list[dict]] = []
    buf: list[dict] = []
    for w in words:
        if buf and (len(buf) >= per_page or sum(len(x["text"]) for x in buf) + len(w["text"]) > max_chars):
            # never leave a number or a tiny word dangling at the end of a page ("కాల్ వస్తే 3 | సెకన్లు")
            if len(buf) > 1 and (re.fullmatch(r"[\d.,%₹]+", buf[-1]["text"]) or len(buf[-1]["text"]) <= 2):
                carry = [buf.pop()]
            else:
                carry = []
            result.append(buf)
            buf = carry
        buf.append(w)
        if SENTENCE_END.search(w["text"]) or CLAUSE_END.search(w["text"]):
            result.append(buf)
            buf = []
    if buf:
        result.append(buf)
    return result


def ass_time(t: float) -> str:
    t = max(0.0, t)
    h = int(t // 3600)
    m = int((t % 3600) // 60)
    s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def ass_color(hex_color: str) -> str:
    h = hex_color.lstrip("#")
    if len(h) != 6:
        h = "F5C518"
    r, g, b = h[0:2], h[2:4], h[4:6]
    return f"&H00{b}{g}{r}".upper()


def clean(word: str) -> str:
    # drop trailing ellipses/commas on screen; keep ! and ?
    w = re.sub(r"(\.\.\.|…|[,;:।.])+$", "", word)
    return w.replace("{", "(").replace("}", ")")


def merge_short_pages(pg: list[list[dict]], min_sec: float, max_words: int, max_chars: int) -> list[list[dict]]:
    """Readability: a caption page must stay on screen at least min_sec. Short pages merge into the next one
    (never past a sentence end, never over max_words / max_chars)."""
    if min_sec <= 0:
        return pg
    out: list[list[dict]] = []
    for page in pg:
        if out:
            prev = out[-1]
            dur = prev[-1]["end"] - prev[0]["start"]
            fits = len(prev) + len(page) <= max_words and sum(len(x["text"]) for x in prev + page) <= max_chars
            if dur < min_sec and fits and not SENTENCE_END.search(prev[-1]["text"]):
                out[-1] = prev + page
                continue
        out.append(list(page))
    return out


def write_ass(words: list[dict], out: Path, width: int, height: int, per_page: int, accent: str, font: str,
              min_page_sec: float = 0.0, size_px: int = 0, margin_px: int = 0) -> int:
    u = min(width, height) / 1080
    vertical = height > width
    size = size_px or round((92 if vertical else 66) * u)
    outline = round((7 if vertical else 5) * u)
    # sit inside the caption band used by the pro templates (above the Shorts UI)
    margin_v = margin_px or round((540 if vertical else 110) * u)
    margin_lr = round((90 if vertical else 160) * u)
    max_chars = 26 if vertical else 40
    acc = ass_color(accent)
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {width}
PlayResY: {height}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Pop,{font},{size},&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,-1,0,0,0,100,100,0,0,1,{outline},{round(3 * u)},2,{margin_lr},{margin_lr},{margin_v},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = []
    pg = merge_short_pages(pages(words, per_page, max_chars), min_page_sec, per_page + 1, max_chars)
    for pi, page in enumerate(pg):
        page_end = page[-1]["end"]
        next_start = pg[pi + 1][0]["start"] if pi + 1 < len(pg) else page_end + 0.4
        # hold the page through short gaps so captions don't flicker
        hold_end = next_start if next_start - page_end < 0.35 else page_end + 0.15
        for wi, w in enumerate(page):
            start = w["start"]
            end = page[wi + 1]["start"] if wi + 1 < len(page) else hold_end
            parts = []
            for k, x in enumerate(page):
                t = clean(x["text"])
                if k == wi:
                    parts.append("{\\c" + acc + "&\\fscx108\\fscy108}" + t + "{\\c&H00FFFFFF&\\fscx100\\fscy100}")
                else:
                    parts.append(t)
            text = " ".join(parts)
            if wi == 0:
                # page pop-in
                text = "{\\fscx82\\fscy82\\t(0,90,\\fscx100\\fscy100)}" + text
            lines.append(f"Dialogue: 0,{ass_time(start)},{ass_time(max(end, start + 0.05))},Pop,,0,0,0,,{text}")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(header + "\n".join(lines) + "\n", encoding="utf-8")
    return len(lines)


TELUGU_ANY = re.compile(r"[\u0C00-\u0C7F]")
KEY_YELLOW = "#FFD60A"


def _norm(w: str) -> str:
    return re.sub(r"[^\wఀ-౿]", "", w.replace("\u200c", "")).lower()


def keyword_pages(words: list[dict], keywords: list, total: float, hold: float = 1.6) -> list[dict]:
    """Keyword list -> timed pages. Each keyword starts on its anchor word (searched forward from the
    previous keyword) or at atSec, and stays until the next one (min 0.8 s, max `hold` s)."""
    out: list[dict] = []
    k0 = 0
    for kw in keywords:
        if isinstance(kw, str):
            kw = {"text": kw}
        text = str(kw.get("text", "")).strip()
        if not text:
            continue
        if TELUGU_ANY.search(text):
            raise SystemExit(f"[captions] keyword '{text}' has Telugu script. On-screen text must be English or Tenglish (Latin letters).")
        start = None
        if isinstance(kw.get("atSec"), (int, float)):
            start = float(kw["atSec"])
        elif kw.get("anchor"):
            # an anchor may be several spoken words ("కుక్క ఎవరు"): match them as a run of consecutive words
            parts = [_norm(x) for x in str(kw["anchor"]).split() if _norm(x)]
            n = len(parts)
            for j in range(k0, len(words) - max(0, n - 1)):
                if parts and all(parts[q] in _norm(words[j + q]["text"]) for q in range(n)):
                    start, k0 = words[j]["start"], j + n
                    break
            if start is None:
                print(f"[captions] WARN anchor '{kw['anchor']}' for '{text}' not found after word {k0}; placed after the previous keyword", file=sys.stderr)
        if start is None:
            if not out and kw.get("anchor"):
                # never let a missed anchor drop a late caption onto the first frame (hook rule)
                print(f"[captions] WARN skipping '{text}': its anchor was not found and it would land on 0:00", file=sys.stderr)
                continue
            start = (out[-1]["end"] if out else 0.0)
        n_words = len(text.split())
        if n_words > 5:
            print(f"[captions] WARN keyword '{text}' has {n_words} words; keep 2-3 (at most 5 for running captions)", file=sys.stderr)
        out.append({"text": text, "key": str(kw.get("key", "")).strip(), "start": max(0.0, start), "end": 0.0,
                    "hold": float(kw.get("holdSec", hold))})
    out.sort(key=lambda x: x["start"])
    for i, pg in enumerate(out):
        nxt = out[i + 1]["start"] if i + 1 < len(out) else total
        pg["end"] = max(pg["start"] + 0.8, min(nxt, pg["start"] + pg["hold"]))
        if i + 1 < len(out):
            pg["end"] = min(pg["end"], max(nxt, pg["start"] + 0.3))
    return out


def write_keywords_ass(pg: list[dict], out: Path, width: int, height: int, accent: str, font: str,
                       size_px: int = 0, margin_px: int = 0) -> int:
    """Big, bold, outlined English / Tenglish keywords. Key word in yellow, others white, pop-in."""
    u = min(width, height) / 1080
    vertical = height > width
    size = size_px or round((92 if vertical else 72) * u)
    size = max(round(80 * u), min(round(100 * u), size)) if vertical else size
    outline = round(8 * u)
    margin_v = margin_px or round((620 if vertical else 120) * u)
    margin_lr = round(70 * u)
    acc = ass_color(accent or KEY_YELLOW)
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {width}
PlayResY: {height}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Key,{font},{size},&H00FFFFFF,&H00FFFFFF,&H00000000,&H78000000,-1,0,0,0,100,100,1,0,1,{outline},{round(4 * u)},2,{margin_lr},{margin_lr},{margin_v},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = []
    for p in pg:
        text = p["text"].upper().replace("{", "(").replace("}", ")")
        key = p["key"].upper()
        if key and key in text:
            a = text.index(key)
            text = text[:a] + "{\\c" + acc + "&}" + key + "{\\c&H00FFFFFF&}" + text[a + len(key):]
        elif not key:  # no key given: the first word is the key word
            first, _, rest = text.partition(" ")
            text = "{\\c" + acc + "&}" + first + "{\\c&H00FFFFFF&}" + (" " + rest if rest else "")
        # frame 1 of the video must be complete (hook rule): the first keyword is already full size
        pop = "" if p["start"] < 0.05 else "{\\fscx72\\fscy72\\t(0,110,\\fscx106\\fscy106)\\t(110,190,\\fscx100\\fscy100)}"
        lines.append(f"Dialogue: 0,{ass_time(p['start'])},{ass_time(p['end'])},Key,,0,0,0,,{pop}{text}")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(header + "\n".join(lines) + "\n", encoding="utf-8")
    return len(lines)


def load_script(args: argparse.Namespace) -> tuple[str, dict]:
    meta: dict = {}
    if args.storyboard:
        sb = json.loads(Path(args.storyboard).read_text(encoding="utf-8"))
        meta = sb.get("meta") or {}
    if args.script_file:
        return Path(args.script_file).read_text(encoding="utf-8"), meta
    cap = meta.get("captions") or {}
    script = cap.get("script") or (meta.get("tts") or {}).get("script") or ""
    return str(script), meta


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--voice", required=True)
    ap.add_argument("--storyboard", default="")
    ap.add_argument("--script-file", default="")
    ap.add_argument("--out", default="out/captions.ass")
    ap.add_argument("--words-json", default="", help="optional: also write word timings as JSON")
    ap.add_argument("--width", type=int, default=0)
    ap.add_argument("--height", type=int, default=0)
    ap.add_argument("--words-per-page", type=int, default=0)
    ap.add_argument("--accent", default="")
    ap.add_argument("--font", default="Noto Sans Telugu")
    ap.add_argument("--noise-db", type=float, default=-34.0)
    ap.add_argument("--min-pause", type=float, default=0.16)
    args = ap.parse_args()

    script, meta = load_script(args)
    if not script.strip():
        print("[captions] No script text found (meta.captions.script or meta.tts.script); skipping captions.", file=sys.stderr)
        return 0
    cap = meta.get("captions") or {}
    width = args.width or int(meta.get("width", 1080))
    height = args.height or int(meta.get("height", 1920))
    per_page = args.words_per_page or int(cap.get("wordsPerPage", 3 if height > width else 5))
    accent = args.accent or str(cap.get("accent") or (meta.get("theme") or {}).get("accent") or "#F5C518")

    words = tokenize(script)
    pauses, total = detect_pauses(Path(args.voice), args.noise_db, args.min_pause)
    if total <= 0:
        print(f"[captions] Could not read duration of {args.voice}", file=sys.stderr)
        return 1
    timed = align(words, pauses, total)
    mode = str(cap.get("mode", "script")).lower()
    if mode == "keywords":
        kws = cap.get("keywords") or []
        if not kws:
            print("[captions] mode 'keywords' needs meta.captions.keywords (2-3 word English/Tenglish pages).", file=sys.stderr)
            return 2
        pg = keyword_pages(timed, kws, total, float(cap.get("holdSec", 1.6) or 1.6))
        n = write_keywords_ass(pg, Path(args.out), width, height, str(cap.get("accent") or KEY_YELLOW),
                               str(cap.get("font") or "Noto Sans Black"), int(cap.get("fontPx", 0) or 0),
                               int(cap.get("marginBottomPx", 0) or 0))
        if args.words_json:
            Path(args.words_json).write_text(json.dumps(timed, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"[captions] keywords: {n} pages over {total:.2f}s -> {args.out}")
        return 0
    if TELUGU_ANY.search(script) and not cap.get("allowTeluguScript"):
        print("[captions] The script is Telugu, and the channel rule is NO Telugu script on screen. "
              "Use \"mode\": \"keywords\" with English/Tenglish keyword pages (or set allowTeluguScript: true).", file=sys.stderr)
        return 2
    n = write_ass(timed, Path(args.out), width, height, per_page, accent, args.font,
                  float(cap.get("minPageSec", 0) or 0), int(cap.get("fontPx", 0) or 0),
                  int(cap.get("marginBottomPx", 0) or 0))
    if args.words_json:
        Path(args.words_json).write_text(json.dumps(timed, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"[captions] {len(words)} words, {len(pauses)} pauses, {total:.2f}s audio -> {n} caption events in {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
