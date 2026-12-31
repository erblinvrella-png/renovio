'use strict';
/* Misst jede Seite auf kleinem Handy, Handy und Desktop: Nichts ragt heraus, nichts ist zu klein, keine kaputten Werte.
   Start: node --test beautydesk/tests/ansicht.test.js */
const { test, before, after } = require('node:test'), gleich = require('node:assert/strict'), { auf, zu, geraet } = require('./browser.js'), { SEITEN, BLAETTER, messen, abgeschnitten, oeffnen } = require('./messen.js');

before(auf); after(zu);
for (const [breite, thema] of [[360, 'dark'], [390, 'light'], [1300, 'light']]) test(`Alle Seiten und Blätter passen bei ${breite} Pixel Breite`, async () => {
  const g = await geraet({ breite, hoehe: breite < 700 ? 800 : 900, thema }), fehler = [];
  for (const s of SEITEN) { await g.geh(s); await g.p.waitForTimeout(30); [...await g.tu(messen), ...await g.tu(abgeschnitten)].forEach(f => fehler.push(`${s}: ${f}`)); }
  await g.geh('heute');
  for (const b of BLAETTER) { gleich.ok(await g.tu(oeffnen, b), `Blatt ${b[0]} öffnet sich nicht`); [...await g.tu(messen), ...await g.tu(abgeschnitten)].forEach(f => fehler.push(`Blatt ${b[0]}: ${f}`)); }
  gleich.deepEqual([...new Set(fehler)], []); await g.schluss();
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
