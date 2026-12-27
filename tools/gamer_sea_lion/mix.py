"""Original score, key sounds and voice for the gamer sea lion Short. mix.py work_dir
Light plucked strings and marimba, a sly bass, softer under the quote and the nap. Everything is synthesised here."""
import sys, json, subprocess
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
W = sys.argv[1]
J = json.load(open(f'{W}/lines.json')); L = J['L']; SR = 48000; D = J['T']; N = int(round(D * SR)); rs = np.random.default_rng(4)
hz = lambda m: 440 * 2 ** ((m - 69) / 12); T = lambda d: np.arange(int(d * SR)) / SR
flt = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output='sos'), x)
lp = lambda x, f: flt(x, f, 'low'); hp = lambda x, f: flt(x, f, 'high')
def put(b, x, t, g=1, pan=0):
    i = int(t * SR); x = x[:max(0, N - i)]; b[i:i+len(x), 0] += x * g * (1 - max(0, pan)); b[i:i+len(x), 1] += x * g * (1 + min(0, pan))
def pizz(m, d=.5): t = T(d); f = hz(m); return sum(np.sin(2*np.pi*f*k*t) * np.exp(-t*(7+5*k)) / k**1.1 for k in range(1, 7)) * np.minimum(1, t/.003)
def mar(m, d=.7): t = T(d); f = hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*7) + .28*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*22)) * np.minimum(1, t/.002)
def bass(m, d=.32): t = T(d); f = hz(m); return lp(np.tanh(1.5*sum(np.sin(2*np.pi*f*k*t)/k for k in range(1, 6))), 480) * np.minimum(1, t/.006) * np.exp(-t*6)
def shk(): t = T(.05); return hp(rs.standard_normal(len(t)), 6000) * np.exp(-t*80)
w = lambda i, k: L[i]['w'][k][1]
quote, nap, dol, end = w(6, 5), w(6, 16), w(7, 0), w(8, 12)
bt = 60 / 112; Lo, Me, Hi = (np.zeros((N, 2)) for _ in range(3))
CH = [(48, (60, 64, 67)), (45, (57, 60, 64)), (50, (62, 65, 69)), (43, (59, 62, 65))]   # C Am Dm G7
MEL = [72, None, 76, 75, 76, None, 79, None, 76, None, 72, None, 69, 71, 72, None, 74, None, 77, 76, 77, None, 81, None, 79, 77, 74, None, 71, None, 74, None]
k = 0
while (t := k * bt / 2) < D - .35:
    r, c = CH[k // 8 % 4]; s = k % 8; soft = quote <= t < dol
    if s in (0, 4): put(Lo, bass(r - 12 if s == 0 else r - 5), t, 1)
    if s == 7 and not soft: put(Lo, bass(r - 10), t, .6)
    if s % 2: [put(Me, pizz(m, .3), t, .34, p) for m, p in zip(c, (-.3, 0, .3))]
    m = MEL[k % 32]
    if m and not (nap <= t < dol): put(Me, mar(m if not dol <= t < end else m - 12), t, .55 if soft else .8, .15)
    if not soft: put(Hi, shk(), t, .4 if s % 2 else .2, .35)
    k += 1
for m, d in ((48, 0), (60, .01), (64, .03), (67, .05), (72, .07)): put(Me, mar(m, 1.2), D - .5 + d, .5)
def wet(x, g, s=.6):
    ir = rs.standard_normal((int(s*SR), 2)) * np.exp(-T(s)*9)[:, None]; ir = np.stack([lp(hp(ir[:, i], 300), 5200) for i in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0))
    return x + g*np.stack([fftconvolve(x[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
M = Lo*.5 + wet(Me*.42, .22) + Hi*.1; M *= .16/np.sqrt((M**2).mean())
def click(): t = T(.09); return (np.sin(2*np.pi*(900*t))*np.exp(-t*70) + .5*lp(rs.standard_normal(len(t)), 2600)*np.exp(-t*120))
def clear(): return sum(np.concatenate([np.zeros(int(i*.075*SR)), mar(m, .8), np.zeros(int((3-i)*.075*SR)+4)])[:int(1.02*SR)] for i, m in enumerate((72, 76, 79, 84)))
def coin(): t = T(.45); return np.where(t < .07, np.sin(2*np.pi*988*t), np.sin(2*np.pi*1319*t)) * np.exp(-np.maximum(0, t-.07)*9)
def low(): t = T(.5); f = np.where(t < .16, 196, 147); return lp(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.6, 1400) * np.exp(-t*4) * np.minimum(1, t/.004) * np.minimum(1, (.5-t)/.05)
def pop(): t = T(.14); return np.sin(2*np.pi*(320*t+900*t*t)) * np.exp(-t*26)
cues = [(w(1, 5), 'button_click', click(), .8), (w(2, 9)-.05, 'level_clear', clear(), .42), (w(2, 15), 'since_march', low(), .3), (w(4, 11), 'fish_reward', coin(), .3), (w(6, 4), 'zero_rage_quits', pop(), .7), (w(8, 17), 'paid_in_fish', coin(), .3)]
X = np.zeros((N, 2)); [put(X, x, t, a) for t, _, x, a in cues]; X = wet(X, .1)
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N)/SR, np.arange(len(v))/sr, v); sf.write(f'{W}/v48.wav', v, SR)
v = hp(v, 70); v *= .125/np.sqrt((v[np.abs(v) > .01]**2).mean())
e = np.sqrt(np.maximum(lp(v**2, 4), 1e-9)); M *= (1 - .45*np.clip(e/.07, 0, 1))[:, None]
sp = e > .03; M *= 10**(-16/20)*.125/np.sqrt((M[sp]**2).mean())
for n, x in (('music_ducked', M), ('sfx', X), ('voice_mix', np.stack([v, v], 1))): sf.write(f'{W}/{n}.wav', x, SR)
sf.write(f'{W}/mix_raw.wav', (M + X*.5 + v[:, None])*.8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
json.dump([{'t': round(c[0], 2), 'name': c[1]} for c in cues], open(f'{W}/cues.json', 'w')); print(json.load(open(f'{W}/cues.json')))
