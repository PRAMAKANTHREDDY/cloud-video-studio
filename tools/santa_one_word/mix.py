"""Original score, key sounds and voice for the One Word From an 8-Year-Old Short. mix.py work_dir
Plucky comedy score (pizzicato, tuba, clarinet, brushes) that stops dead for "No.". All synthesised here."""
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
CH = [(43, (59, 62, 67)), (40, (59, 64, 67)), (45, (60, 64, 69)), (38, (60, 66, 69))]   # G Em Am D7
bt = 60 / 124; bar = 4 * bt; Pz, Tu, Cl, Dr = (np.zeros((N, 2)) for _ in range(4))
def pizz(m, d=.5): t = T(d); f = hz(m); return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*(9+5*k)) for k, a in ((1, 1), (2, .5), (3, .3), (4, .12)))*np.minimum(1, t/.002)
def tuba(m, d=.34): t = T(d); f = hz(m-12); return lp(np.tanh(1.8*(np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t))), 700)*np.minimum(1, t/.02)*np.minimum(1, (d-t)/.08)
def clar(m, d): t = T(d); f = hz(m)*(1+.004*np.sin(2*np.pi*5.5*t)*np.minimum(1, t/.2)); p = 2*np.pi*np.cumsum(f)/SR; return (np.sin(p)+.32*np.sin(3*p)+.12*np.sin(5*p))*np.minimum(1, t/.03)*np.minimum(1, (d-t)/.06)
def brush(): t = T(.09); return hp(rs.standard_normal(len(t)), 4200)*np.exp(-t*48)
MEL = [(0, 79, .5), (.5, 78, .5), (1, 79, .5), (2, 74, 1), (4, 76, .5), (4.5, 75, .5), (5, 76, .5), (6, 71, 1), (8, 72, .5), (8.5, 74, .5), (9, 76, .5), (10, 81, 1), (12, 78, .5), (12.5, 76, .5), (13, 74, .5), (14, 72, .5), (14.5, 69, .5)]
for b in range(int(D/bar)+1):
    r, c = CH[b % 4]; t = b*bar
    put(Tu, tuba(r), t); put(Tu, tuba(r-5 if r > 40 else r+7), t+2*bt)
    for k in (1, 3):
        for m, pn in zip(c, (-.4, 0, .4)): put(Pz, pizz(m), t+k*bt, .6, pn)
        put(Dr, brush(), t+k*bt, .5, .2)
    for k in range(8): put(Dr, brush(), t+k*bt/2, .16, -.2)
    if b % 4 == 0:
        for o, m, d in MEL: put(Cl, clar(m-12, d*bt*.9), t+o*bt, 1, .15); put(Pz, pizz(m), t+o*bt, .5, -.2)
def wet(x, g, s=.9):
    ir = rs.standard_normal((int(s*SR), 2)) * np.exp(-T(s)*6)[:, None]; ir = np.stack([lp(hp(ir[:, i], 300), 5200) for i in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0))
    return x + g*np.stack([fftconvolve(x[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
def env(pts): x, y = zip(*pts); return np.interp(np.arange(N)/SR, x, y)[:, None]
w = lambda i, k: L[i]['w'][k][1]
# the tune stops for "Sir." and from "the kid says" on; a clock tick keeps time under the wait, and only the "No." itself is bare
s0, no = w(3, 0), w(5, 4)
g = env([(0, 1), (s0-.12, 1), (s0-.06, 0), (w(3, 3)-.1, 0), (w(3, 3)-.04, 1), (w(5, 3)+.2, 1), (w(5, 3)+.32, 0), (w(7, 0)-.2, 0), (w(7, 0)-.1, 1), (D, 1)])
def tock(f): t = T(.12); return np.sin(2*np.pi*f*t)*np.exp(-t*42)+.3*np.sin(2*np.pi*f*2.7*t)*np.exp(-t*60)
Ck = np.zeros((N, 2)); t0 = w(5, 3)+.3
while t0 < no-.2: put(Ck, tock(880 if int(t0*3) % 2 else 700), t0, .5); t0 += .3
Lo = np.zeros((N, 2)); [put(Lo, tuba(m, d), t, 1) for m, d, t in ((43, .5, s0), (43, .5, s0+.55), (43, .4, w(6, 0)), (42, .4, w(6, 0)+.42), (41, .4, w(6, 0)+.84), (40, .9, w(6, 0)+1.26))]
M = (wet(Pz*.5, .25) + Tu*.42 + wet(Cl*.13, .3) + Dr*.3)*g + Lo*.42 + wet(Ck*.3, .3); M *= .16/np.sqrt((M**2).mean())
def boom(f, d=1.4, k=3.2): t = T(d); return np.sin(2*np.pi*(f*t + f*1.4*(1-np.exp(-t*9))/9))*np.exp(-t*k)*np.minimum(1, t/.003)
def bell():
    t = T(.62); return .5*sum(a*np.sin(2*np.pi*f*t) for f, a in ((1180, 1), (1560, .8), (2360, .4)))*(.55+.45*np.sign(np.sin(2*np.pi*21*t)))*np.minimum(1, (.62-t)/.12)
def sadslide():
    o = np.zeros(int(1.5*SR)); k = 0
    for m, d in ((62, .22), (61, .22), (60, .22), (59, .7)):
        t = T(d); f = hz(m)*(1+(.012*np.sin(2*np.pi*6*t) - .03*t/d if d > .5 else 0*t)); p = 2*np.pi*np.cumsum(f)/SR; x = lp(sum(np.sin(p*h)/h for h in range(1, 9)), 1500)*np.minimum(1, t/.03)*np.minimum(1, (d-t)/.06); o[k:k+len(x)] += x; k += len(x)
    return o*.4
def roll(d):
    t = T(d); x = np.zeros(len(t)); k = 0.
    while k < d-.05: i = int(k*SR); h = T(.05); x[i:i+len(h)] += (hp(rs.standard_normal(len(h)), 900)*np.exp(-h*60)+.6*np.sin(2*np.pi*190*h)*np.exp(-h*50))*(.35+.65*k/d); k += .045
    return x*.6
def cymbal(): t = T(1.6); return .55*hp(rs.standard_normal(len(t)), 3500)*np.exp(-t*3.2)+.7*boom(60, 1.6, 4)
def ding(): t = T(1.2); return .4*sum(np.sin(2*np.pi*hz(m)*np.maximum(0, t-k*.08))*np.exp(-np.maximum(0, t-k*.08)*4)*(t > k*.08) for k, m in enumerate((79, 84)))
cues = [(w(0, 14)-.05, 'one_hit', boom(52)*.9, .7), (w(2, 0)-.05, 'phone_ring', bell(), .28), (w(3, 6), 'sad_slide', sadslide(), .42), (w(4, 0), 'drum_roll', roll(w(4, 10)-w(4, 0)-.12), .26), (w(4, 15)-.05, 'cymbal', cymbal(), .5), (w(7, 12)-.03, 'score_ding', ding(), .5)]
X = np.zeros((N, 2)); [put(X, x, t, a) for t, _, x, a in cues]; X = wet(X, .14)
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N)/SR, np.arange(len(v))/sr, v); sf.write(f'{W}/v48.wav', v, SR)
v = hp(v, 70); v *= .125/np.sqrt((v[np.abs(v) > .01]**2).mean())
e = np.sqrt(np.maximum(lp(v**2, 4), 1e-9)); M *= (1 - .45*np.clip(e/.07, 0, 1))[:, None]
sp = e > .03; M *= 10**(-15/20)*.125/np.sqrt((M[sp]**2).mean())
for n, x in (('music_ducked', M), ('sfx', X), ('voice_mix', np.stack([v, v], 1))): sf.write(f'{W}/{n}.wav', x, SR)
sf.write(f'{W}/mix_raw.wav', (M + X*.5 + v[:, None])*.8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
json.dump([{'t': round(c[0], 2), 'name': c[1]} for c in cues], open(f'{W}/cues.json', 'w')); print(json.load(open(f'{W}/cues.json')))
