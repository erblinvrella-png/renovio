'use strict';
/* BeautyDesk – Termine: ansehen, eintragen, verschieben, absagen, abschließen und kassieren */
{
  const { esc, ic, heute, minuten, uhr, plusTage, tag, fKurz, fLang, fRel, fDauer, geld, summe, wort, feiertag, knopf, zeile, feld, wahl, chips, schalter, avatar, blaetter, aktionen, formulare, live, num, BEREICHE } = BD, L = BD.logik;
  const T = id => L.finde(BD.S, 'termine', id), K = id => L.finde(BD.S, 'kundinnen', id), D = id => L.finde(BD.S, 'dienste', id), P = id => L.finde(BD.S, 'team', id);
  const amTag = d => { const r = fRel(d); return /,/.test(r) ? r : `${r}, ${fKurz(d)}`; };
  const allergie = k => k?.allergien?.length ? `<p class="allergie">${ic('warning', 1)}<span>${esc(k.allergien.join(', '))}</span></p>` : '';
  const kann = b => BD.S.team.filter(p => p.aktiv && p.bereiche.includes(b));

  /* ================= Ansehen ================= */
  const balken = t => `<div class="t-balken s-${t.status}" data-b="${L.bereichVon(BD.S, t)}"><b>${t.von} bis ${uhr(L.bis(t))}</b><span>${amTag(t.datum)}</span><small>${fDauer(t.dauer)}${P(t.mid) ? ' bei ' + esc(P(t.mid).name) : ''}</small></div>`;
  blaetter.termin = ({ id }) => {
    const S = BD.S, t = T(id); if (!t) return null;
    const k = K(t.kid), b = L.bereichVon(S, t), d = D(t.did), rest = L.rest(t), offen = ['bestaetigt', 'ausstehend'].includes(t.status), bild = L.imPaket(S, 'mapping') ? BD.profilBild(k, b) : '';
    const posten = [[d?.name || 'Behandlung', t.preis - summe(t.extras, e => L.finde(S, 'extras', e)?.preis)], ...t.extras.map(e => L.finde(S, 'extras', e)).filter(Boolean).map(e => [e.name, e.preis])];
    const mehr = offen ? [['swap', 'Verschieben', 'verschieben'], ['pencil-simple', 'Bearbeiten', 'termin-bearbeiten'], ['calendar-x', 'Absagen', 'absagen'], ['prohibit', 'Nicht erschienen', 'noshow']] : t.status === 'fertig' ? [['calendar-plus', 'Nächster Termin', 'wieder'], ['pencil-simple', 'Bearbeiten', 'termin-bearbeiten'], ...(L.imPaket(S, 'bewertungen') && !S.bewertungen.some(x => x.tid === t.id) ? [['star', 'Bewertung', 'bewertung-neu']] : []), ['arrow-u-up-left', 'Wieder öffnen', 'termin-oeffnen']] : [['calendar-plus', 'Neuer Termin', 'wieder'], ['arrow-u-up-left', 'Wieder eintragen', 'termin-oeffnen'], ['trash', 'Löschen', 'termin-weg']];
    return { titel: L.voll(k), inhalt: `${balken(t)}
      ${zeile({ vorn: k ? avatar(k) : '', titel: 'Kundenkarte', sub: esc([k?.tel, BD.S.termine.filter(x => x.kid === t.kid && x.status === 'fertig').length ? `${wort(L.besuche(S, t.kid).length, 'Besuch', 'Besuche')}` : 'Neukundin'].filter(Boolean).join(', ')), rechts: ic('caret-right'), akt: 'gehe', d: { hash: 'kundin-' + t.kid }, klasse: 'karte-zeile' })}
      <div class="t-marken">${BD.status(t)}${t.online ? `<span class="status">${ic('device-mobile')}Online gebucht</span>` : ''}</div>${allergie(k)}
      ${t.notiz ? `<p class="notiz">${esc(t.notiz)}</p>` : ''}
      <dl class="rechnung">${posten.map(([n, p]) => `<div><dt>${esc(n)}</dt><dd>${geld(p)}</dd></div>`).join('')}
        ${t.anzahlung?.betrag ? `<div><dt>Anzahlung${t.anzahlung.am ? `, ${fKurz(t.anzahlung.am)}` : ''}</dt><dd>${t.anzahlung.am ? '−' + geld(t.anzahlung.betrag) : offen ? `<button type="button" class="text-knopf" data-akt="anzahlung" data-id="${t.id}">${geld(t.anzahlung.betrag)} erhalten</button>` : 'nicht gezahlt'}</dd></div>` : ''}
        ${t.zahlung?.gutschein ? `<div><dt>Gutschein ${esc(t.zahlung.gutschein.code)}</dt><dd>−${geld(t.zahlung.gutschein.betrag)}</dd></div>` : ''}
        <div class="gesamt"><dt>${t.zahlung ? `Bezahlt, ${esc(t.zahlung.art)}` : L.belegt(t) ? 'Noch offen' : 'Status'}</dt><dd>${t.zahlung ? geld(t.zahlung.betrag) : L.belegt(t) ? geld(rest) : BD.zahlung(t)}</dd></div>${t.zahlung?.trinkgeld ? `<div><dt>Trinkgeld</dt><dd>${geld(t.zahlung.trinkgeld)}</dd></div>` : ''}</dl>
      ${bild ? `<button type="button" class="t-bild" data-akt="gehe" data-hash="mapping-${t.kid}-${b}" aria-label="Behandlungsprofil öffnen">${bild}<span><b>${esc(BD.profilKurz(b, k.profile[b]))}</b>${ic('caret-right')}</span></button>` : ''}
      <div class="kacheln klein">${mehr.map(([i, x, a]) => `<button type="button" data-akt="${a}" data-id="${t.id}">${ic(i)}<span>${x}</span></button>`).join('')}</div>`,
    fuss: t.status === 'ausstehend' ? knopf('Ablehnen', { akt: 'absagen', d: { id: t.id } }) + knopf('Bestätigen', { akt: 'bestaetigen', d: { id: t.id }, art: 'haupt' })
      : t.status === 'bestaetigt' ? knopf('Abschließen und kassieren', { akt: 'kasse', d: { id: t.id }, art: 'haupt' }) : t.status === 'fertig' && !t.zahlung && rest > 0 ? knopf(`${geld(rest)} kassieren`, { akt: 'kasse', d: { id: t.id }, art: 'haupt' }) : '' };
  };
  aktionen.termin = d => BD.blatt('termin', { id: d.id });
  aktionen.bestaetigen = d => { BD.blattZu(true); BD.aendern('Termin bestätigt', () => { T(d.id).status = 'bestaetigt'; }); };
  aktionen.anzahlung = d => BD.aendern('Anzahlung eingetragen', () => { T(d.id).anzahlung.am = heute(); });
  aktionen.noshow = d => { BD.blattZu(true); BD.aendern(T(d.id).anzahlung?.am ? 'Als nicht erschienen eingetragen, Anzahlung bleibt bei dir' : 'Als nicht erschienen eingetragen', () => { T(d.id).status = 'noshow'; }); };
  aktionen['termin-oeffnen'] = d => BD.aendern('Termin ist wieder offen', S => { const t = T(d.id); gutscheinZurueck(S, t); materialBuchen(S, t, 1); t.status = 'bestaetigt'; t.zahlung = null; });
  aktionen['termin-weg'] = d => { BD.blattZu(true); BD.aendern('Termin gelöscht', S => { S.termine = S.termine.filter(t => t.id !== d.id); }); };

  /* ================= Absagen, danach Warteliste anbieten ================= */
  blaetter.absagen = ({ id }) => {
    const t = T(id); if (!t) return null; const stunden = (tag(t.datum).getTime() + minuten(t.von) * 6e4 - Date.now()) / 36e5, spaet = stunden < BD.S.studio.stornoStunden, bezahlt = L.angezahlt(t);
    return { titel: 'Termin absagen', inhalt: `${balken(t)}<p class="fliess abstand">${bezahlt ? (spaet ? `Die Absage kommt weniger als ${BD.S.studio.stornoStunden} Stunden vorher. Nach deinen Regeln darfst du die Anzahlung von ${geld(bezahlt)} behalten.` : `Die Absage ist rechtzeitig. Nach deinen Regeln bekommt ${esc(K(t.kid)?.vor || 'die Kundin')} die Anzahlung von ${geld(bezahlt)} zurück.`) : `Der Platz wird wieder frei. ${esc(K(t.kid)?.vor || 'Die Kundin')} bleibt in deiner Kartei.`}</p>`,
      fuss: bezahlt ? knopf('Zurückzahlen', { akt: 'absagen-ja', d: { id, zurueck: 1 }, art: spaet ? 'neben' : 'haupt' }) + knopf('Behalten', { akt: 'absagen-ja', d: { id }, art: spaet ? 'haupt' : 'neben' }) : knopf('Termin absagen', { akt: 'absagen-ja', d: { id }, art: 'gefahr' }) };
  };
  aktionen.absagen = d => BD.blatt('absagen', { id: d.id });
  aktionen['absagen-ja'] = d => {
    BD.blattZu(true); BD.aendern(d.zurueck ? 'Abgesagt, Anzahlung zurückgezahlt' : 'Termin abgesagt', () => { const t = T(d.id); t.status = 'abgesagt'; if (d.zurueck) t.anzahlung = { ...t.anzahlung, am: null, erstattet: heute() }; });
    const t = T(d.id); if (!L.vorbei(t) && L.imPaket(BD.S, 'warteliste') && L.passendeWartende(BD.S, t).length) BD.blatt('platzfrei', { id: t.id });
  };
  blaetter.platzfrei = ({ id }) => { const t = T(id); if (!t || L.belegt(t)) return null; const l = L.passendeWartende(BD.S, t); return { titel: 'Der Platz ist wieder frei', inhalt: `<p class="fliess">${amTag(t.datum)} um ${t.von}, ${fDauer(t.dauer)} ${l.length === 1 ? 'Diese Kundin wartet' : 'Diese Kundinnen warten'} auf einen passenden Termin:</p><div class="liste abstand">${l.map(w => zeile({ vorn: avatar(K(w.kid)), titel: L.voll(K(w.kid)), sub: esc(D(w.did)?.name || ''), rechts: ic('calendar-plus'), akt: 'warte-eintragen', d: { id: w.id, datum: t.datum, von: t.von, mid: t.mid } })).join('')}</div>` }; };
  aktionen['warte-eintragen'] = d => { const w = L.finde(BD.S, 'warteliste', d.id); BD.blattZu(true); aktionen['termin-neu']({ kid: w.kid, did: w.did, mid: d.mid || w.mid, datum: d.datum, von: d.von, warte: w.id }); };

  /* ================= Freie Zeiten wählen (Verschieben, Eintragen, Buchungsseite) ================= */
  BD.zeitwahl = ({ mids, dauer, datum, von, mid, ohne, akt, tage = 28, ab = heute() }) => {
    const S = BD.S, frei = d => mids.flatMap(m => L.freieZeiten(S, { datum: d, mid: m, dauer, schritt: 30, ohne }).map(v => ({ v, m }))), alle = Array.from({ length: tage }, (_, i) => plusTage(ab, i)).map(d => [d, frei(d)]);
    const gew = alle.find(([d, f]) => d === datum && f.length) || alle.find(([, f]) => f.length); if (!gew) return `<p class="hinweis ruhig">${ic('calendar-x')}<span>In den nächsten ${tage} Tagen ist für diese Dauer nichts frei.</span></p>`;
    const eindeutig = [...new Map(gew[1].sort((a, b) => a.v < b.v ? -1 : a.v > b.v ? 1 : 0).map(x => [x.v, x]).reverse()).values()].reverse(), teil = [['Vormittag', x => x.v < '12:00'], ['Nachmittag', x => x.v >= '12:00' && x.v < '17:00'], ['Abend', x => x.v >= '17:00']];
    return `<div class="tagwahl" role="group" aria-label="Tag wählen">${alle.map(([d, f], i) => `${i && d.endsWith('-01') ? `<span class="tw-monat">${BD.fMonatKurz(d.slice(0, 7))}</span>` : ''}<button type="button" id="tw-${d}" data-akt="${akt}-tag" data-datum="${d}" aria-pressed="${d === gew[0]}"${f.length ? '' : ' disabled'} aria-label="${fLang(d)}, ${f.length ? wort(new Set(f.map(x => x.v)).size, 'freie Zeit', 'freie Zeiten') : feiertag(d) || 'nichts frei'}"><small>${tag(d).toLocaleDateString('de-DE', { weekday: 'short' }).replace('.', '')}</small><b>${+d.slice(8)}</b></button>`).join('')}</div>
      <p class="tw-tag">${fLang(gew[0])}</p>${teil.map(([n, f]) => { const l = eindeutig.filter(f); return l.length ? `<div class="zeiten"><span>${n}</span><div>${l.map(x => `<button type="button" data-akt="${akt}" data-datum="${gew[0]}" data-von="${x.v}" data-mid="${x.m}" aria-pressed="${gew[0] === datum && x.v === von && (!mid || mid === x.m)}">${x.v}</button>`).join('')}</div></div>` : ''; }).join('')}`;
  };
  const mitteTagwahl = d => { const a = BD.$('.tagwahl [aria-pressed=true]', d); if (a) a.parentElement.scrollLeft = a.offsetLeft - a.parentElement.clientWidth / 2 + 26; };

  let V = null;
  blaetter.verschieben = ({ id }) => {
    const t = T(id); if (!t) return null; const b = L.bereichVon(BD.S, t), wer = kann(b); V = V?.id === id ? V : { id, mid: t.mid, datum: t.datum };
    return { titel: 'Termin verschieben', inhalt: `<p class="fliess">${esc(L.voll(K(t.kid)))}, ${esc(L.terminText(BD.S, t))}. Bisher ${amTag(t.datum)} um ${t.von}.</p>${wer.length > 1 ? chips('Bei wem?', 'vmid', wer.map(p => [p.id, p.name.split(' ')[0]]), V.mid, { bei: 'v-mid', klasse: 'abstand' }) : ''}<div class="abstand">${BD.zeitwahl({ mids: [V.mid], dauer: t.dauer, datum: V.datum, ohne: id, akt: 'v-zeit' })}</div>`, nach: mitteTagwahl };
  };
  aktionen.verschieben = d => { V = null; BD.blatt('verschieben', { id: d.id }); };
  aktionen['v-mid'] = d => { V.mid = d.wert; BD.zeigeBlatt(); };
  aktionen['v-zeit-tag'] = d => { V.datum = d.datum; BD.zeigeBlatt(); };
  aktionen['v-zeit'] = d => { const id = V.id; BD.blattZu(true); BD.aendern(`Verschoben auf ${amTag(d.datum)} um ${d.von}`, S => { const t = T(id); Object.assign(t, { datum: d.datum, von: d.von, mid: d.mid }); if (t.status === 'ausstehend') t.status = 'bestaetigt'; delete S.erledigt['t-' + id]; }); };

  /* ================= Eintragen und bearbeiten ================= */
  let E = null;
  const rechne = () => { if (!E.did) return; if (!E.preisFest) E.preis = L.preisVon(BD.S, E.did, E.extras); if (!E.dauerFest) E.dauer = L.dauerVon(BD.S, E.did, E.extras); };
  /* Kennt BeautyDesk die Kundin, sind Behandlung, Mitarbeiterin und Zeitraum schon ausgefüllt */
  function vorbelegen() {
    const S = BD.S, l = L.letzterBesuch(S, E.kid), r = L.rhythmus(S, E.kid);
    if (!E.did && l) { E.did = l.did === 'l2' && D('l3') ? 'l3' : l.did; if (!E.mid) E.mid = l.mid; }
    if (!D(E.did)) E.did = ''; if (E.did && !E.datum && r) { const z = plusTage(r.zuletzt, r.tage); E.datum = z > heute() ? z : ''; } mitarbeiterin(); rechne();
  }
  function mitarbeiterin() { if (!E.did) return; const w = kann(D(E.did).bereich); if (!w.some(p => p.id === E.mid)) E.mid = w[0]?.id || ''; }
  const bereiche = () => Object.keys(BEREICHE).filter(b => BD.S.dienste.some(d => d.bereich === b));
  const vorschlaege = q => { const S = BD.S, f = BD.klein(q); if (f) return S.kundinnen.filter(k => BD.klein(L.voll(k)).includes(f) || (k.tel || '').replace(/\s/g, '').includes(f.replace(/\s/g, ''))).slice(0, 6);
    const w = L.wiederbuchungen(S).map(x => x.k), h = L.termineAm(S, heute()).filter(t => t.status === 'fertig' && !L.naechsterTermin(S, t.kid)).map(t => K(t.kid)); return [...new Set([...h, ...w])].filter(Boolean).slice(0, 5); };
  const treffer = q => { const l = vorschlaege(q); return `${!q && l.length ? '<p class="leise klein-text">Ohne neuen Termin</p>' : ''}${l.length ? `<div class="liste">${l.map(k => zeile({ vorn: avatar(k), titel: L.voll(k), sub: esc(k.tel || ''), akt: 'tf-kundin', d: { id: k.id } })).join('')}</div>` : q ? `<p class="leise">Niemand mit „${esc(q)}“ gefunden.</p>` : ''}`; };
  const hinweis = () => { const f = E.datum && E.von && E.mid ? L.konflikt(BD.S, E) : null; return f ? `<p class="hinweis">${ic('warning', 1)}<span>${esc(f)} Du kannst trotzdem speichern.</span></p>` : ''; };
  const knopftext = () => E.id ? 'Änderungen speichern' : E.datum && E.von ? `${fKurz(E.datum)} um ${E.von} eintragen` : 'Termin eintragen';
  const wert = (titel, sub, akt) => `<div class="gewaehlt"><span><b>${titel}</b>${sub ? `<small>${sub}</small>` : ''}</span><button type="button" class="text-knopf" data-akt="${akt}">Ändern</button></div>`;

  blaetter['termin-form'] = () => {
    const S = BD.S, k = K(E.kid), d = D(E.did), b = d?.bereich, wer = d ? kann(b) : [], ex = d ? S.extras.filter(x => x.bereich === b) : []; let i = '';
    i += `<section class="schritt"><h3>Wer kommt?</h3>${k ? wert(esc(L.voll(k)), esc(k.tel || ''), 'tf-kundin-neu') + allergie(k) : E.neu ? `<div class="reihe">${feld('Vorname', 'vor', E.neu.vor, { bei: 'tf-neu', required: true, 'data-fokus': true })}${feld('Nachname', 'nach', E.neu.nach, { bei: 'tf-neu' })}</div>${feld('Telefon', 'tel', E.neu.tel, { typ: 'tel', bei: 'tf-neu' })}<button type="button" class="text-knopf" data-akt="tf-suche">Lieber in der Kartei suchen</button>` : `<label class="suchfeld">${ic('magnifying-glass')}<span class="nur-vorlesen">Kundin suchen</span><input type="search" id="tf-q" data-live="tf-suche" value="${esc(E.suche)}" placeholder="Name oder Telefon" autocomplete="off"></label><div id="tf-treffer">${treffer(E.suche)}</div>${knopf('Neue Kundin', { akt: 'tf-anlegen', i: 'user-plus' })}`}</section>`;
    if (k || E.neu) i += `<section class="schritt"><h3>Was wird gemacht?</h3>${d ? wert(esc(d.name), `${fDauer(d.dauer)}, ${d.ab ? 'ab ' : ''}${geld(d.preis)}`, 'tf-dienst-neu') : `${bereiche().length > 1 ? BD.filter('tf-bereich', bereiche().map(x => [x, BEREICHE[x].name]), E.bereich, 'Bereich') : ''}<div class="liste">${S.dienste.filter(x => x.bereich === E.bereich).map(x => zeile({ titel: x.name, sub: fDauer(x.dauer), rechts: `${x.ab ? '<small>ab</small>' : ''}${geld(x.preis)}`, akt: 'tf-dienst', d: { id: x.id } })).join('')}</div>`}
      ${ex.length ? chips('Dazu', 'extras', ex.map(x => [x.id, `${x.name} +${geld(x.preis)}`]), E.extras, { viele: 1, bei: 'tf-extras' }) : ''}</section>`;
    if (d && (k || E.neu)) i += `<section class="schritt"><h3>Wann?</h3>${wer.length > 1 ? chips('Bei wem', 'mid', wer.map(p => [p.id, p.name.split(' ')[0]]), E.mid, { bei: 'tf-mid', stumm: 1 }) : wer.length ? '' : `<p class="hinweis">${ic('warning', 1)}<span>Für ${BEREICHE[b].name} ist im Team niemand eingetragen.</span></p>`}
      ${wer.length ? BD.zeitwahl({ mids: [E.mid], dauer: E.dauer, datum: E.datum, von: E.von, ohne: E.id, akt: 'tf-zeit' }) : ''}
      <details class="mehr"${E.frei ? ' open' : ''}><summary>${ic('caret-down')}Andere Uhrzeit eingeben</summary><div class="reihe">${feld('Datum', 'datum', E.datum, { typ: 'date', bei: 'tf-frei' })}${feld('Uhrzeit', 'von', E.von, { typ: 'time', step: 300, bei: 'tf-frei' })}</div></details><div id="tf-hinweis">${hinweis()}</div></section>
      <section class="schritt"><h3>Details</h3><div class="reihe">${feld('Preis', 'preis', BD.betrag(E.preis), { inputmode: 'decimal', einheit: '€', bei: 'tf-wert' })}${wahl('Dauer', 'dauer', Array.from({ length: 24 }, (_, i) => (i + 1) * 15).concat([5, 10, 20, 25, 35, 40, 50, 55, 65, 70, 80, 85, 95, 100, 110, 130, 145, 160, 170, 190, 200].includes(E.dauer) ? [E.dauer] : []).sort((x, y) => x - y).map(m => [m, fDauer(m)]), E.dauer, { bei: 'tf-dauer' })}</div>
      ${!E.id && L.anzahlungFuer(S, E.did, num(E.preis)) ? schalter(`Anzahlung von ${geld(L.anzahlungFuer(S, E.did, num(E.preis)))} verlangen`, 'anz', E.anz, { bei: 'tf-anz' }) : ''}${feld('Notiz', 'notiz', E.notiz, { zeilen: 2, bei: 'tf-wert' })}</section>`;
    return { titel: E.id ? 'Termin bearbeiten' : 'Neuer Termin', inhalt: `<form id="tf" data-form="termin" class="termin-form">${i}</form>`, fuss: d ? `<button type="submit" form="tf" class="knopf haupt" id="tf-knopf">${knopftext()}</button>` : '', nach: mitteTagwahl };
  };
  aktionen['termin-neu'] = d => { E = { kid: d.kid || '', did: d.did || '', extras: [], mid: d.mid || BD.S.ansicht || '', datum: d.datum || '', von: d.von || '', dauer: 60, preis: 0, notiz: '', suche: '', anz: true, frei: !!d.von, warte: d.warte || '', bereich: (P(d.mid) || P(BD.S.ansicht) || BD.S.team[0]).bereiche.find(b => bereiche().includes(b)) || bereiche()[0] }; if (E.kid) vorbelegen(); BD.blattZu(true); BD.blatt('termin-form'); };
  aktionen['termin-bearbeiten'] = d => { const t = T(d.id); E = { ...BD.klon(t), suche: '', bereich: L.bereichVon(BD.S, t), preisFest: true, dauerFest: true, frei: true }; BD.blatt('termin-form'); };
  aktionen.wieder = d => { const t = T(d.id); BD.blattZu(true); aktionen['termin-neu']({ kid: t.kid }); };
  const neuZeigen = () => BD.zeigeBlatt();
  live['tf-suche'] = v => { E.suche = v; BD.$('#tf-treffer').innerHTML = treffer(v); };
  aktionen['tf-kundin'] = d => { E.kid = d.id; E.neu = null; E.did = ''; vorbelegen(); neuZeigen(); };
  aktionen['tf-kundin-neu'] = () => { E.kid = ''; E.suche = ''; neuZeigen(); BD.$('#tf-q')?.focus(); };
  aktionen['tf-anlegen'] = () => { if (!L.platzFuerKundin(BD.S)) return BD.blatt('voll'); const [vor = '', ...n] = E.suche && !/\d/.test(E.suche) ? E.suche.trim().split(/\s+/) : []; E.neu = { vor, nach: n.join(' '), tel: /\d{4}/.test(E.suche) ? E.suche : '' }; neuZeigen(); BD.$('#f-vor')?.focus(); };
  aktionen['tf-suche'] = () => { E.neu = null; neuZeigen(); };
  aktionen['tf-neu'] = (d, el) => { E.neu[el.name] = el.value.trim(); };
  aktionen['tf-bereich'] = d => { E.bereich = d.wert; neuZeigen(); };
  aktionen['tf-dienst'] = d => { E.did = d.id; E.extras = []; E.preisFest = E.dauerFest = false; mitarbeiterin(); rechne(); neuZeigen(); };
  aktionen['tf-dienst-neu'] = () => { E.bereich = D(E.did)?.bereich || E.bereich; E.did = ''; neuZeigen(); };
  aktionen['tf-extras'] = (d, el) => { E.extras = el.checked ? [...E.extras, el.value] : E.extras.filter(x => x !== el.value); E.preisFest = E.dauerFest = false; rechne(); neuZeigen(); };
  aktionen['tf-mid'] = d => { E.mid = d.wert; if (!E.frei) E.von = ''; neuZeigen(); };
  aktionen['tf-anz'] = d => { E.anz = d.wert; };
  aktionen['tf-dauer'] = d => { E.dauer = +d.wert; E.dauerFest = true; neuZeigen(); };
  aktionen['tf-zeit-tag'] = d => { E.datum = d.datum; E.von = ''; neuZeigen(); };
  aktionen['tf-zeit'] = d => { Object.assign(E, { datum: d.datum, von: d.von, mid: d.mid }); neuZeigen(); };
  aktionen['tf-frei'] = (d, el) => { E[el.name] = el.value; E.frei = true; BD.$('#tf-hinweis').innerHTML = hinweis(); BD.$('#tf-knopf').textContent = knopftext(); };
  aktionen['tf-wert'] = (d, el) => { if (el.name === 'preis') { E.preis = num(el.value); E.preisFest = true; } else E[el.name] = el.value; };
  formulare.termin = w => {
    if (E.neu) E.neu = { vor: w.vor, nach: w.nach, tel: w.tel }; Object.assign(E, { notiz: w.notiz, preis: num(w.preis), datum: w.datum || E.datum, von: w.von || E.von });
    if (E.neu && !E.neu.vor) return BD.meldung('Trag noch den Vornamen ein.'); if (!E.datum || !E.von) return BD.meldung('Wähle noch eine Uhrzeit.');
    const e = E, text = e.id ? 'Termin gespeichert' : `${e.neu ? e.neu.vor : K(e.kid).vor} ist am ${fKurz(e.datum)} um ${e.von} eingetragen`; BD.blattZu(true);
    BD.aendern(text, S => {
      if (e.neu) { e.kid = BD.neu('k'); S.kundinnen.push({ id: e.kid, vor: e.neu.vor, nach: e.neu.nach, tel: e.neu.tel, geb: '', mail: '', insta: '', seit: heute(), notiz: '', allergien: [], styles: [], profile: {}, haut: 1, auge: 'Braun' }); }
      const daten = { kid: e.kid, did: e.did, extras: e.extras, mid: e.mid, datum: e.datum, von: e.von, dauer: +e.dauer, preis: e.preis, notiz: e.notiz };
      if (e.id) { const t = T(e.id); if (t.datum !== e.datum || t.von !== e.von) delete S.erledigt['t-' + e.id]; Object.assign(t, daten); }
      else { const a = e.anz ? L.anzahlungFuer(S, e.did, e.preis) : 0; S.termine.push({ id: BD.neu('t'), ...daten, status: 'bestaetigt', anzahlung: a ? { betrag: a, am: null } : null, zahlung: null, online: false, seit: heute() }); if (e.warte) S.warteliste = S.warteliste.filter(x => x.id !== e.warte); }
    });
  };

  /* ================= Abschließen und kassieren ================= */
  let Z = null;
  BD.entwurf('termin', () => [V, E, Z], x => { [V, E, Z] = x; });
  const materialBuchen = (S, t, faktor) => { if (!t.material) return; Object.entries(t.material).forEach(([l, n]) => { const x = L.finde(S, 'lager', l); if (x) x.bestand = Math.max(0, Math.round((x.bestand + n * faktor) * 100) / 100); }); if (faktor > 0) t.material = null; };
  const gutscheinZurueck = (S, t) => { const g = t.zahlung?.gutschein, x = g && S.gutscheine.find(y => y.id === g.id); if (x) { x.rest += g.betrag; x.verlauf = x.verlauf.filter(v => v.tid !== t.id); } };
  const kasse = () => { const t = T(Z.id), g = Z.gutschein ? Math.min(Z.gutschein.rest, Math.max(0, Z.preis - L.angezahlt(t))) : 0; return { g, zahlen: Math.max(0, Math.round((Z.preis - L.angezahlt(t) - g) * 100) / 100) }; };
  blaetter.kasse = ({ id }) => {
    const S = BD.S, t = T(id); if (!t) return null; if (Z?.id !== id) Z = { id, preis: t.preis, tip: 0, art: 'Karte', gutschein: null, code: '', fehler: '', material: true };
    const k = K(t.kid), { g, zahlen } = kasse(), m = L.imPaket(S, 'lager') && t.status !== 'fertig' ? Object.entries(D(t.did)?.material || {}).map(([l, n]) => [L.finde(S, 'lager', l), n]).filter(([x]) => x) : [];
    return { titel: 'Kassieren', inhalt: `<p class="fliess">${esc(L.voll(k))}, ${esc(L.terminText(S, t))}</p>
      <div class="betrag"><span id="k-summe">${geld(zahlen + Z.tip)}</span><small>${[L.angezahlt(t) ? `${geld(L.angezahlt(t))} Anzahlung abgezogen` : '', g ? `${geld(g)} Gutschein abgezogen` : '', Z.tip ? `inklusive ${geld(Z.tip)} Trinkgeld` : ''].filter(Boolean).join(', ') || 'Gesamtbetrag'}</small></div>
      <div class="form">${feld('Preis der Behandlung', 'preis', BD.betrag(Z.preis), { inputmode: 'decimal', einheit: '€', bei: 'k-preis' })}
      ${chips('Trinkgeld', 'tip', [[0, 'Keins'], ...[2, 5, 10].map(n => [n, geld(n)])], [0, 2, 5, 10].includes(Z.tip) ? Z.tip : '', { bei: 'k-tip' })}
      ${chips('Wie wird bezahlt?', 'art', [['Karte', 'Karte', ic('credit-card')], ['Bar', 'Bar', ic('coins')], ['Überweisung', 'Überweisung', ic('bank')]], Z.art, { bei: 'k-art' })}
      ${L.imPaket(S, 'gutscheine') ? Z.gutschein ? `<div class="gewaehlt"><span><b>Gutschein ${esc(Z.gutschein.code)}</b><small>Danach noch ${geld(Z.gutschein.rest - g)} Guthaben</small></span><button type="button" class="text-knopf" data-akt="k-code-weg">Entfernen</button></div>` : `<div class="gutschein-feld">${feld('Gutscheincode', 'code', Z.code, { hinweis: Z.fehler ? `<span class="fehler">${esc(Z.fehler)}</span>` : '', autocapitalize: 'characters' })}${knopf('Einlösen', { akt: 'k-code' })}</div>` : ''}
      ${m.length ? schalter('Material vom Lager abziehen', 'material', Z.material, { hinweis: esc(BD.liste(m.map(([x]) => x.name.split(',')[0]))), bei: 'k-material' }) : ''}</div>`,
    fuss: `${t.status !== 'fertig' && zahlen > 0 ? knopf('Später zahlen', { akt: 'k-spaeter', art: 'neben' }) : ''}${knopf(zahlen + Z.tip > 0 ? `${geld(zahlen + Z.tip)} erhalten` : 'Abschließen', { akt: 'k-fertig', art: 'haupt' })}` };
  };
  aktionen.kasse = d => { Z = null; BD.blatt('kasse', { id: d.id }); };
  aktionen['k-preis'] = (d, el) => { Z.preis = num(el.value); const { zahlen } = kasse(); BD.$('#k-summe').textContent = geld(zahlen + Z.tip); const f = BD.$('[data-akt=k-fertig]'); if (f) f.textContent = `${geld(zahlen + Z.tip)} erhalten`; };
  aktionen['k-tip'] = d => { Z.tip = +d.wert; neuZeigen(); };
  aktionen['k-art'] = d => { Z.art = d.wert; };
  aktionen['k-material'] = d => { Z.material = d.wert; };
  aktionen['k-code'] = () => { Z.code = BD.$('#f-code').value; const r = L.gutscheinPruefen(BD.S, Z.code); Z.fehler = r.fehler || ''; Z.gutschein = r.g || null; neuZeigen(); };
  aktionen['k-code-weg'] = () => { Z.gutschein = null; Z.code = ''; neuZeigen(); };
  function abschluss(bezahlt) {
    const z = Z, { g, zahlen } = kasse(), t = T(z.id), neu = t.status !== 'fertig'; BD.blattZu(true);
    const text = bezahlt ? `${geld(zahlen + z.tip)} eingetragen` : 'Abgeschlossen, Zahlung ist noch offen';
    BD.aendern(text, S => {
      const x = T(z.id); x.preis = z.preis; x.status = 'fertig';
      if (neu && z.material && L.imPaket(S, 'lager')) { x.material = D(x.did)?.material || null; materialBuchen(S, x, -1); }
      if (bezahlt) { x.zahlung = { betrag: zahlen, trinkgeld: z.tip, art: zahlen || !g ? z.art : 'Gutschein', am: heute() }; if (g) { const q = L.finde(S, 'gutscheine', z.gutschein.id); q.rest = Math.round((q.rest - g) * 100) / 100; q.verlauf.push({ am: heute(), betrag: g, tid: x.id }); x.zahlung.gutschein = { id: q.id, code: q.code, betrag: g }; } }
    });
    if (neu && !L.naechsterTermin(BD.S, t.kid)) BD.blatt('danach', { id: z.id, text });
  }
  aktionen['k-fertig'] = () => abschluss(true);
  aktionen['k-spaeter'] = () => abschluss(false);

  /* Direkt nach dem Bezahlen: den nächsten Termin vorschlagen, passend zum üblichen Abstand */
  blaetter.danach = ({ id, text }) => {
    const S = BD.S, t = T(id), k = K(t?.kid); if (!k || t.status !== 'fertig') return null; const r = L.rhythmus(S, k.id), b = L.bereichVon(S, t), tage = r?.bereich === b ? r.tage : { lashes: 21, nails: 25, haare: 49, brows: 42, kosmetik: 35 }[b], did = t.did === 'l2' && D('l3') ? 'l3' : t.did, dauer = L.dauerVon(S, did), ziel = plusTage(heute(), tage), l = [];
    for (let i = 0; i < 12 && l.length < 4; i++) for (const v of i ? [i, -i] : [0]) { const d = plusTage(ziel, v), f = L.freieZeiten(S, { datum: d, mid: t.mid, dauer, schritt: 30 }); if (f.length && l.length < 4) l.push([d, f.reduce((a, x) => Math.abs(minuten(x) - minuten(t.von)) < Math.abs(minuten(a) - minuten(t.von)) ? x : a)]); }
    return { titel: `Nächster Termin für ${k.vor}?`, inhalt: `${text ? `<p class="geschafft">${ic('check-circle', 1)}${esc(text)}</p>` : ''}<p class="fliess">${r?.bereich === b ? `${esc(k.vor)} kommt sonst etwa alle ${wort(L.wochen(tage), 'Woche', 'Wochen')}.` : `Üblich sind etwa ${wort(L.wochen(tage), 'Woche', 'Wochen')} Abstand.`} Diese Zeiten sind bei ${esc(P(t.mid)?.name.split(' ')[0] || 'dir')} frei:</p><div class="liste abstand">${l.sort((a, c) => a[0] < c[0] ? -1 : 1).map(([d, v]) => zeile({ i: 'calendar-plus', titel: `${fLang(d)}, ${v}`, sub: esc(D(did)?.name || ''), akt: 'danach-ja', d: { id, did, datum: d, von: v } })).join('')}</div>`, fuss: knopf('Jetzt nicht', { akt: 'blatt-alle-zu', art: 'still' }) + knopf('Anderen Tag wählen', { akt: 'wieder', d: { id } }) };
  };
  aktionen['danach-ja'] = d => { const t = T(d.id); BD.blattZu(true); BD.aendern(`${K(t.kid).vor} ist am ${fKurz(d.datum)} um ${d.von} eingetragen`, S => { S.termine.push({ id: BD.neu('t'), kid: t.kid, did: d.did, extras: [], mid: t.mid, datum: d.datum, von: d.von, dauer: L.dauerVon(S, d.did), preis: L.preisVon(S, d.did), status: 'bestaetigt', anzahlung: null, zahlung: null, notiz: '', online: false, seit: heute() }); }); };

  blaetter.voll = () => ({ titel: 'Dein Paket ist voll', inhalt: `<p class="fliess">Mit ${esc(L.paket(BD.S).name)} kannst du bis zu ${L.paket(BD.S).max} Kundinnen anlegen. Alle vorhandenen Karten bleiben erhalten.</p>`, fuss: knopf('Pakete vergleichen', { akt: 'gehe', d: { hash: 'abo' }, art: 'haupt' }) });
}
