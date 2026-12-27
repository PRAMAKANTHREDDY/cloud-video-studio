"""delivery.py out_dir words.json : writes videos/nasa_cat/{shots.json,delivery.json}."""
import json, os, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); V = f'{H}/../../videos/nasa_cat'; O, WD = sys.argv[1:3]
c = json.loads(subprocess.run(['node', f'{H}/cuts.mjs'], capture_output=True, text=True, check=True).stdout); cuts = c['cuts'] + [c['T']]
ref = open(f'{V}/script.txt').read().split(); L = [l.split() for l in open(f'{V}/script.txt').read().splitlines()]
raw = [w for w in json.load(open(WD))]; import difflib, re
n = lambda s: re.sub(r'\W', '', s.lower()); sm = difflib.SequenceMatcher(None, [n(w) for w in ref], [n(w[2]) for w in raw], autojunk=False); at = [None] * len(ref)
for a, b, k in sm.get_matching_blocks():
    for i in range(k): at[a + i] = raw[b + i][0]
last = 0
for i in range(len(at)): at[i] = last = at[i] if at[i] is not None else last + .01
style = ['pro_cutout_stage', 'pro_cutout_stage', 'pro_newspaper', 'pro_freeze_intro', 'pro_cutout_stage', 'pro_cutout_stage', 'pro_cutout_stage', 'pro_cutout_stage', 'pro_cutout_stage', 'pro_window', 'pro_window', 'pro_montage', 'pro_montage', 'pro_montage', 'pro_cutout_stage', 'pro_map', 'pro_versus', 'pro_cutout_stage', 'pro_cutout_stage']
assert len(style) == len(cuts) - 1, (len(style), len(cuts) - 1)
S = [{'id': f's{i+1:02d}', 'line': ' '.join(w for w, t in zip(ref, at) if a - .1 <= t < b - .1), 'style': style[i], 'durationSec': round(b - a, 2)} for i, (a, b) in enumerate(zip(cuts, cuts[1:]))]
json.dump(S, open(f'{V}/shots.json', 'w'), indent=1); A = '../../assets/voice_parts/nasa_cat'; Q = c['CUES']
json.dump({'name': 'nasa_cat', 'format': 'short', 'video': '../../out/nasa_cat/nasa_cat_final.mp4',
 'voice': {'final': '../../assets/voice/nasa_cat_charon.wav', 'raw': '../../out/nasa_cat/voice_take.wav', 'speed': 1.0, 'takes': 1, 'lines_dir': A, 'qa': f'{A}/qa_voice.json', 'asr': '../../qa_audio/nasa_cat_asr.json', 'asr_allow': {}},
 'music': {'stem': '../../out/nasa_cat/music_ducked.wav'}, 'sfx': {'cues': [{'name': 'laser_zap', 't': Q['zap']}, {'name': 'light_switch', 't': Q['off']}, {'name': 'bell', 't': Q['bell']}]},
 'script': {'file': 'script.txt', 'facts': 'facts.txt', 'payoff_keywords': ['NASA', 'cat'], 'allow': []},
 'publish': {'file': 'title_and_description.txt', 'language': 'en', 'keywords': ['NASA cat video', 'Taters the cat', 'space laser']}, 'shots': 'shots.json', 'images': [],
 'overrides': {'voice_speed': "Ramakanth, 26 Dec 2026, on the English channel's voice speed: 'So keep it at a normal pace. Don't have to make it fast forward.'"}}, open(f'{V}/delivery.json', 'w'), indent=1)
for s in S: print(s['id'], s['durationSec'], s['style'], s['line'][:80])
