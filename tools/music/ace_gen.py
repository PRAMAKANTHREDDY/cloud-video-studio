"""Instrumental music from the open ACE-Step 1.5 model on a CPU runner. Usage: ace_gen.py <prompt index>"""
import json
import sys
import time
from pathlib import Path

import soundfile as sf
import torch
from diffusers import AceStepPipeline
from huggingface_hub import model_info

REPO = "ACE-Step/acestep-v15-xl-turbo-diffusers"
p = json.loads(Path("tools/music/prompts.json").read_text(encoding="utf-8"))[int(sys.argv[1])]
out = Path("music_out")
out.mkdir(exist_ok=True)
info = model_info(REPO)
(out / "licence.txt").write_text(f"{REPO} {info.sha} tags={info.tags}\n")
print(info.tags, flush=True)
pipe = AceStepPipeline.from_pretrained(REPO, torch_dtype=torch.bfloat16, low_cpu_mem_usage=True)
for seed in p["seeds"]:
    t = time.time()
    audio = pipe(prompt=p["prompt"], lyrics="[Instrumental]", audio_duration=p["seconds"], bpm=p["bpm"],
                 keyscale=p["key"], timesignature="4", num_inference_steps=8,
                 generator=torch.Generator("cpu").manual_seed(seed)).audios
    sf.write(out / f"{p['name']}_{seed}.wav", audio[0].T.cpu().float().numpy(), pipe.sample_rate)
    print(p["name"], seed, round(time.time() - t), "s", flush=True)
