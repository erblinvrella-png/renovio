'use strict';
/* Misst jede Seite auf kleinem Handy, Handy und Desktop: Nichts ragt heraus, nichts ist zu klein, keine kaputten Werte.
   Start: node --test beautydesk/tests/ansicht.test.js */
const { test, before, after } = require('node:test'), gleich = require('node:assert/strict'), { auf, zu, geraet } = require('./browser.js');
const SEITEN = ['heute', 'kalender-tag-20270309', 'kalender-woche-20270309', 'kalender-monat-20270309', 'kundinnen', 'kundin-k1', ...['lashes', 'nails', 'haare', 'brows', 'kosmetik'].map(b => 'mapping-k1-' + b), 'galerie', 'finanzen', 'preise', 'assistent', 'nachrichten', 'warteliste', 'gutscheine', 'bewertungen', 'formulare', 'ausfuellen-f1-k1', 'studio', 'buchen', 'team', 'urlaub', 'lager', 'lexikon', 'abo', 'einstellungen', 'admin', 'mehr'];
const BLAETTER = [['neu'], ['ansicht'], ['voll'], ['ausgabe'], ['texte'], ['warte'], ['urlaub'], ['bestellliste'], ['gutschein', { id: 'g2' }], ['bewertung', { id: 'r1' }], ['formular', { id: 'f1' }], ['produkt', { id: 'a1' }], ['bild', { id: 'b1' }], ['paket', { id: 'starter' }], ['ad-studio', { id: 's4' }], ['ad-paket', { id: 'pro' }],
  ['termin', 'ausstehend'], ['termin', 'bestaetigt'], ['termin', 'fertig'], ['kasse', 'bestaetigt'], ['absagen', 'bestaetigt'], ['verschieben', 'bestaetigt'], ['platzfrei', 'abgesagt']];

/* läuft im Browser und meldet, was nicht stimmt */
function messen() {
  const o = [], blatt = document.querySelector('#blatt'), w = blatt.open ? blatt : document.body, W = innerWidth, breite = document.documentElement.scrollWidth;
  const name = e => `${e.tagName.toLowerCase()}.${typeof e.className === 'string' ? e.className.trim().replace(/\s+/g, '.') : ''} „${e.textContent.trim().slice(0, 24)}“`, da = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && +s.opacity > .05; };
  if (breite > W) o.push(`Seite ${breite - W}px zu breit`);
  const i = blatt.open && blatt.querySelector('.b-inhalt'); if (i && i.scrollWidth > i.clientWidth + 1) o.push('Blatt zu breit'); if (i && i.scrollHeight > i.clientHeight + 2 && blatt.offsetHeight < Math.min(innerHeight * .92, 860) - 2) o.push(`Blatt nur ${blatt.offsetHeight}px hoch, obwohl der Inhalt nicht passt`);
  for (const e of w.querySelectorAll('*')) {
    if (blatt.contains(e) !== blatt.open || e.closest('svg, .nur-vorlesen') || !da(e)) continue; const s = getComputedStyle(e);
    if ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(s.fontSize) < 12.99) o.push('Schrift zu klein: ' + name(e));
    if (e.matches('select, textarea, input:not([type=checkbox], [type=radio], [type=range], [type=file], [type=color])') && parseFloat(s.fontSize) < 16) o.push('iPhone vergrößert beim Tippen: ' + (e.name || e.id));
    if (e.matches('[data-akt]') && s.cursor === 'auto') o.push('Auf dem iPhone nicht antippbar: ' + name(e));
    if (!e.matches('button, a[href], summary, td, th, label') || s.display === 'inline') continue;
    const r = e.getBoundingClientRect(), lauf = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);                       // Beschriftung muss im Knopf bleiben
    for (let n; (n = lauf.nextNode());) { const p = n.parentElement; if (!n.textContent.trim() || p.closest('.nur-vorlesen') || !da(p)) continue; let gekuerzt = false; for (let q = p; q !== e; q = q.parentElement) if (getComputedStyle(q).overflowX !== 'visible') gekuerzt = true; if (gekuerzt) continue;
      const t = document.createRange(); t.selectNodeContents(n); if ([...t.getClientRects()].some(c => c.width > 1 && (c.right > r.right + .6 || c.left < r.left - .6))) o.push('Text ragt heraus: ' + name(e)); }
  }
  const kaputt = w.innerText.match(/.{0,20}(NaN|undefined|Infinity|Invalid|\[object).{0,20}/); if (kaputt) o.push('Kaputter Wert: ' + kaputt[0]);
  const ids = [...document.querySelectorAll('[id]')].map(e => e.id), doppelt = ids.filter((x, n) => ids.indexOf(x) !== n); if (doppelt.length) o.push('Doppelte Kennung: ' + doppelt[0]);
  return o;
}

/* läuft im Browser: Hätte ein g oder Ä an dieser Stelle Platz? Gemessen wird mit den höchsten und tiefsten Buchstaben, egal was gerade dasteht. */
function abgeschnitten() {
  const o = new Set(), blatt = document.querySelector('#blatt'), w = blatt.open ? blatt : document.body, stift = document.createElement('canvas').getContext('2d'), maße = {};
  for (const lauf = document.createTreeWalker(w, NodeFilter.SHOW_TEXT), t = document.createRange(); lauf.nextNode();) {
    const n = lauf.currentNode, e = n.parentElement; if (!n.textContent.trim() || blatt.contains(e) !== blatt.open || e.closest('svg, .nur-vorlesen, script, style')) continue;
    const s = getComputedStyle(e), schrift = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`, m = maße[schrift] ||= (stift.font = schrift, stift.measureText('ÄÖÜgjpqyÇ'));
    t.selectNodeContents(n);
    for (const z of t.getClientRects()) for (let q = e; q && q !== document.body; q = q.parentElement) {
      if (q.matches('.b-inhalt')) break; if (!/hidden|clip/.test(getComputedStyle(q).overflowY)) continue; const k = q.getBoundingClientRect(), linie = z.top + m.fontBoundingBoxAscent;
      if (z.width < 1 || k.height < 2 || linie > k.bottom || linie < k.top) break;                                           // ganze Zeile ausgeblendet, das ist Absicht
      if (linie + m.actualBoundingBoxDescent > k.bottom + .5 || linie - m.actualBoundingBoxAscent < k.top - .5) o.add(`Buchstaben abgeschnitten: ${e.tagName.toLowerCase()}.${e.className} „${n.textContent.trim().slice(0, 24)}“`);
    }
  }
  return [...o];
}

before(auf); after(zu);
for (const [breite, thema] of [[360, 'dark'], [390, 'light'], [1300, 'light']]) test(`Alle Seiten und Blätter passen bei ${breite} Pixel Breite`, async () => {
  const g = await geraet({ breite, hoehe: breite < 700 ? 800 : 900, thema }), fehler = [];
  for (const s of SEITEN) { await g.geh(s); await g.p.waitForTimeout(30); [...await g.tu(messen), ...await g.tu(abgeschnitten)].forEach(f => fehler.push(`${s}: ${f}`)); }
  await g.geh('heute');
  for (const [n, d = {}] of BLAETTER) {
    await g.tu(([n, d]) => { const S = BD.S, t = typeof d === 'string' && S.termine.filter(x => x.status === d && (n !== 'absagen' || x.anzahlung?.am)).sort(BD.logik.nachZeit).at(-1); BD.blattZu(true); BD.blatt(n, t ? { id: t.id } : d); }, [n, d]);
    gleich.ok(await g.tu(() => document.querySelector('#blatt').open), `Blatt ${n} öffnet sich nicht`); [...await g.tu(messen), ...await g.tu(abgeschnitten)].forEach(f => fehler.push(`Blatt ${n}: ${f}`));
  }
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
