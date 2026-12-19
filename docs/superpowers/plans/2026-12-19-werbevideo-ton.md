# Ton für das Kunden-Werbevideo – Umsetzungsplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eigene Musik und Effekte im Code erzeugen und als AAC-Stereo-Ton synchron in die bestehende MP4 einmischen.

**Architecture:** `werbung/src/klang.cjs` hält die Klang-Bausteine (reine, deterministische Funktionen). `werbung/src/tonspur.cjs` beschreibt Musik als Daten (`partitur()`), die Effekte als Liste mit Bildmomenten (`EFFEKTE`), synthetisiert, mischt und mastert. `werbung/render.cjs` schreibt die Tonspur als WAV und gibt sie ffmpeg als zweiten Eingang.

**Tech Stack:** Node 22 (CommonJS, ohne Abhängigkeiten), node:test, Playwright (nur Tests), ffmpeg/ffprobe (AAC, ebur128).

**Spec:** `docs/superpowers/specs/2026-12-19-werbevideo-ton-design.md`

## Global Constraints

- 48 000 Hz, Stereo, genau 20 s = 960 000 Samples je Kanal.
- Lautheit −14 LUFS (±0,5 in der Tonspur, ±1 in der MP4); wahre Spitze ≤ −1,0 dBTP (Tonspur), ≤ −0,5 dBTP (MP4 nach AAC).
- `EINSATZ = 3.35`, `SCHLUSS = 17.2`, dazwischen 6 Takte: `TAKT = (SCHLUSS − EINSATZ) / 6`, `SCHLAG = TAKT / 4` (≈ 104 BPM).
- Alle Tonhöhen in A-Dur: Tonklassen {9, 11, 1, 2, 4, 6, 8}.
- Bild unverändert: `kunden-9x16.html`, `src/kunden.js`, `src/stil.css`, `src/zeit.js` werden nicht angefasst.
- Reproduzierbar: Zufall nur aus `zufall(saat)`; zweimal erzeugt = identische Samples.
- Ausblenden 19,4–20,0 s; leiser Anfang.
- Kommentare, Tests, README und Commits auf Deutsch wie im Rest von `werbung/`.

## Review Focus

1. Schleife auf Reels: Ende → Anfang ohne Knacken. Test „Kein Knacken in der Schleife“ (Task 2).
2. Handylautsprecher: wenig Bass, oft mono. Tests „Handylautsprecher“ und „Monotauglich“ (Task 2).
3. AAC erzeugt Überschwinger über die Decke. Test „Ton im Video: −14 LUFS …“ (Task 3).
4. Ton versetzt oder driftet (Edit-List, Abtastrate). Test „Ton liegt synchron …“ an zwei Stellen (Task 3).
5. Spätere Zeitänderung im Bild, der Ton bleibt alt. Test „Jeder Effekt … liegt auf seinem Bildmoment“ (Task 2).

---

### Task 1: Klang-Bausteine

**Files:**
- Create: `werbung/src/klang.cjs`
- Test: `werbung/test/klang.test.cjs`

**Interfaces:**
- Produces:
  - `SR = 48000`
  - `zufall(saat: number) → () => number` (mulberry32, Werte in [0, 1))
  - `midiHz(n: number) → number`
  - `saege(phase: number, dt: number) → number` (PolyBLEP-Sägezahn, phase ∈ [0, 1), dt = Hz / SR)
  - `class Filter { schritt(x, hz, q) }` setzt `this.tp`, `this.bp`, `this.hp` (TPT-SVF nach Simper, hz höchstens 0,45 · SR)
  - `hall(l, r, { raum = 0.82, daempfung = 0.35 } = {}) → { l, r }` (Freeverb, nur Hallanteil, gleiche Länge)
  - `lautheit(l, r) → number` (LUFS nach BS.1770-4, nur 48 kHz, Gates −70 LUFS und −10 LU)
  - `wahreSpitze(l, r) → number` (dBTP, 4-fach überabgetastet)
  - `begrenzen(l, r, deckeDb) → void` (in place, Vorausschau, beide Kanäle gekoppelt)
  - `wav(l, r) → Buffer` (RIFF, IEEE-Float 32 Bit, Stereo, 48 kHz)

- [ ] **Step 1: Tests schreiben** (`werbung/test/klang.test.cjs`)

```js
test('zufall: gleiche Saat, gleiche Folge, Werte in [0, 1)')
  // zufall(7) zweimal: 1000 Werte gleich; alle 0 <= x < 1; zufall(8) liefert eine andere Folge
test('lautheit: 1-kHz-Sinus mit Amplitude 0,1 auf beiden Kanälen ergibt −20 LUFS')
  // 10 s: Math.abs(lautheit(l, r) + 20) <= 0.2; mit 5 s Stille davor ebenso (Gate)
test('lautheit stimmt mit ffmpeg ebur128 überein')
  // 10 s Rauschen aus zufall(1)/zufall(2), Amplitude 0,3; wav() in eine Temp-Datei;
  // ffmpeg -af ebur128 → „I: … LUFS“; Math.abs(lautheit − I) <= 0.3
test('wahreSpitze findet Spitzen zwischen den Samples')
  // 1 s Sinus bei SR/4, Phase π/4, Amplitude 1 (Sample-Spitze −3 dB): -0.3 <= wahreSpitze <= 0.2
test('begrenzen hält die Decke und lässt Leises unverändert')
  // Rauschen × 4 → begrenzen(l, r, -1) → wahreSpitze <= -0.9; Sinus Amplitude 0,3 bleibt bitgleich
test('Filter: Tiefpass 1 kHz dämpft 8 kHz um mehr als 24 dB, 100 Hz um weniger als 1 dB')
test('saege: mittelwertfrei und begrenzt')   // 1 kHz, 1 s: |Mittel| < 0.01, max |x| <= 1.1
test('hall klingt aus und ist reproduzierbar')
  // Impuls bei 0, 3 s: RMS 1,5–2,0 s mindestens 20 dB unter RMS 0,05–0,5 s; zweimal gleich; alles endlich
test('wav: ffprobe liest 48 kHz, 2 Kanäle, 1,000 s')
```

- [ ] **Step 2: Tests laufen lassen**

Run: `node --test werbung/test/klang.test.cjs`
Expected: FAIL mit „Cannot find module '../src/klang.cjs'“

- [ ] **Step 3: `werbung/src/klang.cjs` umsetzen**

K-Filter für 48 kHz (BS.1770-4): Stufe 1 b = [1.53512485958697, −2.69169618940638, 1.19839281085285], a = [1, −1.69065929318241, 0.73248077421585]; Stufe 2 b = [1, −2, 1], a = [1, −1.99004745483398, 0.99007225036621]; Blöcke 400 ms, Schritt 100 ms. Freeverb: Kämme 1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617, Allpässe 556, 441, 341, 225 (bei 44,1 kHz, mit SR/44100 skalieren), rechts +23. Wahre Spitze: Hann-gefensterter Sinc, 32 Taps je Zwischenphase. Begrenzer: Bedarf g = min(1, Decke/Spitze) je Sample, Minimum über ±2 ms, Rechteckmittel über 2 ms, Freigabe 60 ms.

- [ ] **Step 4: Tests laufen lassen**

Run: `node --test werbung/test/klang.test.cjs`
Expected: PASS, 9 Tests

- [ ] **Step 5: Commit**

```bash
git add werbung/src/klang.cjs werbung/test/klang.test.cjs
git commit -m "Ton: Klang-Bausteine (Filter, Hall, Lautheit, Begrenzer, WAV)"
```

### Task 2: Tonspur mit Musik und Effekten

**Files:**
- Create: `werbung/src/tonspur.cjs`
- Test: `werbung/test/tonspur.test.cjs`

**Interfaces:**
- Consumes: alles aus Task 1.
- Produces:
  - `DAUER = 20`, `EINSATZ`, `SCHLUSS`, `TAKT`, `SCHLAG` (siehe Global Constraints)
  - `EFFEKTE: Array<{ zeit, art, ziel, midi?: number[] }>`: `ziel` ist die id des Elements, dessen Bild sich ab `zeit` ändert (bei `art: 'taste'` sein Text)
  - `partitur() → Array<{ zeit, dauer, instr, midi?, staerke }>`
  - `tonspur({ spuren = false } = {}) → { l, r, musik?: { l, r }, effekte?: { l, r } }`; die Spuren tragen die gleiche Gesamtverstärkung wie die Mischung, ohne Begrenzer
  - CLI: `node werbung/src/tonspur.cjs <datei.wav>`

`EFFEKTE` (Zeiten aus `src/kunden.js`):

| zeit | art | ziel | midi |
|---|---|---|---|
| 0.05 / 1.10 / 2.15 | frage | f1 / f2 / f3 | 76 / 78 / 81 |
| 3.50 | wisch | handy | |
| 4.00 | wisch | mark | |
| 4.45 + 0,8·k/15, k = 1…15 | taste | wTitel | |
| 5.35 | auswahl | gewerkWert | |
| 5.60 + 0,3·k/4, k = 1…4 | taste | wOrt | |
| 6.00 + 0,65·k/35, k = 1…35, Abstand ≥ 0,05 s | taste | wText | |
| 6.75 | klick | senden | |
| 6.95 | erfolg | toast1 | 83, 88 |
| 6.95 | wisch | blatt | |
| 8.10 | wisch | t3 | |
| 9.00 / 9.90 / 10.80 | ping | k1 / k2 / k3 | 85 / 88 / 93 |
| 13.10 | wisch | t4 | |
| 13.45 | klick | k1annehmen | |
| 13.75 | erfolg | toast2 | 86, 90, 93 |
| 14.45 | klick | k1chatknopf | |
| 14.65 | wisch | vChat | |
| 15.05 / 15.70 / 16.20 | pop | b1 / b2 / b3 | 76 / 83 / 88 |
| 16.70 | wisch | t4 | |
| 17.50 | glocke | slogan | 88 |
| 17.85 | pop | cta | 81, 93 |

`partitur()`: Intro Fläche D(add9) [62, 66, 69, 76] 0–2,15 s, Esus4 [64, 69, 71] 2,15 s–EINSATZ, Riser 2,0 s–EINSATZ. Takte 1–6 ab EINSATZ: A [57, 61, 64, 71], E/G♯ [56, 59, 64, 68], F♯m7 [54, 57, 61, 64], D(add9) [54, 57, 62, 64], Hm7 [54, 57, 59, 62], Esus4 → E [52, 57, 59, 64] → [52, 56, 59, 64]; Bass 45, 44, 42, 38, 47, 40 auf den Off-Beat-Achteln; Kick auf jedem Schlag, Klatsch auf 2 und 4, Hat auf den Off-Beats, Shaker in Sechzehnteln ab Takt 3; Zupf-Arpeggio eine Oktave über der Fläche, Takte 1–2 Achtel, ab Takt 3 Sechzehntel, Helligkeit steigend; letzter Schlag vor SCHLUSS ohne Kick, Bass und Zupf, dafür Riser. SCHLUSS: Boom, Fläche A [57, 61, 64, 69, 71] bis 20 s, Bass 33 + 45, Strum [69, 73, 76, 81, 85, 88], heller Glanz.

- [ ] **Step 1: Tests schreiben** (`werbung/test/tonspur.test.cjs`, Tonspur einmal oben erzeugen)

```js
test('Tonspur: 20 s, 48 kHz, Stereo, reproduzierbar')
  // l.length === r.length === 960000; zweiter Aufruf bitgleich
test('Lautheit −14 LUFS, wahre Spitze höchstens −1 dBTP')
  // Math.abs(lautheit(l, r) + 14) <= 0.5; wahreSpitze(l, r) <= -1.0
test('Kein Knacken in der Schleife: leiser Anfang, ausgeblendetes Ende')
  // |l[0]|, |r[0]| < 1e-3; RMS 0–5 ms < −30 dBFS; RMS der letzten 20 ms < −50 dBFS
test('Klingt auf Handylautsprechern: Hochpass 200 Hz kostet höchstens 6 LU')
  // ffmpeg highpass=f=200 zweimal (4. Ordnung) + ebur128 auf der WAV gegen ebur128 ohne Filter
test('Monotauglich: die Monosumme verliert höchstens 2 LU')
  // m = (l + r) / 2: lautheit(m, m) >= lautheit(l, r) - 2
test('Alle Töne liegen in A-Dur')
  // jede midi-Zahl aus partitur() und EFFEKTE: ((m % 12) + 12) % 12 in {9, 11, 1, 2, 4, 6, 8}
test('Bass setzt genau beim Einsatz und beim Schlussakkord ein')
  // musik-Spur durch Tiefpass 150 Hz: RMS [t+0,01; t+0,21] mindestens 10 dB über RMS [t−0,20; t−0,01] für t = EINSATZ und SCHLUSS
test('Erster Effekt beginnt bei Sample 2400 (0,05 s)')
  // erstes Sample der effekte-Spur mit |x| > 1e-4 liegt in 2400…2402
test('Effekte hörbar, aber nicht lauter als die Musik')
  // jeder Effekt ab EINSATZ: RMS effekte − RMS musik in [zeit; zeit+0,12] zwischen −18 und +6 dB
test('Jeder Effekt und jeder Einsatz liegt auf seinem Bildmoment')
  // Playwright: style.cssText von ziel bei zeit−0,08 gleich wie bei zeit−0,03 und anders als bei zeit+0,05;
  // art 'taste': Textlänge bei zeit+0,004 größer als bei zeit−0,004; dazu EINSATZ → t2, SCHLUSS → logo
```

- [ ] **Step 2: Tests laufen lassen**

Run: `node --test werbung/test/tonspur.test.cjs`
Expected: FAIL mit „Cannot find module '../src/tonspur.cjs'“

- [ ] **Step 3: `werbung/src/tonspur.cjs` umsetzen**

Klänge: Kick (Sinus 48 Hz + 120 Hz·e^(−t/35 ms), leicht gesättigt, Klick), Klatsch (drei Rauschstöße, Bandpass 1,2 kHz), Hat/Shaker (Rauschen, Hoch-/Bandpass), Bass (Sinus + gefilterte Säge, gesättigt, damit Obertöne auf Handys hörbar sind), Fläche (3 verstimmte Sägen je Ton, Tiefpass, weit), Zupf (2 Sägen, Filterhüllkurve), Glocke/Ping/Frage (FM), Wisch (Rauschen, wandernder Bandpass), Taste/Klick (kurzer Rauschklick + Sinus), Pop (Sinus mit Tonhöhensprung), Boom (Sinus 90 → 45 Hz). Fläche und Zupf ducken unter der Kick. Hall getrennt für Musik und Effekte. Master: Hochpass 30 Hz, Ausblenden, auf −14 LUFS bringen, begrenzen auf −1,2 dBTP, nachmessen und einmal nachregeln.

- [ ] **Step 4: Tests laufen lassen**

Run: `node --test werbung/test/tonspur.test.cjs`
Expected: PASS, 10 Tests

- [ ] **Step 5: Commit**

```bash
git add werbung/src/tonspur.cjs werbung/test/tonspur.test.cjs
git commit -m "Ton: eigene Musik und Effekte auf den Bildmomenten"
```

### Task 3: Video mit Ton

**Files:**
- Modify: `werbung/render.cjs`, `werbung/test/video.test.cjs`, `werbung/README.md`
- Regenerate: `werbung/renovio-werbung-kunden-9x16.mp4`

**Interfaces:**
- Consumes: `tonspur()` aus Task 2, `wav()` aus Task 1.

- [ ] **Step 1: Tests ergänzen** (`werbung/test/video.test.cjs`)

```js
test('Video hat Stereo-Ton: AAC, 48 kHz, über die ganze Länge')
  // genau ein Audiostrom: codec_name 'aac', sample_rate '48000', channels 2; Dauer 19,95–20,05 s
test('Ton liegt synchron zum Bild (bei 3,35 s und bei 17,2 s)')
  // dekodierter MP4-Ton (links) gegen tonspur().l in [t−0,25; t+0,75], Versatz −20…+20 ms: bestes |lag| <= 48 Samples
test('Ton im Video: −14 LUFS, keine Übersteuerung nach AAC')
  // ffmpeg ebur128=peak=true: Math.abs(I + 14) <= 1; True peak <= -0.5 dBTP
```

- [ ] **Step 2: Tests laufen lassen**

Run: `node --test werbung/test/video.test.cjs`
Expected: FAIL in den drei neuen Tests (kein Audiostrom)

- [ ] **Step 3: `render.cjs` erweitern**

Vor ffmpeg: `tonspur()` → `wav()` in ein Temp-Verzeichnis (`fs.mkdtempSync`), danach im `finally` löschen. ffmpeg: `-i <wav>` als zweiter Eingang, `-map 0:v -map 1:a -c:a aac -b:a 192k`. Ausgabe: „fertig: … (600 Bilder, mit Ton)“.

- [ ] **Step 4: Neu rendern und alle Tests laufen lassen**

Run: `node werbung/render.cjs && node --test werbung/test/*.test.cjs`
Expected: „fertig: werbung/renovio-werbung-kunden-9x16.mp4 (600 Bilder, mit Ton)“, alle Tests PASS

- [ ] **Step 5: README anpassen** — „ohne Ton“ und den Hinweis auf App-Musik ersetzen; Abschnitt „Ton ändern“ (`src/tonspur.cjs`: `EFFEKTE`, `partitur()`; `src/klang.cjs`; `node werbung/src/tonspur.cjs ton.wav` zum Anhören); Testliste um den Ton ergänzen.

- [ ] **Step 6: Commit**

```bash
git add werbung/render.cjs werbung/test/video.test.cjs werbung/README.md werbung/renovio-werbung-kunden-9x16.mp4
git commit -m "Werbevideo mit Ton: Musik und Effekte als AAC-Stereo eingemischt"
```
