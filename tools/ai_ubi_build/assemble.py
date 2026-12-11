"""Build timing.json (shot cuts + subtitle pages from the real Charon voice) and the final audio mix."""
import json, subprocess, sys
VO = sys.argv[1]  # folder with seg_XX.wav + segments.json
segs = json.load(open(f'{VO}/segments.json'))
DISP = [
 "AI వల్ల మీ ఉద్యోగం పోతే…", "గవర్నమెంటే మీకు నెల నెలా జీతం ఇస్తుందట!", "ఇది నేను కాదు, ఎలాన్ మస్క్ అంటున్నాడు.",
 "IMF ప్రకారం, ప్రపంచంలో దాదాపు 40 శాతం ఉద్యోగాల మీద AI ప్రభావం పడనుంది.", "కానీ ఒక్క నిమిషం ఆలోచించండి…",
 "ప్రభుత్వాలు నడిచేదే మనం కట్టే ట్యాక్సులతో.", "మరి ఉద్యోగాలే లేకపోతే, ప్రభుత్వానికి ఆ డబ్బులు ఎక్కడి నుంచి వస్తాయి?",
 "దీనికి మస్క్ దగ్గర ఒక జవాబు ఉంది — యూనివర్సల్ బేసిక్ ఇన్కమ్, అంటే UBI.",
 "దీని ప్రకారం, ప్రతి మనిషి బ్యాంక్ అకౌంట్లో గవర్నమెంటే నెల నెలా కొంత డబ్బు వేస్తుంది.",
 "రోబోట్లు, AI అన్ని పనులు చేస్తే… మనిషికి పని చేయడం అనేది జస్ట్ ఒక ఆప్షన్ అయిపోతుందట.",
 "అమెరికాకు ఇది వర్కౌట్ అవ్వచ్చు. ఎందుకంటే పెద్ద AI కంపెనీలన్నీ అక్కడే ఉన్నాయి.",
 "వాటి లాభాలు, ట్యాక్సులు అన్నీ అమెరికా గవర్నమెంట్కే వెళ్తాయి.", "కానీ ఇక్కడే అసలు ట్విస్ట్!",
 "మన ఇండియాలో ఉద్యోగాలు AI లాగేసుకుంటే, ఆ కంపెనీలు ట్యాక్స్ కట్టేది అమెరికాలో.",
 "మరి మన గవర్నమెంట్, 140 కోట్ల మందికి UBI డబ్బులు ఎక్కడి నుంచి తెస్తుంది?",
 "ఇండియాలో UBI నిజంగా సాధ్యమా? YES or NO, కింద కామెంట్ చేయండి!"]
GAP, TWIST_GAP, LEAD = 0.12, 0.45, 0.05
starts = []; t = LEAD
for i, s in enumerate(segs):
    if i == 12: t += TWIST_GAP - GAP
    starts.append(t); t += s['dur'] + GAP
END = t + 0.5
# shot boundaries: segment -> shot(s); cut lands 0.06 s before each voice line
seg_shots = {3: 2}  # segment 3 covers shots 4+5
cuts = []
for i in range(len(segs)):
    st = max(0, starts[i] - (0.06 if i else LEAD))
    if i == 12: st = starts[i] - TWIST_GAP  # black + silence before the twist line
    cuts.append(st)
    if i == 3: cuts.append(starts[i] + segs[i]['dur'] * 0.42)
cuts.append(END)
shots = [[round(cuts[k], 3), round(cuts[k + 1], 3)] for k in range(len(cuts) - 1)]
assert len(shots) == 17, len(shots)
# subtitle pages: <=4 words, timed by character share, min 0.9 s (merge if shorter)
subs = []
for i, s in enumerate(segs):
    words = DISP[i].split(); pages = []
    k = 0
    while k < len(words):
        pages.append(' '.join(words[k:k + 4] if len(words) - k != 5 else words[k:k + 3])); k += 4 if len(words) - k != 5 else 3
    tot = sum(len(p) for p in pages); a = starts[i]
    for p in pages:
        d = s['dur'] * len(p) / tot
        subs.append([round(a, 3), round(a + d, 3), p]); a += d
    subs[-1][1] = round(subs[-1][1] + GAP, 3)
json.dump({'shots': shots, 'subs': subs, 'end': round(END, 3), 'starts': starts}, open('timing.json', 'w'), ensure_ascii=False, indent=0)
print('END', round(END, 2)); print('shots', shots)

# ---------- audio mix ----------
S = lambda k: shots[k][0]
cues = []  # (file, time, gain_db)
def c(f, tt, g=0): cues.append((f, max(0, tt), g))
for k in range(1, 17):
    if k not in (13,): c('whoosh', S(k) - 0.12, -8)
c('impact', 0.0, -4); c('impact', S(0) + 0.6, -2)
c('ding', S(1) + 0.18, -6); c('chaching', S(1) + 0.55, -8)
c('impact', S(4) + 1.1, -6)
c('scratch', S(5), -4)
c('chaching', S(6) + 0.5, -9)
c('impact', S(7) + 0.6, -5)
c('pop', S(8) + 0.45, -4)
for j in range(6): c('click', S(8) + 0.65 + j * 0.117, -10)
for j in range(4): c('ding', S(9) + j * 0.35, -12 - j)
c('chaching', S(9) + 1.4, -9)
for j in range(4): c('pop', S(11) + 0.3 + j * 0.4, -5)
c('chaching', S(12) + 0.6, -8)
c('riser', S(13) - 1.2, -10)
c('shatter', S(13) + 0.35, -3); c('bassdrop', S(13) + 0.35, -1)
c('whoosh', S(14) + 0.6, -6); c('whoosh', S(14) + 1.6, -6); c('chaching', S(14) + 2.7, -8)
c('impact', S(15), -6); c('impact', S(15) + 1.3, -3)
c('pop', S(16), -5); c('pop', S(16) + 0.15, -5)
# punch-line pops: (shot, first pop in shot-local time, step, count)
for sh, p0, stp, n in [(0, -0.2, .2, 3), (1, 0.5, .25, 2), (3, 0.6, .15, 3), (7, 0.9, .14, 5), (9, -0.1, .18, 5), (10, 0.3, .2, 3), (11, -0.1, .15, 5), (12, 0.0, .15, 4), (14, -0.15, .18, 4), (15, 1.9, .15, 4)]:
    for j in range(n): c('pop', S(sh) + p0 + j * stp, -14)

inputs = []; filt = []; lbl = []
for i, s in enumerate(segs):
    inputs += ['-i', f"{VO}/{s['file']}"]
    filt.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={int(starts[i]*1000)}|{int(starts[i]*1000)}[v{i}]"); lbl.append(f'[v{i}]')
n = len(segs)
filt.append(''.join(lbl) + f"amix=inputs={n}:normalize=0,apad=whole_dur={END}[voice]")
filt.append("[voice]asplit=2[vo][sc]")
inputs += ['-i', 'sfx/music.wav']
tw0, tw1 = S(13), S(13) + 0.35
filt.append(f"[{n}:a]atrim=0:{END},volume=-17dB,volume='if(between(t,{tw0-0.05},{tw1+0.6}),0,1)':eval=frame,afade=t=out:st={END-1.2}:d=1.2[mus]")
filt.append("[mus][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[musd]")
sl = []
for j, (f, tt, g) in enumerate(cues):
    inputs += ['-i', f'sfx/{f}.wav']; ii = n + 1 + j
    filt.append(f"[{ii}:a]volume={g}dB,adelay={int(tt*1000)}|{int(tt*1000)}[s{j}]"); sl.append(f'[s{j}]')
filt.append(''.join(sl) + f"amix=inputs={len(sl)}:normalize=0,volume=-3dB[sfx]")
filt.append(f"[vo][musd][sfx]amix=inputs=3:normalize=0,atrim=0:{END},loudnorm=I=-14:TP=-1.5:LRA=9[out]")
cmd = ['ffmpeg', '-y', '-loglevel', 'error'] + inputs + ['-filter_complex', ';'.join(filt), '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', 'mix.wav']
subprocess.run(cmd, check=True)
print('mix.wav done')
