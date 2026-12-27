"""Original score, three key sounds and the final mix. mix.py work_dir
Score: plucked strings and soft mallets, playful, made here from sine waves. It stops when the owner gives up and comes back when Taters goes crazy.
Sounds: a short laser zap, the studio light switching off, a bell at 101 seconds."""
import json, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
W = sys.argv[1]; D = json.load(open(f'{W}/lines.json'))['T']; C = json.load(open(f'{W}/cues.json')); SR = 48000; N = int(D * SR); rs = np.random.default_rng(9)
STOP, BACK = 15.7, 16.9
flt = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output='sos'), x, axis=0); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
M = np.zeros((N + SR * 4, 2)); X = np.zeros((N + SR * 4, 2))
def put(B, t, y, a, pan=0.):
    i = max(0, int(t * SR)); n = min(len(y), len(B) - i); B[i:i+n] += y[:n, None] * a * np.array([1 - max(pan, 0), 1 + min(pan, 0)])
def pluck(m, d=.7):
    t = np.arange(int(d * SR)) / SR; f = hz(m); y = sum(np.sin(2*np.pi*f*k*t) * np.exp(-t * (6 + 3.2 * k)) / k ** 1.25 for k in range(1, 8)); return y * np.minimum(t / .003, 1)
def mallet(m, d=1.1):
    t = np.arange(int(d * SR)) / SR; f = hz(m); return (np.sin(2*np.pi*f*t) * np.exp(-t * 5) + .3 * np.sin(2*np.pi*f*3.97*t) * np.exp(-t * 16)) * np.minimum(t / .003, 1)
def shaker(d=.07):
    t = np.arange(int(d * SR)) / SR; return flt(rs.standard_normal(len(t)), 6000, 'high') * np.exp(-t * 60)
CH = [(48, (60, 64, 67, 72)), (45, (57, 60, 64, 69)), (41, (57, 60, 65, 69)), (43, (59, 62, 67, 71))]
TUNE = [[76, None, 79, None, 84, None, 79, 76], [72, None, 76, None, 81, None, 76, None], [77, None, 81, None, 84, 81, None, 77], [74, None, 79, None, 83, None, 86, None]]
bars = max(8, round(D / 1.9 / 4) * 4); bar = D / bars; e = bar / 8                       # whole loops, so the end runs back into the start
for b in range(bars):
    t0 = b * bar; r, c = CH[b % 4]
    for k in range(8):
        t = t0 + k * e
        if STOP <= t < BACK: continue
        fast = t > 19.6
        if k in (0, 4): put(M, t, pluck(r - 12 * (k == 0), .9), .42)
        if k % 2: [put(M, t, pluck(n, .35), .13, (-.3, .3)[j % 2]) for j, n in enumerate(c[1:])]
        n = TUNE[b % 4][k]
        if n and (b % 8 >= 2 or fast): put(M, t + rs.normal(0, .003), mallet(n), .17, .25 if k % 4 else -.25)
        if fast: put(M, t, shaker(), .05 if k % 2 else .025, .4)
ir = rs.standard_normal((int(1.1 * SR), 2)) * np.exp(-np.arange(int(1.1 * SR)) / SR * 6)[:, None]; ir = flt(flt(ir, 300, 'high'), 6000, 'low'); ir /= np.sqrt((ir ** 2).sum(0))
wet = lambda B, a: B + a * np.stack([fftconvolve(B[:, c], ir[:, c])[:len(B)] for c in (0, 1)], 1)
M = wet(M, .25); tail = M[N:].copy(); M = M[:N]; M[:len(tail)] += tail; M = flt(flt(M, 45, 'high'), 10000, 'low')
t = np.arange(int(.42 * SR)) / SR; f = 380 + 2100 * np.exp(-t * 11); zap = (np.sin(2*np.pi*np.cumsum(f)/SR) + .35 * np.sin(4*np.pi*np.cumsum(f)/SR)) * np.exp(-t * 8) * np.minimum(t / .004, 1); put(X, C['zap'], zap, .13)
t = np.arange(int(.3 * SR)) / SR; clk = (np.sin(2*np.pi*150*t) * np.exp(-t * 28) + .6 * flt(rs.standard_normal(len(t)), 2200, 'low') * np.exp(-t * 110)) * np.minimum(t / .001, 1); put(X, C['off'], clk, .42); put(X, C['off'] + .07, clk, .18)
t = np.arange(int(1.8 * SR)) / SR; bell = sum(a * np.sin(2*np.pi*1046.5*q*t) * np.exp(-t * d) for q, a, d in ((1, 1, 3), (2.0, .5, 4.5), (3.01, .3, 7), (4.2, .15, 10))) * np.minimum(t / .002, 1); put(X, C['bell'], bell, .09)
X = wet(X, .2)[:N]
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N) / SR, np.arange(len(v)) / sr, v); v = flt(v, 70, 'high'); v *= .125 / np.sqrt((v[np.abs(v) > .01] ** 2).mean())
en = np.sqrt(np.maximum(flt(v ** 2, 4, 'low'), 1e-9)); M *= (1 - .15 * np.clip(en / .07, 0, 1))[:, None]; tt = np.arange(N) / SR; sp = (en > .03) & ((tt < STOP) | (tt > BACK + .3))
g = 1 - np.clip((tt - STOP) / .12, 0, 1) * (1 - np.clip((tt - BACK + .02) / .02, 0, 1)); M *= g[:, None]
M *= 10 ** (-15.5 / 20) * .125 / np.sqrt((M[sp] ** 2).mean())
sf.write(f'{W}/music_ducked.wav', M, SR); sf.write(f'{W}/sfx.wav', X, SR); sf.write(f'{W}/mix_raw.wav', (M + X + v[:, None]) * .8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
