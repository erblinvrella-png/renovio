'use strict';
/* BeautyDesk – Buchungsseite, wie Kundinnen sie sehen: Behandlung, Zeit, Kontakt, Bestätigung.
   Anfragen landen als „Ausstehend“ im eigenen Kalender. Von anderen Geräten kommt noch nichts an, dafür braucht es einen Server. */
{
  const { esc, ic, heute, minuten, uhr, plusTage, fLang, fKurz, fDauer, geld, zahl, wort, klein, liste, seite, knopf, feld, chips, schalter, avatar, sterne, aktionen, formulare, BEREICHE } = BD, L = BD.logik;
  const frisch = () => ({ schritt: 'start', bereich: '', did: '', extras: [], mid: '', datum: '', von: '', bei: '', w: {}, tid: '' }); let W = frisch(); BD.entwurf('buchen', () => W, x => { W = x; });
  const D = () => L.finde(BD.S, 'dienste', W.did), wer = () => BD.S.team.filter(p => p.aktiv && p.bereiche.includes(D()?.bereich));
  const kurzname = k => k ? `${k.vor}${k.nach ? ` ${k.nach[0]}.` : ''}` : 'Kundin';

  /* Öffnungszeiten ergeben sich aus den Arbeitszeiten im Team */
  BD.oeffnung = () => [1, 2, 3, 4, 5, 6, 0].map(n => { const z = BD.S.team.filter(p => p.aktiv && p.zeiten[n]).map(p => p.zeiten[n].map(minuten)); return [['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][n], z.length ? `${uhr(Math.min(...z.map(x => x[0])))} bis ${uhr(Math.max(...z.map(x => x[1])))}` : 'Geschlossen', n]; });
  /* Bilder von Kundinnen nur mit deren Einwilligung (Formular „Einwilligung Fotos“, zweite Frage) */
  const erlaubt = g => !g.kid || BD.S.formulare.ausgefuellt.some(f => f.kid === g.kid && f.vid === 'f5' && f.antworten[1] === 'ja');

  const kopf = klein => { const st = BD.S.studio, b = BD.S.bewertungen.filter(x => x.zeigen), n = BD.S.bewertungen; return `<header class="bp-kopf${klein ? ' klein' : ''}${st.titelbild ? '' : ' ohne-bild'}"><div class="bp-bild">${st.titelbild ? BD.bild(st.titelbild, '') : ''}</div><div class="bp-name">${st.logo || st.profilbild ? `<span class="bp-logo">${BD.bild(st.logo || st.profilbild, '')}</span>` : ''}<h1 tabindex="-1" ${BD.laengstes(st.name)}>${esc(st.name)}</h1>${klein ? '' : `${st.slogan ? `<p>${esc(st.slogan)}</p>` : ''}${b.length && L.imPaket(BD.S, 'bewertungen') ? `<p class="bp-sterne">${sterne(BD.schnitt(n))} ${zahl(BD.schnitt(n), 1)} aus ${wort(n.length, 'Bewertung', 'Bewertungen')}</p>` : ''}`}</div></header>`; };

  function start() {
    const S = BD.S, st = S.studio, d = S.dienste.filter(x => x.online && S.team.some(p => p.aktiv && p.bereiche.includes(x.bereich))), b = Object.keys(BEREICHE).filter(x => d.some(y => y.bereich === x)); if (!b.includes(W.bereich)) W.bereich = b[0];
    const zu = S.urlaube.filter(u => !u.mid && u.bis >= heute() && u.von <= plusTage(heute(), 28)), bilder = S.galerie.filter(g => ['foto', 'datei'].includes(g.bild.art) && !g.vorher && erlaubt(g)).sort((x, y) => (y.fav || 0) - (x.fav || 0)).slice(0, 9), bew = S.bewertungen.filter(x => x.zeigen && x.text).sort((x, y) => y.sterne - x.sterne || (x.datum < y.datum ? 1 : -1)).slice(0, 4), team = S.team.filter(p => p.aktiv), h = BD.wochentag(heute());
    return `${kopf()}<div class="bp-raster"><div class="bp-haupt">${st.text ? `<p class="bp-text">${esc(st.text)}</p>` : ''}
      ${zu.map(u => `<p class="hinweis">${ic('airplane-tilt')}<span>Vom ${fKurz(u.von)} bis ${fKurz(u.bis)} ist das Studio geschlossen.</span></p>`).join('')}
      ${!st.buchungOffen ? `<div class="hinweis ruhig">${ic('calendar-x')}<span><b>Zurzeit keine Online-Buchung</b>Ruf uns an${st.tel ? ` unter ${esc(st.tel)}` : ''} oder schreib uns, wir finden einen Termin.</span></div>` : ''}
      <section><h2>Was dürfen wir für dich tun?</h2>${b.length > 1 ? BD.filter('bw-bereich', b.map(x => [x, BEREICHE[x].name]), W.bereich, 'Bereich') : ''}<div class="liste bp-dienste">${d.filter(x => x.bereich === W.bereich).map(x => { const innen = `<span class="z-text"><b>${esc(x.name)}</b><small>${x.text ? `${esc(x.text)}<br>` : ''}${fDauer(x.dauer)}${x.anzahlung && st.anzahlung.aktiv ? ', mit Anzahlung' : ''}</small></span><span class="z-rechts"><span>${x.ab ? '<small>ab</small> ' : ''}${geld(x.preis)}</span></span>`; return st.buchungOffen ? `<button type="button" class="zeile" data-akt="bw-dienst" data-id="${x.id}">${innen}${ic('caret-right')}</button>` : `<div class="zeile">${innen}</div>`; }).join('') || '<p class="leise">Noch keine Behandlungen.</p>'}</div></section>
      ${bilder.length ? `<section><h2>Aus dem Studio</h2><div class="bp-bilder">${bilder.map(g => BD.bild(g.bild, g.titel || g.kat)).join('')}</div></section>` : ''}
      ${bew.length && L.imPaket(S, 'bewertungen') ? `<section><h2>Das sagen Kundinnen</h2><div class="bp-stimmen">${bew.map(x => `<figure>${sterne(x.sterne)}<blockquote>${esc(x.text)}</blockquote><figcaption>${esc(kurzname(L.finde(S, 'kundinnen', x.kid)))}, ${esc(L.finde(S, 'dienste', x.did)?.name || 'Behandlung')}</figcaption></figure>`).join('')}</div></section>` : ''}</div>
      <aside class="bp-neben">${team.length > 1 ? `<section><h2>Das Team</h2><div class="bp-team">${team.map(p => `<div>${avatar(p, { gross: 1 })}<b>${esc(p.name.split(' ')[0])}</b><small>${esc(p.chefin && p.bereiche[0] ? BEREICHE[p.bereiche[0]].artistin : p.rolle)}</small></div>`).join('')}</div></section>` : ''}
        <section><h2>Öffnungszeiten</h2><dl class="bp-zeiten">${BD.oeffnung().map(([t, z, n]) => `<div${n === h ? ' class="ist-heute"' : ''}><dt>${t}</dt><dd>${z}</dd></div>`).join('')}</dl></section>
        ${[st.strasse, st.ort, st.tel, st.insta].some(Boolean) ? `<section><h2>Hier findest du uns</h2><div class="bp-kontakt">${st.strasse || st.ort ? `<p>${ic('map-pin')}<span>${esc(st.strasse)}${st.strasse && st.ort ? '<br>' : ''}${esc(st.ort)}</span></p>` : ''}${st.tel ? `<a href="tel:${esc(st.tel.replace(/\s/g, ''))}">${ic('phone')}<span>${esc(st.tel)}</span></a>` : ''}${st.insta ? `<p>${ic('instagram-logo')}<span>${esc(st.insta)}</span></p>` : ''}</div></section>` : ''}
        ${st.stornoText ? `<section><h2>Wenn etwas dazwischenkommt</h2><p class="leise">${esc(st.stornoText)}</p></section>` : ''}</aside></div>`;
  }
  const auswahl = () => { const d = D(), preis = L.preisVon(BD.S, W.did, W.extras); return { d, preis, dauer: L.dauerVon(BD.S, W.did, W.extras), anz: L.anzahlungFuer(BD.S, W.did, preis) }; };
  const zusammen = ende => { const { d, preis, dauer } = auswahl(); return `<div class="bp-wahl"><span><b>${esc([d.name, ...W.extras.map(e => L.finde(BD.S, 'extras', e)?.name)].filter(Boolean).join(' + '))}</b><small>${ende ? `${fLang(W.datum)} um ${W.von}${wer().length > 1 || W.bei ? ` bei ${esc(L.finde(BD.S, 'team', W.bei)?.name.split(' ')[0] || '')}` : ''}` : fDauer(dauer)}</small></span><b class="bp-preis">${d.ab ? '<small>ab</small> ' : ''}${geld(preis)}</b></div>`; };
  const zurueck = (s, t) => `<button type="button" class="text-knopf" data-akt="bw-schritt" data-wert="${s}">${ic('arrow-left')}${t}</button>`;
  function zeit() {
    const { d, dauer } = auswahl(), p = wer(), ex = BD.S.extras.filter(x => x.bereich === d.bereich);
    return `${kopf(1)}<div class="bp-schritt">${zurueck('start', 'Andere Behandlung')}${zusammen()}
      ${ex.length ? `<section><h2>Möchtest du etwas dazu?</h2>${chips('Zusatzleistungen', 'extras', ex.map(x => [x.id, `${x.name} +${geld(x.preis)}`]), W.extras, { viele: 1, bei: 'bw-extra', stumm: 1 })}</section>` : ''}
      ${p.length > 1 ? `<section><h2>Zu wem möchtest du?</h2>${chips('Mitarbeiterin', 'bmid', [['', 'Egal'], ...p.map(x => [x.id, x.name.split(' ')[0]])], W.mid, { bei: 'bw-mid', stumm: 1 })}</section>` : ''}
      <section><h2>Wann passt es dir?</h2>${BD.zeitwahl({ mids: (W.mid ? [W.mid] : p.map(x => x.id)), dauer, datum: W.datum, von: W.von, akt: 'bw-zeit' })}</section></div>`;
  }
  function daten() {
    const st = BD.S.studio, { anz } = auswahl(), w = W.w;
    return `${kopf(1)}<div class="bp-schritt">${zurueck('zeit', 'Andere Zeit')}${zusammen(1)}<form class="form" data-form="buchen"><h2>Wie erreichen wir dich?</h2><div class="reihe">${feld('Vorname', 'vor', w.vor, { required: true, autocomplete: 'given-name' })}${feld('Nachname', 'nach', w.nach, { required: true, autocomplete: 'family-name' })}</div>${feld('Telefon', 'tel', w.tel, { typ: 'tel', required: true, autocomplete: 'tel' })}${feld('E-Mail', 'mail', w.mail, { typ: 'email', autocomplete: 'email', hinweis: 'Freiwillig' })}${feld('Möchtest du uns etwas sagen?', 'notiz', w.notiz, { zeilen: 3, placeholder: 'Wünsche, Allergien, Inspiration' })}
      ${anz ? `<div class="hinweis ruhig">${ic('coins')}<span><b>${geld(anz)} Anzahlung</b>Damit ist dein Platz sicher. Sie wird vom Preis abgezogen. Wie du zahlst, sagt dir das Studio mit der Bestätigung.</span></div>` : ''}
      ${schalter('Ich bin mit den Stornoregeln einverstanden', 'ok', w.ok, { hinweis: esc(st.stornoText) })}<button type="submit" class="knopf haupt voll">Termin anfragen</button><p class="leise klein-text">Deine Angaben nutzt das Studio nur für deinen Termin.</p></form></div>`;
  }
  function fertig() {
    const { anz } = auswahl(), st = BD.S.studio;
    return `${kopf(1)}<div class="bp-schritt bp-fertig"><div class="bp-nagel" aria-hidden="true">${ic('check')}</div><h2>Danke, ${esc(W.w.vor)}!</h2><p class="fliess">Deine Anfrage für ${fLang(W.datum)} um ${W.von} ist da. ${esc(st.name)} meldet sich mit der Bestätigung bei dir.</p>${zusammen(1)}${anz ? `<p class="leise">Die Anzahlung von ${geld(anz)} klärt das Studio mit dir bei der Bestätigung.</p>` : ''}
      <div class="knoepfe">${knopf('In meinen Kalender', { akt: 'bw-ics', i: 'calendar-plus' })}${knopf('Noch einen Termin', { akt: 'bw-neu' })}</div>
      <div class="hinweis ruhig bp-intern">${ic('eye')}<span><b>Nur in der Vorschau</b>So kommt eine Anfrage bei dir an: Sie steht als „Ausstehend“ im Kalender und auf deiner Startseite. <button type="button" class="text-link" data-akt="bw-ansehen">Anfrage ansehen</button></span></div></div>`;
  }
  seite('buchen', { titel: 'Buchungsseite', haupt: true, pur: true, eingabe: true, funktion: 'buchung', wozu: 'Kundinnen buchen rund um die Uhr selbst, auf einer Seite in deinen Farben.',
    inhalt: () => { if (W.schritt !== 'start' && !D()) W = frisch(); return `<div class="bp"><div class="bp-leiste"><span>${ic('eye')}Vorschau: So sehen Kundinnen deine Seite</span><button type="button" class="knopf lack klein" data-akt="bw-ende">Zurück zur App</button></div>${{ start, zeit, daten, fertig }[W.schritt]()}</div>`; },
    nach: () => { const a = BD.$('.tagwahl [aria-pressed=true]'); if (a) a.parentElement.scrollLeft = a.offsetLeft - a.parentElement.clientWidth / 2 + 26; } });
  const zu = (s, oben = true) => { W.schritt = s; BD.zeige(oben); if (oben) BD.$('.bp h1')?.focus({ preventScroll: true }); };
  aktionen['bw-ende'] = () => { W = frisch(); BD.gehe('studio'); };
  aktionen['bw-bereich'] = d => { W.bereich = d.wert; BD.zeige(); };
  aktionen['bw-dienst'] = d => { W.did = d.id; W.extras = []; W.mid = ''; W.datum = W.von = ''; zu('zeit'); };
  aktionen['bw-schritt'] = d => zu(d.wert);
  aktionen['bw-extra'] = (d, el) => { W.extras = el.checked ? [...W.extras, el.value] : W.extras.filter(x => x !== el.value); W.von = ''; BD.zeige(); };
  aktionen['bw-mid'] = d => { W.mid = d.wert; W.von = ''; BD.zeige(); };
  aktionen['bw-zeit-tag'] = d => { W.datum = d.datum; W.von = ''; BD.zeige(); };
  aktionen['bw-zeit'] = d => { Object.assign(W, { datum: d.datum, von: d.von, bei: d.mid }); zu('daten'); };
  aktionen['bw-neu'] = () => { const w = W.w; W = frisch(); W.w = { ...w, notiz: '' }; zu('start'); };
  aktionen['bw-ansehen'] = () => { const id = W.tid; W = frisch(); BD.gehe('heute'); setTimeout(() => BD.blatt('termin', { id }), 60); };
  formulare.buchen = w => {
    W.w = w; if (!w.vor || !w.nach) return BD.meldung('Bitte trag deinen Vor- und Nachnamen ein.'); if (w.tel.replace(/\D/g, '').length < 6) return BD.meldung('Bitte trag eine Telefonnummer ein, unter der wir dich erreichen.'); if (!w.ok) return BD.meldung('Bitte bestätige noch die Stornoregeln.');
    const { preis, dauer, anz } = auswahl(); if (L.konflikt(BD.S, { mid: W.bei, datum: W.datum, von: W.von, dauer })) { W.von = ''; zu('zeit'); return BD.meldung('Diese Zeit wurde gerade vergeben. Such dir bitte eine andere aus.'); }
    BD.aendern(null, S => {
      const nr = t => (t || '').replace(/\D/g, '').replace(/^(0049|49)/, '0'); let k = S.kundinnen.find(x => nr(x.tel) === nr(w.tel) && klein(x.vor) === klein(w.vor)) || S.kundinnen.find(x => klein(L.voll(x)) === klein(`${w.vor} ${w.nach}`));
      if (!k) { k = { id: BD.neu('k'), vor: w.vor, nach: w.nach, tel: w.tel, geb: '', mail: w.mail, insta: '', seit: heute(), notiz: '', allergien: [], styles: [], profile: {}, haut: 1, auge: 'Braun' }; S.kundinnen.push(k); }
      W.tid = BD.neu('t'); S.termine.push({ id: W.tid, kid: k.id, did: W.did, extras: W.extras, mid: W.bei, datum: W.datum, von: W.von, dauer, preis, status: 'ausstehend', anzahlung: anz ? { betrag: anz, am: null } : null, zahlung: null, notiz: w.notiz, online: true, seit: heute() });
    }); zu('fertig');
  };
  aktionen['bw-ics'] = () => { const { d, dauer } = auswahl(), st = BD.S.studio, t = (m) => W.datum.replace(/-/g, '') + 'T' + uhr(m).replace(':', '') + '00', rein = s => String(s).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'); BD.datei('Kalendereintrag', 'Termin.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BeautyDesk//DE', 'BEGIN:VEVENT', `UID:${W.tid}@beautydesk`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART:${t(minuten(W.von))}`, `DTEND:${t(minuten(W.von) + dauer)}`, `SUMMARY:${rein(`${d.name} bei ${st.name}`)}`, `LOCATION:${rein([st.strasse, st.ort].filter(Boolean).join(', '))}`, 'STATUS:TENTATIVE', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'), 'text/calendar'); };
}
