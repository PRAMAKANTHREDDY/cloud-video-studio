"""Original score, key sounds and voice for the AP quantum chip Short. mix.py work_dir [clip.wav]
Serious and sparse: low drone, felt-piano notes, a slow pulse; the bed drops out twice for silence. All synthesised here."""
import sys, json, subprocess, os
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
W = sys.argv[1]; CL = sys.argv[2] if len(sys.argv) > 2 else None
J = json.load(open(f'{W}/lines.json')); L = J['L']; SR = 48000; D = J['T']; N = int(round(D * SR)); rs = np.random.default_rng(9)
hz = lambda m: 440 * 2 ** ((m - 69) / 12); T = lambda d: np.arange(int(d * SR)) / SR
flt = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output='sos'), x)
lp = lambda x, f: flt(x, f, 'low'); hp = lambda x, f: flt(x, f, 'high')
def put(b, x, t, g=1, pan=0):
    i = int(t * SR); x = x[:max(0, N - i)]; b[i:i+len(x), 0] += x * g * (1 - max(0, pan)); b[i:i+len(x), 1] += x * g * (1 + min(0, pan))
def piano(m, d=3.2):
    t = T(d); f = hz(m); return sum(a * np.sin(2*np.pi*f*k*(1+.0004*k*k)*t) * np.exp(-t*(1.1+.9*k)) for k, a in ((1, 1), (2, .42), (3, .16), (4, .07))) * np.minimum(1, t/.008)
def pad(m, d):
    t = T(d); o = sum(((t*hz(m)*(1+c)) % 1)*2-1 for c in (-.005, 0, .006))/3; return lp(o, 620) * np.minimum(1, t/1.6) * np.minimum(1, (d-t)/1.6)
def pulse():
    t = T(.5); return np.sin(2*np.pi*(46*t+14*(1-np.exp(-t*26))/26)) * np.exp(-t*8)
CH = [(38, (53, 57, 62)), (34, (53, 58, 62)), (31, (50, 55, 58)), (33, (52, 57, 61))]   # Dm Bb Gm A
bar = 4.0; Pi, Pa, Lo, Pu = (np.zeros((N, 2)) for _ in range(4))
for b in range(int(D / bar) + 1):
    r, c = CH[b % 4]; t = b * bar
    for m, pn in zip(c, (-.4, 0, .4)): put(Pa, pad(m, bar + 1.6), t, .34, pn)
    put(Lo, pad(r - 12 + 12, bar + 1.6), t, .8); 
    for k, m in ((0, c[0] + 12), (1.5, c[2] + 12), (2.5, c[1] + 12)): put(Pi, piano(m), t + k, (.9, .55, .6)[int(k)], (-.25, .3, 0)[int(k)])
    for k in range(4): put(Pu, pulse(), t + k, .8 if k % 2 == 0 else .45)
def wet(x, g, s=2.6):
    ir = rs.standard_normal((int(s*SR), 2)) * np.exp(-T(s)*2.4)[:, None]; ir = np.stack([lp(hp(ir[:, i], 250), 4200) for i in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0))
    return x + g*np.stack([fftconvolve(x[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
def env(pts):
    x, y = zip(*pts); return np.interp(np.arange(N)/SR, x, y)[:, None]
c0, c1 = J['clip']; g = lambda i, p=0: L[i]['ph'][p][0]
q = L[9]['t1']                                     # the word "105"
full = env([(0, .9), (c0-.4, .9), (c0, .28), (c1, .28), (c1+.15, .0), (c1+.65, .0), (L[1]['t0']+.6, .8), (L[3]['t0'], 1), (L[8]['t1'], 1), (g(9), .55), (q-.1, .4), (q+.12, 0), (g(10, 1), 0), (g(10, 1)+1.5, .5), (g(11, 3), .4), (g(12), .75), (L[12]['t1'], 1), (D-1.2, .9), (D, .55)])
pul = env([(0, .6), (c0-.3, .6), (c0, 0), (L[2]['t0'], 0), (L[3]['t0'], .8), (L[8]['t1'], .8), (g(9), .3), (q, 0), (L[12]['t0'], 0), (L[12]['t1'], .7), (D, .5)])
M = (wet(Pi*.30, .55) + wet(Pa*.5, .35) + Lo*.34) * full + Pu*.42*pul; M *= .16/np.sqrt((M**2).mean())
def boom(f, d=2.4, k=2.0): t = T(d); return np.sin(2*np.pi*(f*t + f*1.4*(1-np.exp(-t*9))/9))*np.exp(-t*k)*np.minimum(1, t/.003)
def hit(): t = T(2.6); return .95*boom(41, 2.6, 1.8) + .22*lp(rs.standard_normal(len(t)), 1500)*np.exp(-t*8)
def crack(): t = T(.9); return .5*boom(52, .9, 5) + .5*lp(hp(rs.standard_normal(len(t)), 500), 5200)*np.exp(-t*26)
def paper(): t = T(.32); return .5*hp(lp(rs.standard_normal(len(t)), 5200), 700)*np.exp(-t*15)*np.minimum(1, t/.006)
def ping(): t = T(2.2); return .35*(np.sin(2*np.pi*587.3*t)+.4*np.sin(2*np.pi*880*t))*np.exp(-t*2.4)*np.minimum(1, t/.01)
cues = [(0.0, 'deep_hit', hit(), .55), (g(3, 1), 'crack', crack(), .6), (g(4), 'paper', paper(), .5), (g(9, 5), 'low_hit', hit(), .62), (g(11, 3), 'verdict_hit', hit(), .7), (g(12, 4), 'soft_chime', ping(), .55)]
X = np.zeros((N, 2)); [put(X, x, t, a) for t, _, x, a in cues]; X = wet(X, .14)
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N)/SR, np.arange(len(v))/sr, v); sf.write(f'{W}/v48.wav', v, SR)
v = hp(v, 70); v *= .125/np.sqrt((v[np.abs(v) > .01]**2).mean())
if CL:                                             # the speech clip sits at the same loudness as the narrator
    k, sr = sf.read(CL); k = k.mean(1) if k.ndim > 1 else k; k = np.interp(np.arange(int(len(k)/sr*SR))/SR, np.arange(len(k))/sr, k); k = hp(k, 110)
    k *= .118/np.sqrt((k[np.abs(k) > .01]**2).mean()); f = np.minimum(1, np.minimum(np.arange(len(k)), np.arange(len(k))[::-1])/(.06*SR)); k *= f; i = int(c0*SR); k = k[:int((c1-c0)*SR)]; v[i:i+len(k)] += k
e = np.sqrt(np.maximum(lp(v**2, 4), 1e-9)); M *= (1 - .45*np.clip(e/.07, 0, 1))[:, None]
sp = e > .03; M *= 10**(-16/20)*.125/np.sqrt((M[sp]**2).mean())
for n, x in (('music_ducked', M), ('sfx', X), ('voice_mix', np.stack([v, v], 1))): sf.write(f'{W}/{n}.wav', x, SR)
sf.write(f'{W}/mix_raw.wav', (M + X*.5 + v[:, None])*.8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
json.dump([{'t': round(c[0], 2), 'name': c[1]} for c in cues], open(f'{W}/cues.json', 'w')); print(json.load(open(f'{W}/cues.json')))
