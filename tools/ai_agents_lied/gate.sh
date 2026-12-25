#!/usr/bin/env bash
# After render_local.py: rebuild the music stem and cue list exactly as mixed, then run the gate.
# Usage: bash tools/ai_agents_lied/gate.sh [--preview]
set -euo pipefail
cd "$(dirname "$0")/../.."
O=out/ai_agents_lied; D=videos/ai_agents_lied/delivery.json
T=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $O/voiceover.wav)
ffmpeg -v error -y -i $O/_sound/music_bed.wav -i $O/voiceover.wav -filter_complex "[1:a]aformat=sample_rates=48000:channel_layouts=stereo,apad,atrim=0:$T[v];[0:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:$T,volume=-2.0dB,afade=t=in:st=0:d=0.6[m];[m][v]sidechaincompress=threshold=0.02:ratio=7:attack=30:release=450:makeup=1[o]" -map "[o]" $O/music_ducked.wav
python3 - "$O/_sound/sound_cues.json" "$D" <<'PY'
import json, sys
cues = [{"t": c["at"], "name": c["name"]} for c in json.load(open(sys.argv[1]))["cues"]]
d = json.load(open(sys.argv[2])); d["sfx"] = {"cues": cues}
json.dump(d, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
PY
if [ "${1:-}" = "--preview" ]; then python3 scripts/final_gate.py $D --preview $O/preview_video_vertical.mp4; else python3 scripts/final_gate.py $D; fi
