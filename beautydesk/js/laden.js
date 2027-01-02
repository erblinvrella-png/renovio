'use strict';
/* BeautyDesk – Laden: Preise, Öffnungszeiten, Team, Name und Sicherung */
{
  const { esc, ic, heute, wort, geld, fDauer, fDatum, liste, minuten, num, betrag, laengstes, klon, ARTEN, APPFARBEN, $, seite, aktionen, blaetter, formulare, live, knopf, rund, feld, chips, zeile } = BD, L = BD.logik;
  const TAGE = [[1, 'Mo', 'Montag'], [2, 'Di', 'Dienstag'], [3, 'Mi', 'Mittwoch'], [4, 'Do', 'Donnerstag'], [5, 'Fr', 'Freitag'], [6, 'Sa', 'Samstag'], [0, 'So', 'Sonntag']];
  const team = () => BD.S.team.filter(p => p.aktiv), pfeil = ic('caret-right');
  const kommend = () => BD.S.laden.urlaub.filter(u => u.bis >= heute()).sort((a, b) => a.von.localeCompare(b.von)), tage = u => u.von === u.bis ? `Am ${fDatum(u.von)}` : `${fDatum(u.von).slice(0, 6)} bis ${fDatum(u.bis)}`;

  /* „Mo bis Fr 9:00 bis 18:00, Sa 9:00 bis 14:00“ */
  const kurz = woche => { const l = []; TAGE.forEach(([t, k]) => { const z = woche[t]?.join(' bis ').replace(/\b0(\d:)/g, '$1'), v = l.at(-1); if (v && v.z === z) v.b = k; else l.push({ a: k, b: k, z }); }); return l.filter(x => x.z).map(x => `${x.a === x.b ? x.a : `${x.a} bis ${x.b}`} ${x.z}`).join(', ') || 'Immer geschlossen'; };
  seite('laden', { titel: 'Laden', buehne: 'gross',
    kopf: () => { const S = BD.S; return `<div class="laden-kopf"><h1 tabindex="-1" ${laengstes(S.laden.name)}>${esc(S.laden.name)}</h1><p>${esc(liste(BD.artNamen(S.laden)))}</p></div>`; },
    inhalt: () => { const S = BD.S; return `<div class="liste">
        ${zeile({ i: 'tag', titel: 'Preise', sub: wort(S.dienste.filter(d => S.laden.arten.includes(d.art)).length, 'Behandlung', 'Behandlungen'), rechts: pfeil, hash: 'preise' })}
        ${zeile({ i: 'clock', titel: 'Öffnungszeiten', sub: kurz(S.laden.woche), rechts: pfeil, akt: 'zeiten' })}
        ${zeile({ i: 'island', titel: 'Urlaub', sub: kommend().map(tage).join(', ') || 'Keiner eingetragen', rechts: pfeil, akt: 'urlaub' })}
        ${zeile({ i: 'users-three', titel: 'Team', sub: esc(liste(team().map(p => p.name))), rechts: pfeil, akt: 'team' })}
        ${zeile({ i: 'storefront', titel: 'Name, Farbe und Foto', sub: 'Und was du anbietest', rechts: pfeil, akt: 'laden-aendern' })}
        ${zeile({ i: 'sparkle', titel: 'Extras', sub: esc(BD.extrasKurz()), rechts: pfeil, akt: 'extras' })}
        ${zeile({ i: 'sliders-horizontal', titel: 'Eigene Angaben', sub: esc(liste([...new Set(S.felder.filter(f => S.laden.arten.includes(f.art)).map(f => f.name))])) || 'Noch keine', rechts: pfeil, akt: 'felder' })}
        ${zeile({ i: 'download-simple', titel: 'Sicherung', sub: S.gesichert ? `Zuletzt am ${fDatum(S.gesichert)}` : 'Noch keine gespeichert', rechts: pfeil, akt: 'sicherung' })}</div>
        <p class="leise zu-text">Alles bleibt auf diesem Gerät. BeautyDesk ist mit nichts verbunden.</p>`; } });

  /* ---------- Preise ---------- */
  seite('preise', { tab: 'laden', titel: 'Preise', zurueck: 'laden', taste: ['Behandlung hinzufügen', 'dienst-neu'], kopf: () => '<h1 tabindex="-1">Preise</h1><p>Tipp etwas an, um es zu ändern.</p>',
    inhalt: () => { const S = BD.S; return S.laden.arten.map(a => { const l = S.dienste.filter(d => d.art === a); return `<section class="abschnitt">${S.laden.arten.length > 1 ? `<h2>${esc(BD.artName(a))}</h2>` : ''}${l.length ? `<div class="liste">${l.map(d => zeile({ titel: d.name, sub: fDauer(d.dauer), rechts: geld(d.preis), akt: 'dienst', d: { id: d.id } })).join('')}</div>` : '<p class="leise">Noch keine Behandlung.</p>'}</section>`; }).join(''); },
    nach: () => { if (!BD.S.laden.preiseGesehen) { BD.S.laden.preiseGesehen = true; BD.sichern(); } } });
  blaetter.dienst = ({ id }) => { const S = BD.S, d = id ? L.finde(S, 'dienste', id) : { name: '', preis: '', dauer: 60, art: S.laden.arten[0] }; if (!d) return null;
    return { titel: id ? 'Behandlung ändern' : 'Neue Behandlung', inhalt: `<form data-form="dienst" id="df" class="form"><input type="hidden" name="id" value="${esc(id || '')}">${feld('Wie heißt sie?', 'name', d.name, { maxlength: 60, ...(id ? {} : { 'data-fokus': true }) })}${feld('Was kostet sie?', 'preis', betrag(d.preis), { einheit: '€', inputmode: 'decimal', maxlength: 12 })}
        ${BD.dauerWahl('Wie lange dauert sie?', d.dauer)}
        ${S.laden.arten.length > 1 ? chips('Gehört zu', 'art', S.laden.arten.map(a => [a, BD.artName(a)]), d.art) : `<input type="hidden" name="art" value="${d.art}">`}</form>`,
      fuss: `${id ? knopf('Löschen', { akt: 'dienst-weg', d: { id }, art: 'gefahr', i: 'trash' }) : ''}${knopf(id ? 'Speichern' : 'Hinzufügen', { typ: 'submit', form: 'df', art: 'haupt' })}` }; };
  /* In Viertelstunden, auch für Pausen */
  BD.dauerWahl = (frage, dauer) => `<div class="stufe"><span>${frage}</span>${rund('minus', 'Kürzer', 'd-dauer', { n: -15 })}<b id="d-anzeige">${fDauer(dauer)}</b>${rund('plus', 'Länger', 'd-dauer', { n: 15 })}<input type="hidden" name="dauer" id="d-dauer" value="${dauer}" data-live="d-dauer"></div>`;
  live['d-dauer'] = v => { $('#d-anzeige').textContent = fDauer(+v); };
  aktionen['d-dauer'] = d => { const f = $('#d-dauer'); f.value = Math.min(480, Math.max(15, +f.value + +d.n)); live['d-dauer'](f.value); };
  aktionen['dienst-neu'] = () => BD.blatt('dienst');
  aktionen.dienst = d => BD.blatt('dienst', { id: d.id });
  formulare.dienst = w => { if (!w.name) return BD.meldung('Der Name fehlt noch.'); const x = { art: w.art, name: w.name, dauer: +w.dauer, preis: Math.abs(num(w.preis)) }; BD.blattZu(); BD.aendern(`${w.name} gespeichert`, S => { if (w.id) Object.assign(L.finde(S, 'dienste', w.id), x); else S.dienste.push({ id: BD.neu('d'), ...x }); }); };
  aktionen['dienst-weg'] = d => { const n = L.finde(BD.S, 'dienste', d.id).name; BD.blattZu(); BD.aendern(`${n} gelöscht`, S => { S.dienste = S.dienste.filter(x => x.id !== d.id); }); };

  /* ---------- Öffnungszeiten ---------- */
  /* Halbe Stunden zum Drehen, auf jedem Handy gleich beschriftet */
  const uhrzeit = (name, wert, was) => `<select name="${name}" aria-label="${was}">${[...new Set([...Array.from({ length: 39 }, (_, i) => BD.uhr(300 + i * 30)), wert])].sort().map(u => `<option${u === wert ? ' selected' : ''}>${u}</option>`).join('')}</select>`;
  blaetter.zeiten = () => ({ titel: 'Öffnungszeiten', inhalt: `<form data-form="zeiten" id="zf">${TAGE.map(([t, k, n]) => { const z = BD.S.laden.woche[t]; return `<div class="tag-zeile"><label class="haken"><input type="checkbox" name="an${t}" aria-label="${n} geöffnet"${z ? ' checked' : ''}><i></i><b>${k}</b></label><span class="von-bis">${uhrzeit('von' + t, z?.[0] || '09:00', n + ' von')} bis ${uhrzeit('bis' + t, z?.[1] || '18:00', n + ' bis')}</span><span class="leise">geschlossen</span></div>`; }).join('')}</form>`, fuss: knopf('Speichern', { typ: 'submit', form: 'zf', art: 'haupt' }) });
  aktionen.zeiten = () => BD.blatt('zeiten');
  formulare.zeiten = w => { const woche = Array(7).fill(null); for (const [t, , n] of TAGE) { if (!w['an' + t]) continue; const a = w['von' + t], b = w['bis' + t]; if (!a || !b || minuten(a) >= minuten(b)) return BD.meldung(`Am ${n} stimmt die Uhrzeit noch nicht.`); woche[t] = [a, b]; } BD.blattZu(); BD.aendern('Öffnungszeiten gespeichert', S => { S.laden.woche = woche; }); };

  /* ---------- Urlaub: An diesen Tagen ist der ganze Laden zu ---------- */
  blaetter.urlaub = () => { const l = kommend(); return { titel: 'Urlaub', inhalt: `${l.length ? `<div class="liste">${l.map(u => `<div class="zeile"><span class="z-ic">${ic('island')}</span><span class="z-text"><b>${tage(u)}</b></span>${rund('trash', `Urlaub ${tage(u)} löschen`, 'urlaub-weg', { id: u.id })}</div>`).join('')}</div>` : ''}<form data-form="urlaub" id="uf" class="form"><div class="paar">${feld('Erster Tag', 'von', '', { typ: 'date', min: heute() })}${feld('Letzter Tag', 'bis', '', { typ: 'date', min: heute() })}</div><p class="leise">An diesen Tagen ist dein Laden zu, und es gibt keine freien Zeiten.</p></form>`, fuss: knopf('Eintragen', { typ: 'submit', form: 'uf', art: 'haupt' }) }; };
  aktionen.urlaub = () => BD.blatt('urlaub');
  formulare.urlaub = w => { const { von } = w, bis = w.bis || von; if (!von) return BD.meldung('Wann geht er los?'); if (bis < von) return BD.meldung('Der letzte Tag liegt vor dem ersten.'); const n = BD.S.termine.filter(t => t.status === 'offen' && t.datum >= von && t.datum <= bis).length;
    BD.blattZu(true); BD.aendern(`Urlaub eingetragen${n ? `. In der Zeit ${n === 1 ? 'steht noch 1 Termin' : `stehen noch ${n} Termine`}.` : ''}`, S => { S.laden.urlaub.push({ id: BD.neu('u'), von, bis, was: 'Urlaub' }); }); };
  aktionen['urlaub-weg'] = d => BD.aendern('Urlaub gelöscht', S => { S.laden.urlaub = S.laden.urlaub.filter(u => u.id !== d.id); });

  /* ---------- Team: nur Namen. Ab zwei Personen fragt der Termin „Bei wem?“. ---------- */
  let P = null; BD.entwurf('team', () => P, x => { P = x; });
  const lesen = () => { P.forEach((p, i) => { p.name = $('#p-' + i).value.trim(); }); };
  blaetter.team = () => P && { titel: 'Team', inhalt: `<form data-form="team" id="tf" class="form"><p class="leise">Wer arbeitet in deinem Laden?</p>${P.map((p, i) => `<div class="person">${feld(`Name ${i + 1}`, 'p' + i, p.name, { id: 'p-' + i, maxlength: 40, klasse: 'stumm', ...(p.neu ? { 'data-fokus': true } : {}) })}${P.length > 1 ? rund('x', `${esc(p.name) || 'Person'} entfernen`, 'person-weg', { i }) : ''}</div>`).join('')}${knopf('Noch jemand', { akt: 'person-neu', i: 'plus' })}</form>`, fuss: knopf('Speichern', { typ: 'submit', form: 'tf', art: 'haupt' }) };
  aktionen.team = () => { P = team().map(({ id, name }) => ({ id, name })); BD.blatt('team'); };
  aktionen['person-neu'] = () => { lesen(); P.forEach(p => { delete p.neu; }); P.push({ id: '', name: '', neu: 1 }); BD.zeigeBlatt(); $('#p-' + (P.length - 1)).focus(); };
  aktionen['person-weg'] = d => { lesen(); P.splice(+d.i, 1); BD.zeigeBlatt(); };
  /* Wer geht, gibt die offenen Termine an die erste Person ab. Alles Erledigte behält den alten Namen. */
  formulare.team = () => { lesen(); const l = P.filter(p => p.name || p.id); if (!l.length || l.some(p => !p.name)) return BD.meldung('Ein Name fehlt noch.'); P = null; BD.blattZu();
    BD.aendern('Team gespeichert', S => { S.team.forEach(p => { p.aktiv = l.some(x => x.id === p.id); }); l.forEach(x => { if (x.id) L.finde(S, 'team', x.id).name = x.name; else S.team.push({ id: BD.neu('m'), name: x.name, aktiv: true }); }); const da = S.team.filter(p => p.aktiv).map(p => p.id); S.termine.forEach(t => { if (t.status === 'offen' && !da.includes(t.mid)) t.mid = da[0]; }); S.pausen = S.pausen.filter(p => da.includes(p.mid) || p.datum < heute()); }); };

  /* ---------- Name, Art, Farbe und Foto ---------- */
  let X = null; BD.entwurf('laden', () => X, x => { X = x; });
  /* Ohne eigene Wahl richtet sich die Farbe nach dem, was der Laden anbietet */
  const lack = () => X.farbe || ARTEN[X.arten[0]]?.farbe || 'kirsch';
  BD.artenVon('laden', () => X, () => { const r = $(`#blatt [name=farbe][value=${lack()}]`); if (r) r.checked = true; BD.faerben(lack()); });
  blaetter.laden = () => X && { titel: 'Dein Laden', inhalt: `<form data-form="laden" id="lf" class="form">${feld('Name', 'name', X.name, { maxlength: 60, live: 'ld-name' })}<div><h3>Was bietest du an?</h3>${BD.artenWahl('laden')}</div>
        <fieldset class="lacke" data-bei="ld-farbe"><legend>Farbe der App</legend><div>${Object.entries(APPFARBEN).map(([f, n]) => `<label data-lack="${f}"><input type="radio" name="farbe" value="${f}"${f === lack() ? ' checked' : ''}><i></i><span>${n}</span></label>`).join('')}</div></fieldset>
        <div><h3>Foto von deinem Laden</h3><div class="foto-paar"><div class="foto-platz">${X.foto ? `${BD.bild(X.foto, 'Dein Laden')}${rund('x', 'Foto entfernen', 'ld-foto-weg')}` : `<label>${ic('camera')}<span>Foto wählen</span><input type="file" accept="image/*" data-bei="ld-foto" aria-label="Foto von deinem Laden auswählen"></label>`}</div></div></div></form>`, fuss: knopf('Speichern', { typ: 'submit', form: 'lf', art: 'haupt' }), nach: () => BD.faerben(lack()) };
  aktionen['laden-aendern'] = () => { X = klon({ name: BD.S.laden.name, arten: BD.S.laden.arten, sparte: BD.S.laden.sparte, foto: BD.S.laden.foto || null, farbe: BD.S.laden.farbe || '' }); BD.blatt('laden'); };
  live['ld-name'] = v => { X.name = v; };
  aktionen['ld-farbe'] = d => { X.farbe = d.wert; BD.faerben(d.wert); };
  aktionen['ld-foto'] = async (d, el) => { const f = el.files[0], x = X; el.value = ''; if (!f) return; try { const b = await BD.bildSpeichern(f); if (X !== x) return; X.foto = b; BD.zeigeBlatt(); } catch { BD.meldung('Dieses Bild lässt sich nicht öffnen. Nimm am besten ein Foto aus deiner Galerie.'); } };
  aktionen['ld-foto-weg'] = () => { X.foto = null; BD.zeigeBlatt(); };
  /* Kommt eine Art dazu, stehen ihre üblichen Preise, Zeiten, Aufgaben und Angaben gleich mit in der Liste. Was der Laden bei den anderen gelöscht hat, bleibt weg. Fällt eine weg, bleiben ihre Preise für später gemerkt. */
  formulare.laden = w => { if (!X.arten.length) return BD.meldung('Tipp mindestens eins an.'); const x = X; X = null; BD.blattZu(); BD.aendern('Gespeichert', S => { const neu = x.arten.filter(a => !S.laden.arten.includes(a)); Object.assign(S.laden, { name: w.name || S.laden.name, arten: x.arten, sparte: x.arten.includes('eigen') ? x.sparte : '', foto: x.foto, farbe: x.farbe }); neu.forEach(a => BD.dazu(S, a)); }); };

  /* ---------- Sicherung ---------- */
  blaetter.sicherung = () => ({ titel: 'Sicherung', inhalt: `<p class="fliess">Deine Daten liegen nur auf diesem Gerät. Mit einer Sicherung holst du sie zurück, falls das Handy kaputtgeht oder der Browser sie löscht. Du kannst sie auch auf einem anderen Gerät einspielen.</p>
      <div class="stapel">${knopf('Sicherung speichern', { akt: 'sichern', art: 'haupt', i: 'download-simple' })}<label class="knopf neben">${ic('upload-simple')}Sicherung einspielen<input type="file" accept=".json,application/json" data-bei="einspielen" class="nur-vorlesen"></label>${knopf('Alles löschen und neu anfangen', { akt: 'alles-weg', art: 'gefahr', klasse: 'ohne' })}</div>` });
  aktionen.sicherung = () => BD.blatt('sicherung');
  const alsText = blob => new Promise((ok, nein) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => nein(r.error); r.readAsDataURL(blob); });
  aktionen.sichern = async () => { const bilder = {}; for (const id of BD.bildurl.keys()) { const b = BD.bildBlob(id); if (b) bilder[id] = await alsText(b); }
    if (await BD.datei('Sicherung', `BeautyDesk-Sicherung-${heute()}.json`, JSON.stringify({ app: 'BeautyDesk', v: 2, am: heute(), S: BD.S, bilder }), 'application/json')) { BD.S.gesichert = heute(); BD.sichern(); BD.zeige(); } };
  /* Nur annehmen, was wirklich aus BeautyDesk stammt: Der Aufbau muss stimmen, und Zeichen für HTML sind nur in freien Texten erlaubt */
  const FREI = new Set(['name', 'tel', 'achtung', 'notiz', 'was', 'rezept', 'mittel', 'sparte', 'text', 'wahl']), TAG = /^\d{4}-\d\d-\d\d$/, ZEIT = /^\d\d:\d\d$/, istZahl = Number.isFinite, istText = x => typeof x === 'string', hat = (o, k) => Object.hasOwn(o, k), ist = x => /^[\w-]+$/.test(x.id), je = (l, fn) => Array.isArray(l) && l.every(x => x != null && fn(x));
  const foto = b => b == null || (b.art === 'datei' && /^[\w-]+$/.test(b.id)) || (b.art === 'foto' && hat(BD.FOTOS, b.src));
  const KARTE = {
    lashes: k => hat(BD.STILE, k.stil) && hat(BD.CURLS, k.curl) && BD.STAERKEN.includes(k.staerke) && BD.VOLUMEN.includes(k.volumen) && k.zonen.length === 7 && k.zonen.every(istZahl),
    nails: k => hat(BD.FORMEN, k.form) && hat(BD.LAENGEN, k.laenge) && k.finger.length === 5 && k.finger.every(f => /^#[\da-f]{6}$/i.test(f.f) && /^#[\da-f]{6}$/i.test(f.f2) && hat(BD.DESIGNS, f.d) && hat(BD.FINISH, f.fin)),
    haare: k => hat(BD.HAARLAENGEN, k.laenge) && hat(BD.STRUKTUR, k.struktur) && hat(BD.TECHNIKEN, k.technik) && [k.ansatz, k.laengen, k.spitzen].every(f => hat(BD.HAARFARBEN, f) || /^#[\da-f]{6}$/i.test(f)) && istText(k.rezept),
    kosmetik: k => istText(k.hauttyp) && istText(k.mittel) && Object.entries(k.zonen).every(([z, v]) => hat(BD.HAUTZONEN, z) && hat(BD.HAUTZUSTAND, v))
  };
  /* Was mit den Extras dazukam */
  const zusatz = (S, ids) => { const ab0 = n => istZahl(n) && n >= 0, mehr0 = n => istZahl(n) && n > 0, name = x => istText(x.name);
    return [S.zeiten, S.wecker, S.material, S.aufgaben, S.gutscheine, S.listen, S.farben, S.werke, S.pausen, S.felder, S.laden.urlaub].every(ids) && je(S.extras, x => hat(BD.EXTRAS, x) || S.listen.some(l => x === 'liste-' + l.id))
      && je(S.zeiten, z => name(z) && mehr0(z.min)) && je(S.wecker, w => name(w) && mehr0(w.min) && mehr0(w.ende)) && je(S.material, m => name(m) && ab0(m.menge) && ab0(m.ab)) && je(S.aufgaben, a => name(a) && ['auf', 'zu'].includes(a.wann)) && (S.haken.am === '' || TAG.test(S.haken.am)) && je(S.haken.ids, istText)
      && je(S.gutscheine, g => mehr0(g.nr) && TAG.test(g.am) && mehr0(g.wert) && ab0(g.rest) && g.rest <= g.wert && name(g)) && mehr0(S.stempel.ziel) && istText(S.stempel.was) && TAG.test(S.stempel.seit) && S.kundinnen.every(k => k.belohnt == null || ab0(k.belohnt))
      && je(S.listen, l => name(l) && ids(l.punkte) && je(l.punkte, p => name(p) && typeof p.da === 'boolean')) && je(S.farben, f => hat(ARTEN, f.art) && name(f) && /^#[\da-f]{6}$/i.test(f.f)) && je(S.werke, w => istText(w.was) && TAG.test(w.am) && w.bild && foto(w.bild))
      && je(S.pausen, p => S.team.some(t => t.id === p.mid) && TAG.test(p.datum) && ZEIT.test(p.von) && mehr0(p.dauer) && istText(p.was)) && je(S.laden.urlaub, u => TAG.test(u.von) && TAG.test(u.bis) && istText(u.was))
      && istText(S.laden.sparte) && je(S.felder, f => hat(ARTEN, f.art) && name(f) && je(f.wahl, istText)); };
  /* Was bei einer Behandlung gemerkt ist. Nur die vier großen Arten haben eine Zeichnung. */
  const karte = k => !k || (hat(ARTEN, k.art) && (!ARTEN[k.art].zeichnung || KARTE[k.art](k)) && istText(k.notiz) && foto(k.vorher) && foto(k.nachher) && (k.eigen == null || je(k.eigen, e => ist(e) && istText(e.name) && istText(e.text))));
  /* Bar oder mit Karte, dazu vielleicht Trinkgeld und ein Gutschein. Nur mit Gutschein heißt: Der hat für alles gereicht. */
  const zahlung = z => !z || (TAG.test(z.datum) && istZahl(z.betrag) && (z.trinkgeld == null || istZahl(z.trinkgeld)) && (z.gutschein == null || (/^[\w-]+$/.test(z.gutschein.id) && istZahl(z.gutschein.betrag))) && ['bar', 'karte', ...(z.gutschein ? ['gutschein'] : [])].includes(z.womit));
  function pruefe(d) {
    try {
      if (![d.S.team, d.S.dienste, d.S.kundinnen, d.S.termine, d.S.buchungen].every(Array.isArray)) return null;
      const S = BD.ergaenze(d.S), gut = (x, k) => istText(x) ? FREI.has(k) || !/[<>"&]/.test(x) : Array.isArray(x) ? x.every(y => gut(y, k)) : x && typeof x === 'object' ? Object.entries(x).every(([a, y]) => !/[<>"&]/.test(a) && gut(y, a)) : true, ids = l => l.every(ist);
      return d.app === 'BeautyDesk' && S.v === 2 && istZahl(S.nr) && istText(S.laden.name) && S.laden.arten.length && S.laden.arten.every(a => hat(ARTEN, a)) && foto(S.laden.foto) && (!S.laden.farbe || hat(APPFARBEN, S.laden.farbe)) && S.laden.woche.length === 7 && S.laden.woche.every(z => z === null || (z.length === 2 && z.every(u => ZEIT.test(u))))
        && S.team.some(p => p.aktiv) && [S.team, S.dienste, S.kundinnen, S.termine, S.buchungen].every(ids) && [...S.team, ...S.dienste, ...S.kundinnen].every(x => istText(x.name)) && S.dienste.every(x => hat(ARTEN, x.art) && x.dauer > 0 && istZahl(x.preis))
        && S.kundinnen.every(k => [k.tel, k.achtung, k.notiz].every(istText) && TAG.test(k.seit) && (k.geb === '' || TAG.test(k.geb))) && S.buchungen.every(b => TAG.test(b.datum) && istText(b.was) && istZahl(b.betrag))
        && S.termine.every(t => TAG.test(t.datum) && (t.von === '' || ZEIT.test(t.von)) && istZahl(t.dauer) && istZahl(t.preis) && istText(t.was) && hat(ARTEN, t.art) && ['offen', 'fertig', 'fehlte'].includes(t.status) && Array.isArray(t.dids) && S.team.some(p => p.id === t.mid)
          && zahlung(t.zahlung) && karte(t.karte))
        && zusatz(S, ids) && gut(S, '') ? S : null;
    } catch { return null; }
  }
  BD.pruefeSicherung = pruefe;
  aktionen.einspielen = async (d, el) => { const f = el.files[0]; el.value = ''; if (!f) return; let x = null; try { x = JSON.parse(await f.text()); } catch { x = null; } const S = pruefe(x); if (!S) return BD.meldung('Das ist keine Sicherung aus BeautyDesk.');
    BD.blatt('frage', { titel: 'Sicherung einspielen?', text: `${S.laden.name}, gespeichert am ${fDatum(TAG.test(x.am) ? x.am : heute())}. Alles, was jetzt in der App steht, wird dadurch ersetzt.`, ja: 'Einspielen', fn: async () => { for (const [id, u] of Object.entries(x.bilder || {})) if (/^[\w-]+$/.test(id) && /^data:image\/(jpeg|png|webp);base64,/.test(u)) await BD.bildAblegen(id, u); BD.ersetzen({ ...S, geaendert: true }, 'Sicherung eingespielt'); } }); };
  aktionen['alles-weg'] = () => BD.blatt('frage', { titel: 'Alles löschen?', text: 'Termine, Kundinnen, Fotos und Preise verschwinden von diesem Gerät. Das lässt sich nicht rückgängig machen.', ja: 'Alles löschen', fn: async () => { await BD.bilderWeg(); BD.altesWeg(); BD.ersetzen(BD.leer(), 'Alles gelöscht'); } });
}
