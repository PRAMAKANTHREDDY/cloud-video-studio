"""Original score, key sounds and voice for the serious cut of the AI secret language Short. mix.py work_dir
Clock-like pulse with low bass; when the made-up language starts the pulse stops and a cold glassy drone takes over; pulse returns with 'the crazy part'. Everything is synthesised here."""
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
gab, why, last = w(2, 9)-.12, w(4, 0)-.06, w(8, 9)-.1      # the made-up language, "Why?", the last question
bt = 60 / 92; Lo, Hi, Pl, Wa = (np.zeros((N, 2)) for _ in range(4))
def bass(m, d=.24): t = T(d); f = hz(m); x = sum(np.sin(2*np.pi*f*h*t)/h for h in range(1, 8)); return lp(np.tanh(x), 520)*np.minimum(1, t/.006)*np.exp(-t*7)
def pluck(m, d=.5): t = T(d); f = hz(m); return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*(9+5*k)) for k, a in ((1, 1), (2, .5), (3, .3), (4, .12)))*np.minimum(1, t/.002)
def tick(): t = T(.05); return hp(rs.standard_normal(len(t)), 5200)*np.exp(-t*90)
CHD = [(38, (62, 65, 69)), (34, (62, 65, 70)), (31, (62, 67, 70)), (33, (61, 64, 69))]   # Dm Bb Gm A
k = 0; t = 0.
cold = lambda t: gab <= t < why or t >= last
while t < D:
    r, c = CHD[int(t/(4*bt)) % 4]; s = k % 8
    if not cold(t):
        if s in (0, 3, 6): put(Lo, bass(r+12 if s == 6 else r), t, 1 if s == 0 else .65)
        put(Hi, tick(), t, .4 if s % 2 == 0 else .25, .3 if s % 2 else -.3)
        if s % 2 == 0: put(Pl, pluck((r+24, c[1], c[2], c[1])[s//2]), t, .38, (-.3, .1, .3, -.1)[s//2])
        if s == 0:
            for m, pn in zip(c, (-.4, 0, .4)): put(Wa, pad(m-12, 4*bt+1.2), t, .3, pn)
    k += 1; t = k*bt/2
def glass(m, d): t = T(d); f = hz(m); return sum(a*np.sin(2*np.pi*f*q*t+2*np.sin(2*np.pi*.23*t)) for q, a in ((1, 1), (2.76, .3), (5.4, .1)))*np.minimum(1, t/.5)*np.minimum(1, (d-t)/.7)
for a, b in ((gab, why), (last, D)):
    for m, pn in ((50, 0), (57, -.4), (63, .4), (75, .2)): put(Wa, glass(m, b-a+.5), a, .4 if m < 60 else .16, pn)
def wet(x, g, s=.9):
    ir = rs.standard_normal((int(s*SR), 2)) * np.exp(-T(s)*6)[:, None]; ir = np.stack([lp(hp(ir[:, i], 300), 5200) for i in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0))
    return x + g*np.stack([fftconvolve(x[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
def env(pts): x, y = zip(*pts); return np.interp(np.arange(N)/SR, x, y)[:, None]
g = env([(0, 1), (D, 1)])
M = (Lo*.7 + wet(Hi*.16, .2) + wet(Pl*.42, .3) + wet(Wa*.5, .3))*g; M *= .16/np.sqrt((M**2).mean())
def boom(f, d=1.4, k=3.2): t = T(d); return np.sin(2*np.pi*(f*t + f*1.4*(1-np.exp(-t*9))/9))*np.exp(-t*k)*np.minimum(1, t/.003)
def flip(): t = T(.5); q = np.floor(t*28); return np.sin(2*np.pi*(420+170*((q*5) % 7))*t)*np.exp(-t*5)*(.5+.5*np.sign(np.sin(2*np.pi*28*t)))
def crack(): t = T(.4); return hp(rs.standard_normal(len(t)), 1200)*(np.exp(-t*60)+.6*np.exp(-np.abs(t-.07)*90)+.35*np.exp(-np.abs(t-.16)*80))+.5*boom(80, .4, 14)
def stampx(): t = T(.45); return boom(70, .45, 11)+.5*lp(rs.standard_normal(len(t)), 1800)*np.exp(-t*38)
def pen(): t = T(.3); return hp(lp(rs.standard_normal(len(t)), 5200), 1500)*np.sin(np.pi*t/.3)**2*(.6+.4*np.sin(2*np.pi*23*t))
cues = [(w(1, 9)-.05, 'marker', pen(), .3), (gab, 'language_flip', flip(), .18), (w(3, 3)+.05, 'illegible_hit', boom(52, 1.1, 4.5), .55), (w(4, 13)-.02, 'key_breaks', crack(), .4), (w(7, 0)-.08, 'warning_hit', boom(46, 1.6, 3), .6)]
X = np.zeros((N, 2)); [put(X, x, t, a) for t, _, x, a in cues]; X = wet(X, .14)
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N)/SR, np.arange(len(v))/sr, v); sf.write(f'{W}/v48.wav', v, SR)
v = hp(v, 70); v *= .125/np.sqrt((v[np.abs(v) > .01]**2).mean())
e = np.sqrt(np.maximum(lp(v**2, 4), 1e-9)); M *= (1 - .45*np.clip(e/.07, 0, 1))[:, None]
sp = e > .03; M *= 10**(-15/20)*.125/np.sqrt((M[sp]**2).mean())
for n, x in (('music_ducked', M), ('sfx', X), ('voice_mix', np.stack([v, v], 1))): sf.write(f'{W}/{n}.wav', x, SR)
sf.write(f'{W}/mix_raw.wav', (M + X*.5 + v[:, None])*.8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
json.dump([{'t': round(c[0], 2), 'name': c[1]} for c in cues], open(f'{W}/cues.json', 'w')); print(json.load(open(f'{W}/cues.json')))
