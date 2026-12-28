"""Original score, key sounds and voice for the Navy shock test Short. mix.py work_dir
Low curious pulse, thin air under the whale, a lift when the ship survives, open chord at the end. Everything is synthesised here."""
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
wait, hope, last, end = w(5, 8), w(6, 0), w(7, 0), w(7, 11)     # the whale, after the third blast, survived, last line
bt = 60 / 104; Lo, Hi, Pl, Wa = (np.zeros((N, 2)) for _ in range(4))
def bass(m, d=.24): t = T(d); f = hz(m); x = sum(np.sin(2*np.pi*f*h*t)/h for h in range(1, 8)); return lp(np.tanh(x), 520)*np.minimum(1, t/.006)*np.exp(-t*7)
def tick(): t = T(.05); return hp(rs.standard_normal(len(t)), 5200)*np.exp(-t*90)
MIN = [(38, (62, 65, 69)), (34, (62, 65, 70)), (31, (62, 67, 70)), (33, (61, 64, 69))]   # Dm Bb Gm A
MAJ = [(34, (62, 65, 70)), (41, (60, 65, 69)), (36, (60, 64, 67)), (38, (62, 65, 69))]   # Bb F C Dm
k = 0; t = 0.
while t < D:
    H2 = t >= hope - .05; r, c = (MAJ if H2 else MIN)[int(t/(4*bt)) % 4]; s = k % 8; on = t < wait - .05 or H2 and t < end - .1
    if on:
        put(Lo, bass(r+12 if s in (3, 6) else r), t, (1 if s % 4 == 0 else .6)*(1.15 if t > last else 1)); put(Hi, tick(), t, .5 if s % 2 else .25, .3)
        if H2 and s % 2 == 0: put(Pl, piano((c[0], c[1], c[2], c[1])[s//2]+12, 1.6), t, .4, (-.3, .1, .3, -.1)[s//2])
    if s == 0 and t < end - .5:
        for m, pn in zip(c, (-.4, 0, .4)): put(Wa, pad(m-12, 4*bt+1.2), t, .5 if on else .3, pn)
    k += 1; t = k*bt/2
for j, m in enumerate((62, 57)): put(Pl, piano(m, 3.4), wait+.25+j*1.5, .5)
for m, d in ((41, 0), (53, 0), (60, .04), (65, .08), (69, .12)): put(Wa, pad(m, D-end+1.2), end-.1+d, .7); put(Pl, piano(m+12, 3.5), end+d, .3)
def wet(x, g, s=.9):
    ir = rs.standard_normal((int(s*SR), 2)) * np.exp(-T(s)*6)[:, None]; ir = np.stack([lp(hp(ir[:, i], 300), 5200) for i in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0))
    return x + g*np.stack([fftconvolve(x[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
def env(pts): x, y = zip(*pts); return np.interp(np.arange(N)/SR, x, y)[:, None]
g = env([(0, 1), (wait-.1, 1), (wait+.1, .55), (hope-.3, .55), (hope, 1), (D-.5, 1), (D, .5)])
M = (Lo*.7 + wet(Hi*.16, .2) + wet(Pl*.42, .3) + wet(Wa*.5, .3))*g; M *= .16/np.sqrt((M**2).mean())
def boom(f, d=1.4, k=3.2): t = T(d); return np.sin(2*np.pi*(f*t + f*1.4*(1-np.exp(-t*9))/9))*np.exp(-t*k)*np.minimum(1, t/.003)
def thud(): t = T(1.3); return boom(48, 1.3, 3.4)+.35*lp(rs.standard_normal(len(t)), 700)*np.exp(-t*9)
def blast(d=2.6): t = T(d); n = rs.standard_normal(len(t)); return boom(38, d, 1.7)*1.1 + lp(n, 900)*np.exp(-t*3)*np.minimum(1, t/.004)*1.1 + hp(lp(n, 3200), 500)*np.exp(-t*2.2)*np.minimum(1, t/.12)*.4
def whale():
    t = T(1.7); f = 210 + 90*np.sin(np.pi*np.minimum(1, t/1.3)) - 40*t; p = 2*np.pi*np.cumsum(f)/SR; return lp(np.sin(p) + .35*np.sin(2*p) + .12*np.sin(3*p), 1500)*np.sin(np.pi*np.minimum(1, t/1.7))**1.4
def tick2(m): t = T(.5); return (np.sin(2*np.pi*hz(m)*t)+.3*np.sin(4*np.pi*hz(m)*t))*np.minimum(1, t/.004)*np.exp(-t*9)
cues = [(.0, 'blast_open', blast(), .8), (w(4, 3)-.03, 'first_blast_rumble', blast(2.2), .7), (w(5, 9)-.15, 'whale_call', whale(), .3)] + [(w(6, q), n, tick2(m), .22) for q, n, m in ((11, 'check_1', 72), (13, 'check_2', 76), (15, 'check_3', 79))]
X = np.zeros((N, 2)); [put(X, x, t, a) for t, _, x, a in cues]; X = wet(X, .14)
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N)/SR, np.arange(len(v))/sr, v); sf.write(f'{W}/v48.wav', v, SR)
v = hp(v, 70); v *= .125/np.sqrt((v[np.abs(v) > .01]**2).mean())
e = np.sqrt(np.maximum(lp(v**2, 4), 1e-9)); M *= (1 - .45*np.clip(e/.07, 0, 1))[:, None]
sp = e > .03; M *= 10**(-16/20)*.125/np.sqrt((M[sp]**2).mean())
for n, x in (('music_ducked', M), ('sfx', X), ('voice_mix', np.stack([v, v], 1))): sf.write(f'{W}/{n}.wav', x, SR)
sf.write(f'{W}/mix_raw.wav', (M + X*.5 + v[:, None])*.8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
json.dump([{'t': round(c[0], 2), 'name': c[1]} for c in cues], open(f'{W}/cues.json', 'w')); print(json.load(open(f'{W}/cues.json')))
