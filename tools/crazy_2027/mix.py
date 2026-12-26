"""Original score, key sounds and voice for the 2027 crazy year Short. mix.py work_dir
Lively plucks, bass and a light beat; the eclipse breathes, and the last chapter turns darker. All synthesised here."""
import sys, json, subprocess, os
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
W = sys.argv[1]
J = json.load(open(f'{W}/lines.json')); L = J['L']; SR = 48000; D = J['T']; N = int(round(D * SR)); rs = np.random.default_rng(27)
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
CH = [(40, (64, 67, 71)), (36, (64, 67, 72)), (43, (62, 67, 71)), (38, (62, 66, 69))]   # Em C G D
bt = 60 / 118; bar = 4 * bt; Pl, Ba, Pa, Dr = (np.zeros((N, 2)) for _ in range(4))
def pluck(m, d=.55):
    t = T(d); f = hz(m); return (np.sin(2*np.pi*f*t + 1.6*np.exp(-t*16)*np.sin(2*np.pi*2*f*t)) + .25*np.sin(2*np.pi*4*f*t)*np.exp(-t*30)) * np.exp(-t*7.5) * np.minimum(1, t/.004)
def bass(m, d): t = T(d); f = hz(m); return lp(np.tanh(1.6*(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))), 700) * np.exp(-t*2.2) * np.minimum(1, t/.005) * np.minimum(1, (d-t)/.03)
def kick(): t = T(.32); return np.sin(2*np.pi*(48*t+60*(1-np.exp(-t*34))/34)) * np.exp(-t*12)
def hat(): t = T(.06); return hp(rs.standard_normal(len(t)), 7500) * np.exp(-t*85)
def clap(): t = T(.2); return lp(hp(rs.standard_normal(len(t)), 900), 5200) * np.exp(-t*24)
for b in range(int(D / bar) + 1):
    r, c = CH[b % 4]; t = b * bar
    for m, pn in zip(c, (-.4, 0, .4)): put(Pa, pad(m - 12, bar + 1.2), t, .3, pn)
    for k in range(16):
        if (k * 5 + b) % 16 in (0, 3, 5, 6, 8, 11, 13): put(Pl, pluck(c[(k + b) % 3] + (12 if k % 5 == 0 else 0)), t + k*bt/4, .7 if k % 4 else 1, (-.35, .35)[k % 2])
    for k in (0, 1.5, 2.5, 3): put(Ba, bass(r, bt*.9), t + k*bt, 1)
    for k in range(4): put(Dr, kick(), t + k*bt, 1); put(Dr, hat(), t + (k+.5)*bt, .28, .2)
    for k in (1, 3): put(Dr, clap(), t + k*bt, .32)
def wet(x, g, s=1.6):
    ir = rs.standard_normal((int(s*SR), 2)) * np.exp(-T(s)*3.4)[:, None]; ir = np.stack([lp(hp(ir[:, i], 300), 5200) for i in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0))
    return x + g*np.stack([fftconvolve(x[:, i], ir[:, i])[:N] for i in (0, 1)], 1)
def env(pts): x, y = zip(*pts); return np.interp(np.arange(N)/SR, x, y)[:, None]
g = lambda i, p=0: L[i]['ph'][p][0]
e0, e1 = g(3, 1), g(3, 4)                         # the eclipse: drums out, pads up; from the shock on: pads stay up, plucks thinner
k0 = L[5]['t0']
dr = env([(0, .9), (e0-.1, .9), (e0, 0), (e1-.05, 0), (e1, .9), (k0-.25, .9), (k0-.2, 0), (k0+1.1, 0), (k0+1.2, 1.05), (D, 1.05)])
me = env([(0, 1), (e0, 1), (e0+.4, .4), (e1, .4), (e1+.2, 1), (k0-.2, 1), (k0, .3), (k0+1.2, .55), (D, .8)])
pd = env([(0, .5), (e0, .5), (e0+.5, 1.5), (e1, 1.4), (e1+.4, .5), (k0-.1, .5), (k0+.2, 1.2), (D, 1.0)])
M = wet(Pl*.26, .4)*me + wet(Pa*.6, .3)*pd + Ba*.3*(.45+.55*me) + Dr*.42*dr; M *= .16/np.sqrt((M**2).mean())
def boom(f, d=2.4, k=2.0): t = T(d); return np.sin(2*np.pi*(f*t + f*1.4*(1-np.exp(-t*9))/9))*np.exp(-t*k)*np.minimum(1, t/.003)
def hit(): t = T(2.6); return .95*boom(41, 2.6, 1.8) + .22*lp(rs.standard_normal(len(t)), 1500)*np.exp(-t*8)
def alert():                                        # our own three-note tone, not a copy of any real emergency siren
    o = np.zeros(int(1.0*SR))
    for k, m in enumerate((81, 88, 85, 88)): t = T(.17); y = (np.sin(2*np.pi*hz(m)*t)+.35*np.sin(4*np.pi*hz(m)*t))*np.minimum(1, t/.006)*np.minimum(1, (.17-t)/.05); i = int(k*.18*SR); o[i:i+len(y)] += y
    h = hit(); n = max(len(o), len(h)); return np.pad(o*.34, (0, n-len(o))) + np.pad(h, (0, n-len(h)))
def low(): return hit()*.8
def chime(): t = T(1.8); return .32*sum(np.sin(2*np.pi*hz(m)*np.maximum(0, t-k*.09))*np.exp(-np.maximum(0, t-k*.09)*3.2)*(t > k*.09) for k, m in enumerate((74, 78, 81, 86)))
def click(): t = T(.12); return .7*(np.sin(2*np.pi*1450*t)*np.exp(-t*70) + .6*np.sin(2*np.pi*420*t)*np.exp(-t*45))
def swell():                                        # the shadow arriving: a slow airy rise into a soft low bloom
    t = T(1.5); n = lp(hp(rs.standard_normal(len(t)), 250), 2200) * (t/1.5)**2.2 * np.minimum(1, (1.5-t)/.06) * .32; h = boom(49, 2.4, 1.6)*.8; o = np.zeros(len(n)+len(h)); o[:len(n)] += n; o[len(n)-1:len(n)-1+len(h)] += h; return o
cues = [(0.0, 'deep_hit', hit(), .6), (g(2, 5)+.55, 'dock_click', click(), .7), (g(3, 2)-1.5, 'eclipse_swell', swell(), .6), (g(4, 4), 'low_hit', low(), .5), (g(5, 0), 'alert_hit', alert(), .62), (g(5, 6), 'deep_hit_2', hit(), .7)]
X = np.zeros((N, 2)); [put(X, x, t, a) for t, _, x, a in cues]; X = wet(X, .14)
v, sr = sf.read(f'{W}/voice.wav'); v = np.interp(np.arange(N)/SR, np.arange(len(v))/sr, v); sf.write(f'{W}/v48.wav', v, SR)
v = hp(v, 70); v *= .125/np.sqrt((v[np.abs(v) > .01]**2).mean())
e = np.sqrt(np.maximum(lp(v**2, 4), 1e-9)); M *= (1 - .45*np.clip(e/.07, 0, 1))[:, None]
sp = e > .03; M *= 10**(-16/20)*.125/np.sqrt((M[sp]**2).mean())
for n, x in (('music_ducked', M), ('sfx', X), ('voice_mix', np.stack([v, v], 1))): sf.write(f'{W}/{n}.wav', x, SR)
sf.write(f'{W}/mix_raw.wav', (M + X*.5 + v[:, None])*.8, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}/mix_raw.wav', '-af', 'volume=1.5dB,alimiter=limit=0.84:level=0,loudnorm=I=-14.5:TP=-1.5:LRA=11:linear=true,aresample=48000', '-t', str(D), f'{W}/mix.wav'], check=True)
json.dump([{'t': round(c[0], 2), 'name': c[1]} for c in cues], open(f'{W}/cues.json', 'w')); print(json.load(open(f'{W}/cues.json')))
