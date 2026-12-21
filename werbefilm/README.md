# Werbefilm „Die Linie“

`renovio-werbefilm.mp4`: 67 Sekunden, 1920 × 1080, 30 Bilder/s, Stereo, −14 LUFS. Zielgruppe: Handwerksbetriebe.

Eine rote Schlagschnur zieht sich durch den ganzen Film. Sie wird zur geraden Linie, zum Gewirr auf dem Weg zum
nächsten Auftrag, zum Haus des Kunden und zum Draht zwischen Kunde und Betrieb.

## Sprechertext

1. Jede gute Arbeit beginnt mit einer Linie.
2. Du ziehst sie jeden Tag. Gerade. Sauber. Auf den Millimeter.
3. Nur der Weg zum nächsten Auftrag ist selten so gerade.
4. Zeit, das geradezuziehen.
5. Renovio. Der kurze Draht zum nächsten Auftrag.
6. Kunden stellen hier ihr Projekt ein. Mit Fotos, Ort und Budget.
7. Du siehst, was ansteht. Suchst dir aus, was passt. Und schickst deine Anfrage.
8. Dann sprecht ihr direkt miteinander. Preis. Termin. Details. Alles in einem Chat.
9. Nur für Betriebe mit Gewerbeschein. Ab 14,99 Euro für 30 Tage. Ohne automatische Verlängerung.
10. Renovio. Gute Arbeit beginnt hier.

Preis, Laufzeit und Gewerbeschein stammen von renovio.net (Stand 21.12.2026). Ändert sich der Preis, muss der Film
angepasst werden.

## Material

- **App-Ansichten:** echte Oberfläche von renovio.net mit erfundenen Beispieldaten, keine echten Kunden.
- **Stimme:** am Computer erzeugt (Qwen3-TTS), keiner echten Person nachgebildet.
- **Musik und Geräusche:** eigens komponiert, gespielt aus 226 gemeinfreien Aufnahmen (CC0), Liste in
  `quelle/ton/quellen.csv`.
- **Fotos in den Aufträgen:** gemeinfrei (CC0), Liste in `quelle/bilder.json`.
- **Schriften:** Manrope und Caveat Brush (SIL Open Font License).

## Neu berechnen

Nötig: Node mit Playwright und Chromium, ffmpeg, Python mit numpy, scipy, soundfile, soxr, pedalboard, pyloudnorm,
opencv-python, fonttools, brotli, skia-pathops, uharfbuzz und mapbox-earcut.

```sh
cd quelle/film
python make_text.py && python make_wall.py          # Texte und Putzwand
node render.js ../bild 0 2015 --procs 2 --threads 2 --sub 11   # Bilder, rund 90 Minuten auf 4 Kernen
cd ../ton
python klaenge_holen.py && python score.py && python mix.py    # Klänge laden, Musik, Mischung (mix.wav)
cd .. && sh export.sh                               # Bild und Ton zu renovio-werbefilm.mp4
```

Texte stehen in `film/texts.json`, Zeiten in `film/timing.json`, Szenen in `film/film.js`.
