# BeautyDesk

Studio-App für Beauty-Läden: Lashes, Nails, Haare, Brows und Kosmetik. Termine, Kundenkartei mit Lash-Mapping und Behandlungsprofilen, Galerie, Finanzen, Preisliste, Team, Lager, Formulare, Gutscheine, Warteliste, Buchungsseite, Abo-Pakete und ein Bereich für die App-Besitzerin.

Die App ist mit nichts verbunden. Sie läuft allein im Browser und schickt keine Daten ins Internet.

## Öffnen

`index.html` im Browser öffnen, mehr braucht es nicht.

Beim ersten Start erscheint ein Beispielstudio. Alle Personen, Zahlen und Bewertungen darin sind erfunden. Ein eigenes, leeres Studio legst du unter **Mehr → Einstellungen → Eigenes Studio anlegen** an.

## Wo die Daten liegen

Nur in dem Browser, in dem du die App benutzt: Einträge im `localStorage` (`beautydesk-1`), Bilder in der `IndexedDB` (`beautydesk`). Ein anderes Gerät oder ein anderer Browser sieht davon nichts.

Safari kann die Daten einer Website löschen, wenn du sie sieben Tage nicht besuchst, außer sie liegt auf dem Home-Bildschirm. Deshalb regelmäßig unter **Mehr → Einstellungen → Sicherung speichern** eine Datei ablegen. Mit **Sicherung einspielen** kommen Einträge und Bilder zurück, auch auf einem anderen Gerät.

## Was noch nicht verbunden ist

| Bereich | Heute | Fehlt für den echten Betrieb |
|---|---|---|
| Erinnerungen, Geburtstagsgrüße | Text ist fertig, wird kopiert und selbst verschickt | Versand über WhatsApp, SMS oder E-Mail |
| Online-Buchung, Instagram-Link | Vorschau auf demselben Gerät | Server, damit Anfragen von anderen Handys ankommen |
| Zahlung, Anzahlung, Abos | Wird eingetragen, nichts wird abgebucht | Zahlungsanbieter |
| Anmeldung, Rechte im Team | Ansicht je Mitarbeiterin zum Umschalten | Konten mit Passwort |
| Beauty-Assistent | Rechnet auf dem Gerät aus den eigenen Einträgen | Nichts, ein Sprachmodell wäre möglich |

Anamnese und Allergien sind Gesundheitsdaten. Vor einem Betrieb mit Server braucht es dafür Verschlüsselung, Zugriffsrechte und eine Datenschutzerklärung.

## Aufbau

Reines HTML, CSS und JavaScript ohne Bauschritt. Jede Datei beginnt mit einem Satz, wofür sie da ist.

- `js/logik.js`: alle Regeln und Berechnungen, ohne Oberfläche (freie Zeiten, Konflikte, Preise, Finanzen, Wiederbuchung)
- `js/zeichnen.js`: die Zeichnungen für Wimpern, Nägel, Brows, Haare und Gesicht
- `js/kern.js`: Speichern, Seitenwechsel, Blätter, Meldungen, Rückgängig
- `js/vorlagen.js`, `js/beispiel.js`: Startwerte und Beispielstudio
- übrige Dateien in `js/`: je ein Bereich der App
- `css/stil.css`: Gestaltung mit sechs Studiofarben, hell und dunkel

Neue Seite: `BD.seite('name', { titel, inhalt })`. Neues Blatt: `BD.blaetter.name = …`. Neue Aktion: `BD.aktionen.name = …`, im HTML mit `data-akt="name"`. Änderungen an den Daten immer über `BD.aendern('Meldung', S => …)`, dann funktionieren Speichern und Rückgängig von selbst.

## Tests

```
node --test beautydesk/tests/*.test.js
```

Nötig sind Node 22 und Playwright mit Chromium. `logik.test.js` läuft auch ohne Browser.

- `logik.test.js`: Berechnungen und Regeln
- `klick.test.js`: Abläufe wie von Hand getippt, vom Termin bis zur Sicherung
- `ansicht.test.js`: jede Seite und jedes Blatt in drei Breiten, dazu lange Namen, ein leeres Studio und Ränder, die das Gerät verdeckt (Dynamic Island, Home-Balken, Querformat)
- `sicher.test.js`: präparierter Text in allen Feldern richtet nichts an
- `safari.test.js`: dasselbe Layout und die wichtigsten Abläufe in WebKit, der Technik von Safari. Unter Ubuntu einrichten mit `apt-get install webkit2gtk-driver xvfb`, sonst werden diese Tests übersprungen

## Herkunft

Fotos von Unsplash, Schriften Ysabeau und Figtree (SIL Open Font License), Icons von Phosphor (MIT). Quellen und Lizenztexte stehen in `LIZENZEN.txt`.
