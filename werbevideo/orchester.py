"""Einfacher Sampler fuer echte Instrumentenaufnahmen.

Quelle der Aufnahmen: "Versilian Studios Chamber Orchestra 2 – Community Edition"
(VSCO-2-CE, https://github.com/sgossner/VSCO-2-CE), Lizenz CC0 (gemeinfrei).
Die Samples liegen nicht im Repository (rund 700 MB). Wie man sie holt, steht in
README.md; der Ordner wird ueber die Umgebungsvariable VSCO_DIR gefunden.

Die Noten der Partitur stehen in ton.py. Hier gibt es nur:
  Instrument(...).note(...)  – gestimmte Instrumente (Streicher, Harfe, Floete, Horn)
  Hit(...).get(...)          – Schlagwerk ohne feste Tonhoehe (Gong, Pauke, Becken, Trommel)
"""
import glob
import os
import re
from fractions import Fraction

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
VSCO = os.environ.get("VSCO_DIR", os.path.join(HERE, "samples", "vsco-2-ce"))

NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def midi(name):
    """'D4' -> 62, 'F#3' -> 54, 'Bb2' -> 46 (wissenschaftliche Oktavzaehlung, A4 = 440 Hz)."""
    s = NOTE[name[0]]
    rest = name[1:]
    while rest and rest[0] in "#b":
        s += 1 if rest[0] == "#" else -1
        rest = rest[1:]
    return 12 * (int(rest) + 1) + s


def _ratio(r):
    """Resampling-Verhaeltnis als Bruch (Abweichung weit unter 1 Cent)."""
    f = Fraction(r).limit_denominator(1200)
    return f.numerator, f.denominator


_CACHE = {}


def _load(path):
    if path not in _CACHE:
        x, sr = sf.read(path, always_2d=True, dtype="float32")
        x = x.T
        if x.shape[0] == 1:
            x = np.vstack([x, x])
        _CACHE[path] = (x, sr)
    return _CACHE[path]


def _shift(x, sr, semis):
    """Tonhoehe um 'semis' Halbtoene verschieben (Abspielgeschwindigkeit) und auf SR bringen."""
    r = SR / (sr * 2 ** (semis / 12))
    up, down = _ratio(r)
    if up == down:
        return x.copy()
    return resample_poly(x, up, down, axis=1)


def _rms(x, sr, a=0.25, b=2.0):
    seg = x[:, int(a * sr):int(b * sr)]
    return np.sqrt(np.mean(seg ** 2)) + 1e-12


class Instrument:
    """Gestimmtes Instrument aus Einzelton-Samples.

    pattern:  glob relativ zu VSCO
    octave:   Korrektur der Oktavzaehlung im Dateinamen (VSCO-Streicher, -Floete, -Horn: +1)
    layer_re: regulaerer Ausdruck fuer die Dynamikstufe im Dateinamen
    """

    def __init__(self, pattern, octave=1, layer_re=r"_v(\d)", tune_cents=0.0, norm_window=(0.25, 2.0), level=1.0):
        files = sorted(glob.glob(os.path.join(VSCO, pattern)))
        if not files:
            raise FileNotFoundError(f"Keine Samples fuer {pattern} in {VSCO} (siehe README.md)")
        self.samples = []
        for f in files:
            m = re.search(r"_([A-G][#b]?)(-?\d)(?=[_.])", os.path.basename(f))
            if not m:
                continue
            root = midi(m.group(1) + str(int(m.group(2)) + octave))
            lm = re.search(layer_re, os.path.basename(f)) if layer_re else None
            layer = int(lm.group(1)) if lm else 1
            self.samples.append((root, layer, f))
        self.layers = sorted({s[1] for s in self.samples})
        self.tune = tune_cents / 100.0
        # Pegel je Dynamikstufe: Median-RMS im Fenster norm_window = 1.0.
        # Damit bestimmt 'gain' in der Partitur die Lautstaerke, die Stufe nur die Klangfarbe.
        a, b = norm_window
        self.norm = {}
        for l in self.layers:
            lv = [_rms(*_load(f), a, b) for r, ly, f in self.samples if ly == l]
            self.norm[l] = level / np.median(lv)
        self._notes = {}

    def _pick(self, m, layer):
        if layer not in self.layers:
            layer = min(self.layers, key=lambda l: abs(l - layer))
        cand = [s for s in self.samples if s[1] == layer]
        # naechstgelegener Grundton; bei Gleichstand lieber nach unten verschieben (klingt natuerlicher)
        return min(cand, key=lambda s: (abs(s[0] - m), s[0] < m))

    def raw(self, m, layer):
        """Ganzes Sample auf Tonhoehe m (MIDI, auch gebrochen) bei SR, normiert."""
        key = (round(m * 100), layer)
        if key not in self._notes:
            root, ly, f = self._pick(m, layer)
            x, sr = _load(f)
            self._notes[key] = _shift(x, sr, m - root - self.tune) * self.norm[ly]
        return self._notes[key]

    def note(self, pitch, dur, layer=1, attack=0.0, release=0.4, offset=0.0, rng=None):
        """Ton der Laenge dur (s) inkl. Ausklang 'release'.

        pitch: Notenname ('D4') oder MIDI-Zahl. Ist das Sample zu kurz, wird der gehaltene
        Teil mit langen, weich ueberblendeten Abschnitten verlaengert.
        """
        m = midi(pitch) if isinstance(pitch, str) else float(pitch)
        x = self.raw(m, layer)
        a = int(offset * SR)
        need = int((dur + release) * SR)
        if x.shape[1] - a < need:
            x = stretch(x, a, need, rng)
        else:
            x = x[:, a:a + need]
        y = x.copy()
        n = y.shape[1]
        if attack > 0:
            k = min(n, int(attack * SR))
            y[:, :k] *= np.sin(0.5 * np.pi * np.linspace(0, 1, k)) ** 2
        k = min(n, int(release * SR))
        if k > 0:
            y[:, n - k:] *= np.cos(0.5 * np.pi * np.linspace(0, 1, k)) ** 2
        return y


def stretch(x, a, need, rng=None):
    """Gehaltenen Klang auf 'need' Samples verlaengern (ab Position a).

    Der Anfang (Einschwingen) bleibt, danach werden 1,6-s-Abschnitte aus dem ruhigen Mittelteil
    mit gleichleistungs-Ueberblendung aneinandergereiht.
    """
    rng = rng or np.random.default_rng(len(x[0]))
    n = x.shape[1]
    lo, hi = int(1.2 * SR), n - int(0.6 * SR)
    seg, hop = int(1.6 * SR), int(0.8 * SR)
    out = np.zeros((2, need + seg))
    head = min(n - a, int(2.0 * SR))
    out[:, :head] += x[:, a:a + head]
    w = np.sin(np.linspace(0, np.pi, seg)) ** 1.0  # Summe zweier halb versetzter Fenster ~ gleiche Leistung
    pos = head - hop
    # Uebergang vom Kopf in den ersten Abschnitt
    fade = np.cos(0.5 * np.pi * np.linspace(0, 1, hop)) ** 2
    out[:, pos:head] *= np.sqrt(fade)
    while pos < need:
        s = int(rng.uniform(lo, max(lo + 1, hi - seg))) if hi - seg > lo else max(0, n - seg)
        part = x[:, s:s + seg]
        out[:, pos:pos + part.shape[1]] += part * w[:part.shape[1]]
        pos += hop
    return out[:, :need]


class Hit:
    """Schlagwerk und Einzelklaenge: ganze Datei, optional verstimmt, normiert auf Spitze 1."""

    def __init__(self, pattern):
        self.files = sorted(glob.glob(os.path.join(VSCO, pattern)))
        if not self.files:
            raise FileNotFoundError(f"Keine Samples fuer {pattern} in {VSCO} (siehe README.md)")
        self._c = {}

    def _index(self, which):
        if isinstance(which, int):
            return which % len(self.files)
        stems = [os.path.splitext(os.path.basename(f))[0] for f in self.files]
        if which in stems:
            return stems.index(which)
        hits = [i for i, s in enumerate(stems) if which in s]
        if not hits:
            raise KeyError(f"{which} nicht in {stems}")
        return hits[0]

    def get(self, which=0, semis=0.0, length=None, fade_out=0.5):
        """Sample 'which' (Index oder Name/Namensteil), um 'semis' Halbtoene verstimmt, Spitze 1."""
        i = self._index(which)
        key = (i, round(semis * 100), length, fade_out)
        if key not in self._c:
            x, sr = _load(self.files[i])
            y = _shift(x, sr, semis)
            y = y / (np.max(np.abs(y)) + 1e-12)
            if length is not None and y.shape[1] > int(length * SR):
                y = y[:, :int(length * SR)].copy()
                k = int(min(fade_out, length) * SR)
                y[:, -k:] *= np.cos(0.5 * np.pi * np.linspace(0, 1, k)) ** 2
            self._c[key] = y
        return self._c[key]

    def names(self):
        return [os.path.basename(f) for f in self.files]
