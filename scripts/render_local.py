#!/usr/bin/env python3
"""Render the whole video on THIS computer, gently (no GitHub Actions needed).

Runs the same steps as the cloud workflow, one after another, at low CPU priority and with
one Remotion render thread, so the laptop stays usable. It is slower than the cloud, but it is
free, and YouTube/news downloads work from a home connection (GitHub runners are often blocked).

Re-running is cheap: downloads, voice and every unchanged scene clip are reused.

Usage (from the repo folder):
    python scripts/render_local.py                 # full render of storyboard.json
    python scripts/render_local.py --threads 2     # a bit faster, a bit more load
    python scripts/render_local.py --fresh-voice   # re-generate the voiceover
    python scripts/render_local.py --only fuxi,cta # re-render just these scenes, then re-stitch
    python scripts/render_local.py --preview       # half-size preview (same layout, ~3-4x faster render)

Only changed scenes are ever re-rendered (each clip has a fingerprint), so after a tweak just run it
again; --only is for forcing a scene. Previews keep their own clip folder, so a preview never
invalidates final clips and vice versa. Before anything is downloaded or rendered,
scripts/preflight.py flags blocked links (X, Instagram, music sites ...), missing files and tools.

Secrets: put GEMINI_API_KEY=... (and optionally PEXELS_API_KEY / PIXABAY_API_KEY) in a `.env`
file in the repo folder, or set them as environment variables. Without GEMINI_API_KEY the free
Edge-TTS Telugu voice is used. `.env` is git-ignored.

Output: out/final_video_vertical.mp4, out/qa_report.json, out/contact_sheet.jpg, out/credits.txt
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import sysconfig
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
PY = sys.executable
IS_WIN = os.name == "nt"
PREVIEW_SCALE = 0.5  # 540x960 for a Short: same layout and timing, about a quarter of the pixels


def log(msg: str) -> None:
    print(f"\n=== {time.strftime('%H:%M:%S')} {msg}", flush=True)


def lower_priority() -> None:
    """Child processes (ffmpeg, node, Chrome) inherit this, so the laptop stays responsive."""
    try:
        if IS_WIN:
            import ctypes
            BELOW_NORMAL = 0x00004000
            ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), BELOW_NORMAL)
        else:
            os.nice(10)
    except Exception as exc:  # not fatal
        print(f"[warn] could not lower priority: {exc}")


def load_env() -> dict[str, str]:
    env = dict(os.environ)
    env_file = ROOT / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                env.setdefault(k.strip(), v.strip().strip('"').strip("'"))
    # pip-installed tools (yt-dlp.exe) live in the Python Scripts folder, which is often not on PATH
    scripts_dir = sysconfig.get_path("scripts")
    user_scripts = sysconfig.get_path("scripts", f"{os.name}_user") if IS_WIN else str(Path.home() / ".local/bin")
    env["PATH"] = os.pathsep.join([scripts_dir, user_scripts or "", env.get("PATH", "")])
    env["PYTHONIOENCODING"] = "utf-8"
    env["PYTHONUTF8"] = "1"
    return env


def run(cmd: list[str], env: dict[str, str], cwd: Path = ROOT, check: bool = True) -> int:
    print("$ " + " ".join(cmd), flush=True)
    res = subprocess.run(cmd, cwd=str(cwd), env=env, shell=IS_WIN and cmd[0] in {"npm", "npx"})
    if check and res.returncode != 0:
        sys.exit(f"Step failed (exit {res.returncode}): {' '.join(cmd)}")
    return res.returncode


def have(mod: str) -> bool:
    import importlib.util
    return importlib.util.find_spec(mod) is not None


def find_ffmpeg_dir() -> str:
    """ffmpeg is often installed (winget / choco / scoop / zip) but not on this shell's PATH.
    Look in the usual Windows places so the render works without touching PATH."""
    import glob
    la = os.environ.get("LOCALAPPDATA", "")
    pf = [os.environ.get("ProgramFiles", r"C:\Program Files"), os.environ.get("ProgramFiles(x86)", "")]
    pats = [
        os.path.join(la, "Microsoft", "WinGet", "Links", "ffmpeg.exe"),
        os.path.join(la, "Microsoft", "WinGet", "Packages", "*FFmpeg*", "*", "bin", "ffmpeg.exe"),
        os.path.join(la, "Microsoft", "WinGet", "Packages", "*FFmpeg*", "bin", "ffmpeg.exe"),
        os.path.join(os.environ.get("ProgramData", r"C:\ProgramData"), "chocolatey", "bin", "ffmpeg.exe"),
        os.path.join(os.path.expanduser("~"), "scoop", "shims", "ffmpeg.exe"),
        r"C:\ffmpeg\bin\ffmpeg.exe",
        r"C:\ffmpeg\*\bin\ffmpeg.exe",
        os.path.join(os.path.expanduser("~"), "ffmpeg*", "bin", "ffmpeg.exe"),
        os.path.join(os.path.expanduser("~"), "Downloads", "ffmpeg*", "bin", "ffmpeg.exe"),
        os.path.join(os.path.expanduser("~"), "Downloads", "ffmpeg*", "*", "bin", "ffmpeg.exe"),
    ] + [os.path.join(d, "ffmpeg*", "bin", "ffmpeg.exe") for d in pf if d] + [os.path.join(d, "ffmpeg", "bin", "ffmpeg.exe") for d in pf if d]
    for pat in pats:
        for hit in sorted(glob.glob(pat), reverse=True):
            d = os.path.dirname(hit)
            if os.path.exists(os.path.join(d, "ffprobe.exe")):
                return d
    return ""


def check_tools(env: dict[str, str], needs_ytdlp: bool) -> None:
    missing = []
    if not (shutil.which("ffmpeg", path=env["PATH"]) and shutil.which("ffprobe", path=env["PATH"])):
        d = find_ffmpeg_dir()
        if d:
            print(f"ffmpeg was not on PATH; using {d}", flush=True)
            env["PATH"] = d + os.pathsep + env["PATH"]
            os.environ["PATH"] = d + os.pathsep + os.environ.get("PATH", "")
    for tool in ["node", "ffmpeg", "ffprobe"]:
        if not shutil.which(tool, path=env["PATH"]):
            missing.append(tool)
    if needs_ytdlp and not shutil.which("yt-dlp", path=env["PATH"]):
        missing.append("yt-dlp (pip install yt-dlp)")
    py_mods = {"requests": "requests", "PIL": "pillow"}
    for mod, pkg in py_mods.items():
        if not have(mod):
            missing.append(f"python package {pkg}")
    if missing:
        sys.exit("Missing tools: " + ", ".join(missing) + "\nInstall them, then run this again. See docs/LOCAL_RENDER.md")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--storyboard", default="storyboard.json")
    ap.add_argument("--threads", type=int, default=1, help="Remotion render threads (1 = lightest load)")
    ap.add_argument("--only", default="", help="comma list of scene ids to force re-render")
    ap.add_argument("--fresh-voice", action="store_true", help="regenerate the voiceover even if one exists")
    ap.add_argument("--fresh-media", action="store_true", help="re-download internet media")
    ap.add_argument("--skip-cutouts", action="store_true")
    ap.add_argument("--out-dir", default="out", help="work/output folder (use one per video, e.g. out/scam)")
    ap.add_argument("--preview", action="store_true", help="half-size preview render -> preview_video_vertical.mp4 (finals: run without it)")
    ap.add_argument("--skip-preflight", action="store_true")
    args = ap.parse_args()

    global OUT
    OUT = ROOT / args.out_dir
    lower_priority()
    env = load_env()
    OUT.mkdir(parents=True, exist_ok=True)
    sb_path = ROOT / args.storyboard
    sb = json.loads(sb_path.read_text(encoding="utf-8"))
    meta = sb.get("meta", {})
    needs_ytdlp = any(m.get("kind") == "video_url" or "youtube" in str(m.get("provider", "")) for m in meta.get("media", []))
    check_tools(env, needs_ytdlp)
    off = [k for k, on in (("tts", args.fresh_voice), ("media", args.fresh_media)) if on]
    if off:  # a fresh take / fresh download must not come back from the shared asset cache
        env["CVS_CACHE_OFF"] = ",".join(filter(None, [env.get("CVS_CACHE_OFF", "")] + off))
    t0 = time.time()
    if not args.skip_preflight:
        log("0/8 Pre-flight (blocked links, missing files / tools) before spending any render time")
        run([PY, "scripts/preflight.py", str(sb_path)], env)

    nm = ROOT / "engines/remotion/node_modules"
    if not all((nm / p).exists() for p in ["@remotion/renderer", "@remotion/bundler", "@remotion/layout-utils", "@fontsource/noto-sans-telugu", "d3-geo", "topojson-client", "world-atlas"]):
        log("Installing Remotion packages (first run only)")
        run(["npm", "install", "--no-audit", "--no-fund"], env, cwd=ROOT / "engines/remotion")

    log("1/8 Check the storyboard")
    run(["node", "scripts/validate_storyboard.mjs", str(sb_path)], env)

    log("2/8 Download images and footage (cached; failed optional clips use their fallback)")
    if args.fresh_media:
        (OUT / "media_manifest.json").unlink(missing_ok=True)
    run([PY, "scripts/fetch_media.py", "--storyboard", str(sb_path), "--manifest", str(OUT / "media_manifest.json")], env)

    log("3/8 Cut-out stickers")
    cutouts = meta.get("cutouts") or []
    if cutouts and not args.skip_cutouts and have("rembg"):
        todo = [c for c in cutouts if not (ROOT / c["out"]).exists()]
        if todo:
            run([PY, "scripts/prepare_cutouts.py", "--storyboard", str(sb_path)], env, check=False)
        else:
            print("cut-outs already made")
    elif cutouts:
        print("rembg not installed: cut-out scenes use their fallback picture (pip install \"rembg[cpu]\" onnxruntime for stickers)")

    log("4/8 Voiceover + Telugu captions")
    voice = OUT / "voiceover.wav"
    resolved = OUT / "storyboard.resolved.json"
    voice_stamp = OUT / "voiceover.stamp"
    # the voice only depends on the script + voice settings; scene edits just re-sync (no new TTS call)
    stamp = json.dumps([meta.get("tts"), meta.get("voiceSpeed"), meta.get("voiceSource")], ensure_ascii=False, sort_keys=True)
    have_voice = False
    if voice.exists() and voice_stamp.exists():
        try:
            old_stamp = json.loads(voice_stamp.read_text(encoding="utf-8"))
            have_voice = old_stamp[:3] == json.loads(stamp)  # older stamps also listed the scene anchors
        except (ValueError, TypeError):
            have_voice = False
    if args.fresh_voice or not have_voice:
        if not env.get("GEMINI_API_KEY"):
            print("No GEMINI_API_KEY in .env: using the free Edge-TTS Telugu voice")
        run([PY, "scripts/generate_voice_and_captions.py", "--storyboard", str(sb_path), "--out-storyboard", str(resolved),
             "--out-voiceover", str(voice), "--out-captions", str(OUT / "captions.ass"), "--generate-captions", "false"], env)
        shutil.copyfile(voice, OUT / "voice_master.wav")
        voice_stamp.write_text(stamp, encoding="utf-8")
    else:
        print("voice unchanged: reusing it, re-timing captions and scene cuts to it (use --fresh-voice to redo)")
        master = OUT / "voice_master.wav"
        if not master.exists():
            shutil.copyfile(voice, master)
        tmp_sb = json.loads(json.dumps(sb))
        tmp_sb["meta"].update({"voiceSource": "file", "voiceover": master.as_posix(), "voiceSpeed": 1.0, "voiceTrimSilence": False})
        tmp_path = OUT / "_storyboard.resync.json"
        tmp_path.write_text(json.dumps(tmp_sb, ensure_ascii=False, indent=2), encoding="utf-8")
        run([PY, "scripts/generate_voice_and_captions.py", "--storyboard", str(tmp_path), "--out-storyboard", str(resolved),
             "--out-voiceover", str(voice), "--out-captions", str(OUT / "captions.ass"), "--generate-captions", "false"], env)

    log("5/8 On-screen source credits + credits.txt")
    run([PY, "scripts/apply_credits.py", "--storyboard", str(resolved), "--manifest", str(OUT / "media_manifest.json"), "--credits-out", str(OUT / "credits.txt")], env)

    if any(sc.get("type") == "pro_map" for sc in json.loads(resolved.read_text(encoding="utf-8")).get("scenes", [])):
        print("map outlines: official India data bundled; cities/areas from OpenStreetMap (cached)")
        run([PY, "scripts/resolve_outlines.py", "--storyboard", str(resolved), "--credits", str(OUT / "credits.txt")], env, check=False)

    log(f"6/8 Render scenes on this computer ({args.threads} thread{'s' if args.threads > 1 else ''}, low priority)")
    clips = OUT / ("clips_preview" if args.preview else "clips")
    cmd = ["node", "scripts/render_clips_local.mjs", "--storyboard", str(resolved), "--out", str(clips), "--concurrency", str(args.threads)]
    if args.preview:
        cmd += ["--scale", str(PREVIEW_SCALE)]
    if args.only:
        for sid in args.only.split(","):
            for f in clips.glob(f"*_{sid}.mp4.hash"):
                f.unlink()
    run(cmd, env)
    other = [s for s in json.loads(resolved.read_text(encoding="utf-8"))["scenes"] if (s.get("engine") or "remotion") == "ffmpeg"]
    if other:
        print(f"note: {len(other)} ffmpeg-engine scene(s) are rendered by render_single_clip.py in the cloud flow; use pro_* scenes locally")

    # Subtitles are off unless meta.captions.burn is true (many viewers can't read Telugu). The word
    # timings are still made, because scene cuts are synced to them.
    burn = bool(((json.loads(resolved.read_text(encoding="utf-8")).get("meta") or {}).get("captions") or {}).get("burn"))
    cap_arg = str(OUT / "captions.ass") if burn else ""
    log("7/8 Stitch: transitions, music + sound effects, loudness" + (", captions" if burn else " (no subtitles)"))
    stitch_sb = resolved
    final = OUT / "final_video_vertical.mp4"
    sheet = OUT / "contact_sheet.jpg"
    if args.preview:  # stitch at the clips' size (no upscale), same timing / audio as the final
        psb = json.loads(resolved.read_text(encoding="utf-8"))
        for k in ("width", "height"):
            psb["meta"][k] = int(round(int(psb["meta"].get(k) or (1080 if k == "width" else 1920)) * PREVIEW_SCALE / 2)) * 2
        stitch_sb = OUT / "storyboard.preview.json"
        stitch_sb.write_text(json.dumps(psb, ensure_ascii=False, indent=2), encoding="utf-8")
        final = OUT / "preview_video_vertical.mp4"
        sheet = OUT / "contact_sheet_preview.jpg"
    run([PY, "engines/ffmpeg/stitch_final.py", "--storyboard", str(stitch_sb), "--clips-dir", str(clips), "--captions", cap_arg,
         "--voiceover", str(voice), "--out", str(final), "--contact-sheet", str(sheet)], env)

    log("8/8 Quality check")
    run([PY, "scripts/qa_video.py", "--video", str(final), "--storyboard", str(stitch_sb), "--captions", cap_arg,
         "--report", str(OUT / ("qa_report_preview.json" if args.preview else "qa_report.json"))], env, check=False)

    print(f"\nDone in {(time.time() - t0) / 60:.1f} min -> {final}\nPaste out/credits.txt into the YouTube description.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
