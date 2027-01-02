'use strict';
/* BeautyDesk – Behandlung merken: Zeichnung, wenige Angaben je Laden-Art, Notiz und zwei Fotos.
   Beim nächsten Mal steht alles vom letzten Mal schon da, man ändert nur, was neu ist. */
{
  const { esc, ic, heute, fDatum, klon, ARTEN, $, $$, aktionen, blaetter, knopf, rund, feld, chips } = BD, L = BD.logik;
  const T = id => L.finde(BD.S, 'termine', id);
  const NEU = {
    lashes: () => ({ stil: 'natural', zonen: BD.stilZonen('natural', 8, 12), curl: 'C', staerke: '0.07', volumen: '2D', farbe: 'Schwarz' }),
    nails: () => ({ form: 'mandel', laenge: 'M', finger: BD.FINGER.map(() => ({ f: '#F8DDE0', d: 'uni', fin: 'glanz', f2: '#FFFFFF' })) }),
    haare: () => ({ laenge: 'Mittel', struktur: 'Glatt', technik: 'balayage', ansatz: '6/0', laengen: '6/0', spitzen: '6/0', rezept: '' }),
    kosmetik: () => ({ hauttyp: 'Mischhaut', zonen: {}, mittel: '' })
  };
  const LAENGE = { S: 'Kurz', M: 'Mittel', L: 'Lang', XL: 'Extra lang' };
  /* Muster auf dem Nagel: [Name, Design, Oberfläche] */
  const MUSTER = { uni: ['Einfarbig', 'uni', 'glanz'], matt: ['Matt', 'uni', 'matt'], french: ['French', 'french', 'glanz'], babyboomer: ['Babyboomer', 'babyboomer', 'glanz'], glitzer: ['Glitzer', 'uni', 'glitzer'], chrome: ['Chrome', 'uni', 'chrome'], cateye: ['Cat-Eye', 'uni', 'cateye'], strass: ['Strass', 'strass', 'glanz'], blumen: ['Blumen', 'blumen', 'glanz'], marmor: ['Marmor', 'marmor', 'glanz'] };
  const musterVon = f => Object.keys(MUSTER).find(m => MUSTER[m][1] === f.d && MUSTER[m][2] === f.fin) || 'uni', lack = f => BD.farbName('nails', f.f), haar = c => BD.farbName('haare', c);
  const ZONEN = [['stirn', 'Stirn'], ['augen', 'Augen'], ['nase', 'Nase'], ['wangeR', 'Wange rechts'], ['wangeL', 'Wange links'], ['kinn', 'Kinn']];

  /* Leer, wenn es für diese Laden-Art keine Zeichnung gibt */
  BD.karteBild = (k, x = {}) => !ARTEN[k.art].zeichnung ? '' : BD.zeichne[ARTEN[k.art].zeichnung]({ ...k, haut: 1 }, k.art === 'haare' ? { ...x, von: haar(k.ansatz), zu: haar(k.spitzen) } : x);
  const spanne = z => Math.min(...z) === Math.max(...z) ? `${z[0]} mm` : `${Math.min(...z)} bis ${Math.max(...z)} mm`;
  /* Die Zeichnung in Worten */
  const KURZ = {
    lashes: k => `${BD.STILE[k.stil].name}, ${spanne(k.zonen)}, Curl ${k.curl}, ${k.staerke}, ${k.volumen}`,
    nails: k => `${BD.FORMEN[k.form]}, ${LAENGE[k.laenge].toLowerCase()}, ${[...new Set(k.finger.map(lack))].slice(0, 2).join(' und ')}, ${[...new Set(k.finger.map(f => MUSTER[musterVon(f)][0]))].slice(0, 2).join(' und ')}`,
    haare: k => `${k.laenge}, ${k.struktur.toLowerCase()}, ${haar(k.ansatz)}${k.spitzen === k.ansatz ? '' : ` zu ${haar(k.spitzen)}`}${k.rezept ? `. ${k.rezept}` : ''}`,
    kosmetik: k => `${k.hauttyp}${ZONEN.filter(([z]) => (k.zonen[z] || 'normal') !== 'normal').map(([z, n]) => `, ${n}: ${BD.HAUTZUSTAND[k.zonen[z]][0].toLowerCase()}`).join('')}${k.mittel ? `. ${k.mittel}` : ''}`
  };
  /* Was zu einer Behandlung gemerkt ist, das Wichtigste zuerst */
  BD.karteZeilen = k => { const l = [KURZ[k.art]?.(k), L.eigenes(k), k.notiz].filter(Boolean); return l.length ? l : [k.vorher || k.nachher ? 'Nur Fotos' : 'Nichts dazu notiert']; };

  /* ---------- Fotos vorher und nachher ---------- */
  BD.fotoReihe = t => `<button type="button" class="fotos" data-akt="fotos" data-tid="${t.id}">${[['vorher', 'Vorher'], ['nachher', 'Nachher']].filter(([p]) => t.karte[p]).map(([p, n]) => `<span>${BD.bild(t.karte[p], n)}<small>${n}</small></span>`).join('')}</button>`;
  aktionen.fotos = d => BD.blatt('fotos', { tid: d.tid });
  blaetter.fotos = ({ tid }) => { const k = T(tid)?.karte; if (!k) return null; const { vorher: a, nachher: b } = k; return { titel: a && b ? 'Vorher und nachher' : a ? 'Vorher' : 'Nachher', inhalt: a && b ? `<div class="vergleich" style="--x:50%"><div>${BD.bild(b, 'Nachher')}</div><div class="v-oben">${BD.bild(a, 'Vorher')}</div><i></i><small class="v-l">Vorher</small><small class="v-r">Nachher</small><input type="range" min="0" max="100" value="50" data-live="schieber" aria-label="Zwischen vorher und nachher schieben"></div>` : `<div class="g-gross">${BD.bild(a || b, a ? 'Vorher' : 'Nachher')}</div>` }; };
  BD.live.schieber = (v, el) => el.parentElement.style.setProperty('--x', v + '%');

  /* ---------- Ausfüllen ---------- */
  let M = null; BD.entwurf('karte', () => M, x => { M = x; });
  function vorlage(kid, art) { const alt = L.letzteKarte(BD.S, kid, art), { vorher, nachher, notiz, ...p } = alt ? klon(alt.karte) : { art, ...NEU[art]?.() }; return { p: { ...p, notiz: '', vorher: null, nachher: null }, aus: alt ? alt.datum : '', hinweis: notiz || '' }; }
  /* Von einem Termin aus (tid) oder direkt bei der Kundin (kid) */
  aktionen.karte = d => { const t = d.tid && T(d.tid), kid = t ? t.kid : d.kid, art = t ? t.karte?.art || t.art : L.letzteKarte(BD.S, kid)?.karte.art || BD.S.laden.arten[0];
    M = { tid: d.tid || '', kid, datum: t ? t.datum : heute(), neu: !t?.karte, aktiv: art === 'kosmetik' ? 'stirn' : 'alle', ...(t?.karte ? { p: klon(t.karte), aus: '', hinweis: '' } : vorlage(kid, art)) }; BD.blatt('karte'); };

  /* Eine Reihe Farben zum Antippen. Ist die eigene Farbkarte an, steht vorn ein Plus für eine neue. */
  const farben = (label, name, art, wert, optionen = BD.farbWahl(art, wert)) => `<fieldset class="farben" data-bei="ka-wert"><legend>${label}: <b>${esc(optionen.find(o => o[0] === wert)?.[1] || '')}</b></legend><div class="wisch">${BD.S.extras.includes('farben') ? `<button type="button" data-akt="farbe-neu" data-art="${art}" data-feld="${name}" aria-label="Eigene Farbe anlegen">${ic('plus')}</button>` : ''}${optionen.map(([v, n, f]) => `<label style="--f:${f}" title="${esc(n)}"><input type="radio" name="${name}" value="${esc(v)}"${v === wert ? ' checked' : ''}><span class="nur-vorlesen">${esc(n)}</span></label>`).join('')}</div></fieldset>`;
  const wo = (label, optionen) => chips(label, 'wo', optionen, M.aktiv, { bei: 'ka-wo' });
  const REGLER = {
    lashes: p => { const einzeln = M.aktiv !== 'alle'; return `${chips('Look', 'stil', Object.entries(BD.STILE).map(([v, s]) => [v, s.name]), p.stil, { bei: 'ka-wert' })}
      <div class="laenge"><div class="stufe"><span>Länge</span>${rund('minus', 'Kürzer', 'ka-laenge', { n: -1 })}<b>${einzeln ? `${p.zonen[M.aktiv]} mm` : spanne(p.zonen)}</b>${rund('plus', 'Länger', 'ka-laenge', { n: 1 })}</div>${wo('Welche Stelle?', [['alle', 'Überall'], ...p.zonen.map((z, i) => [i, i === 0 ? 'Innen' : i === p.zonen.length - 1 ? 'Außen' : String(i + 1)])])}</div>
      ${chips('Curl', 'curl', Object.keys(BD.CURLS).map(c => [c, c, BD.zeichne.curlBild(c)]), p.curl, { bei: 'ka-wert' })}${chips('Stärke in mm', 'staerke', BD.STAERKEN, p.staerke, { bei: 'ka-wert' })}${chips('Fächer', 'volumen', BD.VOLUMEN, p.volumen, { bei: 'ka-wert' })}`; },
    nails: p => { const f = p.finger[M.aktiv === 'alle' ? 2 : M.aktiv]; return `${wo('Welcher Nagel?', [['alle', 'Alle'], [0, 'Daumen'], [1, 'Zeigefinger'], [2, 'Mittelfinger'], [3, 'Ringfinger'], [4, 'Kleiner']])}${farben('Farbe', 'f', 'nails', f.f)}${chips('Muster', 'muster', Object.entries(MUSTER).map(([v, m]) => [v, m[0]]), musterVon(f), { bei: 'ka-wert' })}
      ${chips('Form', 'form', Object.entries(BD.FORMEN).map(([v, n]) => [v, n, BD.zeichne.formBild(v)]), p.form, { bei: 'ka-wert' })}${chips('Länge', 'laenge', Object.entries(LAENGE), p.laenge, { bei: 'ka-wert' })}`; },
    haare: p => `${chips('Länge', 'laenge', Object.keys(BD.HAARLAENGEN), p.laenge, { bei: 'ka-wert' })}${farben('Ansatz', 'ansatz', 'haare', p.ansatz)}${farben('Spitzen', 'spitzen', 'haare', p.spitzen)}${chips('Struktur', 'struktur', Object.keys(BD.STRUKTUR), p.struktur, { bei: 'ka-wert' })}${feld('Farbrezept', 'rezept', p.rezept, { live: 'ka-text', placeholder: '50 g 7/43, 6 %, 35 Minuten' })}${BD.S.extras.includes('mischen') ? `<div class="knoepfe dicht">${knopf('Menge ausrechnen', { akt: 'rezept-rechnen', i: 'drop-half', klasse: 'klein' })}</div>` : ''}`,
    kosmetik: p => `${chips('Hauttyp', 'hauttyp', ['Normale Haut', 'Mischhaut', 'Trockene Haut', 'Fettige Haut', 'Empfindliche Haut'], p.hauttyp, { bei: 'ka-wert' })}${wo('Welche Stelle?', ZONEN)}${chips(`${ZONEN.find(z => z[0] === M.aktiv)[1]} ist`, 'zustand', Object.entries(BD.HAUTZUSTAND).map(([v, z]) => [v, z[0], z[1] ? `<i class="tupfen" style="--f:${z[1]}"></i>` : '']), p.zonen[M.aktiv] || 'normal', { bei: 'ka-wert' })}${feld('Womit behandelt?', 'mittel', p.mittel, { live: 'ka-text', placeholder: 'Peeling, Maske, Ampulle' })}`
  };
  const platz = (p, n) => { const b = M.p[p]; return `<div class="foto-platz">${b ? `${BD.bild(b, n)}${rund('x', `Foto ${n} entfernen`, 'ka-foto-weg', { platz: p })}<small>${n}</small>` : `<label>${ic('camera')}<span>${n}</span><input type="file" accept="image/*" data-bei="ka-foto" data-platz="${p}" aria-label="Foto ${n} aufnehmen oder auswählen"></label>`}</div>`; };
  blaetter.karte = () => { if (!M) return null; const { p } = M, viele = BD.S.laden.arten.length > 1 && !M.tid, k = L.finde(BD.S, 'kundinnen', M.kid);
    return { titel: M.neu ? 'Was hast du gemacht?' : 'Behandlung ändern', klasse: 'hoch', eingabe: true, inhalt: `${ARTEN[p.art].zeichnung ? `<div class="m-bild" data-akt="ka-tippen">${BD.karteBild(p, { karte: 1, aktiv: M.aktiv === 'alle' ? null : M.aktiv })}</div>` : `<div class="m-foto"${ARTEN[p.art].mitte ? ` style="--mitte:${ARTEN[p.art].mitte}"` : ''}>${BD.bild({ art: 'foto', src: ARTEN[p.art].bild })}</div>`}<div class="form reihen">
        ${k?.achtung ? `<p class="achtung">${ic('warning', 1)}<span>${esc(k.achtung)}</span></p>` : ''}${M.aus ? `<p class="leise">Vom ${fDatum(M.aus)} übernommen. Ändere nur, was heute anders ist.${M.hinweis ? ` Damals notiert: ${esc(M.hinweis)}` : ''}</p>` : ''}
        ${viele && M.neu ? chips('Was war es?', 'art', BD.S.laden.arten.map(a => [a, BD.artName(a)]), p.art, { bei: 'ka-art' }) : ''}${REGLER[p.art]?.(p) || ''}${BD.angaben(p, M.neu)}
        ${feld('Notiz', 'notiz', p.notiz, { zeilen: 2, live: 'ka-text', placeholder: 'Was möchtest du beim nächsten Mal wissen?' })}
        <div class="foto-paar">${platz('vorher', 'Vorher')}${platz('nachher', 'Nachher')}</div>${M.tid ? '' : feld('Wann war das?', 'datum', M.datum, { typ: 'date', max: heute(), bei: 'ka-datum' })}</div>`,
      fuss: `${M.neu ? '' : knopf('Löschen', { akt: 'ka-weg', art: 'gefahr', i: 'trash' })}${knopf(M.neu ? 'Merken' : 'Speichern', { akt: 'ka-fertig', art: 'haupt' })}` }; };
  const neu = () => BD.zeigeBlatt();
  /* Eine gerade angelegte Farbe gleich auftragen, ein ausgerechnetes Rezept gleich eintragen */
  BD.karteFarbe = (name, value) => { if (M) aktionen['ka-wert']({}, { name, value }); };
  BD.karteRezept = text => { if (!M) return; M.p.rezept = [M.p.rezept.trim(), text].filter(Boolean).join(', '); neu(); };
  aktionen['ka-wert'] = (d, el) => { const { p, aktiv } = M, n = el.name, w = el.value;
    if (n === 'stil') { const a = Math.min(...p.zonen), z = Math.max(...p.zonen); p.stil = w; p.zonen = BD.stilZonen(w, a, Math.max(z, a + 2)); }
    else if (n === 'f' || n === 'muster') p.finger.forEach((f, i) => { if (aktiv !== 'alle' && i !== aktiv) return; if (n === 'f') return void (f.f = w); const hell = ['french', 'babyboomer']; if (hell.includes(w) && !hell.includes(f.d)) f.f = '#FFFFFF'; [, f.d, f.fin] = MUSTER[w]; });
    else if (n === 'zustand') p.zonen[aktiv] = w; else p[n] = w; if (n === 'ansatz') p.laengen = w; neu(); };
  BD.live['ka-text'] = (v, el) => { M.p[el.name] = v; };
  /* Eigene Angaben: noch einmal antippen nimmt sie zurück */
  aktionen['ka-eigen'] = (d, el) => { BD.angabeSetzen(M.p, d.id, el.getAttribute('aria-pressed') === 'true' ? '' : d.wert); neu(); };
  BD.live['ka-eigen'] = (v, el) => BD.angabeSetzen(M.p, el.dataset.id, v);
  aktionen['ka-wo'] = d => { M.aktiv = /^\d+$/.test(d.wert) ? +d.wert : d.wert; neu(); };
  aktionen['ka-tippen'] = (d, el, e) => { const z = e.target.closest('[data-zone], [data-finger]'); if (!z) return; const w = z.dataset.zone ?? z.dataset.finger, n = M.p.art === 'kosmetik' ? w : +w; M.aktiv = M.aktiv === n && M.p.art !== 'kosmetik' ? 'alle' : n; neu(); };
  aktionen['ka-laenge'] = d => { const g = v => Math.min(16, Math.max(6, v + +d.n)); M.p.zonen = M.p.zonen.map((z, i) => M.aktiv === 'alle' || i === M.aktiv ? g(z) : z); neu(); };
  aktionen['ka-art'] = d => { const { notiz, vorher, nachher } = M.p, v = vorlage(M.kid, d.wert); Object.assign(M, v, { p: { ...v.p, notiz, vorher, nachher }, aktiv: d.wert === 'kosmetik' ? 'stirn' : 'alle' }); neu(); };
  aktionen['ka-datum'] = d => { M.datum = d.wert && d.wert <= heute() ? d.wert : heute(); };
  aktionen['ka-foto'] = async (d, el) => { const f = el.files[0]; el.value = ''; if (!f) return; const m = M; try { const b = await BD.bildSpeichern(f); if (M !== m) return; m.p[d.platz] = b; neu(); } catch { BD.meldung('Dieses Bild lässt sich nicht öffnen. Nimm am besten ein Foto aus deiner Galerie.'); } };
  aktionen['ka-foto-weg'] = d => { M.p[d.platz] = null; neu(); };
  /* Ohne Termin: gehört zum Besuch an diesem Tag, sonst entsteht ein nachgetragener Besuch */
  aktionen['ka-fertig'] = () => { const m = M; M = null; ['notiz', 'rezept', 'mittel'].forEach(f => { if (m.p[f]) m.p[f] = m.p[f].trim(); }); BD.angabenFertig(m.p, m.neu); BD.blattZu(); BD.aendern('Behandlung gemerkt', S => { const t = m.tid ? T(m.tid) : S.termine.find(t => t.kid === m.kid && t.datum === m.datum && t.status !== 'fehlte' && !t.karte); if (t) t.karte = m.p; else S.termine.push({ id: BD.neu('t'), kid: m.kid, dids: [], was: '', art: m.p.art, datum: m.datum, von: '', dauer: 0, preis: 0, mid: S.team[0].id, status: 'fertig', zahlung: null, karte: m.p }); }); };
  aktionen['ka-weg'] = () => { const m = M; M = null; BD.blattZu(); BD.aendern('Behandlung gelöscht', S => { const t = T(m.tid); if (t.von || t.zahlung) t.karte = null; else S.termine = S.termine.filter(x => x !== t); }); };
}
