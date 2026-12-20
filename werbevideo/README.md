# Renovio – Werbevideo „Die Rückkehr“

Ein Werbevideo (62 s) für Renovio im Stil eines epischen Serien-Intros:
Die vier Gewerke (Sanitär, Fliesenleger, Maler, Elektriker) lebten in Frieden,
bis die großen Konzerne alle Aufträge an sich rissen. Renovio, die letzte Hoffnung,
verschwand. Und jetzt ist er zurück und holt die Aufträge zum Handwerk vor Ort zurück.

| Datei | Format | Einsatz |
| --- | --- | --- |
| `renovio-werbevideo-16x9.mp4` | 1920 × 1080, 30 fps, H.264 + AAC | YouTube, Website, Präsentationen |
| `renovio-werbevideo-9x16.mp4` | 1080 × 1920, 30 fps, H.264 + AAC | Instagram Reels, TikTok, WhatsApp-Status |

Ton: −14 LUFS, Spitze unter −1 dBTP. Die Untertitel sind ins Bild eingebrannt,
damit das Video auch ohne Ton funktioniert.

## Bild

Schattenspiel wie in einem gemalten Serien-Intro: alle Figuren sind schwarze Silhouetten vor hellem,
gemaltem Himmel, mit Dunst, Lichtkante und Papierstruktur. Jedes Gewerk arbeitet mit seinem Werkzeug
und seinem Element, in der Farbe seines Renovio-Zeichens.

| Zeit | Szene |
| --- | --- |
| 0:00 | Intro auf roter Bühne mit Tuschwolken: der Klempner mit der Zange schwingt ein Wasserband, der Fliesenleger lässt mit der Kelle Fliesen aufsteigen und legt sie zum Muster, der Maler zieht mit der Rolle einen Farbkreis durch die Luft, der Elektriker schießt einen Blitz in die Lampe. Die vier Pinselzeichen schließen sich zum Renovio-Ring. |
| 0:11 | Das Dorf in Frieden: Brunnen, frisch gestrichene Hauswand, Strommast, Fliesenweg. |
| 0:16 | Die Konzerne: schwarze Türme mit rot glühenden Augenschlitzen steigen aus dem Boden, Greifarme reißen die Aufträge aus dem Dorf. |
| 0:26 | Renovio, eine geheimnisvolle Gestalt mit Kapuze, vor dem großen Mond: die vier Elemente sammeln sich in seiner Hand, die vier Zeichen bilden eine Krone. |
| 0:32 | Er verschwindet und zerfällt in Glut. Dunkelheit: „Jahre vergingen …“, ein Herzschlag, Blitze zeigen die Türme. |
| 0:40 | „Aber jetzt … ist er zurück.“ Funken formen die Gestalt neu, die Augen leuchten. Ein Ring aus allen vier Elementen, ein Blitz zwischen den Händen. |
| 0:45 | Morgengrauen: Er schickt die Aufträge zurück ins Dorf, die Türme bekommen Risse und stürzen ein, die Handwerker arbeiten wieder. |
| 0:52 | Abspann: Renovio-Medaillon, Schriftzug, „Lokales Handwerk. Direkter Kontakt.“, renovio.net. |

Alles wird im Browser auf ein Canvas gezeichnet, ohne Bilddateien oder KI-Bilder: Figuren, Werkzeuge und Effekte
sind Code (siehe Aufbau).

## Sprechertext

Warme, gefühlvolle Erzählerin: geheimnisvoll am Anfang, traurig beim Verschwinden, stolz bei der Rückkehr.
Mit Pausen und Hall wie bei einem Serien-Intro.

| Zeit | Text |
| --- | --- |
| 0:01 | Wasser. · Fliese. · Farbe. · Strom. |
| 0:11 | Vor langer Zeit lebten die vier Handwerke in Frieden zusammen. |
| 0:15 | Doch alles änderte sich, als die großen Konzerne angriffen. |
| 0:20 | Sie rissen alle Aufträge an sich. Für das kleine Handwerk blieb nichts übrig. |
| 0:26 | Nur Renovio, Meister aller vier Handwerke, konnte sie aufhalten. |
| 0:32 | Doch als die Welt ihn am meisten brauchte, verschwand er. |
| 0:40 | Aber jetzt … ist er zurück. |
| 0:45 | Und er holt die Aufträge dorthin zurück, wo sie hingehören: zum Handwerk vor Ort. |
| 0:52 | Renovio. Lokales Handwerk, direkter Kontakt. |

## Rechte

Es werden keine Musik, Töne, Stimmen, Figuren, Namen oder Logos aus bestehenden Serien
oder Filmen verwendet. Die Erzählweise ist an epische Serien-Intros angelehnt, Melodien,
Text und Grafik sind eigenständig.

- **Stimme:** KI-Sprecherin, offline erzeugt mit Qwen3-TTS vom Qwen-Team (Alibaba Cloud), Modelle
  [`Qwen3-TTS-12Hz-1.7B-VoiceDesign`](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign) und
  [`Qwen3-TTS-12Hz-1.7B-Base`](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base), Lizenz Apache 2.0
  (kommerzielle Nutzung erlaubt). Die Stimme wurde aus einer reinen Textbeschreibung entworfen.
  Sie ist keine Nachbildung einer echten Person, und es wurde keine echte Stimme geklont.
  Den Klon-Modus nutzt das Projekt nur mit der selbst entworfenen Stimme, damit sie in allen Zeilen gleich klingt.
- **Musik:** echte Instrumentenaufnahmen aus „Versilian Studios Chamber Orchestra 2 – Community Edition“
  ([VSCO-2-CE](https://github.com/sgossner/VSCO-2-CE), CC0 1.0, gemeinfrei). Sie sind in `ton.py`
  Note für Note neu komponiert: Streicher, Harfe, Flöte, Horn, Pauken, Gong, Becken, große Trommel,
  Triangel, Schellenbaum.
- **Geräusche** (Wind, Wasser, Fliesen, Pinsel, Funken, Donner, Grollen, Whooshes): in `ton.py` synthetisiert.
- **Schriften:** Manrope und Cinzel (SIL Open Font License 1.1), in `fonts/` mit Lizenztexten.

## Aufbau

| Datei | Aufgabe |
| --- | --- |
| `stimme/v01.wav … v13.wav` | die 13 Sprecherzeilen (je Zeile die beste von mehreren Aufnahmen, mit zwei Spracherkennern geprüft: `stimme/asr-check.json`) |
| `stimme-ki/` | so ist die Stimme entstanden: Beschreibung und Texte, Entwurf, Klon, Referenzstimme, gewählte Aufnahmen, Schnitt (siehe unten) |
| `zeitplan.py` | misst Einsätze und Pausen der Sprachaufnahmen und legt daraus den Zeitplan fest → `cues.json` / `cues.js` (zusätzliche Atempausen der Sprecherin verschieben nichts) |
| `orchester.py` | einfacher Sampler: spielt die Instrumentenaufnahmen in jeder Tonhöhe und Länge |
| `ton.py` | Partitur, Geräusche und Mischung zum Zeitplan, mit der Stimme → `build/ton.wav` (−14 LUFS) |
| `samples.txt` | Liste der benötigten Instrumentenaufnahmen (für den Download unten) |
| `szene.html` | lädt die Bild-Module und zeigt die Vorschau |
| `basis.js` | Grundlagen: Canvas, Zeitplan, Farben, Schriften, Gewerke-Zeichen, Ebenen |
| `figuren.js` | Silhouetten: Skelett mit Gelenken, Posen und Bewegungen, Kleidung, Werkzeuge (Zange, Kelle, Farbrolle), Kapuzenmantel, Lichtkante, Zerfallen in Glut |
| `effekte.js` | gemalte Effekte: Pinselstriche, Wasserband, Farbband, Blitze, Fliesen, Glut, Rauch, Papierstruktur |
| `stadt.js` | das Dorf: Himmel, Berge, Häuser, Handwerker bei der Arbeit, Konzern-Türme mit Greifarmen, fliegende Aufträge |
| `renovio.js` | Renovio: Mond-Szene, Elemente und Krone, Verschwinden, Dunkelheit mit Blitzen, Rückkehr, Aufträge kehren zurück |
| `abspann.js` | Abspann und Untertitel |
| `szene.js` | Intro und Schnitt: setzt die Szenen zusammen, mit Kamera und Übergängen (`renderFrame(t)`, ohne inneren Zustand) |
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

Mit Qwen3-TTS, offline auf der CPU (rund 7 s Rechenzeit pro Sekunde Sprache mit 4 Kernen). Alles liegt in `stimme-ki/`:

1. **Entwurf** (`entwurf.py`): Das VoiceDesign-Modell erzeugt die Stimme aus einer Beschreibung
   (`zeilen.py`, `PERSONA`: junge Frau, warm, leicht hauchig, nah am Mikrofon, ruhig erzählend) plus einer
   Stimmung je Zeile (z. B. „traurig, ‚verschwand er‘ fast geflüstert“). Eine dieser Aufnahmen ist die
   Referenzstimme (`referenz.wav`, Seed 1001).
2. **Klon** (`klon.py`): Das Base-Modell spricht alle Zeilen mit genau dieser Referenzstimme, damit die Sprecherin
   überall gleich klingt. Je Zeile 2 bis 4 Aufnahmen (Seeds über `SEED_BASE`: 2000, 3000, 4000).
3. **Auswahl** (`wahl.json`): je Zeile die Aufnahme, die Whisper small und Whisper large-v3-turbo fehlerfrei verstehen,
   die der Referenz am ähnlichsten klingt, die Pausen an den richtigen Stellen hat und deren Satzmelodie am Ende fällt.
4. **Schnitt** (`zeilen_bauen.py`): „Wasser. … Fliese. … Farbe. … Strom.“ und „Aber jetzt … ist er zurück.“ sind je
   eine Aufnahme und werden an den Pausen in Zeilen geteilt.

Einen Satz ändern, mit derselben Stimme:

```bash
pip install torch torchaudio transformers==4.57.3 accelerate librosa soundfile einops onnxruntime sox
pip install --no-deps qwen-tts
cd werbevideo/stimme-ki
# Text in zeilen.py ändern, dann z. B. drei neue Aufnahmen von Zeile 5
# (der Satz in Anführungszeichen ist das, was in referenz.wav gesprochen wird):
SEED_BASE=5000 python klon.py takes/k5 3 referenz.wav "Und er holt die Aufträge dorthin zurück, wo sie hingehören: zum Handwerk vor Ort." v05
# die beste in wahl.json eintragen (z. B. "v05": "k5/v05_t1"), dann:
python3 zeilen_bauen.py takes ../stimme
```

Danach `zeitplan.py`, `ton.py` und `render.cjs` wie oben. Die Takes der fertigen Fassung liegen nicht im Repository,
nur die geschnittenen Zeilen in `stimme/`.

## Eigene Stimme verwenden

Neue Aufnahmen einfach als `stimme/v01.wav … v13.wav` (Mono, gleiche Zeilen wie oben)
ablegen und die Befehle oben ausführen. Zeitplan, Musik und Animation passen sich
automatisch an die neuen Längen und Pausen an. Für eine bezahlte Kampagne lohnt sich
eine echte Sprecherin.
