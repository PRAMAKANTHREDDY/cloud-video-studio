"""Original score, key sounds and voice for the Cooler Short. mix.py work_dir
Tense low-string pulse, real quiet when the radio goes silent, a low drone for the night, warm chords from "The next day". Everything is synthesised here."""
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
cut, night, back = L[3]['w'][-1][1], w(4, 0), w(5, 0)      # radio goes silent, "That night", "The next day"
bt = 60 / 108; Lo, Hi, Pl, Wa = (np.zeros((N, 2)) for _ in range(4))
def bass(m, d=.24): t = T(d); f = hz(m); x = sum(np.sin(2*np.pi*f*h*t)/h for h in range(1, 8)); return lp(np.tanh(x), 520)*np.minimum(1, t/.006)*np.exp(-t*7)
def pluck(m, d=.5): t = T(d); f = hz(m); return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*(9+5*k)) for k, a in ((1, 1), (2, .5), (3, .3), (4, .12)))*np.minimum(1, t/.002)
def tick(): t = T(.05); return hp(rs.standard_normal(len(t)), 5200)*np.exp(-t*90)
CHD = [(38, (62, 65, 69)), (34, (62, 65, 70)), (31, (62, 67, 70)), (33, (61, 64, 69))]   # Dm Bb Gm A
k = 0; t = 0.
while t < D:
    r, c = CHD[int(t/(4*bt)) % 4]; s = k % 8
    if t < back: put(Lo, bass(r+12 if s in (3, 6) else r), t, 1 if s % 4 == 0 else .6); put(Hi, tick(), t, .5 if s % 2 else .25, .3)
    if t < back and s == 0:
        for m, pn in zip(c, (-.4, 0, .4)): put(Wa, pad(m-12, 4*bt+1.2), t, .35, pn)
    k += 1; t = k*bt/2
WARM = [(50, 57, 62, 66), (47, 54, 59, 62), (43, 50, 59, 62), (45, 52, 57, 64)]            # D Bm G A
for n in range(int((D-back)/(4*bt))+1):
    c, t = WARM[n % 4], back-.1+n*4*bt
    for m, pn in zip(c, (-.3, .3, -.2, .2)): put(Wa, pad(m, 4*bt+1.4), t, .6, pn)
    for j, i in enumerate((0, 2, 3, 2)): put(Pl, piano(c[i]+12), t+j*bt, .5)
def wet(x, g, s=.9):
    ir = rs.standard_normal((int(s*SR), 2)) * np.exp(-T(s)*6)[:, None]; ir = np.stack([lp(hp(ir[:, i], 300), 5200) for i in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0))
    return x + g*np.stack([fftconvolve(x[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
def env(pts): x, y = zip(*pts); return np.interp(np.arange(N)/SR, x, y)[:, None]
g = env([(0, 1), (cut-.05, 1), (cut+.1, 0), (night-.05, 0), (night+.3, 1), (D, 1)])   # nothing at all while the radio is silent
M = (Lo*.7 + wet(Hi*.16, .2) + wet(Pl*.42, .3) + wet(Wa*.5, .3))*g; M *= .16/np.sqrt((M**2).mean())
def boom(f, d=1.4, k=3.2): t = T(d); return np.sin(2*np.pi*(f*t + f*1.4*(1-np.exp(-t*9))/9))*np.exp(-t*k)*np.minimum(1, t/.003)
def thunder(): t = T(2.8); return lp(rs.standard_normal(len(t)), 420)*2.2*np.minimum(1, t/.05)*np.exp(-t*1.6)*(1+.5*np.sin(2*np.pi*3.1*t))+.6*boom(40, 2.8, 2)
def static(): t = T(.42); return hp(lp(rs.standard_normal(len(t)), 3600), 700)*np.minimum(1, t/.02)*(t < .4)*(.7+.3*np.sign(np.sin(2*np.pi*19*t)))
def beep(): t = T(.34); return np.sin(2*np.pi*880*t)*np.minimum(1, t/.01)*np.minimum(1, (.34-t)/.12)
def pen(): t = T(.3); return hp(lp(rs.standard_normal(len(t)), 5200), 1500)*np.sin(np.pi*t/.3)**2*(.6+.4*np.sin(2*np.pi*23*t))
cues = [(.04, 'pen_circle', pen(), .3), (cut-.42, 'radio_cut', static(), .22), (w(4, 7)-.02, 'thunder', thunder(), .6), (w(5, 8)-.1, 'beacon_beep', beep(), .25)]
X = np.zeros((N, 2)); [put(X, x, t, a) for t, _, x, a in cues]; X = wet(X, .14)
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N)/SR, np.arange(len(v))/sr, v); sf.write(f'{W}/v48.wav', v, SR)
v = hp(v, 70); v *= .125/np.sqrt((v[np.abs(v) > .01]**2).mean())
e = np.sqrt(np.maximum(lp(v**2, 4), 1e-9)); M *= (1 - .45*np.clip(e/.07, 0, 1))[:, None]
sp = e > .03; M *= 10**(-15/20)*.125/np.sqrt((M[sp]**2).mean())
for n, x in (('music_ducked', M), ('sfx', X), ('voice_mix', np.stack([v, v], 1))): sf.write(f'{W}/{n}.wav', x, SR)
sf.write(f'{W}/mix_raw.wav', (M + X*.5 + v[:, None])*.8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
json.dump([{'t': round(c[0], 2), 'name': c[1]} for c in cues], open(f'{W}/cues.json', 'w')); print(json.load(open(f'{W}/cues.json')))
