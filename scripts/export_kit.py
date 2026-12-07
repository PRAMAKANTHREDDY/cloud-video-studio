#!/usr/bin/env python3
"""Export an editing kit, so a video can be finished by hand in CapCut or DaVinci Resolve (~15 min).

It takes a video that the studio has already prepared (voice, word timings, downloaded media,
optionally rendered scenes) and writes one folder with everything in timeline order:

    voice.wav                 the voiceover (the same take, no new TTS)
    music_bed.wav, sfx_track.wav, sfx/   music and sound effects as separate stems (if made)
    captions.srt              Telugu captions, 2-4 words a line, timed to the spoken words
    words.json                word timestamps
    media/NN_<scene>_<k>.mp4|.jpg   every chosen clip / picture, clips already cut to their shot length
    media/original/           the uncut downloads
    rendered/NN_<scene>.mp4   the studio's own render of each scene (maps, number cards, ...)
    shot_list.csv, shot_list.md   number, start-end, spoken line, file, treatment, source, credit, licence
    credits.txt, description.txt  credits (fair-use section first) and a ready-to-paste description
    rough_cut.mp4             the studio's full render, for reference (if it exists)
    VERIFY.txt                the checks this script ran on the kit

Usage:
    python scripts/export_kit.py --work out/ai_cinema_v2 --out exports/ai_cinema
    (--work is the folder render_local.py used; it holds storyboard.resolved.json, voiceover.wav, ...)

No timeline file (FCPXML / EDL) is written: it cannot be test-imported here, so the shot list is the
reliable way to place the shots (see docs/EDIT_IN_CAPCUT.md).
"""
from __future__ import annotations

import argparse
import csv
import json
import math
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
MARKER = ".export_kit"
VIDEO_EXTS = (".mp4", ".mov", ".webm", ".m4v", ".mkv")
SHOT_MIN = 1.2  # seconds; the same rule the fullbleed template uses


def run(cmd: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")


def probe(path: Path) -> dict[str, Any]:
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height", "-of", "json", str(path)])
    if r.returncode != 0:
        return {}
    try:
        return json.loads(r.stdout)
    except ValueError:
        return {}


def duration(path: Path) -> float:
    try:
        return float(probe(path).get("format", {}).get("duration", 0) or 0)
    except (TypeError, ValueError):
        return 0.0


def is_video(p: str) -> bool:
    return p.lower().endswith(VIDEO_EXTS)


def srt_time(t: float) -> str:
    t = max(0.0, t)
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def clock(t: float) -> str:
    m, s = divmod(max(0.0, t), 60)
    return f"{int(m):02d}:{s:05.2f}"


def scene_shots(scene: dict[str, Any], dur: float) -> list[tuple[float, float, str]]:
    """(offset, length, media path) for each shot, mirroring how the templates cut a scene."""
    p = scene.get("props") or {}
    typ = str(scene.get("type", ""))
    s = lambda v: v if isinstance(v, str) and v else ""
    if typ == "pro_montage":
        media = [m for m in (p.get("media") or []) if s(m)]
        if not media:
            return []
        ratio = 0.72 if p.get("accelerate") else 1.0
        w = [ratio ** i for i in range(len(media))]
        tot = sum(w)
        out, t = [], 0.0
        for m, wi in zip(media, w):
            ln = dur * wi / tot
            out.append((t, ln, m))
            t += ln
        return out
    if typ == "pro_fullbleed":
        first = s(p.get("media")) or s(p.get("video")) or s(p.get("image"))
        alls = [first] + [a for a in (p.get("alts") or []) if s(a) and a != first]
        alls = [a for a in alls if a]
        loop_to = s(p.get("loopTo"))
        n = max(1, min(len(alls) + (1 if loop_to else 0), math.floor(dur / SHOT_MIN + 1e-9)))
        shots = ([a for a in alls if a != loop_to][: n - 1] + [loop_to]) if loop_to else alls[:n]
        per = math.ceil(dur * 30 / n) / 30
        return [(i * per, (dur - i * per) if i == n - 1 else per, m) for i, m in enumerate(shots)]
    if typ == "pro_cards":
        items = [it for it in (p.get("items") or []) if isinstance(it, dict)]
        return [(0.0, dur, s(it.get("media")) or s(it.get("image"))) for it in items if s(it.get("media")) or s(it.get("image"))]
    if typ in ("pro_versus", "pro_slider"):
        out = []
        for side in ("a", "b"):
            d = p.get(side) or {}
            m = s(d.get("media")) or s(d.get("image")) if isinstance(d, dict) else ""
            if m:
                out.append((0.0, dur, m))
        return out
    m = s(p.get("media")) or s(p.get("image")) or s(p.get("video")) or s(p.get("bg")) or s(p.get("bgImage"))
    return [(0.0, dur, m)] if m else []


TREAT = {
    "pro_fullbleed": "full screen, one slow push-in (100% to 108%)",
    "pro_montage": "fast cuts, one slow push per shot",
    "pro_cards": "photo cards slide in on a blurred copy (use rendered/ clip, or stack the pictures)",
    "pro_window": "framed window with a lower-third label (or use the rendered/ clip)",
    "pro_stat_card": "number counts up on a glass card (use the rendered/ clip)",
    "pro_map": "animated map (use the rendered/ clip)",
    "pro_mystery": "picture blurred with a big ? (use the rendered/ clip)",
    "pro_versus": "split screen, top vs bottom (use the rendered/ clip)",
    "pro_slider": "before / after slider (use the rendered/ clip)",
    "pro_typed": "text types on (use the rendered/ clip)",
}


def caption_lines(words: list[dict[str, Any]]) -> list[tuple[float, float, str]]:
    """2-4 words a line; a line also ends at punctuation or after 1.6 s."""
    lines, cur = [], []
    for w in words:
        cur.append(w)
        txt = str(w.get("text", ""))
        span = float(cur[-1]["end"]) - float(cur[0]["start"])
        end_punct = bool(re.search(r"[.!?,…—:;]$", txt))
        if len(cur) >= 4 or (len(cur) >= 2 and (end_punct or span > 1.6)):
            lines.append(cur)
            cur = []
    if cur:
        if lines and len(cur) == 1 and len(lines[-1]) < 5:
            lines[-1].extend(cur)
        else:
            lines.append(cur)
    out = []
    for i, ln in enumerate(lines):
        st, en = float(ln[0]["start"]), float(ln[-1]["end"])
        if i + 1 < len(lines):
            en = min(en, float(lines[i + 1][0]["start"]))
        out.append((st, max(en, st + 0.3), " ".join(str(w["text"]) for w in ln)))
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--work", required=True, help="the folder render_local.py used (storyboard.resolved.json, voiceover.wav, ...)")
    ap.add_argument("--out", required=True, help="kit folder to write, e.g. exports/ai_cinema")
    ap.add_argument("--storyboard", default="", help="default: <work>/storyboard.resolved.json")
    args = ap.parse_args()

    work = Path(args.work)
    out = Path(args.out)
    sb_path = Path(args.storyboard) if args.storyboard else work / "storyboard.resolved.json"
    sb = json.loads(sb_path.read_text(encoding="utf-8"))
    meta, scenes = sb.get("meta") or {}, sb.get("scenes") or []
    voice = work / "voiceover.wav"
    if not voice.exists():
        sys.exit(f"no voiceover in {work} (run render_local.py first)")

    # a clean folder every time (only ever deletes a folder this script made)
    if out.exists():
        if not (out / MARKER).exists():
            sys.exit(f"{out} exists and was not made by export_kit.py; pick another --out")
        shutil.rmtree(out)
    (out / "media" / "original").mkdir(parents=True)
    (out / "rendered").mkdir()
    (out / MARKER).write_text("made by scripts/export_kit.py\n", encoding="utf-8")

    manifest = {}
    mpath = work / "media_manifest.json"
    if mpath.exists():
        for e in json.loads(mpath.read_text(encoding="utf-8")).get("items", []):
            manifest[str(e.get("out", "")).replace("\\", "/")] = e

    # scene times: the stitched timeline if there is one, else the storyboard durations
    tl_path = work / "final_video_vertical.timeline.json"
    timeline = json.loads(tl_path.read_text(encoding="utf-8")) if tl_path.exists() else None
    if timeline and len(timeline) == len(scenes):
        times = [(float(t["start"]), float(t["duration"])) for t in timeline]
    else:
        times, t = [], 0.0
        for sc in scenes:
            d = float(sc.get("durationSec") or 3.0)
            times.append((t, d))
            t += d
    total = times[-1][0] + times[-1][1] if times else 0.0

    # audio
    shutil.copyfile(voice, out / "voice.wav")
    snd = work / "_sound"
    for name in ("music_bed.wav", "sfx_track.wav"):
        if (snd / name).exists():
            shutil.copyfile(snd / name, out / name)
    if (snd / "_sfx_lib").exists():
        shutil.copytree(snd / "_sfx_lib", out / "sfx")

    # words + captions
    words_path = work / "captions.words.json"
    words = json.loads(words_path.read_text(encoding="utf-8")) if words_path.exists() else []
    shutil.copyfile(words_path, out / "words.json") if words_path.exists() else None
    srt = []
    for i, (st, en, txt) in enumerate(caption_lines(words), 1):
        srt.append(f"{i}\n{srt_time(st)} --> {srt_time(en)}\n{txt}\n")
    (out / "captions.srt").write_text("\n".join(srt), encoding="utf-8")

    def spoken(a: float, b: float) -> str:
        return " ".join(str(w["text"]) for w in words if a - 0.05 <= float(w["start"]) < b - 0.05)

    # rendered scenes (the studio's graphics: maps, cards, numbers)
    clips_dir = work / "clips"
    rendered = {}
    if clips_dir.exists():
        for f in sorted(clips_dir.glob("*.mp4")):
            m = re.match(r"(\d+)_(.+)\.mp4$", f.name)
            if m:
                rendered[m.group(2)] = f

    rows: list[dict[str, Any]] = []
    originals: dict[str, str] = {}
    shot_no = 0
    for si, (sc, (t0, d)) in enumerate(zip(scenes, times)):
        sid = str(sc.get("id", f"s{si:02d}"))
        typ = str(sc.get("type", ""))
        props = sc.get("props") or {}
        rfile = ""
        if sid in rendered:
            rfile = f"rendered/{si + 1:02d}_{sid}.mp4"
            shutil.copyfile(rendered[sid], out / rfile)
        shots = scene_shots(sc, d) or [(0.0, d, "")]
        treat = TREAT.get(typ, "full screen")
        if typ == "pro_stat_card":
            treat += f": {props.get('prefix', '')}{props.get('value', '')}{props.get('suffix', '')} {props.get('label', '')}".rstrip()
        pop = str(props.get("sticker") or props.get("label") or props.get("text") or "")
        pop = re.sub(r"[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200D]", "", pop).strip()
        for k, (off, ln, src) in enumerate(shots):
            shot_no += 1
            a, b = t0 + off, t0 + off + ln
            fname, e = "", {}
            if src and (ROOT / src).exists():
                e = manifest.get(src.replace("\\", "/"), {})
                ext = Path(src).suffix.lower()
                base = f"{shot_no:02d}_{sid}_{k}"
                if is_video(src):
                    fname = f"media/{base}.mp4"
                    start = float(props.get("startSec", 0) or 0) if k == 0 else 0.0
                    r = run(["ffmpeg", "-v", "error", "-y", "-ss", f"{start:.3f}", "-i", str(ROOT / src), "-t", f"{ln:.3f}", "-an",
                             "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", str(out / fname)])
                    if r.returncode != 0:
                        print(f"[kit] could not cut {src}: {r.stderr.strip()[:200]}")
                        fname = ""
                else:
                    fname = f"media/{base}{'.jpg' if ext in ('.jpg', '.jpeg') else ext}"
                    shutil.copyfile(ROOT / src, out / fname)
                if src not in originals:
                    orig = f"media/original/{Path(src).name}"
                    shutil.copyfile(ROOT / src, out / orig)
                    originals[src] = orig
            elif typ == "pro_map" and rfile:
                fname = rfile
            moves = ["push-in", "pan right", "push-in", "pan left"]
            rows.append({
                "shot": shot_no, "scene": sid, "start": round(a, 2), "end": round(b, 2), "length": round(ln, 2),
                "start_clock": clock(a), "end_clock": clock(b),
                "spoken": spoken(a, b),
                "file": fname, "original": originals.get(src, ""), "rendered_scene": rfile,
                "treatment": treat if typ != "pro_fullbleed" else f"full screen, slow {moves[shot_no % 4]} (100% to 108%)",
                "text_pop": pop if k == 0 else "",
                "transition_in": (str(sc.get("transition", "cut")) if k == 0 and si > 0 else "cut") if k == 0 else "cut (same scene)",
                "source": str(e.get("sourceUrl", "")) if fname.startswith("media/") else ("studio graphics" if fname else ""),
                "credit": str(e.get("credit", "")) if fname.startswith("media/") else ("own graphics (studio render)" if fname else ""),
                "license": str(e.get("license", "") or e.get("usage", "")) if fname.startswith("media/") else "",
                "usage": str(e.get("usage", "")),
            })

    cols = ["shot", "scene", "start", "end", "length", "start_clock", "end_clock", "spoken", "file", "rendered_scene", "original",
            "treatment", "text_pop", "transition_in", "source", "credit", "license", "usage"]
    with (out / "shot_list.csv").open("w", encoding="utf-8-sig", newline="") as fh:  # BOM so Excel shows Telugu
        w = csv.DictWriter(fh, fieldnames=cols, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)
    md = [f"# Shot list: {meta.get('title', '')}", "",
          f"Length {clock(total)} ({total:.2f} s), {len(rows)} shots, {len(scenes)} scenes, 1080x1920 at {meta.get('fps', 30)} fps.",
          "Times are on the final timeline (voice.wav starts at 00:00.00).", "",
          "| # | time | spoken | file | treatment | text pop | transition | credit |", "|---|---|---|---|---|---|---|---|"]
    for r in rows:
        cell = lambda v: str(v).replace("|", "/")
        md.append(f"| {r['shot']} | {r['start_clock']}-{r['end_clock']} | {cell(r['spoken'])} | {cell(r['file'] or r['rendered_scene'])} | "
                  f"{cell(r['treatment'])} | {cell(r['text_pop'])} | {cell(r['transition_in'])} | {cell(r['credit'])} |")
    (out / "shot_list.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    credits_src = work / "credits.txt"
    credits = credits_src.read_text(encoding="utf-8") if credits_src.exists() else ""
    (out / "credits.txt").write_text(credits, encoding="utf-8")
    title = str(meta.get("title", ""))
    (out / "description.txt").write_text(
        f"{title}\n\nమీరు ఏమంటారు? కామెంట్ చేయండి 👇\n\n#Telugu #Tollywood #AI #TeluguShorts\n\n{credits}", encoding="utf-8")
    rough = work / "final_video_vertical.mp4"
    if rough.exists():
        shutil.copyfile(rough, out / "rough_cut.mp4")

    # ---- checks ----
    problems: list[str] = []
    checks: list[str] = []
    for f in sorted(out.rglob("*")):
        if f.is_file() and f.suffix.lower() in VIDEO_EXTS + (".wav",):
            if duration(f) <= 0:
                problems.append(f"does not play: {f.relative_to(out)}")
        elif f.is_file() and f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp"):
            if not probe(f).get("streams"):
                problems.append(f"bad picture: {f.relative_to(out)}")
    checks.append("every media / audio file opens in ffprobe")
    for r in rows:
        if not r["file"] and not r["rendered_scene"]:
            problems.append(f"shot {r['shot']} ({r['scene']}) has no file")
        if r["file"].startswith("media/") and not r["credit"]:
            problems.append(f"shot {r['shot']} ({r['file']}) has no credit")
        if r["file"].startswith("media/") and is_video(r["file"]):
            got = duration(out / r["file"])
            if got + 0.15 < r["length"]:
                problems.append(f"shot {r['shot']}: clip is {got:.2f} s, the shot needs {r['length']:.2f} s (hold the last frame)")
    checks.append("every shot has a file and every downloaded shot a credit")
    gaps = [(rows[i]["end"], rows[i + 1]["start"]) for i in range(len(rows) - 1) if rows[i + 1]["start"] > rows[i]["end"] + 0.05]
    if gaps:
        problems.append(f"gaps in the shot list: {gaps[:3]}")
    vdur = duration(out / "voice.wav")
    if abs(total - vdur) > 1.0:
        problems.append(f"timeline {total:.2f} s vs voice {vdur:.2f} s")
    checks.append(f"shots cover 0-{total:.2f} s with no gaps; voice is {vdur:.2f} s")
    try:
        text = (out / "captions.srt").read_bytes().decode("utf-8").replace("\r\n", "\n")
        blocks = [b for b in text.strip().split("\n\n") if b.strip()]
        for b in blocks:
            ln = b.strip().split("\n")
            if len(ln) < 3 or not re.match(r"^\d\d:\d\d:\d\d,\d{3} --> \d\d:\d\d:\d\d,\d{3}$", ln[1]):
                problems.append(f"bad SRT block: {ln[:2]}")
                break
        if not re.search(r"[\u0C00-\u0C7F]", text):
            problems.append("captions.srt has no Telugu text")
        checks.append(f"captions.srt: {len(blocks)} lines, valid UTF-8 Telugu")
    except UnicodeDecodeError:
        problems.append("captions.srt is not UTF-8")
    for f in ("shot_list.csv", "shot_list.md", "description.txt"):
        if re.search(r"github|actions|workflow", (out / f).read_text(encoding="utf-8-sig"), re.I):
            problems.append(f"{f} mentions the cloud render")
    checks.append("no file points at GitHub / the cloud")
    report = ["Export kit checks", ""] + [f"OK  {c}" for c in checks] + [""] + ([f"PROBLEM  {p}" for p in problems] or ["No problems found."])
    (out / "VERIFY.txt").write_text("\n".join(report) + "\n", encoding="utf-8")
    print("\n".join(report))
    print(f"\n[kit] {out}: {len(rows)} shots, {len(originals)} source files, {clock(total)}")
    return 1 if problems else 0


if __name__ == "__main__":
    raise SystemExit(main())
