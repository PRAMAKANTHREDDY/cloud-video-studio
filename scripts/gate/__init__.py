"""Final delivery gate. Every check returns a list of Finding; any ERROR blocks delivery.

Why this exists (13 Dec 2026): the same mistakes reached Ramakanth again and again (India map,
cut-outs, music, voice gaps, script style, tags) although each one already had a written rule.
Rules in AGENTS.md and skill checklists are read by whoever builds the video, and many videos were
built by one-off scripts that never ran the repo's validators. These checks run on the FINISHED
files instead (MP4, voice / music stems, script, cut-out PNGs, map data, publish text), so they
apply however the video was made. See scripts/final_gate.py and docs/FINAL_GATE.md.
"""
from __future__ import annotations

from dataclasses import dataclass


@dataclass
class Finding:
    level: str  # "ERROR" | "WARN" | "INFO"
    check: str
    msg: str

    def __str__(self) -> str:
        return f"[{self.level}] {self.check}: {self.msg}"


def err(check: str, msg: str) -> Finding:
    return Finding("ERROR", check, msg)


def warn(check: str, msg: str) -> Finding:
    return Finding("WARN", check, msg)


def info(check: str, msg: str) -> Finding:
    return Finding("INFO", check, msg)
