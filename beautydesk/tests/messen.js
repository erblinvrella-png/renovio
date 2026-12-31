'use strict';
/* Was gemessen wird, gemeinsam für ansicht.test.js (Chromium) und safari.test.js (WebKit) */
/* Alle Ansichten der App: [Name, Adresse, Aktion]. Die Aktion läuft im Browser. Namen mit b- sind Blätter, die sich über der Seite öffnen. */
const akt = (n, d = {}) => `BD.aktionen[${JSON.stringify(n)}](${JSON.stringify(d)})`, bl = (n, d = '{}') => `BD.blatt(${JSON.stringify(n)}, ${d})`;
const T = s => `BD.S.termine.filter(t => t.status === '${s}').sort(BD.logik.nachZeit)`;
const ANSICHTEN = [
  ...['heute', 'kundinnen', 'galerie', 'finanzen', 'preise', 'assistent', 'nachrichten', 'warteliste', 'gutscheine', 'bewertungen', 'formulare', 'studio', 'buchen', 'team', 'urlaub', 'lager', 'lexikon', 'abo', 'einstellungen', 'admin', 'mehr'].map(n => [n, n]),
  ['kal-tag', 'kalender-tag-20270309'], ['kal-woche', 'kalender-woche-20270309'], ['kal-monat', 'kalender-monat-20270309'],
  ...['karte', 'mapping', 'verlauf', 'bilder', 'formulare'].map(t => ['kundin-' + t, 'kundin-k1', akt('k-tab', { wert: t })]),
  ...['lashes', 'nails', 'haare', 'brows', 'kosmetik'].flatMap(b => [['map-' + b, 'mapping-k1-' + b], ['lex-' + b, 'lexikon', akt('lx', { wert: b })]]),
  ...['f1', 'f3', 'f5'].map(f => ['ausf-' + f, `ausfuellen-${f}-k1`]),
  ['ass-antwort', 'assistent', akt('fragen', { frage: 'Wer war lange nicht da?' })],
  ['b-neu', 'heute', bl('neu')], ['b-suche', 'heute', akt('suche')], ['b-suche-t', 'heute', akt('suche') + `; document.querySelector('#s-q').value = 'a'; document.querySelector('#s-q').dispatchEvent(new Event('input', { bubbles: true }))`], ['b-ansicht', 'heute', bl('ansicht')],
  ['b-termin-anfrage', 'kalender', bl('termin', `{ id: ${T('ausstehend')}.at(-1).id }`)], ['b-termin-ok', 'heute', bl('termin', `{ id: ${T('bestaetigt')}.find(t => t.datum === BD.heute()).id }`)], ['b-termin-fertig', 'heute', bl('termin', `{ id: ${T('fertig')}.at(-1).id }`)], ['b-termin-abgesagt', 'heute', bl('termin', `{ id: ${T('abgesagt')}.at(-1).id }`)],
  ['b-absagen', 'heute', bl('absagen', `{ id: ${T('bestaetigt')}.find(t => t.anzahlung?.am).id }`)], ['b-platzfrei', 'heute', bl('platzfrei', `{ id: ${T('abgesagt')}.at(-1).id }`)], ['b-verschieben', 'heute', bl('verschieben', `{ id: ${T('bestaetigt')}.at(-1).id }`)], ['b-kasse', 'heute', bl('kasse', `{ id: ${T('bestaetigt')}.find(t => t.datum === BD.heute()).id }`)], ['b-danach', 'heute', bl('danach', `{ id: ${T('fertig')}.at(-1).id, text: '77 € eingetragen' }`)], ['b-voll', 'heute', bl('voll')],
  ['b-termin-neu', 'heute', akt('termin-neu')], ['b-termin-form', 'heute', `BD.aktionen['termin-bearbeiten']({ id: ${T('bestaetigt')}.at(-1).id })`],
  ['b-kundin-neu', 'kundinnen', akt('kundin-neu')], ['b-kundin', 'kundinnen', akt('kundin-bearbeiten', { id: 'k1' })],
  ['b-version', 'mapping-k1-lashes', `document.querySelector('[data-akt=m-version]').click()`],
  ['b-bild', 'galerie', bl('bild', `{ id: 'b1' }`)], ['b-bild-foto', 'galerie', bl('bild', `{ id: 'b2' }`)], ['b-bild-neu', 'galerie', akt('bild-neu')], ['b-bild-vn', 'galerie', akt('bild-neu', { vn: 1 })],
  ['b-ausgabe', 'finanzen', bl('ausgabe')], ['b-dienst', 'preise', akt('dienst', { id: 'l3' })], ['b-extra', 'preise', akt('extra', { id: 'x1' })], ['b-anpassen', 'preise', akt('preise-anpassen')],
  ['b-nachricht', 'nachrichten', `document.querySelector('.mit-haken [data-akt=nachricht]').click()`], ['b-texte', 'nachrichten', bl('texte')], ['b-warte', 'warteliste', bl('warte')],
  ['b-gutschein', 'gutscheine', bl('gutschein', `{ id: 'g2' }`)], ['b-gutschein-neu', 'gutscheine', akt('gutschein-neu')], ['b-bewertung', 'bewertungen', bl('bewertung', `{ id: 'r1' }`)],
  ['b-formular', 'formulare', bl('formular', `{ id: 'f1' }`)], ['b-vorlage', 'formulare', akt('vorlage', { id: 'f1' })], ['b-fertig', 'formulare', bl('formular-fertig', `{ id: 'e1' }`)],
  ['b-st-text', 'studio', akt('studio-text')], ['b-st-kontakt', 'studio', akt('studio-kontakt')], ['b-st-regeln', 'studio', akt('studio-regeln')], ['b-paket', 'abo', bl('paket', `{ id: 'starter' }`)], ['b-eigenes', 'einstellungen', akt('eigenes')], ['b-frage', 'einstellungen', akt('alles-weg')],
  ['b-person', 'team', akt('person', { id: 'm2' })], ['b-urlaub', 'urlaub', bl('urlaub')], ['b-produkt', 'lager', bl('produkt', `{ id: 'a1' }`)], ['b-liste', 'lager', bl('bestellliste')],
  ['b-ad-studio', 'admin', bl('ad-studio', `{ id: 's4' }`)], ['b-ad-ticket', 'admin', bl('ad-ticket', `{ id: 'q3' }`)], ['b-ad-paket', 'admin', bl('ad-paket', `{ id: 'pro' }`)], ['b-ad-erledigt', 'admin', bl('ad-erledigte')],
  ['buchen-2', 'buchen', akt('bw-dienst', { id: 'l2' })], ['buchen-3', 'buchen', akt('bw-dienst', { id: 'l2' }) + `; document.querySelector('[data-akt=bw-zeit]').click()`],
  ['ansicht-dilara', 'heute', akt('ansicht-setzen', { id: 'm2' })]
];

/* Ein frisch angelegtes Studio: Überall steht noch nichts, und die Seiten sagen, wie es losgeht. */
const LEER = ['heute', 'kundinnen', 'galerie', 'finanzen', 'preise', 'assistent', 'nachrichten', 'warteliste', 'gutscheine', 'bewertungen', 'formulare', 'studio', 'buchen', 'team', 'urlaub', 'lager', 'lexikon', 'abo', 'einstellungen', 'mehr', 'kalender-tag-20270309', 'kalender-woche-20270309', 'kalender-monat-20270309'].map(n => [n, n]);

/* läuft im Browser, einmal vor dem Messen: schaltet Bewegungen aus, damit nichts mitten im Hereingleiten gemessen wird, und legt die Messhilfen ab */
function vorbereiten() {
  document.head.appendChild(document.createElement('style')).textContent = '*, *::before, *::after, ::backdrop { animation: none !important; transition: none !important; }';
  const da = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && +s.opacity > .05; }, name = e => `${e.tagName.toLowerCase()}.${typeof e.className === 'string' ? e.className.trim().replace(/\s+/g, '.') : ''} „${e.textContent.trim().slice(0, 24)}“`;
  /* Welcher Ausschnitt ist zu sehen? rollt: steckt in einer Reihe, die man zur Seite schieben kann */
  const ausschnitt = p => { let k = { left: -1e5, right: 1e5, top: -1e5, bottom: 1e5 }, rollt = false; for (let q = p; q && q !== document.documentElement; q = q.parentElement) { const o = getComputedStyle(q).overflowX; if (o === 'visible') continue; if (/auto|scroll/.test(o) && q.scrollWidth > q.clientWidth + 1) rollt = true; const r = q.getBoundingClientRect(); k = { left: Math.max(k.left, r.left), right: Math.min(k.right, r.right), top: Math.max(k.top, r.top), bottom: Math.min(k.bottom, r.bottom) }; } return { ...k, rollt }; };
  const teil = (r, k, p) => ({ left: Math.max(r.left, k.left), right: Math.min(r.right, k.right), top: Math.max(r.top, k.top), bottom: Math.min(r.bottom, k.bottom), rollt: k.rollt, p }), sichtbar = z => z.right > z.left && z.bottom > z.top;
  /* Der sichtbare Teil jeder Textzeile */
  const zeilen = e => { const l = [], t = document.createRange(); for (const x = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); x.nextNode();) { const n = x.currentNode, p = n.parentElement; if (!n.textContent.trim() || p.closest('svg, .nur-vorlesen, .sprung, script, style') || !da(p)) continue; const k = ausschnitt(p); t.selectNodeContents(n); for (const r of t.getClientRects()) l.push(teil(r, k, p)); } return l.filter(sichtbar); };
  /* Symbole in Knöpfen und Eingabefelder */
  const felder = e => [...e.querySelectorAll('button svg.ic, a svg.ic, input:not([type=hidden], [type=file]), select, textarea')].filter(da).map(x => teil(x.getBoundingClientRect(), ausschnitt(x), x)).filter(sichtbar);
  /* Was Dynamic Island, Home-Balken oder eine fremde Leiste verdecken */
  const frei = () => { const e = document.body.appendChild(document.createElement('i')); e.style.cssText = 'position: fixed; inset: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; const r = e.getBoundingClientRect(); e.remove(); return r; };
  window.M = { da, name, zeilen, felder, frei };
}

/* läuft im Browser und meldet, was nicht stimmt */
function messen() {
  const { da, name, zeilen, frei } = window.M, o = [], blatt = document.querySelector('#blatt'), w = blatt.open ? blatt : document.body, W = document.documentElement.clientWidth, breite = document.documentElement.scrollWidth;      // nicht innerWidth: Das wächst auf dem Handy mit, wenn etwas herausragt
  if (breite > W) o.push(`Seite ${breite - W}px zu breit`);
  const i = blatt.open && blatt.querySelector('.b-inhalt'); if (i && i.scrollWidth > i.clientWidth + 1) o.push('Blatt zu breit'); if (i && i.scrollHeight > i.clientHeight + 2 && blatt.offsetHeight < Math.min(innerHeight * .92, 860, innerHeight - frei().top - 10) - 2) o.push(`Blatt nur ${blatt.offsetHeight}px hoch, obwohl der Inhalt nicht passt`);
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
  for (const e of w.querySelectorAll('*')) if (blatt.contains(e) === blatt.open && e.children.length > 1 && /flex|grid/.test(getComputedStyle(e).display)) { const k = [...e.children].map(x => zeilen(x)); k.slice(1).forEach((b, i) => { if (b.some(y => k[i].some(x => Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 5))) o.push(`Texte überlappen: ${name(e.children[i])} und ${name(e.children[i + 1])}`); }); }
  /* Text klebt nicht am Bildschirmrand */
  for (const z of zeilen(w)) if (!z.rollt && blatt.contains(z.p) === blatt.open && (z.left < 7 || z.right > W - 7)) o.push('Text am Rand: ' + name(z.p));
  const kaputt = w.innerText.match(/.{0,20}(NaN|undefined|Infinity|Invalid|\[object).{0,20}/); if (kaputt) o.push('Kaputter Wert: ' + kaputt[0]);
  const ids = [...document.querySelectorAll('[id]')].map(e => e.id), doppelt = ids.filter((x, n) => ids.indexOf(x) !== n); if (doppelt.length) o.push('Doppelte Kennung: ' + doppelt[0]);
  return o;
}

/* läuft im Browser: Dynamic Island, Home-Balken oder die Leiste einer umgebenden App verdecken einen Rand. Dort darf nichts liegen, was man lesen oder antippen muss.
   Gemessen wird ganz oben und ganz unten gerollt, denn dazwischen läuft der Inhalt von selbst unter den Leisten durch.
   Seitlich sind 8 Pixel erlaubt: Der gemeldete Rand reicht gut 10 Pixel weiter als die Aussparung selbst. */
function verdeckt() {
  const { name, zeilen, felder, frei } = window.M, f = frei(), o = new Set(), blatt = document.querySelector('#blatt'), offen = blatt.open, w = offen ? blatt : document.body, tabs = document.querySelector('#tabs'), leiste = document.querySelector('#leiste');
  const rolle = offen ? blatt.querySelector('.b-inhalt') : document.scrollingElement, fest = e => offen || e.closest('.oben, .tabs, .leiste, .bp-leiste');
  for (const ende of [false, true]) {
    rolle.scrollTop = leiste.scrollTop = ende ? 1e6 : 0; const inhalt = !offen && tabs.offsetHeight ? tabs.getBoundingClientRect().top : f.bottom;
    for (const z of [...zeilen(w), ...felder(w)]) {
      if (blatt.contains(z.p) !== offen) continue; const was = name(z.p.closest('button, a') || z.p) + (z.p.name ? ` ${z.p.name}` : '');
      if (!z.rollt && (z.left < f.left - 8 || z.right > f.right + 8)) o.add('seitlich verdeckt: ' + was);
      if (z.top < f.top - .5 && (!ende || z.p.closest('.oben, .bp-leiste, .b-kopf'))) o.add('oben verdeckt: ' + was);
      if (ende && z.bottom > (fest(z.p) ? f.bottom : inhalt) + .5) o.add('unten verdeckt: ' + was);
    }
  }
  rolle.scrollTop = leiste.scrollTop = 0; return [...o];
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

/* läuft im Browser: setzt überall lange deutsche Namen und hohe Preise ein */
function langeNamen() {
  const S = BD.S, je = (l, x) => l.forEach((o, i) => Object.assign(o, typeof x === 'function' ? x(o, i) : x)), satz = 'Bitte beim nächsten Mal unbedingt an die Unverträglichkeit gegenüber Duftstoffmischungen denken und genügend Zeit einplanen.';
  Object.assign(S.studio, { name: 'Wimpernverlängerung und Nagelmanufaktur Oberschöneweide', slogan: 'Wimpernverlängerungen, Nagelmodellage und Brautfrisuren in Berlin-Oberschöneweide', strasse: 'Wilhelminenhofstraße 128 a, Seitenflügel rechts', ort: '12459 Berlin-Oberschöneweide', tel: '+49 (0) 30 2312 5118 99', mail: 'terminvereinbarung@wimpernverlaengerung-oberschoeneweide.example', insta: '@wimpernverlaengerung.oberschoeneweide.beispiel' });
  je(S.team, (o, i) => ({ name: ['Annegret-Sophie Schmidt-Überlinger', 'Wilhelmine Papadopoulos-Oberhäuser', 'Maximiliane Freifrau von Hohenlohe'][i % 3], rolle: 'Nageldesignerin und Wimpernstylistin' }));
  je(S.dienste, { name: 'Wimpernverlängerung Megavolumen mit Farbakzenten, Neuauflage', text: satz, preis: 1249.5 }); je(S.extras, { name: 'Nagelhautentfernung mit Handmassage und Paraffinbad', preis: 119.5 });
  je(S.kundinnen, (o, i) => ({ vor: i % 2 ? 'Maximiliane-Alexandra' : 'Bartholomäa', nach: i % 3 ? 'Freifrau von Hohenlohe-Langenburg' : 'Leutheusser-Schnarrenberger', notiz: satz, mail: 'maximiliane-alexandra.hohenlohe-langenburg@beispielanbieter.example', insta: '@maximiliane.alexandra.hohenlohe.beispiel', allergien: i % 4 ? [] : ['Cyanacrylat-Kleber (nur Sensitive verwenden)', 'Duftstoffmischung und Konservierungsmittel'] }));
  je(S.termine, o => ({ preis: 1249.5, notiz: o.notiz && satz })); je(S.lager, { name: 'Nagelhautentferner-Konzentrat Professional, Nachfüllflasche 1000 ml', lieferant: 'Friseurbedarf Süddeutschland', einheit: 'Nachfüllflaschen' });
  je(S.gutscheine, { fuer: 'Maximiliane-Alexandra von Hohenlohe', von: 'Wilhelmine und Hans-Joachim Oberhäuser', gruss: satz, wert: 1249.5, rest: 1249.5 }); je(S.urlaube, { grund: 'Fortbildung Wimpernverlängerung für Fortgeschrittene' }); je(S.warteliste, { notiz: satz }); je(S.ausgaben, { text: 'Nagelhautentferner-Konzentrat und Desinfektionsmittel', betrag: 11249.5 });
  je(S.galerie, { titel: 'Hochzeitsfrisur, halb offen mit Haarschmuck und Blumenkranz' }); je(S.formulare.vorlagen, { name: 'Einverständniserklärung Wimpernverlängerung' }); je(S.formulare.ausgefuellt, { name: 'Maximiliane-Alexandra Freifrau von Hohenlohe-Langenburg' });
  je(S.admin.studios, { name: 'Wimpernverlängerung und Nagelmanufaktur Oberschöneweide', ort: 'Garmisch-Partenkirchen', inhaberin: 'Annegret-Sophie Schmidt-Überlinger' }); je(S.admin.tickets, { titel: 'Mehrere Wimpernverlängerungskleber gleichzeitig speichern' }); BD.zeige();
}

/* läuft im Browser: merkt sich, welche Seiten und Blätter gezeichnet wurden, und sagt am Ende, welche fehlen */
function mitzaehlen() { const da = window.gezeigt = new Set(); for (const [art, l] of [['Seite', BD.seiten], ['Blatt', BD.blaetter]]) for (const n of Object.keys(l)) { const o = l[n], f = typeof o === 'function' ? o : o.inhalt, neu = function (...x) { da.add(`${art} ${n}`); return f.apply(this, x); }; if (o === f) l[n] = neu; else o.inhalt = neu; } }
function fehlende() { return [...Object.keys(BD.seiten).map(n => 'Seite ' + n), ...Object.keys(BD.blaetter).map(n => 'Blatt ' + n)].filter(n => !window.gezeigt.has(n)); }

module.exports = { ANSICHTEN, LEER, messen, abgeschnitten, verdeckt, vorbereiten, langeNamen, mitzaehlen, fehlende };
