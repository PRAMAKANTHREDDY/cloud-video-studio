"""Original score, key sounds and voice for the AI wedding Short. mix.py work_dir
A small deadpan waltz (plucked bass on one, soft plucks on two and three). It stops dead when one AI remembers the work, a low drone holds under the serious line, the waltz comes back for the ending. Everything is synthesised here."""
import sys, json, subprocess, os
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
W = sys.argv[1]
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
w = lambda i, k: L[i]['w'][k][1]
stop, back = w(6, 7)-.05, w(8, 0)-.05      # waltz stops when the work is remembered, returns for the last line
bt = 60 / 126; Lo, Hi, Pl, Wa = (np.zeros((N, 2)) for _ in range(4))
def pluck(m, d=.6, b=1.): t = T(d); f = hz(m); return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*(6+4*k)) for k, a in ((1, 1), (2, .5*b), (3, .28*b), (4, .12*b)))*np.minimum(1, t/.003)
CHD = [(43, (59, 62, 67)), (40, (59, 64, 67)), (45, (60, 64, 69)), (38, (60, 62, 66))]   # G Em Am D7
MEL = [(74, 0, 79), (76, 78, 79), (76, 0, 72), (74, 72, 69), (71, 0, 74), (79, 78, 76), (72, 76, 74), (74, 78, 0)]
t0, k = 0., 0
def waltz(t0, t1):
    k = 0
    while t0 + k*bt < t1 - .05:
        t = t0 + k*bt; r, c = CHD[(k//3) % 4]; s = k % 3
        if s == 0:
            put(Lo, pluck(r, .9, .6), t, 1)
            for m_, pn in zip(c, (-.4, 0, .4)): put(Wa, pad(m_-12, min(3*bt+.6, t1-t+.05)), t, .16, pn)
        else:
            for m_, pn in zip(c, (-.3, .05, .35)): put(Pl, pluck(m_, .35, .7), t, .3, pn)
        n = MEL[(k//3) % 8][s]
        if n: put(Hi, pluck(n, .7, .8), t, .5, .15)
        k += 1
waltz(0, stop); waltz(back, D)
for m_, pn in ((38, 0), (45, -.3), (50, .3)): put(Wa, pad(m_, back-w(7, 0)+.4), w(7, 0)-.1, .5, pn)
cut = np.ones(N); i0, i1 = int(stop*SR), int((w(7, 0)-.1)*SR); cut[i0:i1] = 0; q = int(.03*SR); cut[i0-q:i0] = np.linspace(1, 0, q)
def wet(x, g, s=.9):
    ir = rs.standard_normal((int(s*SR), 2)) * np.exp(-T(s)*6)[:, None]; ir = np.stack([lp(hp(ir[:, i], 300), 5200) for i in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0))
    return x + g*np.stack([fftconvolve(x[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
def env(pts): x, y = zip(*pts); return np.interp(np.arange(N)/SR, x, y)[:, None]
g = env([(0, 1), (D, 1)])
M = (Lo*.8 + wet(Hi*.42, .3) + wet(Pl*.55, .3) + wet(Wa*.5, .3))*g*cut[:, None]; M *= .16/np.sqrt((M**2).mean())
def boom(f, d=1.4, k=3.2): t = T(d); return np.sin(2*np.pi*(f*t + f*1.4*(1-np.exp(-t*9))/9))*np.exp(-t*k)*np.minimum(1, t/.003)
def bell(ms=(79, 83, 86), d=1.8): t = T(d); return sum(a*np.sin(2*np.pi*hz(n)*q*t)*np.exp(-t*(2.4+q)) for n in ms for q, a in ((1, .5), (2.76, .2), (5.4, .06)))*np.minimum(1, t/.002)
def ping(n=88): t = T(.5); return (np.sin(2*np.pi*hz(n)*t)+.4*np.sin(2*np.pi*hz(n+7)*np.maximum(0, t-.07))*(t > .07))*np.exp(-t*11)*np.minimum(1, t/.002)
def wind(): t = T(.42); return np.sin(2*np.pi*(520*t-560*t*t))*np.exp(-t*5)*.7+.25*lp(rs.standard_normal(len(t)), 1600)*np.exp(-t*12)
def pen(): t = T(.3); return hp(lp(rs.standard_normal(len(t)), 5200), 1500)*np.sin(np.pi*t/.3)**2*(.6+.4*np.sin(2*np.pi*23*t))
cues = [(w(0, 11)-.05, 'wedding_bell', bell(), .3), (w(2, 10)-.1, 'message', ping(), .2), (w(4, 6)-.1, 'message_jealous', ping(81), .2), (stop, 'music_stops', wind(), .3), (w(7, 4)-.08, 'pause_hit', boom(50, 1.2, 4), .5), (w(8, 14)-.02, 'last_bell', bell((79, 83, 86, 91)), .3)]
X = np.zeros((N, 2)); [put(X, x, t, a) for t, _, x, a in cues]; X = wet(X, .14)
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N)/SR, np.arange(len(v))/sr, v); sf.write(f'{W}/v48.wav', v, SR)
v = hp(v, 70); v *= .125/np.sqrt((v[np.abs(v) > .01]**2).mean())
e = np.sqrt(np.maximum(lp(v**2, 4), 1e-9)); M *= (1 - .45*np.clip(e/.07, 0, 1))[:, None]
sp = e > .03; M *= 10**(-15/20)*.125/np.sqrt((M[sp]**2).mean())
for n, x in (('music_ducked', M), ('sfx', X), ('voice_mix', np.stack([v, v], 1))): sf.write(f'{W}/{n}.wav', x, SR)
sf.write(f'{W}/mix_raw.wav', (M + X*.5 + v[:, None])*.8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
json.dump([{'t': round(c[0], 2), 'name': c[1]} for c in cues], open(f'{W}/cues.json', 'w')); print(json.load(open(f'{W}/cues.json')))
