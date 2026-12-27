"""delivery.py : writes videos/india_ai_race/{shots.json,delivery.json,credits.txt} and the photo credits in the description."""
import json, os, re, subprocess
H = os.path.dirname(os.path.abspath(__file__)); V = f'{H}/../../videos/india_ai_race'
c = json.loads(subprocess.run(['node', f'{H}/cuts.mjs'], capture_output=True, text=True, check=True).stdout); cuts = c['cuts'] + [c['T']]
wd = [(t, x) for l, ts in zip(json.load(open(f'{H}/../../scripts_in/india_ai_race_segments.json'))['segments'], c['W']) for t, x in zip(ts, l.split())]
style = ['pro_cutout_stage', 'pro_newspaper', 'pro_phone', 'pro_cutout_stage', 'pro_newspaper', 'pro_vox_rank', 'pro_versus', 'pro_stat_slam', 'pro_vox_stack', 'pro_fullbleed',
         'pro_vox_isotype', 'pro_newspaper', 'pro_vox_isotype', 'pro_vox_stack', 'pro_cutout_stage']
assert len(style) == len(cuts) - 1, (len(style), len(cuts) - 1)
shots = [{'id': f's{i+1:02d}', 'line': ' '.join(x for t, x in wd if a - (.05 if i == 0 else .001) <= t - .04 < b - .001), 'style': style[i], 'durationSec': round(b - a, 2)} for i, (a, b) in enumerate(zip(cuts, cuts[1:]))]
json.dump(shots, open(f'{V}/shots.json', 'w'), ensure_ascii=False, indent=1)
P = json.load(open(f'{H}/pictures.json')); name = lambda m: re.sub(r'^File:|\.\w+$', '', m['page_title'])
open(f'{V}/credits.txt', 'w').write('\n'.join(f"{m['file']}: {name(m)} by {m['author']}, {m['licence']}, {m['source_url']}" for m in P) + '\nLogos: trademarks of their owners, shown to identify the products.\n')
by = {}
for m in P: by.setdefault(m['licence'], []).append(m['author'].split(' from ')[0].split(' - ')[0])
new = '; '.join(f"{', '.join(dict.fromkeys(v))} ({k})" for k, v in by.items()) + ' via Wikimedia Commons, shown in black and white.'
p = f'{V}/title_and_description.txt'; t = open(p).read(); open(p, 'w').write(t.replace('CREDITS_HERE', new))
A = '../../assets/voice_parts/india_ai_race'; O = '../../out/india_ai_race'
d = {'name': 'india_ai_race', 'format': 'short', 'video': f'{O}/india_ai_race_final.mp4',
     'voice': {'final': '../../assets/voice/india_ai_race_charon.wav', 'raw': f'{O}/voice_take.wav', 'speed': 1.15, 'takes': 1, 'lines_dir': A, 'qa': f'{A}/qa_voice.json', 'asr': '../../qa_audio/india_ai_race_asr.json', 'asr_allow': {'వెనక ఉన్న>వెనకున్న': 'two words joined in speech; same words', 'దొరికినవి>దొరికింది': 'heard as the script word in 1 of 3 checks and as దొరికింది in 2; both are correct Telugu with the same meaning, and Ramakanth is told'}},
     'music': {'stem': f'{O}/music_ducked.wav'}, 'sfx': {'cues': [{'name': 'deep_hit', 't': round(c['CUES'][k], 2)} for k in ('hit1', 'hit2')]},
     'script': {'file': 'script.txt', 'facts': 'facts.txt', 'payoff_keywords': ['చాట్‌జీపీటీ', 'ఇండియా'], 'allow': []},
     'publish': {'file': 'title_and_description.txt', 'keywords': ['India AI', 'Sarvam AI', 'ChatGPT']}, 'shots': 'shots.json', 'images': [],
     'overrides': {'style_map': "Ramakanth, 27 Dec 2026, about the bank Short built the same night: 'Do not use that comic style yellow backgrounds and blue backgrounds ... Make it serious. Use articles, news articles, all this stuff to get the serious vibe.' Then for this one: 'Make the video.' So country lines use article cards, a marks chart and real photos in place of map or chat templates."}}
json.dump(d, open(f'{V}/delivery.json', 'w'), ensure_ascii=False, indent=1); print(len(shots), 'shots', c['T'], c['CUES'])
for s in shots: print(s['id'], s['durationSec'], s['style'], s['line'])
