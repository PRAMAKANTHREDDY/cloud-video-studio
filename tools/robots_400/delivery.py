"""delivery.py : writes videos/robots_400/{shots.json,delivery.json,credits.txt}."""
import json, os, subprocess
H = os.path.dirname(os.path.abspath(__file__)); V = f'{H}/../../videos/robots_400'
c = json.loads(subprocess.run(['node', f'{H}/cuts.mjs'], capture_output=True, text=True, check=True).stdout); cuts = c['cuts'] + [c['T']]
wd = [(t, x) for l, ts in zip(json.load(open(f'{H}/../../scripts_in/robots_400_segments.json'))['segments'], c['W']) for t, x in zip(ts, l.split())]
style = ['pro_cutout_stage', 'pro_fullbleed', 'pro_window', 'pro_newspaper', 'pro_newspaper', 'pro_node_flow', 'pro_newspaper', 'pro_stat_slam', 'pro_cutout_stage', 'pro_stat_slam',
         'pro_versus', 'pro_fullbleed', 'pro_newspaper', 'pro_vox_isotype', 'pro_newspaper', 'pro_newspaper', 'pro_stat_slam', 'pro_fullbleed', 'pro_cutout_stage']
assert len(style) == len(cuts) - 1, (len(style), len(cuts) - 1)
shots = [{'id': f's{i+1:02d}', 'line': ' '.join(x for t, x in wd if a - .001 <= t - .04 < b - .001), 'style': style[i], 'durationSec': round(b - a, 2)} for i, (a, b) in enumerate(zip(cuts, cuts[1:]))]
json.dump(shots, open(f'{V}/shots.json', 'w'), ensure_ascii=False, indent=1)
FIG = 'https://www.figure.ai/news/introducing-the-loop-real-world-reinforcement-learning-at-fleet-scale'
open(f'{V}/credits.txt', 'w').write(f'fg_plate, hk, hf, bw (short muted pieces of the lab film), fg_wall, fg_bowl, fg_bend, fg_rows, pg_hero, pg_loop, pg_mill: Figure, shown for news reporting and comment, {FIG}\n'
    'fg_home, pg_56: Figure, shown for news reporting and comment, https://www.figure.ai/news/helix-2-5-zero-shot-30-home-generalization\n'
    'pg_tt: Tech Times headline, https://www.techtimes.com/articles/332915/20261223/figure-ai-puts-400-humanoid-robots-dishwashing-loop-publishes-no-success-rate.htm\n'
    'ph_wash1: Shixart1985, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Woman_washing_dishes_in_kitchen_sink_while_holding_glass_in_hand.jpg\n'
    'ph_wash2: Shixart1985, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Woman_washing_dishes_in_kitchen.jpg\nco_plate: made for this video (tools/robots_400/plate.py)\n')
p = f'{V}/title_and_description.txt'; t = open(p).read().replace('CREDITS_HERE', 'Kitchen photos: Shixart1985 (CC BY 2.0) via Wikimedia Commons, shown in black and white.'); open(p, 'w').write(t)
A = '../../assets/voice_parts/robots_400'
d = {'name': 'robots_400', 'format': 'short', 'video': '../../out/robots_400/robots_400_final.mp4',
     'voice': {'final': '../../assets/voice/robots_400_charon.wav', 'raw': '../../out/robots_400/voice_take.wav', 'speed': 1.15, 'takes': 1, 'lines_dir': A, 'qa': f'{A}/qa_voice.json', 'asr': '../../qa_audio/robots_400_asr.json', 'asr_allow': {'ప్లేట్>ప్లేటు': 'the same word, two spellings', 'అన్నమాట>అనమాట': 'the same word as it is spoken', 'రోబోలని>రోబోల్ని': 'the same word as it is spoken'}},
     'music': {'stem': '../../out/robots_400/music_ducked.wav'}, 'sfx': {'cues': [{'name': 'plate_clink', 't': round(c['CUES']['clink'], 2)}, {'name': 'deep_hit', 't': round(c['CUES']['hit'], 2)}]},
     'script': {'file': 'script.txt', 'facts': 'facts.txt', 'payoff_keywords': ['రోబో', 'గిన్నెలు'], 'allow': []},
     'publish': {'file': 'title_and_description.txt', 'keywords': ['400 Robots', 'Figure AI', 'humanoid robots']}, 'shots': 'shots.json', 'images': [],
     # left over: a map for the word America, a supercut for a repeated word and a text style for the plan line, where the approved plan shows the lab, the comparison and the real page
     'overrides': {'style_map': "Ramakanth, 26 Dec 2026: 'Make it serious. Use articles, news articles, all this stuff to get the serious vibe.' and on this script's visual plan: 'Go make a video'"}}
json.dump(d, open(f'{V}/delivery.json', 'w'), ensure_ascii=False, indent=1); print(len(shots), 'shots', c['T'], c['CUES'])
