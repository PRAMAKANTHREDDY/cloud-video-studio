#!/usr/bin/env python3
"""
Cloud Internet Media & Footage Fetcher for Cloud Video Studio.

Runs ONLY inside GitHub Actions `plan-clips` (never downloading heavy video/browser assets
on the 8 GB laptop). Reads `meta.media` from storyboard.json, fetches public images,
news/archival/web video clips, and headless website/article screenshots into `assets/fetched/`,
and records provenance/attribution metadata in `out/media_manifest.json`.

Supported `kind` values:
  - image_url:      Direct image download (verified & resized via Pillow)
  - image_search:   Keyless Wikimedia Commons / Wikipedia / Openverse (+ optional Pexels/Pixabay/Unsplash/Flickr keys;
                    "webSearch": true adds a no-key DuckDuckGo image search for named films / people)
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

import sys as _sys

_sys.path.insert(0, str(Path(__file__).resolve().parent))
from media_guard import GUARD_VERSION, burned_text_frames, has_burned_text, metadata_conflict, rank_media, vision_check  # noqa: E402
import asset_cache  # noqa: E402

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
    item: dict[str, Any] | None = None,
) -> dict[str, Any] | None:
    item = item or {}
    query = str(item.get("expect") or item.get("query") or "")
    avoid = [str(a) for a in (item.get("avoid") or [])]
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
    skip = int(item.get("skip", 0) or 0)  # same query used again in one video -> take a different picture
    if 0 < skip < len(ordered):
        ordered = ordered[skip:] + ordered[:skip]

    names = subject_names(str(item.get("query") or query))
    picked = ai_pick_image(ordered, out_path, min_width, max_size, item, query)
    if picked is not None:
        return picked or None  # {} = Gemini looked and nothing was good enough -> next provider
    for cand in ordered:
        if blocked_source(cand.get("url"), cand.get("pageUrl")):
            continue
        if license_blocked(cand.get("license")):
            print(f"[guard] skip image {unquote(str(cand.get('pageUrl', '')))[-90:]}: licence {cand.get('license')} is NC/ND", flush=True)
            continue
        why = metadata_conflict(query, " ".join([str(cand.get("meta", "")), unquote(str(cand.get("pageUrl", "")))]), avoid)
        if why:
            print(f"[guard] skip image {unquote(str(cand.get('pageUrl', '')))[-90:]}: {why}", flush=True)
            continue
        try:
            raw, ctype = download_binary_capped(cand["url"], MAX_IMAGE_BYTES, IMAGE_TIMEOUT_SEC)
            if ctype and not ctype.startswith("image/") and ctype != "application/octet-stream":
                continue
            w, h = save_normalized_image(raw, out_path, max_size=max_size)
            if w < min(320, min_width):
                out_path.unlink(missing_ok=True)
                continue
            vc = vision_check(out_path, query) if query else None
            if vc is not None and not vc["ok"]:
                print(f"[guard] skip image {cand.get('pageUrl')}: vision check: {vc['why']}", flush=True)
                out_path.unlink(missing_ok=True)
                continue
            if vc is None and cand.get("provider") == "web":
                # no vision check possible: a web picture must at least name the subject in its page title / address
                text = str(cand.get("subjectText", "")).lower().replace("’", "'")
                if not names or not all(n in text for n in names):
                    print(f"[guard] skip web image {str(cand.get('pageUrl'))[:90]}: cannot confirm it shows {' '.join(names) or query}", flush=True)
                    out_path.unlink(missing_ok=True)
                    continue
            if cand.get("trackUrl"):
                try:  # Unsplash: report the download, as their API guidelines require
                    request_with_retry("GET", cand["trackUrl"], headers=cand.get("trackHeaders"), timeout=10)
                except Exception:  # noqa: BLE001
                    pass
            return {
                "guard": GUARD_VERSION,
                "vision": vc,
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


RANK_TOP_N = 6
RANK_MIN_RELEVANCE = 6
RANK_MIN_IMPACT = 5


def ai_pick_image(
    ordered: list[dict[str, Any]], out_path: Path, min_width: int, max_size: int, item: dict[str, Any], query: str
) -> dict[str, Any] | None:
    """Download the ~6 largest clean candidates and let ONE Gemini call score them (relevance, impact,
    quality). Returns the picked entry, {} when none is good enough, or None when Gemini can't run
    (the caller then uses the old one-by-one checks)."""
    if not query or not os.environ.get("GEMINI_API_KEY") or os.environ.get("CVS_VISION_CHECK", "1") == "0":
        return None
    avoid = [str(a) for a in (item.get("avoid") or [])]
    pool = [c for c in ordered
            if not blocked_source(c.get("url"), c.get("pageUrl")) and not license_blocked(c.get("license"))
            and not metadata_conflict(query, " ".join([str(c.get("meta", "")), unquote(str(c.get("pageUrl", "")))]), avoid)]
    pool.sort(key=lambda c: -(int(c.get("width") or 0) * int(c.get("height") or 0)))
    tmp: list[tuple[dict[str, Any], Path, int, int]] = []
    for k, cand in enumerate(pool[: RANK_TOP_N + 2]):
        if len(tmp) >= RANK_TOP_N:
            break
        p = out_path.with_name(f"{out_path.stem}_cand{k}.jpg")
        try:
            raw, ctype = download_binary_capped(cand["url"], MAX_IMAGE_BYTES, IMAGE_TIMEOUT_SEC)
            if ctype and not ctype.startswith("image/") and ctype != "application/octet-stream":
                continue
            w, h = save_normalized_image(raw, p, max_size=max_size)
            if w < min(320, min_width):
                p.unlink(missing_ok=True)
                continue
            tmp.append((cand, p, w, h))
        except Exception as exc:  # noqa: BLE001
            print(f"[warn] candidate image failed ({cand.get('url')}): {exc}", flush=True)
    if not tmp:
        return None
    try:
        scores = rank_media([t[1] for t in tmp], query)
        if scores is None:
            return None
        ranked = sorted(zip(tmp, scores), key=lambda x: -(x[1]["relevance"] + x[1]["impact"] + x[1]["quality"]))
        for (cand, p, w, h), sc in ranked:
            if sc["relevance"] < RANK_MIN_RELEVANCE or sc["impact"] < RANK_MIN_IMPACT or sc["quality"] < 4:
                continue
            shutil.move(str(p), str(out_path))
            print(f"[rank] {out_path.name}: picked {cand.get('provider')} {str(cand.get('pageUrl'))[:80]} "
                  f"(rel {sc['relevance']:.0f}, impact {sc['impact']:.0f}, quality {sc['quality']:.0f}: {sc['why']})", flush=True)
            if cand.get("trackUrl"):
                try:
                    request_with_retry("GET", cand["trackUrl"], headers=cand.get("trackHeaders"), timeout=10)
                except Exception:  # noqa: BLE001
                    pass
            return {
                "guard": GUARD_VERSION,
                "vision": {"ok": True, "why": sc["why"], "matches": True, "scores": sc},
                "provider": cand.get("provider", "web"),
                "sourceUrl": cand.get("pageUrl") or cand["url"],
                "downloadUrl": cand["url"],
                "credit": cand.get("author", ""),
                "license": cand.get("license", ""),
                "width": w,
                "height": h,
            }
        best = ranked[0][1] if ranked else {}
        print(f"[rank] {out_path.name}: no candidate good enough for '{query}' (best rel {best.get('relevance', 0):.0f}, impact {best.get('impact', 0):.0f})", flush=True)
        return {}
    finally:
        for _, p, _, _ in tmp:
            p.unlink(missing_ok=True)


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
        meta_text = " ".join(
            [str(page.get("title", ""))]
            + [strip_html(str((extmeta.get(k) or {}).get("value", ""))) for k in ("ImageDescription", "ObjectName", "Categories")]
        )
        out.append(
            {
                "provider": "wikimedia",
                "meta": meta_text,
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
                "meta": str(page.get("title", "")),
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


_OPENVERSE_TOKEN: dict[str, Any] = {}


def openverse_headers() -> dict[str, str]:
    """Bearer token from OPENVERSE_CLIENT_ID / OPENVERSE_CLIENT_SECRET (higher rate limits).
    Without them, or if the token request fails, Openverse is used anonymously as before."""
    cid = os.environ.get("OPENVERSE_CLIENT_ID", "").strip()
    secret = os.environ.get("OPENVERSE_CLIENT_SECRET", "").strip()
    if not cid or not secret:
        return {}
    if _OPENVERSE_TOKEN.get("token") and _OPENVERSE_TOKEN.get("until", 0) > time.time() + 60:
        return {"Authorization": f"Bearer {_OPENVERSE_TOKEN['token']}"}
    if _OPENVERSE_TOKEN.get("failed"):
        return {}
    try:
        resp = get_requests().post(
            "https://api.openverse.org/v1/auth_tokens/token/",
            data={"grant_type": "client_credentials", "client_id": cid, "client_secret": secret},
            headers={"User-Agent": USER_AGENT},
            timeout=15,
        )
        resp.raise_for_status()
        data = resp.json()
        _OPENVERSE_TOKEN.update(token=data["access_token"], until=time.time() + float(data.get("expires_in", 3600)))
        return {"Authorization": f"Bearer {_OPENVERSE_TOKEN['token']}"}
    except Exception as exc:  # noqa: BLE001
        _OPENVERSE_TOKEN["failed"] = True
        print(f"[warn] Openverse token request failed ({type(exc).__name__}); using Openverse without it", flush=True)
        return {}


def search_openverse_images(query: str) -> list[dict[str, Any]]:
    url = "https://api.openverse.org/v1/images/"
    params = {"q": query, "page_size": "10"}
    data = request_with_retry("GET", url, params=params, headers=openverse_headers()).json()
    out: list[dict[str, Any]] = []
    for res in data.get("results") or []:
        img_url = res.get("url")
        if not img_url:
            continue
        out.append(
            {
                "provider": "openverse",
                "meta": " ".join([str(res.get("title") or "")] + [str(t.get("name", "")) for t in (res.get("tags") or []) if isinstance(t, dict)]),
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
                "meta": str(p.get("alt") or ""),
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
                "meta": str(hit.get("tags") or ""),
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


MEDIA_BLOCKLIST = Path("assets/media_blocklist.txt")


def blocked_source(*urls: Any) -> bool:
    """Source / page URLs listed in assets/media_blocklist.txt (one per line, # comments) are never used."""
    if not MEDIA_BLOCKLIST.exists():
        return False
    bad = {ln.strip() for ln in MEDIA_BLOCKLIST.read_text(encoding="utf-8").splitlines() if ln.strip() and not ln.startswith("#")}
    return any(str(u or "").strip() in bad for u in urls)


def license_blocked(lic: Any) -> bool:
    """True for non-commercial (NC) or no-derivatives (ND) licences. The channel is monetised."""
    return bool(re.search(r"(^|[^A-Z])(NC|ND)([^A-Z]|$)", str(lic or "").upper()))


def search_unsplash_images(query: str, orientation: str) -> list[dict[str, Any]]:
    """Optional: only when UNSPLASH_ACCESS_KEY is set. Unsplash License allows commercial use."""
    api_key = os.environ.get("UNSPLASH_ACCESS_KEY", "").strip()
    if not api_key:
        return []
    params: dict[str, Any] = {"query": query, "per_page": "8", "content_filter": "high"}
    if orientation in ("landscape", "portrait"):
        params["orientation"] = orientation
    headers = {"Authorization": f"Client-ID {api_key}", "Accept-Version": "v1"}
    data = request_with_retry("GET", "https://api.unsplash.com/search/photos", params=params, headers=headers).json()
    out: list[dict[str, Any]] = []
    for p in data.get("results") or []:
        urls, links, user = p.get("urls") or {}, p.get("links") or {}, p.get("user") or {}
        src = urls.get("regular") or urls.get("full")
        if not src:
            continue
        name = str(user.get("name") or user.get("username") or "Unsplash")
        out.append(
            {
                "provider": "unsplash",
                "meta": " ".join(str(x or "") for x in (p.get("alt_description"), p.get("description"))),
                "url": src,
                "pageUrl": links.get("html") or src,
                "mime": "image/jpeg",
                "width": int(p.get("width") or 0),
                "height": int(p.get("height") or 0),
                "author": f"Photo by {name} on Unsplash",
                "license": "Unsplash License",
                # Unsplash API guidelines: report each photo that is actually used
                "trackUrl": links.get("download_location") or "",
                "trackHeaders": headers,
            }
        )
    return out


FLICKR_LICENSES = {"4": "CC BY 2.0", "5": "CC BY-SA 2.0", "9": "CC0 1.0", "10": "Public Domain Mark 1.0"}


def search_flickr_images(query: str) -> list[dict[str, Any]]:
    """Optional: only when FLICKR_API_KEY is set. Commercial-safe licences only (no NC / ND)."""
    api_key = os.environ.get("FLICKR_API_KEY", "").strip()
    if not api_key:
        return []
    params = {
        "method": "flickr.photos.search", "api_key": api_key, "text": query, "license": ",".join(FLICKR_LICENSES),
        "sort": "relevance", "content_type": "1", "media": "photos", "safe_search": "1", "per_page": "10",
        "extras": "owner_name,license,url_l,tags", "format": "json", "nojsoncallback": "1",
    }
    data = request_with_retry("GET", "https://api.flickr.com/services/rest/", params=params).json()
    out: list[dict[str, Any]] = []
    for p in (data.get("photos") or {}).get("photo") or []:
        lic = FLICKR_LICENSES.get(str(p.get("license")))
        src = p.get("url_l")
        if not lic or not src:
            continue
        out.append(
            {
                "provider": "flickr",
                "meta": " ".join([str(p.get("title") or ""), str(p.get("tags") or "")]),
                "url": src,
                "pageUrl": f"https://www.flickr.com/photos/{p.get('owner')}/{p.get('id')}",
                "mime": "",
                "width": int(p.get("width_l") or 0),
                "height": int(p.get("height_l") or 0),
                "author": str(p.get("ownername") or "Flickr"),
                "license": lic,
            }
        )
    return out


# ---- no-key web image search (DuckDuckGo), only for named films / people / events -------------
WEB_BLOCKED_DOMAINS = ("pinterest.", "pinimg.com", "shutterstock.", "alamy.", "gettyimages.", "istockphoto.",
                       "istock.", "dreamstime.", "123rf.", "depositphotos.", "vectorstock.", "freepik.")
WEB_MIN_SHORT_SIDE = 720
_last_web_request = [0.0]


def _web_get(url: str, params: dict[str, Any], headers: dict[str, str] | None = None) -> Any:
    """At most one request per second, short timeout, no retries (a failure just skips the source)."""
    wait = 1.0 - (time.time() - _last_web_request[0])
    if wait > 0:
        time.sleep(wait)
    _last_web_request[0] = time.time()
    h = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "Accept-Language": "en-US,en;q=0.8"}
    h.update(headers or {})
    resp = get_requests().get(url, params=params, headers=h, timeout=10)
    resp.raise_for_status()
    return resp


def search_web_images(query: str) -> list[dict[str, Any]]:
    try:
        page = _web_get("https://duckduckgo.com/", {"q": query, "iax": "images", "ia": "images"}).text
        if any(sig in page.lower() for sig in BLOCK_SIGNATURES):
            return []  # never try to get past an anti-bot page
        m = re.search(r"vqd=[\"']?([\d-]+)[\"']?", page)
        if not m:
            return []
        data = _web_get(
            "https://duckduckgo.com/i.js",
            {"l": "wt-wt", "o": "json", "q": query, "vqd": m.group(1), "p": "1", "f": ",,,"},
            {"Referer": "https://duckduckgo.com/", "Accept": "application/json"},
        ).json()
    except Exception:  # noqa: BLE001
        return []
    out: list[dict[str, Any]] = []
    for r in data.get("results") or []:
        img, page_url = str(r.get("image") or ""), str(r.get("url") or "")
        w, h = int(r.get("width") or 0), int(r.get("height") or 0)
        hosts = (urlparse(img).netloc + " " + urlparse(page_url).netloc).lower()
        if not img.startswith("http") or any(d in hosts for d in WEB_BLOCKED_DOMAINS):
            continue
        if w and h and min(w, h) < WEB_MIN_SHORT_SIDE:
            continue
        domain = urlparse(page_url).netloc.lower().removeprefix("www.")
        title = strip_html(str(r.get("title") or ""))
        out.append(
            {
                "provider": "web",
                "meta": f"{title} {domain}",
                "url": img,
                "pageUrl": page_url or img,
                "mime": "",
                "width": w,
                "height": h,
                "author": f"{title[:60]} / {domain}" if title else domain,
                "license": "Web image (fair-use editorial reference)",
                "subjectText": f"{title} {domain} {unquote(page_url)}",
            }
        )
    return out


_GENERIC_WORDS = {"film", "films", "movie", "poster", "teaser", "trailer", "news", "photo", "image", "official",
                  "first", "look", "release", "actor", "actress", "the", "and", "india", "indian", "telugu"}


def subject_names(query: str) -> list[str]:
    """Proper names in a query ('Avira AI film poster' -> ['avira']), used when no vision check can run."""
    names = []
    for tok in re.findall(r"[A-Za-z][A-Za-z'’.]+", query):
        t = tok.strip(".'’").split("'")[0].split("’")[0]
        if len(t) >= 3 and t[0].isupper() and not t.isupper() and t.lower() not in _GENERIC_WORDS:
            names.append(t.lower())
    return names


def wants_web_search(item: dict[str, Any]) -> bool:
    """Web search only for photo/news items about a specific named subject."""
    if "webSearch" in item:
        return bool(item.get("webSearch"))
    return False


def resolve_commons_file(url: str) -> tuple[str, dict[str, str]]:
    """A Wikimedia Commons file page (https://commons.wikimedia.org/wiki/File:X.jpg) -> direct image URL
    plus its author / licence, so a media list can just paste the page link."""
    m = re.search(r"commons\.wikimedia\.org/wiki/(File:[^?#]+)", url)
    if not m:
        return url, {}
    data = request_with_retry("GET", "https://commons.wikimedia.org/w/api.php", params={
        "action": "query", "format": "json", "titles": unquote(m.group(1)), "prop": "imageinfo",
        "iiprop": "url|extmetadata", "iiurlwidth": "1920"}).json()
    page = next(iter((data.get("query") or {}).get("pages", {}).values()), {})
    ii = (page.get("imageinfo") or [{}])[0]
    em = ii.get("extmetadata") or {}
    return ii.get("thumburl") or ii.get("url") or url, {
        "license": strip_html((em.get("LicenseShortName") or {}).get("value", "")),
        "credit": strip_html((em.get("Artist") or {}).get("value", ""))[:60],
        "page": url,
    }


def fetch_image_url(item: dict[str, Any], out_path: Path) -> dict[str, Any]:
    url = str(item.get("url", "")).strip()
    if not url:
        raise ValueError("image_url requires 'url'")
    url, commons = resolve_commons_file(url)
    max_size = int(item.get("maxSize", 1920) or 1920)
    raw, ctype = download_binary_capped(url, MAX_IMAGE_BYTES, IMAGE_TIMEOUT_SEC)
    if ctype and not ctype.startswith("image/") and ctype != "application/octet-stream":
        raise RuntimeError(f"URL did not return an image Content-Type ({ctype}): {url}")
    w, h = save_normalized_image(raw, out_path, max_size=max_size)
    host = urlparse(url).netloc.lower()
    provider = str(item.get("provider") or ("wikimedia" if commons or "wikimedia.org" in host else "pixabay" if "pixabay.com" in host else "direct_url"))
    return {
        "provider": provider,
        "sourceUrl": str(item.get("page") or commons.get("page") or url),
        "downloadUrl": url,
        "credit": str(item.get("credit") or commons.get("credit", "")),
        "license": str(item.get("license") or commons.get("license", "")),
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
        else [p.strip() for p in provider.split(",") if p.strip()]
    )

    # optional keyed sources (silently skipped without a key), then the web search for named subjects
    for extra in ("unsplash", "flickr"):
        if extra not in order:
            order.append(extra)
    if wants_web_search(item) and "web" not in order:
        order.append("web")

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
            elif prov == "unsplash":
                cands = search_unsplash_images(query, orientation)
            elif prov == "flickr":
                cands = search_flickr_images(query)
            elif prov == "web":
                cands = search_web_images(query)
                if not cands:
                    continue
                print(f"[web] {len(cands)} web image candidate(s) for '{query}'", flush=True)
                picked = pick_and_download_image(cands, out_path, min_width, max_size, orientation, item)
                if picked:
                    return picked
                continue
            else:
                raise ValueError(f"Unknown image provider: {prov}")
        except Exception as exc:  # noqa: BLE001
            print(f"[warn] {prov} image search failed for '{query}': {exc}", flush=True)
            continue

        if cands:
            picked = pick_and_download_image(cands, out_path, min_width, max_size, orientation, item)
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


def lookup_channel_name(url: str) -> str:
    """Real channel / uploader name for an on-screen credit (credit: "auto")."""
    res = run_cmd(["yt-dlp", "--no-playlist", "--skip-download", "--no-warnings", "--print", "%(channel)s|%(uploader)s", url])
    if res.returncode != 0:
        return ""
    for part in (res.stdout or "").strip().splitlines()[-1:][0].split("|") if (res.stdout or "").strip() else []:
        if part and part not in {"NA", "None"}:
            part = part.strip()
            try:  # Windows decodes yt-dlp's UTF-8 output as cp1252: undo the mojibake
                part = part.encode("cp1252").decode("utf-8")
            except (UnicodeEncodeError, UnicodeDecodeError):
                pass
            return part
    return ""


def pick_best_window(video: Path, length: float, fps: float = 2.0, text_flags: list[bool] | None = None) -> tuple[float, str]:
    """Score every `length`-second window of `video`: lots of motion and detail is good; big flat
    colour areas (title cards, slates, lower-third banners filling the frame) and black frames are bad."""
    w, h = 64, 36
    res = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(video), "-vf", f"fps={fps},scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        capture_output=True,
    )
    raw = res.stdout
    size = w * h * 3
    frames = [raw[i:i + size] for i in range(0, len(raw) - size + 1, size)]
    if len(frames) < 2:
        return 0.0, "too short to analyse"
    flat, dark, motion = [], [], [0.0]
    for k, fr in enumerate(frames):
        bins: dict[int, int] = {}
        lum = 0
        for i in range(0, size, 3):
            r, g, b = fr[i], fr[i + 1], fr[i + 2]
            key = (r >> 5) << 6 | (g >> 5) << 3 | (b >> 5)
            bins[key] = bins.get(key, 0) + 1
            lum += r + g + b
        flat.append(max(bins.values()) / (w * h))
        dark.append(lum / (w * h * 3) < 22)
        if k:
            prev = frames[k - 1]
            motion.append(sum(abs(fr[i] - prev[i]) for i in range(0, size, 9)) / (size / 9) / 255)
    n = max(1, int(round(length * fps)))
    best_i, best_score = 0, -1e9
    text_flags = text_flags or []
    any_clean = False
    for i in range(0, max(1, len(frames) - n + 1)):
        seg = range(i, min(len(frames), i + n))
        # never pick a window with subtitles / tickers / title text baked into the picture
        if any(text_flags[j] for j in range(max(0, i - 1), min(len(text_flags), i + n + 1))):
            continue
        any_clean = True
        m = sum(motion[j] for j in seg) / len(seg)
        f = sum(1 for j in seg if flat[j] > 0.38) / len(seg)
        d = sum(1 for j in seg if dark[j]) / len(seg)
        score = m * 4 - f * 2.5 - d * 3
        if score > best_score:
            best_i, best_score = i, score
    if text_flags and not any_clean:
        return 0.0, "text everywhere"
    return best_i / fps, f"score {best_score:.2f}"


def guard_video_or_raise(item: dict[str, Any], path: Path) -> dict[str, Any] | None:
    """Rejects a downloaded clip with baked-in text or the wrong subject. Never crops to hide it."""
    if not item.get("allowText") and has_burned_text(path):
        _set_aside(path)
        raise RuntimeError("clip has subtitles / tickers / title text baked into the picture")
    expect = str(item.get("expect") or "")
    vc = vision_check(path, expect) if expect else None
    if vc is not None and not vc["ok"]:
        _set_aside(path)
        raise RuntimeError(f"vision check failed: {vc['why']}")
    return vc


def _set_aside(path: Path) -> None:
    if path.exists():
        dst = path.with_name(path.name + ".rejected")
        dst.unlink(missing_ok=True)
        path.rename(dst)


def fetch_video_url(item: dict[str, Any], out_path: Path) -> dict[str, Any]:
    url = str(item.get("url", "")).strip()
    if not url:
        raise ValueError("video_url requires 'url'")
    start_sec = max(0.0, float(item.get("startSec", 0.0) or 0.0))
    dur_raw = item.get("durationSec")
    duration_sec = float(dur_raw) if dur_raw is not None else None
    max_height = int(item.get("maxHeight", 1080) or 1080)
    keep_audio = bool(item.get("keepAudio", False))

    if item.get("pickBest") and duration_sec:
        # Download a longer window, then keep the best `duration_sec` of it: real moving footage,
        # not the channel's title cards / "BREAKING NEWS" slates / black frames.
        search = max(duration_sec + 2, float(item.get("searchSec", 40) or 40))
        with tempfile.TemporaryDirectory(prefix="cvs_pick_") as tmp:
            window = Path(tmp) / "window.mp4"
            download_and_normalize_video(url, window, start_sec=start_sec, duration_sec=search, max_height=max_height, keep_audio=keep_audio)
            flags = [] if item.get("allowText") else burned_text_frames(window)
            best, why = pick_best_window(window, duration_sec, text_flags=flags)
            if why == "text everywhere":
                raise RuntimeError(f"every part of the first {search:.0f}s has subtitles / tickers / title text baked in; fallback will be used")
            if float(why.split()[-1]) < float(item.get("minScore", 0.12)) if why.startswith("score") else False:
                raise RuntimeError(f"no usable footage in the first {search:.0f}s (only title cards / static slates); fallback will be used")
            print(f"[pickBest] {out_path.name}: using {start_sec + best:.1f}s-{start_sec + best + duration_sec:.1f}s of the source ({why})", flush=True)
            normalize_video_file(window, out_path, start_sec=best, duration_sec=duration_sec, max_height=max_height, keep_audio=keep_audio)
        item["startSec"] = round(start_sec + best, 2)
    else:
        download_and_normalize_video(
            url,
            out_path,
            start_sec=start_sec,
            duration_sec=duration_sec,
            max_height=max_height,
            keep_audio=keep_audio,
        )
    # hand-picked clips: only the burned-text guard (the person chose the subject, no Gemini check)
    guard_video_or_raise({**item, "expect": ""} if item.get("pinned") else item, out_path)
    credit = str(item.get("credit", "")).strip()
    if (not credit or credit.lower() == "auto") and not is_direct_video_url(url):
        credit = lookup_channel_name(url) or credit
    return {
        "provider": str(item.get("provider") or ("pixabay" if "pixabay.com" in url else "direct_url" if is_direct_video_url(url) else "yt-dlp")),
        "sourceUrl": str(item.get("page") or url),
        "downloadUrl": url,
        "credit": "" if credit.lower() == "auto" else credit,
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
        if has_burned_text(out_path):
            print(f"[guard] skip {webpage_url}: subtitles / tickers baked into the picture", flush=True)
            _set_aside(out_path)
            continue
        return {
            "provider": "youtube",
            "sourceUrl": webpage_url,
            "downloadUrl": webpage_url,
            "credit": str(meta.get("uploader") or meta.get("channel") or "YouTube"),
            "license": "YouTube Public Video",
        }
    return None


def youtube_search_urls(query: str, max_source_duration: int, n: int = 5) -> list[str]:
    res = run_cmd(["yt-dlp", "--flat-playlist", "--print", "%(webpage_url)s\t%(duration)s", f"ytsearch{n * 2}:{query}"])
    urls = []
    for line in res.stdout.splitlines():
        parts = line.strip().split("\t")
        if not parts or not parts[0].startswith("http"):
            continue
        try:
            dur = float(parts[1]) if len(parts) > 1 and parts[1] not in ("NA", "None", "") else 0
        except ValueError:
            dur = 0
        if dur and (dur > max_source_duration or dur < 8):
            continue
        urls.append(parts[0])
        if len(urls) >= n:
            break
    return urls


RANK_VIDEO_N = 3


def ai_pick_video(cands: list[dict[str, Any]], out_path: Path, item: dict[str, Any], query: str,
                  start_sec: float, duration_sec: float, max_height: int, keep_audio: bool) -> dict[str, Any] | None:
    """Download up to 3 clean clips and score them in ONE Gemini call (3 frames each). The clip window
    then starts at the frame Gemini liked best. None = Gemini can't run (old first-good-clip logic)."""
    expect = str(item.get("expect") or query)
    if not cands or not os.environ.get("GEMINI_API_KEY") or os.environ.get("CVS_VISION_CHECK", "1") == "0":
        return None
    got: list[tuple[dict[str, Any], Path]] = []
    for k, cand in enumerate(cands[:6]):
        if len(got) >= RANK_VIDEO_N:
            break
        p = out_path.with_name(f"{out_path.stem}_cand{k}{out_path.suffix}")
        try:
            # a longer window so a later "best moment" still leaves a full-length clip
            download_and_normalize_video(cand["url"], p, start_sec=start_sec, duration_sec=duration_sec * 2,
                                         max_height=max_height, keep_audio=keep_audio)
            guard_video_or_raise({**item, "expect": ""}, p)  # text guard only; Gemini judges the subject below
            got.append((cand, p))
        except Exception as exc:  # noqa: BLE001
            p.unlink(missing_ok=True)
            print(f"[warn] candidate video failed ({cand.get('url')}): {exc}", flush=True)
    if not got:
        return None
    try:
        scores = rank_media([g[1] for g in got], expect, video_frames=3)
        if scores is None:
            return None
        ranked = sorted(zip(got, scores), key=lambda x: -(x[1]["relevance"] + x[1]["impact"] + x[1]["quality"]))
        for (cand, p), sc in ranked:
            if sc["relevance"] < RANK_MIN_RELEVANCE or sc["impact"] < RANK_MIN_IMPACT or sc["quality"] < 4:
                continue
            # frames were taken at 1/6, 3/6, 5/6 of the clip: start a little before the best one
            span = duration_sec * 2
            begin = max(0.0, min(span - duration_sec, span * (2 * max(1, min(3, sc["best_frame"])) - 1) / 6 - 0.5))
            run_cmd(["ffmpeg", "-y", "-v", "error", "-ss", f"{begin:.2f}", "-i", str(p), "-t", f"{duration_sec:.2f}",
                     "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "veryfast", "-crf", "19", "-movflags", "+faststart",
                     *([] if keep_audio else ["-an"]), str(out_path)])
            print(f"[rank] {out_path.name}: picked {cand.get('provider')} {str(cand.get('pageUrl'))[:80]} from {begin:.1f}s "
                  f"(rel {sc['relevance']:.0f}, impact {sc['impact']:.0f}, quality {sc['quality']:.0f}: {sc['why']})", flush=True)
            return {
                "guard": GUARD_VERSION,
                "vision": {"ok": True, "why": sc["why"], "matches": True, "scores": sc},
                "provider": cand["provider"],
                "sourceUrl": cand["pageUrl"],
                "downloadUrl": cand["url"],
                "credit": cand.get("author", ""),
                "license": cand.get("license", ""),
            }
        print(f"[rank] {out_path.name}: no clip good enough for '{expect}'", flush=True)
        return {}
    finally:
        for _, p in got:
            p.unlink(missing_ok=True)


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
        else [p.strip() for p in provider.split(",") if p.strip()]
    )

    for prov in order:
        try:
            if prov == "youtube" and item.get("pickBest"):
                # news search: try the top results; each goes through pickBest + the text/subject guards
                for url in youtube_search_urls(query, max_src_dur, int(item.get("searchResults", 5) or 5)):
                    try:
                        return fetch_video_url({**item, "url": url}, out_path)
                    except Exception as exc:  # noqa: BLE001
                        print(f"[warn] youtube result {url} not usable: {exc}", flush=True)
                continue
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

        cands = [c for c in cands if not blocked_source(c.get("url"), c.get("pageUrl")) and not license_blocked(c.get("license"))]
        picked = ai_pick_video(cands, out_path, item, query, start_sec, duration_sec, max_height, keep_audio)
        if picked:
            return picked
        if picked == {}:
            continue  # Gemini looked at the best clips of this provider and none was good enough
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
                guard_video_or_raise(item, out_path)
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


def cached_media_problem(item: dict[str, Any], out_path: Path, prev: dict[str, Any] | None) -> str:
    """Re-checks a file fetched by an older run (before these guards existed)."""
    kind = str(item.get("kind", ""))
    if prev and int(prev.get("guard", 0) or 0) >= GUARD_VERSION:
        return ""
    if kind in {"video_url", "video_search"} and not item.get("allowText") and has_burned_text(out_path):
        return "subtitles / tickers baked into the picture"
    expect = "" if item.get("pinned") else str(item.get("expect") or "")
    if expect and kind in {"image_search", "image_url", "video_url", "video_search"}:
        vc = vision_check(out_path, expect)
        if vc is not None and not vc["ok"]:
            return f"does not show '{expect}' ({vc['why']})"
    if kind == "image_search" and prev:
        why = metadata_conflict(str(item.get("expect") or item.get("query") or ""), unquote(str(prev.get("sourceUrl", ""))), [str(a) for a in (item.get("avoid") or [])])
        if why:
            return why
    return ""


def process_media_item(item: dict[str, Any], force: bool, prev: dict[str, Any] | None = None) -> dict[str, Any]:
    out_path = validate_out_path(item.get("out"))
    kind = str(item.get("kind", "")).strip()

    if out_path.exists() and out_path.stat().st_size > 1024 and not force and item.get("pinned"):
        # a hand-picked link may change in the media list while the file name stays: re-download then
        src = out_path.with_name(out_path.name + ".src")
        if not src.exists() or src.read_text(encoding="utf-8").strip() != str(item.get("url", "")).strip():
            print(f"[pinned] {out_path.name}: link changed (or unknown); downloading it again", flush=True)
            _set_aside(out_path)
            return process_media_item(item, force=True, prev=None)
    if out_path.exists() and out_path.stat().st_size > 1024 and not force:
        problem = cached_media_problem(item, out_path, prev)
        if problem:
            print(f"[guard] cached {out_path.name} rejected ({problem}); fetching again", flush=True)
            _set_aside(out_path)
            return process_media_item(item, force=True, prev=None)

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
            "guard": GUARD_VERSION,
        }

    # shared cache across videos (scripts/asset_cache.py): the same request fetched for an earlier video is
    # copied with its provenance (credits stay correct) instead of downloading / searching / vision-checking again
    cache_ok = not item.get("pinned") and kind in SHARED_CACHE_KINDS
    ck = asset_cache.key("media", GUARD_VERSION, {k: v for k, v in item.items() if k not in ("out", "optional")})
    if cache_ok and not force:
        hit = asset_cache.get("media", ck)
        cinfo = hit[1] if hit else None
        if cinfo is not None and (blocked_source(cinfo.get("sourceUrl"), cinfo.get("pageUrl")) or license_blocked(cinfo.get("license"))):
            cinfo = None  # blocklisted / licence banned since it was cached: fetch fresh
        if cinfo is not None:
            out_path.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(hit[0][0], out_path)
            print(f"[asset-cache] {out_path.name} reused from an earlier video", flush=True)
            cinfo = {k: v for k, v in cinfo.items() if not k.startswith("_")}
            return {**cinfo, "out": out_path.as_posix(), "kind": kind, "status": "fetched",
                    "bytes": out_path.stat().st_size, "sha256": sha256_file(out_path)}

    if kind == "image_url" and item.get("pinned") and item.get("fallbackSearch"):
        try:
            info = fetch_image_url(item, out_path)
        except Exception as exc:  # noqa: BLE001
            print(f"[pinned] {out_path.name}: {item.get('url')} failed ({exc}); searching instead", flush=True)
            info = fetch_image_search({**item["fallbackSearch"], "out": item["out"]}, out_path)
            info["pinnedFailed"] = True
    elif kind == "image_url":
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

    entry = {
        "out": out_path.as_posix(),
        "kind": kind,
        "status": "fetched",
        **info,
        "bytes": out_path.stat().st_size if out_path.exists() else 0,
        "sha256": sha256_file(out_path) if out_path.exists() else "",
    }
    if cache_ok and out_path.exists() and out_path.stat().st_size > 1024 and not entry.get("pinnedFailed"):
        asset_cache.put("media", ck, [out_path], {**entry, "guard": GUARD_VERSION})
    return entry


# web screenshots show live pages (they change), so they are always taken fresh
SHARED_CACHE_KINDS = {"image_url", "image_search", "video_url", "video_search"}


# ---------------------------------------------------------------------------
# Fair-use / licensing guard
#   "licensed"  = royalty-free or Creative Commons sources (Pexels, Pixabay, Wikimedia, Openverse, Archive)
#   "fair_use"  = copyrighted third-party material (YouTube, news sites, direct URLs, web screenshots).
#                 Allowed only as SHORT clips used for commentary / news reporting, always credited,
#                 never with the original audio unless explicitly allowed, and never bulk-downloaded.
# ---------------------------------------------------------------------------
FAIR_USE_PROVIDERS = {"youtube", "yt-dlp", "direct_url", "web", "web_screenshot"}
DEFAULT_MAX_CLIP_SEC = 5.0


def enforce_fair_use_request(item: dict[str, Any], policy: dict[str, Any]) -> dict[str, Any]:
    """Validates/clamps a media request BEFORE anything is downloaded. Returns the (possibly clamped) item."""
    item = dict(item)
    kind = str(item.get("kind", ""))
    provider = str(item.get("provider", "auto")).lower()
    if item.get("pinned") and item.get("usage") == "licensed":
        return item  # hand-picked CC / public-domain / stock item with its licence stated
    may_be_third_party = kind in {"video_url", "web_screenshot"} or (kind == "image_url" and not item.get("license")) or "youtube" in provider or (kind == "video_search" and provider == "auto")
    if kind == "video_search" and provider == "auto":
        # never let an "auto" search silently fall through to YouTube without fair-use details
        if not item.get("fairUse"):
            item["provider"] = "pexels,pixabay,wikimedia,archive"
            may_be_third_party = False
    if not may_be_third_party:
        return item
    fu = item.get("fairUse") or {}
    if not isinstance(fu, dict) or not str(fu.get("purpose", "")).strip():
        raise ValueError(
            f"{item.get('out')}: copyrighted source ({kind}/{provider}) needs \"fairUse\": {{\"purpose\": \"commentary|news reporting|criticism\", \"credit\": \"Channel / Site\"}}"
        )
    max_clip = float(policy.get("maxClipSec", DEFAULT_MAX_CLIP_SEC))
    if kind in {"video_url", "video_search"}:
        dur = float(item.get("durationSec") or max_clip)
        if dur > max_clip:
            print(f"[fair-use] {item.get('out')}: clip clamped {dur:.1f}s -> {max_clip:.1f}s", flush=True)
        item["durationSec"] = min(dur, max_clip)
        if not fu.get("allowAudio"):
            item["keepAudio"] = False
    if fu.get("credit") and not item.get("credit"):
        item["credit"] = str(fu["credit"])  # "auto" = look up the real channel name at download time
    return item


def classify_usage(entry: dict[str, Any], item: dict[str, Any]) -> dict[str, Any]:
    prov = str(entry.get("provider", "")).lower()
    third = prov in FAIR_USE_PROVIDERS or item.get("kind") == "web_screenshot"
    if item.get("pinned") and item.get("usage") in ("licensed", "fair_use") and not entry.get("pinnedFailed"):
        third = item["usage"] == "fair_use"
    entry["usage"] = "fair_use" if third else "licensed"
    if third:
        fu = item.get("fairUse") or {}
        entry["fairUsePurpose"] = str(fu.get("purpose", ""))
        fu_credit = str(fu.get("credit", ""))
        entry["credit"] = entry.get("credit") or ("" if fu_credit.lower() == "auto" else fu_credit) or ("YouTube" if prov in {"youtube", "yt-dlp"} else prov)
        entry["clipSec"] = item.get("durationSec")
    return entry


def main() -> int:
    parser = argparse.ArgumentParser(description="Fetch internet images, footage, and web screenshots for Cloud Video Studio")
    parser.add_argument("--storyboard", default="storyboard.json", help="Path to storyboard JSON")
    parser.add_argument("--manifest", default="out/media_manifest.json", help="Path to write provenance manifest JSON")
    parser.add_argument("--force", action="store_true", help="Re-fetch even if output file already exists")
    args = parser.parse_args()

    sb_path = Path(args.storyboard)
    sb = json.loads(sb_path.read_text(encoding="utf-8"))
    media_list = (sb.get("meta") or {}).get("media") or []

    policy = (sb.get("meta") or {}).get("fairUse") or {}
    # keep provenance of files restored from cache
    previous: dict[str, dict[str, Any]] = {}
    if args.manifest and Path(args.manifest).exists():
        try:
            for e in json.loads(Path(args.manifest).read_text(encoding="utf-8")).get("items", []):
                if e.get("status") != "failed":
                    previous[str(e.get("out"))] = e
        except Exception:  # noqa: BLE001
            previous = {}

    manifest_entries: list[dict[str, Any]] = []
    for idx, item in enumerate(media_list):
        if not isinstance(item, dict):
            raise ValueError(f"meta.media[{idx}] must be an object")
        try:
            item = enforce_fair_use_request(item, policy)
            entry = process_media_item(item, force=args.force, prev=previous.get(validate_out_path(item.get("out")).as_posix()) or previous.get(str(item.get("out"))))
            if entry.get("status") == "cached" and entry["out"] in previous:
                entry = {**previous[entry["out"]], "status": "cached", "guard": GUARD_VERSION}
            entry = classify_usage(entry, item)
            if item.get("pinned") and entry.get("status") != "cached" and not entry.get("pinnedFailed"):
                Path(entry["out"]).with_name(Path(entry["out"]).name + ".src").write_text(str(item.get("url", "")).strip(), encoding="utf-8")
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
