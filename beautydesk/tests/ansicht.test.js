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
  const i = blatt.open && blatt.querySelector('.b-inhalt'); if (i && i.scrollWidth > i.clientWidth + 1) o.push('Blatt zu breit');
  for (const e of w.querySelectorAll('*')) {
    if (blatt.contains(e) !== blatt.open || e.closest('svg, .nur-vorlesen') || !da(e)) continue; const s = getComputedStyle(e);
    if ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(s.fontSize) < 12.99) o.push('Schrift zu klein: ' + name(e));
    if (!e.matches('button, a[href], summary, td, th, label') || s.display === 'inline') continue;
    const r = e.getBoundingClientRect(), lauf = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);                       // Beschriftung muss im Knopf bleiben
    for (let n; (n = lauf.nextNode());) { const p = n.parentElement; if (!n.textContent.trim() || p.closest('.nur-vorlesen') || !da(p)) continue; let gekuerzt = false; for (let q = p; q !== e; q = q.parentElement) if (getComputedStyle(q).overflowX !== 'visible') gekuerzt = true; if (gekuerzt) continue;
      const t = document.createRange(); t.selectNodeContents(n); if ([...t.getClientRects()].some(c => c.width > 1 && (c.right > r.right + .6 || c.left < r.left - .6))) o.push('Text ragt heraus: ' + name(e)); }
  }
  const kaputt = w.innerText.match(/.{0,20}(NaN|undefined|Infinity|Invalid|\[object).{0,20}/); if (kaputt) o.push('Kaputter Wert: ' + kaputt[0]);
  const ids = [...document.querySelectorAll('[id]')].map(e => e.id), doppelt = ids.filter((x, n) => ids.indexOf(x) !== n); if (doppelt.length) o.push('Doppelte Kennung: ' + doppelt[0]);
  return o;
}

before(auf); after(zu);
for (const [breite, thema] of [[360, 'dark'], [390, 'light'], [1300, 'light']]) test(`Alle Seiten und Blätter passen bei ${breite} Pixel Breite`, async () => {
  const g = await geraet({ breite, hoehe: breite < 700 ? 800 : 900, thema }), fehler = [];
  for (const s of SEITEN) { await g.geh(s); await g.p.waitForTimeout(30); (await g.tu(messen)).forEach(f => fehler.push(`${s}: ${f}`)); }
  await g.geh('heute');
  for (const [n, d = {}] of BLAETTER) {
    await g.tu(([n, d]) => { const S = BD.S, t = typeof d === 'string' && S.termine.filter(x => x.status === d && (n !== 'absagen' || x.anzahlung?.am)).sort(BD.logik.nachZeit).at(-1); BD.blattZu(true); BD.blatt(n, t ? { id: t.id } : d); }, [n, d]);
    gleich.ok(await g.tu(() => document.querySelector('#blatt').open), `Blatt ${n} öffnet sich nicht`); (await g.tu(messen)).forEach(f => fehler.push(`Blatt ${n}: ${f}`));
  }
  gleich.deepEqual([...new Set(fehler)], []); await g.schluss();
});

test('Der gewählte Bereich ist in jeder Wischreihe zu sehen', async () => {
  const g = await geraet({ breite: 360 }); await g.geh('lexikon'); await g.tipp('.filter button:last-child');
  const [l, r] = await g.tu(() => { const b = document.querySelector('.filter [aria-pressed=true]').getBoundingClientRect(); return [b.left, b.right]; }); gleich.ok(l >= 0 && r <= 360, `Knopf liegt bei ${l} bis ${r}`); await g.schluss();
});
