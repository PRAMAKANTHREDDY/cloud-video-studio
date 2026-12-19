"""Sound bed for map_reveal (synthesised, no licences): faint projector hum, one soft paper swell on the opening
camera release, and a low sub-thump on each key beat (people touching down). Channel rule: sound only on key
beats, never on every change.

    make_sfx(path, duration, thumps=[1.8, 1.95], swell=True, hum=True)
"""
import wave
import numpy as np


def _lp(x, a):
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc)
        y[i] = acc
    return y


def make_sfx(path, duration, thumps=(), swell=True, hum=True, sr=48000, seed=7):
    n = int(sr * duration)
    t = np.arange(n) / sr
    rng = np.random.default_rng(seed)
    mix = np.zeros(n)
    if hum:
        mix += 0.012 * np.sin(2 * np.pi * 50 * t) + 0.006 * np.sin(2 * np.pi * 100 * t) + 0.003 * np.sin(2 * np.pi * 150 * t)
        crk = (rng.random(n) < 0.0009) * rng.normal(0, 0.05, n)
        mix += _lp(crk, 0.3) + 0.004 * _lp(rng.normal(0, 1, n), 0.05)
    if swell:
        nz = rng.normal(0, 1, n)
        band = _lp(nz, 0.35) - _lp(nz, 0.04)
        env = np.clip(t / 0.08, 0, 1) * np.exp(-np.clip(t - 0.08, 0, None) / 0.28) * (t < 1.2)
        mix += 0.22 * band * env
    click_src = _lp(rng.normal(0, 1, n), 0.6)
    for i, t0 in enumerate(thumps):
        tt = np.clip(t - t0, 0, None)
        on = t >= t0
        f = 48 + 32 * np.exp(-tt / 0.05)
        ph = 2 * np.pi * np.cumsum(f * on) / sr
        gain = 0.75 if i == 0 else 0.6
        mix += on * gain * np.sin(ph) * np.exp(-tt / 0.22) * np.clip(tt / 0.004, 0, 1)
        mix += on * 0.08 * click_src * np.exp(-tt / 0.01)
    mix = np.tanh(mix * 1.2) * 0.8
    pcm = (np.stack([mix, mix], 1) * 32767).astype('<i2')
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())
