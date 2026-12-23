# Renovio

Handwerker-Marktplatz: Kunden stellen Aufträge ein, geprüfte Betriebe senden Anfragen.

- Web-App: `index.html`, `style.css`, `app.js` (läuft auf GitHub Pages unter https://renovio.net)
- Backend: Supabase (Login, Datenbank, Speicher)
- Edge Functions: `supabase/functions/konto` (E-Mail-Code), `supabase/functions/zahlung` (Mollie)

## Trileçeria (`trileceria/`)

Eigenständige Website für die Trileçe-Franchise Trileçeria, unabhängig von der Renovio-App.

- Statische Seite ohne Build-Schritt: `trileceria/index.html`, `style.css`, `app.js`
- Bei einer eigenen Domain die Adressen in `og:url` und `og:image` in `trileceria/index.html` anpassen.
- Bewerbungen gehen in die Tabelle `franchise_applications` (`supabase/migrations/20261222123000_franchise_applications.sql`). Besucher können nur eintragen, gelesen wird im Supabase-Dashboard. Die Migration muss einmal in Supabase ausgeführt werden, vorher meldet das Formular beim Absenden einen Fehler.
- Die Kuchenbilder sind echte Trileçe-Fotos von Ufuk Avcuoğlu (Pexels: [39597720](https://images.pexels.com/photos/39597720/pexels-photo-39597720.jpeg), [39597721](https://www.pexels.com/photo/delicious-turkish-trilece-dessert-with-almonds-39597721/), [39597722](https://www.pexels.com/photo/delicious-turkish-trilece-cake-on-a-plate-39597722/)), für jede Sorte bearbeitet.
- Die Kaffeefotos sind ebenfalls von Pexels und bearbeitet: [40175040](https://www.pexels.com/photo/artistic-pour-of-coffee-into-black-cup-40175040/) (Bastian Riccardi), [6612601](https://www.pexels.com/photo/close-up-shot-of-an-espresso-machine-6612601/) (Pavel Danilyuk), [19973471](https://www.pexels.com/photo/close-up-of-pouring-milk-to-coffee-19973471/) (Ashford Marx), [13737042](https://www.pexels.com/photo/close-up-of-coffee-beans-13737042/), [13735878](https://www.pexels.com/photo/coffee-machine-in-close-up-13735878/), [41494625](https://www.pexels.com/photo/high-quality-dark-roasted-coffee-beans-41494625/).
- Laden, Tische, Pappbecher und Gläser sind mit einem Bildmodell erstellt, keine Fotos eines bestehenden Ladens.
- Die kurzen Filme (`img/*.webm`, für Safari `*.mp4`) laufen nur, solange sie zu sehen sind. `-tall` ist die kleinere Fassung fürs Handy.
