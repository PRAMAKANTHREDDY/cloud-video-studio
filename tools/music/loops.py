"""Original 12 second loops played with recorded instruments (VSCO-2-CE, CC0). Every note tail and the room sound
wrap around the loop end, so a loop repeats without a gap. Usage: loops.py <samples dir> <out dir>"""
import glob
import json
import os
import sys

import librosa
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
BAR = 3.0  # 80 BPM, 4/4
L = int(12 * SR)
SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
G = lambda pat: sorted(glob.glob(f"{SRC}/s*/package/**/{pat}", recursive=True))  # noqa: E731
SETS = {"spic": "spic_*_v1_*.wav", "spicf": "spic_*_v2_*.wav", "cello": "susvib_*_v1_1.wav", "vln": "VlnEns_susVib_*_v1.wav",
        "piano": "Player_dyn2_*.wav", "horn": "F Horn/**/*v1*.wav", "tbn": "tenortbn_sus_*_v1_1.wav"}
CACHE = f"{OUT}/_pitch.json"
PITCH = json.load(open(CACHE)) if os.path.exists(CACHE) else {}


def load(p):
    x, _ = librosa.load(p, sr=SR, mono=False)
    x = np.atleast_2d(x)
    x = np.repeat(x, 2, 0) if len(x) == 1 else x[:2]
    e = np.abs(x).max(0)
    s = int(np.argmax(e > e.max() * .06))
    return x[:, max(0, s - 240):]


def pitch(p, x):
    if p not in PITCH:
        y = librosa.resample(x.mean(0)[: 2 * SR], orig_sr=SR, target_sr=16000)
        f, _, pr = librosa.pyin(y, fmin=26, fmax=2200, sr=16000, frame_length=4096)
        ok = ~np.isnan(f)
        PITCH[p] = float(librosa.hz_to_midi(np.median(f[ok]))) if ok.sum() > 3 else -1
    return PITCH[p]


INST = {}
for k, pat in SETS.items():
    INST[k] = []
    for p in G(pat):
        x = load(p)
        m = pitch(p, x)
        if m > 0:
            INST[k].append((m, x / np.abs(x).max()))
json.dump(PITCH, open(CACHE, "w"))
WOOD = [load(p) for p in G("wood_click_pp_*.wav")]
TIMP = [load(p) for p in G("Timpani1_Hit*.wav")]
rng = np.random.default_rng(7)
flt = lambda x, kind, c, n=2: sosfilt(butter(n, c, kind, fs=SR, output="sos"), x)  # noqa: E731


def add(m, x, t, g, pan=0.0):
    """mix a sound in and wrap what runs past the loop end"""
    x = x * g * np.array([[1 - max(0, pan)], [1 + min(0, pan)]])
    i = np.arange(x.shape[1]) + int(round(t * SR))
    for c in range(2):
        np.add.at(m[c], i % L, x[c])


def note(m, k, n, t, d, g, pan=0.0, att=0.0, rel=.15, lp=None):
    d = float(d)
    near = sorted(INST[k], key=lambda s: abs(s[0] - n))
    near = [s for s in near if abs(s[0] - n) < abs(near[0][0] - n) + .6]
    p, x = near[rng.integers(len(near))]
    r = 2 ** ((n - p) / 12)
    N = min(int((d + rel) * SR), int(x.shape[1] / r) - 2)
    y = np.stack([np.interp(np.arange(N) * r, np.arange(x.shape[1]), c) for c in x])
    e = np.ones(N)
    if att:
        a = min(N, int(att * SR))
        e[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    q = min(N, int(rel * SR))
    e[-q:] *= np.cos(np.linspace(0, np.pi / 2, q)) ** 2
    y = y * e
    if lp:
        y = flt(y, "low", lp)
    add(m, y, t + rng.normal(0, .004), g * rng.uniform(.88, 1.08), pan)


def swell(m, k, n, t, d, g, pan=0.0, lp=None):
    note(m, k, n, t, d, g, pan, att=d * .45, rel=d * .5, lp=lp)


def sub(m, n, t, d, g):
    u = np.arange(int(d * SR)) / SR
    g *= .55
    x = np.sin(2 * np.pi * librosa.midi_to_hz(n) * u) * np.minimum(u / .04, 1) * np.exp(-u / (d * .45)) * np.clip((d - u) / .08, 0, 1)
    add(m, np.stack([x, x]), t, g)


def tick(m, t, g, pan=.2):
    add(m, flt(WOOD[rng.integers(len(WOOD))] / .2, "high", 700), t, g, pan)


def hall(m, wet, decay=.55, lp=4200):
    n = int(3.2 * SR)
    ir = rng.normal(size=(2, n)) * np.exp(-np.arange(n) / SR / decay)
    ir = flt(flt(ir, "low", lp), "high", 180)
    ir[:, : int(.018 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
    k = np.zeros((2, L))
    k[:, :n] = ir
    w = np.fft.irfft(np.fft.rfft(m) * np.fft.rfft(k), n=L)
    return m + w * wet


def finish(name, m, wet, lufs=-20.0):
    # tilt: lift the plucks and strings a little so they are heard on a phone speaker
    f = np.fft.rfftfreq(L, 1 / SR)
    m = np.fft.irfft(np.fft.rfft(m) * 10 ** (6.5 / 20 / (1 + (900 / np.maximum(f, 1)) ** 2)), n=L)
    m = hall(m, wet)
    m = np.fft.irfft(np.fft.rfft(m) * (np.fft.rfftfreq(L, 1 / SR) > 28), n=L)
    long = np.tile(m, 4)
    tmp = f"{OUT}/_t.wav"
    sf.write(tmp, (long / np.abs(long).max() * .5).T, SR)
    import re
    import subprocess
    e = subprocess.run(["ffmpeg", "-nostats", "-i", tmp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    g = 10 ** ((lufs - float(re.findall(r"I:\s+(-[\d.]+)", e)[-1])) / 20)
    long = long / np.abs(long).max() * .5 * g
    pk = np.abs(long).max()
    long = long if pk < .9 else np.tanh(long / .9) * .9
    sf.write(f"{OUT}/{name}_loop_12s.wav", long[:, :L].T, SR, subtype="PCM_24")
    sf.write(f"{OUT}/{name}_48s.wav", long.T, SR)
    os.remove(tmp)
    d = np.abs(long[:, L] - long[:, L - 1]).max()
    print(name, "peak", round(float(np.abs(long).max()), 2), "step at the join", round(float(d), 5),
          "largest step inside", round(float(np.abs(np.diff(long[:, :L])).max()), 5))


E8, S16 = BAR / 8, BAR / 16

# 1. CURIOUS: felt piano figure, soft short cellos, clock tick, one high string line. D minor
m = np.zeros((2, L))
CH = [(38, [50, 57, 62, 64, 65, 64, 62, 57]), (34, [46, 53, 58, 62, 65, 62, 58, 53]),
      (41, [53, 57, 60, 65, 67, 65, 60, 57]), (36, [48, 55, 60, 62, 64, 62, 60, 55])]
for b, (root, fig) in enumerate(CH):
    T = b * BAR
    for i, n in enumerate(fig):
        note(m, "piano", n, T + i * E8, 1.1, .36 if i % 4 == 0 else .26, pan=-.15 + .04 * i, rel=.5, lp=4200)
    for i in range(8):
        note(m, "spic", root + 12, T + i * E8, .3, .15 if i in (0, 3, 6) else .08, pan=.18)
    for i in range(4):
        tick(m, T + i * BAR / 4, .030 if i % 2 else .045)
    sub(m, root, T, 1.6, .16)
    sub(m, root, T + 4.5 * E8, .9, .09)
    note(m, "cello", root + 12, T, BAR, .06, pan=.1, att=.35, rel=.5)
for n, t, d in ((81, 0, 3.4), (77, 3, 3.4), (79, 6, 3.4), (76, 9, 3.6)):
    swell(m, "vln", n, t, d, .075, pan=-.25, lp=5200)
finish("1_curious", m, .55)

# 2. INVESTIGATION: running sixteenth cellos, low brass swells, soft drum. E minor
m = np.zeros((2, L))
CH = [(40, [52, 59, 55, 59, 52, 59, 54, 59]), (36, [48, 55, 52, 55, 48, 55, 54, 55]),
      (43, [55, 62, 59, 62, 55, 62, 57, 62]), (38, [50, 57, 54, 57, 50, 57, 55, 57])]
for b, (root, fig) in enumerate(CH):
    T = b * BAR
    for i in range(16):
        ac = i in (0, 3, 6, 10, 12)
        note(m, "spicf" if ac else "spic", fig[i % 8], T + i * S16, .22, .30 if ac else .16, pan=.22 * (-1) ** i)
    for i in (0, 6, 10):
        note(m, "spicf", root, T + i * S16, .4, .16)
    sub(m, root - 12 if root > 41 else root, T, 1.2, .16)
    sub(m, root - 12 if root > 41 else root, T + 6 * S16, .8, .11)
    for i in range(8):
        tick(m, T + i * E8, .018 if i % 2 else .034, pan=-.25)
    swell(m, "tbn", root + 12, T + .2, BAR, .05, pan=.15, lp=1800)
    note(m, "piano", root + 24, T, 2.4, .24, rel=.6, lp=4500)
    note(m, "piano", root + 36, T, 2.4, .18, rel=.6, lp=5000)
for n, t in ((71, 1.5), (72, 4.5), (74, 7.5), (69, 10.5)):
    swell(m, "vln", n, t, 2.6, .09, pan=-.2, lp=5000)
add(m, flt(TIMP[0] / np.abs(TIMP[0]).max(), "low", 900), 0, .16)
finish("2_investigation", m, .42)

# 3. HOME: slow piano and warm strings for the family parts. A minor
m = np.zeros((2, L))
CH = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]
MEL = [(0, 76), (.75, 72), (1.5, 74), (3, 72), (4.5, 69), (6, 67), (6.75, 72), (7.5, 76), (9, 74), (10.5, 71)]
for b, (root, tri) in enumerate(CH):
    T = b * BAR
    note(m, "piano", root, T, 2.8, .14, rel=.7, lp=2200)
    note(m, "piano", root - 12 if root > 44 else root, T + 1.5, 1.4, .08, rel=.6, lp=1800)
    note(m, "cello", root if root > 42 else root + 12, T, BAR, .07, att=.6, rel=.8, pan=.1)
    for q, n in enumerate(tri):
        swell(m, "vln" if n > 58 else "cello", n, T, BAR + .8, .06, pan=-.3 + .25 * q, lp=3600)
    for i in (2, 3, 6, 7):
        note(m, "piano", tri[i % 3], T + i * E8, 1.0, .11, rel=.5, lp=3000, pan=-.2)
    sub(m, root - 12, T, 2.2, .08)
for t, n in MEL:
    note(m, "piano", n, t, 1.8, .30, rel=.7, lp=4500, pan=.08)
finish("3_home", m, .75)
