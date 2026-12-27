"""delivery.py : writes videos/truck_computer/{shots.json,delivery.json,credits.txt}."""
import json, os, subprocess
H = os.path.dirname(os.path.abspath(__file__)); V = f'{H}/../../videos/truck_computer'
c = json.loads(subprocess.run(['node', f'{H}/cuts.mjs'], capture_output=True, text=True, check=True).stdout); cuts = c['cuts'] + [c['T']]
wd = [(t, x) for l, ts in zip(json.load(open(f'{H}/../../scripts_in/truck_computer_v4_segments.json'))['segments'], c['W']) for t, x in zip(ts, l.split())]
style = ['pro_cutout_stage', 'pro_cutout_stage', 'pro_cutout_stage', 'pro_versus', 'pro_cutout_stage', 'pro_map', 'pro_freeze_intro', 'pro_cutout_stage', 'pro_cutout_stage', 'pro_cutout_stage', 'pro_fullbleed', 'pro_cutout_stage', 'pro_cutout_stage', 'pro_cutout_stage', 'pro_stat_slam', 'pro_versus', 'pro_cutout_stage', 'pro_versus', 'pro_fullbleed', 'pro_cutout_stage']
assert len(style) == len(cuts) - 1, (len(style), len(cuts) - 1)
shots = [{'id': f's{i+1:02d}', 'line': ' '.join(x for t, x in wd if a - .001 <= t - .04 < b - .001), 'style': style[i], 'durationSec': round(b - a, 2)} for i, (a, b) in enumerate(zip(cuts, cuts[1:]))]
json.dump(shots, open(f'{V}/shots.json', 'w'), ensure_ascii=False, indent=1)
W = 'https://commons.wikimedia.org/wiki/File:'
CR = [('co_truck, ph_ranch', 'Mr.choppers', 'CC BY-SA 3.0', '2018_GMC_Sierra_Denali_HD_Duramax_Crew_Cab_in_Dark_Slate_Metallic,_front_left.jpg'),
      ('co_street, ph_street (number plate blurred)', 'Kevauto', 'CC BY-SA 4.0', '2019_GMC_Sierra_AT4_5.3L_V8,_front_12.31.19.jpg'),
      ('co_boxA', 'Ildar Sagdejev', 'CC BY-SA 3.0', '2008-04-17_ECU.jpg'), ('co_boxB', 'ColinMB', 'CC BY-SA 3.0', 'Rover_MEMS_1.6_ECU.jpg'),
      ('co_key (maker name removed)', 'Schumi4ever', 'CC BY-SA 4.0', 'Car_key.JPG'), ('co_swift, bg_road (number plate blurred)', 'Yathish annaram', 'CC BY-SA 4.0', 'Swift.jpg'),
      ('co_batt', '4028mdk09', 'CC BY-SA 3.0', 'Starterbatterie_12_V_50_AH.JPG'), ('ph_dial, co_needle (needle animated)', 'WWriter', 'CC0', 'Tachometer_2011_honda_civic.jpg'),
      ('co_laptop (screen replaced)', 'KK IN HK', 'CC BY-SA 4.0', 'Laptop_PC.jpeg'), ('ph_bay, bg_bay, bg_bay2', 'Colin Venable', 'CC0', '2023_Subaru_Outback_Limited_2.5_liter_4_cyl_engine_bay.jpg'),
      ('bg_shop', 'Martin Vorel', 'CC BY-SA 4.0', 'Car_repair_shop.jpg'), ('bg_garage', 'Shixart1985', 'CC BY 2.0', 'Car_lift_in_an_auto_repair_shop_with_vehicles_and_tools_present.jpg')]
open(f'{V}/credits.txt', 'w').write('pg_yt: thumbnail of the video by Gearshift Garage, shown for news reporting and comment, https://www.youtube.com/watch?v=hYMICks5nDg\n'
    + ''.join(f'{k}: {a}, {l}, {W}{f}\n' for k, a, l, f in CR) + 'co_lk*: assets/cutouts/grok_padlock.png of this repository\n')
names = ', '.join(f'{a} ({l})' for _, a, l, _ in CR)
p = f'{V}/title_and_description.txt'; t = open(p).read().replace('CREDITS_HERE', f'Video picture: Gearshift Garage on YouTube, shown for news reporting and comment. Photos via Wikimedia Commons, cut out and edited: {names}.'); open(p, 'w').write(t)
A = '../../assets/voice_parts/truck_computer'
d = {'name': 'truck_computer', 'format': 'short', 'video': '../../out/truck_computer/truck_computer_final.mp4',
     'voice': {'final': '../../assets/voice/truck_computer_charon.wav', 'raw': '../../out/truck_computer/voice_take.wav', 'speed': 1.15, 'takes': 1, 'lines_dir': A, 'qa': f'{A}/qa_voice.json', 'asr': '../../qa_audio/truck_computer_asr.json', 'asr_allow': {'చేయడమే>చేయడం': 'the emphasis ending is dropped, the meaning is the same (v3 had this wording); told to Ramakanth with the preview'}},
     'music': {'stem': '../../out/truck_computer/music_ducked.wav'}, 'sfx': {'cues': [{'name': n, 't': round(c['CUES'][k], 2)} for n, k in (('key_turn', 'key'), ('dead_click', 'fail'), ('key_turn_2', 'key2'), ('engine_start', 'start'))]},
     'script': {'file': 'script.txt', 'facts': 'facts.txt', 'payoff_keywords': ['ట్రక్కు', 'ఏఐ', 'మోసం'], 'allow': []},
     'publish': {'file': 'title_and_description.txt', 'keywords': ['AI Fooled a Truck', 'Codex']}, 'shots': 'shots.json', 'images': [], 'overrides': {}}
json.dump(d, open(f'{V}/delivery.json', 'w'), ensure_ascii=False, indent=1); print(len(shots), 'shots', c['T'], c['CUES'])
