"""Original score + 6 key sounds + voice for the Vikarabad VLF Short. mix.py voice.wav outdir
96 BPM, one bar = 2.5 s, 22 bars = 55 s, so the bed loops with the video. Everything is synthesised here, nothing to credit."""
import sys, json, subprocess
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
V, O = sys.argv[1:3]; SR = 48000; N = 55 * SR; rs = np.random.default_rng(4)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
lp = lambda x, f: sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
hp = lambda x, f: sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)
T = lambda d: np.arange(int(d * SR)) / SR
def put(b, x, t, g=1, pan=0):  # wraps past the end so the loop has no hole
    i = (int(t * SR) + np.arange(len(x))) % N; b[i, 0] += x * g * (1 - max(0, pan)); b[i, 1] += x * g * (1 + min(0, pan))
def pluck(m, d=1.1):
    t = T(d); f = hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*5) + .35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*16) + .18*np.sin(2*np.pi*f*2*t)*np.exp(-t*8)) * np.minimum(1, t/.004)
def pad(m, d):
    t = T(d); o = sum(((t*hz(m)*(1+c)) % 1)*2-1 for c in (-.004, 0, .0045))/3
    return lp(o, 900) * np.minimum(1, t/.7) * np.minimum(1, (d-t)/.7)
def bass(m, d):
    t = T(d); f = hz(m); return np.tanh(1.6*(np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t))) * np.minimum(1, t/.02) * np.exp(-t*1.3)
CH = [(38, (62, 65, 69)), (34, (58, 62, 65)), (31, (58, 62, 67)), (33, (57, 61, 64))]
PAT = [0, 2, 1, 2, 0, 2, 1, 2]
Pl, Pa, Ba, Dr = (np.zeros((N, 2)) for _ in range(4)); bar, b8 = 2.5, 2.5/8
def lvl(b):  # pluck, pad, bass, drums per bar: story arc
    if b < 2: return 1, .7, .9, .8
    if b < 5: return .85, .9, .8, .5
    if b < 7: return .5, 1, .6, .0     # nothing gets in
    if b < 8: return .3, 1, .9, .0     # danger
    if b < 11: return .9, .8, .8, .6   # VLF
    if b < 17: return 1.05, .85, 1, 1  # scale, land
    if b < 19: return .7, 1, .7, .4
    if b < 21: return .28, .7, .25, 0  # near silence before the ending
    return .9, .8, .9, .3
for b in range(22):
    r, c = CH[b % 4]; p, q, s, d = lvl(b); t0 = b * bar
    for k in range(8): put(Pl, pluck(c[PAT[k]] + (12 if k in (3, 6) else 0)), t0 + k*b8, p*(.95 if k % 4 == 0 else .62), (-.45, .4)[k % 2])
    for m, pn in zip(c, (-.4, 0, .4)): put(Pa, pad(m-12, bar+.7), t0, q*.33, pn)
    put(Ba, bass(r, 1.25), t0, s); put(Ba, bass(r, .8), t0 + 5*b8, s*.7)
    if d:
        for k in range(8): n = T(.05); put(Dr, hp(rs.standard_normal(len(n)), 7000)*np.exp(-n*90), t0+k*b8, d*(.16 if k % 2 else .08), .2)
        for k in (0, 3, 5): n = T(.3); put(Dr, np.sin(2*np.pi*(52*n+18*(1-np.exp(-n*30))/30*3))*np.exp(-n*13), t0+k*b8, d*.8)
ir = rs.standard_normal((int(1.8*SR), 2)) * np.exp(-T(1.8)*3.2)[:, None]; ir = np.stack([lp(hp(ir[:, i], 300), 5000) for i in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0))
wet = lambda x, g: x + g*np.stack([fftconvolve(np.r_[x[-len(ir):, i], x[:, i]], ir[:, i])[len(ir):len(ir)+N] for i in (0, 1)], 1)
M = wet(Pl*.34, .5) + wet(Pa*.5, .3) + Ba*.34 + Dr*.32; M *= .16/np.sqrt((M**2).mean())
# --- six key sounds
def boom(f, d=2.2, k=2.4): t = T(d); return np.sin(2*np.pi*(f*t + f*1.5*(1-np.exp(-t*9))/9))*np.exp(-t*k)*np.minimum(1, t/.003)
def thud(): t = T(.7); return .8*boom(48, .7, 7) + .25*lp(rs.standard_normal(len(t)), 900)*np.exp(-t*22)
def slam(): t = T(1.6); return .95*boom(44, 1.6, 3) + .35*lp(rs.standard_normal(len(t)), 2600)*np.exp(-t*9) + .12*sum(np.sin(2*np.pi*hz(m)*t) for m in (50, 57, 62))*np.exp(-t*3)
def alert(): t = T(.72); return .42*np.sin(2*np.pi*np.where((t % .24) < .12, 1175, 880)*t)*np.exp(-t*2.2)*np.minimum(1, (t % .12)/.004)*np.minimum(1, (.12-t % .12)/.006)
def ping(): t = T(2.4); return .4*(np.sin(2*np.pi*1046*t)+.3*np.sin(2*np.pi*1052*t))*np.exp(-t*2.6)*np.minimum(1, t/.006)
cues = [(0.0, 'subdrop', boom(42), .55), (13.55, 'thud', thud(), .6), (19.16, 'alert', alert(), .42), (28.0, 'slam', slam(), .6), (51.55, 'sonar_ping', ping(), .5), (52.5, 'deep_hit', slam(), .72)]
X = np.zeros((N, 2))
for t, n, x, g in cues: x = x[:N-int(t*SR)]; i = int(t*SR); X[i:i+len(x)] += (x*g)[:, None]
X = wet(X, .12)
v, sr = sf.read(V); v = v.mean(1) if v.ndim > 1 else v
v = np.interp(np.arange(N)/SR, np.arange(len(v))/sr, v) if sr != SR else v[:N]
sf.write(f'{O}/v48.wav', v, SR)
v = hp(v, 75); v *= .125/np.sqrt((v[np.abs(v) > .01]**2).mean())
env = np.sqrt(np.maximum(lp(v**2, 4), 1e-9)); duck = 1 - .5*np.clip(env/.07, 0, 1)
M *= duck[:, None]; body = np.sqrt((M**2).mean()); M *= 10**(-17/20)*.125/body
for n, x in (('music_ducked', M), ('sfx', X), ('voice_mix', np.stack([v, v], 1))): sf.write(f'{O}/{n}.wav', x, SR)
sf.write(f'{O}/mix_raw.wav', (M + X*.5 + v[:, None])*.8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{O}/mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000', '-t', '55', f'{O}/mix.wav'], check=True)
json.dump([{'t': c[0], 'name': c[1]} for c in cues], open(f'{O}/cues.json', 'w'))
