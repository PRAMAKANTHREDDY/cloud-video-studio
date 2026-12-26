"""delivery.py manifest.json [music_stem] : writes videos/ai_exits/{shots.json,delivery.json,credits.txt} and the photo credits in title_and_description.txt."""
import json, os, re, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); V = f'{H}/../../videos/ai_exits'; man = json.load(open(sys.argv[1]))
c = json.loads(subprocess.run(['node', f'{H}/cuts.mjs'], capture_output=True, text=True, check=True).stdout); cuts = c['cuts'] + [c['T']]
seg = json.load(open(f'{H}/../../scripts_in/ai_exits_segments.json')); seg = seg['segments'] if isinstance(seg, dict) else seg; text = [s if isinstance(s, str) else s['text'] for s in seg]
P, A, B, S = 'pro_post_stack', 'pro_newspaper', 'pro_fullbleed', 'pro_split_reveal'
style = ['pro_cold_open', B, B, B, P, P, P, P, A, P, P, A, A, A, P, P, B, 'pro_cutout', A, P, 'vox_grid_portrait', B, B, A, B, A, B, B, B, B, 'pro_phone', A, 'pro_phone', A, 'pro_cutout', 'pro_cutout', P, 'vox_grid_portrait', 'pro_poll_ender']
assert len(style) == len(cuts) - 1, (len(style), len(cuts) - 1)
shots = [{'id': f's{i+1:02d}', 'line': text[max(j for j, s in enumerate(c['L']) if s - .1 <= a or not j)], 'style': style[i], 'durationSec': round(b - a, 2)} for i, (a, b) in enumerate(zip(cuts, cuts[1:]))]
json.dump(shots, open(f'{V}/shots.json', 'w'), ensure_ascii=False, indent=1)
src = open(f'{H}/shots.js').read(); used = [m for m in man if re.search(r"'" + re.escape(os.path.splitext(m['file'])[0]) + r"'", src) or m['file'].startswith('tw_') and m['file'].endswith('.png')]
free = [m for m in used if re.match(r'CC|Public', m['licence']) and not m['file'].startswith('lg_')]
name = lambda m: re.sub(r'^File:|\.\w+$', '', m['page_title'])
open(f'{V}/credits.txt', 'w').write('\n'.join(f"{m['file']}: {name(m)} by {m['author']}, {m['licence']}, {m['source_url']}" for m in used) + '\n')
t = open(f'{V}/title_and_description.txt').read(); by = {}
for m in free: by.setdefault(m['licence'], []).append(m['author'].split(' from ')[0])
new = '; '.join(f"{', '.join(dict.fromkeys(v))} ({k})" for k, v in by.items()) + ' via Wikimedia Commons, shown in black and white. Portraits: the researchers\' own sites and X profiles.'
t = t.replace('CREDITS_HERE', new) if 'CREDITS_HERE' in t else re.sub(r'(Photo credits:\n).*?(\n)', lambda q: q[1] + new + q[2], t, flags=re.S); open(f'{V}/title_and_description.txt', 'w').write(t)
music = {'stem': sys.argv[2]} if len(sys.argv) > 2 else {'none_reason': "Ramakanth, 26 Dec 2026: 'once video is finalized, let's make a good background music'"}
Q = "Ramakanth, 26 Dec 2026: 'Less animated. I mean, it should not look like an animated video. Like it should look like a real human-made video, like a serious YouTuber.'"
d = {'name': 'ai_exits', 'format': 'short', 'video': '../../out/ai_exits/ai_exits_final.mp4',
     'voice': {'final': '../../assets/voice/ai_exits_charon.wav', 'raw': 'voice_take.wav', 'speed': 1.15, 'takes': 1, 'lines_dir': '../../assets/voice_parts/ai_exits', 'qa': '../../assets/voice_parts/ai_exits/qa_voice.json', 'asr': '../../qa_audio/ai_exits_asr.json',
               'asr_allow': {'టెస్ట్>టెస్టు': 'same word, two spellings of "test"', 'పాస్ అవ్వడానికి>పాసవ్వడానికి': 'the same two words joined, as spoken', 'రాసుకుంటుంది>రాసుకుంటోంది': 'same verb; the forced alignment scores the scripted word 0.83'}},
     'music': music, 'sfx': {'cues': []}, 'script': {'file': 'script.txt', 'facts': 'facts.txt', 'payoff_keywords': ['ఏఐ'], 'allow': []},
     'publish': {'file': 'title_and_description.txt', 'keywords': ['AI scientists resigning', 'Neel Nanda', 'Google DeepMind', 'AI safety']}, 'shots': 'shots.json', 'images': [], 'overrides': {'style_map': Q}}
json.dump(d, open(f'{V}/delivery.json', 'w'), ensure_ascii=False, indent=1); print(len(shots), len(used), new)
