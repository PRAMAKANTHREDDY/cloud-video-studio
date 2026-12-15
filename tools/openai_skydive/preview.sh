#!/usr/bin/env bash
# Build + half-size preview + preview gate + contact sheet for the OpenAI Skydive Short.
# Usage (repo root):  bash tools/openai_skydive/preview.sh        (set REMOTION_BROWSER to a local Chrome if remotion.media is blocked)
set -euo pipefail
PY=${PY:-python3}
O=out/openai_skydive
$PY tools/openai_skydive/make_storyboard.py
$PY scripts/render_local.py --storyboard videos/openai_skydive/storyboard.json --out-dir $O --preview --threads ${THREADS:-2} --skip-cutouts --fresh-voice
T=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $O/preview_video_vertical.mp4)
# the music exactly as the stitcher mixes it (gain + sidechain duck), so the gate measures what viewers hear
ffmpeg -v error -y -i $O/_sound/music_bed.wav -i $O/voiceover.wav -filter_complex "[1:a]aformat=sample_rates=48000:channel_layouts=stereo,apad,atrim=0:$T[v];[0:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:$T,volume=-2.0dB,afade=t=in:st=0:d=0.6[m];[m][v]sidechaincompress=threshold=0.02:ratio=7:attack=30:release=450:makeup=1[o]" -map "[o]" $O/music_ducked.wav
$PY - <<'PYEOF'
import json
p='videos/openai_skydive/delivery.json'; d=json.load(open(p, encoding='utf-8'))
d['sfx']={"cues":[{"t":c["at"],"name":c["name"]} for c in json.load(open('out/openai_skydive/_sound/sound_cues.json'))["cues"]]}
json.dump(d,open(p,'w', encoding='utf-8'),ensure_ascii=False,indent=1)
PYEOF
$PY scripts/final_gate.py videos/openai_skydive/delivery.json --preview $O/preview_video_vertical.mp4 || true
$PY tools/openai_skydive/contact_sheet.py $O/preview_video_vertical.mp4 $O/contact_sheet.jpg
echo "Preview: $O/preview_video_vertical.mp4   Contact sheet: $O/contact_sheet.jpg"
