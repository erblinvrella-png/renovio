'use strict';
/* BeautyDesk – Behandlungsprofile: Lash-Mapping, Nageldesign, Haarfarbe mit Rezeptur, Brow-Mapping und Hautprofil.
   Die Zeichnung ist das Bedienfeld: Zone oder Finger antippen, Wert ändern, Ergebnis sofort sehen. */
{
  const { esc, ic, heute, fDatum, wort, zahl, summe, klon, seite, knopf, feld, wahl, chips, schalter, aktionen, blaetter, num, komma } = BD, L = BD.logik;
  const TITEL = { lashes: 'Lash-Mapping', nails: 'Nageldesign', haare: 'Haarprofil', brows: 'Brow-Mapping', kosmetik: 'Hautprofil' };
  const NEU = {
    lashes: () => ({ stil: 'natural', zonen: BD.stilZonen('natural', 8, 12), curl: 'C', staerke: '0.07', volumen: '2D', farbe: 'Schwarz', unterlid: false, kleber: '' }),
    nails: () => ({ form: 'mandel', laenge: 'M', finger: BD.FINGER.map(() => ({ f: '#F8DDE0', d: 'uni', fin: 'glanz', f2: '#FFFFFF' })) }),
    haare: () => ({ laenge: 'Mittel', struktur: 'Glatt', technik: 'global', ansatz: '6/0', laengen: '6/0', spitzen: '6/0', natur: '6/0', grau: 0, rezept: [{ nuance: '6/0', g: 40 }], ox: 6, oxG: 80, dauer: 35, zustand: 'Gesund', schnitt: '' }),
    brows: () => ({ form: 'weich', fuelle: 'mittel', farbe: 'Mittelbraun', technik: 'tint', mass: { laenge: 50, hoehe: 9, abstand: 30 }, dauer: 8 }),
    kosmetik: () => ({ hauttyp: 'Mischhaut', zonen: {}, ablauf: [{ text: 'Reinigung', min: 10, produkt: '' }, { text: 'Peeling', min: 8, produkt: '' }, { text: 'Maske', min: 15, produkt: '' }, { text: 'Pflege und Sonnenschutz', min: 7, produkt: '' }], heim: '' })
  };
  let M = null; BD.entwurf('mapping', () => M, x => { M = x; });
  const K = () => L.finde(BD.S, 'kundinnen', M.kid), geaendert = () => JSON.stringify(M.p) !== M.alt;
  function oeffne(kid, b) { if (M?.kid === kid && M.b === b) return; const k = L.finde(BD.S, 'kundinnen', kid), p = klon(k.profile[b] || { ...NEU[b](), produkte: [], notiz: '', verlauf: [], datum: '' }); M = { kid, b, p, aktiv: b === 'lashes' ? 3 : b === 'nails' ? 2 : b === 'kosmetik' ? 'stirn' : null, alle: b === 'nails', alt: k.profile[b] ? JSON.stringify(p) : '' }; }

  const farbfeld = (label, name, optionen, wert, { bei = 'm-wert', stumm } = {}) => `<fieldset class="lacke" data-bei="${bei}"><legend${stumm ? ' class="nur-vorlesen"' : ''}>${label}</legend><div>${optionen.map(([v, n, f]) => `<label class="lackfeld" style="--f:${f}" title="${esc(n)}"><input type="radio" name="${name}" value="${esc(v)}"${v === wert ? ' checked' : ''}><span class="nur-vorlesen">${esc(n)}</span></label>`).join('')}</div>${optionen.find(o => o[0] === wert) ? `<small>${esc(optionen.find(o => o[0] === wert)[1])}</small>` : ''}</fieldset>`;
  const stufe = (label, text, name, minus, plus) => `<div class="stufe"><span>${label}</span><span class="stufen"><button type="button" data-akt="m-stufe" data-name="${name}" data-n="${minus}" aria-label="${label} kleiner">${ic('minus')}</button><b>${text}</b><button type="button" data-akt="m-stufe" data-name="${name}" data-n="${plus}" aria-label="${label} größer">${ic('plus')}</button></span></div>`;
  const text = (label, name, w, x = {}) => feld(label, name, w, { bei: 'm-text', ...x });
  const HF = Object.entries(BD.HAARFARBEN).map(([c, [n, f]]) => [c, `${c} ${n}`, f]);
  const WIRKT = [['stirn', 'Stirn'], ['augen', 'Augen'], ['nase', 'Nase'], ['wangeR', 'Wange rechts'], ['wangeL', 'Wange links'], ['kinn', 'Kinn']];

  const REGLER = {
    lashes: p => `${chips('Stil', 'stil', Object.entries(BD.STILE).map(([v, s]) => [v, s.name]), p.stil, { bei: 'm-wert' })}<p class="erklaert">${esc(BD.STILE[p.stil].text)}</p>
      <div class="zonen"><div class="a-kopf"><h3>Längen in Millimetern</h3><span class="knoepfe eng">${knopf('Alle −1', { akt: 'm-alle', d: { n: -1 }, klasse: 'klein' })}${knopf('Alle +1', { akt: 'm-alle', d: { n: 1 }, klasse: 'klein' })}</span></div>
        <div class="zonen-reihe" role="group" aria-label="Zone wählen">${p.zonen.map((mm, i) => `<button type="button" data-akt="m-zone-nr" data-i="${i}" aria-pressed="${M.aktiv === i}" aria-label="Zone ${i + 1}, ${mm} Millimeter"><i style="height:${(mm - 5) * 6}px"></i><b>${mm}</b></button>`).join('')}</div>
        ${stufe(`Zone ${M.aktiv + 1}${M.aktiv === 0 ? ', innen' : M.aktiv === p.zonen.length - 1 ? ', außen' : ''}`, `${p.zonen[M.aktiv]} mm`, 'zone', -1, 1)}</div>
      ${chips('Curl', 'curl', Object.keys(BD.CURLS).map(c => [c, c, BD.zeichne.curlBild(c)]), p.curl, { bei: 'm-wert' })}<p class="erklaert">${esc(BD.CURLS[p.curl].text)}</p>
      ${chips('Volumen', 'volumen', BD.VOLUMEN, p.volumen, { bei: 'm-wert' })}${chips('Stärke in Millimetern', 'staerke', BD.STAERKEN, p.staerke, { bei: 'm-wert' })}
      ${+p.staerke >= .1 && p.volumen !== '1:1' ? `<p class="hinweis">${ic('warning', 1)}<span>${p.staerke} mm ist für Fächer schwer. Üblich sind bei ${p.volumen} 0.03 bis 0.07 mm.</span></p>` : ''}
      ${farbfeld('Farbe', 'farbe', Object.entries(BD.LASHFARBEN).map(([n, f]) => [n, n, f]), p.farbe)}${schalter('Untere Wimpern', 'unterlid', p.unterlid, { bei: 'm-wert' })}${text('Kleber', 'kleber', p.kleber, { placeholder: 'Name, Trockenzeit' })}`,
    nails: p => { const f = p.finger[M.aktiv], zweite = !['uni', 'babyboomer'].includes(f.d); return `${chips('Form', 'form', Object.entries(BD.FORMEN).map(([v, n]) => [v, n, BD.zeichne.formBild(v)]), p.form, { bei: 'm-wert' })}${chips('Länge', 'laenge', Object.keys(BD.LAENGEN), p.laenge, { bei: 'm-wert' })}
      ${chips('Was möchtest du gestalten?', 'finger', [['alle', 'Alle Finger'], ...BD.FINGER.map((x, i) => [i, x.n.replace('Kleiner Finger', 'Kleiner')])], M.alle ? 'alle' : M.aktiv, { bei: 'm-finger' })}
      ${farbfeld('Lack', 'f', BD.LACKE.map(([n, h]) => [h, n, h]), f.f, { bei: 'm-lack' })}${chips('Finish', 'fin', Object.entries(BD.FINISH), f.fin, { bei: 'm-lack' })}${chips('Design', 'd', Object.entries(BD.DESIGNS), f.d, { bei: 'm-lack' })}${zweite ? farbfeld('Zweite Farbe', 'f2', [['#FFFFFF', 'Weiß', '#FFFFFF'], ...BD.LACKE.map(([n, h]) => [h, n, h])], f.f2, { bei: 'm-lack' }) : ''}`; },
    haare: p => { const g = summe(p.rezept, r => r.g), v = g ? p.oxG / g : 0; return `${chips('Länge', 'laenge', Object.keys(BD.HAARLAENGEN), p.laenge, { bei: 'm-wert' })}${chips('Struktur', 'struktur', Object.keys(BD.STRUKTUR), p.struktur, { bei: 'm-wert' })}${chips('Technik', 'technik', Object.entries(BD.TECHNIKEN), p.technik, { bei: 'm-wert' })}
      ${farbfeld('Ansatz', 'ansatz', HF, p.ansatz)}${p.technik === 'global' ? '' : farbfeld(p.technik === 'straehnen' ? 'Strähnen' : 'Längen', 'laengen', HF, p.laengen)}${farbfeld('Spitzen', 'spitzen', HF, p.spitzen)}
      <div class="rezept"><h3>Rezeptur</h3>${p.rezept.map((r, i) => `<div class="rezept-zeile"><i style="--f:${BD.haarfarbe(r.nuance)}"></i>${wahl(`Nuance ${i + 1}`, 'nuance', HF.map(([c, n]) => [c, n]), r.nuance, { bei: 'm-rezept', id: 'rn' + i })}${feld('Gramm', 'g', komma(r.g), { inputmode: 'decimal', bei: 'm-rezept', id: 'rg' + i })}${BD.rund('x', `Nuance ${i + 1} entfernen`, 'm-rezept-weg', { i })}</div>`).join('')}
        ${knopf('Nuance hinzufügen', { akt: 'm-rezept-neu', i: 'plus', klasse: 'klein' })}
        ${chips('Oxidant', 'ox', [[1.9, '1,9 %'], [3, '3 %'], [6, '6 %'], [9, '9 %'], [12, '12 %']], p.ox, { bei: 'm-wert' })}${chips('Mischung', 'misch', [[1, '1:1'], [1.5, '1:1,5'], [2, '1:2']], [1, 1.5, 2].find(x => Math.abs(x - v) < .01) ?? '', { bei: 'm-misch' })}
        <p class="mischung"><b>${zahl(g + p.oxG)} g Mischung</b>${zahl(g)} g Farbe und ${zahl(p.oxG)} g Oxidant ${zahl(p.ox, 1)} %, ${p.dauer} Minuten einwirken</p>${stufe('Einwirkzeit', `${p.dauer} Min.`, 'dauer', -5, 5)}${stufe('Grauanteil', `${p.grau || 0} %`, 'grau', -10, 10)}</div>
      ${chips('Zustand', 'zustand', ['Gesund', 'Trockene Spitzen', 'Coloriert', 'Strapaziert'], p.zustand, { bei: 'm-wert' })}${text('Schnitt', 'schnitt', p.schnitt, { placeholder: 'Spitzen 2 cm, lange Stufen' })}`; },
    brows: p => `${chips('Form', 'form', Object.entries(BD.BROWFORMEN).map(([v, f]) => [v, f[0]]), p.form, { bei: 'm-wert' })}${chips('Fülle', 'fuelle', [['fein', 'Fein'], ['mittel', 'Mittel'], ['voll', 'Voll']], p.fuelle, { bei: 'm-wert' })}${farbfeld('Farbe', 'farbe', Object.entries(BD.BROWFARBEN).map(([n, f]) => [n, n, f]), p.farbe)}${chips('Technik', 'technik', Object.entries(BD.BROWTECHNIK), p.technik, { bei: 'm-wert' })}
      <div class="masse"><h3>Maße</h3>${stufe('Länge', `${p.mass.laenge} mm`, 'mass.laenge', -1, 1)}${stufe('Höhe am Bogen', `${p.mass.hoehe} mm`, 'mass.hoehe', -1, 1)}${stufe('Abstand zur anderen Braue', `${p.mass.abstand} mm`, 'mass.abstand', -1, 1)}${stufe('Einwirkzeit', `${p.dauer} Min.`, 'dauer', -1, 1)}</div>`,
    kosmetik: p => `${chips('Hauttyp', 'hauttyp', ['Normale Haut', 'Mischhaut', 'Trockene Haut', 'Fettige Haut', 'Empfindliche Haut'], p.hauttyp, { bei: 'm-wert' })}${chips('Zone', 'zone', WIRKT, M.aktiv, { bei: 'm-hautzone' })}${chips(`Zustand ${WIRKT.find(z => z[0] === M.aktiv)[1]}`, 'zustand', Object.entries(BD.HAUTZUSTAND).map(([v, z]) => [v, z[0], z[1] ? `<i class="tupfen" style="--f:${z[1]}"></i>` : '']), p.zonen[M.aktiv] || 'normal', { bei: 'm-hautwert' })}
      <div class="ablauf"><div class="a-kopf"><h3>Ablauf</h3><span class="leise">${wort(summe(p.ablauf, s => s.min), 'Minute', 'Minuten')}</span></div><ol>${p.ablauf.map((s, i) => `<li>${feld(`Schritt ${i + 1}`, 'text', s.text, { bei: 'm-ablauf', id: 'at' + i })}${feld('Minuten', 'min', s.min, { inputmode: 'numeric', bei: 'm-ablauf', id: 'am' + i })}${BD.rund('x', `Schritt ${i + 1} entfernen`, 'm-ablauf-weg', { i })}${feld(`Produkt für Schritt ${i + 1}`, 'produkt', s.produkt, { bei: 'm-ablauf', id: 'ap' + i, placeholder: 'Produkt', klasse: 'stumm' })}</li>`).join('')}</ol>${knopf('Schritt hinzufügen', { akt: 'm-ablauf-neu', i: 'plus', klasse: 'klein' })}</div>${text('Pflege für zu Hause', 'heim', p.heim, { zeilen: 2 })}`
  };

  seite('mapping', { titel: ([kid, b]) => L.finde(BD.S, 'kundinnen', kid) && TITEL[b] ? TITEL[b] : null, zurueck: ([kid]) => 'kundin-' + kid, gehoertZu: 'kundinnen', funktion: 'mapping', eingabe: true, wozu: 'Halte Längen, Curls, Farben und Rezepturen je Kundin fest.',
    aktionen: ([kid, b]) => { oeffne(kid, b); return `<button type="button" class="knopf lack klein" data-akt="m-speichern"${geaendert() ? '' : ' disabled'}>${geaendert() ? 'Speichern' : 'Gespeichert'}</button>`; },
    kopf: () => `<p>${esc(L.voll(K()))}${M.p.datum ? `, Stand ${fDatum(M.p.datum)}` : ''}</p>`,
    inhalt: () => { const k = K(), { b, p } = M, lager = BD.S.lager.filter(l => l.bereich === b);
      return `<div class="mapping"><div class="m-bild" data-akt="m-tippen">${BD.zeichne[{ lashes: 'auge', nails: 'hand', haare: 'haare', brows: 'braue', kosmetik: 'gesicht' }[b]]({ ...p, haut: k.haut, auge: k.auge }, { karte: 1, aktiv: b === 'nails' && M.alle ? null : M.aktiv })}</div>
        <div class="m-regler form">${k.allergien?.length ? `<p class="allergie">${ic('warning', 1)}<span>${esc(k.allergien.join(', '))}</span></p>` : ''}${REGLER[b](p)}
        ${lager.length ? chips('Verwendete Produkte', 'produkte', lager.map(l => [l.id, l.name.split(',')[0]]), p.produkte, { viele: 1, bei: 'm-wert' }) : ''}${text('Besonderheiten und Wünsche', 'notiz', p.notiz, { zeilen: 3 })}
        ${L.imPaket(BD.S, 'galerie') ? knopf('Zeichnung in die Galerie legen', { akt: 'm-galerie', i: 'images' }) : ''}
        ${p.verlauf?.length ? `<div><h3 class="abstand">Frühere Versionen</h3><div class="liste abstand">${p.verlauf.map((v, i) => BD.zeile({ i: 'arrow-counter-clockwise', titel: fDatum(v.datum), sub: esc(BD.profilKurz(b, v)), akt: 'm-version', d: { i } })).join('')}</div></div>` : ''}</div></div>`; },
    nach: () => BD.$$('.lacke > div').forEach(r => { const a = r.querySelector(':checked')?.parentElement; if (a) r.scrollLeft = a.offsetLeft - r.offsetLeft - r.clientWidth / 2 + 20; }) });
  const neu = () => BD.zeige();

  aktionen['m-wert'] = (d, el) => { const n = el.name.replace('[]', ''), p = M.p; if (n === 'stil') { const a = Math.min(...p.zonen), z = Math.max(...p.zonen); p.stil = el.value; p.zonen = BD.stilZonen(el.value, a, Math.max(z, a + 2)); } else if (el.name.endsWith('[]')) p[n] = el.checked ? [...(p[n] || []), el.value] : p[n].filter(x => x !== el.value); else p[n] = el.type === 'checkbox' ? el.checked : n === 'ox' ? +el.value : el.value; if (p.technik === 'global' && ['ansatz', 'technik'].includes(n)) p.laengen = p.ansatz; neu(); };
  const speichernKnopf = () => { const k = BD.$('[data-akt=m-speichern]'); if (k) { k.disabled = !geaendert(); k.textContent = geaendert() ? 'Speichern' : 'Gespeichert'; } };
  aktionen['m-text'] = (d, el) => { M.p[el.name] = el.value; speichernKnopf(); };
  aktionen['m-tippen'] = (d, el, e) => { const z = e.target.closest('[data-zone]'), f = e.target.closest('[data-finger]'); if (f) { M.aktiv = +f.dataset.finger; M.alle = false; } else if (z) M.aktiv = M.b === 'lashes' ? +z.dataset.zone : z.dataset.zone; else return; neu(); };
  aktionen['m-zone-nr'] = d => { M.aktiv = +d.i; neu(); };
  aktionen['m-alle'] = d => { M.p.zonen = M.p.zonen.map(z => Math.min(16, Math.max(6, z + +d.n))); neu(); };
  const GRENZEN = { zone: [6, 16], dauer: [1, 90], grau: [0, 100], 'mass.laenge': [30, 70], 'mass.hoehe': [4, 18], 'mass.abstand': [15, 45] };
  aktionen['m-stufe'] = d => { const [a, z] = GRENZEN[d.name], g = v => Math.min(z, Math.max(a, v + +d.n)); if (d.name === 'zone') M.p.zonen[M.aktiv] = g(M.p.zonen[M.aktiv]); else if (d.name.startsWith('mass.')) M.p.mass[d.name.slice(5)] = g(M.p.mass[d.name.slice(5)]); else M.p[d.name] = g(M.p[d.name] || 0); neu(); };
  aktionen['m-finger'] = d => { M.alle = d.wert === 'alle'; if (!M.alle) M.aktiv = +d.wert; neu(); };
  aktionen['m-lack'] = (d, el) => { M.p.finger.forEach((f, i) => { if (M.alle || i === M.aktiv) f[el.name] = el.value; }); neu(); };
  aktionen['m-hautzone'] = d => { M.aktiv = d.wert; neu(); };
  aktionen['m-hautwert'] = d => { M.p.zonen[M.aktiv] = d.wert; neu(); };
  const verhaeltnis = p => { const g = summe(p.rezept, r => r.g); return g ? p.oxG / g : 2; };
  aktionen['m-misch'] = d => { M.p.oxG = Math.round(summe(M.p.rezept, r => r.g) * +d.wert); neu(); };
  aktionen['m-rezept'] = (d, el) => { const v = verhaeltnis(M.p), r = M.p.rezept[+el.id.slice(2)]; if (el.name === 'g') r.g = num(el.value); else r.nuance = el.value; M.p.oxG = Math.round(summe(M.p.rezept, x => x.g) * v); setTimeout(neu); };
  aktionen['m-rezept-neu'] = () => { const v = verhaeltnis(M.p); M.p.rezept.push({ nuance: '7/0', g: 20 }); M.p.oxG = Math.round(summe(M.p.rezept, x => x.g) * v); neu(); };
  aktionen['m-rezept-weg'] = d => { const v = verhaeltnis(M.p); M.p.rezept.splice(+d.i, 1); M.p.oxG = Math.round(summe(M.p.rezept, x => x.g) * v); neu(); };
  aktionen['m-ablauf'] = (d, el) => { const s = M.p.ablauf[+el.id.slice(2)]; s[el.name] = el.name === 'min' ? num(el.value) : el.value; speichernKnopf(); };
  aktionen['m-ablauf-neu'] = () => { M.p.ablauf.push({ text: '', min: 10, produkt: '' }); neu(); BD.$('#at' + (M.p.ablauf.length - 1))?.focus(); };
  aktionen['m-ablauf-weg'] = d => { M.p.ablauf.splice(+d.i, 1); neu(); };
  aktionen['m-galerie'] = () => { const { b, p } = M, k = K(), { verlauf, produkte, notiz, ...bild } = klon(p); BD.aendern('In der Galerie abgelegt', S => { S.galerie.unshift({ id: BD.neu('b'), kat: { lashes: 'Lash-Inspiration', nails: 'Nageldesigns', haare: 'Frisuren' }[b] || 'Brows und Kosmetik', titel: `${TITEL[b]} ${k.vor}`, bild: { art: { lashes: 'auge', nails: 'hand', haare: 'haare', brows: 'braue', kosmetik: 'gesicht' }[b], p: { ...bild, haut: k.haut, auge: k.auge } }, vorher: null, kid: k.id, did: '', datum: heute(), fav: false }); }); };
  aktionen['m-speichern'] = () => {
    const { kid, b, p, alt } = M, vorher = alt && JSON.parse(alt); M = null;
    BD.aendern(`${TITEL[b]} gespeichert`, S => { const k = L.finde(S, 'kundinnen', kid); let verlauf = p.verlauf || []; if (vorher && vorher.datum !== heute()) { const { verlauf: weg, ...v } = vorher; verlauf = [v, ...verlauf].slice(0, 8); } k.profile[b] = { ...p, verlauf, datum: heute() }; });
  };
  blaetter.version = ({ i }) => { const k = K(), v = M.p.verlauf[i]; return { titel: `Stand ${fDatum(v.datum)}`, inhalt: `<div class="g-gross quer">${BD.zeichne[{ lashes: 'auge', nails: 'hand', haare: 'haare', brows: 'braue', kosmetik: 'gesicht' }[M.b]]({ ...v, haut: k.haut, auge: k.auge }, { karte: 1 })}</div><p class="fliess abstand">${esc(BD.profilKurz(M.b, v))}</p>${v.notiz ? `<p class="notiz">${esc(v.notiz)}</p>` : ''}`, fuss: knopf('Diese Version übernehmen', { akt: 'm-version-ja', d: { i }, art: 'haupt' }) }; };
  aktionen['m-version'] = d => BD.blatt('version', { i: +d.i });
  aktionen['m-version-ja'] = d => { M.p = { ...klon(M.p.verlauf[+d.i]), verlauf: M.p.verlauf, datum: M.p.datum }; BD.blattZu(true); neu(); BD.meldung('Übernommen. Mit „Speichern“ wird es fest.'); };
}
