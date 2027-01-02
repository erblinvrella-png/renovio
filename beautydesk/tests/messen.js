'use strict';
/* Was gemessen wird, gemeinsam für ansicht.test.js (Chromium) und safari.test.js (WebKit) */
/* Alle Ansichten der App: [Name, Adresse, Aktion]. Die Aktion läuft im Browser. Namen mit b- sind Blätter, die sich über der Seite öffnen. */
const akt = (n, d = '{}') => `BD.aktionen[${JSON.stringify(n)}](${typeof d === 'string' ? d : JSON.stringify(d)})`, tipp = wo => `document.querySelector(${JSON.stringify(wo)}).click()`;
const T = wie => `BD.S.termine.filter(t => ${wie}).sort(BD.logik.nachZeit)`, HEUTE = `t.datum === BD.heute() && t.status === 'offen'`, K = `BD.S.kundinnen.find(k => k.achtung && BD.S.termine.some(t => t.kid === k.id && t.karte)).id`;
const wahl = (name, wert) => `{ const e = document.querySelector('#blatt input[name="${name}"][value="${wert}"]'); e.checked = true; e.dispatchEvent(new Event('change', { bubbles: true })); }`;
const NEU = akt('termin-neu', `{ kid: ${K} }`), KASSE = akt('kasse', `{ id: ${T(HEUTE)}[0].id }`), KARTE = akt('karte', `{ tid: ${T(`t.status === 'fertig' && t.karte`)}.at(-1).id }`);
/* läuft im Browser: legt an, was in den Beispielen fehlt, nämlich eine eigene Liste, ein eigenes Bild, eine Pause und Urlaub. Ein zweites Mal tut es nichts. */
function auffuellen() {
  const S = BD.S, tag = n => BD.plusTage(BD.heute(), n); if (S.listen.length) return; if (S.laden.arten.includes('eigen')) S.laden.sparte ||= 'Zahnschmuck';
  S.listen.push({ id: 'l1', name: 'Warteliste', punkte: [{ id: 'p1', name: 'Eva möchte gern samstags', da: false }, { id: 'p2', name: 'Kundin von Sabine zurückrufen', da: false }, { id: 'p3', name: 'Neue Poster bestellen', da: true }] }); S.extras.push('liste-l1');
  S.werke.push({ id: 'i1', was: 'Französisch mit Glitzer', am: tag(-3), bild: { art: 'foto', src: 'nails-glitzer' } }); S.pausen.push({ id: 'q1', was: 'Mittagspause', datum: tag(0), von: '11:30', dauer: 30, mid: S.team[0].id }, { id: 'q2', was: 'Arzttermin', datum: tag(1), von: '09:00', dauer: 60, mid: S.team.at(-1).id });
  S.laden.urlaub.push({ id: 'u1', von: tag(30), bis: tag(37), was: 'Urlaub' }, { id: 'u2', von: tag(60), bis: tag(60), was: 'Urlaub' });
}
const VOLL = `(${auffuellen})()`, OHNE = 'BD.S.wecker = []; BD.zeige()', WECKER = `{ const n = Date.now(), z = BD.S.zeiten; BD.S.wecker = [{ id: 'w1', name: z[0].name, min: 20, ende: n + 754000 }, { id: 'w2', name: z[1].name, min: 5, ende: n - 185000 }]; BD.zeige(); }`;
/* Farben gibt es nur für Nägel und Haare. Ein anderer Laden nimmt sie hier für die Messung dazu. */
const MIT_FARBE = `if (!BD.S.laden.arten.some(a => ['nails', 'haare'].includes(a))) { BD.S.laden.arten.push('haare'); BD.S.farben.push({ id: 'f1', art: 'haare', name: 'Mokka', f: '#3B241C' }); } BD.zeige()`, GUTSCHEIN = `${KASSE}; ${akt('kasse-trink')}; ${akt('kasse-gutscheine')}`, VOLLE_KARTE = `BD.S.kundinnen.find(k => BD.logik.stempel(BD.S, k.id).voll).id`;
const ANSICHTEN = [
  ['termine', 'termine'], ['termine-spaeter', 'termine', akt('tag', { tag: '2027-03-20' })], ['termine-frueher', 'termine', akt('tag', { tag: '2027-02-19' })], ['termine-geburtstag', 'termine', akt('tag', { tag: '2027-03-10' })], ['termine-feiertag', 'termine', akt('tag', { tag: '2027-03-29' })], ['termine-heute', 'termine', akt('tag', { tag: '2027-03-09' })],
  ['kundinnen', 'kundinnen'], ['kundin', 'termine', `BD.gehe('kundin-' + ${K})`], ['kundin-alle', 'termine', `{ const n = {}; BD.S.termine.forEach(t => { n[t.kid] = (n[t.kid] || 0) + 1; }); const k = Object.entries(n).sort((a, b) => b[1] - a[1])[0][0]; BD.aktionen['k-alle']({ id: k }); BD.gehe('kundin-' + k); }`],
  ['geld', 'geld'], ['geld-vormonat', 'geld', akt('monat', { monat: '2027-02' }) + '; ' + akt('geld-alle')], ['geld-heute', 'geld', akt('monat', { monat: '2027-03' })], ['laden', 'laden'], ['preise', 'preise'],
  ['b-termin-jetzt', 'termine', akt('termin', `{ id: ${T(HEUTE)}[0].id }`)], ['b-termin-bald', 'termine', akt('termin', `{ id: ${T(`t.datum > BD.heute()`)}[0].id }`)], ['b-termin-fertig', 'termine', akt('termin', `{ id: ${T(`t.status === 'fertig' && t.karte`)}.at(-1).id }`)], ['b-termin-ohne-karte', 'termine', akt('termin', `{ id: ${T(`t.status === 'fertig' && !t.karte`)}.at(-1).id }`)], ['b-termin-fehlte', 'termine', akt('termin', `{ id: ${T(`t.status === 'fehlte'`)}.at(-1).id }`)],
  ['b-kasse', 'termine', KASSE], ['b-kasse-bezahlt', 'termine', akt('kasse', `{ id: ${T('t.zahlung')}.at(-1).id }`)], ['b-kasse-im-termin', 'termine', akt('termin', `{ id: ${T(HEUTE)}[0].id }`) + '; ' + KASSE],
  ['b-neu-wer', 'termine', akt('termin-neu')], ['b-neu-name', 'termine', akt('termin-neu') + `; { const f = document.querySelector('#n-suche'); f.value = 'Marina'; f.dispatchEvent(new Event('input', { bubbles: true })); }`], ['b-neu-was', 'termine', NEU], ['b-neu-dazu', 'termine', `${NEU}; ${tipp('[data-akt=n-was]')}; ${tipp('[data-akt=n-dazu]')}`], ['b-neu-wann', 'termine', `${NEU}; ${tipp('[data-akt=n-was]')}`], ['b-neu-zu', 'termine', `${NEU}; ${tipp('[data-akt=n-was]')}; ${akt('n-tag', { tag: '2027-03-29' })}`],
  ['b-neu-doppelt', 'termine', `${NEU}; ${tipp('[data-akt=n-was]')}; ${akt('n-tag', { tag: '2027-03-09' })}; ${akt('n-zeit', { von: '10:30' })}`], ['b-neu-fertig', 'termine', `${NEU}; ${tipp('[data-akt=n-was]')}; ${akt('n-tag', { tag: '2027-03-18' })}; ${akt('n-zeit', { von: '09:00' })}`], ['b-termin-aendern', 'termine', akt('termin-aendern', `{ id: ${T(HEUTE)}[0].id }`)], ['b-naechster', 'termine', akt('termin-neu', `{ kid: ${T('t.zahlung')}.at(-1).kid, wie: ${T('t.zahlung')}.at(-1).id }`)],
  ['b-kundin-neu', 'kundinnen', akt('kundin-neu')], ['b-kundin-im-termin', 'termine', akt('termin-neu') + '; ' + akt('kundin-neu', { name: 'Marina Test', fuer: 'termin' })], ['b-kundin', 'kundinnen', akt('kundin-aendern', `{ id: ${K} }`)],
  ['b-karte-lashes', 'termine', KARTE + `; if (BD.S.laden.arten[0] === 'lashes') ${wahl('wo', 3)}`], ['b-karte-frei', 'termine', akt('karte', `{ kid: ${K} }`)], ['b-fotos', 'termine', `{ const t = ${T(`t.karte`)}.at(-1); t.karte.vorher = { art: 'foto', src: 'auge-natur' }; t.karte.nachher = { art: 'foto', src: 'lashes-setzen' }; BD.blatt('fotos', { tid: t.id }); }`], ['b-foto', 'termine', `{ const t = ${T(`t.karte`)}.at(-1); t.karte.vorher = null; t.karte.nachher = { art: 'foto', src: 'haare-karamell' }; BD.blatt('fotos', { tid: t.id }); }`], ['b-termin-foto', 'termine', akt('termin', `{ id: ${T(`t.karte`)}.at(-1).id }`)], ['b-karte-foto', 'termine', KARTE], ['b-karte-eigen', 'termine', `${KARTE}; BD.aktionen.felder({}); BD.aktionen['feld-vorschlag']({ art: BD.S.laden.arten[0], name: BD.ANGABEN[BD.S.laden.arten[0]].at(-1)[0], zu: 1 })`],
  ['b-geld', 'geld', akt('geld-neu')], ['b-geld-ein', 'geld', akt('geld-neu') + '; ' + wahl('art', 'ein')], ['b-buchung', 'geld', akt('buchung', '{ id: BD.S.buchungen[0].id }')], ['b-dienst', 'preise', akt('dienst', '{ id: BD.S.dienste[0].id }')], ['b-dienst-neu', 'preise', akt('dienst-neu')],
  ['b-zeiten', 'laden', akt('zeiten')], ['b-team', 'laden', akt('team')], ['b-team-neu', 'laden', akt('team') + '; ' + akt('person-neu')], ['b-laden', 'laden', akt('laden-aendern')], ['b-arten', 'laden', `${akt('laden-aendern')}; ${akt('arten', { wo: 'laden' })}`], ['b-felder', 'laden', akt('felder')], ['b-feld', 'laden', `${akt('felder')}; ${akt('feld', '{ id: BD.S.felder[0].id }')}`], ['b-felder-karte', 'termine', `${KARTE}; ${tipp('#blatt [data-akt=felder]')}`], ['b-sicherung', 'laden', akt('sicherung')], ['b-frage', 'laden', akt('alles-weg')],
  /* Ab hier mit allem, was man selbst anlegen kann */
  ['termine-voll', 'termine', `${VOLL}; BD.S.extras = [...new Set([...BD.S.extras, ...Object.keys(BD.EXTRAS)])]; BD.zeigTag(BD.heute()); BD.zeige()`], ['termine-pause', 'termine', akt('tag', { tag: '2027-03-10' })], ['termine-urlaub', 'termine', akt('tag', { tag: '2027-04-09' })], ['b-pause', 'termine', akt('pause', { id: 'q1' })], ['b-pause-neu', 'termine', `${akt('termin-neu')}; ${akt('pause-neu')}`], ['b-neu-pause', 'termine', `${NEU}; ${tipp('[data-akt=n-was]')}; ${akt('n-tag', { tag: '2027-03-10' })}; ${akt('n-zeit', { von: '09:15' })}`], ['b-neu-urlaub', 'termine', `${NEU}; ${tipp('[data-akt=n-was]')}; ${akt('n-tag', { tag: '2027-04-09' })}`],
  ['laden-voll', 'laden'], ['b-urlaub', 'laden', akt('urlaub')], ['b-extras', 'laden', akt('extras')], ['kundinnen-lange', 'kundinnen', akt('k-gruppe', { f: 'lange' })], ['kundinnen-geburtstag', 'kundinnen', akt('k-gruppe', { f: 'geb' })], ['kundinnen-alle', 'kundinnen', akt('k-gruppe', { f: '' })],
  ['timer', 'timer'], ['timer-bearbeiten', 'timer', akt('bearbeiten')], ['b-zeit', 'timer', akt('zeit', '{ id: BD.S.zeiten[0].id }')], ['b-zeit-neu', 'timer', akt('zeit-neu')], ['timer-laeuft', 'timer', `${akt('bearbeiten')}; ${WECKER}`], ['klingel', 'termine', WECKER], ['b-klingel', 'termine', `${WECKER}; ${akt('termin', `{ id: ${T(HEUTE)}[0].id }`)}`],
  ['material', 'material', OHNE], ['material-bearbeiten', 'material', akt('bearbeiten')], ['b-material', 'material', akt('material-aendern', '{ id: BD.S.material[0].id }')], ['b-material-neu', 'material', akt('material-neu')], ['checkliste', 'checkliste'], ['checkliste-bearbeiten', 'checkliste', akt('bearbeiten')], ['b-aufgabe', 'checkliste', akt('aufgabe', '{ id: BD.S.aufgaben[0].id }')], ['b-aufgabe-neu', 'checkliste', akt('aufgabe-neu')],
  ['gutscheine', 'gutscheine'], ['b-gutschein', 'gutscheine', akt('gutschein', '{ id: BD.S.gutscheine[1].id }')], ['b-gutschein-frisch', 'gutscheine', `BD.blatt('gutschein', { id: BD.S.gutscheine[0].id, neu: 1 })`], ['b-gutschein-neu', 'gutscheine', akt('gutschein-neu')], ['b-kasse-gutscheine', 'termine', GUTSCHEIN], ['b-kasse-gutschein', 'termine', `${GUTSCHEIN}; ${akt('kasse-nimm', '{ id: BD.S.gutscheine[2].id }')}`],
  ['stempel', 'stempel'], ['b-stempel', 'stempel', akt('stempel-aendern')], ['kundin-stempel', 'termine', `BD.gehe('kundin-' + ${VOLLE_KARTE})`], ['b-termin-stempel', 'termine', akt('termin', `{ id: BD.S.termine.find(t => t.kid === ${VOLLE_KARTE}).id }`)],
  ['galerie', 'galerie'], ['b-bild', 'galerie', tipp('.galerie [data-tid]')], ['b-bild-eigenes', 'galerie', akt('bild-gross', { wid: 'i1' })], ['b-werk', 'galerie', akt('bild-aendern', { wid: 'i1' })], ['b-werk-neu', 'galerie', akt('bild-neu')],
  ['liste', 'liste-l1'], ['liste-bearbeiten', 'liste-l1', akt('bearbeiten')], ['b-punkt', 'liste-l1', akt('punkt', { id: 'p1' })], ['b-liste', 'liste-l1', akt('liste-aendern')],
  ['farben', 'farben', MIT_FARBE], ['b-farbe', 'farben', akt('farbe', '{ id: BD.S.farben[0].id }')], ['b-farbe-neu', 'farben', akt('farbe-neu')], ['mischen', 'mischen'], ['b-mischen', 'termine', akt('rezept-rechnen')]
];

/* Ein frisch eingerichteter Laden: Überall steht noch nichts, und die Seiten sagen, wie es losgeht */
const LEER = [...['termine', 'kundinnen', 'geld', 'laden', 'preise'].map(n => [n, n]), ['kundin', 'termine', `BD.S.kundinnen = [{ id: 'k1', name: 'Eva', tel: '', achtung: '', notiz: '', geb: '', seit: '2027-03-09' }]; BD.gehe('kundin-k1')`], ['termine-eine', 'termine'], ['b-neu-wer', 'termine', `BD.S.kundinnen = []; ${akt('termin-neu')}`], ['b-geld', 'geld', akt('geld-neu')], ['b-sicherung', 'laden', akt('sicherung')], ['preise-keine', 'preise', `BD.S.dienste = []; BD.zeige()`], ['b-dienst-neu', 'preise', akt('dienst-neu')],
  ...['timer', 'material', 'checkliste', 'gutscheine', 'stempel', 'galerie', 'farben', 'mischen'].map(n => [n, n]), ['b-extras', 'laden', akt('extras')], ['b-urlaub', 'laden', akt('urlaub')], ['b-felder', 'laden', akt('felder')], ['b-felder-keine', 'laden', `BD.S.felder = []; ${akt('felder')}`], ['laden-ohne-angaben', 'laden', `BD.blattZu(true); BD.zeige()`], ['timer-ohne', 'timer', `BD.S.zeiten = []; BD.zeige()`], ['checkliste-ohne', 'checkliste', `BD.S.aufgaben = []; BD.zeige()`], ['liste-leer', 'termine', `BD.S.listen = [{ id: 'l1', name: 'Ideen', punkte: [] }]; BD.gehe('liste-l1')`]];
/* Was je nach Laden-Art anders aussieht. Nur die vier großen Arten haben eine Zeichnung. */
const JE_ART = ANSICHTEN.filter(([n]) => /^(termine|termine-spaeter|kundinnen|kundin|kundin-alle|preise|laden|timer|checkliste|galerie|b-(termin-(jetzt|fertig|foto)|neu-(was|dazu|fertig)|karte-.+|fotos|dienst|dienst-neu|laden|arten|extras|feld|felder|felder-karte))$/.test(n));
const START = [['start', 'start'], ['start-gewaehlt', 'start', `['haare', 'lashes', 'nails', 'kosmetik'].forEach(a => ${tipp('[data-art=X]').replace('X', `' + a + '`).replace(/"/g, `'`)})`], ['b-start-arten', 'start', akt('arten', { wo: 'start' })], ['b-start-arten-gewaehlt', 'start', `${akt('arten', { wo: 'start' })}; ['massage', 'pmu', 'braut'].forEach(a => document.querySelector('#blatt [data-art=' + a + ']').click()); { const f = document.querySelector('#f-sparte'); f.value = 'Ohrlochstechen, Piercing und Zahnschmuck'; f.dispatchEvent(new Event('input', { bubbles: true })); }`], ['start-mehr', 'start'], ['start-name', 'start', akt('st-weiter')]];

/* läuft im Browser, einmal vor dem Messen: schaltet Bewegungen aus, damit nichts mitten im Hereingleiten gemessen wird, und legt die Messhilfen ab */
function vorbereiten() {
  document.head.appendChild(document.createElement('style')).textContent = '*, *::before, *::after, ::backdrop { animation: none !important; transition: none !important; }';
  const da = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && +s.opacity > .05; }, name = e => `${e.tagName.toLowerCase()}.${typeof e.className === 'string' ? e.className.trim().replace(/\s+/g, '.') : ''} „${e.textContent.trim().slice(0, 24)}“`;
  /* Welcher Ausschnitt ist zu sehen? rollt: steckt in einer Reihe, die man zur Seite schieben kann */
  const ausschnitt = p => { let k = { left: -1e5, right: 1e5, top: -1e5, bottom: 1e5 }, rollt = false; for (let q = p; q && q !== document.documentElement; q = q.parentElement) { const o = getComputedStyle(q).overflowX; if (o === 'visible') continue; if (/auto|scroll/.test(o) && q.scrollWidth > q.clientWidth + 1) rollt = true; const r = q.getBoundingClientRect(); k = { left: Math.max(k.left, r.left), right: Math.min(k.right, r.right), top: Math.max(k.top, r.top), bottom: Math.min(k.bottom, r.bottom) }; } return { ...k, rollt }; };
  const teil = (r, k, p) => ({ left: Math.max(r.left, k.left), right: Math.min(r.right, k.right), top: Math.max(r.top, k.top), bottom: Math.min(r.bottom, k.bottom), rollt: k.rollt, p }), sichtbar = z => z.right > z.left && z.bottom > z.top;
  /* Der sichtbare Teil jeder Textzeile */
  const zeilen = e => { const l = [], t = document.createRange(); for (const x = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); x.nextNode();) { const n = x.currentNode, p = n.parentElement; if (!n.textContent.trim() || p.closest('svg, .nur-vorlesen, .sprung, script, style') || !da(p)) continue; const k = ausschnitt(p); t.selectNodeContents(n); for (const r of t.getClientRects()) l.push({ ...teil(r, k, p), y: r.top, text: n.textContent }); } return l.filter(sichtbar); };
  /* Wo in einer Zeile wirklich Farbe ist: Ziffern haben nichts unter der Linie, ein g schon. Großziffern aus dem CSS kennt der Messstift nicht, ein H ist gleich hoch. */
  const stift = document.createElement('canvas').getContext('2d'), maße = {}, tinte = z => { const s = getComputedStyle(z.p), schrift = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`, text = /lining/.test(s.fontVariantNumeric) ? z.text.replace(/\d/g, 'H') : z.text, m = maße[schrift + text] ||= (stift.font = schrift, stift.measureText(text)), linie = z.y + m.fontBoundingBoxAscent; return { ...z, top: Math.max(z.top, linie - m.actualBoundingBoxAscent), bottom: Math.min(z.bottom, linie + m.actualBoundingBoxDescent) }; };
  /* Symbole in Knöpfen und Eingabefelder */
  const felder = e => [...e.querySelectorAll('button svg.ic, a svg.ic, input:not([type=hidden], [type=file]), select, textarea')].filter(da).map(x => teil(x.getBoundingClientRect(), ausschnitt(x), x)).filter(sichtbar);
  /* Was Dynamic Island, Home-Balken oder eine fremde Leiste verdecken */
  const frei = () => { const e = document.body.appendChild(document.createElement('i')); e.style.cssText = 'position: fixed; inset: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; const r = e.getBoundingClientRect(); e.remove(); return r; };
  window.M = { da, name, zeilen, tinte, felder, frei };
}

/* läuft im Browser und meldet, was nicht stimmt */
function messen() {
  const { da, name, zeilen, tinte, frei } = window.M, o = [], blatt = document.querySelector('#blatt'), w = blatt.open ? blatt : document.body, W = document.documentElement.clientWidth, breite = document.documentElement.scrollWidth;      // nicht innerWidth: Das wächst auf dem Handy mit, wenn etwas herausragt
  if (breite > W) o.push(`Seite ${breite - W}px zu breit`);
  const i = blatt.open && blatt.querySelector('.b-inhalt'); if (i && i.scrollWidth > i.clientWidth + 1) o.push('Blatt zu breit'); if (i && i.scrollHeight > i.clientHeight + 2 && blatt.offsetHeight < Math.min(innerHeight * .9, 760, innerHeight - frei().top - 12) - 2) o.push(`Blatt nur ${blatt.offsetHeight}px hoch, obwohl der Inhalt nicht passt`);
  if (i && i.clientHeight < Math.min(150, i.scrollHeight)) o.push(`Vom Blatt sind nur ${i.clientHeight}px zu sehen`);
  for (const e of w.querySelectorAll('*')) {
    if (blatt.contains(e) !== blatt.open || e.closest('svg, .nur-vorlesen') || !da(e)) continue; const s = getComputedStyle(e);
    if ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(s.fontSize) < 12.99) o.push('Schrift zu klein: ' + name(e));
    if (e.matches('select, textarea, input:not([type=checkbox], [type=radio], [type=range], [type=file], [type=color])') && parseFloat(s.fontSize) < 16) o.push('iPhone vergrößert beim Tippen: ' + (e.name || e.id));
    if (e.matches('textarea') && e.scrollHeight > e.clientHeight + 1) o.push('Text verdeckt: ' + (e.name || e.id));
    if (e.matches('[data-akt]') && s.cursor === 'auto') o.push('Auf dem iPhone nicht antippbar: ' + name(e));
    if (!e.matches('button, a[href], summary, td, th, label') || s.display === 'inline') continue;
    const r = e.getBoundingClientRect(), lauf = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);                       // Beschriftung muss im Knopf bleiben
    if (e.matches('button, a[href]') && (r.height < 39.5 || r.width < 33)) o.push(`Schwer zu treffen, ${Math.round(r.width)} mal ${Math.round(r.height)}px: ${name(e)}`);
    for (let n; (n = lauf.nextNode());) { const p = n.parentElement; if (!n.textContent.trim() || p.closest('.nur-vorlesen') || !da(p)) continue; let gekuerzt = false; for (let q = p; q !== e; q = q.parentElement) if (getComputedStyle(q).overflowX !== 'visible') gekuerzt = true; if (gekuerzt) continue;
      const t = document.createRange(); t.selectNodeContents(n); if ([...t.getClientRects()].some(c => c.width > 1 && (c.right > r.right + .6 || c.left < r.left - .6))) o.push('Text ragt heraus: ' + name(e)); }
  }
  /* Texte nebeneinander dürfen sich nicht überdecken */
  for (const e of w.querySelectorAll('*')) if (blatt.contains(e) === blatt.open && e.children.length > 1 && /flex|grid/.test(getComputedStyle(e).display)) { const k = [...e.children].map(x => zeilen(x).map(tinte)); k.slice(1).forEach((b, i) => { if (b.some(y => k[i].some(x => Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 0))) o.push(`Texte überlappen: ${name(e.children[i])} und ${name(e.children[i + 1])}`); }); }
  /* Text klebt nicht am Bildschirmrand */
  for (const z of zeilen(w)) if (!z.rollt && blatt.contains(z.p) === blatt.open && (z.left < 7 || z.right > W - 7)) o.push('Text am Rand: ' + name(z.p));
  const kaputt = w.innerText.match(/.{0,20}(NaN|undefined|null|Infinity|Invalid|\[object).{0,20}/); if (kaputt) o.push('Kaputter Wert: ' + kaputt[0]);
  const ids = [...document.querySelectorAll('[id]')].map(e => e.id), doppelt = ids.filter((x, n) => ids.indexOf(x) !== n); if (doppelt.length) o.push('Doppelte Kennung: ' + doppelt[0]);
  return o;
}

/* läuft im Browser: Dynamic Island, Home-Balken oder die Leiste einer umgebenden App verdecken einen Rand. Dort darf nichts liegen, was man lesen oder antippen muss.
   Gemessen wird ganz oben und ganz unten gerollt, denn dazwischen läuft der Inhalt von selbst unter den Leisten durch. Unten endet der freie Platz am festen Knopf, sonst an der Leiste.
   Seitlich sind 8 Pixel erlaubt: Der gemeldete Rand reicht gut 10 Pixel weiter als die Aussparung selbst. */
function verdeckt() {
  const { name, zeilen, felder, frei } = window.M, f = frei(), o = new Set(), blatt = document.querySelector('#blatt'), offen = blatt.open, w = offen ? blatt : document.body, tabs = document.querySelector('#tabs'), taste = document.querySelector('#taste');
  const rolle = offen ? blatt.querySelector('.b-inhalt') : document.scrollingElement, fest = e => offen || e.closest('#tabs, #taste');
  for (const ende of [false, true]) {
    rolle.scrollTop = ende ? 1e6 : 0; const steht = e => e.offsetHeight && getComputedStyle(e).position === 'fixed' && e.getBoundingClientRect().width > innerWidth * .6, inhalt = offen ? f.bottom : Math.min(f.bottom, ...[tabs, taste.firstElementChild ? taste : null].filter(e => e && steht(e)).map(e => (e === taste ? taste.firstElementChild : e).getBoundingClientRect().top));
    for (const z of [...zeilen(w), ...felder(w)]) {
      if (blatt.contains(z.p) !== offen) continue; const was = name(z.p.closest('button, a') || z.p) + (z.p.name ? ` ${z.p.name}` : '');
      if (!z.rollt && (z.left < f.left - 8 || z.right > f.right + 8)) o.add('seitlich verdeckt: ' + was);
      if (z.top < f.top - .5 && (!ende || z.p.closest('.b-kopf'))) o.add('oben verdeckt: ' + was);
      if (ende && z.bottom > (fest(z.p) ? f.bottom : inhalt) + .5) o.add('unten verdeckt: ' + was);
    }
  }
  rolle.scrollTop = 0; return [...o];
}

/* läuft im Browser: Hätte ein g oder Ä an dieser Stelle Platz? Gemessen wird mit den höchsten und tiefsten Buchstaben, egal was gerade dasteht. */
function abgeschnitten() {
  const o = new Set(), blatt = document.querySelector('#blatt'), w = blatt.open ? blatt : document.body, stift = document.createElement('canvas').getContext('2d'), maße = {};
  for (const lauf = document.createTreeWalker(w, NodeFilter.SHOW_TEXT), t = document.createRange(); lauf.nextNode();) {
    const n = lauf.currentNode, e = n.parentElement; if (!n.textContent.trim() || blatt.contains(e) !== blatt.open || e.closest('svg, .nur-vorlesen, script, style')) continue;
    const s = getComputedStyle(e), schrift = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`, m = maße[schrift] ||= (stift.font = schrift, stift.measureText('ÄÖÜgjpqyÇ'));
    t.selectNodeContents(n);
    for (const z of t.getClientRects()) for (let q = e; q && q !== document.body; q = getComputedStyle(q).position === 'fixed' ? null : q.parentElement) {      // was fest am Bildschirm hängt, schneidet kein Rahmen darum ab
      if (q.matches('.b-inhalt')) break; if (!/hidden|clip/.test(getComputedStyle(q).overflowY)) continue; const k = q.getBoundingClientRect(), linie = z.top + m.fontBoundingBoxAscent;
      if (z.width < 1 || k.height < 2 || linie > k.bottom || linie < k.top) break;                                           // ganze Zeile ausgeblendet, das ist Absicht
      if (linie + m.actualBoundingBoxDescent > k.bottom + .5 || linie - m.actualBoundingBoxAscent < k.top - .5) o.add(`Buchstaben abgeschnitten: ${e.tagName.toLowerCase()}.${e.className} „${n.textContent.trim().slice(0, 24)}“`);
    }
  }
  return [...o];
}

/* läuft im Browser: alle Texte im Bild, hinter denen ein Verlauf oder ein Foto liegt. Danach ist die Schrift unsichtbar, damit sich der Grund fotografieren lässt. */
function aufLack() {
  const { zeilen } = window.M, blatt = document.querySelector('#blatt'), w = blatt.open ? blatt : document.body, l = [], buehne = !blatt.open && document.querySelector('.buehne')?.getBoundingClientRect();
  /* Was gerade unter dem festen Knopf oder der Leiste durchläuft, zählt nicht. Ein Stück weiter gerollt ist es frei. */
  const drueber = blatt.open ? [] : [...document.querySelectorAll('#taste > *, #tabs')], verdeckt = z => drueber.some(e => { const r = e.getBoundingClientRect(); return !e.contains(z.p) && z.left < r.right && z.right > r.left && z.top < r.bottom && z.bottom > r.top; });
  for (const z of zeilen(w)) {
    if (blatt.contains(z.p) !== blatt.open || z.bottom > innerHeight || z.top < 0 || verdeckt(z)) continue; let bunt = false, fest = false;
    for (let q = z.p; q && !bunt && !fest; q = q.parentElement) { const s = getComputedStyle(q); if (s.backgroundImage !== 'none') bunt = true; else if (/^rgb\(/.test(s.backgroundColor)) fest = ![document.body, document.documentElement].includes(q); }
    if (!bunt && (fest || !buehne || z.top > buehne.bottom)) continue; const s = getComputedStyle(z.p);
    l.push({ x: z.left, y: z.top, b: z.right - z.left, h: z.bottom - z.top, farbe: s.color, gross: parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && +s.fontWeight >= 700), name: window.M.name(z.p) });
  }
  const aus = document.head.appendChild(document.createElement('style')); aus.id = 'ohne-schrift'; aus.textContent = '*, *::before, *::after { color: transparent !important; text-shadow: none !important; } .ic, .zeichnung { visibility: hidden !important; }'; return l;
}
/* läuft im Browser: vergleicht die Schrift mit dem hellsten und dunkelsten Punkt dahinter. Die obersten zwei Prozent zählen nicht, das sind einzelne Bildpunkte am Rand. */
async function messbild([bild, texte]) {
  document.querySelector('#ohne-schrift')?.remove(); const i = new Image(); i.src = 'data:image/png;base64,' + bild; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const s = c.getContext('2d', { willReadFrequently: true }); s.drawImage(i, 0, 0);
  const hell = (r, g, b) => [r, g, b].map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((x, v, n) => x + v * [.2126, .7152, .0722][n], 0), o = [];
  for (const t of texte) { const [r, g, b] = t.farbe.match(/[\d.]+/g).map(Number), schrift = hell(r, g, b), d = s.getImageData(Math.floor(t.x), Math.floor(t.y), Math.max(1, Math.ceil(t.b)), Math.max(1, Math.ceil(t.h))).data, k = [];
    for (let n = 0; n < d.length; n += 4) { const grund = hell(d[n], d[n + 1], d[n + 2]); k.push((Math.max(grund, schrift) + .05) / (Math.min(grund, schrift) + .05)); } k.sort((x, y) => x - y); const wert = k[Math.floor(k.length * .02)];
    if (wert < (t.gross ? 3 : 4.5)) o.push(`${wert.toFixed(2)} ${t.name}`); }
  return { o, n: texte.length };
}

/* läuft im Browser: Wie weit liegen zwei Aufnahmen höchstens auseinander? Eine oder zwei von 255 Stufen sind Rundung beim Zeichnen der Fotoränder. */
async function bildabstand(bilder) { const [a, b] = await Promise.all(bilder.map(async x => { const i = new Image(); i.src = 'data:image/png;base64,' + x; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const s = c.getContext('2d', { willReadFrequently: true }); s.drawImage(i, 0, 0); return s.getImageData(0, 0, i.width, i.height).data; })); if (a.length !== b.length) return 255; let m = 0; for (let n = 0; n < a.length; n++) m = Math.max(m, Math.abs(a[n] - b[n])); return m; }

/* läuft im Browser: setzt überall lange deutsche Namen und hohe Preise ein, und drei Personen im Team */
function langeNamen() {
  window.auffuellen();
  const S = BD.S, je = (l, x) => l.forEach((o, i) => Object.assign(o, typeof x === 'function' ? x(o, i) : x)), satz = 'Bitte beim nächsten Mal unbedingt an die Unverträglichkeit gegenüber Duftstoffmischungen denken und genügend Zeit einplanen.', wort = 'Wimpernverlängerungsklebstoffunverträglichkeit';
  S.laden.name = 'Wimpernverlängerung und Nagelmanufaktur Oberschöneweide'; S.team = ['Annegret-Sophie Schmidt-Überlinger', 'Wilhelmine Papadopoulos-Oberhäuser', 'Maximiliane Freifrau von Hohenlohe'].map((name, i) => ({ id: 'm' + (i + 1), name, aktiv: true }));
  je(S.dienste, { name: 'Wimpernverlängerung Megavolumen mit Farbakzenten, Neuauflage', preis: 1249.5, dauer: 465 }); je(S.kundinnen, (o, i) => ({ name: i % 3 ? 'Maximiliane-Alexandra Freifrau von Hohenlohe-Langenburg' : 'Bartholomäa Leutheusser-Schnarrenberger', notiz: satz, tel: '+49 (0) 30 2312 5118 9912', achtung: i % 2 ? `${wort}, Duftstoffmischung und Konservierungsmittel` : '' }));
  je(S.termine, (o, i) => ({ was: i % 4 ? 'Wimpernverlängerung Megavolumen mit Farbakzenten, Neuauflage' : wort, preis: 1249.5, mid: 'm' + (i % 3 + 1) })); S.termine.forEach(t => { if (t.zahlung) t.zahlung.betrag = 11249.5; if (t.karte) { t.karte.notiz = satz; for (const f of ['rezept', 'mittel']) if (f in t.karte) t.karte[f] = satz; } }); je(S.buchungen, { was: 'Nagelhautentferner-Konzentrat und Desinfektionsmittel, Nachfüllflaschen', betrag: -111249.5 });
  const lang = 'Nagelhautentferner-Konzentrat und Desinfektionsmittel nachfüllen', mitte = 'Feuchtigkeitsmaske mit Hyaluron und Ceramiden'; for (const l of ['material', 'aufgaben', 'listen', 'farben']) je(S[l], { name: lang }); S.farben.forEach((f, i) => { if (i % 2) f.name = wort.slice(0, 40); }); je(S.zeiten, (o, i) => ({ name: i % 2 ? wort.slice(0, 40) : mitte.slice(0, 40), min: 240 })); je(S.material, { menge: 9999, ab: 1000 }); S.listen.forEach(l => je(l.punkte, (o, i) => ({ name: i ? wort : lang }))); je(S.werke, { was: wort }); je(S.pausen, { was: lang }); S.stempel.was = lang; S.stempel.ziel = 20; S.kundinnen.slice(0, 3).forEach(k => { k.belohnt = -20; }); je(S.gutscheine, { name: S.kundinnen[0].name, wert: 99999.5, rest: 88888.5 }); S.termine.forEach(t => { if (t.zahlung?.trinkgeld) t.zahlung.trinkgeld = 1249.5; });
  if (S.laden.arten.includes('eigen')) S.laden.sparte = 'Ohrlochstechen, Piercing und Zahnschmuck'; je(S.felder, (o, i) => i % 2 ? { name: wort.slice(0, 40), wahl: [] } : { name: 'Verträglichkeit von Kleber und Ablöser', wahl: [wort, lang, 'Ja', 'Nein', 'Nur nach Rücksprache'] });
  S.termine.forEach(t => { const f = S.felder.filter(f => f.art === t.karte?.art); if (f.length) t.karte.eigen = f.map(f => ({ id: f.id, name: f.name, text: f.wahl[0] || satz.slice(0, 120) })); }); BD.zeige();
}

/* läuft im Browser: merkt sich, welche Seiten und Blätter gezeichnet wurden, und sagt am Ende, welche fehlen */
function mitzaehlen() { const da = window.gezeigt = new Set(); for (const [art, l] of [['Seite', BD.seiten], ['Blatt', BD.blaetter]]) for (const n of Object.keys(l)) { const o = l[n], f = typeof o === 'function' ? o : o.inhalt, neu = function (...x) { da.add(`${art} ${n}`); return f.apply(this, x); }; if (o === f) l[n] = neu; else o.inhalt = neu; } }
function fehlende() { return [...Object.keys(BD.seiten).map(n => 'Seite ' + n), ...Object.keys(BD.blaetter).map(n => 'Blatt ' + n)].filter(n => !window.gezeigt.has(n)); }

module.exports = { auffuellen, ANSICHTEN, JE_ART, LEER, START, messen, abgeschnitten, verdeckt, aufLack, messbild, bildabstand, vorbereiten, langeNamen, mitzaehlen, fehlende };
