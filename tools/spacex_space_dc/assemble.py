"""SpaceX space DC Short: timing.json from the real Charon voice (24 segments = 24 shots) + final audio mix."""
import json, subprocess, sys
VO = sys.argv[1]
segs = sorted(json.load(open(f'{VO}/segments.json')), key=lambda s: s['i'])
assert len(segs) == 24, len(segs)
DISP = ["భూమి మీద కరెంటు, నీళ్లు సరిపోవట్లేదని…",
 "ఎలాన్ మస్క్ ఏకంగా స్పేస్లోనే AI డేటా సెంటర్ కట్టేస్తున్నాడు!",
 "అదీ ఒకటో రెండో కాదు — ఏకంగా 10 లక్షల శాటిలైట్లతో!",
 "ఇప్పుడు ఆకాశంలో ఉన్న మొత్తం శాటిలైట్లకంటే దాదాపు 100 రెట్లు!",
 "దీనికి అమెరికా గవర్నమెంట్ కూడా గ్రీన్ సిగ్నల్ ఇచ్చేసింది.",
 "అసలు స్పేస్కి ఎందుకు వెళ్లాలి అనుకుంటున్నారా?",
 "మనం వాడే ChatGPT లాంటి AI నడవాలంటే,",
 "లక్షల కంప్యూటర్ చిప్స్ 24 గంటలూ ఆగకుండా పనిచేయాలి.",
 "వాటికి పెద్ద పెద్ద నగరాలకు సరిపడా కరెంటు కావాలి…",
 "ఆ చిప్స్ వేడెక్కకుండా కూల్ చేయడానికి కోట్ల లీటర్ల నీళ్లు కావాలి.",
 "ఇంత లోడ్ని భూమి మీద మన పవర్ గ్రిడ్స్ తట్టుకోలేకపోతున్నాయి!",
 "అందుకే SpaceX ఒక క్రేజీ ప్లాన్ వేసింది.",
 "భూమికి వందల కిలోమీటర్ల ఎత్తులో,",
 "ఏకంగా 10 లక్షల AI శాటిలైట్లను లాంచ్ చేయబోతోంది.",
 "అక్కడ 24 గంటలూ ఎండ ఉంటుంది కాబట్టి ఫ్రీగా సోలార్ పవర్ దొరుకుతుంది…",
 "పైగా భూమిలా చుక్క నీళ్లు కూడా వాడకుండా, స్పేస్లోనే ఆ చిప్స్ కూల్ అయిపోతాయి!",
 "కానీ ఇక్కడే ఒక పెద్ద డేంజర్ ఉంది!",
 "ఇప్పటికే భూమి చుట్టూ వేల శాటిలైట్లు తిరుగుతున్నాయి.",
 "ఇప్పుడు ఇంకో 10 లక్షలు పంపితే…",
 "స్పేస్లోనే ఒక పెద్ద ట్రాఫిక్ జామ్ అయిపోయి,",
 "భవిష్యత్తులో రాకెట్లు ఎగరేయడమే ప్రమాదంగా మారొచ్చని",
 "సైంటిస్టులు వార్నింగ్ ఇస్తున్నారు!",
 "మరి మస్క్ ప్లాన్… మాస్టర్ స్ట్రోకా? డేంజరా?",
 "కామెంట్ చేయండి 👇"]
GAP, TWIST_GAP, LEAD = 0.06, 0.30, 0.05
TW = 16
starts = []; t = LEAD
for i, s in enumerate(segs):
    if i == TW: t += TWIST_GAP - GAP
    starts.append(t); t += s['dur'] + GAP
END = t + 0.9  # CTA hold + loop dive
cuts = [0.0] + [starts[i] - (TWIST_GAP if i == TW else 0.06) for i in range(1, 24)] + [END]
shots = [[round(cuts[k], 3), round(cuts[k + 1], 3)] for k in range(24)]
subs = []
for i, s in enumerate(segs):
    w = DISP[i].split(); pages = []; k = 0
    while k < len(w):
        n = 3 if len(w) - k == 5 else 4; pages.append(' '.join(w[k:k + n])); k += n
    # avoid pages shorter than ~0.8 s: merge into previous
    tot = sum(len(p) for p in pages); a = starts[i]; out = []
    for p in pages:
        d = s['dur'] * len(p) / tot
        if out and d < 0.8 and len(out[-1][2].split()) + len(p.split()) <= 5: out[-1][1] = round(a + d, 3); out[-1][2] += ' ' + p
        else: out.append([round(a, 3), round(a + d, 3), p])
        a += d
    out[-1][1] = round(out[-1][1] + GAP, 3); subs += out
subs[-1][1] = round(END - 0.5, 3)
json.dump({'shots': shots, 'subs': subs, 'end': round(END, 3), 'starts': starts}, open('timing.json', 'w'), ensure_ascii=False, indent=0)
print('END', round(END, 2)); print([round(b - a, 2) for a, b in shots])

# ---------- audio mix ----------
S = lambda k: shots[k][0]
D = lambda k: shots[k][1] - shots[k][0]
PREV = [2.3, 2.4, 2.1, 2.9, 2.2, 2.0, 2.6, 2.8, 2.9, 3.4, 2.8, 2.0, 2.6, 2.7, 2.8, 2.9, 1.4, 2.6, 2.0, 2.2, 2.9, 2.1, 2.1, 1.9]
L = lambda k, lt: S(k) + lt * D(k) / PREV[k]  # preview-local time -> final time
cues = []
def c(f, tt, g=0): cues.append((f, max(0, tt), g))
for k in range(1, 24):
    if k != TW: c('whoosh', S(k) - 0.1, -9)
c('impact', 0.0, -3); c('crackle', L(0, .5), -10)                    # hook
c('impact', L(1, .1), -6); c('pop', L(1, .4), -8)                       # Musk swing + SPACE
for j in range(12): c('tick', L(2, .2 + j * .12), -14)                 # counter
c('impact', L(2, 1.7), -6)
c('ding', L(3, .2), -8); c('impact', L(3, 1.95), -3)                   # 100X
c('stamp', L(4, .97), -1)                                              # APPROVED
c('riser', L(5, 0) - .2, -12)
for j in range(8): c('click', L(6, .1 + j * .08), -12)                 # typing
c('whoosh', L(6, 1.9), -5)
c('pop', L(7, 1.9), -8)
c('crackle', L(8, 1.2), -12)
c('impact', L(9, .15), -8); c('pop', L(9, 1.6), -10)
c('crackle', L(10, .7), -4); c('alarm', L(10, 1.3), -14); c('impact', L(10, 1.35), -4)
for j in range(4): c('click', L(11, .1 + j * .1), -12)
for j in range(10): c('tick', L(12, .2 + j * .18), -15)
c('impact', L(13, 0), -5); c('whoosh', L(13, 1.0), -6)
c('ding', L(14, .3), -10)
c('pop', L(15, .3), -8)
c('bassdrop', S(TW) + .05, 0); c('impact', S(TW) + .05, -2); c('alarm', S(TW) + .1, -10)
c('pop', L(17, 1.2), -10)
for j in range(10): c('tick', L(18, .1 + j * .14), -15)
c('alarm', L(19, .2), -16); c('impact', L(19, .95), 0); c('shatter', L(19, .95), -4)
c('crackle', L(20, .6), -12); c('impact', L(20, 1.55), -5)
c('stamp', L(21, .2), -8); c('stamp', L(21, .9), -8)
c('whoosh', L(22, 0), -6); c('pop', L(22, .9), -6); c('pop', L(22, 1.45), -6)
c('pop', L(23, .1), -6); c('pop', L(23, .25), -6); c('riser', END - 1.3, -10)
# punch-line word pops (shot, preview t0, step, n)
for sh, p0, stp, n in [(0, 0, .12, 2), (0, 1.05, .12, 2), (1, 1.1, .1, 3), (4, 1.0, .12, 3), (6, 1.2, .1, 3), (8, 1.15, .12, 3), (8, 1.5, .12, 3), (10, 1.3, .12, 2), (11, .9, .1, 3), (13, .1, .12, 2), (13, .35, .12, 2), (14, .2, .12, 2), (14, 1.4, .12, 3), (15, .15, .12, 2), (17, .1, .12, 1), (17, .4, .1, 3), (19, .9, .1, 3), (20, .15, .12, 1), (20, 1.5, .12, 2), (21, .05, .1, 3)]:
    for j in range(n): c('pop', L(sh, p0 + j * stp), -15)

inputs = []; filt = []; lbl = []
for i, s in enumerate(segs):
    inputs += ['-i', f"{VO}/{s['file']}"]
    filt.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={int(starts[i]*1000)}|{int(starts[i]*1000)}[v{i}]"); lbl.append(f'[v{i}]')
n = len(segs)
filt.append(''.join(lbl) + f"amix=inputs={n}:normalize=0,apad=whole_dur={END}[voice]")
filt.append("[voice]asplit=2[vo][sc]")
inputs += ['-i', 'sfx/music.wav', '-i', 'sfx/drone.wav']
tw0 = S(TW)
filt.append(f"[{n}:a]atrim=0:{END},volume=-19dB,volume='if(between(t,{tw0-0.05},{tw0+0.5}),0,1)':eval=frame,afade=t=out:st={END-1.2}:d=1.2[mus0]")
filt.append(f"[{n+1}:a]atrim=0:{END},volume=-20dB,afade=t=out:st={END-1.0}:d=1.0[dr]")
filt.append("[mus0][dr]amix=inputs=2:normalize=0[mus]")
filt.append("[mus][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[musd]")
sl = []
for j, (f, tt, g) in enumerate(cues):
    inputs += ['-i', f'sfx/{f}.wav']; ii = n + 2 + j
    filt.append(f"[{ii}:a]volume={g}dB,adelay={int(tt*1000)}|{int(tt*1000)}[s{j}]"); sl.append(f'[s{j}]')
filt.append(''.join(sl) + f"amix=inputs={len(sl)}:normalize=0,volume=-3dB[sfx]")
filt.append(f"[vo][musd][sfx]amix=inputs=3:normalize=0,atrim=0:{END},loudnorm=I=-14:TP=-1.5:LRA=9[out]")
cmd = ['ffmpeg', '-y', '-loglevel', 'error'] + inputs + ['-filter_complex', ';'.join(filt), '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', 'mix.wav']
subprocess.run(cmd, check=True)
print('mix.wav done')
