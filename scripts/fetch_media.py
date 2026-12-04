#!/usr/bin/env python3
"""
Cloud Internet Media & Footage Fetcher for Cloud Video Studio.

Runs ONLY inside GitHub Actions `plan-clips` (never downloading heavy video/browser assets
on the 8 GB laptop). Reads `meta.media` from storyboard.json, fetches public images,
news/archival/web video clips, and headless website/article screenshots into `assets/fetched/`,
and records provenance/attribution metadata in `out/media_manifest.json`.

Supported `kind` values:
  - image_url:      Direct image download (verified & resized via Pillow)
  - image_search:   Keyless Wikimedia Commons / Wikipedia / Openverse (+ optional Pexels/Pixabay keys)
  - video_url:      Direct MP4/WebM or public YouTube / web / news video trimmed via yt-dlp + ffmpeg
  - video_search:   Keyless Pexels/Pixabay (when keyed), Wikimedia Commons, Internet Archive, or YouTube search
  - web_screenshot: Headless Playwright Chromium capture of live news articles / websites / documents

Safety & integrity:
  Never attempts to bypass paywalls, DRM, logins, or CAPTCHAs/anti-bot gates.
"""

from __future__ import annotations

import argparse
import hashlib
import html as html_lib
import io
import json
import os
import re
import shutil
import subprocess
import tempfile
import time
from pathlib import Path
from typing import Any
from urllib.parse import quote, unquote, urlparse

USER_AGENT = "CloudVideoStudio/1.0 (+https://github.com/PRAMAKANTHREDDY/cloud-video-studio)"
FETCHED_ROOT = Path("assets/fetched").resolve()
MAX_IMAGE_BYTES = 25 * 1024 * 1024
MAX_VIDEO_BYTES = 250 * 1024 * 1024
IMAGE_TIMEOUT_SEC = 30
VIDEO_TIMEOUT_SEC = 180
DIRECT_VIDEO_EXTS = {".mp4", ".webm", ".mov", ".m4v", ".ogv", ".mkv"}
BLOCK_SIGNATURES = (
    "just a moment...",
    "attention required! | cloudflare",
    "cf-turnstile",
    "g-recaptcha",
    "h-captcha",
    "verify you are human",
    "checking your browser before accessing",
)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def validate_out_path(raw_out: Any) -> Path:
    if not isinstance(raw_out, str) or not raw_out.strip():
        raise ValueError("media entry requires non-empty string 'out'")
    norm = raw_out.strip().replace("\\", "/")
    if ".." in Path(norm).parts:
        raise ValueError(f"media out path must not contain '..': {raw_out}")
    if not norm.startswith("assets/fetched/"):
        raise ValueError(f"media out path must live under 'assets/fetched/': {raw_out}")
    resolved = Path(norm).resolve()
    if resolved == FETCHED_ROOT or not str(resolved).startswith(str(FETCHED_ROOT) + os.sep):
        raise ValueError(f"media out path escapes assets/fetched/: {raw_out}")
    return Path(norm)


def get_requests():
    import requests  # lazy import so lightweight syntax checks don't need deps

    return requests


def request_with_retry(
    method: str,
    url: str,
    *,
    params: dict[str, Any] | None = None,
    headers: dict[str, str] | None = None,
    timeout: int = IMAGE_TIMEOUT_SEC,
    stream: bool = False,
) -> Any:
    requests = get_requests()
    merged_headers = {"User-Agent": USER_AGENT}
    if headers:
        merged_headers.update(headers)

    last_err: Exception | None = None
    for attempt in range(3):
        try:
            resp = requests.request(
                method,
                url,
                params=params,
                headers=merged_headers,
                timeout=timeout,
                stream=stream,
                allow_redirects=True,
            )
            if resp.status_code == 429 or resp.status_code >= 500:
                wait = 2**attempt
                print(f"[retry] HTTP {resp.status_code} from {url}; sleeping {wait}s", flush=True)
                time.sleep(wait)
                last_err = RuntimeError(f"HTTP {resp.status_code} for {url}")
                continue
            resp.raise_for_status()
            return resp
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            if attempt < 2:
                time.sleep(2**attempt)
    raise RuntimeError(f"Request failed after retries ({url}): {last_err}")


def download_binary_capped(url: str, max_bytes: int, timeout: int) -> tuple[bytes, str]:
    resp = request_with_retry("GET", url, timeout=timeout, stream=True)
    content_type = resp.headers.get("Content-Type", "").split(";")[0].strip().lower()
    content_len = resp.headers.get("Content-Length")
    if content_len and content_len.isdigit() and int(content_len) > max_bytes:
        raise RuntimeError(f"Response too large ({content_len} bytes > {max_bytes}): {url}")

    buf = io.BytesIO()
    total = 0
    for chunk in resp.iter_content(chunk_size=65536):
        if not chunk:
            continue
        total += len(chunk)
        if total > max_bytes:
            raise RuntimeError(f"Download exceeded {max_bytes} byte limit: {url}")
        buf.write(chunk)
    return buf.getvalue(), content_type


def download_stream_to_file(url: str, dst: Path, max_bytes: int, timeout: int) -> None:
    resp = request_with_retry("GET", url, timeout=timeout, stream=True)
    content_len = resp.headers.get("Content-Length")
    if content_len and content_len.isdigit() and int(content_len) > max_bytes:
        raise RuntimeError(f"Video too large ({content_len} bytes > {max_bytes}): {url}")

    total = 0
    dst.parent.mkdir(parents=True, exist_ok=True)
    with dst.open("wb") as fh:
        for chunk in resp.iter_content(chunk_size=1024 * 256):
            if not chunk:
                continue
            total += len(chunk)
            if total > max_bytes:
                raise RuntimeError(f"Video download exceeded {max_bytes} byte limit: {url}")
            fh.write(chunk)


def save_normalized_image(raw_bytes: bytes, out_path: Path, max_size: int = 1920) -> tuple[int, int]:
    from PIL import Image, ImageOps

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(io.BytesIO(raw_bytes)) as opened:
        img = ImageOps.exif_transpose(opened)
        ext = out_path.suffix.lower()
        if ext == ".png":
            img = img.convert("RGBA")
        else:
            if img.mode in ("RGBA", "LA", "P"):
                bg = Image.new("RGB", img.size, (11, 14, 20))
                rgba = img.convert("RGBA")
                bg.paste(rgba, mask=rgba.getchannel("A"))
                img = bg
            else:
                img = img.convert("RGB")

        max_dim = max(256, int(max_size or 1920))
        if img.width > max_dim or img.height > max_dim:
            img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)

        if ext == ".png":
            img.save(out_path, format="PNG", optimize=True)
        elif ext == ".webp":
            img.save(out_path, format="WEBP", quality=90)
        else:
            img.save(out_path, format="JPEG", quality=90, optimize=True)
        return img.width, img.height


def strip_html(raw: str) -> str:
    text = re.sub(r"<[^>]+>", "", raw or "")
    return html_lib.unescape(text).strip()


def matches_orientation(w: int, h: int, orientation: str) -> bool:
    if not w or not h or orientation in ("", "any"):
        return True
    if orientation == "landscape":
        return w >= h
    if orientation == "portrait":
        return h >= w
    return True


def pick_and_download_image(
    candidates: list[dict[str, Any]],
    out_path: Path,
    min_width: int,
    max_size: int,
    orientation: str,
) -> dict[str, Any] | None:
    valid_mimes = {"image/jpeg", "image/jpg", "image/png", "image/webp"}
    filtered = [
        c
        for c in candidates
        if c.get("url")
        and (c.get("width", 0) == 0 or c.get("width", 0) >= min_width)
        and (not c.get("mime") or c["mime"].lower() in valid_mimes)
    ]
    preferred = [c for c in filtered if matches_orientation(c.get("width", 0), c.get("height", 0), orientation)]
    ordered = preferred if preferred else filtered

    for cand in ordered:
        try:
            raw, ctype = download_binary_capped(cand["url"], MAX_IMAGE_BYTES, IMAGE_TIMEOUT_SEC)
            if ctype and not ctype.startswith("image/") and ctype != "application/octet-stream":
                continue
            w, h = save_normalized_image(raw, out_path, max_size=max_size)
            if w < min(320, min_width):
                out_path.unlink(missing_ok=True)
                continue
            return {
                "provider": cand.get("provider", "web"),
                "sourceUrl": cand.get("pageUrl") or cand["url"],
                "downloadUrl": cand["url"],
                "credit": cand.get("author", ""),
                "license": cand.get("license", ""),
                "width": w,
                "height": h,
            }
        except Exception as exc:  # noqa: BLE001
            print(f"[warn] candidate image failed ({cand.get('url')}): {exc}", flush=True)
    return None


def search_wikimedia_images(query: str, max_size: int) -> list[dict[str, Any]]:
    url = "https://commons.wikimedia.org/w/api.php"
    params = {
        "action": "query",
        "generator": "search",
        "gsrsearch": f"{query} filetype:bitmap",
        "gsrnamespace": "6",
        "gsrlimit": "10",
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": str(min(2000, max(1200, max_size))),
        "format": "json",
    }
    data = request_with_retry("GET", url, params=params).json()
    pages = (data.get("query") or {}).get("pages") or {}
    out: list[dict[str, Any]] = []
    bad_keywords = ("shoot", "rampage", "bodycam", "graphic", "autopsy", "execution", "homicide")
    for page in sorted(pages.values(), key=lambda p: p.get("index", 999)):
        title_lower = str(page.get("title", "")).lower()
        if any(b in title_lower for b in bad_keywords):
            continue
        infos = page.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        extmeta = info.get("extmetadata") or {}
        img_url = info.get("thumburl") or info.get("url")
        if not img_url:
            continue
        out.append(
            {
                "provider": "wikimedia",
                "url": img_url,
                "pageUrl": info.get("descriptionurl") or img_url,
                "mime": info.get("mime", ""),
                "width": int(info.get("thumbwidth") or info.get("width") or 0),
                "height": int(info.get("thumbheight") or info.get("height") or 0),
                "author": strip_html((extmeta.get("Artist") or {}).get("value", "")),
                "license": strip_html((extmeta.get("LicenseShortName") or {}).get("value", "")),
            }
        )
    return out


def search_wikipedia_images(query: str, max_size: int) -> list[dict[str, Any]]:
    url = "https://en.wikipedia.org/w/api.php"
    params = {
        "action": "query",
        "generator": "search",
        "gsrsearch": query,
        "gsrlimit": "8",
        "prop": "pageimages|info",
        "inprop": "url",
        "piprop": "thumbnail|original",
        "pithumbsize": str(min(2000, max(1200, max_size))),
        "format": "json",
    }
    data = request_with_retry("GET", url, params=params).json()
    pages = (data.get("query") or {}).get("pages") or {}
    out: list[dict[str, Any]] = []
    for page in sorted(pages.values(), key=lambda p: p.get("index", 999)):
        thumb = page.get("thumbnail") or page.get("original") or {}
        src = thumb.get("source")
        if not src:
            continue
        out.append(
            {
                "provider": "wikipedia",
                "url": src,
                "pageUrl": page.get("fullurl") or src,
                "mime": "",
                "width": int(thumb.get("width") or 0),
                "height": int(thumb.get("height") or 0),
                "author": f"Wikipedia: {page.get('title', '')}",
                "license": "Wikipedia / Wikimedia",
            }
        )
    return out


def search_openverse_images(query: str) -> list[dict[str, Any]]:
    url = "https://api.openverse.org/v1/images/"
    params = {"q": query, "page_size": "10"}
    data = request_with_retry("GET", url, params=params).json()
    out: list[dict[str, Any]] = []
    for res in data.get("results") or []:
        img_url = res.get("url")
        if not img_url:
            continue
        out.append(
            {
                "provider": "openverse",
                "url": img_url,
                "pageUrl": res.get("foreign_landing_url") or img_url,
                "mime": "",
                "width": int(res.get("width") or 0),
                "height": int(res.get("height") or 0),
                "author": res.get("creator") or "",
                "license": res.get("license") or "",
            }
        )
    return out


def search_pexels_images(query: str, orientation: str) -> list[dict[str, Any]]:
    api_key = os.environ.get("PEXELS_API_KEY", "").strip()
    if not api_key:
        return []
    params: dict[str, Any] = {"query": query, "per_page": "8"}
    if orientation in ("landscape", "portrait"):
        params["orientation"] = orientation
    data = request_with_retry(
        "GET",
        "https://api.pexels.com/v1/search",
        params=params,
        headers={"Authorization": api_key},
    ).json()
    out: list[dict[str, Any]] = []
    for p in data.get("photos") or []:
        src = (p.get("src") or {}).get("large2x") or (p.get("src") or {}).get("original")
        if not src:
            continue
        out.append(
            {
                "provider": "pexels",
                "url": src,
                "pageUrl": p.get("url") or src,
                "mime": "image/jpeg",
                "width": int(p.get("width") or 0),
                "height": int(p.get("height") or 0),
                "author": p.get("photographer") or "Pexels",
                "license": "Pexels License",
            }
        )
    return out


def search_pixabay_images(query: str, orientation: str) -> list[dict[str, Any]]:
    api_key = os.environ.get("PIXABAY_API_KEY", "").strip()
    if not api_key:
        return []
    params: dict[str, Any] = {"key": api_key, "q": query, "image_type": "photo", "per_page": "8", "safesearch": "true"}
    if orientation == "landscape":
        params["orientation"] = "horizontal"
    elif orientation == "portrait":
        params["orientation"] = "vertical"
    data = request_with_retry("GET", "https://pixabay.com/api/", params=params).json()
    out: list[dict[str, Any]] = []
    for hit in data.get("hits") or []:
        src = hit.get("largeImageURL") or hit.get("webformatURL")
        if not src:
            continue
        out.append(
            {
                "provider": "pixabay",
                "url": src,
                "pageUrl": hit.get("pageURL") or src,
                "mime": "",
                "width": int(hit.get("imageWidth") or 0),
                "height": int(hit.get("imageHeight") or 0),
                "author": hit.get("user") or "Pixabay",
                "license": "Pixabay Content License",
            }
        )
    return out


def fetch_image_url(item: dict[str, Any], out_path: Path) -> dict[str, Any]:
    url = str(item.get("url", "")).strip()
    if not url:
        raise ValueError("image_url requires 'url'")
    max_size = int(item.get("maxSize", 1920) or 1920)
    raw, ctype = download_binary_capped(url, MAX_IMAGE_BYTES, IMAGE_TIMEOUT_SEC)
    if ctype and not ctype.startswith("image/") and ctype != "application/octet-stream":
        raise RuntimeError(f"URL did not return an image Content-Type ({ctype}): {url}")
    w, h = save_normalized_image(raw, out_path, max_size=max_size)
    return {
        "provider": "direct_url",
        "sourceUrl": url,
        "downloadUrl": url,
        "credit": str(item.get("credit", "")),
        "license": str(item.get("license", "")),
        "width": w,
        "height": h,
    }


def fetch_image_search(item: dict[str, Any], out_path: Path) -> dict[str, Any]:
    query = str(item.get("query", "")).strip()
    if not query:
        raise ValueError("image_search requires 'query'")
    provider = str(item.get("provider", "auto")).lower()
    orientation = str(item.get("orientation", "any")).lower()
    min_width = int(item.get("minWidth", 800) or 800)
    max_size = int(item.get("maxSize", 1920) or 1920)

    order = (
        ["wikimedia", "wikipedia", "openverse", "pexels", "pixabay"]
        if provider == "auto"
        else [provider]
    )

    for prov in order:
        try:
            if prov == "wikimedia":
                cands = search_wikimedia_images(query, max_size)
            elif prov == "wikipedia":
                cands = search_wikipedia_images(query, max_size)
            elif prov == "openverse":
                cands = search_openverse_images(query)
            elif prov == "pexels":
                cands = search_pexels_images(query, orientation)
            elif prov == "pixabay":
                cands = search_pixabay_images(query, orientation)
            else:
                raise ValueError(f"Unknown image provider: {prov}")
        except Exception as exc:  # noqa: BLE001
            print(f"[warn] {prov} image search failed for '{query}': {exc}", flush=True)
            continue

        if cands:
            picked = pick_and_download_image(cands, out_path, min_width, max_size, orientation)
            if picked:
                return picked

    raise RuntimeError(f"No suitable image found for query '{query}' (provider={provider})")


def run_cmd(cmd: list[str], timeout: int = VIDEO_TIMEOUT_SEC) -> subprocess.CompletedProcess[str]:
    print("Running:", " ".join(cmd), flush=True)
    return subprocess.run(cmd, check=False, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=timeout)


def normalize_video_file(
    src_path: Path,
    out_path: Path,
    *,
    start_sec: float = 0.0,
    duration_sec: float | None = None,
    max_height: int = 1080,
    keep_audio: bool = False,
) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = ["ffmpeg", "-y"]
    if start_sec > 0:
        cmd += ["-ss", f"{start_sec:.3f}"]
    cmd += ["-i", str(src_path)]
    if duration_sec and duration_sec > 0:
        cmd += ["-t", f"{duration_sec:.3f}"]
    scale_filter = f"scale=-2:'min({max_height},ih)':force_original_aspect_ratio=decrease,setsar=1"
    cmd += [
        "-vf",
        scale_filter,
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-preset",
        "veryfast",
        "-crf",
        "19",
        "-movflags",
        "+faststart",
    ]
    if keep_audio:
        cmd += ["-c:a", "aac", "-b:a", "128k"]
    else:
        cmd += ["-an"]
    cmd.append(str(out_path))

    res = run_cmd(cmd)
    if res.returncode != 0 or not out_path.exists() or out_path.stat().st_size < 1024:
        raise RuntimeError(f"ffmpeg normalization failed: {res.stderr[-600:]}")


def is_direct_video_url(url: str) -> bool:
    path_lower = urlparse(url).path.lower()
    return any(path_lower.endswith(ext) for ext in DIRECT_VIDEO_EXTS)


def download_and_normalize_video(
    url: str,
    out_path: Path,
    *,
    start_sec: float = 0.0,
    duration_sec: float | None = None,
    max_height: int = 1080,
    keep_audio: bool = False,
) -> None:
    with tempfile.TemporaryDirectory(prefix="cvs_vid_") as tmp:
        tmp_dir = Path(tmp)
        raw_file = tmp_dir / "source.mp4"

        if is_direct_video_url(url):
            # Try direct HTTP seek/trim via ffmpeg first when small trimmed segment is requested
            if duration_sec and duration_sec > 0:
                direct_cmd = ["ffmpeg", "-y", "-user_agent", USER_AGENT]
                if start_sec > 0:
                    direct_cmd += ["-ss", f"{start_sec:.3f}"]
                direct_cmd += [
                    "-i",
                    url,
                    "-t",
                    f"{duration_sec:.3f}",
                    "-vf",
                    f"scale=-2:'min({max_height},ih)':force_original_aspect_ratio=decrease,setsar=1",
                    "-c:v",
                    "libx264",
                    "-pix_fmt",
                    "yuv420p",
                    "-preset",
                    "veryfast",
                    "-crf",
                    "19",
                    "-movflags",
                    "+faststart",
                ]
                direct_cmd += ["-c:a", "aac", "-b:a", "128k"] if keep_audio else ["-an"]
                out_path.parent.mkdir(parents=True, exist_ok=True)
                direct_cmd.append(str(out_path))
                res = run_cmd(direct_cmd)
                if res.returncode == 0 and out_path.exists() and out_path.stat().st_size > 1024:
                    return

            download_stream_to_file(url, raw_file, MAX_VIDEO_BYTES, VIDEO_TIMEOUT_SEC)
            normalize_video_file(
                raw_file,
                out_path,
                start_sec=start_sec,
                duration_sec=duration_sec,
                max_height=max_height,
                keep_audio=keep_audio,
            )
            return

        # Web / YouTube / News video via yt-dlp
        fmt = (
            f"bestvideo[height<={max_height}][ext=mp4]+bestaudio[ext=m4a]/"
            f"best[height<={max_height}][ext=mp4]/best[height<={max_height}]/best"
        )
        base_cmd = [
            "yt-dlp",
            "--no-playlist",
            "--max-filesize",
            "250M",
            "--no-warnings",
            "-f",
            fmt,
            "--merge-output-format",
            "mp4",
        ]

        downloaded = False
        already_trimmed = False
        if duration_sec and duration_sec > 0:
            end_sec = start_sec + duration_sec + 1.5
            sec_out = str(tmp_dir / "section.%(ext)s")
            sec_cmd = base_cmd + [
                "--download-sections",
                f"*{start_sec:.2f}-{end_sec:.2f}",
                "--force-keyframes-at-cuts",
                "-o",
                sec_out,
                url,
            ]
            sec_res = run_cmd(sec_cmd)
            matches = list(tmp_dir.glob("section.*"))
            if sec_res.returncode == 0 and matches and matches[0].stat().st_size > 1024:
                raw_file = matches[0]
                downloaded = True
                already_trimmed = True

        if not downloaded:
            full_out = str(tmp_dir / "full.%(ext)s")
            full_res = run_cmd(base_cmd + ["-o", full_out, url])
            matches = [p for p in tmp_dir.glob("full.*") if p.stat().st_size > 1024]
            if full_res.returncode != 0 or not matches:
                stderr_tail = (full_res.stderr or "")[-600:]
                raise RuntimeError(f"yt-dlp failed for {url}: {stderr_tail}")
            raw_file = matches[0]

        normalize_video_file(
            raw_file,
            out_path,
            start_sec=0.0 if already_trimmed else start_sec,
            duration_sec=duration_sec,
            max_height=max_height,
            keep_audio=keep_audio,
        )


def fetch_video_url(item: dict[str, Any], out_path: Path) -> dict[str, Any]:
    url = str(item.get("url", "")).strip()
    if not url:
        raise ValueError("video_url requires 'url'")
    start_sec = max(0.0, float(item.get("startSec", 0.0) or 0.0))
    dur_raw = item.get("durationSec")
    duration_sec = float(dur_raw) if dur_raw is not None else None
    max_height = int(item.get("maxHeight", 1080) or 1080)
    keep_audio = bool(item.get("keepAudio", False))

    download_and_normalize_video(
        url,
        out_path,
        start_sec=start_sec,
        duration_sec=duration_sec,
        max_height=max_height,
        keep_audio=keep_audio,
    )
    return {
        "provider": "direct_url" if is_direct_video_url(url) else "yt-dlp",
        "sourceUrl": url,
        "downloadUrl": url,
        "credit": str(item.get("credit", "")),
        "license": str(item.get("license", "")),
    }


def search_pexels_videos(query: str, max_height: int) -> list[dict[str, Any]]:
    api_key = os.environ.get("PEXELS_API_KEY", "").strip()
    if not api_key:
        return []
    data = request_with_retry(
        "GET",
        "https://api.pexels.com/videos/search",
        params={"query": query, "per_page": "6"},
        headers={"Authorization": api_key},
    ).json()
    out: list[dict[str, Any]] = []
    for vid in data.get("videos") or []:
        files = [f for f in (vid.get("video_files") or []) if f.get("link") and "mp4" in str(f.get("file_type", ""))]
        files.sort(key=lambda f: abs(int(f.get("height") or 0) - max_height))
        if not files:
            continue
        chosen = files[0]
        out.append(
            {
                "provider": "pexels",
                "url": chosen["link"],
                "pageUrl": vid.get("url") or chosen["link"],
                "author": (vid.get("user") or {}).get("name", "Pexels"),
                "license": "Pexels License",
            }
        )
    return out


def search_pixabay_videos(query: str) -> list[dict[str, Any]]:
    api_key = os.environ.get("PIXABAY_API_KEY", "").strip()
    if not api_key:
        return []
    data = request_with_retry(
        "GET",
        "https://pixabay.com/api/videos/",
        params={"key": api_key, "q": query, "per_page": "6", "safesearch": "true"},
    ).json()
    out: list[dict[str, Any]] = []
    for hit in data.get("hits") or []:
        videos = hit.get("videos") or {}
        chosen = videos.get("large") or videos.get("medium") or videos.get("small")
        if not chosen or not chosen.get("url"):
            continue
        out.append(
            {
                "provider": "pixabay",
                "url": chosen["url"],
                "pageUrl": hit.get("pageURL") or chosen["url"],
                "author": hit.get("user") or "Pixabay",
                "license": "Pixabay Content License",
            }
        )
    return out


def search_wikimedia_videos(query: str) -> list[dict[str, Any]]:
    params = {
        "action": "query",
        "generator": "search",
        "gsrsearch": f"{query} filetype:video",
        "gsrnamespace": "6",
        "gsrlimit": "8",
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "format": "json",
    }
    data = request_with_retry("GET", "https://commons.wikimedia.org/w/api.php", params=params).json()
    pages = (data.get("query") or {}).get("pages") or {}
    out: list[dict[str, Any]] = []
    bad_keywords = ("shoot", "rampage", "bodycam", "graphic", "autopsy", "execution", "homicide")
    for page in sorted(pages.values(), key=lambda p: p.get("index", 999)):
        title_lower = str(page.get("title", "")).lower()
        if any(b in title_lower for b in bad_keywords):
            continue
        infos = page.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        if int(info.get("size") or 0) > MAX_VIDEO_BYTES:
            continue
        vurl = info.get("url")
        if not vurl:
            continue
        extmeta = info.get("extmetadata") or {}
        out.append(
            {
                "provider": "wikimedia",
                "url": vurl,
                "pageUrl": info.get("descriptionurl") or vurl,
                "author": strip_html((extmeta.get("Artist") or {}).get("value", "")),
                "license": strip_html((extmeta.get("LicenseShortName") or {}).get("value", "")),
            }
        )
    return out


def search_archive_videos(query: str) -> list[dict[str, Any]]:
    params = {
        "q": f"({query}) AND mediatype:(movies)",
        "fl[]": "identifier,title,creator,licenseurl",
        "rows": "5",
        "page": "1",
        "output": "json",
    }
    data = request_with_retry("GET", "https://archive.org/advancedsearch.php", params=params).json()
    docs = (data.get("response") or {}).get("docs") or []
    out: list[dict[str, Any]] = []
    for doc in docs:
        ident = doc.get("identifier")
        if not ident:
            continue
        try:
            meta = request_with_retry("GET", f"https://archive.org/metadata/{quote(ident)}/files").json()
        except Exception:  # noqa: BLE001
            continue
        mp4s = [
            f
            for f in (meta.get("result") or [])
            if str(f.get("name", "")).lower().endswith(".mp4")
            and int(f.get("size") or 0) > 10000
            and int(f.get("size") or 0) <= MAX_VIDEO_BYTES
        ]
        if not mp4s:
            continue
        mp4s.sort(key=lambda f: int(f.get("size") or 0))
        chosen = mp4s[0]
        fname = quote(str(chosen["name"]), safe="/")
        out.append(
            {
                "provider": "archive",
                "url": f"https://archive.org/download/{quote(ident)}/{fname}",
                "pageUrl": f"https://archive.org/details/{quote(ident)}",
                "author": str(doc.get("creator") or "Internet Archive"),
                "license": str(doc.get("licenseurl") or "Internet Archive"),
            }
        )
    return out


def search_youtube_video(
    query: str,
    out_path: Path,
    *,
    start_sec: float,
    duration_sec: float,
    max_height: int,
    max_source_duration: int,
    keep_audio: bool,
) -> dict[str, Any] | None:
    fmt = (
        f"bestvideo[height<={max_height}][ext=mp4]+bestaudio[ext=m4a]/"
        f"best[height<={max_height}][ext=mp4]/best[height<={max_height}]/best"
    )
    info_cmd = [
        "yt-dlp",
        "--dump-json",
        "--no-playlist",
        "--match-filter",
        f"!is_live & duration <= {max_source_duration}",
        "--max-downloads",
        "1",
        "-f",
        fmt,
        f"ytsearch3:{query}",
    ]
    res = run_cmd(info_cmd)
    for line in res.stdout.splitlines():
        line = line.strip()
        if not line.startswith("{"):
            continue
        try:
            meta = json.loads(line)
        except json.JSONDecodeError:
            continue
        webpage_url = meta.get("webpage_url")
        if not webpage_url:
            continue
        download_and_normalize_video(
            webpage_url,
            out_path,
            start_sec=start_sec,
            duration_sec=duration_sec,
            max_height=max_height,
            keep_audio=keep_audio,
        )
        return {
            "provider": "youtube",
            "sourceUrl": webpage_url,
            "downloadUrl": webpage_url,
            "credit": str(meta.get("uploader") or meta.get("channel") or "YouTube"),
            "license": "YouTube Public Video",
        }
    return None


def fetch_video_search(item: dict[str, Any], out_path: Path) -> dict[str, Any]:
    query = str(item.get("query", "")).strip()
    if not query:
        raise ValueError("video_search requires 'query'")
    provider = str(item.get("provider", "auto")).lower()
    start_sec = max(0.0, float(item.get("startSec", 0.0) or 0.0))
    duration_sec = float(item.get("durationSec", 8.0) or 8.0)
    max_height = int(item.get("maxHeight", 1080) or 1080)
    max_src_dur = int(item.get("maxSourceDurationSec", 900) or 900)
    keep_audio = bool(item.get("keepAudio", False))

    order = (
        ["pexels", "pixabay", "wikimedia", "archive", "youtube"]
        if provider == "auto"
        else [provider]
    )

    for prov in order:
        try:
            if prov == "youtube":
                res = search_youtube_video(
                    query,
                    out_path,
                    start_sec=start_sec,
                    duration_sec=duration_sec,
                    max_height=max_height,
                    max_source_duration=max_src_dur,
                    keep_audio=keep_audio,
                )
                if res:
                    return res
                continue

            if prov == "pexels":
                cands = search_pexels_videos(query, max_height)
            elif prov == "pixabay":
                cands = search_pixabay_videos(query)
            elif prov == "wikimedia":
                cands = search_wikimedia_videos(query)
            elif prov == "archive":
                cands = search_archive_videos(query)
            else:
                raise ValueError(f"Unknown video provider: {prov}")
        except Exception as exc:  # noqa: BLE001
            print(f"[warn] {prov} video search failed for '{query}': {exc}", flush=True)
            continue

        for cand in cands:
            try:
                download_and_normalize_video(
                    cand["url"],
                    out_path,
                    start_sec=start_sec,
                    duration_sec=duration_sec,
                    max_height=max_height,
                    keep_audio=keep_audio,
                )
                return {
                    "provider": cand["provider"],
                    "sourceUrl": cand["pageUrl"],
                    "downloadUrl": cand["url"],
                    "credit": cand.get("author", ""),
                    "license": cand.get("license", ""),
                }
            except Exception as exc:  # noqa: BLE001
                print(f"[warn] candidate video failed ({cand.get('url')}): {exc}", flush=True)

    raise RuntimeError(f"No suitable video found for query '{query}' (provider={provider})")


def fetch_web_screenshot(item: dict[str, Any], out_path: Path) -> dict[str, Any]:
    from playwright.sync_api import sync_playwright

    url = str(item.get("url", "")).strip()
    if not url:
        raise ValueError("web_screenshot requires 'url'")

    width = int(item.get("width", 1280) or 1280)
    height = int(item.get("height", 800) or 800)
    dpr = float(item.get("deviceScaleFactor", 2) or 2)
    scroll_y = int(item.get("scrollY", 0) or 0)
    scroll_to_text = str(item.get("scrollToText", "")).strip()
    full_page = bool(item.get("fullPage", False))
    dark_mode = bool(item.get("darkMode", False))
    wait_ms = int(item.get("waitMs", 1500) or 1500)
    hide_cookies = bool(item.get("hideCookies", True))
    selector = item.get("selector")
    clip_selector = bool(item.get("clipSelector", False))
    highlight_raw = item.get("highlightText")
    highlights = (
        [highlight_raw]
        if isinstance(highlight_raw, str) and highlight_raw.strip()
        else [str(h) for h in (highlight_raw or []) if str(h).strip()]
    )

    out_path.parent.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True)
        context = browser.new_context(
            viewport={"width": width, "height": height},
            device_scale_factor=dpr,
            color_scheme="dark" if dark_mode else "light",
            user_agent=USER_AGENT,
        )
        page = context.new_page()
        resp = page.goto(url, wait_until="domcontentloaded", timeout=45000)
        if resp and resp.status >= 400:
            status = resp.status
            browser.close()
            raise RuntimeError(f"HTTP {status} when loading web_screenshot URL: {url}")

        try:
            page.wait_for_load_state("networkidle", timeout=8000)
        except Exception:  # noqa: BLE001
            pass

        if wait_ms > 0:
            page.wait_for_timeout(wait_ms)

        # Check cleanly for anti-bot / CAPTCHA pages — never bypass
        page_text = (page.title() + "\n" + (page.content()[:8000] if page.content() else "")).lower()
        for sig in BLOCK_SIGNATURES:
            if sig in page_text:
                browser.close()
                raise RuntimeError(f"Blocked by anti-bot/CAPTCHA gate on {url}; refusing to bypass.")

        if hide_cookies:
            page.add_style_tag(
                content="""
                [id*="cookie" i], [class*="cookie" i], [id*="consent" i], [class*="consent" i],
                [aria-label*="cookie" i], .fc-consent-root, #onetrust-consent-sdk,
                #siteNotice, #centralNotice, .cn-fundraising, .frb-inline,
                .vector-header-container, #mw-head, #mw-panel, .mw-editsection, .vector-page-toolbar {
                  display: none !important;
                  visibility: hidden !important;
                }
                body { padding: 12px 18px !important; }
                """
            )

        if scroll_to_text:
            page.evaluate(
                """
                (needle) => {
                  const els = Array.from(document.querySelectorAll("p, li, h2, h3, blockquote, article div"));
                  const hit = els.find((el) => (el.innerText || "").toLowerCase().includes(needle.toLowerCase()));
                  if (hit) hit.scrollIntoView({ behavior: "instant", block: "center" });
                }
                """,
                scroll_to_text,
            )
            page.wait_for_timeout(300)
        elif scroll_y > 0:
            page.evaluate(f"window.scrollTo(0, {scroll_y})")
            page.wait_for_timeout(300)

        if highlights:
            page.evaluate(
                """
                (phrases) => {
                  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
                  const nodes = [];
                  let n;
                  while ((n = walk.nextNode())) nodes.push(n);
                  for (const node of nodes) {
                    const txt = node.nodeValue || "";
                    for (const p of phrases) {
                      const idx = txt.toLowerCase().indexOf(p.toLowerCase());
                      if (idx !== -1 && node.parentElement && !["SCRIPT","STYLE","MARK"].includes(node.parentElement.tagName)) {
                        const span = document.createElement("span");
                        span.appendChild(document.createTextNode(txt.slice(0, idx)));
                        const mark = document.createElement("mark");
                        mark.style.backgroundColor = "#FACC15";
                        mark.style.color = "#0B0E14";
                        mark.style.padding = "2px 4px";
                        mark.style.borderRadius = "3px";
                        mark.textContent = txt.slice(idx, idx + p.length);
                        span.appendChild(mark);
                        span.appendChild(document.createTextNode(txt.slice(idx + p.length)));
                        node.parentNode.replaceChild(span, node);
                        break;
                      }
                    }
                  }
                }
                """,
                highlights,
            )

        is_jpg = out_path.suffix.lower() in (".jpg", ".jpeg")
        ss_kwargs: dict[str, Any] = {
            "path": str(out_path),
            "type": "jpeg" if is_jpg else "png",
        }
        if is_jpg:
            ss_kwargs["quality"] = 90

        if isinstance(selector, str) and selector.strip() and clip_selector:
            loc = page.locator(selector.strip()).first
            loc.screenshot(**ss_kwargs)
        else:
            page.screenshot(full_page=full_page, **ss_kwargs)

        title = page.title()
        browser.close()

    return {
        "provider": "playwright",
        "sourceUrl": url,
        "downloadUrl": url,
        "credit": title or urlparse(url).netloc,
        "license": "Web Capture (fair-use editorial reference)",
    }


def process_media_item(item: dict[str, Any], force: bool) -> dict[str, Any]:
    out_path = validate_out_path(item.get("out"))
    kind = str(item.get("kind", "")).strip()

    if out_path.exists() and out_path.stat().st_size > 1024 and not force:
        print(f"[cache] media exists: {out_path}", flush=True)
        return {
            "out": out_path.as_posix(),
            "kind": kind,
            "status": "cached",
            "provider": "cache",
            "sourceUrl": str(item.get("url") or item.get("query") or ""),
            "credit": str(item.get("credit", "")),
            "license": str(item.get("license", "")),
            "bytes": out_path.stat().st_size,
            "sha256": sha256_file(out_path),
        }

    if kind == "image_url":
        info = fetch_image_url(item, out_path)
    elif kind == "image_search":
        info = fetch_image_search(item, out_path)
    elif kind == "video_url":
        info = fetch_video_url(item, out_path)
    elif kind == "video_search":
        info = fetch_video_search(item, out_path)
    elif kind == "web_screenshot":
        info = fetch_web_screenshot(item, out_path)
    else:
        raise ValueError(f"Unsupported media kind '{kind}'")

    return {
        "out": out_path.as_posix(),
        "kind": kind,
        "status": "fetched",
        **info,
        "bytes": out_path.stat().st_size if out_path.exists() else 0,
        "sha256": sha256_file(out_path) if out_path.exists() else "",
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Fetch internet images, footage, and web screenshots for Cloud Video Studio")
    parser.add_argument("--storyboard", default="storyboard.json", help="Path to storyboard JSON")
    parser.add_argument("--manifest", default="out/media_manifest.json", help="Path to write provenance manifest JSON")
    parser.add_argument("--force", action="store_true", help="Re-fetch even if output file already exists")
    args = parser.parse_args()

    sb_path = Path(args.storyboard)
    sb = json.loads(sb_path.read_text(encoding="utf-8"))
    media_list = (sb.get("meta") or {}).get("media") or []

    manifest_entries: list[dict[str, Any]] = []
    for idx, item in enumerate(media_list):
        if not isinstance(item, dict):
            raise ValueError(f"meta.media[{idx}] must be an object")
        try:
            entry = process_media_item(item, force=args.force)
            manifest_entries.append(entry)
            print(f"[ok] {entry['kind']} -> {entry['out']} ({entry['status']}, {entry['bytes']:,} bytes)", flush=True)
        except Exception as exc:  # noqa: BLE001
            if item.get("optional", False):
                print(f"[warn] optional meta.media[{idx}] failed ({item.get('out')}): {exc}", flush=True)
                manifest_entries.append(
                    {
                        "out": str(item.get("out", "")),
                        "kind": str(item.get("kind", "")),
                        "status": "failed",
                        "error": str(exc),
                    }
                )
            else:
                raise

    if args.manifest:
        manifest_path = Path(args.manifest)
        manifest_path.parent.mkdir(parents=True, exist_ok=True)
        manifest_path.write_text(json.dumps({"items": manifest_entries}, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"Wrote media manifest: {manifest_path} ({len(manifest_entries)} item(s))", flush=True)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
