"""Writes videos/crazy_2027/{shots.json,delivery.json,credits.txt} and fills the photo credits in title_and_description.txt.
delivery.py work_dir manifest.json : work_dir holds lines.json + cues.json, manifest.json the Commons title / author / licence of each photo."""
import json, os, re, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); V = f'{H}/../../videos/crazy_2027'; W, M = sys.argv[1:3]
c = json.loads(subprocess.run(['node', f'{H}/check.mjs'], capture_output=True, text=True, check=True).stdout); cuts = c['cuts'] + [c['T']]
L = json.load(open(f'{W}/lines.json')); L = L['L'] if isinstance(L, dict) and 'L' in L else L.get('lines', L)
seg = json.load(open(f'{V}/../../scripts_in/crazy_2027_segments.json')); seg = seg.get('segments', seg) if isinstance(seg, dict) else seg
text = [s if isinstance(s, str) else s.get('text') or s.get('line') for s in seg]; start = [l['ph'][0][0] for l in L]
P = json.load(open(f'{H}/shotplan.json')); man = {m['file']: m for m in json.load(open(M))}
shots = []
for i, (a, b) in enumerate(zip(cuts, cuts[1:])):
    n = max(j for j, s in enumerate(start) if s - .1 <= a or not j)
    shots.append({'id': f's{i+1:02d}', 'line': text[n], 'style': P['styles'].get(str(i + 1), 'pro_cutout_stage'), 'durationSec': round(b - a, 2)})
json.dump(shots, open(f'{V}/shots.json', 'w'), ensure_ascii=False, indent=1)
src = json.load(open(f'{H}/pictures.json')); imgs = []; cred = ['Photos from Wikimedia Commons, cut out and recomposed', '']; short = {}; extra = []
for k, o in P['images'].items():
    base = o.get('file') or src.get(k, {}).get('from') or f'c27_{k}'; f = o.get('photo'); m = man.get(f) if f else o
    title = re.sub(r'^File:', '', m.get('title', '')); au = m.get('credit') or o.get('credit') or m['author']; li = m.get('licence') or m.get('license')
    imgs.append({'file': f'../../assets/cutouts/{base}.png', 'kind': o['kind'], 'shots': [f's{s:02d}' for s in o['shots']], 'loop_end': len(o['shots']) > 1, 'note': f'{title or o["what"]}, {au}, {li}' + (f"; {o['note']}" if 'note' in o else '')})
    if o['kind'] != 'scene': imgs[-1]['full'] = f'../../assets/cutouts/{base}_full.png'
    cred.append(m.get('attribution') and f"{o['what']}: {m['attribution']}" or f"{o['what']}: \"{title}\" by {au}, {li}, https://commons.wikimedia.org/wiki/File:{title.replace(' ', '_')}" if title else f"{o['what']}: {au}, {li}"); m.get('attribution') or short.setdefault(li, []).append(f"{o['what']}: {au}"); extra += [f"{o['what']}: {m['attribution']}"] if m.get('attribution') else []
open(f'{V}/credits.txt', 'w').write('\n'.join(cred) + '\n')
t = open(f'{V}/title_and_description.txt').read(); new = '\n'.join(f"{'; '.join(v)} ({k})" for k, v in short.items()) + ''.join('\n' + e for e in extra)
t = re.sub(r'(Photo credits \(cut out and cropped\):\n).*?(\nMusic, sounds)', lambda q: q[1] + new + q[2], t, flags=re.S); open(f'{V}/title_and_description.txt', 'w').write(t)
cues = json.load(open(f'{W}/cues.json'))
d = {'name': 'crazy_2027', 'format': 'short', 'video': '../../out/crazy_2027/crazy_2027_final.mp4',
     'voice': {'final': '../../assets/voice/crazy_2027_charon.wav', 'raw': 'voice_take.wav', 'speed': 1.15, 'takes': 1, 'lines_dir': '../../assets/voice_parts/crazy_2027', 'qa': '../../assets/voice_parts/crazy_2027/qa_voice.json', 'asr': '../../qa_audio/crazy_2027_asr.json', 'asr_allow': {'టైమ్>టైం': 'same word and same sound, two spellings of "time"'}},
     'music': {'stem': '../../out/crazy_2027/music_ducked.wav'}, 'sfx': {'cues': cues}, 'script': {'file': 'script.txt', 'facts': 'facts.txt', 'payoff_keywords': ['ఏఐ'], 'allow': []},
     'publish': {'file': 'title_and_description.txt', 'keywords': ['2027 predictions', 'AI 2027', 'Gaganyaan', 'Artemis III', 'solar eclipse 2027', 'smartphone prices 2027']}, 'shots': 'shots.json', 'images': imgs}
json.dump(d, open(f'{V}/delivery.json', 'w'), ensure_ascii=False, indent=1); print(len(shots), len(imgs), len(new))
