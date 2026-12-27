"""Original score, five key sounds and the final mix for the Kalpasar Short. mix.py work_dir
Score: a steady plucked line in Dorian over bass, pad and a soft hand-drum pulse, made here from sine waves and noise. It drops out for "why did it stop?" and thins on "but".
Sounds, on key beats only: wall rising (stone rumble), the cost (low hit), the tide (water swell), the application stamp, the red NOT APPROVED (low hit)."""
import json, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
W = sys.argv[1]; J = json.load(open(f'{W}/lines.json')); L = [q['t0'] for q in J['L']] + [J['T']]; D = J['T']; SR = 48000; N = int(D * SR); rs = np.random.default_rng(4)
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
CH = [(38, (62, 65, 69, 72, 76)), (36, (60, 64, 67, 71, 76)), (43, (62, 67, 71, 74, 77)), (45, (60, 64, 69, 72, 76))]
LT = lambda i, k: J['L'][i]['ph'][k][0]
WD = lambda i, k: J['L'][i]['w'][k]
def drum(f0, d, a):
    t = np.arange(int(d * SR)) / SR; f = f0 * (1 + .9 * np.exp(-t * 55)); return a * (np.sin(2*np.pi*np.cumsum(f)/SR) + .18*np.sin(2*np.pi*np.cumsum(f*2.7)/SR)*np.exp(-t*30)) * np.exp(-t * 5.5 / d) * np.minimum(t / .002, 1)
bars = max(8, round(D / 2.28 / 4) * 4); bar = D / bars; e = bar / 8                      # whole loops, so the end runs back into the start
PAT = (0, 2, 4, 1, 3, 2, 4, 3)
for b in range(bars):
    t0 = b * bar; r, c = CH[b % 4]; thin = J['L'][8]['t0'] <= t0 + bar / 2 < J['L'][9]['t0']; put(M, t0, pad([m - 12 for m in c[:4]], bar), .13)
    for k in range(8):
        t = t0 + k * e
        if not thin and k in (0, 3, 4, 6): put(M, t, drum((78, 78, 128, 78)[(0, 3, 4, 6).index(k)] , .42, .30 if k in (0, 4) else .17), 1, .1)
        if not thin and k in (2, 5, 7): put(M, t + rs.normal(0, .002), drum(260, .12, .07), 1, -.25)
        if not thin or k % 4 == 0: put(M, t, bass(r, .5), .30 if k % 4 == 0 else .17)
        if not thin or k in (0, 3, 6): put(M, t + rs.normal(0, .003), mallet(c[PAT[(k + 3 * (b % 2)) % 8]] + (12 if k == 6 and b % 2 else 0)), (.15 if k % 3 else .21) * (.8 if thin else 1), (-.35, .35)[k % 2])
ir = rs.standard_normal((int(2.2 * SR), 2)) * np.exp(-np.arange(int(2.2 * SR)) / SR * 3)[:, None]; ir = flt(flt(ir, 250, 'high'), 5000, 'low'); ir /= np.sqrt((ir ** 2).sum(0))
wet = lambda B, a: B + a * np.stack([fftconvolve(B[:, c], ir[:, c])[:len(B)] for c in (0, 1)], 1)
M = wet(M, .35); tail = M[N:].copy(); M = M[:N]; M[:len(tail)] += tail; M = flt(flt(M, 40, 'high'), 9000, 'low')
def hit(a):
    t = np.arange(int(2.2 * SR)) / SR; f = 46 + 60 * np.exp(-t * 16); return a * (np.sin(2*np.pi*np.cumsum(f) / SR) * np.exp(-t * 2.6) + .25 * flt(rs.standard_normal(len(t)), 420, 'low') * np.exp(-t * 14)) * np.minimum(t / .003, 1)
def swell(d, lo, hi, a):                                                                 # water or stone: filtered noise that rises and falls
    n = int(d * SR); t = np.arange(n) / SR; x = flt(flt(rs.standard_normal(n), lo, 'high'), hi, 'low'); x /= np.abs(x).max(); return a * x * np.sin(np.pi * t / d) ** 1.5 * (1 + .3 * np.sin(2*np.pi*1.7*t))
CUES = [('stone_rise', LT(0, 2)), ('deep_hit', LT(3, 2)), ('water_swell', LT(6, 2)), ('stamp', WD(7, 20) - .03), ('deep_hit', LT(8, 1))]
put(X, CUES[0][1] - .05, swell(1.4, 50, 260, .30), 1); put(X, CUES[1][1], hit(.30), 1); put(X, CUES[2][1], swell(2.6, 300, 2400, .13), 1); put(X, CUES[4][1], hit(.24), 1)
t = np.arange(int(.3 * SR)) / SR; put(X, CUES[3][1], (np.sin(2*np.pi*120*t) * np.exp(-t * 30) + .5 * flt(rs.standard_normal(len(t)), 1800, 'low') * np.exp(-t * 55)) * np.minimum(t / .0015, 1), .24)
json.dump([{'name': n, 't': round(q, 2)} for n, q in CUES], open(f'{W}/cues_out.json', 'w'))
X = wet(X, .3)[:N]
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N) / SR, np.arange(len(v)) / sr, v); v = flt(v, 70, 'high'); v *= .125 / np.sqrt((v[np.abs(v) > .01] ** 2).mean())
en = np.sqrt(np.maximum(flt(v ** 2, 4, 'low'), 1e-9)); M *= (1 - .15 * np.clip(en / .07, 0, 1))[:, None]; sp = en > .03; tt = np.arange(N) / SR; gate = 1 - np.clip((tt - J['L'][5]['t0'] + .05) / .3, 0, 1) * (1 - np.clip((tt - LT(5, 1) + .1) / .4, 0, 1)); M *= gate[:, None]; sp = sp & (gate > .9)
M *= 10 ** (-16 / 20) * .125 / np.sqrt((M[sp] ** 2).mean())
sf.write(f'{W}/music_ducked.wav', M, SR); sf.write(f'{W}/sfx.wav', X, SR); sf.write(f'{W}/mix_raw.wav', (M + X + v[:, None]) * .8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
for a, b in zip(L, L[1:]): print(round(a, 1), 'music dB', round(20 * np.log10(np.sqrt((M[int(a*SR):int(b*SR)] ** 2).mean())), 1))
