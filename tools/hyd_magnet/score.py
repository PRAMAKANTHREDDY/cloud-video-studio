"""Original score, played on sampled acoustic instruments (FluidR3 GM soundfont, MIT licence). score.py work_dir
No drums, no electric guitar (Ramakanth, 27 Dec 2026). The story sets the music, every section starts on a spoken line:
  curious  lines 1-3  plucked strings, marimba, soft upright bass
  arrival  line 4     piano joins, warmer chords
  catch    lines 5-6  the pulse stops: one low cello note, slow high plucks, soft tremolo strings
  hope     lines 7-8  piano and full warm strings rise, last bar leads back to the first
Needs: apt install fluidsynth fluid-soundfont-gm ; pip install mido"""
import json, subprocess, sys
import mido, numpy as np
W = sys.argv[1]; J = json.load(open(f'{W}/lines.json')); L, T = J['L'], J['T']
SF = '/usr/share/sounds/sf2/FluidR3_GM.sf2'; TPS = 1000                    # one tick = 1 ms
rs = np.random.default_rng(11)
TR = {'pizz': (0, 45), 'marimba': (1, 12), 'bass': (2, 32), 'piano': (3, 0), 'strings': (4, 48), 'cello': (5, 42), 'trem': (6, 44), 'celesta': (7, 8)}
EV = []
def note(tr, t, m, d, v):
    c = TR[tr][0]; t = max(0, t + rs.normal(0, .004)); v = int(np.clip(v + rs.normal(0, 3), 8, 110)); EV.append((t, 1, c, m, v)); EV.append((t + d, 0, c, m, 0))
def bars(a, b, want=2.5): n = max(1, round((b - a) / want)); return [(a + i * (b - a) / n, (b - a) / n) for i in range(n)]
Dm9, Bb, F, C, Gm, Am = (50, (62, 65, 69, 72, 76)), (46, (62, 65, 70, 74, 77)), (41, (60, 65, 69, 72, 77)), (48, (60, 64, 67, 72, 76)), (43, (62, 67, 70, 74, 79)), (45, (60, 64, 69, 72, 76))
# curious: a question that keeps moving
for i, (t, d) in enumerate(bars(0, L[3])):
    r, c = (Dm9, Bb, Gm, Am)[i % 4]; e = d / 8; f = min(1, .72 + .05 * i)
    for k, x in enumerate((0, 2, 1, 3, 2, 4, 3, 1)):
        note('pizz', t + k * e, c[x], .3, (62 if k in (0, 3, 6) else 46) * f)
        if k in (0, 3, 6): note('marimba', t + k * e, c[(x + i) % 5] + 12, .6, 50 * f)
    note('bass', t, r, d * .55, 66 * f); note('bass', t + 5 * e, r + 7, d * .3, 50 * f)
    if i >= 2: [note('strings', t, m, d * 1.04, 30) for m in c[:3]]
# arrival: the same pattern opens into major
for i, (t, d) in enumerate(bars(L[3], L[4])):
    r, c = (F, C, Bb, C)[i % 4]; e = d / 8
    for k, x in enumerate((0, 2, 3, 4, 3, 2, 3, 1)):
        note('piano', t + k * e, c[x], e * 2.6, 56 if k % 4 == 0 else 42); (k % 2 == 0) and note('pizz', t + k * e, c[x], .3, 46)
    note('bass', t, r + (12 if r < 43 else 0), d * .8, 62); [note('strings', t, m, d * 1.05, 44) for m in c[1:4]]
# catch: the pulse is gone
t0, t1 = L[4], L[6]
note('cello', t0 + .1, 38, t1 - t0 - .5, 60); note('cello', t0 + .1, 45, t1 - t0 - .5, 40)
for i, (t, d) in enumerate(bars(t0, t1, 1.9)):
    note('celesta', t + .02, (74, 77, 76, 72, 70, 69)[i % 6], 1.6, 42); note('pizz', t + d / 2, (50, 53, 52, 48)[i % 4], .4, 40)
    if t > t0 + (t1 - t0) * .35: [note('trem', t, m, d * 1.05, 24 + i * 3) for m in (62, 65)]
# hope: everything returns, fuller
B = bars(L[6], T, 2.6)
for i, (t, d) in enumerate(B):
    last = i == len(B) - 1; r, c = Dm9 if last else (Bb, F, C, Am)[i % 4]; e = d / 8
    for k, x in enumerate((0, 2, 3, 4, 3, 4, 2, 3)):
        note('piano', t + k * e, c[x] + (12 if k == 5 else 0), e * 3, (64 if k % 4 == 0 else 48) - 12 * last); note('pizz', t + k * e, c[x], .3, 40)
        if k in (0, 3, 6): note('marimba', t + k * e, c[x] + 12, .6, 40)
    note('bass', t, r + (12 if r < 43 else 0), d * .85, 64); [note('strings', t, m, d * 1.05, 56 - 14 * last) for m in (c[0] - 12, *c[1:5])]
mid = mido.MidiFile(ticks_per_beat=TPS); tr = mido.MidiTrack(); mid.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=1000000))
PAN = dict(pizz=44, marimba=84, bass=64, piano=58, strings=70, cello=54, trem=76, celesta=90); REV = dict(bass=20, pizz=60, marimba=66)
for k, (c, p) in TR.items():
    tr.append(mido.Message('program_change', channel=c, program=p)); [tr.append(mido.Message('control_change', channel=c, control=a, value=b)) for a, b in ((10, PAN[k]), (91, REV.get(k, 74)), (93, 12), (7, 100))]
now = 0
for t, on, c, m, v in sorted(EV, key=lambda e: (e[0], e[1])):
    x = round(t * TPS); tr.append(mido.Message('note_on' if on else 'note_off', channel=c, note=int(m), velocity=v, time=max(0, x - now))); now = max(now, x)
mid.save(f'{W}/score.mid')
subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.7', '-r', '48000', '-F', f'{W}/score_raw.wav', '-o', 'synth.reverb.room-size=.62', '-o', 'synth.reverb.level=.55', '-o', 'synth.reverb.damp=.35', SF, f'{W}/score.mid'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/score_raw.wav', '-af', 'highpass=f=38,lowpass=f=9500', '-t', str(T), f'{W}/score.wav'], check=True)
