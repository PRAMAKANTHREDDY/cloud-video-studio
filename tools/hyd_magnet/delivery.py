"""delivery.py : writes videos/hyd_magnet/{shots.json,delivery.json,credits.txt} from the cut list."""
import json, os, subprocess
H = os.path.dirname(os.path.abspath(__file__)); V = f'{H}/../../videos/hyd_magnet'; os.makedirs(V, exist_ok=True)
c = json.loads(subprocess.run(['node', f'{H}/cuts.mjs'], capture_output=True, text=True, check=True).stdout); cuts = c['cuts'] + [c['T']]
wd = [(t, x) for l, ts in zip(json.load(open(f'{H}/../../scripts_in/hyd_magnet_segments.json'))['segments'], c['W']) for t, x in zip(ts, l.split())]
F, B, C1, N, P, MP = 'pro_footage_story', 'pro_fullbleed', 'pro_window', 'pro_newspaper', 'pro_cutout_stage', 'pro_map'   # F = real clip full screen, B = real photo full screen, C1 = framed photo
style = [F, B, N, B, F, B, MP, MP, 'pol_policy_gazette', B, MP, C1, B, 'pro_vox_isotype', P, MP, B, MP, C1, F]
assert len(style) == len(cuts) - 1, (len(style), len(cuts) - 1)
shots = [{'id': f's{i+1:02d}', 'line': ' '.join(x for t, x in wd if a - .001 <= t - .04 < b - .001 or (i == 0 and t < .04)), 'style': style[i], 'durationSec': round(b - a, 2)} for i, (a, b) in enumerate(zip(cuts, cuts[1:]))]
json.dump(shots, open(f'{V}/shots.json', 'w'), ensure_ascii=False, indent=1)
open(f'{V}/credits.txt', 'w').write('''Magnet and screws clip: Dan Cristian Pădureț, pexels.com/video/3024343, Pexels licence
Opened phone clip: Tima Miroshnichenko, pexels.com/video/6754816, Pexels licence
Bajaj Chetak photos: Gpkp, Wikimedia Commons, Bajaj_Chetak_electric_scooters_(2026)_01.jpg and _04.jpg, CC BY-SA 4.0
Neodymium magnet blocks: Suradnik50, Wikimedia Commons, Neodimijski_magneti,_(Neodymium_magnets).JPG, CC BY-SA 3.0
Neodymium magnet in hand: Saimon, Wikimedia Commons, Big_neodymium_magnet.jpg, CC BY-SA 4.0
Speaker and vibration motor: Raimond Spekking, Wikimedia Commons, Sony_Ericsson_C902_-_module_with_vibrating_alert_motor-2.jpg, CC BY-SA 4.0
Plant opening photos: Ministry of Heavy Industries, Press Information Bureau, PRID 2349783
Maps: Sentinel-2 cloudless by EOX (contains modified Copernicus Sentinel data), relief from public elevation tiles; India boundary: DataMeet (CC BY 4.0), based on Survey of India
Music: original score, played on the FluidR3 GM soundfont (MIT licence)
''')
A = '../../assets/voice_parts/hyd_magnet'; allow = json.load(open(f'{V}/asr_allow.json')) if os.path.exists(f'{V}/asr_allow.json') else {}; q = c['CUES']
d = {'name': 'hyd_magnet', 'format': 'short', 'video': '../../out/hyd_magnet/hyd_magnet_final.mp4',
     'voice': {'final': '../../assets/voice/hyd_magnet_charon.wav', 'raw': '../../out/hyd_magnet/voice_take.wav', 'speed': 1.15, 'takes': 1, 'lines_dir': A, 'qa': f'{A}/qa_voice.json', 'asr': '../../qa_audio/hyd_magnet_asr.json', 'asr_allow': allow},
     'music': {'stem': '../../out/hyd_magnet/music_ducked.wav'}, 'sfx': {'cues': [{'name': n, 't': round(q[k], 2)} for n, k in (('magnet_snap', 'snap'), ('phone_buzz', 'buzz'), ('low_hit', 'low'), ('soft_tick', 'tick'), ('warm_chime', 'warm'))]},
     'script': {'file': 'script.txt', 'facts': 'facts.txt', 'payoff_keywords': ['మ్యాగ్నెట్', 'స్కూటర్'], 'allow': []},
     'publish': {'file': 'title_and_description.txt', 'keywords': ['Hyderabad Rare Earth Magnet', 'China magnets', 'Bollaram plant']}, 'shots': 'shots.json', 'images': []}
json.dump(d, open(f'{V}/delivery.json', 'w'), ensure_ascii=False, indent=1); print(len(shots), 'shots', c['T'], q)
for s in shots: print(s['id'], s['durationSec'], s['style'], s['line'][:90])
