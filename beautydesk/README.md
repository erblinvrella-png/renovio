# BeautyDesk

Eine einfache App für Beauty-Läden: Lashes, Nails, Friseur, Kosmetik, Make-up, Waxing, Massage, Fußpflege, Permanent Make-up und Brautstyling. Was fehlt, schreibt man selbst hin. Die App ist nur für den Laden gedacht, nicht für Kundinnen.

Beim ersten Start fragt sie, was für ein Laden es ist. Danach zeigt sie nur, was dazu passt. Es gibt vier Seiten, jede mit höchstens einem großen Knopf:

- **Termine**: der Tag, die Woche, freie Zeiten. Eintragen in drei Fragen: Wer? Was? Wann? Nach dem Kassieren lässt sich gleich der nächste Termin mitnehmen.
- **Kundinnen**: Name, Handy, was sie nicht verträgt, letzte Besuche und was zuletzt gemacht wurde, mit Zeichnung und Fotos vorher und nachher.
- **Geld**: was reinkam, was rausging, was übrig bleibt.
- **Laden**: Preise, Öffnungszeiten, Urlaub, Team, Name, Farbe, Extras, eigene Angaben und Sicherung.

Auf „Termine“ steht dazu eine Reihe kleiner **Extras**. Je nach Laden-Art sind andere schon an, unter „Mehr“ lässt sich jedes an- und ausschalten: Timer, Material, Checkliste, Gutscheine, Stempelkarte, Galerie, Farbkarte, Mischrechner und eigene Listen.

Jeder Laden kann Eigenes ergänzen: Behandlungen und Preise, Zeiten für den Timer, Aufgaben, Farben, Listen und **eigene Angaben**. Das sind Dinge, die man sich bei jeder Behandlung merken will, zum Beispiel der Kleber, ein Allergietest oder die Dicke in mm.

Die App ist mit nichts verbunden. Sie läuft allein im Browser und schickt keine Daten ins Internet.

## Öffnen

`index.html` im Browser öffnen, mehr braucht es nicht. Wer erst einmal schauen möchte, tippt beim Einrichten auf **Erst mit Beispielen ausprobieren**. Alle Personen und Zahlen darin sind erfunden und lassen sich mit einem Tipp entfernen.

## Wo die Daten liegen

Nur in dem Browser, in dem du die App benutzt: Einträge im `localStorage` (`beautydesk-2`), Fotos in der `IndexedDB` (`beautydesk-2`). Ein anderes Gerät oder ein anderer Browser sieht davon nichts.

Safari kann die Daten einer Website löschen, wenn du sie sieben Tage nicht besuchst, außer sie liegt auf dem Home-Bildschirm. Deshalb regelmäßig unter **Laden → Sicherung** eine Datei speichern. Mit **Sicherung einspielen** kommen Einträge und Fotos zurück, auch auf einem anderen Gerät.

Unverträglichkeiten sind Gesundheitsdaten. Bevor die App einmal mit einem Server verbunden wird, braucht es Verschlüsselung, Anmeldung und eine Datenschutzerklärung.

## Aufbau

Reines HTML, CSS und JavaScript ohne Bauschritt. Jede Datei beginnt mit einem Satz, wofür sie da ist. Geladen wird, was in `index.html` steht:

- `js/grund.js`: kleine Hilfen für Datum, Geld und Text, dazu die Laden-Arten und die Farben der App
- `js/logik.js`: alle Regeln und Berechnungen, ohne Oberfläche (freie Zeiten, doppelte Termine, Suche, Geld)
- `js/zeichnen.js`: die Zeichnungen für Wimpern, Nägel, Haare und Gesicht
- `js/vorlagen.js`, `js/beispiel.js`: womit jede Laden-Art anfängt (Preise, Extras, Zeiten, Aufgaben, Angaben) und die Beispiele
- `js/kern.js`: Speichern, Seitenwechsel, Blätter, Meldungen, Rückgängig, angefangene Eingaben
- `js/start.js`: der erste Start und die Auswahl der Laden-Art
- `js/termine.js`, `js/karte.js`, `js/kundinnen.js`, `js/geld.js`, `js/laden.js`: je ein Bereich der App
- `js/extras.js`: die Reihe der Extras und eigene Listen, dazu `js/timer.js`, `js/material.js` (auch die Checkliste), `js/treue.js` (Gutscheine und Stempelkarte), `js/bilder.js` (Galerie) und `js/farben.js` (Farbkarte und Mischrechner)
- `js/felder.js`: eigene Angaben bei jeder Behandlung
- `css/stil.css`: Gestaltung auf Schwarz, mit acht Farben zur Auswahl. Jede Laden-Art bringt eine passende mit

Neue Seite: `BD.seite('name', { titel, inhalt })`. Neues Blatt: `BD.blaetter.name = …`. Neue Aktion: `BD.aktionen.name = …`, im HTML mit `data-akt="name"`. Änderungen an den Daten immer über `BD.aendern('Meldung', S => …)`, dann funktionieren Speichern und Rückgängig von selbst.

Die erste, viel größere Fassung (Buchungsseite, Lager, Gutscheine, Assistent und mehr) liegt noch in `js/`, wird aber nicht mehr geladen: `admin`, `assistent`, `betrieb`, `binden`, `buchen`, `finanzen`, `formulare`, `galerie`, `heute`, `kalender`, `lexikon`, `mapping`, `preise`, `studio`, `termin`. In `bilder/` braucht die App `kosmetik-roller`, `lacke`, `lippenstifte`, `nails-bunt`, `nails-dunkel` und `studio` nicht mehr.

## Tests

```
node --test beautydesk/tests/*.test.js
```

Nötig sind Node 22 und Playwright mit Chromium. `logik.test.js` läuft auch ohne Browser.

- `logik.test.js`: Berechnungen und Regeln, dazu die Beispiele an verschiedenen Tagen im Jahr
- `klick.test.js`: Abläufe wie von Hand getippt, vom ersten Start je Laden-Art bis zur Sicherung
- `extras.test.js`: Timer, Material, Checkliste, Gutscheine, Stempelkarte, Galerie, Farben, Pausen, Urlaub und eigene Listen
- `arten.test.js`: die Laden-Arten hinter „Etwas anderes“ und die eigenen Angaben
- `ansicht.test.js`: jede Seite und jedes Blatt in fünf Breiten, dazu lange Namen, ein leerer Laden, ältere iPhones, Lesbarkeit und Ränder, die das Gerät verdeckt (Dynamic Island, Home-Balken, Querformat)
- `sicher.test.js`: präparierter Text in allen Feldern richtet nichts an, eine veränderte Sicherung wird abgelehnt
- `safari.test.js`: dasselbe Layout und die wichtigsten Abläufe in WebKit, der Technik von Safari. Unter Ubuntu einrichten mit `apt-get install webkit2gtk-driver xvfb`, sonst werden diese Tests übersprungen

## Herkunft

Fotos von Unsplash, Schriften Ysabeau und Figtree (SIL Open Font License), Icons von Phosphor (MIT). Quellen und Lizenztexte stehen in `LIZENZEN.txt`.
