# Claude & Agent Rules — Uncovered Telugu (`cloud-video-studio`)

Follow **`AGENTS.md`** (short: workflow, credit savers, hard rules, and where to look). Open the longer
docs it lists only when the current step needs them.

**Every new video also follows `docs/ORIGINALITY_RULES.md`. It is strict and wins over every other doc.**

## MANDATORY: YouTube Studio settings with every delivery

When you deliver a finished video, or Ramakanth asks for title / description / tags / upload help, always show:

1. The ONE validated `TITLE`, `DESCRIPTION` and `TAGS` (`python scripts/check_publish_text.py ...`).
2. Final gate + monetization status (`python scripts/final_gate.py videos/<name>/delivery.json`,
   `python scripts/monetization_check.py ... --checklist`).
3. The video-specific checklist `videos/<name>/yt_studio_checklist.md` (written by the final gate). Never skip
   it; tailor **Altered content** (YES if realistic AI people / places / events or cloned voice, else No) and
   **Self-certification** (`None of the above` unless the monetization check flagged the opening). Full rule:
   `docs/YT_STUDIO_RULE.md`.

Never upload to YouTube yourself.

## Mandatory pre-delivery gates (zero exceptions)

- `python scripts/preflight.py <storyboard.json>` before building -> 0 errors.
- `node scripts/validate_storyboard.mjs <storyboard.json>` -> 0 errors (R1-R21).
- `python scripts/check_publish_text.py <title_and_description.txt> --storyboard <storyboard.json>` -> 0 errors.
- Preview: `python scripts/final_gate.py videos/<name>/delivery.json --preview <preview.mp4>` -> passes before it is shown.
- Final: `python scripts/final_gate.py videos/<name>/delivery.json` -> `QA_PASS.json` + `yt_studio_checklist.md`.
- Visual QA: inspect **one** compact contact sheet JPEG of the rendered MP4.
