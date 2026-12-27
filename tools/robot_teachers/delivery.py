"""delivery.py : writes videos/robot_teachers/{shots.json,delivery.json,credits.txt}."""
import json, os, subprocess
H = os.path.dirname(os.path.abspath(__file__)); V = f'{H}/../../videos/robot_teachers'
c = json.loads(subprocess.run(['node', f'{H}/cuts.mjs'], capture_output=True, text=True, check=True).stdout); cuts = c['cuts'] + [c['T']]
wd = [(t, x) for l, ts in zip(json.load(open(f'{H}/../../scripts_in/robot_teachers_segments.json'))['segments'], c['W']) for t, x in zip(ts, l.split())]
style = ['pro_cutout_stage', 'pro_newspaper', 'pro_cutout_stage', 'pro_newspaper', 'pro_window', 'pro_node_flow', 'pro_cutout_stage', 'pro_fullbleed', 'pro_map',
         'pro_newspaper', 'pro_vox_isotype', 'pro_newspaper', 'pro_newspaper', 'pro_cutout_stage', 'pro_newspaper', 'pro_cutout_stage']
assert len(style) == len(cuts) - 1, (len(style), len(cuts) - 1)
shots = [{'id': f's{i+1:02d}', 'line': ' '.join(x for t, x in wd if a - .001 <= t - .04 < b - .001), 'style': style[i], 'durationSec': round(b - a, 2)} for i, (a, b) in enumerate(zip(cuts, cuts[1:]))]
json.dump(shots, open(f'{V}/shots.json', 'w'), ensure_ascii=False, indent=1)
AFP = 'https://www.etvbharat.com/en/technology/the-indian-workers-training-ai-robots-to-take-their-jobs-enn26061202890'
NPR = 'https://www.iowapublicradio.org/news-from-npr/2026-10-14/these-workers-help-train-robots-who-could-one-day-steal-their-jobs'
C = 'https://commons.wikimedia.org/wiki/File:'
open(f'{V}/credits.txt', 'w').write(f'pg_head, pg_mango, pg_dish, pg_karur, pg_ap, co_her, fg_*: AFP report and photos on ETV Bharat, shown for news reporting and comment, {AFP}\n'
    f'pg_nprh, pg_npr1, pg_npr2: NPR report on Iowa Public Radio, text shown word for word in a plain reader view, for news reporting and comment, {NPR}\n'
    f'ph_iron: Lucas Werner, CC BY-SA 3.0, {C}ManIroning.JPG\nco_robot (Tesla Optimus, not linked to this story): Ulkl, public domain, {C}StockholmOptimusRight01.jpg\n'
    f'co_rhand: NearEMPTiness, CC BY-SA 4.0, {C}Robotic_Hand_at_Hannover_Messe_2016.JPG\nco_mango: Ivar Leidus, CC BY-SA 4.0, {C}Mango_fruit_Nam_Dok_Mai.jpg\nco_slices: Ivar Leidus, CC BY-SA 4.0, {C}Mangos_-_single_and_halved.jpg\n'
    f'co_bus: Gurugubelli Sai Ratna Chaitanya, CC BY-SA 4.0, {C}TSRTC_refurbished_city_ordinary_3.jpg\nco_books: Ch. Maderthoner, CC0, {C}Old_Books_01.JPG\n')
A = '../../assets/voice_parts/robot_teachers'
allow = json.load(open(f'{V}/asr_allow.json')) if os.path.exists(f'{V}/asr_allow.json') else {}
d = {'name': 'robot_teachers', 'format': 'short', 'video': '../../out/robot_teachers/robot_teachers_final.mp4',
     'voice': {'final': '../../assets/voice/robot_teachers_charon.wav', 'raw': '../../out/robot_teachers/voice_take.wav', 'speed': 1.15, 'takes': 1, 'lines_dir': A, 'qa': f'{A}/qa_voice.json', 'asr': '../../qa_audio/robot_teachers_asr.json', 'asr_allow': allow},
     'music': {'stem': '../../out/robot_teachers/music_ducked.wav'}, 'sfx': {'cues': [{'name': 'knife_tap', 't': round(c['CUES']['knife'], 2)}, {'name': 'deep_hit', 't': round(c['CUES']['hit'], 2)}]},
     'script': {'file': 'script.txt', 'facts': 'facts.txt', 'payoff_keywords': ['మామిడి', 'రూపాయలు'], 'allow': []},
     'publish': {'file': 'title_and_description.txt', 'keywords': ['AI Robots', 'robot training', 'robots India']}, 'shots': 'shots.json', 'images': [], 
     # number, place and expert lines here sit on the real report that says them, instead of a map or a quote card
     'overrides': {'style_map': "Ramakanth, 26 Dec 2026, on the look of these news Shorts (said on the 400 robots video): 'Make it serious. Use articles, news articles, all this stuff to get the serious vibe.'"}}
json.dump(d, open(f'{V}/delivery.json', 'w'), ensure_ascii=False, indent=1); print(len(shots), 'shots', c['T'], c['CUES'])
for s in shots: print(s['id'], s['durationSec'], s['style'], s['line'][:90])
