"""delivery.py : writes videos/banned_china_car/{shots.json,delivery.json,credits.txt}."""
import json, os, subprocess
H = os.path.dirname(os.path.abspath(__file__)); V = f'{H}/../../videos/banned_china_car'
c = json.loads(subprocess.run(['node', f'{H}/cuts.mjs'], capture_output=True, text=True, check=True).stdout); cuts = c['cuts'] + [c['T']]
wd = [(t, x) for l, ts in zip(json.load(open(f'{H}/../../scripts_in/banned_china_car_segments.json'))['segments'], c['W']) for t, x in zip(ts, l.split())]
P, C1, N = 'pro_cutout_stage', 'pro_window', 'pro_newspaper'
style = [C1, C1, N, C1, C1, C1, C1, C1, P, C1, C1, C1, C1, C1, C1, C1, C1, C1, C1, C1, P, C1, N, P, P, C1, P, C1, P]
assert len(style) == len(cuts) - 1, (len(style), len(cuts) - 1)
shots = [{'id': f's{i+1:02d}', 'line': ' '.join(x for t, x in wd if a - .001 <= t - .04 < b - .001), 'style': style[i], 'durationSec': round(b - a, 2)} for i, (a, b) in enumerate(zip(cuts, cuts[1:]))]
json.dump(shots, open(f'{V}/shots.json', 'w'), ensure_ascii=False, indent=1)
open(f'{V}/credits.txt', 'w').write('S800 film clips and S800 cut-out: Huawei / Maextro promotional film, seen at youtube.com/watch?v=yvZ-s6hLUvM, fair use, short and muted\n'
    'V800 van and coffee clips: CARVIEW, youtube.com/watch?v=9SBlkBpVJ6A, fair use, short and muted\nV800 cut-out and pedal photo: Autohome, chejiahao.m.autohome.com.cn/info/26133808, fair use\n'
    'Shoe box photo: V800 owner on Weibo, sina.cn/weibo/detail/5359770716341167, fair use\nV800 cabin photo and recall page: CarNewsChina, fair use\nBan page: The Next Web, fair use\nCapitol aerial photo: from the project photo set\n')
A = '../../assets/voice_parts/banned_china_car'
allow = json.load(open(f'{V}/asr_allow.json')) if os.path.exists(f'{V}/asr_allow.json') else {}
d = {'name': 'banned_china_car', 'format': 'short', 'video': '../../out/banned_china_car/banned_china_car_final.mp4',
     'voice': {'final': '../../assets/voice/banned_china_car_charon.wav', 'raw': '../../out/banned_china_car/voice_take.wav', 'speed': 1.15, 'takes': 1, 'lines_dir': A, 'qa': f'{A}/qa_voice.json', 'asr': '../../qa_audio/banned_china_car_asr.json', 'asr_allow': allow},
     'music': {'stem': '../../out/banned_china_car/music_ducked.wav'}, 'sfx': {'cues': [{'name': 'stamp', 't': round(c['CUES']['stamp'], 2)}, {'name': 'door_thud', 't': round(c['CUES']['door'], 2)}, {'name': 'deep_hit', 't': round(c['CUES']['low'], 2)}]},
     'script': {'file': 'script.txt', 'facts': 'facts.txt', 'payoff_keywords': ['అమెరికా', 'బ్యాన్'], 'allow': []},
     'publish': {'file': 'title_and_description.txt', 'keywords': ['China car ban', 'Maextro S800', 'Huawei']}, 'shots': 'shots.json', 'images': [], 
     # every feature line shows the real clip of that feature, as asked, instead of a chart or quote card
     'overrides': {'style_map': "Ramakanth, 27 Dec 2026, on this video: 'While you are giving example, you have to give the actual footage also. If you are not giving the actual footage ... they don't understand.'"}}
json.dump(d, open(f'{V}/delivery.json', 'w'), ensure_ascii=False, indent=1); print(len(shots), 'shots', c['T'], c['CUES'])
for s in shots: print(s['id'], s['durationSec'], s['style'], s['line'][:90])
