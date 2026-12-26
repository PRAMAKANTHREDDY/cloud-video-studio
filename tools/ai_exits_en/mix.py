"""Original piano score and final mix. mix.py work_dir piano_dir
Only piano: no drums, no guitar, no synth. A repeating "thinking" pattern whose top note stays still while the bass moves under it.
piano_dir: Salamander Grand Piano V3 notes (Alexander Holm, CC BY 3.0) as <Note><Octave>_<velocity>.wav, soft (4) and firmer (7) layers."""
import json, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
W, P = sys.argv[1:3]; GAIN = .8; J = json.load(open(f'{W}/lines.json')); L = J['L'] + [J['T']]; D = J['T']; SR = 48000; N = int(D * SR); rs = np.random.default_rng(16)
flt = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output='sos'), x, axis=0)
NM = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B']; cache = {}
def note(m, v):                                            # nearest recorded note (every 3 semitones), shifted by at most one semitone
    if (m, v) in cache: return cache[m, v]
    for s in (0, 1, -1):
        n = NM[(m + s) % 12]
        if n in ('C', 'Ds', 'Fs', 'A'): break
    x, _ = sf.read(f'{P}/{n}{(m+s)//12-1}_{v}.wav'); x = x[:SR*9]
    if s: r = 2 ** (-s / 12); x = np.stack([np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    i = int(np.argmax(np.abs(x).max(1) > .02 * np.abs(x).max())); cache[m, v] = x[max(0, i - 60):]; return cache[m, v]
M = np.zeros((N + SR * 4, 2))
def play(t, m, a, hold=2.2):                               # a = loudness 0..1; the damper falls after `hold` seconds
    t = max(0, t + rs.normal(0, .005)); x = note(m, 7 if a > .62 else 4) * a * rs.uniform(.92, 1.06); n = min(len(x), int((hold + .5) * SR)); x = x[:n].copy()
    r = int(.5 * SR); x[-r:] *= np.linspace(1, 0, r)[:, None] ** 2; i = int(t * SR); n = min(n, len(M) - i); M[i:i+n] += x[:n]
CH = {'Am': (33, 45, 57, 64, 71, 72), 'F': (29, 41, 57, 64, 69, 72), 'Dm': (26, 38, 57, 62, 65, 72), 'E': (28, 40, 56, 62, 64, 71), 'C': (24, 36, 55, 64, 67, 72), 'G': (31, 43, 55, 62, 67, 71), 'Fm': (29, 41, 56, 60, 63, 72)}
A, B, C_ = (2, 4, 3, 5, 2, 4, 3, 4), (2, 5, 3, 2, 5, 3, 2, 5), (3, 5, 3, 5, 3, 5, 3, 5)
def run(t0, t1, halves, chords, pat, a, bass=.6, mel=(), thin=lambda k: True, a1=None, up=0):
    """halves = number of 4-note groups that fill t0..t1; one chord per 2 groups; mel = {eighth: midi}"""
    e = (t1 - t0) / (halves * 4); mel = dict(mel); bass *= .42; a *= 1.35; a1 = a1 and a1 * 1.35    # the pattern leads, the bass only supports it
    for k in range(halves * 4):
        t = t0 + k * e; c = CH[chords[(k // 8) % len(chords)]]; g = a if a1 is None else a + (a1 - a) * k / (halves * 4); left = 8 - k % 8
        if k % 8 == 0: play(t, c[1], bass, left * e); play(t, c[0], bass * .8, left * e)
        if k % 8 == 5 and bass > .21: play(t, c[1] + 7 if c[1] + 7 in (52, 48, 45, 47, 43, 50) else c[1], bass * .5, left * e)
        if thin(k): play(t, c[pat[k % 8]], g * (1.25 if k % 8 in (0, 3, 6) else .85), max(left * e, .5))
        if thin(k) and up: play(t, c[pat[k % 8]] + 12, g * up * (1.25 if k % 8 in (0, 3, 6) else .9), 1.2)
        if k in mel: play(t, mel[k], g * 1.45, 2.4)
s = L; s[0] = 0
# Ramakanth, 26 Dec: loop the first 10 seconds for the whole video, 20 % quieter; then "in the video the BGM is very slow".
# The file ran at the same speed, but the voice (same 100-700 Hz band) hid the quick notes and left only the slow bass.
# So: lighter bass, the quick notes doubled one octave up where the voice is weak, and a quicker pulse. 9 loops of 4 chords filled the 68 s Telugu cut; 8 fill this one (about 7 % quicker).
run(0, D, 64, ['Am', 'F', 'Dm', 'E'], A, .47, .40, up=1.5)
ir = rs.standard_normal((int(2.6 * SR), 2)) * np.exp(-np.arange(int(2.6 * SR)) / SR * 2.6)[:, None]; ir = flt(flt(ir, 220, 'high'), 4200, 'low'); ir /= np.sqrt((ir ** 2).sum(0))
M = M + .30 * np.stack([fftconvolve(M[:, c], ir[:, c])[:len(M)] for c in (0, 1)], 1); tail = M[N:]; M = M[:N]; M[:len(tail)] += tail
M = flt(flt(M, 45, 'high'), 10000, 'low'); sf.write(f'{W}/music_solo.wav', M * .5 / np.abs(M).max(), SR)
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N) / SR, np.arange(len(v)) / sr, v); v = flt(v, 70, 'high'); v *= .125 / np.sqrt((v[np.abs(v) > .01] ** 2).mean())
e = np.sqrt(np.maximum(flt(v ** 2, 4, 'low'), 1e-9)); M *= (1 - .12 * np.clip(e / .07, 0, 1))[:, None]; sp = e > .03
M *= 10 ** (-14.5 / 20) * GAIN * .125 / np.sqrt((M[sp] ** 2).mean())
sf.write(f'{W}/music_ducked.wav', M, SR); sf.write(f'{W}/voice_mix.wav', np.stack([v, v], 1), SR); sf.write(f'{W}/mix_raw.wav', (M + v[:, None]) * .8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
for a, b in zip(s, s[1:]): print(round(a, 1), 'music dB', round(20 * np.log10(np.sqrt((M[int(a*SR):int(b*SR)] ** 2).mean())), 1))
