# Werbevideo für Kunden – Umsetzungsplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ein 20-sekündiges Werbevideo im Hochformat (MP4), das Kunden dazu bringt, ihren Auftrag kostenlos auf renovio.net einzustellen.

**Architecture:** Eine HTML-Bühne (1080×1920) enthält alle Szenen. Ein Skript setzt mit `window.seek(t)` für jeden Zeitpunkt alle Stile deterministisch (keine CSS-Animationen, keine Uhrzeit). Ein Node-Skript ruft `seek` Bild für Bild auf, macht mit Playwright Screenshots und schickt sie per Pipe an ffmpeg.

**Tech Stack:** Klassische Browser-Skripte (wie `app.js`), CSS, Playwright (global installiert, per `require`), ffmpeg/ffprobe, `node:test`. Alle Node-Dateien sind CommonJS (`.cjs`), weil ESM `NODE_PATH` nicht nutzt.

**Spec:** `docs/superpowers/specs/2026-12-19-werbevideo-kunden-design.md`

## Global Constraints

- Format: 1080×1920, 30 fps, H.264, `yuv420p`, Dauer genau 20,0 s (600 Bilder).
- Farben: Hintergrund `#0f1012`, Rot `#ef4a43`, Flächen `#17181c`/`#202127`, Linie `#2b2c33`, Text `#f4f1ee`, gedämpft `#9c9ca7`, Dunkelrot `#3a1c1b`, Grün `#4cc38a`, Gelb `#f0b44c`.
- Schrift Manrope aus `werbung/fonts/Manrope-wght.ttf` (OFL, Lizenz liegt daneben).
- Logo „Reno**vio**“, „vio“ in Rot. Überschriften enden mit rotem Punkt (wie `.dotred` in der App).
- Kernaussagen wörtlich: „Fliesen im Bad?“, „Lampe im Flur?“, „Wand streichen?“, „Stell deinen Auftrag kostenlos ein.“, „Geprüfte Betriebe aus deiner Nähe melden sich.“, „Du entscheidest, mit wem du chattest.“, „Dein Projekt. Die richtigen Hände.“, „renovio.net“.
- Keine Stimme, keine Musik. Keine erfundenen Zahlen, Bewertungen, Kundenstimmen oder echten Betriebsnamen. Nur App-Funktionen zeigen, die es gibt.
- Sichere Zone für wichtige Texte: x 72–1008, y 250–1440; liegt die Unterkante unter y 700, endet der Text spätestens bei x 920 (Knöpfe rechts bei Reels/TikTok).

## Review Focus

1. Bedienelemente von Instagram/TikTok verdecken Text → Test „wichtige Texte liegen in der sicheren Zone“ (Task 2, gilt auch für Task 3).
2. Manrope fehlt beim Rendern, Ersatzschrift erscheint → Test „lädt Manrope“ (Task 2); Renderer wartet auf `window.bereit` (Task 4).
3. Bewegung hängt an der Uhr statt an `t`, das Video ruckelt → Test „jedes Bild ist reproduzierbar“ (Task 2).
4. Text steht zu kurz da, um ihn ohne Ton zu lesen → Test „jede Aussage bleibt lange genug lesbar“ (Task 2, Titel in Task 3).
5. Plattform lehnt die Datei ab oder spielt sie schlecht ab (Profil, Pixelformat, `moov` am Ende) → `video.test.cjs` (Task 4).

---

## Dateien

```
werbung/
  kunden-9x16.html          Bühne mit allen Szenen, lädt src/stil.css, src/zeit.js, src/kunden.js
  src/zeit.js               reine Zeit-Helfer (window.Zeit und module.exports)
  src/stil.css              Marken-Stile: Bühne, Hintergrund, Texte, Handy, App-Nachbau
  src/kunden.js             Zeitleiste dieses Videos: DAUER, bereit, seek(t), Vorschau
  render.cjs                node werbung/render.cjs [html] [mp4] [--fps 30]
  test/zeit.test.cjs        Unit-Tests der Helfer
  test/kunden.test.cjs      Playwright-Tests der Bühne
  test/video.test.cjs       ffprobe-Tests der MP4
  fonts/Manrope-wght.ttf, fonts/OFL.txt   (schon vorhanden)
  README.md
  renovio-werbung-kunden-9x16.mp4
```

Tests laufen mit `node --test werbung/test/*.test.cjs`.

## Zeitleiste (Sekunden)

| Szene | Zeit | Inhalt |
|---|---|---|
| 1 Hook | 0,0–3,3 | Fragen je ~1 s: 0,10 „Fliesen im Bad?“ (Chip Fliesen, Icon Fliesen), 1,10 „Lampe im Flur?“ (Elektro, Glühbirne), 2,10 „Wand streichen?“ (Maler, Farbrolle); Ausblenden 3,2 |
| 2 Auftrag | 3,3–8,1 | Titel ab 3,35; Handy steigt 3,5–4,3 auf; Titel tippen 4,4–5,4 „Bad neu fliesen“; Handwerker „Fliesen“ 5,6; Ort tippen 5,8–6,2 „Köln“; Knopf drücken 6,5; Toast „Auftrag veröffentlicht“ 6,8–7,9 |
| 3 Anfragen | 8,1–13,1 | Titel ab 8,15, Unterzeile „mit Gewerbeschein-Nachweis“ ab 8,5; Formular weg, Auftragsseite; Anfragen erscheinen 9,0 / 9,9 / 10,8 (Zähler und Glocke zählen mit) |
| 4 Chat | 13,1–17,0 | Titel ab 13,15, Unterzeile „Chat erst, wenn du eine Anfrage annimmst.“ ab 13,5; „Annehmen“ 13,5; Pill „Angenommen“ + Toast „Angenommen. Ihr könnt jetzt chatten.“ 13,7–14,5; Chat ab 14,6; Blasen 15,0 / 15,8; Tipp-Punkte 16,4; Titel raus 16,7 |
| 5 Abschluss | 16,8–20,0 | Handy fällt raus 16,8–17,3; Hero-Verlauf 16,9–17,6; Logo 17,2; Slogan 17,5; „Jetzt kostenlos Auftrag einstellen“ + Knopf „renovio.net“ 17,8; danach stehen bleiben |

Layout: Titel links bei x 90, Oberkante y 280, 80 px, Zeilenhöhe 1,05, feste Zeilenumbrüche (S2: „Stell deinen Auftrag“ / „kostenlos ein.“, „kostenlos“ rot; S3: „Geprüfte Betriebe“ / „aus deiner Nähe“ / „melden sich.“; S4: „Du entscheidest,“ / „mit wem du chattest.“). Handy: Bildschirm 390×844 logisch, Faktor 1,72, mittig, Oberkante y 650, unten angeschnitten. Fragen in Szene 1: zweizeilig, 150 px, x 90. Abschluss zentriert: Logo 170 px um y 760, Slogan 64 px, Knopf 58 px.

Beispiel-Inhalte im Handy: Auftrag „Bad neu fliesen“, Fliesen, Köln. Betriebe: „Fliesen-Fachbetrieb“, „Fliesenleger-Meisterbetrieb“, „Sanierungsteam West“. Nachrichten: „Kann nächste Woche vorbeikommen und mir das Bad ansehen.“, „Gerne übernehmen wir das. Wann passt es Ihnen?“, „Wir hätten ab Montag Zeit.“; Chat: „Danke für die Zusage! Passt Ihnen Donnerstag um 10 Uhr?“ und „Perfekt, bis Donnerstag!“. Beschriftungen wie in der App: „Auftrag einstellen“, „Titel“, „Welcher Handwerker?“, „Ort“, „Auftrag veröffentlichen“, „Anfragen von Betrieben (n)“, „Annehmen“/„Ablehnen“, „Offen“/„Angenommen“, „← Nachrichten“.

---

### Task 1: Zeit-Helfer

**Files:**
- Create: `werbung/src/zeit.js`
- Test: `werbung/test/zeit.test.cjs`

**Interfaces:**
- Produces (als `window.Zeit` im Browser, `module.exports` in Node):
  - `klemm(x: number, a = 0, b = 1): number`
  - `mix(a: number, b: number, p: number): number`
  - `ease: { linear, inCubic, outCubic, inOutCubic, outExpo, outBack }`, jede `(p) => number` mit f(0)=0, f(1)=1
  - `fenster(t, start, dauer, e = ease.outCubic): number` – 0 vor `start`, 1 ab `start+dauer`, dazwischen `e(p)`; `dauer` 0 = Sprung bei `start`
  - `sichtbar(t, ein, aus, d = 0.35, e = ease.outCubic): number` – `fenster(t, ein, d, e) * (1 - fenster(t, aus, d, e))`
  - `tippen(text: string, t, start, dauer): string` – Schreibmaschine, `Math.floor(text.length * p)` Zeichen
  - `zaehler(t, zeiten: number[]): number` – Anzahl der Zeiten ≤ t

- [ ] **Step 1: Failing tests schreiben** (`node:test`, `assert`)
  - `klemm(-1) === 0`, `klemm(2) === 1`, `klemm(0.3) === 0.3`
  - für jede `ease`-Funktion: `|f(0)| < 1e-9`, `|f(1) - 1| < 1e-9`; `ease.outCubic(0.5) === 0.875`
  - `fenster(1, 2, 1) === 0`, `fenster(3, 2, 1) === 1`, `fenster(2.5, 2, 1, ease.linear) === 0.5`, `fenster(2, 2, 0) === 1`
  - `sichtbar(0.9, 1, 3, 0.5) === 0`, `sichtbar(2.9, 1, 3, 0.5) === 1`, `sichtbar(3.6, 1, 3, 0.5) === 0`
  - `tippen('Köln', 0, 1, 1) === ''`, `tippen('Köln', 1.5, 1, 1) === 'Kö'`, `tippen('Köln', 5, 1, 1) === 'Köln'`
  - `zaehler(8, [9, 9.9, 10.8]) === 0`, `zaehler(9.5, …) === 1`, `zaehler(11, …) === 3`
- [ ] **Step 2:** `node --test werbung/test/zeit.test.cjs` → FAIL (Modul fehlt)
- [ ] **Step 3:** `werbung/src/zeit.js` als IIFE schreiben, die `module.exports` setzt, wenn vorhanden, sonst `window.Zeit`
- [ ] **Step 4:** `node --test werbung/test/zeit.test.cjs` → alle PASS
- [ ] **Step 5:** Commit `werbung/src/zeit.js werbung/test/zeit.test.cjs werbung/fonts/`

### Task 2: Bühne, Hintergrund, Szene 1 und Szene 5

**Files:**
- Create: `werbung/kunden-9x16.html`, `werbung/src/stil.css`, `werbung/src/kunden.js`
- Test: `werbung/test/kunden.test.cjs`

**Interfaces:**
- Consumes: `window.Zeit` aus Task 1
- Produces:
  - `window.DAUER = 20`
  - `window.bereit: Promise<void>` – löst auf, wenn `document.fonts.load('800 80px Manrope')` und `document.fonts.ready` fertig sind und `seek(0)` lief
  - `window.seek(t: number): void` – setzt alle Stile für Zeitpunkt `t`, ohne CSS-Übergänge
  - URL-Parameter: `?render=1` keine Wiedergabe; `?t=12.5` steht bei 12,5 s; sonst Endlosschleife per `requestAnimationFrame`
  - DOM-Konvention: wichtige Texte tragen `data-wichtig` und `data-rolle` ∈ `frage | titel | unterzeile | ende`; das Handy trägt `data-handy`

- [ ] **Step 1: Failing tests schreiben** – Hilfsfunktion `zustand(page, t)`: ruft `seek(t)` auf und liefert für jedes `[data-wichtig]` `{ text, rolle, deckkraft, box, schrift }`; `deckkraft` ist das Produkt der berechneten `opacity` aller Vorfahren, `text` hat Leerzeichen normalisiert. Seite: `file://…/kunden-9x16.html?render=1`, Viewport 1080×1920.
  - `lädt Manrope und meldet 20 s`: `document.fonts.check('800 80px Manrope') === true`, `DAUER === 20`
  - `zeigt die Fragen und den Abschluss wörtlich`: bei 0,6 / 1,6 / 2,6 ist genau die jeweilige Frage mit Deckkraft ≥ 0,99 sichtbar; bei 19,5 sind „Renovio“, „Dein Projekt. Die richtigen Hände.“ und „renovio.net“ sichtbar
  - `jede Aussage bleibt lange genug lesbar`: Abtastung alle 0,1 s; längste zusammenhängende Strecke mit Deckkraft ≥ 0,99 je Text: `frage` ≥ 0,7 s, `titel` ≥ 2,5 s, `ende` ≥ 1,6 s
  - `wichtige Texte liegen in der sicheren Zone`: Abtastung alle 0,25 s; für Deckkraft > 0,5: `left ≥ 72`, `right ≤ 1008`, `top ≥ 250`, `bottom ≤ 1440`, und `bottom > 700 ⇒ right ≤ 920`
  - `jedes Bild ist reproduzierbar`: Screenshot bei 5,0, dann `seek(12)`, wieder 5,0 → Buffer gleich; ebenso für 15,3
  - `keine erfundenen Zahlen oder Bewertungen`: `document.body.textContent` passt nicht auf `/★|Bewertung|Sterne|\d+\s?%|\d{2,}\s*(Kunden|Betriebe|Handwerker|Aufträge)|GmbH/`
- [ ] **Step 2:** `node --test werbung/test/kunden.test.cjs` → FAIL (Seite fehlt)
- [ ] **Step 3:** Bühne bauen: Hintergrund `#0f1012` mit zwei langsam wandernden roten Lichtern (radiale Verläufe, Deckkraft 0,20 und 0,10) und feinem statischem Rauschen gegen Farbstufen; Hero-Ebene `linear-gradient(140deg,#4a221d,#1c1311 65%,#0f1012)` für Szene 5. Szene 1: Fragen zweizeilig mit rotem „?“, Icon-Kachel (170 px, Dunkelrot, rotes Strich-Icon wie `ic()` in der App), Chip-Reihe aller `GEWERKE` aus der App, aktiver Chip rot, Reihe gleitet zum aktiven Chip. Szene 5 wie in der Zeitleiste. Zeilen erscheinen per Maske (von unten hineinschieben).
- [ ] **Step 4:** `node --test werbung/test/kunden.test.cjs` → alle PASS
- [ ] **Step 5:** Commit der drei Dateien und des Tests

### Task 3: Handy-Nachbau und Szenen 2–4

**Files:**
- Modify: `werbung/kunden-9x16.html`, `werbung/src/stil.css`, `werbung/src/kunden.js`
- Modify: `werbung/test/kunden.test.cjs`

**Interfaces:**
- Consumes: `seek`, `data-wichtig`/`data-rolle`/`data-handy` aus Task 2
- Produces: keine neuen Schnittstellen

- [ ] **Step 1: Failing tests ergänzen**
  - `zeigt die drei Kernaussagen wörtlich`: bei 6,0 Titel „Stell deinen Auftrag kostenlos ein.“; bei 11,0 „Geprüfte Betriebe aus deiner Nähe melden sich.“ und Unterzeile „mit Gewerbeschein-Nachweis“; bei 15,0 „Du entscheidest, mit wem du chattest.“ und „Chat erst, wenn du eine Anfrage annimmst.“
  - `Texte überdecken das Handy nicht`: Abtastung 3,5–16,7 alle 0,25 s; jeder sichtbare (> 0,5) `titel`/`unterzeile` endet mindestens 12 px über der Oberkante von `[data-handy]`
  - `Handy zeigt den Ablauf`: bei 5,0 steht im Titelfeld ein Anfang von „Bad neu fliesen“; bei 7,2 ist „Auftrag veröffentlicht“ sichtbar; bei 11,0 steht „Anfragen von Betrieben (3)“; bei 15,9 sind beide Chat-Blasen sichtbar
- [ ] **Step 2:** `node --test werbung/test/kunden.test.cjs` → neue Tests FAIL
- [ ] **Step 3:** Handy (Rahmen 14 px, Radius 96 px, Schatten) mit App-Nachbau: Kopfzeile mit Logo und Glocke (roter Zähler), Blatt „Auftrag einstellen“, Auftragsseite mit Anfrage-Karten (Avatar mit Initialen, Name, „Köln · gerade eben“, Pill, Nachricht; erste Karte mit „Annehmen“/„Ablehnen“), Chat mit `.bub`/`.bub.me`. Stile aus `style.css` der App übernehmen (Karten, Pills, Knöpfe, Felder, Toast weiß mit dunkler Schrift). Zeiten wie in der Zeitleiste.
- [ ] **Step 4:** `node --test werbung/test/kunden.test.cjs` → alle PASS
- [ ] **Step 5:** Commit

### Task 4: Renderer und MP4

**Files:**
- Create: `werbung/render.cjs`
- Create: `werbung/renovio-werbung-kunden-9x16.mp4` (Ausgabe)
- Test: `werbung/test/video.test.cjs`

**Interfaces:**
- Consumes: `window.bereit`, `window.DAUER`, `window.seek` aus Task 2
- Produces: CLI `node werbung/render.cjs [html=werbung/kunden-9x16.html] [mp4=werbung/renovio-werbung-kunden-9x16.mp4] [--fps 30]`; gibt `fertig: <mp4> (<n> Bilder)` aus

- [ ] **Step 1: Failing test schreiben** (`ffprobe -v error -print_format json -show_streams -show_format -count_frames`)
  - Videostream: `codec_name 'h264'`, `profile 'High'`, `width 1080`, `height 1920`, `pix_fmt 'yuv420p'`, `avg_frame_rate '30/1'`, `nb_read_frames '600'`
  - `format.duration` zwischen 19,95 und 20,05; Dateigröße < 30 MB
  - `moov` steht vor `mdat` (oberste MP4-Boxen der Reihe nach lesen: 4 Byte Größe, 4 Byte Typ)
- [ ] **Step 2:** `node --test werbung/test/video.test.cjs` → FAIL (Datei fehlt)
- [ ] **Step 3:** `render.cjs`: Chromium starten, Viewport 1080×1920, Faktor 1, `?render=1` laden, auf `window.bereit` warten; für `i` in `0 … round(DAUER·fps)-1`: `seek(i/fps)`, PNG-Screenshot, in ffmpeg-stdin schreiben (bei `false` auf `drain` warten). ffmpeg: `-f image2pipe -framerate 30 -c:v png -i - -c:v libx264 -preset slow -crf 17 -tune animation -pix_fmt yuv420p -profile:v high -movflags +faststart`
- [ ] **Step 4:** `node werbung/render.cjs` und `node --test werbung/test/video.test.cjs` → PASS
- [ ] **Step 5:** Sichtprüfung: Kontaktbogen `ffmpeg -i <mp4> -vf "fps=1,scale=270:-1,tile=5x4" -frames:v 1 <scratchpad>/kontakt.png` und Einzelbilder bei 0,6 / 6,5 / 11,5 / 15,5 / 19,5 ansehen: Schärfe, Farbstufen, Rechtschreibung, Abstände. Gefundenes korrigieren, neu rendern.
- [ ] **Step 6:** Commit von `render.cjs`, Test und MP4

### Task 5: README, Übergabe

**Files:**
- Create: `werbung/README.md` (Vorschau im Browser, `?t=`, Rendern, Testen, Schriftlizenz, Musik in der App hinzufügen)

- [ ] **Step 1:** README schreiben
- [ ] **Step 2:** Alle Tests: `node --test werbung/test/*.test.cjs` → alle PASS
- [ ] **Step 3:** Commit, `git push -u origin claude/admiring-ramanujan-e7vjkn`
- [ ] **Step 4:** MP4 an den Nutzer schicken
