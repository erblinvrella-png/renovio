'use strict';
/* BeautyDesk – Startwerte: übliche Behandlungen je Laden-Art, damit die Preisliste nicht leer ist. */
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

  /* So sieht der Speicher vor dem ersten Start aus, und so direkt danach */
  const leer = () => ({ v: 2, nr: 1, laden: null, team: [], dienste: [], kundinnen: [], termine: [], buchungen: [], gesichert: '' });
  const neuerLaden = (arten, name) => ({ ...leer(), laden: { name: name || 'Mein Laden', arten, woche: klon(WOCHE), preiseGesehen: false }, team: [{ id: 'm1', name: 'Ich', aktiv: true }], dienste: dienste(arten) });

  /* Seitenverhältnis der mitgelieferten Fotos, damit beim Laden nichts springt */
  const FOTOS = { 'auge-natur': '760/676', 'haare-blond': '680/960', 'haare-braut': '680/919', 'haare-karamell': '800/711', 'haare-wellen': '740/731', 'kosmetik-pflege': '680/850', 'lashes-setzen': '800/680', 'nails-bunt': '680/850', 'nails-dunkel': '720/694', 'nails-glitzer': '760/633', 'nails-milky': '720/720', 'nails-nude': '800/450', 'nails-rosa': '800/632', 'nails-rot': '800/688',
    'haare-waschen': '900/949', 'kosmetik-maske': '900/939', 'lashes-nah': '900/951', 'nails-schwarz': '900/951', pinsel: '900/933' };

  Object.assign(BD, { klon, dienste, leer, neuerLaden, FOTOS });
}
