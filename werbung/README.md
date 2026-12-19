# Renovio-Werbevideo für Kunden

Fertiges Video: `renovio-werbung-kunden-9x16.mp4` (1080×1920, 30 fps, 20 s, H.264, ohne Ton).
Für Instagram Reels, TikTok und Stories. Musik direkt in der App darunterlegen, dort ist sie lizenziert.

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

Braucht Node, Playwright mit Chromium und ffmpeg. Der Renderer ruft `window.seek(t)` für jedes
Einzelbild auf, macht einen Screenshot und schickt ihn an ffmpeg. Andere Bühne oder Datei:
`node werbung/render.cjs <seite.html> <video.mp4> [--fps 30]`.

## Ändern

- Texte und Handy-Inhalte: `kunden-9x16.html`
- Farben, Größen, Abstände: `src/stil.css`
- Zeiten und Bewegungen: `src/kunden.js` (alles hängt nur von `t` ab, keine CSS-Animationen)

## Tests

```bash
node --test werbung/test/*.test.cjs
```

Prüft unter anderem: genaue Texte, Lesedauer, sichere Zone für die Bedienelemente von Reels
und TikTok, keine überlappenden Texte, gleiche Bilder bei gleichem `t`, Videoformat, keine Farbstufen.
`video.test.cjs` prüft die gerenderte MP4, also nach Änderungen zuerst neu rendern.

Schrift: Manrope (SIL Open Font License, siehe `fonts/OFL.txt`).
