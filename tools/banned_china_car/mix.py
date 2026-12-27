"""Original score, the two key sounds and the final mix. mix.py work_dir
Score: light curious mallet notes over a soft bass and pad, made here from sine waves. It stops for the first half of the recall line and comes back on the free fix.
Sounds (work_dir/cues.json): "stamp" on BANNED, "door" when the door shuts, "low" at the recall."""
import json, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
W = sys.argv[1]; J = json.load(open(f'{W}/lines.json')); C = json.load(open(f'{W}/cues.json')); L = J['L'] + [J['T']]; D = J['T']; SR = 48000; N = int(D * SR); rs = np.random.default_rng(4)
flt = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output='sos'), x, axis=0); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
M = np.zeros((N + SR * 5, 2)); X = np.zeros((N + SR * 5, 2))
def put(B, t, y, a, pan=0.):
    i = max(0, int(t * SR)); n = min(len(y), len(B) - i); B[i:i+n] += y[:n, None] * a * np.array([1 - max(pan, 0), 1 + min(pan, 0)])
def mallet(m, d=1.6):
    t = np.arange(int(d * SR)) / SR; f = hz(m); y = np.sin(2*np.pi*f*t + .9*np.exp(-t*9)*np.sin(2*np.pi*f*3.98*t)) * np.exp(-t * 3.4) + .22 * np.sin(2*np.pi*2*f*t) * np.exp(-t * 6); return y * np.minimum(t / .004, 1)
def bass(m, d):
    t = np.arange(int(d * SR)) / SR; f = hz(m); y = np.sin(2*np.pi*f*t) + .35*np.sin(4*np.pi*f*t) + .12*np.sin(6*np.pi*f*t); return y * np.minimum(t / .008, 1) * np.exp(-t * 4.2)
def pad(ms, d):
    t = np.arange(int((d + 1.2) * SR)) / SR; e = np.minimum(t / .7, 1) * np.clip((d + 1.2 - t) / 1.2, 0, 1); return sum(np.sin(2*np.pi*hz(m)*q*t + k) * (.6 if q < 1.001 else .5) for k, m in enumerate(ms) for q in (1., 1.0035)) * e / len(ms)
CH = [(43, (62, 67, 71, 74, 78)), (40, (62, 64, 67, 71, 76)), (36, (60, 64, 67, 71, 74)), (38, (62, 66, 69, 72, 76))]
bars = max(8, round(D / 2.28 / 4) * 4); bar = D / bars; e = bar / 8                      # whole loops, so the end runs back into the start
PAT = (0, 2, 4, 1, 3, 2, 4, 3)
for b in range(bars):
    t0 = b * bar; r, c = CH[b % 4]; thin = L[6] <= t0 + bar / 2 < L[7]; put(M, t0, pad([m - 12 for m in c[:4]], bar), .13)
    for k in range(8):
        t = t0 + k * e
        if not thin or k % 4 == 0: put(M, t, bass(r, .5), .30 if k % 4 == 0 else .17)
        if not thin or k in (0, 3, 6): put(M, t + rs.normal(0, .003), mallet(c[PAT[(k + 3 * (b % 2)) % 8]] + (12 if k == 6 and b % 2 else 0)), (.15 if k % 3 else .21) * (.8 if thin else 1), (-.35, .35)[k % 2])
ir = rs.standard_normal((int(2.2 * SR), 2)) * np.exp(-np.arange(int(2.2 * SR)) / SR * 3)[:, None]; ir = flt(flt(ir, 250, 'high'), 5000, 'low'); ir /= np.sqrt((ir ** 2).sum(0))
wet = lambda B, a: B + a * np.stack([fftconvolve(B[:, c], ir[:, c])[:len(B)] for c in (0, 1)], 1)
M = wet(M, .35); tail = M[N:].copy(); M = M[:N]; M[:len(tail)] += tail; M = flt(flt(M, 40, 'high'), 9000, 'low')
t = np.arange(int(.6 * SR)) / SR                                                       # rubber stamp / soft car door: a low padded thud
th = lambda f0: (np.sin(2*np.pi*np.cumsum(f0 + 90 * np.exp(-t * 45)) / SR) * np.exp(-t * 13) + .4 * flt(rs.standard_normal(len(t)), 900, 'low') * np.exp(-t * 34)) * np.minimum(t / .002, 1)
put(X, C['stamp'], th(74), .30); put(X, C['door'], th(58), .30)
t = np.arange(int(2.2 * SR)) / SR; f = 46 + 60 * np.exp(-t * 16); hit = np.sin(2*np.pi*np.cumsum(f) / SR) * np.exp(-t * 2.6) + .25 * flt(rs.standard_normal(len(t)), 420, 'low') * np.exp(-t * 14); put(X, C['low'], hit * np.minimum(t / .003, 1), .30)
X = wet(X, .3)[:N]
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N) / SR, np.arange(len(v)) / sr, v); v = flt(v, 70, 'high'); v *= .125 / np.sqrt((v[np.abs(v) > .01] ** 2).mean())
en = np.sqrt(np.maximum(flt(v ** 2, 4, 'low'), 1e-9)); M *= (1 - .15 * np.clip(en / .07, 0, 1))[:, None]; sp = en > .03; tt = np.arange(N) / SR; gate = 1 - np.clip((tt - L[5] + .05) / .35, 0, 1) * (1 - np.clip((tt - C['back'] + .1) / .5, 0, 1)); M *= gate[:, None]; sp = sp & (gate > .9)
M *= 10 ** (-16 / 20) * .125 / np.sqrt((M[sp] ** 2).mean())
sf.write(f'{W}/music_ducked.wav', M, SR); sf.write(f'{W}/sfx.wav', X, SR); sf.write(f'{W}/mix_raw.wav', (M + X + v[:, None]) * .8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
for a, b in zip(L, L[1:]): print(round(a, 1), 'music dB', round(20 * np.log10(np.sqrt((M[int(a*SR):int(b*SR)] ** 2).mean())), 1))
