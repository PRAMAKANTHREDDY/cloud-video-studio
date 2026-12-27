"""mix.py work_dir : voice + score.wav (score.py) + five small sounds, ducked. Needs voice.wav, score.wav, lines.json, cues.json.
Sounds (cues.json): snap = screws hit the magnet, buzz = the phone motor, low = the catch, tick = one magnet lights, warm = our own source lights."""
import json, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
W = sys.argv[1]; J = json.load(open(f'{W}/lines.json')); C = json.load(open(f'{W}/cues.json')); D = J['T']; L = J['L'] + [D]; SR = 48000; N = int(D * SR); rs = np.random.default_rng(4)
flt = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output='sos'), x, axis=0); X = np.zeros((N + SR * 4, 2)); T = lambda d: np.arange(int(d * SR)) / SR
def put(t, y, a, pan=0.): i = max(0, int(t * SR)); n = min(len(y), len(X) - i); X[i:i+n] += y[:n, None] * a * np.array([1 - max(pan, 0), 1 + min(pan, 0)])
def click(f, d=.09): t = T(d); return (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*2.76*t) + .3*np.sin(2*np.pi*f*5.4*t)) * np.exp(-t * 70) + .5 * flt(rs.standard_normal(len(t)), 2500, 'high') * np.exp(-t * 220)
def bell(f, d=1.8): t = T(d); return (np.sin(2*np.pi*f*t) * np.exp(-t*3) + .4*np.sin(2*np.pi*f*2*t) * np.exp(-t*4.5) + .15*np.sin(2*np.pi*f*4*t) * np.exp(-t*8)) * np.minimum(t / .004, 1)
t = T(.35); put(C['snap'], np.sin(2*np.pi*np.cumsum(70 + 90*np.exp(-t*40)) / SR) * np.exp(-t*16) * np.minimum(t/.002, 1), .22)     # soft body of the snap
for i in range(26): put(C['snap'] - .05 + abs(rs.normal(0, .07)), click(rs.uniform(1500, 3600)), .035 * rs.uniform(.4, 1), rs.uniform(-.6, .6))
t = T(1.0); buzz = np.tanh(2.2*np.sin(2*np.pi*158*t)) * (.72 + .28*np.sin(2*np.pi*24*t)) * np.clip(t/.03, 0, 1) * np.clip((1.0-t)/.06, 0, 1) * ((t < .42) | (t > .55)); put(C['buzz'], flt(buzz, 1400, 'low'), .05)
t = T(2.2); put(C['low'], (np.sin(2*np.pi*np.cumsum(44 + 50*np.exp(-t*16)) / SR) * np.exp(-t*2.4)) * np.minimum(t/.004, 1), .24)
put(C['tick'], bell(1318, 1.0), .05)
for k, f in enumerate((587.3, 880, 1174.7)): put(C['warm'] + k * .09, bell(f), .055, (-.3, 0, .3)[k])
ir = rs.standard_normal((int(1.4*SR), 2)) * np.exp(-T(1.4) * 4.5)[:, None]; ir = flt(flt(ir, 300, 'high'), 5000, 'low'); ir /= np.sqrt((ir**2).sum(0)); X = (X + .22 * np.stack([fftconvolve(X[:, c], ir[:, c])[:len(X)] for c in (0, 1)], 1))[:N]
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N) / SR, np.arange(len(v)) / sr, v); v = flt(v, 70, 'high'); v *= .125 / np.sqrt((v[np.abs(v) > .01] ** 2).mean())
M, _ = sf.read(f'{W}/score.wav'); M = np.pad(M, ((0, max(0, N - len(M))), (0, 0)))[:N]
en = np.sqrt(np.maximum(flt(v**2, 4, 'low'), 1e-9)); sp = en > .03
UNDER = (16, 15.5, 15, 14.5, 18, 17, 13.5, 13.5)                                       # dB under the voice, line by line: the story sets the level
gain = [10 ** (-u / 20) * .125 / np.sqrt((M[int(a*SR):int(b*SR)] ** 2).mean()) for u, a, b in zip(UNDER, L, L[1:])]
M *= np.interp(np.arange(N) / SR, [x for a, b in zip(L, L[1:]) for x in (a + .25, b - .25)], [q for q in gain for _ in (0, 1)])[:, None] * (1 + .3 * (1 - np.clip(en / .05, 0, 1)))[:, None]      # breathes up in the gaps
tt = np.arange(N) / SR; M *= (1 - .85 * np.exp(-((tt - L[4] - .45) / .4) ** 4))[:, None]                                                              # the room goes quiet on "kaani"
sf.write(f'{W}/music_ducked.wav', M, SR); sf.write(f'{W}/sfx.wav', X, SR); sf.write(f'{W}/mix_raw.wav', (M + X + v[:, None]) * .8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
db = lambda x: 20 * np.log10(np.sqrt((x**2).mean()) + 1e-9)
for a, b in zip(L, L[1:]): print(round(a, 1), 'music', round(db(M[int(a*SR):int(b*SR)]), 1), 'voice', round(db(v[int(a*SR):int(b*SR)]), 1))
