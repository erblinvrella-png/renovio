# Werbevideo für Kunden – Design

Datum: 2026-12-19 · Status: freigegeben („Ja, für Kunden, leg los“)

## Ziel und Warum
Ein kurzes Werbevideo, das Leute, die einen Handwerker suchen, dazu bringt, ihren Auftrag
kostenlos auf renovio.net einzustellen. Annahme (nicht widersprochen): Es läuft auf
Instagram, TikTok und Facebook (Reels, Stories) und soll Renovio die ersten Nutzer bringen.
Kunden zuerst, weil ihre Aufträge genau das sind, wofür Betriebe später zahlen.

## Ziele
- Hochformat 9:16 (1080×1920), etwa 20 Sekunden, MP4 (H.264, 30 fps).
- Funktioniert ohne Ton: Jede Aussage steht als Text im Bild.
- Renovio-Look aus der App: Hintergrund #0f1012, Rot #ef4a43, Schrift Manrope,
  Logo „Reno**vio**“ (vio in Rot), roter Punkt am Ende der Überschriften.
- Ablauf:
  1. 0–3 s: „Fliesen im Bad? Lampe im Flur? Wand streichen?“ – die Gewerke wechseln schnell.
  2. 3–8 s: „Stell deinen Auftrag kostenlos ein.“ – auf einem Handy wird ein Auftrag ausgefüllt.
  3. 8–13 s: „Geprüfte Betriebe aus deiner Nähe melden sich.“ – Anfragen tauchen auf.
  4. 13–17 s: „Du entscheidest, mit wem du chattest.“ – Chat-Blasen erscheinen.
  5. 17–20 s: Logo, „Dein Projekt. Die richtigen Hände.“ und „renovio.net“.

## Nicht-Ziele
- Keine Version für Betriebe (kann später folgen).
- Keine Sprecherstimme und keine eingebaute Musik: Musik kommt in Instagram/TikTok dazu.
- 16:9-Version nur auf Wunsch.

## Anti-Ziele (ein Fehlschlag, auch wenn das Video technisch läuft)
- Erfundene Zahlen, Bewertungen, Kundenstimmen oder echte Betriebsnamen.
- Funktionen zeigen, die Renovio nicht hat.
- Wichtige Texte dort, wo Instagram/TikTok ihre Bedienelemente einblenden.
- Billig wirkende Animation (ruckelig, unscharf, sichtbare Farbstufen).

## Rahmenbedingungen
- Hier gibt es keine Kamera, keinen KI-Videogenerator und keine natürliche Sprachausgabe.
  Vorhanden: Chromium mit Playwright, ffmpeg, Node.
- Aussagen nur aus der App selbst: Auftrag kostenlos einstellen, geprüfte Betriebe mit
  Gewerbeschein-Nachweis, Chat erst nach Annahme einer Anfrage.

## Ansätze
1. **Animiertes Video (Motion Design), hier gerendert:** HTML/CSS-Animation, Bild für Bild mit
   Playwright aufgenommen und mit ffmpeg zu MP4 kodiert. Fertige Datei, volle Kontrolle über
   Marke und Texte. **Gewählt.**
2. Drehbuch und Prompts für ein KI-Video-Tool (Sora, Runway): realistische Szenen, aber der
   Inhaber müsste selbst generieren; Texte und Logo lassen sich dort schwer steuern.
3. Bildschirmaufnahme der echten App: braucht Login und echte Daten und zeigt Nutzerdaten.

## Vom Inhaber entschieden
- Zielgruppe: Kunden. Format, Länge, Ablauf und Ton wie oben (Vorschlag angenommen).

## Dem Umsetzer überlassen
- Genaue Timings und Bewegungen, Beispieltexte im Handy, Stadt im Beispiel, Gestaltung der
  Abschlusskarte (eine kurze Handlungsaufforderung ist erlaubt).
- Ablage: Quellen und MP4 in `werbung/` auf dem Entwicklungszweig.
