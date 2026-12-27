"""gate_files.py : writes videos/kalpasar/shots.json (id, spoken words, style, length of every shot) from shots.js and build/lines.js."""
import json, os, subprocess
H = os.path.dirname(os.path.abspath(__file__)); R = f'{H}/../..'; q = json.loads(subprocess.check_output(['node', f'{H}/shotlist.mjs'])); TL = json.loads(open(f'{H}/build/lines.js').read().split('=', 1)[1]); S = json.load(open(f'{R}/scripts_in/kalpasar_segments.json'))['segments']
W = [(TL['L'][i]['w'][k], w) for i, s in enumerate(S) for k, w in enumerate(s.split())]; c = q['cuts'] + [q['T']]
ST = 'cutout_stage map newspaper map cutout_stage cutout_stage map map map stat_slam cutout_stage cutout_stage cutout_stage vox_isotype liar_file newspaper fullbleed cutout_stage desk_photos cutout_stage fullbleed fullbleed liar_file liar_file map timeline cutout_stage cutout_stage'.split()
ST = [{'desk_photos': 'liar_file', 'timeline': 'map'}.get(s, s) for s in ST]
o = [{'id': f's{i+1:02d}', 'line': ' '.join(w for t, w in W if c[i] - .01 <= t < c[i+1] - .01), 'style': 'pro_' + ST[i], 'durationSec': round(c[i+1] - c[i], 2)} for i in range(len(c) - 1)]
# shots 5 and 6 are one scene: the farmer stands still while the dry ground behind her turns into her own green field
o[4]['line'] += ' ' + o[5]['line']; o[4]['durationSec'] = round(o[4]['durationSec'] + o[5]['durationSec'], 2); del o[5]
json.dump(o, open(f'{R}/videos/kalpasar/shots.json', 'w'), ensure_ascii=False, indent=1)
for x in o: print(x['id'], x['durationSec'], x['style'], x['line'])
