'use strict';
/* Misst jede Seite und jedes Blatt auf kleinem Handy, Handy und Desktop: Nichts ragt heraus, nichts ist zu klein, keine kaputten Werte.
   Dasselbe mit sehr langen Namen, mit einem neuen, leeren Studio und mit Rändern, die das Gerät verdeckt.
   Start: node --test beautydesk/tests/ansicht.test.js */
const { describe, test, before, after } = require('node:test'), gleich = require('node:assert/strict'), { auf, zu, geraet } = require('./browser.js'), { ANSICHTEN, LEER, messen, abgeschnitten, verdeckt, vorbereiten, langeNamen, mitzaehlen, fehlende } = require('./messen.js');

const pruefe = async (g, ansichten) => {
  const fehler = []; await g.tu(vorbereiten);
  for (const [name, adresse, aktion] of ansichten) {
    await g.tu(() => BD.blattZu(true)); await g.geh(adresse); if (aktion) await g.tu(aktion); await g.p.waitForTimeout(25); gleich.equal(await g.tu(() => document.querySelector('#blatt').open), name.startsWith('b-'), `${name}: Blatt offen?`);
    [...await g.tu(messen), ...await g.tu(abgeschnitten), ...await g.tu(verdeckt)].forEach(f => fehler.push(`${name}: ${f}`));
  }
  gleich.deepEqual([...new Set(fehler)], []);
};

describe('Layout', { concurrency: 4 }, () => {
  before(auf); after(zu);
  for (const [breite, thema] of [[360, 'dark'], [390, 'light'], [1300, 'light']]) test(`Alle Seiten und Blätter passen bei ${breite} Pixel Breite`, async () => {
    const g = await geraet({ breite, hoehe: breite < 700 ? 800 : 900, thema }); await g.tu(mitzaehlen); await pruefe(g, ANSICHTEN); gleich.deepEqual(await g.tu(fehlende), [], 'jede Seite und jedes Blatt war an der Reihe'); await g.schluss();
  });

  for (const breite of [360, 1300]) test(`Auch lange Namen und hohe Preise passen bei ${breite} Pixel Breite`, async () => { const g = await geraet({ breite, hoehe: breite < 700 ? 800 : 900 }); await g.tu(langeNamen); await pruefe(g, ANSICHTEN); await g.schluss(); });

  for (const breite of [360, 1300]) test(`Auch ein neues, leeres Studio passt bei ${breite} Pixel Breite`, async () => {
    const g = await geraet({ breite, hoehe: breite < 700 ? 800 : 900 }); await g.geh('einstellungen'); await g.tipp('[data-akt=eigenes]'); await g.fuell('#f-name', 'Haarwerk und Wimpernliebe Oberschöneweide'); await g.fuell('#f-inhaberin', 'Annegret Schmidt-Überlinger'); await g.tipp('.chip:has(input[value=haare])'); await g.tipp('button[form=ef]'); await g.meldung(/Willkommen/); await g.ruhe();
    gleich.deepEqual(await g.tu(() => [BD.S.kundinnen.length, BD.S.termine.length]), [0, 0]); await pruefe(g, LEER); await g.schluss();
  });

  for (const [was, breite, hoehe, raender] of [['iPhone mit Dynamic Island', 393, 852, [59, 34, 0]], ['in einer App mit eigener Leiste oben', 390, 844, [103, 34, 0]], ['iPhone quer', 852, 393, [0, 21, 59]], ['großes iPhone quer', 932, 430, [0, 21, 62]]]) test(`Nichts liegt unter verdeckten Rändern: ${was}`, async () => {
    const g = await geraet({ breite, hoehe, raender }); gleich.deepEqual(await g.tu(() => { const e = document.body.appendChild(document.createElement('i')); e.style.cssText = 'position: fixed; top: env(safe-area-inset-top); bottom: env(safe-area-inset-bottom); left: env(safe-area-inset-left)'; const r = e.getBoundingClientRect(); e.remove(); return [r.top, innerHeight - r.bottom, r.left]; }), raender, 'die Ränder wirken'); await pruefe(g, ANSICHTEN); await g.schluss();
  });

  /* Die Farbfunktion light-dark() gibt es erst ab iOS 17.5. Hier bekommt der Browser einen Namen, den er nicht kennt, so wie ein älteres iPhone. */
  test('Auf älteren iPhones stimmen alle Farben, hell und dunkel', async () => {
    const alt = p => p.route(/\.(css|js)$/, async r => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()).replaceAll('light-dark', 'nicht-da') }); });
    const farben = g => g.tu(() => { const namen = new Set(), o = {}, d = document.body.appendChild(document.createElement('i')); for (const b of document.styleSheets) for (const r of b.cssRules) if (r.selectorText?.startsWith(':root')) for (const n of r.style) if (/(light-dark|nicht-da)\(/.test(r.style.getPropertyValue(n))) namen.add(n); for (const n of namen) { d.style.cssText = `background-color: var(${n})`; o[n] = getComputedStyle(d).backgroundColor; } d.remove(); return o; });
    for (const thema of ['light', 'dark']) {
      const neu = await geraet({ thema }), g = await geraet({ thema, vorher: alt }); gleich.equal(await g.tu(() => CSS.supports('color', 'nicht-da(#000, #fff)')), false);
      for (const farbe of ['cherry', 'salbei', 'noir']) for (const fest of ['', 'light', 'dark']) {
        for (const x of [neu, g]) await x.tu(([f, t]) => { BD.S.studio.farbe = f; BD.S.darstellung = t; BD.zeige(); }, [farbe, fest]);
        const soll = await farben(neu); gleich.ok(Object.keys(soll).length > 20); gleich.ok(!Object.values(soll).includes('rgba(0, 0, 0, 0)')); gleich.deepEqual(await farben(g), soll, `${farbe}, Gerät ${thema}, Einstellung ${fest || 'wie am Gerät'}`);
      }
      await neu.schluss(); await g.schluss();
    }
  });

  test('Der gewählte Bereich ist in jeder Wischreihe zu sehen', async () => {
    const g = await geraet({ breite: 360 }); await g.geh('lexikon'); await g.tipp('.filter button:last-child');
    const [l, r] = await g.tu(() => { const b = document.querySelector('.filter [aria-pressed=true]').getBoundingClientRect(); return [b.left, b.right]; }); gleich.ok(l >= 0 && r <= 360, `Knopf liegt bei ${l} bis ${r}`); await g.schluss();
  });
});
