"""Original score, key sounds and voice for the Zero Days Off Short. mix.py work_dir
Soft piano, pad and a light pulse; the beat drops out on "zero", the bed never stops. All synthesised here."""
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
CH = [(45, (60, 64, 69)), (41, (60, 65, 69)), (48, (60, 64, 67)), (43, (59, 62, 67))]   # Am F C G
bt = 60 / 92; bar = 4 * bt; Pn, Ba, Pa, Dr = (np.zeros((N, 2)) for _ in range(4))
def bass(m, d): t = T(d); f = hz(m - 12); return lp(np.tanh(1.5*(np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t))), 600) * np.exp(-t*1.5) * np.minimum(1, t/.006) * np.minimum(1, (d-t)/.04)
def kick(): t = T(.32); return np.sin(2*np.pi*(46*t+52*(1-np.exp(-t*34))/34)) * np.exp(-t*12)
def tick(): t = T(.05); return hp(rs.standard_normal(len(t)), 6500) * np.exp(-t*95)
for b in range(int(D / bar) + 1):
    r, c = CH[b % 4]; t = b * bar
    for m, pn in zip(c, (-.4, 0, .4)): put(Pa, pad(m - 12, bar + 1.2), max(0, t), .3, pn)
    for k, j in enumerate((0, 1, 2, 1, 0, 1, 2, 1)): put(Pn, piano(c[j] + (12 if k == 4 else 0), 2.2), t + k*bt/2, 1 if k % 4 == 0 else .62, (-.25, .25)[k % 2])
    for k in (0, 1.5, 2): put(Ba, bass(r, bt*1.2), t + k*bt, 1)
    for k in (0, 2): put(Dr, kick(), t + k*bt, 1)
    for k in range(8): put(Dr, tick(), t + k*bt/2, .22 if k % 2 else .1, .2)
def wet(x, g, s=1.6):
    ir = rs.standard_normal((int(s*SR), 2)) * np.exp(-T(s)*3.4)[:, None]; ir = np.stack([lp(hp(ir[:, i], 300), 5200) for i in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0))
    return x + g*np.stack([fftconvolve(x[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
def env(pts): x, y = zip(*pts); return np.interp(np.arange(N)/SR, x, y)[:, None]
w = lambda i, k: L[i]['w'][k][1]
z = w(0, 14); q0, q1 = L[3]['t0'], w(4, 6)             # the beat steps back for "zero" and for "somebody else's decision"
dr = env([(0, .8), (z-.1, .8), (z, 0), (L[1]['t0']-.05, 0), (L[1]['t0'], 1), (q0-.05, 1), (q0, 0), (q1, 0), (q1+.05, 1), (D, 1)])
M = wet(Pn*.2, .35) + wet(Pa*.55, .3) + Ba*.26*(.4+.6*dr) + Dr*.36*dr; M *= .16/np.sqrt((M**2).mean())
def boom(f, d=2.4, k=2.0): t = T(d); return np.sin(2*np.pi*(f*t + f*1.4*(1-np.exp(-t*9))/9))*np.exp(-t*k)*np.minimum(1, t/.003)
def hit(): t = T(2.6); return .95*boom(41, 2.6, 1.8) + .22*lp(rs.standard_normal(len(t)), 1500)*np.exp(-t*8)
def chime(): t = T(1.8); return .32*sum(np.sin(2*np.pi*hz(m)*np.maximum(0, t-k*.09))*np.exp(-np.maximum(0, t-k*.09)*3.2)*(t > k*.09) for k, m in enumerate((72, 76, 79, 84)))
def thud(): t = T(.5); return .9*np.sin(2*np.pi*(70*t+40*(1-np.exp(-t*30))/30))*np.exp(-t*11) + .5*lp(hp(rs.standard_normal(len(t)), 500), 3000)*np.exp(-t*38)
def click(): t = T(.12); return .7*(np.sin(2*np.pi*1450*t)*np.exp(-t*70) + .6*np.sin(2*np.pi*420*t)*np.exp(-t*45))
cues = [(z-.03, 'zero_hit', hit(), .62), (w(2, 9), 'message_click', click(), .5), (w(3, 7)-.04, 'low_hit', hit()*.8, .45), (w(4, 14)-.04, 'stamp', thud(), .75), (w(5, 9), 'chime', chime(), .45)]
X = np.zeros((N, 2)); [put(X, x, t, a) for t, _, x, a in cues]; X = wet(X, .14)
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N)/SR, np.arange(len(v))/sr, v); sf.write(f'{W}/v48.wav', v, SR)
v = hp(v, 70); v *= .125/np.sqrt((v[np.abs(v) > .01]**2).mean())
e = np.sqrt(np.maximum(lp(v**2, 4), 1e-9)); M *= (1 - .45*np.clip(e/.07, 0, 1))[:, None]
sp = e > .03; M *= 10**(-16/20)*.125/np.sqrt((M[sp]**2).mean())
for n, x in (('music_ducked', M), ('sfx', X), ('voice_mix', np.stack([v, v], 1))): sf.write(f'{W}/{n}.wav', x, SR)
sf.write(f'{W}/mix_raw.wav', (M + X*.5 + v[:, None])*.8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
json.dump([{'t': round(c[0], 2), 'name': c[1]} for c in cues], open(f'{W}/cues.json', 'w')); print(json.load(open(f'{W}/cues.json')))
