"""mix.py work_dir : original score, four key sounds and the final mix for the AI astrologers Short.
Score: soft celesta figure in A minor over a warm pad, a low pulse and a light shaker, all made here from sine waves and noise. It stops for "is it official?" and comes back with Altman.
Sounds, on key beats only: match strike (fire energy), low hit ($10,000), belt snap (never been lower), soft chime (astrology apps win)."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
H = os.path.dirname(os.path.abspath(__file__)); W = sys.argv[1]; J = json.loads(subprocess.check_output(['node', f'{H}/shotlist.mjs'])); D = J['T']; C = J['cues']; SR = 48000; N = int(D * SR); rs = np.random.default_rng(9)
WD = lambda l, n: J['W'][l][n]
flt = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output='sos'), x, axis=0); hz = lambda m: 440 * 2 ** ((m - 69) / 12); tm = lambda d: np.arange(int(d * SR)) / SR
M = np.zeros((N + SR * 5, 2)); X = np.zeros((N + SR * 5, 2))
def put(B, t, y, a, pan=0.): i = max(0, int(t * SR)); n = min(len(y), len(B) - i); B[i:i+n] += y[:n, None] * a * np.array([1 - max(pan, 0), 1 + min(pan, 0)])
def bell(m, d=1.9): t = tm(d); f = hz(m); return (np.sin(2*np.pi*f*t + .5*np.exp(-t*7)*np.sin(2*np.pi*f*3*t)) * np.exp(-t*3) + .16*np.sin(2*np.pi*4*f*t)*np.exp(-t*8)) * np.minimum(t/.003, 1)
def bass(m, d): t = tm(d); f = hz(m); return (np.sin(2*np.pi*f*t) + .4*np.sin(4*np.pi*f*t) + .15*np.sin(6*np.pi*f*t)) * np.minimum(t/.01, 1) * np.exp(-t*3.4)
def pad(ms, d): t = tm(d + 1.2); e = np.minimum(t/.7, 1) * np.clip((d + 1.2 - t)/1.2, 0, 1); return sum((np.sin(2*np.pi*hz(m)*q*t + k) + .25*np.sin(4*np.pi*hz(m)*q*t)) * .5 for k, m in enumerate(ms) for q in (1., 1.004)) * e / len(ms)
CH = [(33, (57, 60, 64, 71)), (29, (57, 60, 65, 69)), (38, (57, 62, 65, 72)), (40, (56, 62, 64, 71))]
bars = round(D / 2.4 / 4) * 4; bar = D / bars; e = bar / 8; PAT = (0, 2, 3, 1, 2, 3, 1, 2)     # whole loops, so the end runs back into the start
for b in range(bars):
    t0 = b * bar; r, c = CH[b % 4]; put(M, t0, pad(c, bar), .16)
    for k in range(8):
        t = t0 + k * e
        put(M, t + rs.normal(0, .003), bell(c[PAT[(k + 2*(b % 2)) % 8]] + 12 + (12 if k == 5 and b % 2 else 0)), .13 if k % 4 else .19, (-.35, .35)[k % 2])
        if k in (0, 3, 6): put(M, t, bass(r + 12, .7), .26 if k == 0 else .16)
        if k % 2: q = tm(.07); put(M, t, flt(rs.standard_normal(len(q)), 5000, 'high') * np.exp(-q*70), .035, -.2)
ir = rs.standard_normal((int(2.4*SR), 2)) * np.exp(-np.arange(int(2.4*SR))/SR*2.8)[:, None]; ir = flt(flt(ir, 250, 'high'), 5000, 'low'); ir /= np.sqrt((ir**2).sum(0))
wet = lambda B, a: B + a * np.stack([fftconvolve(B[:, c], ir[:, c])[:len(B)] for c in (0, 1)], 1)
M = wet(M, .4); tail = M[N:].copy(); M = M[:N]; M[:len(tail)] += tail; M = flt(flt(M, 40, 'high'), 9000, 'low')
norm = lambda y: y / np.abs(y).max()
t = tm(1.1); n = rs.standard_normal(len(t)); match = norm(flt(flt(n, 1500, 'high'), 7500, 'low') * (np.minimum(t/.02, 1) * np.exp(-t*16) + .35*np.clip((t-.08)/.1, 0, 1)*np.exp(-(t-.08).clip(0)*4.5)) + .5*flt(n, 500, 'low') * np.clip((t-.08)/.12, 0, 1)*np.exp(-(t-.08).clip(0)*5))
t = tm(2.); f = 46 + 60*np.exp(-t*16); low = norm(np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*2.8) * np.minimum(t/.003, 1))
t = tm(.7); snap = norm(rs.standard_normal(len(t))*np.exp(-t*90) + .8*np.sin(2*np.pi*(170 - 90*np.clip(t*4, 0, 1))*t)*np.exp(-t*11)); chime = norm(sum(np.concatenate([np.zeros(int(i*.07*SR)), bell(m, 2.)])[:int(2*SR)] for i, m in enumerate((81, 84, 88))))
for y, a, k in ((match, .16, 'match'), (low, .27, 'low'), (snap, .22, 'snap'), (chime, .12, 'chime')): put(X, C[k] - .02, y, a)
X = wet(X, .25)[:N]
v, sr = sf.read(f'{W}/voice.wav'); v = v if v.ndim == 1 else v.mean(1); v = np.interp(np.arange(N)/SR, np.arange(len(v))/sr, v, right=0); v = flt(v, 70, 'high'); v *= .125 / np.sqrt((v[np.abs(v) > .01]**2).mean())
en = np.sqrt(np.maximum(flt(v**2, 4, 'low'), 1e-9)); M *= (1 - .15*np.clip(en/.07, 0, 1))[:, None]; tt = np.arange(N)/SR
gate = 1 - np.clip((tt - WD(5, 0) + .1)/.25, 0, 1) * (1 - np.clip((tt - WD(5, 9) + .1)/.4, 0, 1)); M *= gate[:, None]; sp = (en > .03) & (gate > .9)
M *= 10**(-16/20) * .125 / np.sqrt((M[sp]**2).mean())
sf.write(f'{W}/music_ducked.wav', M, SR); sf.write(f'{W}/mix_raw.wav', (M + X + v[:, None])*.8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True); print('mix ok', bars, 'bars')
