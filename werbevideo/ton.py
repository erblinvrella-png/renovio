"""Tonspur fuer das Renovio-Werbevideo.

Musik: eigene Komposition, gespielt mit echten Instrumentenaufnahmen aus der
freien Sample-Bibliothek VSCO-2 Community Edition (CC0): Streicher, Harfe,
Floete, Horn, Pauken, Gong, Becken und grosse Trommel (Sampler: orchester.py).
Effekte (Wasser, Fliese, Farbe, Strom, Wind, Papier) werden hier synthetisch erzeugt.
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

from orchester import Hit, Instrument

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
CUES = json.load(open(os.path.join(HERE, "cues.json")))
EV = CUES["ev"]
DUR = CUES["duration"]
RNG = np.random.default_rng(7)

# ---------------------------------------------------------------- Grundlagen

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


def balance(x, pan):
    """Stereo-Signal nach links/rechts verschieben (Gleichleistung, Mitte = unveraendert)."""
    th = (np.clip(pan, -1, 1) + 1) * np.pi / 4
    return np.vstack([x[0] * np.cos(th), x[1] * np.sin(th)]) * np.sqrt(2)


# ---------------------------------------------------------------- Busse

N = int((DUR + 1.0) * SR)


class Bus:
    def __init__(self):
        self.x = np.zeros((2, N))

    def add(self, sig, t, gain=1.0, pan=0.0):
        if sig.ndim == 1:
            sig = pan2(sig, pan)
        elif pan:
            sig = balance(sig, pan)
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


# ---------------------------------------------------------------- Effekte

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


def snd_thunder(seed=40, dur=3.2):
    """Donner: Knall mit Knistern, danach tiefes Grollen."""
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    crack = filt(noise(n, rng), "hp", 700) * np.exp(-t / 0.045) * 1.2
    imp = (rng.random(n) < 900 / SR) * rng.uniform(-1, 1, n) * np.exp(-t / 0.12)
    crack = crack + filt(imp, "hp", 2000) * 2.0
    rum = filt(pink(n, rng), "lp", 180, order=2)
    env = (1 - np.exp(-t / 0.15)) * np.exp(-t / 1.1) * (0.8 + 0.2 * np.sin(2 * np.pi * 3.1 * t))
    rum = rum * env * 3.0
    out = np.vstack([crack + rum, np.roll(crack, 61) + np.roll(rum, 300)])
    return fade(out * 0.8, 0.0005, 0.3)


def snd_rumble(dur=3.0, seed=41):
    """Grollen mit Geroell: Tuerme steigen auf oder stuerzen ein."""
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    rum = filt(pink(n, rng), "lp", 140, order=2) * 3.0
    env = np.clip(t / 0.4, 0, 1) * np.clip((dur - t) / 1.2, 0, 1)
    deb = filt((rng.random(n) < 60 / SR) * rng.uniform(-1, 1, n), "bp", 900, 0.7) * 1.5
    out = (rum + deb) * env
    return np.vstack([out, np.roll(out, 211)]) * 0.7


# ---------------------------------------------------------------- Partitur
#
# Eigene Komposition: ruhig und geheimnisvoll (D-Moll-Pentatonik, Floete, Harfe,
# Streicher, Gong), dann Spannung (Tremolo, Pauken), Hoffnung (warmer Streicherbogen),
# Stille mit Herzschlag und am Ende ein Triumph in D-Dur.

# Pegel je Instrumentengruppe (alle Samples sind je Dynamikstufe auf RMS 1 normiert)
PEGEL = {"vln": 0.20, "vla": 0.20, "vc": 0.20, "kb": 0.20, "vln_trem": 0.20, "vc_trem": 0.20,
         "harfe": 0.35, "floete": 0.30, "floete_vib": 0.30, "horn": 0.35}


def instrumente():
    return {
        "vln": Instrument("Strings/Violin Section/susVib/*.wav", level=PEGEL["vln"]),
        "vla": Instrument("Strings/Viola Section/susvib/*.wav", level=PEGEL["vla"]),
        "vc": Instrument("Strings/Cello Section/susvib/*.wav", level=PEGEL["vc"]),
        "kb": Instrument("Strings/Solo Contrabass/SusNV/*_v1_*.wav", level=PEGEL["kb"]),
        "vln_trem": Instrument("Strings/Violin Section/Trem/*.wav", level=PEGEL["vln_trem"]),
        "vc_trem": Instrument("Strings/Cello Section/trem/*.wav", level=PEGEL["vc_trem"]),
        "harfe": Instrument("Strings/Harp/KSHarp_*.wav", octave=0, layer_re=None, norm_window=(0.0, 0.5), level=PEGEL["harfe"]),
        "floete": Instrument("Woodwinds/Flute/susNV/*.wav", level=PEGEL["floete"]),
        "floete_vib": Instrument("Woodwinds/Flute/susvib/*.wav", level=PEGEL["floete_vib"]),
        "horn": Instrument("Brass/F Horn/sus/*.wav", level=PEGEL["horn"]),
        "gong": Hit("VSCO 1 Percussion/varMetal/Gong/gong_hit_*.wav"),
        "gong2": Hit("Percussion/gongHit_*.wav"),
        "gong_kratz": Hit("Percussion/gongscrape_*.wav"),
        "pauke_tief": Hit("Percussion/Timpani/Timpani1_Hit_v3_rr*_Sum.wav"),   # ca. F2 -> D2
        "pauke_a": Hit("Percussion/Timpani/Timpani2_Hit_v*_rr1_Sum.wav"),     # ca. H2 -> A2
        "pauke_d": Hit("Percussion/Timpani/Timpani3_Hit_v*_rr1_Sum.wav"),     # ca. D3
        "wirbel_d": Hit("Percussion/Timpani/Rolls/Timpani3_Roll_v*_rr1_Sum.wav"),
        "trommel": Hit("Percussion/BDrumNewhit_v*_rr*_Sum.wav"),
        "trommel_wirbel": Hit("VSCO 1 Percussion/drums/bass/bdrum_roll*.wav"),
        "becken_cresc": Hit("Percussion/susCymb1-cresc-*_v1.wav"),
        "becken": Hit("Percussion/susCymb1-hit_*_rr1.wav"),
        "crash": Hit("Percussion/cymbal-crash1_*_rr1.wav"),
        "triangel": Hit("Percussion/Triangle3-Hit_v*_rr1_Sum.wav"),
        "schellenbaum": Hit("Percussion/BellTree_Stroke*_v1_Sum.wav"),
    }


# Stimmung der Pauken-Samples (gemessener Grundton -> Zielton), in Halbtoenen
P_TIEF = -3.5   # Timpani1 ~89,7 Hz -> D2
P_A = -1.8      # Timpani2 ~122 Hz -> A2
P_D = +0.5      # Timpani3 ~142,5 Hz -> D3


def schicht(I, name, noten, t, dur, layer=1, gain=1.0, attack=0.4, release=0.8, pan=0.0, spread=0.0, send=0.35,
            seed=0, offset=0.0):
    """Mehrere Toene eines Instruments gleichzeitig (Akkord), leicht versetzt wie echte Spieler."""
    rng = np.random.default_rng(seed)
    for i, n in enumerate(noten):
        x = I[name].note(n, dur, layer, attack=attack, release=release, rng=rng, offset=offset)
        p = pan + (spread * (2 * i / max(1, len(noten) - 1) - 1) if len(noten) > 1 else 0.0)
        play(x, t + rng.uniform(0.0, 0.025), gain, pan=p, send=send)


def melodie(I, name, noten, t0, q, layer=1, gain=1.0, attack=0.04, release=0.3, legato=0.06, pan=0.0, send=0.4,
            bis=None):
    """Einstimmige Linie: [(Note oder None, Dauer in Vierteln q), ...]. 'bis' schneidet hart ab."""
    t = t0
    for n, b in noten:
        d = b * q
        if n is not None and (bis is None or t < bis):
            x = I[name].note(n, d + legato, layer, attack=attack, release=release)
            if bis is not None:
                k = int((bis - t) * SR)
                if k < x.shape[1]:
                    x = x[:, :max(k, 0)].copy()
                    m = min(x.shape[1], int(0.08 * SR))
                    if m > 0:
                        x[:, -m:] *= np.linspace(1, 0, m)
            play(x, t, gain, pan=pan, send=send)
        t += d
    return t


def harfe_lauf(I, noten, t0, step, gain=0.12, dur=2.2, release=1.2, pan0=-0.4, pan1=0.4, send=0.45):
    for i, n in enumerate(noten):
        u = i / max(1, len(noten) - 1)
        play(I["harfe"].note(n, dur, 1, release=release), t0 + i * step, gain, pan=pan0 + (pan1 - pan0) * u, send=send)


def ausschnitt(x, t_von, t_bis, fi=0.01, fo=0.05):
    """Teil eines Samples (Sekunden) mit weichen Kanten."""
    y = x[:, int(t_von * SR):int(t_bis * SR)].copy()
    return fade(y, fi, fo)


def crescendo(x, kurve=2.0, start=0.0):
    n = x.shape[1]
    return x * (start + (1 - start) * np.linspace(0, 1, n) ** kurve)


def score():
    I = instrumente()
    g = [EV["g1"], EV["g2"], EV["g3"], EV["g4"]]
    ring = EV["ring"]

    # ================= A: Die vier Elemente =================
    w = wind(13.0, 31)
    w *= np.clip(tt(13.0) / 2.0, 0, 1) * np.clip((13.0 - tt(13.0)) / 2.5, 0, 1)
    sfx(w, 0.0, 0.08, send=0.0)
    # tiefer Bordun: Kontrabass D2, Celli D3 + A3 (leere Quinte, sehr leise)
    schicht(I, "kb", ["D2"], 0.1, ring + 0.3, 1, 0.20, attack=3.0, release=1.4, send=0.3, seed=1)
    schicht(I, "vc", ["D3"], 0.5, ring, 1, 0.13, attack=3.5, release=1.4, pan=-0.2, send=0.35, seed=2)
    schicht(I, "vc", ["A3"], 2.2, ring - 1.6, 1, 0.09, attack=3.5, release=1.4, pan=0.2, send=0.35, seed=3)
    gongs = ["gong_hit_mp", "gong_hit_mp-mf", "gong_hit_mp_hard", "gong_hit_mf_2"]
    for i, gt in enumerate(g):
        play(I["gong"].get(gongs[i], length=7.5, fade_out=3.0), gt - 0.02, 0.42 + 0.05 * i, send=0.45)
        play(I["pauke_tief"].get(i % 2, semis=P_TIEF, length=4.0), gt, 0.36, send=0.25)
    # Wasser: Harfen-Glissando aufwaerts (D-Moll-Pentatonik)
    harfe_lauf(I, ["D3", "F3", "G3", "A3", "C4", "D4", "F4", "G4", "A4", "C5", "D5", "F5", "G5", "A5"],
               g[0] + 0.04, 0.045, gain=0.075, dur=1.8, release=1.4, pan0=-0.5, pan1=0.5)
    sfx(snd_water(), g[0], 0.22, send=0.3)
    # Fliese: helle Triangel + zwei hohe Harfentoene
    # (kurz und leise genug, dass das F von "Fliese" nicht verdeckt wird)
    play(I["triangel"].get(1, length=2.2, fade_out=1.6), g[1] + 0.02, 0.07, pan=0.3, send=0.4)
    for j, n in enumerate(["A5", "E6"]):
        play(I["harfe"].note(n, 1.0, 1, release=0.8), g[1] + 0.06 + 0.11 * j, 0.09, pan=0.2 - 0.4 * j, send=0.4)
    sfx(snd_tile(), g[1] + 0.32, 0.22, send=0.3)          # Stampfer des Fliesenlegers
    # Farbe: Floeten-Schwung D5-F5-G5 -> A5
    melodie(I, "floete", [("D5", 0.35), ("F5", 0.35), ("G5", 0.35), ("A5", 2.6)], g[2] + 0.03, 0.25, layer=3,
            gain=0.18, attack=0.02, release=0.5, legato=0.04, pan=-0.15, send=0.5)
    sfx(snd_paint(), g[2], 0.22, send=0.3)
    # Strom: kurzes, scharfes Geigen-Tremolo (Tritonus)
    for j, n in enumerate(["D5", "G#5"]):
        x = I["vln_trem"].note(n, 0.55, 2, attack=0.01, release=0.45)
        play(x, g[3] + 0.01, 0.16, pan=-0.25 + 0.5 * j, send=0.4)
    sfx(snd_zap(), g[3], 0.22, send=0.3)
    sfx(snd_thunder(45, 1.6), g[3] + 0.95, 0.16, pan=0.4, send=0.3)   # Blitz in die Lampe
    # Uebergang in den Frieden: leiser Beckenschlag + gebrochener Harfenakkord
    play(I["becken"].get("hit_mp", length=5.0, fade_out=3.0), ring - 0.02, 0.10, send=0.4)
    sfx(whoosh(0.9, 500, 2500, 0.5, 0.8, -0.7, 0.7, 400), ring - 0.1, 0.10, send=0.3)   # Pinselwischer
    harfe_lauf(I, ["D3", "A3", "D4", "F4", "A4", "D5"], ring, 0.07, gain=0.11, dur=2.6, release=1.5)

    # ================= B: Frieden =================
    tu = EV["turn"]
    akk_b = [
        (ring, ring + 2.4, ["D3", "A3"], ["F4"], ["A4", "D5"]),
        (ring + 2.4, ring + 4.0, ["Bb2", "F3"], ["D4"], ["F4", "Bb4"]),
        (ring + 4.0, tu + 0.25, ["C3", "G3"], ["E4"], ["G4", "C5"]),
    ]
    for k, (a, b, vc, vla, vln) in enumerate(akk_b):
        d = b - a
        schicht(I, "vc", vc, a, d, 1, 0.12, attack=0.7, release=0.9, spread=0.25, seed=20 + k)
        schicht(I, "vla", vla, a, d, 1, 0.10, attack=0.7, release=0.9, pan=-0.2, seed=24 + k)
        schicht(I, "vln", vln, a, d, 1, 0.08, attack=0.9, release=0.9, spread=0.3, seed=28 + k)
    # Harfe: ruhige Achtel
    arp = {0: ["D3", "A3", "D4", "F4", "A4", "F4", "D4", "A3"],
           1: ["Bb2", "F3", "Bb3", "D4", "F4", "D4", "Bb3", "F3"],
           2: ["C3", "G3", "C4", "E4", "G4", "E4", "C4", "G3"]}
    e = 0.3
    t = ring + 0.6
    k = 0
    while t < tu - 0.1:
        ci = 0 if t < ring + 2.4 else (1 if t < ring + 4.0 else 2)
        n = arp[ci][k % 8]
        play(I["harfe"].note(n, 1.6, 1, release=1.0), t, 0.10, pan=-0.3 + 0.6 * ((k % 8) / 7), send=0.4)
        t += e
        k += 1
    # Floete (eigenes Motiv, D-Moll-Pentatonik)
    melodie(I, "floete", [("A4", 2), ("D5", 1), ("C5", 0.5), ("A4", 0.5), ("G4", 2), ("A4", 3)],
            ring + 0.3, 0.6, layer=1, gain=0.16, attack=0.08, release=0.5, legato=0.08, pan=0.15, send=0.5, bis=tu + 0.2)

    # ================= C: Die Konzerne greifen an =================
    rise, ta = EV["rise"], EV["attack"]
    play(I["gong_kratz"].get("scrape_mf", length=5.0, fade_out=2.5), tu - 0.15, 0.22, send=0.45)
    x = I["vc_trem"].note("D2", ta - tu, 2, attack=1.8, release=0.05)
    play(crescendo(x, 1.5, 0.35), tu, 0.20, pan=-0.1, send=0.3)
    x = I["kb"].note("D2", ta - tu, 1, attack=2.0, release=0.05)
    play(crescendo(x, 1.5, 0.4), tu, 0.20, send=0.25)
    x = I["vln_trem"].note("Eb5", ta - tu - 0.6, 1, attack=2.2, release=0.05)
    play(crescendo(x, 2.0, 0.3), tu + 0.6, 0.08, pan=0.3, send=0.4)
    # Paukenwirbel: leise -> laut bis zum Angriff
    wd = ta - rise
    w3 = I["wirbel_d"].get(0, semis=P_D)
    w5 = I["wirbel_d"].get(1, semis=P_D)
    n = int(wd * SR)
    u = np.linspace(0, 1, n)
    roll = w3[:, int(0.3 * SR):int(0.3 * SR) + n] * np.cos(0.5 * np.pi * u) + w5[:, int(0.3 * SR):int(0.3 * SR) + n] * np.sin(0.5 * np.pi * u)
    play(roll * (0.12 + 0.88 * u ** 2.2), rise, 0.30, send=0.25)
    sfx(snd_rumble(ta - rise + 0.4, 42) * (0.3 + 0.7 * np.clip(tt(ta - rise + 0.4) / (ta - rise), 0, 1)), rise, 0.22, send=0.15)   # Tuerme steigen
    schicht(I, "horn", ["D3", "A3"], rise + 0.2, ta - rise - 0.2, 2, 0.10, attack=1.4, release=0.08, spread=0.3, seed=40)
    # Angriff
    play(I["trommel"].get("v6_rr1", length=4.5, fade_out=2.0), ta, 0.70, send=0.2)
    play(I["pauke_d"].get("v4", semis=P_D, length=5.0), ta, 0.55, send=0.3)
    play(I["pauke_tief"].get(0, semis=P_TIEF, length=5.0), ta, 0.45, send=0.3)
    play(I["gong2"].get("gongHit_f", length=8.0, fade_out=4.0), ta, 0.35, send=0.4)
    play(I["crash"].get("mf", length=5.0, fade_out=3.0), ta, 0.14, send=0.3)
    schicht(I, "horn", ["D3", "A3", "D4"], ta, 1.3, 3, 0.20, attack=0.0, release=0.7, spread=0.3, seed=41)
    schicht(I, "vc", ["D2", "A2"], ta, 1.2, 3, 0.16, attack=0.0, release=0.6, seed=42)
    bar = EV["attack_bar"]
    e8 = bar / 8
    muster = [1.0, 0, 0.5, 0, 0.8, 0.4, 0, 0.6]
    trem_vc = [["D2", "A2"], ["Eb2", "Bb2"], ["D2", "A2"]]
    trem_vln = [["F4", "A4"], ["G4", "Bb4"], ["F4", "A4"]]
    stoss = [["D3", "A3"], ["Eb3", "Bb3"], ["D3", "A3"]]
    for b in range(3):
        tb_ = ta + b * bar
        for k, v in enumerate(muster):
            if not v or (b == 0 and k == 0):
                continue
            tk = tb_ + k * e8
            if v >= 0.8:
                play(I["trommel"].get("v4_rr1" if k == 0 else "v3_rr2", length=2.5), tk, 0.45 * v, send=0.2)
                play(I["pauke_tief"].get(k % 2, semis=P_TIEF, length=3.0), tk, 0.30 * v, send=0.25)
            else:
                play(I["pauke_d"].get("v3", semis=P_D if b != 1 else P_D + 1, length=2.5), tk, 0.30 * v, send=0.25)
        schicht(I, "vc_trem", trem_vc[b], tb_, bar, 2, 0.10, attack=0.12, release=0.2, spread=0.2, seed=50 + b)
        schicht(I, "vln_trem", trem_vln[b], tb_, bar, 1, 0.07, attack=0.15, release=0.2, spread=0.4, seed=55 + b)
        for bi in (0, 4):
            if b == 0 and bi == 0:
                continue
            schicht(I, "horn", stoss[b], tb_ + bi * e8, 0.32, 3, 0.10, attack=0.0, release=0.25, spread=0.3, seed=60 + b * 2 + bi)
    # Papiere werden eingesogen (Effekt)
    sfx(whoosh(2.2, 250, 2500, 0.65, 0.7, 0.6, -0.6, 280), EV["papers"], 0.20, send=0.3)
    rng = np.random.default_rng(281)
    for k in range(16):
        ft = EV["papers"] + rng.uniform(0.0, EV["hope"] - EV["papers"] - 0.8)
        sfx(flutter(rng.uniform(0.4, 0.8), 290 + k), ft, 0.11, pan=rng.uniform(-0.8, 0.8), send=0.25)

    # ================= D: Renovio, die letzte Hoffnung =================
    th, formed, glow, vanish = EV["hope"], EV["formed"], EV["glow"], EV["vanish"]
    akk_d = [
        (th, formed + 0.2, 1, "F2", ["F2", "C3"], ["A3", "C4"], ["F4", "A4"]),
        (formed, glow + 0.2, 1, "Bb1", ["Bb2", "F3"], ["D4"], ["F4", "Bb4", "D5"]),
        (glow, vanish - 2.3, 2, "C2", ["C3", "G3"], ["E4", "G4"], ["G4", "C5", "E5"]),
        (vanish - 2.4, vanish, 1, "D2", ["D3", "A3"], ["F4"], ["A4", "D5"]),
    ]
    for k, (a, b, lay, kb, vc, vla, vln) in enumerate(akk_d):
        d = b - a
        last = k == len(akk_d) - 1
        att = 1.0 if k == 0 else 0.45
        rel = 0.08 if last else 0.7
        sg = 1.25 if k == 2 else 1.0
        schicht(I, "kb", [kb], a, d, 1, 0.14 * sg, attack=att, release=rel, send=0.3, seed=70 + k)
        schicht(I, "vc", vc, a, d, lay, 0.12 * sg, attack=att, release=rel, spread=0.25, seed=74 + k)
        schicht(I, "vla", vla, a, d, lay, 0.10 * sg, attack=att, release=rel, pan=-0.15, spread=0.2, seed=78 + k)
        schicht(I, "vln", vln, a, d, lay, 0.09 * sg, attack=att, release=rel, spread=0.35, seed=82 + k)
    schicht(I, "horn", ["F3", "A3"], th, formed + 0.2 - th, 2, 0.08, attack=1.2, release=0.8, spread=0.2, seed=90)
    schicht(I, "horn", ["F3", "Bb3"], formed, glow + 0.2 - formed, 2, 0.08, attack=0.5, release=0.8, spread=0.2, seed=91)
    schicht(I, "horn", ["G3", "C4"], glow, vanish - 2.3 - glow, 2, 0.10, attack=0.4, release=0.8, spread=0.2, seed=92)
    # Harfe beim Zusammenfinden der vier Kraefte
    harfe_lauf(I, ["F3", "A3", "C4", "F4", "G4", "A4", "C5", "F5", "G5", "A5", "C6"], EV["converge"] + 0.05, 0.11,
               gain=0.085, dur=2.4, release=1.4)
    # Leuchten: Becken-Anschwellen bis zum Leuchten, dann Gong und Harfenakkord
    bc = I["becken_cresc"].get("Short", length=6.0, fade_out=3.5)
    play(bc, glow - 1.43, 0.16, send=0.4)
    play(I["gong"].get("gong_hit_mp", length=8.0, fade_out=4.0), glow, 0.30, send=0.5)
    harfe_lauf(I, ["C4", "E4", "G4", "C5", "E5", "G5", "C6"], glow + 0.02, 0.05, gain=0.08, dur=2.6, release=1.6)
    # Traurige Floete, die beim Verschwinden abbricht
    melodie(I, "floete_vib", [("A4", 0.7), ("G4", 0.7), ("F4", 0.7), ("E4", 0.55), ("D4", 0.9)],
            vanish - 3.1, 1.0, layer=1, gain=0.17, attack=0.1, release=0.35, legato=0.1, pan=-0.1, send=0.55, bis=vanish)
    # Aufloesung in Partikel: fallende Harfentoene
    harfe_lauf(I, ["F6", "D6", "C6", "A5", "G5", "F5", "D5"], vanish + 0.02, 0.09, gain=0.06, dur=1.6, release=1.4,
               pan0=0.6, pan1=-0.6, send=0.7)
    sfx(whoosh(2.6, 1800, 300, 0.25, 0.6, -0.2, 0.8, 360), vanish + 0.05, 0.16, send=0.4)

    # ================= E: Dunkelheit, Herzschlag =================
    dark, ti = EV["dark"], EV["impact"]
    wd = ti - vanish + 0.5
    w2 = wind(wd, 370) * (np.clip(tt(wd) / 0.8, 0, 1) * np.clip((ti - 0.3 - vanish - tt(wd)) / 1.5, 0, 1))
    sfx(w2, vanish, 0.12, send=0.0)
    schicht(I, "kb", ["D2"], dark - 0.3, ti - dark - 0.1, 1, 0.12, attack=2.0, release=0.1, send=0.2, seed=100)
    schicht(I, "vc", ["D3"], dark + 0.5, ti - dark - 0.8, 1, 0.05, attack=2.5, release=0.1, send=0.3, seed=101)
    hb = [EV["heart1"], EV["heart2"], EV["heart2"] + 0.88, EV["heart2"] + 1.66, EV["heart2"] + 2.3, EV["heart2"] + 2.82]
    for k, h in enumerate(hb):
        if h < ti - 0.4:
            v = 0.55 + 0.06 * k
            play(I["trommel"].get("v3_rr1", length=1.6), h, 0.55 * v, send=0.15)
            play(I["trommel"].get("v2_rr2", length=1.2), h + 0.25, 0.42 * v, send=0.15)
            play(I["pauke_tief"].get(k % 2, semis=P_TIEF - 2.0, length=2.0), h, 0.12 * v, send=0.1)
    # Anlauf: Becken- und Paukenwirbel, Streicher-Tremolo wachsen bis zum Einschlag
    for k, (vk, vor) in enumerate((("v10", 0.35), ("v11", 0.3))):
        sfx(snd_thunder(46 + k), CUES["voice"][vk]["on"] - vor, 0.30, pan=(-0.4, 0.4)[k], send=0.35)
    rs = EV["riser"]
    rd = ti - rs
    bc = I["becken_cresc"].get("Median")
    pk = 3.57
    a = max(0.0, pk - (rd + 0.6))
    seg = ausschnitt(bc, a, pk + 0.05, fi=0.3, fo=0.04)
    play(seg, ti - (pk - a), 0.30, send=0.35)  # Hoehepunkt des Beckens genau auf dem Einschlag
    n = int(rd * SR)
    u = np.linspace(0, 1, n)
    roll = w3[:, int(0.3 * SR):int(0.3 * SR) + n] * np.cos(0.5 * np.pi * u) + w5[:, int(0.3 * SR):int(0.3 * SR) + n] * np.sin(0.5 * np.pi * u)
    play(roll * (0.05 + 0.95 * u ** 2.5), rs, 0.42, send=0.25)
    tw = I["trommel_wirbel"].get("bdrum_roll1")
    pk2 = 3.52
    seg = ausschnitt(tw, max(0.0, pk2 - rd), pk2, fi=0.4, fo=0.03)
    play(seg, ti - seg.shape[1] / SR, 0.30, send=0.2)
    x = I["vln_trem"].note("A4", rd, 2, attack=0.2, release=0.02)
    play(crescendo(x, 2.5, 0.05), rs, 0.10, pan=-0.2, send=0.35)
    x = I["vln_trem"].note("E5", rd, 2, attack=0.2, release=0.02)
    play(crescendo(x, 2.5, 0.05), rs, 0.09, pan=0.2, send=0.35)
    x = I["vc_trem"].note("A2", rd, 2, attack=0.2, release=0.02)
    play(crescendo(x, 2.5, 0.08), rs, 0.14, send=0.3)

    # ================= F/G: Triumph =================
    bar = EV["bar"]
    e8 = bar / 8
    q = bar / 4
    play(I["trommel"].get("v7_rr1", length=6.0, fade_out=3.0), ti, 0.80, send=0.25)
    play(I["pauke_tief"].get(0, semis=P_TIEF, length=6.0), ti, 0.50, send=0.3)
    play(I["pauke_d"].get("v4", semis=P_D, length=6.0), ti, 0.50, send=0.3)
    play(I["gong2"].get("gongHit_fff", length=9.0, fade_out=5.0), ti, 0.30, send=0.45)
    play(I["crash"].get("ff", length=6.0, fade_out=3.5), ti, 0.18, send=0.35)
    prog = [  # Kontrabass, Celli, Bratschen, Geigen, Hoerner
        ("D2", ["D3", "A3"], ["F#4", "A4"], ["D5", "F#5"], ["D3", "F#3", "A3"]),
        ("B1", ["B2", "F#3"], ["D4", "F#4"], ["B4", "D5"], ["B2", "D3", "F#3"]),
        ("G1", ["G2", "D3"], ["B3", "D4"], ["G4", "B4"], ["G2", "D3", "B3"]),
        ("A1", ["A2", "E3"], ["C#4", "E4"], ["A4", "C#5"], ["A2", "E3", "C#4"]),
        ("Bb1", ["Bb2", "F3"], ["D4", "F4"], ["Bb4", "D5"], ["Bb2", "F3", "D4"]),
        ("C2", ["C3", "G3"], ["E4", "G4"], ["C5", "E5"], ["C3", "G3", "C4"]),
    ]
    starts = [ti, ti + bar, ti + 2 * bar, ti + 3 * bar, ti + 4 * bar, ti + 4.5 * bar]
    lens = [bar, bar, bar, bar, bar / 2, bar / 2]
    for k, (st, ln, (kb, vc, vla, vln, hn)) in enumerate(zip(starts, lens, prog)):
        lay = 2
        schicht(I, "kb", [kb], st, ln, 1, 0.17, attack=0.03, release=0.35, send=0.25, seed=200 + k)
        schicht(I, "vc", vc, st, ln, 3, 0.14, attack=0.03, release=0.35, spread=0.25, seed=210 + k)
        schicht(I, "vla", vla, st, ln, lay, 0.12, attack=0.05, release=0.35, pan=-0.15, spread=0.2, seed=220 + k)
        schicht(I, "vln", vln, st, ln, lay, 0.11, attack=0.05, release=0.35, spread=0.35, seed=230 + k)
        schicht(I, "horn", hn, st, ln, 3 if k == 0 else 2, 0.15 if k == 0 else 0.11, attack=0.04, release=0.4,
                spread=0.3, seed=240 + k)
    # Schlagwerk: Grosse Trommel + Pauken in Achteln (unter der Stimme zurueckhaltend)
    muster = [1.0, 0, 0.6, 0.8, 0, 0.6, 0.9, 0.5]
    for b in range(5):
        tb_ = ti + b * bar
        for k, v in enumerate(muster):
            if not v or (b == 0 and k == 0):
                continue
            tk = tb_ + k * e8
            if v >= 0.8:
                play(I["trommel"].get("v4_rr1" if k == 0 else "v4_rr2", length=2.5), tk, 0.40 * v, send=0.2)
                play(I["pauke_tief"].get(k % 2, semis=P_TIEF, length=3.0), tk, 0.25 * v, send=0.25)
            else:
                pa = P_A if b in (1, 3) else P_D
                inst = "pauke_a" if b in (1, 3) else "pauke_d"
                play(I[inst].get("v3", semis=pa, length=2.5), tk, 0.24 * v, send=0.25)
        if b == 4:  # Wirbel in den Schlussakkord
            n = int(bar * SR)
            u = np.linspace(0, 1, n)
            roll = w3[:, int(0.3 * SR):int(0.3 * SR) + n] * np.cos(0.5 * np.pi * u) + w5[:, int(0.3 * SR):int(0.3 * SR) + n] * np.sin(0.5 * np.pi * u)
            play(roll * (0.2 + 0.8 * u ** 2), tb_, 0.30, send=0.25)
    # Heldenmotiv (eigene Melodie, D-Dur-Pentatonik): Hoerner + Geigen im ersten Takt, danach leiser
    mot_horn = [("D3", 1.0), ("A2", 0.5), ("D3", 0.5), ("E3", 1.0), ("F#3", 1.0)]
    mot_vln = [("D5", 1.0), ("A4", 0.5), ("D5", 0.5), ("E5", 1.0), ("F#5", 1.0)]
    melodie(I, "horn", mot_horn, ti + 0.02, q, layer=3, gain=0.17, attack=0.03, release=0.3, legato=0.05, pan=0.1, send=0.35)
    melodie(I, "vln", mot_vln, ti + 0.02, q, layer=2, gain=0.08, attack=0.04, release=0.3, legato=0.05, pan=-0.1, send=0.4)
    mot2 = [("F#5", 2.0), ("E5", 1.0), ("D5", 1.0), ("B4", 2.0), ("D5", 2.0), ("C#5", 2.0), ("E5", 2.0),
            ("D5", 2.0), ("E5", 2.0)]
    melodie(I, "vln", mot2, ti + bar, q, layer=1, gain=0.07, attack=0.15, release=0.4, legato=0.1, pan=-0.1, send=0.45)
    # Floete obenauf, sehr leise (Glanz)
    melodie(I, "floete_vib", [("A5", 2.0), ("F#5", 2.0)], ti + 2.02 * q, q, layer=1, gain=0.06, attack=0.1, release=0.4)
    # Aufträge kehren zurück (Pins): Harfe + leise Effekte
    rng = np.random.default_rng(710)
    pins = ["A5", "D6", "F#6", "A6", "B5", "E6", "D6"]
    for k in range(7):
        pt = EV["restore"] + 0.35 + k * 0.5
        sfx(pop(rng.uniform(800, 1300), 711 + k), pt, 0.14, pan=rng.uniform(-0.6, 0.6), send=0.3)
        play(I["harfe"].note(pins[k], 1.4, 1, release=1.0), pt + 0.02, 0.07, pan=rng.uniform(-0.6, 0.6), send=0.5)
    sfx(whoosh(1.4, 3000, 300, 0.4, 0.7, -0.6, 0.6, 730), EV["restore"] + 0.1, 0.14, send=0.3)
    # Tuerme stuerzen ein (Schnitt ins Dorf)
    vg = CUES["voice"]["v12"]["gaps"][0][1]
    sfx(snd_rumble(3.2, 43), vg - 0.4, 0.24, send=0.2)
    sfx(whoosh(1.0, 400, 4000, 0.7, 0.8, 0.5, -0.5, 731), EV["endcard"] - 0.7, 0.14, send=0.3)
    play(I["schellenbaum"].get(2, length=4.0, fade_out=2.0), EV["endcard"] - 0.3, 0.10, pan=0.3, send=0.5)

    # ================= Schlussakkord =================
    tf = EV["final"]
    rest = EV["end"] - tf + 0.6
    play(I["trommel"].get("v7_rr2", length=6.0, fade_out=3.0), tf, 0.53, send=0.25)
    play(I["pauke_d"].get("v4", semis=P_D, length=6.0), tf, 0.36, send=0.3)
    play(I["pauke_tief"].get(1, semis=P_TIEF, length=6.0), tf, 0.32, send=0.3)
    play(I["gong2"].get("gongHit_f", length=rest, fade_out=3.0), tf, 0.26, send=0.5)
    play(I["crash"].get("ff", length=rest, fade_out=3.0), tf, 0.12, send=0.4)
    rel = 2.2
    d = rest - rel
    schicht(I, "kb", ["D2"], tf, d, 1, 0.18, attack=0.02, release=rel, send=0.3, seed=300)
    schicht(I, "vc", ["D3", "A3"], tf, d, 3, 0.14, attack=0.02, release=rel, spread=0.25, seed=301)
    schicht(I, "vla", ["F#4", "A4"], tf, d, 2, 0.12, attack=0.03, release=rel, spread=0.2, seed=302)
    schicht(I, "vln", ["D5", "F#5", "A5"], tf, d, 2, 0.10, attack=0.03, release=rel, spread=0.4, seed=303)
    schicht(I, "horn", ["D3", "F#3", "A3", "D4"], tf, d, 3, 0.14, attack=0.03, release=rel, spread=0.3, seed=304)
    harfe_lauf(I, ["D3", "F#3", "A3", "D4", "E4", "F#4", "A4", "D5", "E5", "F#5", "A5", "D6"], tf + 0.02, 0.04,
               gain=0.08, dur=3.0, release=2.0)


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
        # Klang: die Stimme ist schon warm und hauchig; etwas weniger Druck in den tiefen Mitten,
        # mehr Klarheit bei 2,5 kHz, Zischlaute bei 6,5 kHz etwas weicher
        x = filt(x, "hp", 85, order=2)
        x = filt(x, "peak", 300, 1.0, -1.5)
        x = filt(x, "peak", 2500, 1.0, 1.5)
        x = filt(x, "peak", 6500, 1.2, -2.0)
        x = filt(x, "hs", 9000, 0.7, 1.0)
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


def begrenzer_gain(x, ceil):
    """Verstaerkungskurve eines Spitzenbegrenzers (Lookahead 5 ms, Glaettung 40 Hz) fuer Stereo-Signal x."""
    peak = np.max(np.abs(x), axis=0)
    roh = np.minimum(1.0, ceil / (peak + 1e-9))
    g = minimum_filter1d(roh, size=int(0.005 * SR) * 2 + 1)
    g = 1 + filt(g - 1, "lp", 40, order=1)
    return np.minimum(g, roh)


def fader():
    """Lautstaerke-Automation der Musik je Abschnitt (dB, linear dazwischen)."""
    pkt = [(0.0, 0.0), (EV["ring"] - 0.3, 0.0), (EV["ring"] + 0.3, 2.5), (EV["turn"] - 0.3, 2.5), (EV["turn"] + 0.2, 3.5),
           (EV["rise"], 3.5), (EV["rise"] + 1.0, 2.0), (EV["hope"] - 0.4, 2.0), (EV["hope"] + 0.2, 3.0),
           (EV["vanish"] - 0.2, 3.0), (EV["vanish"] + 0.6, 0.0), (EV["riser"], 0.0), (EV["impact"] - 0.05, 4.0),
           (EV["impact"], 3.0), (EV["final"] - 0.2, 3.0), (EV["final"], 1.5), (DUR + 1.0, 1.5)]
    t = np.arange(N) / SR
    db = np.interp(t, [p[0] for p in pkt], [p[1] for p in pkt])
    return 10 ** (db / 20)


def main(out_path):
    score()
    voice()
    f = fader()
    MUSIC.x *= f
    VERB.x *= f
    music = MUSIC.x + convolve(VERB.x, make_ir(3.4, 900)) * 0.55
    sfxb = SFX.x
    vox = VOICE.x + convolve(VVERB.x, make_ir(1.3, 901, damp=0.6, bright_cut=2500)) * 0.6
    # Spitzen der Stimme sanft begrenzen (bis 5 dB unter dem Maximum), damit der Summen-Limiter kaum noch eingreift
    gv = begrenzer_gain(vox, np.max(np.abs(vox)) * 10 ** (-5.0 / 20))
    vox *= gv
    print(f"Stimmen-Begrenzer: mehr als 1 dB in {np.mean(gv < 10 ** (-1 / 20)) * 100:.2f} %, "
          f"mehr als 3 dB in {np.mean(gv < 10 ** (-3 / 20)) * 100:.2f} % der Zeit")

    # Ducking: Musik unter der Stimme leiser (nach Zeitplan, in drei Bändern)
    lane = np.zeros(N)
    for v in CUES["voice"].values():
        a, b = int((v["on"] - 0.10) * SR), int((v["off"] + 0.18) * SR)
        lane[max(a, 0):b] = 1.0
    # tiefer absenken, wo Musik und Effekte am dichtesten sind (Spracherkennung im Mix: "Fliese", "Farbe", "rissen ... an sich")
    for k, until, depth in [("v02", None, 1.6), ("v03", None, 1.3), ("v07", None, 1.7)]:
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
    g = begrenzer_gain(mix, 10 ** (-2.0 / 20))
    mix *= g
    lufs2 = meter.integrated_loudness(mix.T)
    print(f"Lautheit: {lufs:.1f} -> {lufs2:.1f} LUFS, Spitze {20 * np.log10(np.max(np.abs(mix))):.2f} dBFS, "
          f"Limiter max {20 * np.log10(g.min()):.2f} dB bei {np.argmin(g) / SR:.2f} s, "
          f"mehr als 1 dB in {np.mean(g < 10 ** (-1 / 20)) * 100:.2f} % der Zeit")
    sf.write(out_path, mix.T.astype(np.float32), SR, subtype="PCM_24")
    # Stems fuer Kontrolle
    stem_dir = os.path.join(os.path.dirname(out_path), "stems")
    os.makedirs(stem_dir, exist_ok=True)
    for name, x in [("musik", music), ("effekte", sfxb), ("stimme", vox)]:
        sf.write(os.path.join(stem_dir, name + ".wav"), (x[:, :end] * 10 ** ((-14.0 - lufs) / 20)).T.astype(np.float32), SR, subtype="FLOAT")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "build", "ton.wav"))
