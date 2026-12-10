"""Download the 9 Neuralink clips for the Neuralink Short on YOUR laptop (YouTube blocks GitHub's servers).
Run from the repo folder:  python tools/fetch_neuralink_clips.py
Needs: pip install yt-dlp   and ffmpeg on PATH. Then: git add assets/videos && git commit -m "Neuralink clips" && git push
"""
import pathlib, subprocess, sys
CLIPS = [  # name, YouTube id, start second (picked from frame sheets), length 6 s
    ("nl_chess", "ZzNHxC96rDE", 115), ("nl_noland_face", "ZzNHxC96rDE", 38),
    ("nl_chip", "4jinl9ykvg8", 55), ("nl_robot", "KO53gwuqZUQ", 186),
    ("nl_chess_screen", "ZzNHxC96rDE", 139), ("nl_participant2", "C8Y25O8ZCXk", 19),
    ("nl_monkey", "rsCul1sp4hQ", 114), ("nl_noland_smile", "ZzNHxC96rDE", 158),
]
out = pathlib.Path("assets/videos"); out.mkdir(parents=True, exist_ok=True)
failed = []
# YouTube "confirm you're not a bot": pass a browser you're signed in to YouTube with, e.g.
#   python tools/fetch_neuralink_clips.py firefox      (or: edge, chrome; close that browser first)
#   python tools/fetch_neuralink_clips.py cookies.txt  (a cookies file exported from the browser)
AUTH = []
if len(sys.argv) > 1:
    a = sys.argv[1]
    AUTH = ["--cookies", a] if a.lower().endswith(".txt") else ["--cookies-from-browser", a]
for name, vid, start in CLIPS:
    dst = out / f"{name}.mp4"
    if dst.exists() and dst.stat().st_size > 50_000:
        print("have", dst); continue
    url = f"https://www.youtube.com/watch?v={vid}"
    done = False
    for k, fmt in enumerate(["bv*[height<=1080][ext=mp4]/bv*[height<=1080]/b", "b", "best"]):
        src = out / f"_{name}_src{k}"
        for f in out.glob(f"_{name}_src{k}*"):
            f.unlink()
        # try a section download first, then the whole video (some videos refuse sections)
        cmds = [["--download-sections", f"*{start}-{start + 7}", "--force-keyframes-at-cuts"], []]
        for extra in cmds:
            r = subprocess.run([sys.executable, "-m", "yt_dlp", *AUTH, "-f", fmt, *extra, "-o", str(src) + ".%(ext)s",
                                "--force-overwrites", "--no-part", url])
            got = sorted(out.glob(f"_{name}_src{k}.*"))
            if r.returncode != 0 or not got:
                continue
            ss = [] if extra else ["-ss", str(start)]
            r2 = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *ss, "-i", str(got[0]), "-t", "6", "-an",
                                 "-vf", "scale=-2:'min(1080,ih)'", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p",
                                 "-movflags", "+faststart", str(dst)])
            for f in got:
                f.unlink()
            if r2.returncode == 0 and dst.exists() and dst.stat().st_size > 50_000:
                done = True
                break
        if done:
            break
    print(("ok " if done else "FAILED ") + str(dst))
    if not done:
        failed.append(name)
if failed:
    print("These clips failed:", ", ".join(failed), "- copy the error lines above to Claude.")
else:
    print("All clips done. Now run: git add assets/videos && git commit -m \"Neuralink clips\" && git push")
