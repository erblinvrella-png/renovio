"""Zeitplan (cue sheet) fuer das Renovio-Werbevideo.

Liest die Sprachaufnahmen aus stimme/, misst Einsatz, Ende und Pausen jedes
Satzes und legt daraus alle Zeitpunkte fest, die Ton (ton.py) und Bild
(szene.js) gemeinsam benutzen. Ergebnis: cues.json und cues.js.
"""
import json
import os

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))

# id, Text, Untertitel-Teile (Index der Sprechpause, an der geteilt wird)
LINES = {
    "v01": ("Wasser.", []),
    "v02": ("Fliese.", []),
    "v03": ("Farbe.", []),
    "v04": ("Strom.", []),
    "v05": ("Vor langer Zeit lebten die vier Handwerke in Frieden zusammen.", []),
    "v06": ("Doch alles änderte sich, als die großen Konzerne angriffen.", [0]),
    "v07": ("Sie rissen alle Aufträge an sich. Für das kleine Handwerk blieb nichts übrig.", [0]),
    "v08": ("Nur Renovio, Meister aller vier Handwerke, konnte sie aufhalten.", []),
    "v09": ("Doch als die Welt ihn am meisten brauchte, verschwand er.", []),
    "v10": ("Aber jetzt …", []),
    "v11": ("… ist er zurück.", []),
    "v12": ("Und er holt die Aufträge dorthin zurück, wo sie hingehören: zum Handwerk vor Ort.", [0]),
    "v13": ("Renovio. Lokales Handwerk, direkter Kontakt.", []),
}

# Sprechpausen, die Bild und Ton steuern: je Zeile die Woerter, nach denen die Pause kommt.
# Eine natuerliche Stimme atmet auch an anderen Stellen; gewaehlt wird deshalb je Wort die
# gemessene Pause, die der Schaetzung (Anteil am Text) am naechsten liegt.
PAUSEN = {
    "v06": ["sich,"],
    "v07": ["sich."],
    "v08": ["Renovio,", "Handwerke,"],
    "v09": ["brauchte,"],
    "v12": ["zurück,"],
    "v13": ["Renovio.", "Handwerk,"],
}

# Untertitel-Text je Teil (muss zur Anzahl der Teilungen passen)
CAPTION_PARTS = {
    "v06": ["Doch alles änderte sich,", "als die großen Konzerne angriffen."],
    "v07": ["Sie rissen alle Aufträge an sich.", "Für das kleine Handwerk blieb nichts übrig."],
    "v12": ["Und er holt die Aufträge dorthin zurück,", "wo sie hingehören: zum Handwerk vor Ort."],
}


def analyse(path):
    x, sr = sf.read(path)
    if x.ndim > 1:  # Stereo-Aufnahmen zu Mono
        x = x.mean(axis=1)
    hop = int(sr * 0.01)
    n = len(x) // hop
    rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1))
    db = 20 * np.log10(rms + 1e-9)
    voiced = db > db.max() - 38
    idx = np.where(voiced)[0]
    on, off = idx[0] * 0.01, (idx[-1] + 1) * 0.01
    gaps, run = [], 0
    for i in range(idx[0], idx[-1] + 1):
        if not voiced[i]:
            run += 1
        else:
            if run >= 7:
                gaps.append(((i - run) * 0.01, i * 0.01))
            run = 0
    return {"len": len(x) / sr, "on": on, "off": off, "gaps": gaps, "sr": sr}


def pausen_waehlen(a, text, woerter):
    """Waehlt fuer jedes Wort die gemessene Pause, die der Schaetzung nach Zeichenanteil am naechsten liegt."""
    out = []
    for w in woerter:
        frac = (text.index(w) + len(w)) / len(text)
        est = a["on"] + frac * (a["off"] - a["on"])
        if not a["gaps"]:
            raise SystemExit(f"keine Sprechpause gefunden (erwartet nach '{w}')")
        out.append(min(a["gaps"], key=lambda g: abs((g[0] + g[1]) / 2 - est)))
    if len(set(out)) != len(out):
        raise SystemExit(f"zwei erwartete Pausen fallen auf dieselbe Stelle: {woerter}")
    return out


def main():
    A = {k: analyse(os.path.join(HERE, "stimme", f"{k}.wav")) for k in LINES}
    for k, a in A.items():
        a["alle_pausen"] = a["gaps"]
        a["gaps"] = pausen_waehlen(a, LINES[k][0], PAUSEN[k]) if k in PAUSEN else []
    voice = {}

    def place(k, speech_on):
        a = A[k]
        at = speech_on - a["on"]  # Startzeit der Datei
        voice[k] = {
            "file": f"stimme/{k}.wav",
            "at": round(at, 3),
            "on": round(at + a["on"], 3),
            "off": round(at + a["off"], 3),
            "gaps": [(round(at + g0, 3), round(at + g1, 3)) for g0, g1 in a["gaps"]],
            "text": LINES[k][0],
        }
        return voice[k]

    ev = {}
    # 1) Die vier Elemente – ein Gong alle 2,4 s
    for i, k in enumerate(["v01", "v02", "v03", "v04"]):
        g = 1.2 + 2.4 * i
        ev[f"g{i + 1}"] = g
        place(k, g + 0.5)
    ev["ring"] = 10.4
    # 2) Frieden
    v5 = place("v05", 11.2)
    # 3) Die Konzerne greifen an (spaetestens 0,6 s nach dem Ende von v05)
    v6 = place("v06", max(15.9, v5["off"] + 0.6))
    ev["turn"] = v6["on"]
    ev["rise"] = v6["gaps"][0][1]  # "als die großen Konzerne …"
    ev["attack"] = round(v6["off"] + 0.12, 3)
    v7 = place("v07", ev["attack"] + 0.95)
    ev["papers"] = v7["on"]
    ev["attack_bar"] = round((v7["off"] + 0.75 - ev["attack"]) / 3, 4)  # 3 Takte Trommeln
    ev["hope"] = round(ev["attack"] + 3 * ev["attack_bar"], 3)
    # 4) Renovio – die letzte Hoffnung
    v8 = place("v08", ev["hope"] + 0.45)
    ev["converge"] = v8["on"]
    ev["formed"] = v8["gaps"][0][1]  # "Meister aller vier Handwerke"
    ev["glow"] = v8["gaps"][1][1]  # "konnte sie aufhalten"
    # 5) … verschwand er
    v9 = place("v09", v8["off"] + 1.0)
    ev["vanish"] = v9["gaps"][-1][1]  # "verschwand er"
    ev["dark"] = round(v9["off"] + 0.3, 3)
    # 6) Stille, Herzschlag, Rückkehr
    ev["heart1"] = round(ev["dark"] + 1.9, 3)
    ev["heart2"] = round(ev["heart1"] + 0.95, 3)
    v10 = place("v10", ev["heart2"] + 1.15)
    ev["riser"] = round(v10["on"] - 0.7, 3)
    v11 = place("v11", v10["off"] + 0.65)
    ev["impact"] = round(v11["off"] + 0.18, 3)
    # 7) Triumph
    v12 = place("v12", ev["impact"] + 2.7)
    ev["restore"] = v12["on"]
    ev["endcard"] = round(v12["off"] + 0.55, 3)
    v13 = place("v13", ev["endcard"] + 0.75)
    ev["final"] = round(v13["off"] + 0.45, 3)
    ev["bar"] = round((ev["final"] - ev["impact"]) / 5, 4)  # 5 Takte bis zum Schlussakkord
    ev["end"] = round(ev["final"] + 4.6, 3)

    # Untertitel
    captions = []
    for k, v in voice.items():
        if k in ("v01", "v02", "v03", "v04"):
            continue  # die Elemente erscheinen als große Titel
        parts = CAPTION_PARTS.get(k)
        if not parts:
            captions.append({"t0": v["on"] - 0.1, "t1": v["off"] + 0.35, "text": v["text"], "id": k})
        else:
            cut = v["gaps"][LINES[k][1][0]]
            captions.append({"t0": v["on"] - 0.1, "t1": cut[1] - 0.05, "text": parts[0], "id": k + "a"})
            captions.append({"t0": cut[1] - 0.05, "t1": v["off"] + 0.35, "text": parts[1], "id": k + "b"})

    ev = {k: round(float(x), 3) for k, x in ev.items()}
    cues = {"fps": 30, "duration": ev["end"], "ev": ev, "voice": voice, "captions": captions}
    with open(os.path.join(HERE, "cues.json"), "w") as f:
        json.dump(cues, f, ensure_ascii=False, indent=1)
    with open(os.path.join(HERE, "cues.js"), "w") as f:
        f.write("window.CUES = " + json.dumps(cues, ensure_ascii=False) + ";\n")
    for k, x in sorted(ev.items(), key=lambda kv: kv[1]):
        print(f"{x:7.3f}  {k}")
    for k, v in voice.items():
        print(f"{k} {v['on']:6.2f}-{v['off']:6.2f}  {v['text']}")


if __name__ == "__main__":
    main()
