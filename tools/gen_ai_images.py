#!/usr/bin/env python3
"""Generate AI illustrations (Gemini "Nano Banana") from a prompts JSON.

Input JSON: {"style": "...shared style...", "aspect": "9:16", "images": [{"out": "assets/images/x.jpg", "prompt": "..."}]}
Every image gets the same style text so the whole video looks like one series.
Runs in GitHub Actions (tools/ is outside the render trigger paths); results are uploaded as an artifact
so a person/Claude can review them before committing into assets/images/.
"""
from __future__ import annotations

import argparse
import io
import json
import os
import sys
import time
from pathlib import Path

from google import genai
from google.genai import types
from PIL import Image

MODELS = ["gemini-3.1-flash-image", "gemini-3-pro-image-preview", "gemini-2.5-flash-image"]


def generate(client, prompt: str, aspect: str) -> bytes:
    last = None
    for model in MODELS:
        for attempt in range(2):
            try:
                cfg = types.GenerateContentConfig(
                    response_modalities=["IMAGE"],
                    image_config=types.ImageConfig(aspect_ratio=aspect),
                )
                resp = client.models.generate_content(model=model, contents=prompt, config=cfg)
                for cand in resp.candidates or []:
                    for part in (cand.content.parts if cand.content else []) or []:
                        if getattr(part, "inline_data", None) and part.inline_data.data:
                            print(f"   model={model}", flush=True)
                            return part.inline_data.data
                last = RuntimeError(f"{model}: no image in response")
            except Exception as exc:  # noqa: BLE001
                last = exc
                print(f"   {model} attempt {attempt + 1} failed: {exc}", flush=True)
                time.sleep(3)
    raise RuntimeError(f"all models failed: {last}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--prompts", required=True)
    ap.add_argument("--only", default="", help="comma-separated out names to (re)generate")
    a = ap.parse_args()
    spec = json.loads(Path(a.prompts).read_text(encoding="utf-8"))
    style = spec.get("style", "")
    aspect = spec.get("aspect", "9:16")
    only = {s.strip() for s in a.only.split(",") if s.strip()}
    client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
    failed = 0
    for img in spec["images"]:
        out = Path(img["out"])
        if only and out.name not in only and out.stem not in only:
            continue
        prompt = f"{img['prompt']}\n\nStyle: {style}"
        print(f"-> {out}", flush=True)
        try:
            data = generate(client, prompt, img.get("aspect", aspect))
            im = Image.open(io.BytesIO(data)).convert("RGB")
            if im.height < 1920:
                s = 1920 / im.height
                im = im.resize((round(im.width * s), 1920), Image.LANCZOS)
            out.parent.mkdir(parents=True, exist_ok=True)
            im.save(out, "JPEG", quality=92)
            print(f"   saved {im.size}", flush=True)
        except Exception as exc:  # noqa: BLE001
            failed += 1
            print(f"   FAILED: {exc}", flush=True)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
