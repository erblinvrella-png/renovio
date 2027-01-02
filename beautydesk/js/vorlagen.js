'use strict';
/* BeautyDesk – Startwerte je Laden-Art: übliche Behandlungen, Extras, Zeiten für den Timer und die Checkliste. So ist am ersten Tag nichts leer. */
{
  /* Name, Dauer in Minuten, Preis in Euro */
  const PREISE = {
    lashes: [['Einzeltechnik, neues Set', 120, 95], ['Volumen, neues Set', 150, 125], ['Wimpern auffüllen', 75, 62], ['Wimpernlifting', 60, 58], ['Wimpern entfernen', 30, 20], ['Augenbrauen zupfen und färben', 30, 26]],
    nails: [['Neue Nägel mit Gel', 120, 68], ['Auffüllen mit Gel', 90, 49], ['Maniküre mit Gellack', 60, 39], ['Maniküre', 45, 29], ['Pediküre', 60, 45], ['Nagel reparieren', 15, 6]],
    haare: [['Waschen, Schneiden, Föhnen', 60, 54], ['Schneiden', 30, 34], ['Föhnen und Styling', 45, 32], ['Ansatz färben', 75, 62], ['Strähnen', 120, 98], ['Balayage', 180, 189], ['Hochsteckfrisur', 75, 78]],
    kosmetik: [['Gesichtsbehandlung', 75, 72], ['Aqua Facial', 60, 89], ['Fruchtsäurepeeling', 45, 69], ['Gesichtsmassage', 30, 39], ['Augenbrauen zupfen und färben', 30, 26]]
  };
  const WOCHE = [null, ...Array(5).fill(['09:00', '18:00']), ['09:00', '14:00']];      // Sonntag zuerst
  const klon = x => JSON.parse(JSON.stringify(x));
  const dienste = arten => arten.flatMap(art => PREISE[art].map(([name, dauer, preis], i) => ({ id: art + i, art, name, dauer, preis })));

  /* Die vier Extras, die zu einer Art am besten passen. Alle anderen lassen sich unter „Mehr“ dazunehmen. */
  const EXTRAS = { lashes: ['timer', 'material', 'checkliste', 'galerie'], nails: ['farben', 'material', 'galerie', 'stempel'], haare: ['timer', 'mischen', 'material', 'gutscheine'], kosmetik: ['timer', 'material', 'checkliste', 'gutscheine'] };
  const WERKZEUG = ['timer', 'farben', 'mischen'], extras = arten => [...new Set([...EXTRAS[arten[0]], ...arten.slice(1).flatMap(a => EXTRAS[a].filter(x => WERKZEUG.includes(x)))])];
  /* Name und Minuten. Es gilt immer, was auf der Packung steht, das sagt auch die Seite. */
  const ZEITEN = { lashes: [['Lifting', 10], ['Fixieren', 8], ['Wimpernfarbe', 10]], nails: [['Ablösen', 15], ['Fußbad', 10], ['Nagelöl', 5]], haare: [['Farbe', 35], ['Blondierung', 45], ['Tönung', 20], ['Haarkur', 10]], kosmetik: [['Maske', 15], ['Peeling', 5], ['Ampulle', 10]] };
  /* Vor dem Öffnen und nach Feierabend */
  const AUFGABEN = {
    lashes: [['Liege frisch beziehen', 'Pinzetten bereitlegen', 'Kleber prüfen'], ['Pinzetten desinfizieren', 'Liege abwischen', 'Müll rausbringen']],
    nails: [['Tisch abwischen', 'Feilen und Bits bereitlegen', 'Lampe prüfen'], ['Bits desinfizieren', 'Absaugung leeren', 'Müll rausbringen']],
    haare: [['Handtücher auffüllen', 'Kämme und Scheren bereitlegen', 'Kasse prüfen'], ['Haare wegfegen', 'Kämme und Bürsten reinigen', 'Handtücher waschen', 'Müll rausbringen']],
    kosmetik: [['Liege frisch beziehen', 'Bedampfer mit Wasser füllen', 'Handtücher wärmen'], ['Instrumente desinfizieren', 'Liege abwischen', 'Handtücher waschen', 'Müll rausbringen']]
  };
  /* Nur Vorschläge zum Antippen. Wie viel da ist, weiß nur der Laden. */
  const VORRAT = {
    lashes: ['Wimpernkleber', 'Gelpads', 'Primer', 'Remover', 'Bürstchen', 'Wimpern C 0,07', 'Tape'],
    nails: ['Aufbaugel', 'Top Coat', 'Base Coat', 'Feilen', 'Cleaner', 'Zelletten', 'Nagelöl'],
    haare: ['Alufolie', 'Entwickler 6 %', 'Blondierung', 'Handschuhe', 'Shampoo', 'Haarspray', 'Färbepinsel'],
    kosmetik: ['Ampullen', 'Masken', 'Reinigungsmilch', 'Wattepads', 'Handschuhe', 'Peeling', 'Spatel']
  };
  const zeiten = arten => arten.flatMap(a => ZEITEN[a].map(([name, min], i) => ({ id: `${a}z${i}`, name, min })));
  const aufgaben = arten => { const l = []; arten.forEach(a => AUFGABEN[a].forEach((namen, n) => namen.forEach((name, i) => { if (!l.some(x => x.name === name)) l.push({ id: `${a}a${n}${i}`, name, wann: n ? 'zu' : 'auf' }); }))); return l; };

  /* So sieht der Speicher vor dem ersten Start aus, und so direkt danach */
  const leer = () => ({ v: 2, nr: 1, laden: null, team: [], dienste: [], kundinnen: [], termine: [], buchungen: [], gesichert: '',
    extras: [], zeiten: [], wecker: [], material: [], aufgaben: [], haken: { am: '', ids: [] }, gutscheine: [], stempel: { ziel: 10, was: '10 € geschenkt', seit: BD.heute() }, listen: [], farben: [], werke: [], pausen: [], felder: [] });
  const neuerLaden = (arten, name) => ({ ...leer(), laden: { name: name || 'Mein Laden', arten, woche: klon(WOCHE), preiseGesehen: false, urlaub: [] }, team: [{ id: 'm1', name: 'Ich', aktiv: true }], dienste: dienste(arten), extras: extras(arten), zeiten: zeiten(arten), aufgaben: aufgaben(arten) });
  /* Ein Laden aus einer älteren Fassung: Was es damals noch nicht gab, kommt dazu. Was da ist, bleibt, wie es ist. */
  const ergaenze = S => { const n = S.laden ? neuerLaden(S.laden.arten, '') : leer(); for (const k of Object.keys(n)) S[k] ??= n[k]; if (S.laden) S.laden.urlaub ??= []; return S; };
  /* Der Laden bietet jetzt auch diese Art an */
  const dazu = (S, art) => { if (!S.dienste.some(d => d.art === art)) S.dienste.push(...dienste([art])); if (!S.zeiten.some(z => z.id.startsWith(art))) S.zeiten.push(...zeiten([art])); aufgaben([art]).forEach(a => { if (!S.aufgaben.some(b => b.name === a.name)) S.aufgaben.push(a); }); S.extras = [...new Set([...S.extras, ...EXTRAS[art].filter(x => WERKZEUG.includes(x))])]; };

  /* Seitenverhältnis der mitgelieferten Fotos, damit beim Laden nichts springt */
  const FOTOS = { 'auge-natur': '760/676', 'haare-blond': '680/960', 'haare-braut': '680/919', 'haare-karamell': '800/711', 'haare-wellen': '740/731', 'kosmetik-pflege': '680/850', 'lashes-setzen': '800/680', 'nails-bunt': '680/850', 'nails-dunkel': '720/694', 'nails-glitzer': '760/633', 'nails-milky': '720/720', 'nails-nude': '800/450', 'nails-rosa': '800/632', 'nails-rot': '800/688',
    'haare-waschen': '900/949', 'kosmetik-maske': '900/939', 'lashes-nah': '900/951', 'nails-schwarz': '900/951', pinsel: '900/933' };

  Object.assign(BD, { klon, dienste, leer, neuerLaden, ergaenze, dazu, VORRAT, FOTOS });
}
