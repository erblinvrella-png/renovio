# Renovio-Werbevideo für Kunden

Fertiges Video: `renovio-werbung-kunden-9x16.mp4` (1080×1920, 30 fps, 20 s, H.264, Stereo-Ton AAC 48 kHz).
Für Instagram Reels, TikTok und Stories.

Der Ton ist komplett im Code erzeugt: eigene Musik (A-Dur, ≈ 104 BPM) und Effekte, keine fremden Songs
oder Samples, also frei nutzbar. Der Beat setzt bei „Stell deinen Auftrag kostenlos ein.“ ein, der
Schlussakkord kommt mit dem Logo. Tippen, Klicks, Benachrichtigungen und Chat-Pops liegen genau auf
ihren Bildmomenten. Wer lieber Musik aus der App nimmt, dreht dort den Originalton herunter.

Ablauf: Fragen („Fliesen im Bad?“ …) → Auftrag kostenlos einstellen → geprüfte Betriebe melden sich
→ annehmen und chatten → Logo, „Dein Projekt. Die richtigen Hände.“, renovio.net.
Alle Inhalte im Handy sind Beispiele (keine echten Betriebe, keine Zahlen, keine Bewertungen).

## Vorschau im Browser

`kunden-9x16.html` in Chrome öffnen: Das Video läuft in einer Schleife.
Mit `kunden-9x16.html?t=12.5` steht es bei 12,5 Sekunden still.

## Neu rendern

```bash
node werbung/render.cjs
```

Braucht Node, Playwright mit Chromium und ffmpeg. Der Renderer erzeugt zuerst die Tonspur
(`src/tonspur.cjs`), ruft dann `window.seek(t)` für jedes Einzelbild auf, macht einen Screenshot und
schickt ihn an ffmpeg, das Bild und Ton zusammenführt. Andere Bühne oder Datei:
`node werbung/render.cjs <seite.html> <video.mp4> [--fps 30]`.

## Ändern

- Texte und Handy-Inhalte: `kunden-9x16.html`
- Farben, Größen, Abstände: `src/stil.css`
- Zeiten und Bewegungen: `src/kunden.js` (alles hängt nur von `t` ab, keine CSS-Animationen)
- Ton: `src/tonspur.cjs` – `EFFEKTE` (Zeit, Art, Bildelement), `partitur()` (Akkorde, Rhythmus), Pegel;
  Klang-Bausteine in `src/klang.cjs`. Nur den Ton anhören: `node werbung/src/tonspur.cjs ton.wav`.
  Ändert sich eine Zeit in `src/kunden.js`, muss der passende Effekt mit – der Test nennt ihn.

## Tests

```bash
node --test werbung/test/*.test.cjs
```

Prüft unter anderem: genaue Texte, Lesedauer, sichere Zone für die Bedienelemente von Reels
und TikTok, keine überlappenden Texte, gleiche Bilder bei gleichem `t`, Videoformat, keine Farbstufen.
Ton: −14 LUFS, Spitzen höchstens −1 dBTP, hörbar auf Handylautsprechern und in Mono, alle Töne in A-Dur,
jeder Effekt auf seinem Bildmoment, Ton in der MP4 synchron zum Bild.
`video.test.cjs` prüft die gerenderte MP4, also nach Änderungen zuerst neu rendern.

Schrift: Manrope (SIL Open Font License, siehe `fonts/OFL.txt`).
