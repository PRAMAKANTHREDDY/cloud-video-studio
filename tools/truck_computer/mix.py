"""Original score, the garage sounds and the final mix. mix.py work_dir
Score: a low tense pulse, a dark pad and soft mallet notes, made here from sine waves. It stops dead at "ayyo" and returns with the engine.
Sounds (work_dir/cues.json): key turn, a dead click, key turn again, the engine start. Nothing on the subscribe strip."""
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
CH = [(38, (62, 65, 69, 74, 77)), (38, (62, 65, 69, 74, 76)), (34, (62, 65, 70, 74, 77)), (33, (61, 64, 69, 73, 76))]
bars = max(8, round(D / 2.28 / 4) * 4); bar = D / bars; e = bar / 8                      # whole loops, so the end runs back into the start
PAT = (0, 2, 3, 1, 4, 2, 3, 2)
for b in range(bars):
    t0 = b * bar; r, c = CH[b % 4]; thin = L[7] <= t0 + bar / 2 < L[8]; put(M, t0, pad([m - 12 for m in c[:4]], bar), .13)
    for k in range(8):
        t = t0 + k * e
        if not thin or k % 4 == 0: put(M, t, bass(r, .5), .30 if k % 4 == 0 else .17)
        if not thin or k in (0, 3, 6): put(M, t + rs.normal(0, .003), mallet(c[PAT[(k + 3 * (b % 2)) % 8]] + (12 if k == 6 and b % 2 else 0)), (.15 if k % 3 else .21) * (.8 if thin else 1), (-.35, .35)[k % 2])
ir = rs.standard_normal((int(2.2 * SR), 2)) * np.exp(-np.arange(int(2.2 * SR)) / SR * 3)[:, None]; ir = flt(flt(ir, 250, 'high'), 5000, 'low'); ir /= np.sqrt((ir ** 2).sum(0))
wet = lambda B, a: B + a * np.stack([fftconvolve(B[:, c], ir[:, c])[:len(B)] for c in (0, 1)], 1)
T_ = np.arange(len(M)) / SR; g0, g1 = C['stop'], C['start']; M *= np.where(T_ < g0, 1, np.where(T_ < g1, np.exp(-(T_ - g0) * 26), 1))[:, None]
M = wet(M, .35); tail = M[N:].copy(); M = M[:N]; M[:len(tail)] += tail; M = flt(flt(M, 40, 'high'), 9000, 'low')
def click(f, d, n=.05):                                                                  # small metal contact
    t = np.arange(int(n * SR)) / SR; return (np.sin(2*np.pi*f*t) + .6*np.sin(2*np.pi*f*2.71*t) + .8*flt(rs.standard_normal(len(t)), 2500, 'high')) * np.exp(-t * d)
for k in ('key', 'key2'): put(X, C[k] - .10, click(2600, 160), .07); put(X, C[k] - .03, click(1700, 130), .10); put(X, C[k] + .03, click(1150, 90, .08), .12)
put(X, C['fail'], click(420, 60, .12), .22); put(X, C['fail'] + .004, click(150, 34, .2), .24)          # the relay clicks, nothing turns
dur = 2.6; t = np.arange(int(dur * SR)) / SR; cr = .34                                                  # three cranks, then the engine catches and settles
crank = (np.sin(2*np.pi*88*t) + .5*np.sin(2*np.pi*176*t) + .5*flt(rs.standard_normal(len(t)), 900, 'low')) * (.35 + .65*np.abs(np.sin(np.pi*8.8*t))) * np.where(t < cr, 1, np.exp(-(t - cr) * 40))
q = np.maximum(t - cr, 0); hzf = 44 + 58*np.exp(-q*2.4)*np.minimum(q*9, 1); ph = 2*np.pi*np.cumsum(hzf) / SR
eng = (np.sin(ph) + .7*np.sin(ph*.5 + .4) + .45*np.sin(ph*2 + 1) + .25*np.sin(ph*3) + .5*flt(rs.standard_normal(len(t)), 700, 'low')*(1 + .6*np.sin(ph*.5))) * np.minimum(q*14, 1) * (.55 + .8*np.exp(-q*2.2)) * np.clip((dur - t) / 1.1, 0, 1)
put(X, C['start'] - cr, np.tanh(crank*.9)*.7 + np.tanh(eng*1.1), .17)
X = wet(X, .16)[:N]
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N) / SR, np.arange(len(v)) / sr, v); v = flt(v, 70, 'high'); v *= .125 / np.sqrt((v[np.abs(v) > .01] ** 2).mean())
en = np.sqrt(np.maximum(flt(v ** 2, 4, 'low'), 1e-9)); M *= (1 - .15 * np.clip(en / .07, 0, 1))[:, None]; sp = en > .03
M *= 10 ** (-16 / 20) * .125 / np.sqrt((M[sp] ** 2).mean())
sf.write(f'{W}/music_ducked.wav', M, SR); sf.write(f'{W}/sfx.wav', X, SR); sf.write(f'{W}/mix_raw.wav', (M + X + v[:, None]) * .8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
for a, b in zip(L, L[1:]): print(round(a, 1), 'music dB', round(20 * np.log10(np.sqrt((M[int(a*SR):int(b*SR)] ** 2).mean())), 1))
