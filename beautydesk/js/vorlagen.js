'use strict';
/* BeautyDesk – Startwerte je Laden-Art: übliche Behandlungen, Extras, Zeiten für den Timer, die Checkliste und eigene Angaben. So ist am ersten Tag nichts leer. */
{
  /* Name, Dauer in Minuten, Preis in Euro */
  const PREISE = {
    lashes: [['Einzeltechnik, neues Set', 120, 95], ['Volumen, neues Set', 150, 125], ['Wimpern auffüllen', 75, 62], ['Wimpernlifting', 60, 58], ['Wimpern entfernen', 30, 20], ['Augenbrauen zupfen und färben', 30, 26]],
    nails: [['Neue Nägel mit Gel', 120, 68], ['Auffüllen mit Gel', 90, 49], ['Maniküre mit Gellack', 60, 39], ['Maniküre', 45, 29], ['Pediküre', 60, 45], ['Nagel reparieren', 15, 6]],
    haare: [['Waschen, Schneiden, Föhnen', 60, 54], ['Schneiden', 30, 34], ['Föhnen und Styling', 45, 32], ['Ansatz färben', 75, 62], ['Strähnen', 120, 98], ['Balayage', 180, 189], ['Hochsteckfrisur', 75, 78]],
    kosmetik: [['Gesichtsbehandlung', 75, 72], ['Aqua Facial', 60, 89], ['Fruchtsäurepeeling', 45, 69], ['Gesichtsmassage', 30, 39], ['Augenbrauen zupfen und färben', 30, 26]],
    makeup: [['Tages-Make-up', 45, 49], ['Abend-Make-up', 60, 69], ['Braut-Make-up', 90, 149], ['Probe für die Braut', 90, 89], ['Make-up-Beratung', 60, 65], ['Wimpern ankleben', 15, 12]],
    waxing: [['Beine ganz', 45, 42], ['Beine bis zum Knie', 30, 28], ['Bikinizone', 30, 32], ['Arme', 30, 26], ['Achseln', 15, 16], ['Oberlippe', 15, 9]],
    massage: [['Rückenmassage', 30, 36], ['Ganzkörpermassage', 60, 68], ['Hot-Stone-Massage', 75, 84], ['Aromaölmassage', 60, 72], ['Kopf und Nacken', 30, 34], ['Fußmassage', 30, 34]],
    fuss: [['Fußpflege', 45, 38], ['Fußpflege mit Lack', 60, 48], ['Fußpflege mit Gellack', 75, 59], ['Hornhaut entfernen', 30, 26], ['Fußbad und Massage', 30, 29], ['Nägel kürzen', 15, 14]],
    pmu: [['Augenbrauen', 150, 320], ['Lippen', 150, 350], ['Lidstrich', 120, 260], ['Nacharbeiten', 90, 90], ['Farbe auffrischen', 120, 190], ['Beratung', 30, 25]],
    braut: [['Brautfrisur', 90, 149], ['Brautfrisur und Make-up', 150, 279], ['Probetermin', 120, 129], ['Styling für Gäste', 60, 69], ['Flechtfrisur', 45, 49]],
    eigen: [['Behandlung', 60, 60], ['Kurze Behandlung', 30, 35], ['Lange Behandlung', 90, 85], ['Nachbehandlung', 30, 30], ['Beratung', 30, 20]]
  };
  const WOCHE = [null, ...Array(5).fill(['09:00', '18:00']), ['09:00', '14:00']];      // Sonntag zuerst
  const klon = x => JSON.parse(JSON.stringify(x));
  const dienste = arten => arten.flatMap(art => PREISE[art].map(([name, dauer, preis], i) => ({ id: art + i, art, name, dauer, preis })));

  /* Die vier Extras, die zu einer Art am besten passen. Alle anderen lassen sich unter „Mehr“ dazunehmen. */
  const EXTRAS = { lashes: ['timer', 'material', 'checkliste', 'galerie'], nails: ['farben', 'material', 'galerie', 'stempel'], haare: ['timer', 'mischen', 'material', 'gutscheine'], kosmetik: ['timer', 'material', 'checkliste', 'gutscheine'],
    makeup: ['galerie', 'material', 'checkliste', 'gutscheine'], waxing: ['material', 'checkliste', 'stempel', 'gutscheine'], massage: ['timer', 'material', 'gutscheine', 'stempel'], fuss: ['timer', 'material', 'checkliste', 'stempel'], pmu: ['timer', 'galerie', 'material', 'checkliste'], braut: ['galerie', 'checkliste', 'material', 'gutscheine'], eigen: ['galerie', 'material', 'checkliste', 'gutscheine'] };
  const WERKZEUG = ['timer', 'farben', 'mischen'], extras = arten => [...new Set([...EXTRAS[arten[0]], ...arten.slice(1).flatMap(a => EXTRAS[a].filter(x => WERKZEUG.includes(x)))])];
  /* Name und Minuten. Es gilt immer, was auf der Packung steht, das sagt auch die Seite. */
  const ZEITEN = { lashes: [['Lifting', 10], ['Fixieren', 8], ['Wimpernfarbe', 10]], nails: [['Ablösen', 15], ['Fußbad', 10], ['Nagelöl', 5]], haare: [['Farbe', 35], ['Blondierung', 45], ['Tönung', 20], ['Haarkur', 10]], kosmetik: [['Maske', 15], ['Peeling', 5], ['Ampulle', 10]],
    makeup: [['Augenpads', 10], ['Lippenpflege', 5], ['Wimpernkleber', 1]], waxing: [['Wachs erwärmen', 30], ['Kühlen', 10], ['Ruhen', 5]], massage: [['Halbe Stunde', 30], ['Ganze Stunde', 60], ['Nachruhen', 10]], fuss: [['Fußbad', 10], ['Hornhaut einweichen', 5], ['Fußmaske', 15]], pmu: [['Pigment einwirken', 10], ['Kühlen', 5], ['Pause', 15]], braut: [['Locken auskühlen', 15], ['Augenpads', 10], ['Fixieren', 5]], eigen: [['Kurz', 5], ['Einwirken', 10], ['Ruhen', 15]] };
  /* Vor dem Öffnen und nach Feierabend */
  const AUFGABEN = {
    lashes: [['Liege frisch beziehen', 'Pinzetten bereitlegen', 'Kleber prüfen'], ['Pinzetten desinfizieren', 'Liege abwischen', 'Müll rausbringen']],
    nails: [['Tisch abwischen', 'Feilen und Bits bereitlegen', 'Lampe prüfen'], ['Bits desinfizieren', 'Absaugung leeren', 'Müll rausbringen']],
    haare: [['Handtücher auffüllen', 'Kämme und Scheren bereitlegen', 'Kasse prüfen'], ['Haare wegfegen', 'Kämme und Bürsten reinigen', 'Handtücher waschen', 'Müll rausbringen']],
    kosmetik: [['Liege frisch beziehen', 'Bedampfer mit Wasser füllen', 'Handtücher wärmen'], ['Instrumente desinfizieren', 'Liege abwischen', 'Handtücher waschen', 'Müll rausbringen']],
    makeup: [['Pinsel bereitlegen', 'Spiegel und Licht prüfen', 'Platz abwischen'], ['Pinsel reinigen', 'Schwämmchen waschen', 'Müll rausbringen']],
    waxing: [['Wachs aufheizen', 'Liege frisch beziehen', 'Spatel auffüllen'], ['Wachsgerät ausschalten', 'Liege desinfizieren', 'Müll rausbringen']],
    massage: [['Liege frisch beziehen', 'Öl anwärmen', 'Musik anmachen'], ['Liege abwischen', 'Handtücher waschen', 'Kerzen ausmachen']],
    fuss: [['Fußbad vorbereiten', 'Fräser prüfen', 'Handtücher auffüllen'], ['Fußbad reinigen', 'Instrumente desinfizieren', 'Müll rausbringen']],
    pmu: [['Liege frisch beziehen', 'Pigmente bereitlegen', 'Neue Nadeln bereitlegen'], ['Nadeln sicher entsorgen', 'Gerät desinfizieren', 'Liege abwischen']],
    braut: [['Lockenstab prüfen', 'Pinsel bereitlegen', 'Haarnadeln auffüllen'], ['Pinsel reinigen', 'Bürsten reinigen', 'Koffer neu packen']],
    eigen: [['Platz vorbereiten', 'Werkzeug bereitlegen', 'Kasse prüfen'], ['Werkzeug reinigen', 'Platz abwischen', 'Müll rausbringen']]
  };
  /* Nur Vorschläge zum Antippen. Wie viel da ist, weiß nur der Laden. */
  const VORRAT = {
    lashes: ['Wimpernkleber', 'Gelpads', 'Primer', 'Remover', 'Bürstchen', 'Wimpern C 0,07', 'Tape'],
    nails: ['Aufbaugel', 'Top Coat', 'Base Coat', 'Feilen', 'Cleaner', 'Zelletten', 'Nagelöl'],
    haare: ['Alufolie', 'Entwickler 6 %', 'Blondierung', 'Handschuhe', 'Shampoo', 'Haarspray', 'Färbepinsel'],
    kosmetik: ['Ampullen', 'Masken', 'Reinigungsmilch', 'Wattepads', 'Handschuhe', 'Peeling', 'Spatel'],
    makeup: ['Foundation', 'Puder', 'Wimpern', 'Wimpernkleber', 'Schwämmchen', 'Wattestäbchen', 'Abschminktücher'],
    waxing: ['Warmwachs', 'Vliesstreifen', 'Holzspatel', 'Pflegeöl', 'Handschuhe', 'Puder', 'Papierrolle'],
    massage: ['Massageöl', 'Handtücher', 'Laken', 'Duftöl', 'Teelichter', 'Papierrolle', 'Desinfektion'],
    fuss: ['Fußbad', 'Fußcreme', 'Hornhautfeilen', 'Schleifkappen', 'Handschuhe', 'Nagellack', 'Zehenspreizer'],
    pmu: ['Pigmente', 'Nadelmodule', 'Kühlpads', 'Pflegecreme', 'Handschuhe', 'Vorzeichenstifte', 'Wattepads'],
    braut: ['Fixierspray', 'Haarspray', 'Haarnadeln', 'Wimpern', 'Schwämmchen', 'Haarklammern', 'Haarbänder'],
    eigen: ['Pflegecreme', 'Desinfektion', 'Handtücher', 'Papierrolle', 'Handschuhe', 'Wattepads', 'Müllbeutel']
  };
  /* Eigene Angaben: Was sich der Laden zu einer Behandlung zusätzlich merkt. Name und Auswahl, ohne Auswahl schreibt man hinein. Die ersten sind gleich dabei, ANGABEN sind Vorschläge zum Antippen. */
  const FELDER = {
    lashes: [['Kleber', ['Normal', 'Sensitiv', 'Schnell']]], nails: [['System', ['Gel', 'Acryl', 'Polygel', 'Gellack']]], haare: [['Kopfhaut', ['Normal', 'Trocken', 'Fettig', 'Empfindlich']]], kosmetik: [['Gerät', ['Ohne', 'Ultraschall', 'Microneedling', 'Aqua']]],
    makeup: [['Anlass', ['Alltag', 'Abend', 'Hochzeit', 'Fotos']], ['Foundation', []]], waxing: [['Wachs', ['Warmwachs', 'Streifen', 'Zuckerpaste']], ['Stellen', []]], massage: [['Druck', ['Sanft', 'Mittel', 'Fest']], ['Verspannt', ['Nacken', 'Schultern', 'Rücken', 'Beine']]], fuss: [['Hornhaut', ['Wenig', 'Mittel', 'Viel']], ['Nägel', ['Normal', 'Dick', 'Eingewachsen']]],
    pmu: [['Technik', ['Härchen', 'Schattiert', 'Kombiniert']], ['Pigment', []]], braut: [['Stil', ['Natürlich', 'Romantisch', 'Glamourös']], ['Hochzeit am', []]], eigen: [['Womit', []]]
  };
  const TEST = ['Allergietest', ['Gemacht', 'Nicht nötig']], ANGABEN = {
    lashes: [TEST, ['Haltbarkeit', ['2 Wochen', '3 Wochen', '4 Wochen']], ['Naturwimpern', ['Kräftig', 'Fein', 'Lückenhaft']]], nails: [['Naturnagel', ['Fest', 'Weich', 'Brüchig']], ['Verlängert mit', ['Ohne', 'Schablone', 'Tips']], ['Nagelhaut', ['Normal', 'Trocken', 'Empfindlich']]],
    haare: [['Haardicke', ['Fein', 'Normal', 'Dick']], ['Graue Haare', ['Keine', 'Wenig', 'Viele']], ['Pflege', ['Ohne', 'Haarkur', 'Glanzspülung']]], kosmetik: [TEST, ['Druck', ['Sanft', 'Mittel', 'Fest']], ['Pflege für zu Hause', []]],
    makeup: [['Hautton', ['Hell', 'Mittel', 'Dunkel']], ['Wimpern', ['Ohne', 'Band', 'Einzeln']], ['Lippenstift', []]], waxing: [TEST, ['Haut danach', ['Ruhig', 'Gerötet']], ['Haarlänge', ['Zu kurz', 'Passend', 'Lang']]], massage: [['Öl', ['Neutral', 'Lavendel', 'Orange']], ['Musik', ['Leise', 'Ohne']]],
    fuss: [['Haut', ['Normal', 'Trocken', 'Rissig']], ['Lack', []]], pmu: [TEST, ['Einverständnis', ['Unterschrieben', 'Fehlt noch']], ['Hauttyp', ['Trocken', 'Normal', 'Fettig']]], braut: [['Schleier', ['Ja', 'Nein']], ['Ort', ['Im Laden', 'Bei ihr']], ['Haarschmuck', []]], eigen: [TEST, ['Ort', ['Im Laden', 'Bei ihr']], ['Farbe', []]]
  };
  const BEISPIELNAME = { lashes: 'Lash Studio Lena', nails: 'Nagelzimmer Lena', haare: 'Salon Lena', kosmetik: 'Kosmetik Lena', makeup: 'Make-up Lena', waxing: 'Waxing Lena', massage: 'Massage Lena', fuss: 'Fußpflege Lena', pmu: 'Studio Lena', braut: 'Brautstyling Lena', eigen: 'Studio Lena' };
  const zeiten = arten => arten.flatMap(a => ZEITEN[a].map(([name, min], i) => ({ id: `${a}z${i}`, name, min })));
  const felder = arten => arten.flatMap(art => FELDER[art].map(([name, wahl], i) => ({ id: `${art}f${i}`, art, name, wahl: [...wahl] })));
  const aufgaben = arten => { const l = []; arten.forEach(a => AUFGABEN[a].forEach((namen, n) => namen.forEach((name, i) => { if (!l.some(x => x.name === name)) l.push({ id: `${a}a${n}${i}`, name, wann: n ? 'zu' : 'auf' }); }))); return l; };

  /* So sieht der Speicher vor dem ersten Start aus, und so direkt danach */
  const leer = () => ({ v: 2, nr: 1, laden: null, team: [], dienste: [], kundinnen: [], termine: [], buchungen: [], gesichert: '',
    extras: [], zeiten: [], wecker: [], material: [], aufgaben: [], haken: { am: '', ids: [] }, gutscheine: [], stempel: { ziel: 10, was: '10 € geschenkt', seit: BD.heute() }, listen: [], farben: [], werke: [], pausen: [], felder: [] });
  const neuerLaden = (arten, name, sparte = '') => ({ ...leer(), laden: { name: name || 'Mein Laden', arten, sparte: arten.includes('eigen') ? sparte : '', woche: klon(WOCHE), preiseGesehen: false, urlaub: [] }, team: [{ id: 'm1', name: 'Ich', aktiv: true }], dienste: dienste(arten), extras: extras(arten), zeiten: zeiten(arten), aufgaben: aufgaben(arten), felder: felder(arten) });
  /* Ein Laden aus einer älteren Fassung: Was es damals noch nicht gab, kommt dazu. Was da ist, bleibt, wie es ist. */
  const ergaenze = S => { const n = S.laden ? neuerLaden(S.laden.arten, '') : leer(); for (const k of Object.keys(n)) S[k] ??= n[k]; if (S.laden) { S.laden.urlaub ??= []; S.laden.sparte ??= ''; } return S; };
  /* Der Laden bietet jetzt auch diese Art an */
  const dazu = (S, art) => { if (!S.dienste.some(d => d.art === art)) S.dienste.push(...dienste([art])); if (!S.zeiten.some(z => z.id.startsWith(art))) S.zeiten.push(...zeiten([art])); if (!S.felder.some(f => f.art === art)) S.felder.push(...felder([art])); aufgaben([art]).forEach(a => { if (!S.aufgaben.some(b => b.name === a.name)) S.aufgaben.push(a); }); S.extras = [...new Set([...S.extras, ...EXTRAS[art].filter(x => WERKZEUG.includes(x))])]; };

  /* Seitenverhältnis der mitgelieferten Fotos, damit beim Laden nichts springt */
  const FOTOS = { 'auge-natur': '760/676', 'haare-blond': '680/960', 'haare-braut': '680/919', 'haare-karamell': '800/711', 'haare-wellen': '740/731', 'kosmetik-pflege': '680/850', 'lashes-setzen': '800/680', 'nails-bunt': '680/850', 'nails-dunkel': '720/694', 'nails-glitzer': '760/633', 'nails-milky': '720/720', 'nails-nude': '800/450', 'nails-rosa': '800/632', 'nails-rot': '800/688',
    'haare-waschen': '900/949', 'kosmetik-maske': '900/939', 'lashes-nah': '900/951', 'nails-schwarz': '900/951', pinsel: '900/933', 'massage-oel': '900/917', 'fuss-blumen': '900/931', 'makeup-lippen': '900/931', 'waxing-tuch': '900/931', 'pmu-braue': '900/931', 'braut-haar': '900/937' };

  Object.assign(BD, { klon, dienste, leer, neuerLaden, ergaenze, dazu, VORRAT, ANGABEN, BEISPIELNAME, FOTOS });
}
