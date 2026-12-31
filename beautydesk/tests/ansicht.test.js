'use strict';
/* Misst jede Seite und jedes Blatt auf kleinem Handy, Handy und Desktop: Nichts ragt heraus, nichts ist zu klein, nichts liegt unter dem festen Knopf, keine kaputten Werte.
   Dasselbe mit sehr langen Namen, mit einem neuen, leeren Laden und mit Rändern, die das Gerät verdeckt.
   Start: node --test beautydesk/tests/ansicht.test.js */
const { describe, test, before, after } = require('node:test'), gleich = require('node:assert/strict'), { auf, zu, geraet } = require('./browser.js'), { ANSICHTEN, LEER, START, messen, abgeschnitten, verdeckt, vorbereiten, langeNamen, mitzaehlen, fehlende } = require('./messen.js');

const pruefe = async (g, ansichten) => {
  const fehler = []; await g.tu(vorbereiten);
  for (const [name, adresse, aktion] of ansichten) {
    await g.tu(() => BD.blattZu(true)); if (adresse !== 'start') await g.geh(adresse); if (aktion) await g.tu(aktion); await g.p.waitForTimeout(25); gleich.equal(await g.tu(() => document.querySelector('#blatt').open), name.startsWith('b-'), `${name}: Blatt offen?`);
    [...await g.tu(messen), ...await g.tu(abgeschnitten), ...await g.tu(verdeckt)].forEach(f => fehler.push(`${name}: ${f}`));
  }
  gleich.deepEqual([...new Set(fehler)], []);
};
const ALLE = ['kosmetik', 'nails', 'lashes', 'haare'], art = n => [ALLE[n % 4]];

describe('Layout', { concurrency: 4 }, () => {
  before(auf); after(zu);
  for (const [i, [breite, hoehe, thema]] of [[320, 568, 'dark'], [360, 800, 'light'], [390, 844, 'dark'], [820, 1100, 'light'], [1300, 900, 'dark']].entries()) test(`Alle Seiten und Blätter passen bei ${breite} Pixel Breite`, async () => {
    const g = await geraet({ breite, hoehe, thema, arten: art(i), beispiele: true }); if (!i) await g.tu(mitzaehlen); await pruefe(g, ANSICHTEN); if (!i) gleich.deepEqual((await g.tu(fehlende)), ['Seite start'], 'jede Seite und jedes Blatt war an der Reihe'); await g.schluss();
  });

  for (const [breite, arten] of [[320, ['haare', 'lashes', 'nails', 'kosmetik']], [390, ['nails', 'haare']], [1300, ALLE]]) test(`Auch lange Namen, hohe Preise und drei Personen passen bei ${breite} Pixel Breite`, async () => { const g = await geraet({ breite, hoehe: breite < 700 ? 800 : 900, arten, beispiele: true }); await g.tu(langeNamen); await pruefe(g, ANSICHTEN); await g.schluss(); });

  for (const breite of [320, 1300]) test(`Auch der erste Start und ein leerer Laden passen bei ${breite} Pixel Breite`, async () => {
    const g = await geraet({ breite, hoehe: breite < 700 ? 640 : 900, arten: [], thema: 'dark' }); await g.auf('start'); await pruefe(g, START); await g.fuell('#st-name', 'Haarwerk und Wimpernliebe Oberschöneweide'); await g.tipp('form [type=submit]'); await g.auf('termine'); gleich.deepEqual(await g.tu(() => [BD.S.kundinnen.length, BD.S.termine.length, BD.S.laden.arten.length]), [0, 0, 4]); await pruefe(g, LEER); await g.schluss();
  });

  for (const [i, [was, breite, hoehe, raender]] of [['iPhone mit Dynamic Island', 393, 852, [59, 34, 0]], ['in einer App mit eigener Leiste oben', 390, 844, [103, 34, 0]], ['iPhone quer', 852, 393, [0, 21, 59]], ['großes iPhone quer', 932, 430, [0, 21, 62]]].entries()) test(`Nichts liegt unter verdeckten Rändern: ${was}`, async () => {
    const g = await geraet({ breite, hoehe, raender, arten: art(i), beispiele: true }); gleich.deepEqual(await g.tu(() => { const e = document.body.appendChild(document.createElement('i')); e.style.cssText = 'position: fixed; top: env(safe-area-inset-top); bottom: env(safe-area-inset-bottom); left: env(safe-area-inset-left)'; const r = e.getBoundingClientRect(); e.remove(); return [r.top, innerHeight - r.bottom, r.left]; }), raender, 'die Ränder wirken'); await pruefe(g, ANSICHTEN); await g.schluss();
  });

  /* Die Farbfunktion light-dark() gibt es erst ab iOS 17.5. Hier bekommt der Browser einen Namen, den er nicht kennt, so wie ein älteres iPhone. */
  test('Auf älteren iPhones stimmen alle Farben, hell und dunkel', async () => {
    const alt = p => p.route(/\.(css|js)$/, async r => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()).replaceAll('light-dark', 'nicht-da') }); });
    const farben = g => g.tu(() => { const namen = new Set(), o = {}, d = document.body.appendChild(document.createElement('i')); for (const b of document.styleSheets) for (const r of b.cssRules) if (r.selectorText?.startsWith(':root')) for (const n of r.style) if (/(light-dark|nicht-da)\(/.test(r.style.getPropertyValue(n))) namen.add(n); for (const n of namen) { d.style.cssText = `background-color: var(${n})`; o[n] = getComputedStyle(d).backgroundColor; } d.remove(); return o; });
    for (const thema of ['light', 'dark']) {
      const neu = await geraet({ thema }), g = await geraet({ thema, vorher: alt }); gleich.equal(await g.tu(() => CSS.supports('color', 'nicht-da(#000, #fff)')), false);
      for (const a of ALLE) for (const fest of ['', 'light', 'dark']) {
        for (const x of [neu, g]) await x.tu(([a, t]) => { BD.S.laden.arten = [a]; if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; BD.zeige(); }, [a, fest]);
        const soll = await farben(neu); gleich.ok(Object.keys(soll).length > 15); gleich.ok(!Object.values(soll).includes('rgba(0, 0, 0, 0)')); gleich.deepEqual(await farben(g), soll, `${a}, Gerät ${thema}, Vorgabe ${fest || 'wie am Gerät'}`);
      }
      await neu.schluss(); await g.schluss();
    }
  });

  test('Text ist überall gut lesbar, hell und dunkel', async () => {
    for (const thema of ['light', 'dark']) for (const a of ALLE) {
      const g = await geraet({ thema, arten: [a], beispiele: true }), fehler = await g.tu(async liste => {
        const zahl = c => { const s = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); s.fillStyle = c; s.fillRect(0, 0, 1, 1); return [...s.getImageData(0, 0, 1, 1).data]; }, hell = c => c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), o = new Set(), blatt = document.querySelector('#blatt');
        document.head.appendChild(document.createElement('style')).textContent = '*, *::before, *::after, ::backdrop { animation: none !important; transition: none !important; }';
        for (const [name, adresse, aktion] of liste) {
          BD.blattZu(true); BD.gehe(adresse); await new Promise(ok => setTimeout(ok, 15)); if (aktion) { (0, eval)(aktion); await new Promise(ok => setTimeout(ok, 15)); } const w = blatt.open ? blatt : document.body;
          for (const lauf = document.createTreeWalker(w, NodeFilter.SHOW_TEXT); lauf.nextNode();) { const e = lauf.currentNode.parentElement; if (!lauf.currentNode.textContent.trim() || blatt.contains(e) !== blatt.open || e.closest('svg, .nur-vorlesen, script, style, .v-oben, .vergleich, .bogen, .foto-platz:has(img), .fotos, .toastet')) continue; const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.width < 2 || s.visibility === 'hidden' || +s.opacity < .05) continue;
            let grund = null, bild = false; for (let q = e; q; q = q.parentElement) { const b = getComputedStyle(q); if (b.backgroundImage !== 'none') bild = true; const c = zahl(b.backgroundColor); if (c[3] > 250) { grund = c; break; } if (c[3] > 5) { bild = true; } } if (!grund || bild) continue;
            const [x, y] = [hell(zahl(s.color)), hell(grund)].sort((a, b) => b - a), k = (x + .05) / (y + .05), gross = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && +s.fontWeight >= 700); if (k < (gross ? 3 : 4.5) - .02 && !e.closest('[aria-pressed]:not([aria-pressed=true]).zu')) o.add(`${name}: ${k.toFixed(2)} ${e.tagName.toLowerCase()}.${e.className} „${lauf.currentNode.textContent.trim().slice(0, 20)}“`); }
        } return [...o];
      }, ANSICHTEN); gleich.deepEqual(fehler, [], `${a} ${thema}`); await g.schluss();
    }
  });

  test('Der gewählte Knopf ist in jeder Wischreihe zu sehen', async () => {
    const g = await geraet({ breite: 320, beispiele: true }), lage = wo => g.tu(x => { const b = document.querySelector(x).getBoundingClientRect(); return [b.left, b.right]; }, wo), drin = async wo => { const [l, r] = await lage(wo); gleich.ok(l >= 0 && r <= 320, `${wo} liegt bei ${l} bis ${r}`); };
    await g.geh('geld'); await drin('.monate [aria-pressed=true]'); await g.geh('termine'); await g.tipp('.termin'); await g.tipp('#blatt [data-akt=termin-neu]'); await drin('#blatt .wisch [aria-pressed=true]'); await g.tu(() => BD.blattZu(true)); await g.tipp('.termin'); await g.tipp('[data-akt=karte]'); await g.tu(() => { const e = document.querySelector('#blatt input[name=muster][value=marmor]'); e.checked = true; e.dispatchEvent(new Event('change', { bubbles: true })); }); await drin('#blatt label:has(input[name=muster]:checked)'); await g.schluss();
  });
});
