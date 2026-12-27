"""delivery.py : writes videos/ai_fake_woman/{shots.json,delivery.json,credits.txt}."""
import json, os, subprocess
H = os.path.dirname(os.path.abspath(__file__)); N = 'ai_fake_woman'; V = f'{H}/../../videos/{N}'
c = json.loads(subprocess.run(['node', f'{H}/cuts.mjs'], capture_output=True, text=True, check=True).stdout); cuts = c['cuts'] + [c['T']]
wd = [(t, x) for l, ts in zip(json.load(open(f'{H}/../../scripts_in/{N}_segments.json'))['segments'], c['W']) for t, x in zip(ts, l.split())]
style = ['pro_cutout_stage', 'pro_window', 'pro_stat_slam', 'pro_window', 'pro_window', 'pro_newspaper', 'pro_versus', 'pro_vox_isotype', 'pro_newspaper', 'pro_cutout_stage', 'pro_stat_slam', 'pro_window', 'pro_newspaper', 'pro_ai_chat', 'pro_cutout_stage', 'pro_window']
assert len(style) == len(cuts) - 1, (len(style), len(cuts) - 1)
shots = [{'id': f's{i+1:02d}', 'line': ' '.join(x for t, x in wd if a - .001 <= t - .04 < b - .001), 'style': style[i], 'durationSec': round(b - a, 2)} for i, (a, b) in enumerate(zip(cuts, cuts[1:]))]
json.dump(shots, open(f'{V}/shots.json', 'w'), ensure_ascii=False, indent=1)
open(f'{V}/credits.txt', 'w').write('c_*, st_*, co_* (every person except the 2023 clip): made for this video with Z-Image-Turbo (stills) and LTX-Video (movement). Nobody shown exists.\n'
    'o1, o2: short muted pieces of the 2023 clip by chaindrop on Reddit, made with ModelScope, public domain, https://commons.wikimedia.org/wiki/File:Will_Smith_Eating_Spaghetti_Original.webm\n'
    'pg_run*: Runway, shown for news reporting and comment, https://runway.com/research/theturingreel\n'
    'pg_dt*: DT Next, shown for news reporting and comment, https://www.dtnext.in/news/chennai/romance-fraud-tinder-swindler-couple-cheats-chennai-techie-of-rs-27-lakh-arrested\n')
A = f'../../assets/voice_parts/{N}'
d = {'name': N, 'format': 'short', 'video': f'../../out/{N}/{N}_final.mp4', 'synthetic_disclosure': True,
     'voice': {'final': f'../../assets/voice/{N}_charon.wav', 'raw': f'../../out/{N}/voice_take.wav', 'speed': 1.15, 'takes': 1, 'lines_dir': A, 'qa': f'{A}/qa_voice.json', 'asr': f'../../qa_audio/{N}_asr.json',
               'asr_allow': {'ఒక>ఓ': 'the same word as it is spoken', 'మగాడు ఫోటోలని>మగోడు ఫోటోల్ని': 'the same words as they are spoken'}},
     'music': {'stem': f'../../out/{N}/music_ducked.wav'}, 'sfx': {'cues': [{'name': n, 't': round(c['CUES'][k], 2)} for k, n in (('hit', 'deep_hit'), ('glitch', 'glitch'), ('soft', 'soft_hit'))]},
     'script': {'file': 'script.txt', 'facts': 'facts.txt', 'payoff_keywords': ['అమ్మాయి', 'కాదు'], 'allow': []},
     'publish': {'file': 'title_and_description.txt', 'keywords': ['AI Generated Video', 'AI fake people', 'online dating scam']}, 'shots': 'shots.json', 'images': [],
     # left over: two lines that start with "but" and the closing line, where the approved plan keeps the people in their phone frames
     'overrides': {'style_map': "Ramakanth, 27 Dec 2026: 'go' on script v2, whose shot list keeps the split screen and the phone frames"}}
json.dump(d, open(f'{V}/delivery.json', 'w'), ensure_ascii=False, indent=1); print(len(shots), 'shots', c['T'], c['CUES'])
