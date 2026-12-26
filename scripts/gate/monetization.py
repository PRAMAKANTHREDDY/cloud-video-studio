"""YouTube Monetization, YPP & Advertiser-Suitability Gate (Green-$ protection).

Catches the 7 real-world causes of YouTube demonetization, Yellow-$ (Limited Ads),
Content ID claims, Shorts shelf suppression, and YPP 'Reused / Inauthentic Content'
rejections BEFORE tokens or uploads are wasted:

  1. monetization_ad_words      Hard demonetization words (profanity, self-harm, gore, adult,
                                illegal gambling/betting promos) anywhere + sensitive shock
                                words in the first ~15 s (first 2 sentences) / title / tags.
  2. monetization_tech_policy   Dangerous / illegal tech instructions (how-to-hack tutorials,
                                cracked APKs/keygens, piracy links, carding, paywall bypass)
                                while allowing legitimate tech journalism ("AI hacked a Jeep").
  3. monetization_reused        Re-downloaded Shorts/Reels/TikTok sources, single raw third-party
                                clips > 5 s (Shorts) / > 8 s (long-form), total third-party clip
                                share > 45 %, unmuted third-party clip audio, or missing fair-use
                                commentary purpose + credit.
  4. monetization_watermark     Watermarked stock preview / competitor app assets (TikTok, CapCut,
                                InShot, Shutterstock/Getty preview, etc.) + persistent static
                                corner-logo scan on the rendered MP4.
  5. monetization_music         Commercial / non-royalty-free BGM filenames or external music
                                stems without a cleared license note.
  6. monetization_inauthentic   YPP 'Inauthentic / Repetitious Content' & spam triggers: > 15
                                hashtags, sub4sub / engagement-bait scams, or > 50 % fallback
                                placeholder slides.
  7. monetization_synthetic     YouTube Altered / Synthetic Content Policy: realistic AI video /
                                images (Flow, Veo, Kling, Runway, Nano Banana, Midjourney) of
                                real-looking events/people require `synthetic_disclosure: true`
                                (reminder to tick YouTube Studio -> 'Altered content: Yes').

Standard library + optional numpy/ffmpeg for rendered-video corner watermark detection.
"""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path
from typing import Any

from . import Finding, err, info, warn
from . import script_lint

# ---------------------------------------------------------------------------
# 1. Advertiser-Unfriendly & Community-Guidelines Lexical Patterns
# ---------------------------------------------------------------------------

# Hard demonetization / Community Strike triggers anywhere in script, title, description, tags, or on-screen text.
HARD_AD_BANS: list[tuple[str, re.Pattern[str]]] = [
    ("profanity", re.compile(
        r"\b(fuck(?:ing|ed|er|s)?|motherfuck\w*|shit(?:ty)?|bitch(?:es)?|asshole|bastard|cunt|dickhead|wtf|stfu)\b"
        r"|(?:లవడా|బూతులు|దెంగు|పూకు|మొడ్డ)",
        re.I,
    )),
    ("self_harm", re.compile(
        r"\b(commit\s+suicide|how\s+to\s+kill\s+yourself|self[\s-]?harm\s+method|hang\s+yourself)\b"
        r"|(?:ఆత్మహత్య\s+ఎలా|ఉరి\s+వేసుకోవడం\s+ఎలా)",
        re.I,
    )),
    ("gore_extremism", re.compile(
        r"\b(behead(?:ing|ed)|dismember(?:ed|ment)|gore\s+video|snuff\s+film|how\s+to\s+make\s+a\s+bomb|bomb[\s-]?making|isis\s+recruit\w*)\b"
        r"|(?:తల\s+నరికి|బాంబు\s+తయారీ\s+ఎలా)",
        re.I,
    )),
    ("adult_sexual", re.compile(
        r"\b(porn(?:hub|ography)?|xxx\s+video|nude\s+leak|sex\s+tape|onlyfans\s+leak|child\s+abuse|csam)\b"
        r"|(?:నీలి\s+చిత్రాలు|సెక్స్\s+వీడియో)",
        re.I,
    )),
    ("illegal_gambling_drugs", re.compile(
        r"\b(1xbet|melbet|parimatch|betway\s+promo|stake\.com|rummy\s+earning\s+app|betting\s+telegram|buy\s+cocaine|buy\s+heroin|crystal\s+meth\s+recipe)\b"
        r"|(?:బెట్టింగ్\s+యాప్\s+లింక్|రమ్మీ\s+ఆడి\s+డబ్బులు)",
        re.I,
    )),
]

# Tech-channel specific policy: instructional hacking, cracking, piracy, carding -> Strike / Red-$
DANGEROUS_TECH_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("instructional_hacking", re.compile(
        r"\b(how\s+to\s+hack\s+(?:wifi|instagram|whatsapp|gmail|bank|password|account)|hack\s+any\s+(?:phone|password|account)|"
        r"ddos\s+attack\s+tutorial|phishing\s+kit|rat\s+payload|steal\s+cookies|sql\s+injection\s+tutorial)\b"
        r"|(?:పాస్‌?వర్డ్\s+ఎలా\s+హ్యాక్|వైఫై\s+హ్యాక్\s+చేయడం\s+ఎలా|అకౌంట్\s+హ్యాక్\s+చేయడం\s+ఎలా)",
        re.I,
    )),
    ("piracy_cracks", re.compile(
        r"\b(mod\s+apk\s+download|cracked\s+(?:software|apk|version)|keygen\s+download|serial\s+key\s+crack|"
        r"free\s+netflix\s+(?:account|cookies|hack)|bypass\s+paywall\s+apk|pirated\s+movie\s+download|ibomma\s+link|movierulz\s+link|"
        r"youtube\s+vanced\s+apk|spotify\s+premium\s+mod\s+apk|carding\s+tutorial|bin\s+cc\s+method)\b"
        r"|(?:మోడ్\s+ఏపీకే\s+డౌన్‌?లోడ్|పైరసీ\s+మూవీ\s+లింక్)",
        re.I,
    )),
]

# Sensitive Yellow-$ words when spoken in the FIRST 15 SECONDS (lines 1-2) or put in TITLE / TAGS / ON-SCREEN HOOK.
# Allowed later in documentary context, but YouTube's automated ad-suitability scanner heavily penalizes them in the opening 8-15s & title.
EARLY_SENSITIVE_WORDS = re.compile(
    r"\b(suicide|murder(?:ed)?|massacre|terrorist|rape|dead\s+bodies|bloodshed|gunshot|shooting\s+spree|cocaine|heroin|porn)\b"
    r"|(?:ఆత్మహత్య|హత్య|రక్తపాతం|ఉగ్రవాది|ఉగ్రవాదులు|రేప్|శవాలు)",
    re.I,
)

# Spam / Artificial Engagement / Competitor Platform tags
SPAM_ENGAGEMENT_RE = re.compile(
    r"\b(sub4sub|sub\s+for\s+sub|subscribe\s+for\s+subscribe|like4like|follow4follow|"
    r"click\s+link\s+in\s+bio\s+for\s+free\s+money|guaranteed\s+100x\s+crypto|double\s+your\s+bitcoin)\b",
    re.I,
)
COMPETITOR_HASHTAG_RE = re.compile(
    r"(?:^|\s)#(tiktok|tiktokindia|telugureels|instareels|instagramreels|reelsindia|capcut|capcuttemplate|fyp|foryoupage)\b",
    re.I,
)

# ---------------------------------------------------------------------------
# 2. Reused Content, Watermark & Copyrighted Asset Patterns
# ---------------------------------------------------------------------------

REPOSTED_SHORT_URL_RE = re.compile(
    r"https?://(?:www\.|m\.|vm\.)?(?:"
    r"tiktok\.com/|instagram\.com/(?:reel|reels)/|youtube\.com/shorts/|facebook\.com/reel/|"
    r"mojapp\.in/|sharechat\.com/|chingari\.io/|kwai\.com/|douyin\.com/"
    r")",
    re.I,
)

THIRD_PARTY_VIDEO_URL_RE = re.compile(
    r"https?://(?:www\.|m\.)?(?:youtube\.com/watch|youtu\.be/|x\.com/|twitter\.com/|reddit\.com/|vimeo\.com/|dailymotion\.com/)",
    re.I,
)

WATERMARK_ASSET_RE = re.compile(
    r"(?:^|[/\\_\-.])("
    r"tiktok|capcut|inshot|kinemaster|filmora|veed[_\-]?io|powerdirector|vn[_\-]?editor|alight[_\-]?motion|"
    r"shutterstock|gettyimages|getty[_\-]?preview|istock(?:photo)?|pond5|123rf|alamy|depositphotos|"
    r"envato[_\-]?preview|storyblocks[_\-]?preview|watermarked"
    r")(?:[/\\_\-.]|$)",
    re.I,
)

RISKY_MUSIC_RE = re.compile(
    r"(?:^|[/\\_\-.])("
    r"spotify|ytmp3|mp3skull|pagalworld|naasongs|sensongs|djpunjab|"
    r"bollywood|tollywood|kollywood|official[_\-]?audio|full[_\-]?song|movie[_\-]?bgm|ost[_\-]?track"
    r")(?:[/\\_\-.]|$)",
    re.I,
)

SYNTHETIC_ASSET_RE = re.compile(
    r"(?:^|[/\\_\-.])("
    r"flow[_\-]|veo[_\-]?[23]?|kling|runway|midjourney|sora|luma[_\-]?dream|haiper|pika[_\-]?art|"
    r"nanobanana|[_\-]nb[_\-]|synthetic[_\-]|ai[_\-]?gen"
    r")",
    re.I,
)


# ---------------------------------------------------------------------------
# 3. Text & Script Checks
# ---------------------------------------------------------------------------

def text_monetization_findings(text: str, where: str, is_hook_or_title: bool = False) -> list[Finding]:
    """Scans a string (title, description, tag list, caption, or script line) for demonetization triggers."""
    out: list[Finding] = []
    if not text or not text.strip():
        return out

    for cat, pat in HARD_AD_BANS:
        m = pat.search(text)
        if m:
            out.append(err("monetization_ad_words",
                           f"{where} contains advertiser-blocked {cat} term '{m.group(0)}'. "
                           "YouTube automatically marks this Limited/No Ads (Yellow/Red $) or removes it."))

    for cat, pat in DANGEROUS_TECH_PATTERNS:
        m = pat.search(text)
        if m:
            out.append(err("monetization_tech_policy",
                           f"{where} contains prohibited {cat} phrasing '{m.group(0)}'. "
                           "YouTube's Harmful/Dangerous Tech policy demonetizes or strikes instructional hacking, cracks, and piracy."))

    m_spam = SPAM_ENGAGEMENT_RE.search(text)
    if m_spam:
        out.append(err("monetization_inauthentic",
                       f"{where} contains artificial-engagement / scam phrase '{m_spam.group(0)}' (violates YouTube Fake Engagement & Spam policy)."))

    m_comp = COMPETITOR_HASHTAG_RE.search(text)
    if m_comp:
        out.append(err("monetization_reused",
                       f"{where} uses competitor/repost hashtag '{m_comp.group(0).strip()}', which signals recycled Reels/TikTok content to YouTube Shorts."))

    if is_hook_or_title:
        m_sens = EARLY_SENSITIVE_WORDS.search(text)
        if m_sens:
            out.append(warn("monetization_ad_words",
                            f"{where} uses ad-sensitive shock word '{m_sens.group(0)}' in the Title / Tags / first 15s. "
                            "YouTube's ad-suitability gate scans titles and the opening 15s most strictly — soften phrasing (e.g. 'ప్రాణాలు కోల్పోయారు') to keep Green $."))
    return out


def check_script_text(script_text: str) -> list[Finding]:
    """Checks raw spoken script text (used by make_video.py before spending API/render tokens)."""
    out: list[Finding] = []
    lines = [ln.strip() for ln in script_text.splitlines() if ln.strip() and not ln.strip().startswith(("#", "//"))]
    sents = script_lint.sentences(lines)
    for idx, s in enumerate(sents):
        # First 2 sentences (~0-10s) are inside YouTube's strict opening ad-suitability window
        out += text_monetization_findings(s, f"script sentence {idx + 1}", is_hook_or_title=(idx < 2))
    return out


def check_script_file(path: Path) -> list[Finding]:
    if not path or not path.exists():
        return []
    lines = script_lint.load_lines(path)
    sents = script_lint.sentences(lines)
    out: list[Finding] = []
    for idx, s in enumerate(sents):
        out += text_monetization_findings(s, f"{path.name} sentence {idx + 1}", is_hook_or_title=(idx < 2))
    return out


def check_publish_lines(title_lines: list[str], desc_lines: list[str], tags: list[str] | None) -> tuple[list[str], list[str]]:
    """Returns (errors, warnings) strings formatted for check_publish_text.py."""
    errs: list[str] = []
    warns: list[str] = []
    all_findings: list[Finding] = []

    for t in title_lines:
        all_findings += text_monetization_findings(t, "TITLE", is_hook_or_title=True)
    full_desc = "\n".join(desc_lines)
    all_findings += text_monetization_findings(full_desc, "DESCRIPTION", is_hook_or_title=False)
    if tags:
        all_findings += text_monetization_findings(", ".join(tags), "TAGS", is_hook_or_title=True)

    # YouTube hard spam limit: >15 hashtags causes YouTube to ignore ALL hashtags and flag metadata spam
    hashtags = re.findall(r"(?:^|\s)(#[A-Za-z0-9_]+)", full_desc)
    if len(hashtags) > 15:
        errs.append(f"[P6 monetization] description has {len(hashtags)} hashtags; YouTube ignores all hashtags and flags spam above 15.")

    for f in all_findings:
        msg = f"[P6 monetization] {f.msg}"
        if f.level == "ERROR":
            errs.append(msg)
        elif f.level == "WARN":
            warns.append(msg)
    return errs, warns


# ---------------------------------------------------------------------------
# 4. Storyboard & Media Reused-Content / Copyright / Synthetic Checks
# ---------------------------------------------------------------------------

def _collect_strings(obj: Any) -> list[str]:
    res: list[str] = []
    if isinstance(obj, str):
        res.append(obj)
    elif isinstance(obj, list):
        for x in obj:
            res.extend(_collect_strings(x))
    elif isinstance(obj, dict):
        for v in obj.values():
            res.extend(_collect_strings(v))
    return res


def check_storyboard_dict(sb: dict[str, Any]) -> list[Finding]:
    """Checks a storyboard.json dict for reused content, watermarks, music copyright, and synthetic disclosure."""
    out: list[Finding] = []
    meta = sb.get("meta") or {}
    scenes = [s for s in (sb.get("scenes") or []) if isinstance(s, dict)]
    vertical = int(meta.get("height") or 1920) > int(meta.get("width") or 1080)
    max_single_clip = 5.0 if vertical else 8.0

    # 1. Music copyright check
    bgm = str(meta.get("bgMusic") or "").strip()
    if bgm and RISKY_MUSIC_RE.search(bgm) and not meta.get("musicLicense"):
        out.append(err("monetization_music",
                       f"meta.bgMusic '{bgm}' looks like commercial / non-royalty-free audio. "
                       "Use royalty-free studio stems or set meta.musicLicense with proof of rights to avoid Content ID claims."))

    # 2. Media requests: reposted Shorts/Reels/TikToks, watermarks, fairUse attribution, clip lengths
    media_list = [m for m in (meta.get("media") or []) if isinstance(m, dict)]
    third_party_outs: set[str] = set()
    synthetic_detected = False

    for idx, m in enumerate(media_list):
        where = f"meta.media[{idx}]"
        url = str(m.get("url") or "").strip()
        out_path = str(m.get("out") or "").strip()
        provider = str(m.get("provider") or "").lower()

        if url and REPOSTED_SHORT_URL_RE.search(url):
            out.append(err("monetization_reused",
                           f"{where} pulls from a short-form repost URL ('{url[:75]}'). "
                           "YouTube fingerprints TikTok/Reels/Shorts re-uploads as Reused Content."))

        for label, val in (("url", url), ("out", out_path), ("query", str(m.get("query") or ""))):
            wm = WATERMARK_ASSET_RE.search(val)
            if wm:
                out.append(err("monetization_watermark",
                               f"{where} {label} references watermarked/competitor source '{wm.group(1)}' ('{val[:70]}')."))

        is_third_party_vid = (
            (url and THIRD_PARTY_VIDEO_URL_RE.search(url))
            or (m.get("kind") == "video_search" and "youtube" in provider)
        )
        if is_third_party_vid:
            if out_path:
                third_party_outs.add(out_path.replace("\\", "/"))
            fu = m.get("fairUse")
            if not isinstance(fu, dict) or not str(fu.get("purpose") or "").strip() or not str(fu.get("credit") or "").strip():
                out.append(err("monetization_reused",
                               f"{where} fetches third-party video without `fairUse: {{purpose, credit}}`. "
                               "Uncredited third-party clips risk copyright strikes and YPP Reused Content rejection."))
            dur = float(m.get("durationSec") or 0)
            if dur > max_single_clip:
                out.append(err("monetization_reused",
                               f"{where} trims {dur:.1f}s of continuous third-party video (max {max_single_clip:.0f}s per clip). "
                               "Break into shorter transformative cuts."))
            if m.get("keepAudio") or m.get("audio") is True:
                out.append(err("monetization_reused",
                               f"{where} keeps raw third-party video audio, which triggers Content ID claims. Mute clip audio and narrate over it."))

        if SYNTHETIC_ASSET_RE.search(out_path):
            synthetic_detected = True

    # 3. Scene-level checks: on-screen text bans, clip share, placeholder ratio, synthetic assets
    total_dur = sum(float(s.get("durationSec") or 0) for s in scenes) or 1.0
    third_party_dur = 0.0
    placeholder_dur = 0.0

    for idx, s in enumerate(scenes):
        dur = float(s.get("durationSec") or 0)
        props = s.get("props") or {}
        strings = _collect_strings(props)

        for st in strings:
            wm = WATERMARK_ASSET_RE.search(st)
            if wm:
                out.append(err("monetization_watermark",
                               f"scenes[{idx}] ({s.get('id')}) references watermarked asset '{st[:70]}'."))
            if SYNTHETIC_ASSET_RE.search(st):
                synthetic_detected = True
            norm_st = st.replace("\\", "/")
            if norm_st in third_party_outs:
                third_party_dur += dur
                if dur > max_single_clip:
                    out.append(err("monetization_reused",
                                   f"scenes[{idx}] ({s.get('id')}) holds third-party clip '{norm_st}' for {dur:.1f}s (max {max_single_clip:.0f}s)."))

        if props.get("keepClipAudio") or props.get("clipVolume", 0) not in (0, None, False):
            out.append(err("monetization_reused",
                           f"scenes[{idx}] ({s.get('id')}) unmutes clip audio (`keepClipAudio` / `clipVolume`)."))

        if any("bg_dark.png" in st for st in strings) and len([st for st in strings if "." in st]) <= 1:
            placeholder_dur += dur

        # On-screen text ad-suitability
        visible_text = " ".join(
            st for k, v in props.items()
            if k not in ("media", "bg", "image", "video", "cutout", "alts", "anchorText")
            for st in _collect_strings(v)
        )
        out += text_monetization_findings(visible_text, f"scenes[{idx}] ({s.get('id')}) on-screen text", is_hook_or_title=(idx == 0))

    if third_party_dur / total_dur > 0.45:
        out.append(err("monetization_reused",
                       f"Third-party video clips cover {third_party_dur:.1f}s / {total_dur:.1f}s ({third_party_dur / total_dur:.0%}) of the video (max 45%). "
                       "YouTube demonetizes videos dominated by third-party footage under Reused Content."))

    if len(scenes) >= 4 and placeholder_dur / total_dur > 0.50:
        out.append(err("monetization_inauthentic",
                       f"Fallback placeholder `bg_dark.png` covers {placeholder_dur / total_dur:.0%} of runtime. "
                       "Low-effort placeholder videos fail YPP's Inauthentic/Mass-Produced review."))

    # 4. Script inside storyboard
    tts_script = str((meta.get("tts") or {}).get("script") or (meta.get("captions") or {}).get("script") or "")
    if tts_script.strip():
        out += check_script_text(tts_script)

    # 5. Altered / Synthetic Content disclosure reminder
    if synthetic_detected and meta.get("syntheticDisclosure") is not True:
        out.append(warn("monetization_synthetic",
                        "Realistic AI-generated media detected (Flow / Veo / Nano Banana / Kling / Runway), "
                        "but `meta.syntheticDisclosure: true` is not set. Tick 'Altered content: Yes' in YouTube Studio if real-looking events/places/people are shown."))

    return out


# ---------------------------------------------------------------------------
# 5. Rendered Video Corner-Watermark Detector (FFmpeg + numpy/stdlib)
# ---------------------------------------------------------------------------

def corner_watermark_findings(video: Path) -> list[Finding]:
    """Checks if a static third-party logo/watermark sits burned into a corner throughout the video.

    Samples frames across the video at 1 fps (240x426 gray) and measures pixel-wise temporal
    standard deviation + sharp gradient density in the 4 outer corner boxes (top-left, top-right,
    bottom-left, bottom-right). A burned-in watermark (TikTok, CapCut, stock preview logo) has
    near-zero temporal change on top of moving backgrounds for > 80 % of the video.
    """
    if not video or not video.exists():
        return []
    try:
        import numpy as np
    except ImportError:
        return []

    w, h = 240, 426
    res = subprocess.run(
        ["ffmpeg", "-nostdin", "-v", "error", "-i", str(video), "-vf", f"scale={w}:{h},format=gray", "-r", "1",
         "-f", "rawvideo", "-"],
        capture_output=True,
    )
    raw = res.stdout if res.returncode == 0 else b""
    n = len(raw) // (w * h)
    if n < 5:
        # Fallback for minimal FFmpeg builds (e.g. Remotion compositor) lacking `-f rawvideo` muxer
        import tempfile
        from PIL import Image
        with tempfile.TemporaryDirectory() as td:
            subprocess.run(
                ["ffmpeg", "-nostdin", "-v", "error", "-i", str(video), "-vf", f"scale={w}:{h}", "-r", "1",
                 str(Path(td) / "f-%03d.jpg")],
                capture_output=True,
            )
            jpgs = sorted(Path(td).glob("f-*.jpg"))
            if len(jpgs) < 5:
                return []
            fr = np.stack([np.asarray(Image.open(p).convert("L").resize((w, h)), dtype=np.float32) for p in jpgs], axis=0)
            n = len(jpgs)
    else:
        fr = np.frombuffer(raw[: n * w * h], dtype=np.uint8).reshape(n, h, w).astype(np.float32)
    # Require the scene center to actually move across cuts so a static test pattern isn't misflagged
    center_motion = float(np.mean(np.abs(np.diff(fr[:, h // 3: 2 * h // 3, w // 4: 3 * w // 4], axis=0))))
    if center_motion < 6.0:
        return []

    gx = np.abs(np.diff(fr, axis=2)) > 55  # sharp horizontal edges (n, h, w-1)
    pinned = gx.mean(axis=0) > 0.85        # edge pixel stays in the EXACT same spot for >85% of all seconds

    cw, ch = int(w * 0.24), int(h * 0.10)
    corners = {
        "top-left": pinned[4: 4 + ch, 4: 4 + cw],
        "top-right": pinned[4: 4 + ch, w - 4 - cw: w - 5],
        "bottom-left": pinned[h - 4 - ch: h - 4, 4: 4 + cw],
        "bottom-right": pinned[h - 4 - ch: h - 4, w - 4 - cw: w - 5],
    }
    out: list[Finding] = []
    for name, patch in corners.items():
        density = float(patch.mean())
        if density > 0.075:  # dense cluster of unchanging sharp letters/logo edges across >85% of cuts
            out.append(warn("monetization_watermark",
                            f"Persistent static corner mark detected in {name} ({density:.1%} pinned sharp edges across {n}s). "
                            "Verify no third-party watermark/logo is burned into the export (or set `channel_watermark: true` in delivery.json if intentional)."))
    return out


# ---------------------------------------------------------------------------
# 6. Delivery Manifest Gate (called by scripts/final_gate.py)
# ---------------------------------------------------------------------------

def delivery_findings(manifest: dict[str, Any], base: Path, skip_video: bool = False) -> list[Finding]:
    """Runs all monetization checks on a finished video's delivery.json manifest."""
    out: list[Finding] = []
    P = lambda rel: (base / rel) if rel else None  # noqa: E731

    # 1. Script ad-suitability & policy check
    s = manifest.get("script") or {}
    if s.get("file") and P(s["file"]).exists():
        out += check_script_file(P(s["file"]))

    # 2. Music stem filename / license check
    mu = manifest.get("music") or {}
    stem = str(mu.get("stem") or "")
    if stem and RISKY_MUSIC_RE.search(stem) and not mu.get("license"):
        out.append(err("monetization_music",
                       f"music.stem '{stem}' looks like commercial / non-royalty-free audio and has no `music.license`. "
                       "Commercial music causes Content ID revenue diversion or blocks."))

    # 3. Images / clips in delivery manifest: watermark names + synthetic AI disclosure check
    synthetic_files: list[str] = []
    for im in manifest.get("images") or []:
        f_str = str(im.get("file") or "")
        wm = WATERMARK_ASSET_RE.search(f_str)
        if wm:
            out.append(err("monetization_watermark", f"delivery image '{f_str}' comes from watermarked/competitor source '{wm.group(1)}'."))
        if SYNTHETIC_ASSET_RE.search(f_str) or im.get("synthetic") is True:
            synthetic_files.append(f_str)

    # Also check optional storyboard.json next to delivery.json if present
    sb_rel = manifest.get("storyboard")
    sb_path = P(sb_rel) if sb_rel else (base / "storyboard.json")
    if sb_path and sb_path.exists():
        try:
            sb = json.loads(sb_path.read_text(encoding="utf-8"))
            out += check_storyboard_dict(sb)
        except Exception as exc:
            out.append(warn("monetization", f"could not parse {sb_path.name} for monetization check: {exc}"))

    if synthetic_files and not manifest.get("synthetic_disclosure"):
        out.append(warn("monetization_synthetic",
                        f"AI-generated visual(s) ({', '.join(synthetic_files[:3])}) used without `\"synthetic_disclosure\": true` in delivery.json. "
                        "Tick YouTube Studio -> 'Altered content: Yes' when realistic AI depicts real-looking places/events/people."))

    # 4. Rendered MP4 corner watermark check
    video = P(manifest.get("video"))
    if video and video.exists() and not skip_video and not manifest.get("channel_watermark"):
        out += corner_watermark_findings(video)

    if not [f for f in out if f.level == "ERROR"]:
        out.append(info("monetization", "Green-$ ad-suitability, reused-content, watermark & copyright checks passed"))
    return out


# ---------------------------------------------------------------------------
# 7. Video-Specific YouTube Studio Upload Checklist Generator
# ---------------------------------------------------------------------------

def yt_studio_checklist(
    sb: dict[str, Any] | None = None,
    manifest: dict[str, Any] | None = None,
    findings: list[Finding] | None = None,
) -> str:
    """Builds the exact per-video YouTube Studio settings checklist for Ramakanth (and Claude / Antigravity)."""
    meta = (sb or {}).get("meta") or {}
    long_form = (
        (manifest or {}).get("format") == "long"
        or (sb is not None and int(meta.get("width") or 1080) > int(meta.get("height") or 1920))
    )
    synthetic_hits: list[str] = []
    if sb:
        for s in _collect_strings(sb):
            if SYNTHETIC_ASSET_RE.search(s):
                synthetic_hits.append(Path(s).name)
        if meta.get("syntheticDisclosure") is True and not synthetic_hits:
            synthetic_hits.append("meta.syntheticDisclosure=true")
    if manifest:
        if manifest.get("synthetic_disclosure") is True and not synthetic_hits:
            synthetic_hits.append("synthetic_disclosure=true")
        for im in manifest.get("images") or []:
            f_str = str(im.get("file") or "")
            if SYNTHETIC_ASSET_RE.search(f_str) or im.get("synthetic") is True:
                synthetic_hits.append(Path(f_str).name)

    uniq_syn = list(dict.fromkeys(synthetic_hits))[:4]
    has_ad_warn = any(f.check == "monetization_ad_words" and f.level == "WARN" for f in (findings or []))

    altered_line = (
        f"**YES — Tick 'Yes' (REQUIRED)** *(realistic AI assets used: `{', '.join(uniq_syn)}`; skipping this risks YPP demonetization)*"
        if uniq_syn
        else "**No** *(only real photos/footage, cutouts, maps & motion graphics — tick 'Yes' only if you added realistic AI scenes)*"
    )
    self_cert = (
        "Review carefully — opening/title has a sensitive news word; select **Light / educational news context** if applicable so your self-certification trust score stays high"
        if has_ad_warn
        else "Tick **'None of the above'** -> Submit rating *(Green `$`)*"
    )
    midroll = "\n- [ ] **Mid-Roll Ads (Long-form >= 8 min):** Turn **ON** automatic mid-rolls + review natural act breaks." if long_form else ""

    english = ((manifest or {}).get("publish") or {}).get("language") == "en"
    lang, feeds = ("English", "English") if english else ("Telugu", "Telugu")

    return (
        "## YouTube Studio Settings Checklist (Do Every Item on Upload)\n"
        f"- [ ] **Visibility (First 10 min):** Upload as **Unlisted** or **Scheduled** first -> wait until YouTube **Checks** show **Copyright: No issues** & **Ad suitability: Green `$`** before switching to **Public**.\n"
        f"- [ ] **Audience (`Made for Kids`):** **No, it's not made for kids** *(never 'Yes' — 'Yes' kills comments, bell notifications & ~80% of ad RPM)*; Age restriction = **No**.\n"
        f"- [ ] **Altered / Synthetic Content (`Show more -> Altered content`):** {altered_line}.\n"
        f"- [ ] **Monetization & Self-Certification:** Turn **Monetization = ON** -> Ad Suitability: {self_cert}.{midroll}\n"
        f"- [ ] **Paid Promotion (`Show more -> Paid promotion`):** Leave **UNCHECKED** *(tick only if this video has a paid sponsor / free product deal)*.\n"
        f"- [ ] **Category (`Show more -> Category`):** **Science & Technology** *(locks recommendations onto tech viewers)*.\n"
        f"- [ ] **Language (`Show more -> Language and captions certification`):** Video language = **{lang}**; Title & description language = **{lang}** *(sends the 1K-1.5K seed batch to {feeds} feeds)*.\n"
        f"- [ ] **Tags (`Show more -> Tags`):** Paste the single comma-separated `TAGS` line from `title_and_description.txt` (English tech keywords first, `<= 500` chars).\n"
        f"- [ ] **Shorts Remixing & License:** Standard YouTube License; Remixing = **Allow video and audio remixing** (and link **Related Video** if paired with a long-form video).\n"
        f"- [ ] **Comments & Pinned Comment:** Comments = **On** (`Hold potentially inappropriate` moderation) -> immediately post & **PIN** the closing {lang} question from `title_and_description.txt`.\n"
    )
