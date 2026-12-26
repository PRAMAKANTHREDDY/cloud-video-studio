#!/bin/bash
# film.sh work_dir out.mp4 [crf] : renders all frames in 4 parallel browsers, muxes with work_dir/mix.wav
H=$(cd "$(dirname "$0")"; pwd); W=$1; N=$(python3 -c "import json;print(round(json.load(open('$W/lines.json'))['T']*30))"); rm -rf "$W/fr"; Q=$(((N+3)/4))
for i in 0 1 2 3; do E=$(((i+1)*Q)); node "$H/render.mjs" --out "$W/fr" --from $((i*Q)) --to $((E<N?E:N)) --q .95 & done; wait
ls "$W/fr" | wc -l
ffmpeg -v error -y -framerate 30 -i "$W/fr/f_%05d.jpg" -i "$W/mix.wav" -vf "scale=flags=accurate_rnd+full_chroma_int+bitexact:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset veryfast -crf ${3:-18} -c:a aac -b:a 192k -movflags +faststart -t $(python3 -c "print($N/30)") "$2"
