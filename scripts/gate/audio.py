"""Voice, music and sound-effect checks on the audio STEMS of the finished video.

Raised again and again:
  - "there is a gap between sentences" / "word to word has a bit of silence" (SpaceX, awareness intro)
  - "make the whole video 1.15X" (designer babies, Smart TV, awareness intro: the default was 1.12 and
    one guide even set 1.0 as a "test")
  - "pitch goes high and goes low" (awareness intro: voice stitched from several TTS calls)
  - "where is the background music" (awareness intro) vs "music must not dominate the voice" (Jeep);
    the Jeep final then shipped with music 29 dB under the voice, which is inaudible on a phone
  - sound on every slide change, three alarms (SpaceX)
Needs numpy + ffmpeg. Stems are decoded to 16 kHz mono.
"""
from __future__ import annotations

import subprocess
from pathlib import Path

from . import Finding, err, info, warn

SR = 16000
HOP = 0.02  # 20 ms frames


def load(path: Path):
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def frame_db(x):
    import numpy as np
    n = int(SR * HOP)
    k = len(x) // n
    if k == 0:
        return np.array([-120.0])
    f = x[: k * n].reshape(k, n)
    return 20 * np.log10(np.sqrt((f ** 2).mean(1)) + 1e-9)


def speech_mask(db):
    import numpy as np
    loud = np.percentile(db, 95)
    return db > max(loud - 32, -55)


def silences(mask, min_len: float = 0.0) -> list[tuple[float, float]]:
    out, start = [], None
    for i, v in enumerate(list(mask) + [True]):
        if not v and start is None:
            start = i
        elif v and start is not None:
            if (i - start) * HOP >= min_len:
                out.append((start * HOP, i * HOP))
            start = None
    return out


def voice_findings(final: Path, speed: float | None, raw: Path | None = None, allowed_pauses=(),
                   max_gap: float = 0.35, min_speed: float = 1.15, takes: int | None = None,
                   long_form: bool = False) -> list[Finding]:
    """takes = number of separate TTS calls the voice was made from. Pitch jumps come from stitching
    calls (SpaceX v1, awareness intro), and a pitch meter cannot tell that apart from expressive delivery,
    so the take count itself is enforced: Shorts = 1 take, long videos = one take per chapter."""
    import numpy as np
    out: list[Finding] = []
    if takes is None:
        out.append(err("voice_takes", "voice.takes is not set (number of TTS calls the voice came from)"))
    elif takes > 1 and not long_form:
        out.append(err("voice_takes", f"the voice was stitched from {takes} TTS calls; a Short is ONE take "
                                      "(separate calls change the pitch and tone between lines)"))
    x = load(final)
    db = frame_db(x)
    m = speech_mask(db)
    if not m.any():
        return [err("voice", f"{final.name}: no speech found")]
    first = int(np.argmax(m)) * HOP
    last = (len(m) - int(np.argmax(m[::-1]))) * HOP
    if first > 0.25:
        out.append(err("voice_gaps", f"voice starts after {first:.2f}s of silence (max 0.25s): trim the head of the take"))
    gaps = [(a, b) for a, b in silences(m, max_gap) if a > first and b < last]
    gaps = [(a, b) for a, b in gaps if not any(p0 - 0.05 <= a and b <= p1 + 0.05 for p0, p1 in allowed_pauses)]
    if gaps:
        lst = ", ".join(f"{a:.1f}s ({b - a:.2f}s)" for a, b in gaps[:8])
        out.append(err("voice_gaps", f"{len(gaps)} silence(s) longer than {max_gap:.2f}s inside the voice: {lst}. "
                                     "Run tools/voice_prep.py (line gap 0.06 s, word pauses <= 0.18 s); a planned dramatic pause goes in voice.allowed_pauses"))
    if speed is None:
        out.append(err("voice_speed", f"voice.speed is not set in the manifest; the channel speed is {min_speed}x"))
    elif speed + 1e-6 < min_speed:
        out.append(err("voice_speed", f"voice speed {speed}x is below the channel speed {min_speed}x (asked for 3 times). "
                                      "Use atempo, never pitch shifting"))
    if raw is not None and raw.exists() and speed:
        r = load(raw)
        ratio = speech_mask(frame_db(r)).sum() / max(1, m.sum())
        if ratio < 0.97 * speed:
            out.append(err("voice_speed", f"manifest says {speed}x but the final voice is only {ratio:.2f}x the raw take: the speed-up was not applied"))
    out += pitch_findings(x, m)
    if not [f for f in out if f.level == "ERROR"]:
        out.append(info("voice", f"voice OK: starts at {first:.2f}s, no gap over {max_gap:.2f}s, speed {speed}x"))
    return out


def _f0(frame):
    """YIN pitch estimate (cumulative mean normalised difference), 70-300 Hz; None when unvoiced."""
    import numpy as np
    lo, hi = int(SR / 300), int(SR / 70)
    w = len(frame) - hi
    if w <= 32:
        return None
    x = frame.astype(np.float64)
    d = np.array([np.sum((x[:w] - x[t:t + w]) ** 2) for t in range(hi + 1)])
    cm = d.copy()
    cm[1:] = d[1:] * np.arange(1, hi + 1) / np.maximum(np.cumsum(d[1:]), 1e-12)
    cm[0] = 1.0
    cand = np.nonzero(cm[lo:hi] < 0.15)[0]
    if not len(cand):
        return None
    t = lo + int(cand[0])
    while t + 1 < hi and cm[t + 1] < cm[t]:
        t += 1
    return SR / t


def pitch_findings(x, mask, win: float = 3.0) -> list[Finding]:
    """Median pitch per 3 s window. One TTS take of one speaker stays within about +-12 %; lines stitched
    from different calls / keys jump 30-50 % (SpaceX v1: 120 to 186 Hz)."""
    import numpy as np
    n = int(0.05 * SR)
    meds = []
    per = int(win / HOP)
    for w0 in range(0, len(mask), per):
        f0s = []
        for i in range(w0, min(len(mask), w0 + per), 2):
            if mask[i]:
                s = int(i * HOP * SR)
                v = _f0(x[s: s + n])
                if v:
                    f0s.append(v)
        if len(f0s) >= 12:
            meds.append((w0 * HOP, float(np.median(f0s))))
    if len(meds) < 3:
        return []
    vals = np.array([v for _, v in meds])
    mid = float(np.median(vals))
    worst = max(meds, key=lambda tv: abs(tv[1] - mid))
    dev = abs(worst[1] - mid) / mid
    if dev > 0.45:  # warning only: expressive Telugu delivery alone moves window medians 25-40 %
        return [warn("voice_pitch", f"voice pitch around {worst[0]:.0f}s is {worst[1]:.0f} Hz vs {mid:.0f} Hz elsewhere "
                                    f"({dev:.0%}); listen there for a voice change")]
    return []


def lufs(path: Path) -> float:
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128", "-f", "null", "-"],
                       capture_output=True, text=True)
    import re
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    return float(m[-1]) if m else -99.0


def music_findings(voice: Path | None, music: Path | None, none_reason: str = "",
                   min_under: float = 10.0, max_under: float = 22.0) -> list[Finding]:
    """Music level is measured WHILE the voice speaks (that is when it can drown the voice or vanish)."""
    import numpy as np
    if music is None:
        if none_reason:
            return [info("music", f"no music stem: {none_reason}")]
        return [err("music", "no background music stem in the manifest. Every video has music unless Ramakanth said "
                             "he adds it himself (then set music.none_reason with his message)")]
    if voice is None:
        return [err("music", "music balance needs the voice stem too")]
    v, mu = load(voice), load(music)
    k = min(len(v), len(mu))
    vdb, mdb = frame_db(v[:k]), frame_db(mu[:k])
    sp = speech_mask(vdb)
    if mdb.max() < -60:
        return [err("music", f"{music.name} is silent")]
    under = float(np.median(vdb[sp]) - np.median(mdb[sp])) if sp.any() else 0.0
    gaps = ~sp
    out: list[Finding] = []
    if under < min_under:
        out.append(err("music", f"music is only {under:.1f} dB under the voice while he speaks (need >= {min_under:.0f} dB): it drowns the voice"))
    elif under > max_under:
        out.append(err("music", f"music is {under:.1f} dB under the voice while he speaks (max {max_under:.0f} dB): nobody will hear it on a phone"))
    silent = float((mdb < -50).mean())
    if silent > 0.25:
        out.append(err("music", f"music is silent for {silent:.0%} of the video; it must run under the whole voice"))
    if not out:
        out.append(info("music", f"music {under:.1f} dB under the voice during speech"))
    return out


def sfx_findings(cues: list[dict], cuts: list[float], beats_max: int = 6) -> list[Finding]:
    """cues: [{"t": 3.2, "name": "riser"}, ...] = every sound effect in the mix (written by the mixer)."""
    out: list[Finding] = []
    alarms = [c for c in cues if any(w in str(c.get("name", "")).lower() for w in ("alarm", "siren", "alert", "klaxon", "beep_warn"))]
    if len(alarms) > 1:
        out.append(err("sfx", f"{len(alarms)} alarm / alert sounds (at {', '.join(str(c['t']) for c in alarms)}s); the channel rule is one per video"))
    if cuts:
        on_cut = sum(1 for t in cuts if any(abs(c["t"] - t) < 0.15 for c in cues))
        if len(cuts) >= 6 and on_cut / len(cuts) > 0.5:
            out.append(err("sfx", f"a sound plays on {on_cut} of {len(cuts)} cuts; only the 3-6 key beats get a sound"))
    whooshes = [c for c in cues if "whoosh" in str(c.get("name", "")).lower()]
    if len(whooshes) > beats_max:
        out.append(err("sfx", f"{len(whooshes)} whooshes; at most {beats_max} (key beats only)"))
    return out
