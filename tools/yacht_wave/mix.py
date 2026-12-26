"""Original score, key sounds and voice for the Yacht Short. mix.py work_dir rescue_sound.wav
Tense low-string pulse that stops when the wave hits, warm chords for the rescue, dry plucks for the strange part. The score and key sounds are synthesised here;
the sea under the hit is the real sound of the Coast Guard video, low-passed."""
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
hit, back, odd = w(4, 8), w(4, 16), w(5, 0)          # wave hits, "But the swimmer", "Then it gets strange"
bt = 60 / 108; Lo, Hi, Pl, Wa = (np.zeros((N, 2)) for _ in range(4))
def bass(m, d=.24): t = T(d); f = hz(m); x = sum(np.sin(2*np.pi*f*h*t)/h for h in range(1, 8)); return lp(np.tanh(x), 520)*np.minimum(1, t/.006)*np.exp(-t*7)
def pluck(m, d=.5): t = T(d); f = hz(m); return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*(9+5*k)) for k, a in ((1, 1), (2, .5), (3, .3), (4, .12)))*np.minimum(1, t/.002)
def tick(): t = T(.05); return hp(rs.standard_normal(len(t)), 5200)*np.exp(-t*90)
CHD = [(38, (62, 65, 69)), (34, (62, 65, 70)), (31, (62, 67, 70)), (33, (61, 64, 69))]   # Dm Bb Gm A
k = 0; t = 0.
while t < D:
    r, c = CHD[int(t/(4*bt)) % 4]; s = k % 8
    if t < back: put(Lo, bass(r+12 if s in (3, 6) else r), t, 1 if s % 4 == 0 else .6); put(Hi, tick(), t, .5 if s % 2 else .25, .3)
    if t >= odd-.02:
        if s % 2 == 0: put(Pl, pluck((r+12, c[0], c[1], c[2])[s//2]), t, 1, (-.3, .1, .3, -.1)[s//2])
        if s in (0, 5): put(Lo, bass(r), t, .9)
        put(Hi, tick(), t, .22, -.3)
    if s == 0 and k % 8 == 0:
        for m, pn in zip(c, (-.4, 0, .4)): put(Wa, pad(m-12, 4*bt+1.2), t, .35 if t < back else .3, pn)
    k += 1; t = k*bt/2
for m, d in ((50, 0), (57, 0), (62, .05), (66, .1), (69, .15)): put(Wa, pad(m, odd-back+.9), back-.1+d, .75)
for j, m in enumerate((74, 78, 81)): put(Pl, piano(m), back+j*bt, .5)
def wet(x, g, s=.9):
    ir = rs.standard_normal((int(s*SR), 2)) * np.exp(-T(s)*6)[:, None]; ir = np.stack([lp(hp(ir[:, i], 300), 5200) for i in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0))
    return x + g*np.stack([fftconvolve(x[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
def env(pts): x, y = zip(*pts); return np.interp(np.arange(N)/SR, x, y)[:, None]
g = env([(0, 1), (hit-.05, 1), (hit+.05, .06), (back-.35, .06), (back-.1, 1), (D, 1)])   # the pulse stops for the wave
M = (Lo*.7 + wet(Hi*.16, .2) + wet(Pl*.42, .3) + wet(Wa*.5, .3))*g; M *= .16/np.sqrt((M**2).mean())
def boom(f, d=1.4, k=3.2): t = T(d); return np.sin(2*np.pi*(f*t + f*1.4*(1-np.exp(-t*9))/9))*np.exp(-t*k)*np.minimum(1, t/.003)
def crash(): t = T(2.6); return (lp(rs.standard_normal(len(t)), 1500)*1.5+.25*hp(rs.standard_normal(len(t)), 2500))*np.minimum(1, t/.12)*np.exp(-t*1.5)*.55+boom(42, 2.6, 2)
def pen(): t = T(.3); return hp(lp(rs.standard_normal(len(t)), 5200), 1500)*np.sin(np.pi*t/.3)**2*(.6+.4*np.sin(2*np.pi*23*t))
def stamp(): t = T(.45); return boom(70, .45, 11)+.5*lp(rs.standard_normal(len(t)), 1800)*np.exp(-t*38)
def slap(): t = T(.4); return lp(rs.standard_normal(len(t)), 2600)*np.exp(-t*34)*1.1+.7*np.sin(2*np.pi*(150*t+30*(1-np.exp(-t*30))/30))*np.exp(-t*20)
cues = [(.04, 'pen_circle', pen(), .3), (hit-.12, 'wave_hit', crash(), .85), (w(5, 8)-.04, 'stolen_stamp', stamp(), .7), (w(5, 23)-.03, 'fish_slap', slap(), .7)]
X = np.zeros((N, 2)); [put(X, x, t, a) for t, _, x, a in cues]; X = wet(X, .14)
sea, sr = sf.read(sys.argv[2]); sea = sea.mean(1) if sea.ndim > 1 else sea; t0 = w(4, 6)-.05; s0 = 21.2+116/30; d = back-t0+.3
sea = np.interp(np.arange(int(d*SR))/SR, np.arange(int(d*sr))/sr, sea[int(s0*sr):int(s0*sr)+int(d*sr)]); q = np.arange(len(sea))/SR
put(X, lp(sea, 800)*np.interp(q, [0, .4, d-.5, d], [0, 1, 1, 0]), t0, .55)
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N)/SR, np.arange(len(v))/sr, v); sf.write(f'{W}/v48.wav', v, SR)
v = hp(v, 70); v *= .125/np.sqrt((v[np.abs(v) > .01]**2).mean())
e = np.sqrt(np.maximum(lp(v**2, 4), 1e-9)); M *= (1 - .45*np.clip(e/.07, 0, 1))[:, None]
sp = e > .03; M *= 10**(-15/20)*.125/np.sqrt((M[sp]**2).mean())
for n, x in (('music_ducked', M), ('sfx', X), ('voice_mix', np.stack([v, v], 1))): sf.write(f'{W}/{n}.wav', x, SR)
sf.write(f'{W}/mix_raw.wav', (M + X*.5 + v[:, None])*.8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
json.dump([{'t': round(c[0], 2), 'name': c[1]} for c in cues], open(f'{W}/cues.json', 'w')); print(json.load(open(f'{W}/cues.json')))
