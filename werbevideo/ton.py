"""Tonspur fuer das Renovio-Werbevideo.

Alles wird hier synthetisch erzeugt (keine fremden Samples, keine fremde Musik):
Gong, Taiko, Flöte, Guzheng, Streicher, Chor, Blech, Wind und Effekte.
Die Musik ist eine eigene Komposition im Stil epischer Fantasy-Intros.
Die Zeitpunkte kommen aus cues.json (zeitplan.py).

Aufruf:  python3 ton.py [ausgabe.wav]
"""
import json
import os
import sys

import numpy as np
import pyloudnorm
import soundfile as sf
from scipy.ndimage import minimum_filter1d
from scipy.signal import fftconvolve, resample_poly, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
CUES = json.load(open(os.path.join(HERE, "cues.json")))
EV = CUES["ev"]
DUR = CUES["duration"]
RNG = np.random.default_rng(7)

# ---------------------------------------------------------------- Grundlagen

NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def nf(name):
    """Notenname -> Frequenz, z. B. 'D4', 'Bb2', 'F#5'."""
    s = NOTE[name[0]]
    rest = name[1:]
    while rest and rest[0] in "#b":
        s += 1 if rest[0] == "#" else -1
        rest = rest[1:]
    midi = 12 * (int(rest) + 1) + s
    return 440.0 * 2 ** ((midi - 69) / 12)


def tt(dur):
    return np.arange(int(dur * SR)) / SR


def biquad(kind, f, q=0.707, gain_db=0.0):
    f = float(np.clip(f, 10, SR * 0.45))
    w0 = 2 * np.pi * f / SR
    c, s = np.cos(w0), np.sin(w0)
    al = s / (2 * q)
    A = 10 ** (gain_db / 40)
    if kind == "lp":
        b = [(1 - c) / 2, 1 - c, (1 - c) / 2]
        a = [1 + al, -2 * c, 1 - al]
    elif kind == "hp":
        b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]
        a = [1 + al, -2 * c, 1 - al]
    elif kind == "bp":
        b = [al, 0.0, -al]
        a = [1 + al, -2 * c, 1 - al]
    elif kind == "peak":
        b = [1 + al * A, -2 * c, 1 - al * A]
        a = [1 + al / A, -2 * c, 1 - al / A]
    elif kind in ("ls", "hs"):
        sq = 2 * np.sqrt(A) * al
        if kind == "ls":
            b = [A * ((A + 1) - (A - 1) * c + sq), 2 * A * ((A - 1) - (A + 1) * c), A * ((A + 1) - (A - 1) * c - sq)]
            a = [(A + 1) + (A - 1) * c + sq, -2 * ((A - 1) + (A + 1) * c), (A + 1) + (A - 1) * c - sq]
        else:
            b = [A * ((A + 1) + (A - 1) * c + sq), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - sq)]
            a = [(A + 1) - (A - 1) * c + sq, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - sq]
    else:
        raise ValueError(kind)
    return np.array([[b[0] / a[0], b[1] / a[0], b[2] / a[0], 1.0, a[1] / a[0], a[2] / a[0]]])


def filt(x, kind, f, q=0.707, gain_db=0.0, order=1):
    sos = np.vstack([biquad(kind, f, q, gain_db)] * order)
    return sosfilt(sos, x, axis=-1)


def tv_filt(x, kind, fc, q=0.707, block=128):
    """Zeitveränderliches Filter (Frequenzverlauf fc pro Sample)."""
    fc = np.broadcast_to(np.asarray(fc, dtype=float), x.shape)
    y = np.empty_like(x)
    zi = np.zeros((1, 2))
    for i in range(0, len(x), block):
        sos = biquad(kind, fc[i], q)
        y[i:i + block], zi = sosfilt(sos, x[i:i + block], zi=zi)
    return y


def noise(n, rng=RNG):
    return rng.standard_normal(n)


def pink(n, rng=RNG):
    w = np.fft.rfft(rng.standard_normal(n))
    f = np.arange(len(w)) + 1.0
    x = np.fft.irfft(w / np.sqrt(f), n)
    return x / (np.std(x) + 1e-12)


def fade(x, fi=0.005, fo=0.02):
    n = x.shape[-1]
    a, b = int(fi * SR), int(fo * SR)
    env = np.ones(n)
    if a > 0:
        env[:a] = np.linspace(0, 1, a)
    if b > 0:
        env[-b:] *= np.linspace(1, 0, b)
    return x * env


def env_ar(n, a, r, curve=1.0):
    t = np.arange(n) / SR
    up = np.clip(t / max(a, 1e-4), 0, 1) ** curve
    tail = np.clip((n / SR - t) / max(r, 1e-4), 0, 1)
    return up * tail


def saw(freq):
    """Bandbegrenzte Sägezahnwelle (PolyBLEP), freq als Array."""
    dt = np.asarray(freq) / SR
    ph = np.cumsum(dt) % 1.0
    y = 2 * ph - 1
    m = ph < dt
    t1 = ph[m] / dt[m]
    y[m] -= t1 + t1 - t1 * t1 - 1
    m = ph > 1 - dt
    t2 = (ph[m] - 1) / dt[m]
    y[m] -= t2 * t2 + t2 + t2 + 1
    return y


def pan2(x, pan):
    th = (np.clip(pan, -1, 1) + 1) * np.pi / 4
    return np.vstack([x * np.cos(th), x * np.sin(th)])


# ---------------------------------------------------------------- Busse

N = int((DUR + 1.0) * SR)


class Bus:
    def __init__(self):
        self.x = np.zeros((2, N))

    def add(self, sig, t, gain=1.0, pan=0.0):
        if sig.ndim == 1:
            sig = pan2(sig, pan)
        i = int(round(t * SR))
        if i < 0:
            sig = sig[:, -i:]
            i = 0
        n = min(sig.shape[1], N - i)
        if n > 0:
            self.x[:, i:i + n] += gain * sig[:, :n]


MUSIC, VERB, SFX, VOICE, VVERB = Bus(), Bus(), Bus(), Bus(), Bus()


def play(sig, t, gain=1.0, pan=0.0, send=0.25, bus=None):
    (bus or MUSIC).add(sig, t, gain, pan)
    if send > 0:
        VERB.add(sig, t, gain * send, pan)


def sfx(sig, t, gain=1.0, pan=0.0, send=0.2):
    play(sig, t, gain, pan, send, bus=SFX)


# ---------------------------------------------------------------- Instrumente

GONG_RATIOS = [1.00, 1.59, 2.14, 2.30, 2.65, 2.92, 3.16, 3.50, 3.88, 4.15, 4.60, 5.10, 5.40, 5.95,
               6.32, 6.85, 7.40, 8.10, 8.70, 9.30, 10.1, 11.0, 12.2, 13.5, 14.9, 16.4, 18.0, 20.0,
               22.3, 25.0, 28.0, 31.0, 35.0, 39.0, 44.0, 50.0, 56.0, 63.0]


def gong(f0=82.0, dur=8.0, bright=1.0, wash=1.0, seed=1):
    rng = np.random.default_rng(seed)
    t = tt(dur)
    out = np.zeros((2, len(t)))
    for k, r in enumerate(GONG_RATIOS):
        f = f0 * r * (1 + rng.uniform(-0.012, 0.012))
        if f > 9000:
            break
        tau = 7.5 * (f0 / f) ** 0.55 * rng.uniform(0.75, 1.25)
        rise = 0.004 + 0.35 * (1 - np.exp(-f / 1800)) * rng.uniform(0.5, 1.3)
        amp = rng.uniform(0.55, 1.0) / (1 + 0.12 * k) * (1 if k else 0.6)
        amp *= (f / 1000) ** (0.25 * (bright - 1)) if f > 1000 else 1.0
        env = (1 - np.exp(-t / rise)) * np.exp(-t / tau)
        d = rng.uniform(0.0008, 0.004)
        p1, p2 = rng.uniform(0, 2 * np.pi, 2)
        s = np.sin(2 * np.pi * f * t + p1) + 0.6 * np.sin(2 * np.pi * f * (1 + d) * t + p2)
        out += pan2(amp * env * s, rng.uniform(-0.55, 0.55))
    # Rauschen der hohen Moden ("Wash"), blüht nach dem Schlag auf
    nz = filt(filt(noise(len(t), rng), "bp", 2600, 0.6), "lp", 7000)
    wenv = (1 - np.exp(-t / 0.35)) * np.exp(-t / 2.2)
    out += 0.22 * wash * np.vstack([nz, np.roll(nz, 997)]) * wenv
    # Schlägel
    thump = np.sin(2 * np.pi * 48 * t) * np.exp(-t / 0.18) + 0.5 * filt(noise(len(t), rng), "lp", 400) * np.exp(-t / 0.05)
    out += 0.9 * thump
    return fade(out / 6.0, 0.001, 0.3)


def taiko(f0=62.0, dur=1.8, vel=1.0, seed=2):
    rng = np.random.default_rng(seed)
    t = tt(dur)
    f = f0 * (1 + 1.3 * np.exp(-t / 0.03))
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / (0.42 * (0.7 + 0.3 * vel)))
    body2 = 0.32 * np.sin(1.59 * ph + 0.7) * np.exp(-t / 0.2)
    skin = filt(noise(len(t), rng), "bp", 700, 0.5) * np.exp(-t / 0.045) * 0.55
    click = filt(noise(len(t), rng), "hp", 2500) * np.exp(-t / 0.004) * 0.25
    s = np.tanh(1.6 * vel * (body + body2 + skin + click)) / np.tanh(1.6)
    return fade(s, 0.0005, 0.2)


def hand_drum(f0=170.0, dur=0.6, vel=1.0, seed=3):
    rng = np.random.default_rng(seed)
    t = tt(dur)
    f = f0 * (1 + 0.6 * np.exp(-t / 0.015))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11)
    skin = filt(noise(len(t), rng), "bp", 1500, 0.8) * np.exp(-t / 0.03) * 0.6
    return fade(vel * np.tanh(1.3 * (body + skin)), 0.0005, 0.05)


def flute(notes, breath=1.0, vib=1.0, seed=4):
    """notes: Liste (start_s, dauer_s, freq). Legato, wenn Noten direkt aneinander liegen."""
    rng = np.random.default_rng(seed)
    t0 = notes[0][0] - 0.05
    t1 = max(s + d for s, d, _ in notes) + 0.6
    t = tt(t1 - t0)
    n = len(t)
    freq = np.full(n, notes[0][2])
    amp = np.zeros(n)
    vibd = np.zeros(n)
    chiff = np.zeros(n)
    prev_end, prev_f = None, None
    for idx, (s, d, f) in enumerate(notes):
        i0, i1 = int((s - t0) * SR), int((s + d - t0) * SR)
        legato = prev_end is not None and abs(prev_end - s) < 0.01
        next_legato = idx + 1 < len(notes) and abs(notes[idx + 1][0] - (s + d)) < 0.01
        seg = np.arange(i1 - i0) / SR
        if legato:
            g = 0.045
            freq[i0:i1] = f + (prev_f - f) * np.exp(-seg / g)
            a = 1 - 0.25 * np.exp(-seg / 0.03)
        else:
            freq[i0:i1] = f * (1 - 0.022 * np.exp(-seg / 0.06))
            a = 1 - np.exp(-seg / 0.05)
            c0 = i0
            cl = int(0.035 * SR)
            chiff[c0:c0 + cl] += np.exp(-np.arange(cl) / SR / 0.012)
        rel = 1.0 if next_legato else np.clip((d - seg) / 0.07, 0, 1)
        amp[i0:i1] = np.maximum(amp[i0:i1], a * rel)
        vibd[i0:i1] = np.clip((seg - 0.22) / 0.35, 0, 1) * (1 if d > 0.45 else 0.3)
        freq[i1:] = f
        prev_end, prev_f = s + d, f
    # Ausklingen nach der letzten Note
    amp = np.convolve(amp, np.ones(int(0.012 * SR)) / int(0.012 * SR), mode="same")
    lfo = np.sin(2 * np.pi * 5.3 * t + rng.uniform(0, 6))
    f_now = freq * (1 + 0.0065 * vib * vibd * lfo)
    a_now = amp * (1 + 0.04 * vib * vibd * lfo)
    ph = 2 * np.pi * np.cumsum(f_now) / SR
    tone = np.sin(ph) + 0.16 * np.sin(2 * ph + 0.4) + 0.05 * np.sin(3 * ph + 1.1) + 0.02 * np.sin(4 * ph)
    nz = noise(n, rng)
    pitched_breath = filt(nz * (0.6 + 0.4 * np.sin(ph)), "bp", 2200, 0.5) * 0.11
    air = filt(nz, "hp", 5000) * 0.025
    ch = filt(nz, "bp", 3000, 1.2) * chiff * 0.5
    out = a_now * (tone + breath * (pitched_breath + air)) + ch * breath
    return t0, fade(out * 0.5, 0.002, 0.2)


def pluck(f, dur=2.4, bright=0.6, pos=0.17, bend=0.0, seed=5):
    """Gezupfte Saite (Guzheng-artig), modal synthetisiert; bend in Halbtönen nach 0,18 s."""
    rng = np.random.default_rng(seed)
    t = tt(dur)
    fc = f * 2 ** (bend * np.clip((t - 0.18) / 0.12, 0, 1) / 12)
    ph = 2 * np.pi * np.cumsum(fc) / SR
    out = np.zeros(len(t))
    k = 1
    while k * f < 9000 and k < 40:
        a = abs(np.sin(k * np.pi * pos)) / k ** (1.6 - bright)
        tau = 2.6 / (1 + 0.0011 * k * f) / (1 + 0.15 * (k - 1))
        inh = 1 + 0.00025 * k * k
        out += a * np.exp(-t / tau) * np.sin(k * inh * ph + rng.uniform(0, 6.28))
        k += 1
    out += filt(noise(len(t), rng), "hp", 1800) * np.exp(-t / 0.004) * 0.35
    body = filt(out, "peak", 220, 1.2, 3) * 0.6 + out * 0.4
    return fade(body * 0.35, 0.0005, 0.15)


def pad(freqs, dur, attack=0.8, release=1.2, cutoff=2200, detune=9, voices=4, trem=0.0, trem_rate=9.0,
        vowel=None, seed=6):
    """Streicher/Chor-Fläche aus verstimmten Sägezähnen; vowel='a' oder 'o' formt einen Chor."""
    rng = np.random.default_rng(seed)
    total = dur + release
    t = tt(total)
    out = np.zeros((2, len(t)))
    for f in freqs:
        for v in range(voices):
            cents = (v - (voices - 1) / 2) / max(voices - 1, 1) * 2 * detune + rng.uniform(-2, 2)
            fv = f * 2 ** (cents / 1200) * (1 + 0.0015 * np.sin(2 * np.pi * rng.uniform(0.15, 0.4) * t + rng.uniform(0, 6)))
            ph0 = rng.uniform(0, 1)
            x = saw(fv + 0 * ph0)
            out += pan2(x, rng.uniform(-0.7, 0.7))
    out /= np.sqrt(len(freqs) * voices)
    if vowel:
        fm = {"a": [(750, 6, 1.0), (1150, 8, 0.6), (2600, 10, 0.25)], "o": [(450, 6, 1.0), (800, 8, 0.5), (2600, 12, 0.12)]}[vowel]
        out = sum(g * filt(out, "bp", ff, q) for ff, q, g in fm) * 2.2
    out = filt(out, "lp", cutoff, 0.6, order=2)
    out = filt(out, "hp", 60)
    env = np.clip(t / attack, 0, 1) ** 1.5 * np.clip((total - t) / release, 0, 1)
    env = np.minimum(env, np.where(t < dur, 1.0, np.clip((total - t) / release, 0, 1)))
    if trem:
        env = env * (1 - trem * 0.5 * (1 + np.sin(2 * np.pi * trem_rate * t)))
    return out * env


def brass(freqs, dur, attack=0.05, release=0.6, peak_cut=1800, base_cut=250, dist=2.0, seed=7):
    rng = np.random.default_rng(seed)
    total = dur + release
    t = tt(total)
    x = np.zeros(len(t))
    for f in freqs:
        for c in (-7, 0, 6):
            x += saw(np.full(len(t), f * 2 ** ((c + rng.uniform(-1, 1)) / 1200)))
    x /= np.sqrt(3 * len(freqs))
    cut = base_cut + (peak_cut - base_cut) * (1 - np.exp(-t / 0.12)) * np.exp(-t / max(dur * 0.9, 0.2))
    y = tv_filt(x, "lp", cut, 0.9)
    y = np.tanh(dist * y) / np.tanh(dist)
    env = np.clip(t / attack, 0, 1) * np.clip((total - t) / release, 0, 1)
    env *= np.where(t < dur, 1.0, 1.0)
    return y * env


def bell(f, dur=3.0, seed=8):
    rng = np.random.default_rng(seed)
    t = tt(dur)
    out = np.zeros(len(t))
    for r, tau, a in [(1, 1.8, 1.0), (2.0, 1.2, 0.45), (2.76, 0.9, 0.5), (5.40, 0.45, 0.28), (8.93, 0.25, 0.18)]:
        if f * r < 16000:
            out += a * np.exp(-t / tau) * np.sin(2 * np.pi * f * r * t + rng.uniform(0, 6))
    return fade(out * 0.3, 0.001, 0.2)


def boom(dur=4.0, f_hi=110, f_lo=32, seed=9):
    rng = np.random.default_rng(seed)
    t = tt(dur)
    f = f_lo + (f_hi - f_lo) * np.exp(-t / 0.22)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 1.3)
    s += filt(noise(len(t), rng), "lp", 260, order=2) * np.exp(-t / 0.35) * 0.8
    s += filt(noise(len(t), rng), "bp", 1800, 0.7) * np.exp(-t / 0.05) * 0.3
    return fade(np.tanh(1.8 * s), 0.0005, 0.4)


def whoosh(dur=1.0, f0=300, f1=3000, peak=0.6, q=0.9, pan0=-0.6, pan1=0.6, seed=10):
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    x = noise(n, rng)
    u = np.linspace(0, 1, n)
    fc = f0 * (f1 / f0) ** u
    y = tv_filt(x, "bp", fc, q)
    env = np.where(u < peak, (u / peak) ** 2, ((1 - u) / (1 - peak)) ** 1.5)
    out = np.zeros((2, n))
    pan = pan0 + (pan1 - pan0) * u
    th = (pan + 1) * np.pi / 4
    out[0], out[1] = y * env * np.cos(th), y * env * np.sin(th)
    return out * 1.6


def cymbal(dur=3.0, seed=11):
    rng = np.random.default_rng(seed)
    t = tt(dur)
    x = filt(noise(len(t), rng), "hp", 3500, order=2)
    for _ in range(18):
        f = rng.uniform(3000, 12000)
        x += 0.15 * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t / rng.uniform(0.6, 2.0))
    return x * np.exp(-t / 1.1) * 0.5


def reverse_swell(dur=1.6, seed=12):
    c = cymbal(dur + 0.4, seed)[: int(dur * SR)]
    r = fade(c[::-1].copy(), 0.05, 0.004)
    return np.vstack([r, np.roll(r, 311)])


def riser(dur=2.8, seed=13):
    rng = np.random.default_rng(seed)
    t = tt(dur)
    u = t / dur
    nz = tv_filt(noise(len(t), rng), "bp", 400 * (12000 / 400) ** u, 1.2)
    tone = np.zeros(len(t))
    for f0 in (nf("D3"), nf("A3"), nf("D4")):
        f = f0 * 2 ** (u ** 1.5)
        tone += np.sin(2 * np.pi * np.cumsum(f) / SR)
    trem = 0.75 + 0.25 * np.sin(2 * np.pi * np.cumsum(4 + 18 * u ** 2) / SR)
    x = fade((0.8 * nz + 0.25 * tone * trem) * u ** 2.2, 0.01, 0.012)
    return np.vstack([x, np.roll(x, 211)])


def heartbeat(vel=1.0, seed=14):
    a = taiko(45, 0.6, 0.6 * vel, seed)
    b = taiko(42, 0.6, 0.45 * vel, seed + 1)
    out = np.zeros(int(0.9 * SR))
    out[: len(a)] += a
    i = int(0.27 * SR)
    out[i: i + len(b)] += b[: len(out) - i]
    return filt(out, "lp", 180, order=2) * 1.4


def wind(dur, seed=15):
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for ch in range(2):
        x = pink(n, rng)
        lfo = 0.5 + 0.5 * np.sin(2 * np.pi * (0.07 + 0.03 * ch) * t + rng.uniform(0, 6))
        lfo2 = 0.5 + 0.5 * np.sin(2 * np.pi * 0.19 * t + rng.uniform(0, 6))
        fc = 260 + 650 * lfo * (0.6 + 0.4 * lfo2)
        y = tv_filt(x, "bp", fc, 1.6, block=512)
        out[ch] = y * (0.45 + 0.55 * lfo2)
    return out * 0.9


def rumble(dur, seed=16):
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    x = filt(np.cumsum(noise(n, rng)) * 0.02, "lp", 120, order=2)
    x = filt(x, "hp", 25)
    x /= np.max(np.abs(x)) + 1e-9
    crack = np.zeros(n)
    for _ in range(int(dur * 14)):
        i = rng.integers(0, n - 2000)
        crack[i:i + 2000] += filt(noise(2000, rng), "bp", rng.uniform(600, 2500), 1.5) * np.exp(-np.arange(2000) / SR / 0.01) * rng.uniform(0.1, 0.4)
    return np.vstack([x + crack, x + np.roll(crack, 1300)])


def clang(f=880, dur=1.2, seed=17):
    rng = np.random.default_rng(seed)
    t = tt(dur)
    out = np.zeros(len(t))
    for r, tau, a in [(1, 0.7, 1.0), (2.32, 0.5, 0.7), (4.25, 0.3, 0.5), (6.63, 0.2, 0.35), (9.38, 0.12, 0.25)]:
        out += a * np.exp(-t / tau) * np.sin(2 * np.pi * f * r * t + rng.uniform(0, 6))
    out += filt(noise(len(t), rng), "hp", 3000) * np.exp(-t / 0.006) * 0.6
    return fade(out * 0.3, 0.0005, 0.1)


def flutter(dur=0.7, seed=18):
    rng = np.random.default_rng(seed)
    t = tt(dur)
    rate = rng.uniform(14, 26)
    am = (0.5 + 0.5 * np.sin(2 * np.pi * rate * t)) ** 2
    x = filt(noise(len(t), rng), "bp", rng.uniform(1800, 3500), 0.8) * am
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return x * env * 0.5


def pop(f=900, seed=19):
    t = tt(0.25)
    fr = f * (1 + 1.5 * np.exp(-t / 0.01))
    s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.05)
    return fade(s * 0.5, 0.0005, 0.03)


# --- Klänge der vier Elemente ---

def snd_water(seed=20):
    rng = np.random.default_rng(seed)
    n = int(2.0 * SR)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for _ in range(7):
        st = rng.uniform(0.0, 0.45)
        f0 = rng.uniform(550, 1100)
        d = tt(0.12)
        f = f0 * (1 + 1.3 * (1 - np.exp(-d / 0.02)))
        drop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-d / 0.035)
        i = int(st * SR)
        out[:, i:i + len(d)] += pan2(drop * rng.uniform(0.3, 0.7), rng.uniform(-0.7, 0.7))
    sw = tv_filt(noise(n, rng), "bp", 2600 * np.exp(-t / 0.5) + 500, 0.8)
    out += pan2(sw * (1 - np.exp(-t / 0.03)) * np.exp(-t / 0.35) * 0.7, 0)
    wave = filt(noise(n, rng), "lp", 700, order=2) * np.clip(t / 0.35, 0, 1) * np.exp(-t / 0.7)
    out += np.vstack([wave, np.roll(wave, 400)]) * 0.9
    return out


def snd_tile(seed=21):
    rng = np.random.default_rng(seed)
    n = int(1.6 * SR)
    out = np.zeros((2, n))
    for k, st in enumerate([0.0, 0.11, 0.21, 0.34]):
        f = rng.uniform(2000, 3000)
        d = tt(0.35)
        s = sum(a * np.exp(-d / tau) * np.sin(2 * np.pi * f * r * d) for r, a, tau in
                [(1, 1, 0.12), (1.71, 0.6, 0.08), (2.93, 0.4, 0.05), (4.3, 0.25, 0.03)])
        s += filt(noise(len(d), rng), "hp", 4000) * np.exp(-d / 0.003) * 0.5
        i = int(st * SR)
        out[:, i:i + len(d)] += pan2(s * (0.55 if k < 3 else 0.8), [-0.5, 0.4, -0.2, 0.2][k])
    d = tt(0.6)
    thud = np.sin(2 * np.pi * 72 * d) * np.exp(-d / 0.16) + filt(noise(len(d), rng), "lp", 500) * np.exp(-d / 0.04)
    scrape = filt(noise(len(d), rng), "bp", 550, 1.0) * np.sin(np.pi * np.clip(d / 0.3, 0, 1)) * 0.4
    out[:, :len(d)] += pan2(thud + scrape, 0)
    return out * 0.9


def snd_paint(seed=22):
    rng = np.random.default_rng(seed)
    out = whoosh(0.4, 600, 3800, 0.7, 1.2, -0.5, 0.5, seed) * 0.6
    out = np.pad(out, ((0, 0), (0, int(1.2 * SR))))
    d = tt(0.4)
    splat = filt(noise(len(d), rng), "lp", 1700, order=2) * np.exp(-d / 0.08) + np.sin(2 * np.pi * 140 * d) * np.exp(-d / 0.05)
    i = int(0.33 * SR)
    out[:, i:i + len(d)] += pan2(splat * 1.1, 0.1)
    for _ in range(5):
        j = i + int(rng.uniform(0.05, 0.4) * SR)
        dd = tt(0.08)
        out[:, j:j + len(dd)] += pan2(filt(noise(len(dd), rng), "lp", 2500) * np.exp(-dd / 0.015) * 0.3, rng.uniform(-0.8, 0.8))
    return out


def snd_zap(seed=23):
    rng = np.random.default_rng(seed)
    n = int(1.4 * SR)
    t = np.arange(n) / SR
    imp = (rng.random(n) < 180 / SR) * rng.uniform(-1, 1, n)
    crackle = filt(imp, "hp", 1500) * 3.0 * np.exp(-t / 0.35)
    flick = (rng.random(int(n / 480) + 1) > 0.35).repeat(480)[:n]
    buzz = np.tanh(3 * (saw(np.full(n, 110.0)) + 0.5 * saw(np.full(n, 220.5)))) * flick * np.exp(-t / 0.3) * 0.35
    d = tt(0.2)
    f = 3200 * (300 / 3200) ** (d / 0.2)
    zap = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-d / 0.08)
    out = np.vstack([crackle + buzz, np.roll(crackle, 97) + buzz])
    out[:, :len(d)] += pan2(zap * 0.6, 0)
    return filt(out, "hp", 120) * 0.8


# ---------------------------------------------------------------- Partitur

def chord_notes(names):
    return [nf(x) for x in names]


def score():
    g = [EV["g1"], EV["g2"], EV["g3"], EV["g4"]]

    # --- A: Die vier Elemente ---
    w = wind(13.0, 31)
    w *= np.clip(tt(13.0) / 2.0, 0, 1) * np.clip((13.0 - tt(13.0)) / 2.5, 0, 1)
    sfx(w, 0.0, 0.10, send=0.0)
    play(pad(chord_notes(["D2", "A2", "D3"]), 10.6, attack=4.0, release=1.6, cutoff=900, vowel="o", seed=40), 0.2, 0.30, send=0.4)
    elem = [snd_water(), snd_tile(), snd_paint(), snd_zap()]
    for i, gt in enumerate(g):
        play(gong(78 + 4 * i, 7.5, bright=1.0 + 0.1 * i, seed=50 + i), gt, 0.85, send=0.45)
        play(taiko(55, 2.0, 1.0, seed=60 + i), gt, 0.75, send=0.3)
        sfx(elem[i], gt, 0.42, send=0.3)
    play(reverse_swell(1.5, 70), EV["ring"] - 1.5, 0.35, send=0.2)
    play(gong(110, 6.0, bright=1.4, wash=0.6, seed=71), EV["ring"], 0.35, send=0.5)
    for j, nn in enumerate(["D6", "A5", "F6", "C6"]):
        play(bell(nf(nn), 2.5, seed=72 + j), EV["ring"] + 0.06 * j, 0.10, pan=-0.5 + j * 0.33, send=0.6)

    # --- B: Frieden (Guzheng, Flöte, Streicher) ---
    tb = EV["ring"]
    beat = 0.6
    arps = [["D3", "A3", "D4", "F4"], ["Bb2", "F3", "Bb3", "D4"], ["F3", "C4", "F4", "A4"], ["C3", "G3", "C4", "E4"],
            ["D3", "A3", "D4", "F4"]]
    for ci, notes in enumerate(arps):
        for k in range(4):
            st = tb + ci * 2 * beat + k * beat / 2
            if st > EV["turn"] - 0.15:
                break
            nm = notes[k] if k < 4 else notes[0]
            bend = 2.0 if (ci == 1 and k == 3) else 0.0
            play(pluck(nf(nm), 2.6, bright=0.55, bend=bend, seed=100 + ci * 4 + k), st, 0.46, pan=-0.35 + 0.23 * k, send=0.35)
    pads_b = [["D3", "F3", "A3"], ["Bb2", "D3", "F3"], ["F2", "C3", "A3"], ["C3", "E3", "G3"]]
    for ci, ch in enumerate(pads_b):
        st = tb + ci * 2 * beat
        d = 2 * beat + (0.3 if ci < 3 else EV["turn"] - (tb + 8 * beat))
        play(pad(chord_notes(ch), max(d, 0.6), attack=0.5, release=0.6, cutoff=1800, seed=110 + ci), st, 0.20, send=0.45)
    fb = tb + 0.55
    mel = [("A4", 1.0), ("D5", 1.0), ("E5", 0.5), ("F5", 0.5), ("E5", 1.0), ("D5", 1.5), ("C5", 0.5), ("A4", 2.0)]
    notes, s = [], fb
    for nm, b in mel:
        notes.append((s, b * beat, nf(nm)))
        s += b * beat
    t0, fl = flute(notes, seed=120)
    play(fl, t0, 0.34, pan=0.1, send=0.5)
    for k in range(4):
        play(hand_drum(160, 0.6, 0.5, seed=130 + k), tb + k * 2 * beat, 0.22, pan=-0.2, send=0.25)

    # --- C: Die Konzerne greifen an ---
    tu = EV["turn"]
    play(pad(chord_notes(["D2", "A2", "D3"]), EV["attack"] - tu, attack=2.8, release=0.25, cutoff=1300, trem=0.6, trem_rate=11, seed=140), tu, 0.32, send=0.35)
    play(pad(chord_notes(["Eb3"]), EV["attack"] - tu - 0.8, attack=2.5, release=0.3, cutoff=1500, trem=0.6, trem_rate=11, seed=141), tu + 0.8, 0.16, send=0.35)
    rd = EV["hope"] - EV["rise"]
    r = rumble(rd, 142)
    r *= np.clip(tt(rd) / (EV["attack"] - EV["rise"]), 0, 1) ** 1.5 * np.clip((rd - tt(rd)) / 1.0, 0, 1) * (1 - 0.5 * (tt(rd) > EV["attack"] - EV["rise"]))
    sfx(r, EV["rise"], 0.55, send=0.15)
    for k, (ct, cf) in enumerate([(EV["rise"] + 0.3, 210), (EV["rise"] + 1.1, 190)]):
        sfx(clang(cf, 1.6, 150 + k), ct, 0.25, pan=(-0.5 if k == 0 else 0.5), send=0.5)
    ta = EV["attack"]
    play(brass(chord_notes(["D1", "D2", "A2", "D3"]), 2.6, attack=0.04, release=0.8, peak_cut=2400, base_cut=180, dist=2.5, seed=160), ta, 0.55, send=0.3)
    play(brass(chord_notes(["Eb3"]), 2.2, attack=0.06, release=0.7, peak_cut=1800, dist=2.0, seed=161), ta, 0.18, send=0.3)
    play(boom(4.0, seed=162), ta, 0.75, send=0.2)
    play(taiko(48, 2.2, 1.2, seed=163), ta, 0.9, send=0.3)
    play(gong(55, 7.0, bright=0.8, wash=1.4, seed=164), ta, 0.55, send=0.4)
    bar = EV["attack_bar"]
    e8 = bar / 8
    big = [1.0, 0, 0.55, 0, 0.9, 0.5, 0, 0.6]
    stabs = [["D2", "A2", "D3"], ["Eb2", "Bb2", "Eb3"], ["D2", "A2", "D3"]]
    trem_ch = [["D3", "F3", "A3"], ["Eb3", "G3", "Bb3"], ["D3", "F3", "A3"]]
    for b in range(3):
        tb_ = ta + b * bar
        for k in range(8):
            if big[k] and not (b == 0 and k == 0):
                play(taiko(58, 1.4, big[k], seed=170 + b * 8 + k), tb_ + k * e8, 0.48 * big[k], pan=-0.1, send=0.3)
        for k in range(16):
            v = [0.5, 0.2, 0.3, 0.2][k % 4] * (1.0 if b < 2 or k < 12 else 1.0 + 0.12 * (k - 11))
            play(hand_drum(150 + (k % 2) * 30, 0.4, v, seed=200 + b * 16 + k), tb_ + k * e8 / 2, 0.22 * v, pan=(0.35 if k % 2 else -0.35), send=0.2)
        for beat_i in (0, 2):
            if b == 0 and beat_i == 0:
                continue
            play(brass(chord_notes(stabs[b]), 0.28, attack=0.02, release=0.25, peak_cut=2200, dist=2.2, seed=250 + b * 2 + beat_i), tb_ + beat_i * 2 * e8, 0.22, send=0.25)
        play(pad(chord_notes(trem_ch[b]), bar, attack=0.15, release=0.2, cutoff=2600, trem=0.7, trem_rate=12, seed=260 + b), tb_, 0.15, send=0.3)
        play(clang(940, 1.0, 270 + b), tb_ + 7 * e8, 0.16, pan=0.45, send=0.5)
    # Papiere werden eingesogen
    sfx(whoosh(2.2, 250, 2500, 0.65, 0.7, 0.6, -0.6, 280), EV["papers"], 0.28, send=0.3)
    rng = np.random.default_rng(281)
    for k in range(16):
        ft = EV["papers"] + rng.uniform(0.0, EV["hope"] - EV["papers"] - 0.8)
        sfx(flutter(rng.uniform(0.4, 0.8), 290 + k), ft, 0.16, pan=rng.uniform(-0.8, 0.8), send=0.25)

    # --- D: Renovio, die letzte Hoffnung ---
    th = EV["hope"]
    chords_d = [(th, EV["formed"] + 0.2, ["F2", "F3", "A3", "C4"]), (EV["formed"], EV["glow"] + 0.2, ["Bb2", "D3", "F3", "Bb3"]),
                (EV["glow"], EV["vanish"] - 2.3, ["C3", "E3", "G3", "C4"]), (EV["vanish"] - 2.4, EV["vanish"], ["D3", "F3", "A3"])]
    for k, (a, b_, ch) in enumerate(chords_d):
        last = k == len(chords_d) - 1
        play(pad(chord_notes(ch), b_ - a, attack=0.9 if k == 0 else 0.5, release=0.06 if last else 0.6, cutoff=2400, vowel="a", seed=300 + k), a, 0.34, send=0.5)
        play(pad(chord_notes(ch), b_ - a, attack=1.0 if k == 0 else 0.6, release=0.06 if last else 0.6, cutoff=1600, seed=310 + k), a, 0.16, send=0.4)
    pent = ["F5", "G5", "A5", "C6", "D6", "F6", "D6", "C6", "A5", "G5"]
    for k in range(12):
        play(bell(nf(pent[k % len(pent)]), 2.2, seed=320 + k), EV["converge"] + 0.18 * k, 0.07, pan=np.sin(k * 1.3) * 0.7, send=0.6)
    play(reverse_swell(1.4, 330), EV["glow"] - 1.4, 0.30, send=0.3)
    play(gong(120, 6.0, bright=1.5, wash=0.7, seed=331), EV["glow"], 0.38, send=0.5)
    for j, nn in enumerate(["C6", "E6", "G6", "C7"]):
        play(bell(nf(nn), 3.0, seed=332 + j), EV["glow"] + 0.05 * j, 0.08, pan=-0.6 + 0.4 * j, send=0.7)
    fs = EV["vanish"] - 3.1
    sad = [("A4", 0.7), ("G4", 0.7), ("F4", 0.7), ("E4", 0.55), ("D4", 0.45)]
    notes, s = [], fs
    for nm, d in sad:
        notes.append((s, d, nf(nm)))
        s += d
    t0, fl = flute(notes, breath=1.2, seed=340)
    cut = int((EV["vanish"] - t0) * SR)
    fl = fl[:cut] * np.clip((cut - np.arange(cut)) / (0.05 * SR), 0, 1)
    play(fl, t0, 0.36, pan=-0.1, send=0.55)
    play(reverse_swell(1.2, 341), EV["vanish"] - 1.2, 0.22, send=0.2)
    # Auflösung in Partikel
    for k in range(14):
        nn = ["F6", "D6", "C6", "A5", "G5", "F5", "D5"][k % 7]
        play(bell(nf(nn) * (1 + 0.003 * k), 1.6, seed=350 + k), EV["vanish"] + 0.09 * k, 0.05 * (1 - k / 16), pan=np.sin(k * 2.1) * 0.8, send=0.8)
    sfx(whoosh(2.6, 1800, 300, 0.25, 0.6, -0.2, 0.8, 360), EV["vanish"] + 0.05, 0.22, send=0.4)

    # --- E: Dunkelheit, Herzschlag ---
    wd = EV["impact"] - EV["vanish"] + 0.5
    w2 = wind(wd, 370) * (np.clip(tt(wd) / 0.8, 0, 1) * np.clip((EV["impact"] - 0.3 - EV["vanish"] - tt(wd)) / 1.5, 0, 1))
    sfx(w2, EV["vanish"], 0.16, send=0.0)
    dd = EV["impact"] - EV["dark"]
    drone = np.sin(2 * np.pi * nf("D1") * tt(dd)) + 0.4 * np.sin(2 * np.pi * nf("D2") * tt(dd))
    drone *= np.clip(tt(dd) / 2.0, 0, 1) * np.clip((dd - 0.2 - tt(dd)) / 0.1, 0, 1)
    play(drone, EV["dark"], 0.16, send=0.0)
    hb = [EV["heart1"], EV["heart2"], EV["heart2"] + 0.88, EV["heart2"] + 1.66, EV["heart2"] + 2.3, EV["heart2"] + 2.82]
    for k, h in enumerate(hb):
        if h < EV["impact"] - 0.4:
            play(heartbeat(0.7 + 0.08 * k, 380 + k), h, 0.55, send=0.15)
    rng = np.random.default_rng(390)
    for k in range(10):
        sfx(clang(rng.uniform(3000, 5000), 0.2, 391 + k) * 0.5, EV["dark"] + rng.uniform(0, 3.0), 0.04, pan=rng.uniform(-0.8, 0.8), send=0.6)

    # --- F: "Aber jetzt … ist er zurück." ---
    rs_end = EV["impact"] - 0.18
    rdur = rs_end - EV["riser"]
    play(riser(rdur, 400), EV["riser"], 0.24, send=0.2)
    roll_t = EV["riser"] + rdur * 0.45
    k = 0
    while roll_t < rs_end - 0.02:
        u = (roll_t - EV["riser"]) / rdur
        play(hand_drum(190, 0.3, 0.3 + 0.7 * u, seed=410 + k % 30), roll_t, 0.18 * (0.4 + u), pan=(0.3 if k % 2 else -0.3), send=0.2)
        roll_t += 0.16 * (1.15 - u)
        k += 1

    # --- G: Triumph ---
    ti = EV["impact"]
    bar = EV["bar"]
    e8 = bar / 8
    play(boom(4.5, 120, 30, seed=500), ti, 0.85, send=0.25)
    play(gong(96, 8.0, bright=1.3, wash=1.1, seed=501), ti, 0.6, send=0.45)
    for k in range(3):
        play(taiko(50 + 9 * k, 2.0, 1.2, seed=502 + k), ti + 0.008 * k, 0.55, pan=-0.4 + 0.4 * k, send=0.3)
    c = cymbal(4.0, 505)
    play(np.vstack([c, np.roll(c, 177)]), ti, 0.32, send=0.35)
    prog = [["D2", "A2", "D3", "F#3", "A3"], ["B1", "F#2", "B2", "D3", "F#3"], ["G1", "D2", "G2", "B2", "D3"],
            ["A1", "E2", "A2", "C#3", "E3"], ["Bb1", "F2", "Bb2", "D3", "F3"], ["C2", "G2", "C3", "E3", "G3"]]
    starts = [ti, ti + bar, ti + 2 * bar, ti + 3 * bar, ti + 4 * bar, ti + 4.5 * bar]
    lens = [bar, bar, bar, bar, bar / 2, bar / 2]
    for k, (st, ln, ch) in enumerate(zip(starts, lens, prog)):
        play(brass(chord_notes(ch[:3]), ln, attack=0.08, release=0.35, peak_cut=1500, base_cut=300, dist=1.6, seed=510 + k), st, 0.24, send=0.3)
        play(pad(chord_notes(ch[1:]), ln, attack=0.15, release=0.4, cutoff=2600, seed=520 + k), st, 0.22, send=0.4)
        play(pad(chord_notes([x for x in ch[2:]]), ln, attack=0.2, release=0.4, cutoff=2200, vowel="a", seed=530 + k), st, 0.20, send=0.5)
        # treibende Streicher-Achtel
        root = ch[1]
        n8 = int(round(ln / e8))
        for j in range(n8):
            nm = root if j % 2 == 0 else ch[2]
            x = saw(np.full(int(0.2 * SR), nf(nm) * 2)) * np.exp(-tt(0.2) / 0.07)
            x = filt(x, "lp", 2400, order=2)
            play(fade(x, 0.003, 0.03), st + j * e8, 0.07, pan=(-0.3 if j % 2 else 0.3), send=0.25)
    big = [1.0, 0, 0.6, 0.8, 0, 0.6, 0.9, 0.5]
    for b in range(5):
        tb_ = ti + b * bar
        for k in range(8):
            if big[k] and not (b == 0 and k == 0):
                play(taiko(56, 1.4, big[k], seed=600 + b * 8 + k), tb_ + k * e8, 0.5 * big[k], pan=-0.15, send=0.3)
        for k in range(16):
            v = [0.55, 0.2, 0.32, 0.2][k % 4]
            if b == 4 and k >= 8:
                v = 0.3 + 0.05 * (k - 8)
            play(hand_drum(165 + (k % 2) * 25, 0.4, v, seed=650 + b * 16 + k), tb_ + k * e8 / 2, 0.22 * v, pan=(0.35 if k % 2 else -0.35), send=0.2)
    play(reverse_swell(2.0, 700), EV["final"] - 2.0, 0.18, send=0.3)
    # Flötenmelodie (eigene Komposition, D-Dur-Pentatonik)
    q = bar / 4
    m1 = [("D5", 1.0), ("E5", 0.5), ("F#5", 0.5), ("A5", 1.5), ("F#5", 0.5)]
    m4 = [("E5", 1.0), ("F#5", 0.5), ("E5", 0.5), ("D5", 2.0)]
    m5 = [("D5", 1.0), ("F5", 1.0), ("E5", 1.0), ("G5", 1.0), ("F#5", 4.0)]
    for start, mel_ in [(ti + 0.02, m1), (ti + 3 * bar, m4), (ti + 4 * bar, m5)]:
        notes, s = [], start
        for nm, b_ in mel_:
            notes.append((s, b_ * q, nf(nm)))
            s += b_ * q
        t0, fl = flute(notes, seed=int(start * 10))
        play(fl, t0, 0.40 if start < ti + bar else 0.26, pan=0.12, send=0.45)
    # Pins erscheinen (Rückkehr der Aufträge)
    rng = np.random.default_rng(710)
    for k in range(7):
        pt = EV["restore"] + 0.35 + k * 0.5
        sfx(pop(rng.uniform(800, 1300), 711 + k), pt, 0.20, pan=rng.uniform(-0.6, 0.6), send=0.3)
        sfx(bell(nf(["A5", "D6", "F#6", "A6", "B5", "E6", "D6"][k]), 1.2, 720 + k), pt + 0.02, 0.05, pan=rng.uniform(-0.6, 0.6), send=0.5)
    sfx(whoosh(1.4, 3000, 300, 0.4, 0.7, -0.6, 0.6, 730), EV["restore"] + 0.1, 0.20, send=0.3)
    sfx(whoosh(1.0, 400, 4000, 0.7, 0.8, 0.5, -0.5, 731), EV["endcard"] - 0.7, 0.20, send=0.3)
    for j, nn in enumerate(["D6", "F#6", "A6"]):
        play(bell(nf(nn), 2.5, seed=732 + j), EV["endcard"] + 0.05 * j, 0.06, pan=-0.4 + 0.4 * j, send=0.6)

    # --- Schlussakkord ---
    tf = EV["final"]
    rest = EV["end"] - tf + 0.6
    play(boom(4.0, 100, 30, seed=800), tf, 0.7, send=0.25)
    play(gong(88, 7.0, bright=1.4, wash=1.0, seed=801), tf, 0.6, send=0.5)
    for k in range(3):
        play(taiko(50 + 9 * k, 2.0, 1.2, seed=802 + k), tf + 0.006 * k, 0.5, pan=-0.4 + 0.4 * k, send=0.3)
    c = cymbal(4.5, 805)
    play(np.vstack([c, np.roll(c, 177)]), tf, 0.3, send=0.4)
    fin = ["D2", "A2", "D3", "F#3", "A3", "D4"]
    play(brass(chord_notes(fin[:4]), rest - 1.6, attack=0.06, release=1.5, peak_cut=1500, base_cut=320, dist=1.5, seed=806), tf, 0.26, send=0.4)
    play(pad(chord_notes(fin[1:]), rest - 1.8, attack=0.1, release=1.7, cutoff=2600, seed=807), tf, 0.26, send=0.5)
    play(pad(chord_notes(fin[2:]), rest - 1.8, attack=0.2, release=1.7, cutoff=2400, vowel="a", seed=808), tf, 0.26, send=0.6)
    for j, nn in enumerate(["D6", "A6", "F#6", "D7"]):
        play(bell(nf(nn), 3.5, seed=810 + j), tf + 0.07 * j, 0.07, pan=-0.6 + 0.4 * j, send=0.7)


# ---------------------------------------------------------------- Stimme

def voice():
    for k, v in CUES["voice"].items():
        x, sr = sf.read(os.path.join(HERE, v["file"]))
        if x.ndim > 1:  # Stereo-Aufnahmen zu Mono
            x = x.mean(axis=1)
        x = resample_poly(x, SR, sr)
        a = int(max(0, (v["on"] - v["at"]) - 0.04) * SR)
        b = int(min(len(x) / SR, (v["off"] - v["at"]) + 0.12) * SR)
        x = fade(x[a:b], 0.01, 0.06)
        act = x[np.abs(x) > 0.02]
        x = x / (np.sqrt(np.mean(act ** 2)) + 1e-9) * 10 ** (-20 / 20)
        x = filt(x, "hp", 75, order=2)
        x = filt(x, "ls", 200, 0.7, 2.5)
        x = filt(x, "peak", 3200, 1.0, 2.0)
        x = filt(x, "hs", 8000, 0.7, 1.5)
        if k == "v02":  # "Fliese": dunkles i – etwas mehr Präsenz
            x = filt(x, "peak", 2600, 0.9, 5.0) * 10 ** (2.5 / 20)
        # sanfter Kompressor
        env = np.sqrt(filt(x ** 2, "lp", 12, order=2).clip(1e-12))
        thr = 10 ** (-24 / 20)
        gr = np.where(env > thr, (env / thr) ** (1 / 3 - 1), 1.0)
        x = x * gr * 1.6
        t = v["at"] + a / SR
        gain = 3.2
        VOICE.add(x, t, gain, 0.0)
        VVERB.add(x, t, gain * 0.16, 0.0)


# ---------------------------------------------------------------- Mischung

def make_ir(rt60, seed, damp=0.45, predelay=0.02, bright_cut=1600):
    rng = np.random.default_rng(seed)
    dur = rt60 * 1.05
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for ch in range(2):
        w = rng.standard_normal(n)
        lo = filt(w, "lp", bright_cut, order=2)
        hi = w - lo
        ir = lo * 10 ** (-3 * t / rt60) + 0.6 * hi * 10 ** (-3 * t / (rt60 * damp))
        ir *= 1 - np.exp(-t / 0.012)
        for _ in range(14):
            p = rng.uniform(0.004, 0.07)
            ir[int(p * SR)] += rng.uniform(-1, 1) * 3.0 * (1 - p / 0.08)
        out[ch] = ir
    out = np.pad(out, ((0, 0), (int(predelay * SR), 0)))
    return out / np.sqrt(np.sum(out ** 2) / 2)


def convolve(x, ir):
    y = np.vstack([fftconvolve(x[c], ir[c])[: x.shape[1]] for c in range(2)])
    return y


def main(out_path):
    score()
    voice()
    music = MUSIC.x + convolve(VERB.x, make_ir(3.4, 900)) * 0.55
    sfxb = SFX.x
    vox = VOICE.x + convolve(VVERB.x, make_ir(1.3, 901, damp=0.6, bright_cut=2500)) * 0.6

    # Ducking: Musik unter der Stimme leiser (nach Zeitplan, in drei Bändern)
    lane = np.zeros(N)
    for v in CUES["voice"].values():
        a, b = int((v["on"] - 0.10) * SR), int((v["off"] + 0.18) * SR)
        lane[max(a, 0):b] = 1.0
    # tiefer absenken, wo Musik und Effekte am dichtesten sind (Spracherkennung im Mix: "Farbe", "rissen ... an sich")
    for k, until, depth in [("v03", None, 1.3), ("v07", None, 1.7)]:
        v = CUES["voice"][k]
        end = v["off"] if until is None else v["gaps"][until][0]
        a, b = int((v["on"] - 0.10) * SR), int((end + 0.15) * SR)
        lane[max(a, 0):b] = depth
    k = int(0.09 * SR)
    lane = np.convolve(lane, np.hanning(2 * k) / np.hanning(2 * k).sum(), mode="same")

    def sduck(x, db_lo, db_mid, db_hi):
        lo = filt(x, "lp", 250, order=2)
        hi = filt(x, "hp", 5000, order=2)
        mid = x - lo - hi
        g = lambda db: 10 ** (db * lane / 20)
        return lo * g(db_lo) + mid * g(db_mid) + hi * g(db_hi)

    music = sduck(music, -4.0, -13.0, -8.0)
    sfxb = sduck(sfxb, -5.0, -14.0, -9.0)
    mix = music + sfxb + vox * 1.0
    mix = filt(mix, "hp", 28, order=2)
    end = int(EV["end"] * SR)
    mix = mix[:, :end]
    fo = int(2.6 * SR)
    mix[:, -fo:] *= np.linspace(1, 0, fo) ** 1.6

    meter = pyloudnorm.Meter(SR)
    lufs = meter.integrated_loudness(mix.T)
    mix *= 10 ** ((-14.0 - lufs) / 20)
    # Limiter (Lookahead 5 ms) auf -2 dBFS, damit nach AAC-Kodierung die echte Spitze unter -1 dBTP bleibt
    ceil = 10 ** (-2.0 / 20)
    peak = np.max(np.abs(mix), axis=0)
    g = np.minimum(1.0, ceil / (peak + 1e-9))
    g = minimum_filter1d(g, size=int(0.005 * SR) * 2 + 1)
    g = 1 + filt(g - 1, "lp", 40, order=1)
    g = np.minimum(g, np.minimum(1.0, ceil / (peak + 1e-9)))
    mix *= g
    lufs2 = meter.integrated_loudness(mix.T)
    print(f"Lautheit: {lufs:.1f} -> {lufs2:.1f} LUFS, Spitze {20 * np.log10(np.max(np.abs(mix))):.2f} dBFS, "
          f"Limiter max {20 * np.log10(g.min()):.2f} dB")
    sf.write(out_path, mix.T.astype(np.float32), SR, subtype="PCM_24")
    # Stems fuer Kontrolle
    stem_dir = os.path.join(os.path.dirname(out_path), "stems")
    os.makedirs(stem_dir, exist_ok=True)
    for name, x in [("musik", music), ("effekte", sfxb), ("stimme", vox)]:
        sf.write(os.path.join(stem_dir, name + ".wav"), (x[:, :end] * 10 ** ((-14.0 - lufs) / 20)).T.astype(np.float32), SR, subtype="PCM_24")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "build", "ton.wav"))
