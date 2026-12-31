'use strict';
/* Was gemessen wird, gemeinsam für ansicht.test.js (Chromium) und safari.test.js (WebKit) */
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
    if (e.matches('textarea') && e.scrollHeight > e.clientHeight + 1) o.push('Text verdeckt: ' + (e.name || e.id));
    if (e.matches('[data-akt]') && s.cursor === 'auto') o.push('Auf dem iPhone nicht antippbar: ' + name(e));
    if (!e.matches('button, a[href], summary, td, th, label') || s.display === 'inline') continue;
    const r = e.getBoundingClientRect(), lauf = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);                       // Beschriftung muss im Knopf bleiben
    for (let n; (n = lauf.nextNode());) { const p = n.parentElement; if (!n.textContent.trim() || p.closest('.nur-vorlesen') || !da(p)) continue; let gekuerzt = false; for (let q = p; q !== e; q = q.parentElement) if (getComputedStyle(q).overflowX !== 'visible') gekuerzt = true; if (gekuerzt) continue;
      const t = document.createRange(); t.selectNodeContents(n); if ([...t.getClientRects()].some(c => c.width > 1 && (c.right > r.right + .6 || c.left < r.left - .6))) o.push('Text ragt heraus: ' + name(e)); }
  }
  /* Texte nebeneinander dürfen sich nicht überdecken */
  const texte = e => { const l = [], t = document.createRange(); for (const x = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); x.nextNode();) { const n = x.currentNode, p = n.parentElement; if (!n.textContent.trim() || p.closest('svg, .nur-vorlesen') || !da(p)) continue; t.selectNodeContents(n); l.push(...t.getClientRects()); } return l; };
  for (const e of w.querySelectorAll('*')) if (blatt.contains(e) === blatt.open && e.children.length > 1 && /flex|grid/.test(getComputedStyle(e).display)) { const k = [...e.children].map(texte); k.slice(1).forEach((b, i) => { if (b.some(y => k[i].some(x => Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 5))) o.push(`Texte überlappen: ${name(e.children[i])} und ${name(e.children[i + 1])}`); }); }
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

/* läuft im Browser: öffnet ein Blatt, bei Terminen den letzten mit diesem Stand */
function oeffnen([n, d]) { const S = BD.S, t = typeof d === 'string' && S.termine.filter(x => x.status === d && (n !== 'absagen' || x.anzahlung?.am)).sort(BD.logik.nachZeit).at(-1); BD.blattZu(true); BD.blatt(n, t ? { id: t.id } : d || {}); return document.querySelector('#blatt').open; }

module.exports = { SEITEN, BLAETTER, messen, abgeschnitten, oeffnen };
