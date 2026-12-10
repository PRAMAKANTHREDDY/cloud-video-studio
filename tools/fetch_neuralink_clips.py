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
for name, vid, start in CLIPS:
    dst = out / f"{name}.mp4"
    if dst.exists() and dst.stat().st_size > 50_000:
        print("have", dst); continue
    tmp = out / f"_{name}_src.mp4"
    subprocess.run([sys.executable, "-m", "yt_dlp", "-f", "bv*[height<=1080][ext=mp4]/bv*[height<=1080]/b",
                    "--download-sections", f"*{start}-{start + 7}", "--force-keyframes-at-cuts",
                    "-o", str(tmp), "--force-overwrites", f"https://www.youtube.com/watch?v={vid}"], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-t", "6", "-an",
                    "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(dst)], check=True)
    tmp.unlink(missing_ok=True)
    print("ok", dst)
print("Done. Now run: git add assets/videos tools && git commit -m \"Neuralink clips\" && git push")
