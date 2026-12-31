'use strict';
/* BeautyDesk – Startwerte: Behandlungen, Formulare, Nachrichtentexte und Abo-Pakete. */
{
  /* Dauer in Minuten, Preis in Euro */
  const D = (id, bereich, name, dauer, preis, x = {}) => ({ id, bereich, name, dauer, preis, ab: !!x.ab, online: x.online !== false, anzahlung: !!x.anz, text: x.text || '', material: x.mat || {} });
  const DIENSTE = [
    D('l1', 'lashes', '1:1 Technik, Neuauflage', 120, 95, { anz: 1, text: 'Eine Wimper pro Naturwimper. Natürlich und leicht.', mat: { a1: 1, a2: .05, a4: 1 } }),
    D('l2', 'lashes', 'Volumen 2D bis 5D, Neuauflage', 150, 125, { anz: 1, text: 'Feine Fächer für einen dichten, weichen Wimpernkranz.', mat: { a1: 1, a2: .08, a4: 1 } }),
    D('l3', 'lashes', 'Auffüllen bis 3 Wochen', 75, 62, { text: 'Für Sets, bei denen noch mindestens die Hälfte sitzt.', mat: { a1: .5, a2: .05, a4: 1 } }),
    D('l4', 'lashes', 'Wimpernlifting mit Färben', 60, 58, { text: 'Schwung für die eigenen Wimpern, hält sechs bis acht Wochen.' }),
    D('l5', 'lashes', 'Extensions entfernen', 30, 20),
    D('n1', 'nails', 'Neumodellage mit Gel', 120, 68, { anz: 1, text: 'Verlängerung in deiner Wunschform.', mat: { b1: .1, b4: 1 } }),
    D('n2', 'nails', 'Auffüllen mit Gel', 90, 49, { text: 'Alle drei bis vier Wochen, inklusive neuer Farbe.', mat: { b1: .05, b4: 1 } }),
    D('n3', 'nails', 'Maniküre mit Gellack', 60, 39, { mat: { b4: 1 } }),
    D('n4', 'nails', 'Klassische Maniküre', 45, 29),
    D('n5', 'nails', 'Pediküre mit Gellack', 75, 54, { mat: { b4: 1 } }),
    D('h1', 'haare', 'Waschen, Schneiden, Föhnen', 60, 54, { ab: 1 }),
    D('h2', 'haare', 'Ansatzfarbe', 75, 62, { ab: 1, mat: { c2: .08 } }),
    D('h3', 'haare', 'Balayage mit Glossing', 180, 189, { ab: 1, anz: 1, text: 'Freihandtechnik mit weichem Verlauf, inklusive Pflege und Styling.', mat: { c1: .1, c2: .15, c4: 12 } }),
    D('h4', 'haare', 'Strähnen am Oberkopf', 120, 98, { ab: 1, anz: 1, mat: { c1: .08, c4: 20 } }),
    D('h5', 'haare', 'Hochsteckfrisur', 75, 78, { anz: 1 }),
    D('h6', 'haare', 'Keratin-Glättung', 150, 165, { ab: 1, anz: 1 }),
    D('b1', 'brows', 'Zupfen und Färben', 30, 26),
    D('b2', 'brows', 'Brow Lamination', 45, 55, { text: 'Bringt widerspenstige Härchen in Form, hält etwa sechs Wochen.', mat: { d1: 1 } }),
    D('b3', 'brows', 'Henna Brows', 45, 39),
    D('k1', 'kosmetik', 'Klassische Gesichtsbehandlung', 75, 72, { text: 'Reinigung, Peeling, Ausreinigung, Maske und Pflege.' }),
    D('k2', 'kosmetik', 'Aqua Facial', 60, 89, { anz: 1, text: 'Tiefenreinigung mit Wasser und Wirkstoffen, ohne Ausfallzeit.' }),
    D('k3', 'kosmetik', 'Fruchtsäurepeeling', 45, 69, { mat: { d3: .1 } })
  ];
  const EXTRAS = [
    { id: 'x1', bereich: 'lashes', name: 'Untere Wimpern', preis: 15, dauer: 15 }, { id: 'x2', bereich: 'lashes', name: 'Wispy-Spikes', preis: 10, dauer: 10 }, { id: 'x3', bereich: 'lashes', name: 'Farbige Wimpern', preis: 12, dauer: 10 },
    { id: 'x4', bereich: 'nails', name: 'French oder Babyboomer', preis: 8, dauer: 10 }, { id: 'x5', bereich: 'nails', name: 'Nail Art auf zwei Nägeln', preis: 8, dauer: 10 }, { id: 'x6', bereich: 'nails', name: 'Reparatur pro Nagel', preis: 6, dauer: 10 },
    { id: 'x7', bereich: 'haare', name: 'Aufbaupflege', preis: 18, dauer: 10 }, { id: 'x8', bereich: 'haare', name: 'Locken-Styling', preis: 20, dauer: 20 },
    { id: 'x9', bereich: 'brows', name: 'Wimpern färben', preis: 12, dauer: 10 }, { id: 'x10', bereich: 'kosmetik', name: 'Dekolleté-Massage', preis: 18, dauer: 15 }
  ];

  const ja = (t, hinweis) => ({ t, art: 'janein', hinweis: hinweis || '' }), frei = (t, hinweis) => ({ t, art: 'text', hinweis: hinweis || '' });
  /* Manche Antworten braucht die App an anderer Stelle wieder. Dafür trägt die Frage einen festen Zweck, damit es nicht auf ihre Reihenfolge ankommt. */
  const zweck = (z, frage) => ({ ...frage, zweck: z });
  const FORMULARE = [
    { id: 'f1', name: 'Anamnese Wimpern', bereich: 'lashes', pflicht: true, fragen: [ja('Trägst du Kontaktlinsen?'), ja('Hattest du schon einmal eine Reaktion auf Wimpernkleber, Pflaster oder Latex?', 'Reaktion auf Kleber, Pflaster oder Latex'), ja('Wurden deine Augen in den letzten sechs Monaten operiert oder gelasert?'), ja('Bist du schwanger oder stillst du?'), frei('Welche Unverträglichkeiten sind dir bekannt?', 'direkt'), zweck('wunsch', frei('Was wünschst du dir für deine Wimpern?'))], text: 'Ich habe alle Fragen wahrheitsgemäß beantwortet. Mir ist bekannt, dass Reizungen möglich sind, und ich melde mich bei Beschwerden sofort.' },
    { id: 'f2', name: 'Anamnese Nägel', bereich: 'nails', pflicht: true, fragen: [ja('Hast du Diabetes oder Durchblutungsstörungen?'), ja('Hattest du schon einmal eine Reaktion auf Gel, Acryl oder Nagellack?', 'Reaktion auf Gel, Acryl oder Nagellack'), ja('Sind deine Nägel zurzeit verletzt oder entzündet?'), frei('Welche Unverträglichkeiten sind dir bekannt?', 'direkt'), zweck('wunsch', frei('Was wünschst du dir für deine Nägel?'))], text: 'Ich habe alle Fragen wahrheitsgemäß beantwortet und bin mit der Behandlung einverstanden.' },
    { id: 'f3', name: 'Farb-Anamnese Haare', bereich: 'haare', pflicht: true, fragen: [ja('Hattest du schon einmal eine Reaktion auf Haarfarbe oder ein schwarzes Henna-Tattoo?', 'Reaktion auf Haarfarbe oder Henna-Tattoo'), ja('Wurde vor mindestens 48 Stunden ein Hauttest gemacht?'), ja('Hast du deine Haare in den letzten zwölf Monaten selbst gefärbt?'), frei('Nimmst du Medikamente, die Haut oder Haare verändern?'), zweck('wunsch', frei('Was wünschst du dir für deine Haare?'))], text: 'Ich bin über mögliche Reaktionen auf Haarfarbe aufgeklärt worden und wünsche die Behandlung.' },
    { id: 'f4', name: 'Anamnese Kosmetik', bereich: 'kosmetik', pflicht: true, fragen: [ja('Verwendest du Retinol, Fruchtsäure oder verschreibungspflichtige Cremes?'), ja('Bist du schwanger oder stillst du?'), ja('Hattest du in den letzten vier Wochen einen Sonnenbrand?'), frei('Welche Unverträglichkeiten sind dir bekannt?', 'direkt'), zweck('wunsch', frei('Was wünschst du dir für deine Haut?'))], text: 'Ich habe alle Fragen wahrheitsgemäß beantwortet. Nach der Behandlung verwende ich täglich Sonnenschutz.' },
    { id: 'f5', name: 'Einwilligung Fotos', bereich: '', pflicht: false, fragen: [ja('Dürfen wir Vorher-Nachher-Bilder in deiner Kundenkarte speichern?'), zweck('buchungsseite', ja('Dürfen wir Bilder ohne deinen Namen auf unserer Buchungsseite zeigen?')), ja('Dürfen wir Bilder auf Instagram zeigen?')], text: 'Meine Einwilligung ist freiwillig. Ich kann sie jederzeit für die Zukunft widerrufen.' }
  ];

  const TEXTE = {
    termin: 'Hallo {vorname}, wir freuen uns auf dich: {datum} um {uhrzeit} Uhr, {behandlung}. Falls etwas dazwischenkommt, sag uns bitte rechtzeitig Bescheid. Dein Team von {studio}',
    wieder: 'Hallo {vorname}, dein letzter Termin ist jetzt {wochen} her. Möchtest du wieder vorbeikommen? Schreib uns einfach, wann es dir passt. Dein Team von {studio}',
    geburtstag: 'Alles Liebe zum Geburtstag, {vorname}! Zu deinem nächsten Besuch schenken wir dir eine kleine Extrapflege. Dein Team von {studio}',
    bewertung: 'Hallo {vorname}, schön, dass du bei uns warst. Wie zufrieden bist du? Wir freuen uns über eine kurze Bewertung. Dein Team von {studio}'
  };

  const STARTER = ['termine', 'kundinnen', 'preise'];
  const PRO = [...STARTER, 'mapping', 'galerie', 'finanzen', 'erinnerung', 'lager', 'formulare', 'warteliste'];
  const PREMIUM = [...PRO, 'buchung', 'wiederbuchung', 'statistik', 'branding', 'team', 'gutscheine', 'bewertungen', 'assistent', 'support'];
  const PAKETE = [
    { id: 'starter', name: 'Starter', preis: 9.99, max: 30, fuer: 'Für den Einstieg', funktionen: STARTER, aktiv: true },
    { id: 'pro', name: 'Pro', preis: 19.99, max: 0, fuer: 'Für Artists mit festem Kundenstamm', empfohlen: true, funktionen: PRO, aktiv: true },
    { id: 'premium', name: 'Premium', preis: 29.99, max: 0, fuer: 'Für Studios mit Team und Online-Buchung', funktionen: PREMIUM, aktiv: true }
  ];
  const AUSGABENARTEN = ['Material', 'Miete', 'Gehälter', 'Strom und Wasser', 'Werbung', 'Weiterbildung', 'Versicherung', 'Software', 'Sonstiges'];
  const GALERIEARTEN = ['Eigene Arbeiten', 'Vorher-Nachher', 'Lash-Inspiration', 'Nageldesigns', 'Frisuren', 'Brows und Kosmetik'];

  /* Studiofarben. Die Werte dazu stehen in stil.css unter [data-farbe]. */
  const FARBEN = { cherry: ['Cherry Cola', '#4B0A1D', '#D1103F', '#FBE3EA'], flieder: ['Flieder', '#371844', '#9634B1', '#F3E9F8'], espresso: ['Espresso', '#3F1D09', '#A34B2F', '#F7EAE3'], salbei: ['Salbei', '#02301C', '#046C46', '#E4F0E9'], mitternacht: ['Mitternacht', '#12264C', '#235BC8', '#E6EDFB'], noir: ['Noir', '#2B2626', '#342C2B', '#EEECEC'] };

  const klon = x => JSON.parse(JSON.stringify(x));
  const grundstudio = x => ({ name: 'Mein Studio', slogan: '', text: '', strasse: '', ort: '', tel: '', mail: '', insta: '', logo: null, titelbild: null, profilbild: null, farbe: 'cherry', anzahlung: { aktiv: true, prozent: 25 }, stornoStunden: 24, stornoText: 'Bitte sag deinen Termin spätestens 24 Stunden vorher ab. Danach behalten wir die Anzahlung ein.', erinnerungTage: 1, buchungOffen: true, feiertageZu: true, texte: klon(TEXTE), ...x });

  /* Leerer Stand für ein eigenes Studio */
  BD.neuesStudio = ({ name, inhaberin, bereiche, farbe }) => {
    const woche = [null, ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '18:00'], ['09:00', '14:00']];
    const dienste = klon(DIENSTE.filter(d => bereiche.includes(d.bereich))).map(d => ({ ...d, material: {} }));
    return {
      v: 1, nr: 1, beispiel: false, studio: grundstudio({ name, farbe }), abo: { paket: 'premium', status: 'test', bis: BD.plusTage(BD.heute(), 7) }, ansicht: null,
      team: [{ id: 'm1', name: inhaberin, rolle: 'Inhaberin', bereiche, zeiten: woche, rechte: ['alleTermine', 'kundinnen', 'finanzen', 'preise', 'lager'], chefin: true, aktiv: true }],
      dienste, extras: klon(EXTRAS.filter(x => bereiche.includes(x.bereich))), kundinnen: [], termine: [], ausgaben: [], lager: [], gutscheine: [], formulare: { vorlagen: klon(FORMULARE.filter(f => !f.bereich || bereiche.includes(f.bereich))), ausgefuellt: [] },
      warteliste: [], bewertungen: [], urlaube: [], galerie: [], erledigt: {}, admin: { testtage: 7, pakete: klon(PAKETE), studios: [], tickets: [] }
    };
  };
  /* Seitenverhältnis der mitgelieferten Fotos, damit beim Laden nichts springt */
  const FOTOS = { 'auge-natur': '760/676', 'haare-blond': '680/960', 'haare-braut': '680/919', 'haare-karamell': '800/711', 'haare-wellen': '740/731', 'kosmetik-pflege': '680/850', 'kosmetik-roller': '760/608', lacke: '720/706', 'lashes-setzen': '800/680', lippenstifte: '760/490', 'nails-bunt': '680/850', 'nails-dunkel': '720/694', 'nails-glitzer': '760/633', 'nails-milky': '720/720', 'nails-nude': '800/450', 'nails-rosa': '800/632', 'nails-rot': '800/688', studio: '1200/740' };
  /* Daten aus einer früheren Fassung: Bekannte Fragen bekommen ihren Zweck nachgetragen */
  const auffrischen = S => { S.formulare?.vorlagen?.forEach(v => FORMULARE.find(x => x.id === v.id)?.fragen.forEach(q => { const f = q.zweck && v.fragen.find(y => y.t === q.t && !y.zweck); if (f) f.zweck = q.zweck; })); return S; };

  Object.assign(BD, { auffrischen, FOTOS, DIENSTE, EXTRAS, FORMULARE, TEXTE, PAKETE, AUSGABENARTEN, GALERIEARTEN, FARBEN, grundstudio, klon });
}
