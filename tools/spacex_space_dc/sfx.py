"""Procedural SFX + music bed (all original, generated in code). 48 kHz stereo WAV."""
import numpy as np, scipy.signal as ss, scipy.io.wavfile as wf, os, sys
SR = 48000
rng = np.random.default_rng(3)
os.makedirs('sfx', exist_ok=True)
t_ = lambda d: np.arange(int(d * SR)) / SR
def env(n, a, d, curve=4):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    e[na:] = np.exp(-curve * np.linspace(0, 1, n - na) * (n - na) / SR / max(d, 1e-3)); return e
def lp(x, f): b, a = ss.butter(2, f / (SR / 2), 'low'); return ss.lfilter(b, a, x)
def hp(x, f): b, a = ss.butter(2, f / (SR / 2), 'high'); return ss.lfilter(b, a, x)
def bp(x, lo, hi): b, a = ss.butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return ss.lfilter(b, a, x)
def save(name, x, st=None):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    s = np.stack([x, x], 1) if st is None else st
    wf.write(f'sfx/{name}.wav', SR, (s * 32767).astype(np.int16))

# pop: quick pitch-drop blip + click
t = t_(0.12); f = 900 * np.exp(-t * 25) + 300
save('pop', np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.05, 3) + 0.3 * rng.standard_normal(len(t)) * env(len(t), 0.0005, 0.004))
# whoosh: noise through a sweeping band-pass, stereo pan
t = t_(0.45); n = rng.standard_normal(len(t)); out = np.zeros(len(t))
for k in range(0, len(t), 480):
    c = 300 + 3500 * np.sin(np.pi * k / len(t)); seg = n[k:k + 960]
    out[k:k + 960] += bp(seg, max(80, c * 0.6), min(20000, c * 1.6))[:len(out[k:k + 960])] * np.hanning(len(seg))[:len(out[k:k + 960])]
e = np.sin(np.pi * np.linspace(0, 1, len(t))) ** 2; out *= e; pan = np.linspace(0, 1, len(t))
save('whoosh', out, np.stack([out * (1 - pan * 0.7), out * (0.3 + pan * 0.7)], 1) / (np.max(np.abs(out)) + 1e-9) * 0.9)
# cha-ching: two metallic bell hits + coin shimmer
t = t_(1.0); x = np.zeros(len(t))
for st, base in [(0.0, 2093), (0.12, 2637)]:
    i = int(st * SR); tt = t[: len(t) - i]
    bell = sum(np.sin(2 * np.pi * base * r * tt) * a for r, a in [(1, 1), (2.76, .5), (5.4, .3), (8.9, .15)]) * env(len(tt), 0.001, 0.35, 3)
    x[i:] += bell
x[:int(0.05 * SR)] += hp(rng.standard_normal(int(0.05 * SR)), 3000) * env(int(0.05 * SR), 0.0005, 0.02) * 0.6
save('chaching', x)
# ding (notification)
t = t_(0.7); save('ding', (np.sin(2 * np.pi * 1568 * t) + 0.4 * np.sin(2 * np.pi * 3136 * t)) * env(len(t), 0.002, 0.25, 3))
# bass drop: sub sweep 90->32 Hz with saturation
t = t_(1.6); f = 32 + 58 * np.exp(-t * 3); x = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * env(len(t), 0.003, 0.9, 2.2)
x[:int(.03 * SR)] += lp(rng.standard_normal(int(.03 * SR)), 2000) * 0.8
save('bassdrop', x)
# glass shatter: noise burst + random high tinkles
t = t_(1.2); x = hp(rng.standard_normal(len(t)), 2500) * env(len(t), 0.001, 0.12, 3)
for _ in range(40):
    i = int(rng.uniform(0.02, 0.9) * SR); d = int(0.08 * SR); fr = rng.uniform(3000, 9000); tt = np.arange(min(d, len(t) - i)) / SR
    x[i:i + len(tt)] += np.sin(2 * np.pi * fr * tt) * np.exp(-tt * 60) * rng.uniform(0.1, 0.4)
save('shatter', x)
# type click
t = t_(0.05); save('click', hp(rng.standard_normal(len(t)), 1500) * env(len(t), 0.0003, 0.008) + 0.5 * np.sin(2 * np.pi * 1800 * t) * env(len(t), 0.0003, 0.01))
# record scratch
t = t_(0.5); f = 400 + 900 * np.sin(2 * np.pi * 6 * t) ** 2; x = bp(rng.standard_normal(len(t)), 300, 3000) * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * env(len(t), 0.005, 0.3, 2)
save('scratch', x)
# riser 1.2 s
t = t_(1.2); f = 200 * (8 ** (t / 1.2)); x = 0.4 * np.sin(2 * np.pi * np.cumsum(f) / SR) + hp(rng.standard_normal(len(t)), 1500) * (t / 1.2) ** 2
x *= (t / 1.2) ** 1.5; save('riser', x)
# impact (short): kick + noise
t = t_(0.5); x = np.sin(2 * np.pi * np.cumsum(50 + 120 * np.exp(-t * 30)) / SR) * env(len(t), 0.001, 0.25, 2) + 0.3 * lp(rng.standard_normal(len(t)), 3000) * env(len(t), 0.001, 0.05)
save('impact', x)

# music bed: dark pulse 100 bpm, minor (D), length from argv
L = float(sys.argv[1]) if len(sys.argv) > 1 else 52; t = t_(L); beat = 60 / 100; x = np.zeros(len(t))
kick_t = t_(0.35); kick = np.sin(2 * np.pi * np.cumsum(45 + 90 * np.exp(-kick_t * 35)) / SR) * env(len(kick_t), 0.001, 0.2, 2)
hat_t = t_(0.05); hat = hp(rng.standard_normal(len(hat_t)), 7000) * env(len(hat_t), 0.0005, 0.02)
notes = [36.71, 36.71, 43.65, 32.70]  # D1 D1 F1 C1 (sub bass roots per bar)
pad_ch = [[146.8, 174.6, 220.0], [146.8, 174.6, 220.0], [174.6, 220.0, 261.6], [130.8, 164.8, 196.0]]
nb = int(L / beat) + 1
for b in range(nb):
    i = int(b * beat * SR)
    if i >= len(t): break
    seg = kick[: len(t) - i]; x[i:i + len(seg)] += 0.9 * seg
    for off in (0.5,):
        j = int((b + off) * beat * SR)
        if j < len(t): h = hat[: len(t) - j]; x[j:j + len(h)] += 0.15 * h
for bar in range(int(L / (4 * beat)) + 1):
    i = int(bar * 4 * beat * SR); n = min(int(4 * beat * SR), len(t) - i)
    if n <= 0: break
    tt = np.arange(n) / SR; root = notes[bar % 4]
    sub = 0.5 * np.sin(2 * np.pi * root * 2 * tt) * (0.6 + 0.4 * np.exp(-((tt % beat) * 6)))
    pad = sum(ss.sawtooth(2 * np.pi * fr * tt * d) for fr in pad_ch[bar % 4] for d in (0.997, 1.003)) * 0.05
    x[i:i + n] += sub + lp(pad, 900) * np.minimum(1, tt / 0.4) * np.minimum(1, (n / SR - tt) / 0.3)
x = lp(x, 6000); x = x / np.max(np.abs(x)) * 0.8
wf.write('sfx/music.wav', SR, (np.stack([x, x], 1) * 32767).astype(np.int16))
print('sfx done')

# ---- extra for SpaceX short ----
rng2 = np.random.default_rng(9)
# electric crackle 0.9 s
t = t_(0.9); x = np.zeros(len(t))
for _ in range(70):
    i = int(rng2.uniform(0, 0.85) * SR); d = int(rng2.uniform(.004, .03) * SR); x[i:i + d] += hp(rng2.standard_normal(min(d, len(t) - i)), 2000) * rng2.uniform(.3, 1)
x += 0.3 * np.sign(np.sin(2 * np.pi * 100 * t)) * (rng2.random(len(t)) < .3) * env(len(t), .01, .6, 2)
save('crackle', x)
# alarm: two-tone siren 1.0 s
t = t_(1.0); f = np.where((t * 4).astype(int) % 2 == 0, 880, 660); save('alarm', np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 * env(len(t), .005, 1.5, 1))
# tick
t = t_(0.03); save('tick', np.sin(2 * np.pi * 3000 * t) * env(len(t), .0003, .006))
# stamp thud
t = t_(0.4); save('stamp', np.sin(2 * np.pi * np.cumsum(70 + 200 * np.exp(-t * 40)) / SR) * env(len(t), .001, .15, 2) + 0.6 * lp(rng2.standard_normal(len(t)), 1200) * env(len(t), .001, .03))
# deep space drone bed
L2 = float(sys.argv[1]) if len(sys.argv) > 1 else 60; t = t_(L2)
dr = sum(np.sin(2 * np.pi * f0 * t + 0.3 * np.sin(2 * np.pi * .07 * t * (k + 1))) * a for k, (f0, a) in enumerate([(55, .5), (82.4, .3), (110, .2), (164.8, .12)]))
dr += 0.15 * lp(rng2.standard_normal(len(t)), 400) * (0.6 + 0.4 * np.sin(2 * np.pi * .1 * t))
dr = dr / np.max(np.abs(dr)) * .8; wf.write('sfx/drone.wav', SR, (np.stack([dr, dr], 1) * 32767).astype(np.int16))
print('extra sfx done')
