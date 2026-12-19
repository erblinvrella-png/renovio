# Ton für das Kunden-Werbevideo – Design (kurz)

Datum: 2026-12-19 · Status: freigegeben („Put a sound in it“ → Vorschlag → „Put something in it“)

## Wunsch und Warum
Das fertige Video (`werbung/renovio-werbung-kunden-9x16.mp4`) bekommt Ton in der Datei.
Es gibt keinen eigenen Track; mein Vorschlag ist freigegeben. Lesart (nicht widersprochen):
Die Datei soll überall direkt mit Ton funktionieren, ohne Musik in der App dazuzulegen.

## Ziele
- Eigene, freundliche, schwungvolle Musik, komplett im Code erzeugt: frei nutzbar, keine Lizenzfragen.
- Ablauf: ruhiger Anfang unter den Fragen; der Beat setzt ein, wenn „Stell deinen Auftrag
  kostenlos ein.“ erscheint (3,35 s); er steigert sich, wenn die Betriebe antworten; klarer
  Schlussakkord mit dem Logo (17,2 s), danach Ausklang bis 20 s.
- Dezente Effekte genau auf den Bildmomenten: Tippen im Formular, Klick und kurzer Erfolgston
  beim Veröffentlichen, ein Benachrichtigungston pro Anfrage, Klick auf „Annehmen“, Erfolgston,
  weiches „Pop“ pro Chat-Nachricht, leise Wischgeräusche bei Text- und Bildwechseln.
- Mischung: Musik im Hintergrund, Effekte hörbar, aber nicht lauter als die Musik.
  −14 LUFS, Spitzen höchstens −1 dBTP, auf Handylautsprechern hörbar (nicht nur Bass), monotauglich.
- Ergebnis: dieselbe MP4, Bild unverändert, jetzt mit Stereo-Ton (AAC, 48 kHz).

## Nicht-Ziele
- Keine Sprecherstimme, keine Studio-Produktion, keine Musikvarianten.
- Keine Änderung an Bild oder Zeiten des Videos.

## Anti-Ziele
- Bekannte Songs oder fremde Samples.
- Effekte, die nerven oder die Musik übertönen.
- Ton, der dem Bild vorauseilt oder hinterherhinkt; Übersteuern, Knacken, auch beim Wiederholen in der Schleife.

## Rahmen
- Kein Download von Musik (Netz gesperrt). Vorhanden: Node 22, ffmpeg mit AAC.
- Reproduzierbar wie das Bild: gleiche Eingabe, gleiche Samples.

## Ansätze
1. **Musik und Effekte im Code synthetisieren** (Node, ohne Abhängigkeiten) – gewählt:
   frei nutzbar, exakt synchron, testbar, reproduzierbar. Preis: klingt nach sauberer,
   einfacher Elektronik, nicht nach Studio.
2. Lizenzfreien Track unterlegen – verworfen: keiner vorhanden, Download hier nicht möglich.
3. Musik nur in Instagram/TikTok wählen – verworfen: der Ton soll in der Datei sein.
Technik: Node statt Python oder ffmpeg-Filtergraphen, weil Renderer und Tests schon Node sind.

## Meine Entscheidungen als Bauer
- Tempo ≈ 104 BPM: genau 6 Takte von 3,35 s bis 17,2 s, Einsatz und Schlussakkord liegen exakt auf den Bildmomenten.
- A-Dur. Intro D(add9) → Esus4; Groove A – E/G♯ – F♯m – D – Hm7 – E, Schluss A.
- Tonhöhen der Effekte passen zum jeweiligen Akkord.
- Ausblenden der letzten 0,6 s, damit die Schleife auf Reels nicht knackt.
- Die Effektzeiten stehen als Liste in `werbung/src/tonspur.cjs`; ein Test prüft jede gegen den sichtbaren Moment im Video.

## Dem Bauer überlassen
Klangfarben, genaue Lautstärken der Instrumente, Hall.
