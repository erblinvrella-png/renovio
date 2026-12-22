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
- Die Bilder sind mit einem Bildmodell erstellte Entwürfe, keine Fotos eines bestehenden Ladens.
