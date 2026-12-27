"""delivery.py : writes videos/ai_astrologers/{shots.json,delivery.json,credits.txt} and fills the credit line of title_and_description.txt."""
import json, os, re, subprocess
H = os.path.dirname(os.path.abspath(__file__)); R = f'{H}/../..'; V = f'{R}/videos/ai_astrologers'
c = json.loads(subprocess.run(['node', f'{H}/shotlist.mjs'], capture_output=True, text=True, check=True).stdout); cuts = c['cuts'] + [c['T']]
wd = [(t, x) for l, ts in zip(json.load(open(f'{R}/scripts_in/ai_astrologers_segments.json'))['segments'], c['W']) for t, x in zip(ts, l.split())]
S = 'cutout_stage cutout_stage cutout_stage newspaper vox_isotype cutout_stage stat_slam cutout_stage cutout_stage newspaper window cutout_stage cutout_stage cutout_stage cutout_stage cutout_stage node_flow newspaper map compare cutout_stage'.split()
assert len(S) == len(cuts) - 1, (len(S), len(cuts) - 1)
shots = [{'id': f's{i+1:02d}', 'line': ' '.join(x for t, x in wd if a - .001 <= max(0, t - .02) < b - .001), 'style': 'pro_' + S[i], 'durationSec': round(b - a, 2)} for i, (a, b) in enumerate(zip(cuts, cuts[1:]))]
json.dump(shots, open(f'{V}/shots.json', 'w'), ensure_ascii=False, indent=1)
C = 'https://commons.wikimedia.org/wiki/File:'
CR = [('altman', 'Sam Altman', 'Village Global', 'CC BY 2.0', 'Sam_Altman_November_2022.jpg'), ('bld', 'OpenAI building', 'Coolcaesar', 'CC BY 4.0', '1515_Third_Street.jpg'), ('lens', 'OpenAI logo', 'Jernej Furman', 'CC BY 2.0', 'OpenAI_logo_with_magnifying_glass_(52916339167).jpg'),
      ('ball', 'crystal ball', 'Ethan Doyle White', 'CC BY-SA 4.0', 'Crystal_Ball_with_Zodiac_Stand_in_the_Museum_of_Witchcraft_and_Magic.jpg'), ('clock', 'clock', 'Christos Vittoratos', 'CC BY-SA 3.0', 'Aeg-peter-behrens-uhr-wallclock.jpg'),
      ('candle, flame', 'candle', 'WikiGrower1', 'CC BY 4.0', 'Candle_fire_2025.jpg'), ('sage', 'sage', 'Stephanie Young Merzel', 'CC BY 2.0', 'Burning_sage_bundle.jpg'), ('gear1, gear2', 'gears', 'Tim Green', 'CC BY 2.0', '...within_wheels_%287107150623%29.jpg'),
      ('rupee', 'rupee notes', 'Prasanth 05', 'CC BY-SA 4.0', ''), ('meet', 'meeting room', 'Benjamin Child', 'CC0', 'Benjamin_Child_2015_(Unsplash).jpg'),
      ('z_*, sco, crab, leo', 'zodiac star cards, 1824', 'Sidney Hall', 'public domain', "Sidney_Hall_-_Urania's_Mirror_-_Aquarius,_Piscis_Australis_&_Ballon_Aerostatique.jpg (and the matching file for each sign)"), ('pale*, night*, full1', 'star charts', 'Andreas Cellarius', 'public domain', 'Cellarius_Harmonia_Macrocosmica_-_Scenographia_Systematis_Copernicani.jpg (and three more plates)')]
open(f'{V}/credits.txt', 'w').write('\n'.join(f'{a}: {n}, {w}, {l}' + (f', {C}{u}' if u else ', credit as in the earlier Shorts that use this cut-out') for a, n, w, l, u in CR)
    + '\ndollar: US one dollar bill, US government design, public domain\npg_ibt_*: IBTimes UK report, real page text shown for news reporting and comment, https://www.ibtimes.co.uk/sam-altman-questions-openai-astrologer-report-1840707\npg_fut_cause: Futurism report, real page text shown for news reporting and comment, https://futurism.com/future-society/ai-lab-tech-companies-witches-astrology-spells\nPhotos cut out, some tinted.\n')
p = f'{V}/title_and_description.txt'; s = open(p).read(); s = s.replace('CREDITLINE', 'News text: IBTimes UK and Futurism, shown for news reporting and comment. Photos via Wikimedia Commons, backgrounds removed: ' + ', '.join(f'{n} {w} ({l})' for a, n, w, l, u in CR) + '.'); open(p, 'w').write(s)
A = '../../assets/voice_parts/ai_astrologers'
d = {'name': 'ai_astrologers', 'format': 'short', 'video': '../../out/ai_astrologers/ai_astrologers_final.mp4',
     'voice': {'final': '../../assets/voice/ai_astrologers_charon.wav', 'raw': '../../out/ai_astrologers/voice_take.wav', 'speed': 1.15, 'takes': 1, 'lines_dir': A, 'qa': f'{A}/qa_voice.json', 'asr': '../../qa_audio/ai_astrologers_asr.json', 'asr_allow': {'రిపోర్ట్>రిపోర్టు': 'the same word as it is spoken'}},
     'music': {'stem': '../../out/ai_astrologers/music_ducked.wav'}, 'sfx': {'cues': [{'name': n, 't': round(c['cues'][k], 2)} for n, k in (('match_strike', 'match'), ('deep_hit', 'low'), ('belt_snap', 'snap'), ('soft_chime', 'chime'))]},
     'script': {'file': 'script.txt', 'facts': 'facts.txt', 'payoff_keywords': ['ఏఐ', 'జ్యోతిష్యం'], 'allow': []},
     'publish': {'file': 'title_and_description.txt', 'keywords': ['OpenAI', 'Astrologer', 'Sam Altman']}, 'shots': 'shots.json', 'images': [],
     'overrides': {'script_style': "Ramakanth wrote this Telugu script himself on 27 Dec 2026 and answered 'go' to the version with the accuracy fixes",
                   'style_map': "Ramakanth, 26 Dec 2026, on the look of these news Shorts (said on the 400 robots video): 'Make it serious. Use articles, news articles, all this stuff to get the serious vibe.' So the place line (Silicon Valley) sits on the real report that names Palo Alto"}}
json.dump(d, open(f'{V}/delivery.json', 'w'), ensure_ascii=False, indent=1)
for x in shots: print(x['id'], x['durationSec'], x['style'], x['line'][:80])
