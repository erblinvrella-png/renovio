# Renovio – Werbevideo „Die Rückkehr“

Ein Werbevideo (60 s) für Renovio im Stil eines epischen Serien-Intros:
Die vier Gewerke (Sanitär, Fliesenleger, Maler, Elektriker) lebten in Frieden,
bis die großen Konzerne alle Aufträge an sich rissen. Renovio, die letzte Hoffnung,
verschwand. Und jetzt ist er zurück und holt die Aufträge zum Handwerk vor Ort zurück.

| Datei | Format | Einsatz |
| --- | --- | --- |
| `renovio-werbevideo-16x9.mp4` | 1920 × 1080, 30 fps, H.264 + AAC | YouTube, Website, Präsentationen |
| `renovio-werbevideo-9x16.mp4` | 1080 × 1920, 30 fps, H.264 + AAC | Instagram Reels, TikTok, WhatsApp-Status |

Ton: −14 LUFS, Spitze unter −1 dBTP. Die Untertitel sind ins Bild eingebrannt,
damit das Video auch ohne Ton funktioniert.

## Sprechertext

Ruhige, warme Erzählerin mit Pausen und Hall, wie bei einem Serien-Intro.

| Zeit | Text |
| --- | --- |
| 0:01 | Wasser. · Fliese. · Farbe. · Strom. |
| 0:11 | Vor langer Zeit lebten die vier Handwerke in Frieden zusammen. |
| 0:15 | Doch alles änderte sich, als die großen Konzerne angriffen. |
| 0:20 | Sie rissen alle Aufträge an sich. Für das kleine Handwerk blieb nichts übrig. |
| 0:26 | Nur Renovio, Meister aller vier Handwerke, konnte sie aufhalten. |
| 0:31 | Doch als die Welt ihn am meisten brauchte, verschwand er. |
| 0:39 | Aber jetzt … ist er zurück. |
| 0:45 | Und er holt die Aufträge dorthin zurück, wo sie hingehören: zum Handwerk vor Ort. |
| 0:51 | Renovio. Lokales Handwerk, direkter Kontakt. |

## Rechte

Es werden keine Musik, Töne, Stimmen, Figuren, Namen oder Logos aus bestehenden Serien
oder Filmen verwendet. Die Erzählweise ist an epische Serien-Intros angelehnt, Melodien,
Text und Grafik sind eigenständig.

- **Stimme:** KI-Sprecherin, offline erzeugt mit [Supertonic 3](https://huggingface.co/Supertone/supertonic-3)
  von Supertone (Modell-Lizenz OpenRAIL-M, Code MIT), Sprecherin Nr. 1 (`sid 1`).
  Es ist keine Nachbildung einer echten Person. OpenRAIL-M erlaubt auch kommerzielle Nutzung,
  schließt aber bestimmte Verwendungen aus (z. B. Täuschung oder Rechtsverstöße). Die Details stehen in der Lizenz.
- **Musik:** echte Instrumentenaufnahmen aus „Versilian Studios Chamber Orchestra 2 – Community Edition“
  ([VSCO-2-CE](https://github.com/sgossner/VSCO-2-CE), CC0 1.0, gemeinfrei). Sie sind in `ton.py`
  Note für Note neu komponiert: Streicher, Harfe, Flöte, Horn, Pauken, Gong, Becken, große Trommel,
  Triangel, Schellenbaum.
- **Geräusche** (Wind, Wasser, Fliesen, Pinsel, Funken, Whooshes): in `ton.py` synthetisiert.
- **Schriften:** Manrope und Cinzel (SIL Open Font License 1.1), in `fonts/` mit Lizenztexten.

## Aufbau

| Datei | Aufgabe |
| --- | --- |
| `stimme/v01.wav … v13.wav` | die 13 Sprecherzeilen (je Zeile die beste von mehreren Aufnahmen, mit zwei Spracherkennern geprüft: `stimme/asr-check.json`) |
| `zeitplan.py` | misst Einsätze und Pausen der Sprachaufnahmen und legt daraus den Zeitplan fest → `cues.json` / `cues.js` |
| `orchester.py` | einfacher Sampler: spielt die Instrumentenaufnahmen in jeder Tonhöhe und Länge |
| `ton.py` | Partitur, Geräusche und Mischung zum Zeitplan, mit der Stimme → `build/ton.wav` (−14 LUFS) |
| `samples.txt` | Liste der benötigten Instrumentenaufnahmen (für den Download unten) |
| `szene.html`, `szene.js` | zeichnet jedes Bild auf ein Canvas (`renderFrame(t)`, ohne inneren Zustand) |
| `render.cjs` | rendert alle Bilder mit Playwright/Chromium und baut mit ffmpeg das MP4 |

## Neu erzeugen

Voraussetzungen: Python 3 mit `numpy scipy soundfile pyloudnorm`, Node.js mit `playwright`
(Chromium), `ffmpeg`, `git`.

Die Instrumentenaufnahmen liegen nicht im Repository (rund 700 MB). Einmalig nur die benötigten holen:

```bash
cd werbevideo
git clone --filter=blob:none --no-checkout https://github.com/sgossner/vsco-2-ce.git samples/vsco-2-ce
git -C samples/vsco-2-ce sparse-checkout set --no-cone --stdin < samples.txt
git -C samples/vsco-2-ce checkout
```

Liegen sie woanders, den Ordner mit der Umgebungsvariable `VSCO_DIR` angeben. Danach:

```bash
python3 zeitplan.py                       # Zeitplan aus den Sprachaufnahmen
python3 ton.py                            # Musik + Mischung → build/ton.wav
node render.cjs --w 1920 --h 1080 --workers 4 --out renovio-werbevideo-16x9.mp4
node render.cjs --w 1080 --h 1920 --workers 4 --out renovio-werbevideo-9x16.mp4
```

Vorschau im Browser mit Ton (nach `python3 ton.py`): `szene.html` über einen lokalen Webserver öffnen
(z. B. `python3 -m http.server` im Ordner `werbevideo`, dann `http://localhost:8000/szene.html`)
und ins Bild klicken.

Einzelne Testbilder: `node render.cjs --w 1920 --h 1080 --times 6.7,27.9,50.6 --dir build/test`.

## Wie die Stimme entstanden ist

Supertonic 3 über sherpa-onnx (`sherpa-onnx-supertonic-3-tts-int8-2026-05-11`), Sprecherin `sid 1`,
Sprache `de`, 32 Schritte, Tempo 0,92. Je Zeile wurden mehrere Aufnahmen erzeugt und mit
Whisper small und Whisper large-v3-turbo geprüft. Ein paar Kniffe:

- „Fliese.“ und „Farbe.“ wurden als „Die Fliese.“ / „Die Farbe.“ gesprochen und der Artikel danach
  abgeschnitten, weil die einzelnen Wörter sonst undeutlich klangen.
- In Zeile 8 steht im Eingabetext „fier“ statt „vier“, sonst klang es wie „wir“.
- Den Slogan spricht das Modell allein fast englisch („Director Contact“). Er stammt deshalb aus dem
  Satz „Das ist Renovio. Lokales Handwerk, direkter Kontakt.“ und wurde hinter das „Renovio.“ gesetzt.
- Das Modell macht an Kommas kaum Pausen. Die Pausen sind nachträglich verlängert.

## Eigene Stimme verwenden

Neue Aufnahmen einfach als `stimme/v01.wav … v13.wav` (Mono, gleiche Zeilen wie oben)
ablegen und die Befehle oben ausführen. Zeitplan, Musik und Animation passen sich
automatisch an die neuen Längen und Pausen an. Für eine bezahlte Kampagne lohnt sich
eine echte Sprecherin.
