"""Baut werbevideo/stimme/v01-v13.wav aus den Qwen3-TTS-Takes (entworfene Stimme, per Klon fuer alle Zeilen).

- schneidet "Wasser. ... Fliese. ... Farbe. ... Strom." in vier Zeilen (an den drei laengsten Pausen)
- teilt "Aber jetzt ... ist er zurueck." an der laengsten Pause in v10 und v11
- schneidet Stille vorn und hinten ab
Aufruf: python3 zeilen_bauen.py <takes-ordner> <ausgabeordner>   (z. B. takes ../stimme)
"""
import os, sys, json
import numpy as np, soundfile as sf

TAKES = "takes"
WAHL_DATEI = os.path.join(os.path.dirname(os.path.abspath(__file__)), "wahl.json")


def env_db(x, sr, hop=0.005, win=0.02):
    h, w = int(hop * sr), int(win * sr)
    n = max(1, (len(x) - w) // h)
    e = np.array([np.sqrt(np.mean(x[i * h:i * h + w] ** 2)) for i in range(n)])
    return 20 * np.log10(e + 1e-9) - 20 * np.log10(e.max() + 1e-9), h


def luecken(x, sr, thr=-40, mind=0.10):
    db, h = env_db(x, sr)
    v = np.where(db > thr)[0]
    out, s = [], None
    for i in range(v[0], v[-1] + 1):
        if db[i] <= thr and s is None:
            s = i
        elif db[i] > thr and s is not None:
            if (i - s) * h / sr >= mind:
                out.append((s * h / sr, i * h / sr))
            s = None
    return out, v[0] * h / sr, (v[-1] + 4) * h / sr


def zuschneiden(x, sr, vor=0.25, nach=0.35, thr=-40):
    db, h = env_db(x, sr)
    v = np.where(db > thr)[0]
    on, off = v[0] * h / sr, (v[-1] + 4) * h / sr
    a, b = max(0, int((on - vor) * sr)), min(len(x), int((off + nach) * sr))
    y = x[a:b].copy()
    f = int(0.01 * sr)
    y[:f] *= np.linspace(0, 1, f)
    y[-f:] *= np.linspace(1, 0, f)
    return np.concatenate([np.zeros(int(0.05 * sr)), y, np.zeros(int(0.05 * sr))])


def teilen(x, sr, n_teile):
    gaps, on, off = luecken(x, sr)
    if len(gaps) < n_teile - 1:
        raise SystemExit(f"nur {len(gaps)} Pausen gefunden, {n_teile - 1} noetig")
    cuts = sorted(sorted(gaps, key=lambda g: g[1] - g[0], reverse=True)[:n_teile - 1])
    grenzen = [0] + [int((g0 + g1) / 2 * sr) for g0, g1 in cuts] + [len(x)]
    return [x[a:b].copy() for a, b in zip(grenzen[:-1], grenzen[1:])]


def laden(name):
    x, sr = sf.read(f"{TAKES}/{name}.wav")
    return x.astype(np.float64), sr


def main(out):
    WAHL = json.load(open(WAHL_DATEI))
    os.makedirs(out, exist_ok=True)
    zeilen = {}
    x, sr = laden(WAHL["v0104"])
    for k, teil in zip(["v01", "v02", "v03", "v04"], teilen(x, sr, 4)):
        zeilen[k] = (teil, sr, WAHL["v0104"])
    x, sr = laden(WAHL["v1011"])
    for k, teil in zip(["v10", "v11"], teilen(x, sr, 2)):
        zeilen[k] = (teil, sr, WAHL["v1011"])
    for k in ["v05", "v06", "v07", "v08", "v09", "v12", "v13"]:
        x, sr = laden(WAHL[k])
        zeilen[k] = (x, sr, WAHL[k])
    for k in sorted(zeilen):
        x, sr, quelle = zeilen[k]
        y = zuschneiden(x, sr, vor=0.15 if k in ("v01", "v02", "v03", "v04", "v11") else 0.25)
        sf.write(os.path.join(out, f"{k}.wav"), y.astype(np.float32), sr, subtype="PCM_24")
        gaps, on, off = luecken(y, sr)
        print(f"{k}: {quelle:14s} {len(y) / sr:5.2f}s  Pausen {[(round(a, 2), round(b, 2)) for a, b in gaps]}")


if __name__ == "__main__":
    TAKES = sys.argv[1]
    main(sys.argv[2])
