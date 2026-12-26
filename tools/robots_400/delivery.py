"""delivery.py manifest.json music_stem : writes videos/bank_money_safe/{shots.json,delivery.json,credits.txt} and the photo credits in title_and_description.txt."""
import json, os, re, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); V = f'{H}/../../videos/bank_money_safe'; man = json.load(open(sys.argv[1]))
c = json.loads(subprocess.run(['node', f'{H}/cuts.mjs'], capture_output=True, text=True, check=True).stdout); cuts = c['cuts'] + [c['T']]
seg = json.load(open(f'{H}/../../scripts_in/bank_money_safe_segments.json')); seg = seg['segments'] if isinstance(seg, dict) else seg; text = [s if isinstance(s, str) else s['text'] for s in seg]
A, B = 'pro_newspaper', 'pro_fullbleed'
F = 'pro_phone'
style = [F, A, A, B, B, A, A, B, A, B, B, A, F, A, A, F, B, A, A, B, B, B, B, B, B]
assert len(style) == len(cuts) - 1, (len(style), len(cuts) - 1)
shots = [{'id': f's{i+1:02d}', 'line': text[max(j for j, s in enumerate(c['L']) if s - .1 <= a or not j)], 'style': style[i], 'durationSec': round(b - a, 2)} for i, (a, b) in enumerate(zip(cuts, cuts[1:]))]
json.dump(shots, open(f'{V}/shots.json', 'w'), ensure_ascii=False, indent=1)
src = open(f'{H}/shots.js').read(); used = [m for m in man if re.search(r"\b" + re.escape(os.path.splitext(m['file'])[0]) + r"\b", src)]
free = [m for m in used if re.match(r'CC|Public', m['licence']) and not m['file'].startswith('lg_')]
name = lambda m: re.sub(r'^File:|\.\w+$', '', m['page_title'])
open(f'{V}/credits.txt', 'w').write('\n'.join(f"{m['file']}: {name(m)} by {m['author']}, {m['licence']}, {m['source_url']}" for m in used) + '\n')
t = open(f'{V}/title_and_description.txt').read(); by = {}
for m in free: by.setdefault(m['licence'], []).append(m['author'].split(' from ')[0])
new = '; '.join(f"{', '.join(dict.fromkeys(v))} ({k})" for k, v in by.items()) + ' via Wikimedia Commons, shown in black and white.'
t = t.replace('CREDITS_HERE', new) if 'CREDITS_HERE' in t else re.sub(r'(Photo credits:\n).*?(\n)', lambda q: q[1] + new + q[2], t, flags=re.S); open(f'{V}/title_and_description.txt', 'w').write(t)
music = {'stem': sys.argv[2]}
Q = "Ramakanth, 26 Dec 2026: 'Do not use that comic style yellow backgrounds and blue backgrounds with some circular animation or like that stuff. Make it serious. Use articles, news articles, all this stuff to get the serious vibe.'"
d = {'name': 'bank_money_safe', 'format': 'short', 'video': '../../out/bank_money_safe/bank_money_safe_final.mp4',
     'voice': {'final': '../../assets/voice/bank_money_safe_charon.wav', 'raw': 'voice_take.wav', 'speed': 1.15, 'takes': 1, 'lines_dir': '../../assets/voice_parts/bank_money_safe', 'qa': '../../assets/voice_parts/bank_money_safe/qa_voice.json', 'asr': '../../qa_audio/bank_money_safe_asr.json',
               'asr_allow': {'బ్యాంక్లో>బ్యాంకులో': 'the same word, two spellings'}},
     'music': music, 'sfx': {'cues': []}, 'script': {'file': 'script.txt', 'facts': 'facts.txt', 'payoff_keywords': ['మనీ', 'సేఫ'], 'allow': []},
     'publish': {'file': 'title_and_description.txt', 'keywords': ['Bank Cyber Attack', 'keep cash at home', 'Bank of India']}, 'shots': 'shots.json', 'images': [], 'overrides': {'style_map': Q}}
json.dump(d, open(f'{V}/delivery.json', 'w'), ensure_ascii=False, indent=1); print(len(shots), len(used), new)
