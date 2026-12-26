"""lines.py seg_dir work_dir : joins the voice_prep lines with short gaps into work/voice.wav and work/lines.json (L = start of each line, T = length)."""
import json, sys, numpy as np, soundfile as sf
S, W = sys.argv[1:3]; GAP, TAIL = .13, .30; L, out, t = [], [], 0
for i in range(len(json.load(open(f'{S}/segments.json')))):
    x, sr = sf.read(f'{S}/seg_{i:02d}.wav'); L.append(round(t, 3)); g = np.zeros(int(GAP * sr)); out += [x, g]; t += (len(x) + len(g)) / sr
out[-1] = np.zeros(int(TAIL * sr)); v = np.concatenate(out); T = int(len(v) / sr * 30) / 30; sf.write(f'{W}/voice.wav', v, sr); json.dump({'L': L, 'T': T}, open(f'{W}/lines.json', 'w')); print(L, T)
