# Renovio – Werbevideo „Die Rückkehr“

Ein Werbevideo (57,7 s) für Renovio im Stil eines epischen Serien-Intros:
Die vier Gewerke (Sanitär, Fliesenleger, Maler, Elektriker) lebten in Frieden,
bis die großen Konzerne alle Aufträge an sich rissen. Renovio, die letzte Hoffnung,
verschwand. Und jetzt ist er zurück und holt die Aufträge zum Handwerk vor Ort zurück.

| Datei | Format | Einsatz |
| --- | --- | --- |
| `renovio-werbevideo-16x9.mp4` | 1920 × 1080, 30 fps, H.264 + AAC | YouTube, Website, Präsentationen |
| `renovio-werbevideo-9x16.mp4` | 1080 × 1920, 30 fps, H.264 + AAC | Instagram Reels, TikTok, WhatsApp-Status |

Die Untertitel sind ins Bild eingebrannt, damit das Video auch ohne Ton funktioniert.

## Sprechertext

| Zeit | Text |
| --- | --- |
| 0:01 | Wasser! · Fliese. · Farbe! · Strom. |
| 0:11 | Vor langer Zeit lebten die vier Handwerke in Frieden zusammen. |
| 0:15 | Doch alles änderte sich, als die großen Konzerne angriffen. |
| 0:20 | Sie rissen alle Aufträge an sich. Für das kleine Handwerk blieb nichts übrig. |
| 0:26 | Nur Renovio, Meister aller vier Gewerke, konnte sie aufhalten. |
| 0:31 | Doch als die Welt ihn am meisten brauchte, verschwand er. |
| 0:38 | Aber jetzt … ist er zurück. |
| 0:43 | Und er holt die Aufträge dorthin zurück, wo sie hingehören: zum Handwerk vor Ort. |
| 0:49 | Renovio. Lokales Handwerk, direkter Kontakt. |

## Rechte

Alles in diesem Ordner ist selbst erzeugt: Musik und Geräusche werden in `ton.py`
synthetisiert, die Grafik in `szene.js` gezeichnet. Es werden keine Musik, Töne, Figuren,
Namen oder Logos aus bestehenden Serien oder Filmen verwendet.

- Stimme: synthetische Sprecherstimme (Piper TTS, Modell `de_DE-thorsten-high`;
  Trainingsdaten: Thorsten-Voice-Datensatz, laut Modellkarte CC0). Für eine bezahlte
  Kampagne kann man den Text auch von einem echten Sprecher einsprechen lassen (siehe unten).
- Schriften: Manrope und Cinzel (SIL Open Font License 1.1), in `fonts/` mit Lizenztexten.

## Aufbau

| Datei | Aufgabe |
| --- | --- |
| `stimme/v01.wav … v13.wav` | die 13 Sprecherzeilen (beste von je 8 Aufnahmen, per Spracherkennung geprüft: `stimme/asr-check.json`) |
| `zeitplan.py` | misst Einsätze und Pausen der Sprachaufnahmen und legt daraus den Zeitplan fest → `cues.json` / `cues.js` |
| `ton.py` | komponiert Musik und Geräusche zum Zeitplan, mischt die Stimme dazu → `build/ton.wav` (−14 LUFS) |
| `szene.html`, `szene.js` | zeichnet jedes Bild auf ein Canvas (`renderFrame(t)`, ohne inneren Zustand) |
| `render.cjs` | rendert alle Bilder mit Playwright/Chromium und baut mit ffmpeg das MP4 |

## Neu erzeugen

Voraussetzungen: Python 3 mit `numpy scipy soundfile pyloudnorm`, Node.js mit `playwright`
(Chromium), `ffmpeg`.

```bash
cd werbevideo
python3 zeitplan.py                       # Zeitplan aus den Sprachaufnahmen
python3 ton.py                            # Musik + Mischung → build/ton.wav
node render.cjs --w 1920 --h 1080 --out renovio-werbevideo-16x9.mp4
node render.cjs --w 1080 --h 1920 --out renovio-werbevideo-9x16.mp4
```

Vorschau im Browser mit Ton (nach `python3 ton.py`): `szene.html` über einen lokalen Webserver öffnen
(z. B. `python3 -m http.server` im Ordner `werbevideo`, dann `http://localhost:8000/szene.html`)
und ins Bild klicken.

Einzelne Testbilder: `node render.cjs --w 1920 --h 1080 --times 6.7,27.9,50.6 --dir build/test`.

## Eigene Stimme verwenden

Neue Aufnahmen einfach als `stimme/v01.wav … v13.wav` (Mono, gleiche Zeilen wie oben)
ablegen und die vier Befehle oben ausführen. Zeitplan, Musik und Animation passen sich
automatisch an die neuen Längen und Pausen an.
