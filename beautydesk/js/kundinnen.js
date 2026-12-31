'use strict';
/* BeautyDesk – Kundinnen: Kartei mit Suche, Kundenkarte mit Mapping, Verlauf, Bildern und Formularen */
{
  const { esc, ic, heute, plusTage, tageZwischen, fKurz, fDatum, fMonat, fRel, alter, tageBisGeburtstag, geld, wort, klein, liste, seite, zeile, abschnitt, leer, knopf, feld, chips, avatar, aktionen, formulare, blaetter, live, BEREICHE } = BD, L = BD.logik;
  const K = id => L.finde(BD.S, 'kundinnen', id);
  const F = { q: '', f: 'alle' };
  const wannZuletzt = d => { const n = tageZwischen(d, heute()); return n === 0 ? 'heute' : n === 1 ? 'gestern' : n < 14 ? `vor ${n} Tagen` : n < 70 ? `vor ${Math.round(n / 7)} Wochen` : `vor ${Math.round(n / 30)} Monaten`; };

  /* ================= Kartei ================= */
  function kartei() {
    const S = BD.S, m = {}; S.termine.slice().sort(L.nachZeit).forEach(t => { const x = m[t.kid] ||= { n: 0, b: {} }; const b = L.bereichVon(S, t); if (L.belegt(t)) x.b[b] = (x.b[b] || 0) + 1; if (t.status === 'fertig') { x.n++; x.letzter = t; } else if (['bestaetigt', 'ausstehend'].includes(t.status) && !L.vorbei(t)) x.naechster ||= t; });
    const faellig = new Set(L.wiederbuchungen(S).map(x => x.k.id));
    return S.kundinnen.map(k => ({ k, n: 0, b: {}, ...m[k.id], faellig: faellig.has(k.id) })).sort((a, b) => L.voll(a.k).localeCompare(L.voll(b.k), 'de'));
  }
  const REGELN = { alle: ['Alle', () => true], faellig: ['Wieder fällig', x => x.faellig], neu: ['Neu', x => x.n <= 1], allergie: ['Allergien', x => x.k.allergien?.length] };
  function ergebnis() {
    const alle = kartei(), q = klein(F.q.trim()), regel = REGELN[F.f]?.[1] || (x => x.b[F.f] || x.k.profile?.[F.f]);
    const l = alle.filter(x => regel(x) && (!q || klein(`${L.voll(x.k)} ${x.k.insta} ${(x.k.styles || []).join(' ')}`).includes(q) || (x.k.tel || '').replace(/\s/g, '').includes(q.replace(/\s/g, '')))); let buchstabe = '';
    return l.length ? `<div class="kartei">${l.map(x => { const a = L.voll(x.k)[0].toUpperCase(), kopf = a !== buchstabe ? `<h2 class="buchstabe">${esc(buchstabe = a)}</h2>` : ''; return kopf + zeile({ vorn: avatar(x.k, { b: Object.keys(x.b).sort((p, r) => x.b[r] - x.b[p])[0] || Object.keys(x.k.profile || {})[0] || '' }), titel: L.voll(x.k), sub: x.naechster ? `Nächster Termin ${BD.fSatz(x.naechster.datum)}, ${x.naechster.von}` : x.letzter ? `Zuletzt ${wannZuletzt(x.letzter.datum)}` : 'Noch kein Termin', rechts: x.k.allergien?.length ? `<span class="warn-ic" title="Unverträglichkeit">${ic('warning', 1)}<span class="nur-vorlesen">Unverträglichkeit hinterlegt</span></span>` : x.faellig ? '<small>fällig</small>' : null, hash: 'kundin-' + x.k.id }); }).join('')}</div>`
      : leer('users-three', q ? 'Niemand gefunden' : 'Hier ist noch niemand', q ? 'Prüfe die Schreibweise oder leg eine neue Kundin an.' : 'Leg deine erste Kundin an oder trag direkt einen Termin ein.', knopf('Neue Kundin', { akt: 'kundin-neu', art: 'haupt', i: 'user-plus' }));
  }
  seite('kundinnen', { titel: 'Kundinnen', haupt: true, funktion: 'kundinnen',
    aktionen: () => BD.rund('user-plus', 'Neue Kundin', 'kundin-neu'),
    kopf: () => { const a = kartei(); if (!a.length) return '<p>Name, Kontakt, Allergien und alle Behandlungen auf einer Karte.</p>'; const b = Object.keys(BEREICHE).filter(x => a.some(y => y.b[x])); return `<label class="suchfeld kopf-suche">${ic('magnifying-glass')}<span class="nur-vorlesen">Kundinnen durchsuchen</span><input type="search" id="k-q" data-live="kundinnen" value="${esc(F.q)}" placeholder="${wort(a.length, 'Kundin', 'Kundinnen')} durchsuchen" autocomplete="off"></label>
      <div class="kopf-filter">${BD.filter('k-filter', [...Object.entries(REGELN).map(([v, [t, f]]) => [v, t, v === 'alle' ? null : a.filter(f).length]), ...(b.length > 1 ? b.map(x => [x, BEREICHE[x].name]) : [])], F.f)}</div>`; },
    inhalt: () => `<div id="k-liste">${ergebnis()}</div>` });
  live.kundinnen = v => { F.q = v; BD.$('#k-liste').innerHTML = ergebnis(); };
  aktionen['k-filter'] = d => { F.f = d.wert; BD.zeige(); };

  /* ================= Kundenkarte ================= */
  const tab = { id: '', wert: 'karte' };
  const TABS = [['karte', 'Karte'], ['mapping', 'Mapping'], ['verlauf', 'Verlauf'], ['bilder', 'Bilder'], ['formulare', 'Formulare']];
  const art = (k, w) => w.besuche === 0 ? 'Neue Kundin' : L.istStamm(BD.S, k.id) ? `Stammkundin, ${w.besuche} Besuche` : `${wort(w.besuche, 'Besuch', 'Besuche')} bisher`;

  /* Zeitstrahl: jeder Besuch der letzten sechs Monate als kleiner Nagel */
  function strahl(k) {
    const S = BD.S, von = plusTage(heute(), -182), bis = plusTage(heute(), 35), breit = tageZwischen(von, bis), l = S.termine.filter(t => t.kid === k.id && t.datum >= von && t.datum <= bis && L.belegt(t)); if (l.length < 2) return '';
    const mon = []; for (let m = heute().slice(0, 7), i = 0; i < 7; i++, m = BD.plusMonate(m, -1)) if (m + '-01' >= von) mon.push(m);
    return `<div class="strahl" role="img" aria-label="${wort(l.length, 'Termin', 'Termine')} in den letzten sechs Monaten"><div class="st-linie">${mon.map(m => `<span style="left:${tageZwischen(von, m + '-01') / breit * 100}%">${BD.fMonatKurz(m)}</span>`).join('')}<b style="left:${182 / breit * 100}%"></b>${l.map(t => `<i class="farbe${t.status === 'fertig' ? '' : ' leer-f'}" data-b="${L.bereichVon(S, t)}" style="left:${tageZwischen(von, t.datum) / breit * 100}%" title="${fKurz(t.datum)}, ${esc(L.terminText(S, t))}"></i>`).join('')}</div></div>`;
  }
  const inhalte = {
    karte: (k, w) => {
      const S = BD.S, wu = L.imPaket(S, 'formulare') ? L.angabe(S, k.id, 'wunsch') : null, r = w.rhythmus, n = k.geb ? tageBisGeburtstag(k.geb) : null, fakten = [k.tel && ['phone', k.tel, 'Telefon', `tel:${k.tel.replace(/\s/g, '')}`], k.insta && ['instagram-logo', k.insta, 'Instagram', /beispiel$/.test(k.insta) ? '' : `https://www.instagram.com/${encodeURIComponent(k.insta.replace('@', ''))}/`], k.mail && ['envelope-simple', k.mail, 'E-Mail', `mailto:${k.mail}`], k.geb && ['cake', `${fDatum(k.geb)}, ${alter(k.geb)} Jahre`, n === 0 ? 'Heute Geburtstag' : n <= 30 ? `Geburtstag in ${wort(n, 'Tag', 'Tagen')}` : 'Geburtstag'], ['calendar-check', fMonat(k.seit.slice(0, 7)), 'Kundin seit']].filter(Boolean);
      return `${w.naechster ? abschnitt('Nächster Termin', `<div class="liste">${zeile({ i: 'calendar-check', titel: `${fRel(w.naechster.datum)}, ${w.naechster.von}`, sub: esc(L.terminText(S, w.naechster)), rechts: w.naechster.status === 'ausstehend' ? '<small>ausstehend</small>' : null, akt: 'termin', d: { id: w.naechster.id } })}</div>`) : abschnitt('Nächster Termin', `<div class="liste">${zeile({ i: 'calendar-plus', titel: 'Noch keiner eingetragen', sub: r ? `${esc(k.vor)} kommt sonst etwa alle ${wort(L.wochen(r.tage), 'Woche', 'Wochen')}` : 'Jetzt einen Termin finden', akt: 'termin-neu', d: { kid: k.id } })}</div>`)}
        ${k.notiz || k.styles?.length || wu ? abschnitt('Gut zu wissen', `${k.styles?.length ? `<p class="stile">${k.styles.map(s => `<span>${esc(s)}</span>`).join('')}</p>` : ''}${wu ? `<p class="k-wunsch">${ic('heart')}<span>${esc(wu.wert)} <small>Wunsch vom ${fDatum(wu.datum)}</small></span></p>` : ''}${k.notiz ? `<p class="notiz">${esc(k.notiz)}</p>` : ''}`) : ''}
        ${abschnitt('Besuche', `<div class="werte"><div><b>${w.besuche}</b><span>${w.besuche === 1 ? 'Besuch' : 'Besuche'}</span></div>${L.darf(S, 'finanzen') ? `<div><b>${geld(w.umsatz)}</b><span>Umsatz</span></div>` : ''}<div><b>${r ? wort(L.wochen(r.tage), 'Woche', 'Wochen') : 'offen'}</b><span>üblicher Abstand</span></div>${w.noshow ? `<div><b>${w.noshow}</b><span>nicht erschienen</span></div>` : ''}</div>${strahl(k)}`)}
        ${abschnitt('Kontakt', `<div class="liste">${fakten.map(([i, t, s, h]) => h ? `<a class="zeile" href="${esc(h)}"${h.startsWith('https') ? ' target="_blank" rel="noopener noreferrer"' : ''}><span class="z-ic">${ic(i)}</span><span class="z-text"><b>${esc(t)}</b><small>${s}</small></span></a>` : zeile({ i, titel: t, sub: s })).join('')}</div>`, { rechts: `<button type="button" class="text-knopf" data-akt="kundin-bearbeiten" data-id="${k.id}">Bearbeiten</button>` })}`;
    },
    mapping: k => {
      const S = BD.S; if (!L.imPaket(S, 'mapping')) return gesperrt('mapping'); const da = Object.keys(k.profile || {}), rest = Object.keys(BEREICHE).filter(b => !da.includes(b) && S.team.some(p => p.bereiche.includes(b)));
      return `${da.length ? `<div class="profile">${da.map(b => `<a class="profil" href="#mapping-${k.id}-${b}"><span class="p-bild">${BD.profilBild(k, b, { karte: b === 'lashes' || b === 'kosmetik' })}</span><span class="p-text"><b>${BEREICHE[b].name}</b><small>${esc(BD.profilKurz(b, k.profile[b]))}</small><small class="p-datum">Stand ${fDatum(k.profile[b].datum)}</small></span></a>`).join('')}</div>` : leer('palette', 'Noch kein Behandlungsprofil', 'Halte Längen, Farben und Rezepturen fest, damit das nächste Mal alles sofort sitzt.')}
        ${rest.length ? abschnitt(da.length ? 'Weiteres Profil anlegen' : 'Profil anlegen', `<div class="knoepfe">${rest.map(b => `<a class="knopf neben" href="#mapping-${k.id}-${b}">${ic(BEREICHE[b].ic)}${BEREICHE[b].name}</a>`).join('')}</div>`) : ''}`;
    },
    verlauf: k => {
      const S = BD.S, l = S.termine.filter(t => t.kid === k.id && (L.vorbei(t) || t.status === 'fertig')).sort(L.nachZeit).reverse(), n = tab.alle ? l.length : 12; if (!l.length) return leer('calendar-blank', 'Noch keine Besuche', 'Nach dem ersten Termin steht hier, was gemacht wurde.');
      return `<div class="liste">${l.slice(0, n).map(t => zeile({ vorn: `<i class="farbe lang" data-b="${L.bereichVon(S, t)}"></i>`, titel: L.terminText(S, t), sub: `${fKurz(t.datum)}${t.datum.slice(0, 4) !== heute().slice(0, 4) ? ' ' + t.datum.slice(0, 4) : ''}${L.finde(S, 'team', t.mid) ? ' bei ' + esc(L.finde(S, 'team', t.mid).name.split(' ')[0]) : ''}`, rechts: t.status === 'fertig' ? `${geld(t.preis)}${t.zahlung ? '' : '<small class="fehler">offen</small>'}` : `<small>${L.STATUS[t.status]}</small>`, akt: 'termin', d: { id: t.id } })).join('')}</div>${l.length > n ? `<button type="button" class="text-knopf mittig" data-akt="k-alle">Alle ${l.length} anzeigen</button>` : ''}`;
    },
    bilder: k => { if (!L.imPaket(BD.S, 'galerie')) return gesperrt('galerie'); const l = BD.S.galerie.filter(g => g.kid === k.id); return `<div class="knoepfe">${knopf('Bild hinzufügen', { akt: 'bild-neu', d: { kid: k.id }, i: 'camera', art: 'haupt' })}${knopf('Vorher-Nachher', { akt: 'bild-neu', d: { kid: k.id, vn: 1 }, i: 'columns' })}</div>${l.length ? `<div class="abstand">${BD.bildraster(l)}</div>` : leer('image', 'Noch keine Bilder', `Hier sammelst du Ergebnisse und Vergleiche von ${k.vor}.`)}`; },
    formulare: k => {
      const S = BD.S; if (!L.imPaket(S, 'formulare')) return gesperrt('formulare'); const da = S.formulare.ausgefuellt.filter(f => f.kid === k.id).sort((a, b) => a.datum < b.datum ? 1 : -1), b = new Set([...Object.keys(k.profile || {}), ...S.termine.filter(t => t.kid === k.id && L.belegt(t)).map(t => L.bereichVon(S, t))]), fehlt = S.formulare.vorlagen.filter(v => (!v.bereich || b.has(v.bereich)) && !da.some(f => f.vid === v.id));
      return `${fehlt.length ? abschnitt('Noch offen', `<div class="liste">${fehlt.map(v => zeile({ i: 'clipboard-text', titel: v.name, sub: v.pflicht ? 'Vor der ersten Behandlung ausfüllen' : 'Freiwillig', rechts: '<span class="text-knopf">Ausfüllen</span>', hash: `ausfuellen-${v.id}-${k.id}` })).join('')}</div>`) : ''}${da.length ? abschnitt('Ausgefüllt', `<div class="liste">${da.map(f => zeile({ i: 'signature', titel: L.formularStand(S, f).name, sub: `Unterschrieben am ${fDatum(f.datum)}`, akt: 'formular-ansehen', d: { id: f.id } })).join('')}</div>`) : fehlt.length ? '' : leer('clipboard-text', 'Keine Formulare', 'Vorlagen legst du unter Formulare an.')}`;
    }
  };
  const gesperrt = f => `<div class="hinweis ruhig">${ic('lock-simple', 1)}<span><b>${L.FUNKTIONEN[f]}</b>Das ist im Paket ${esc(L.paketFuer(BD.S, f)?.name || 'Pro')} enthalten. <a href="#abo" class="text-link">Pakete vergleichen</a></span></div>`;
  seite('kundin', { titel: ([id]) => K(id) ? L.voll(K(id)) : null, zurueck: 'kundinnen', gehoertZu: 'kundinnen', funktion: 'kundinnen', ohneTitel: true,
    aktionen: ([id]) => BD.rund('pencil-simple', 'Kundin bearbeiten', 'kundin-bearbeiten', { id }),
    kopf: ([id]) => { const k = K(id), w = L.kundenwerte(BD.S, id); if (tab.id !== id) { tab.id = id; tab.wert = 'karte'; tab.alle = false; }
      return `<div class="k-kopf">${avatar(k, { gross: 1 })}<div><h1 tabindex="-1" ${BD.laengstes(L.voll(k))}>${esc(L.voll(k))}</h1><p>${art(k, w)}</p></div></div><div class="k-tasten"><button type="button" class="knopf haupt" data-akt="termin-neu" data-kid="${k.id}">${ic('calendar-plus')}Termin</button>${k.tel ? `<a class="knopf umriss" href="tel:${esc(k.tel.replace(/\s/g, ''))}">${ic('phone')}Anrufen</a>` : ''}<button type="button" class="knopf umriss" data-akt="nachricht" data-id="${k.id}">${ic('chat-circle-text')}<span>Schreiben</span></button></div>`; },
    inhalt: ([id]) => { const k = K(id), w = L.kundenwerte(BD.S, id); return `${k.allergien?.length ? `<div class="hinweis rot k-allergie">${ic('warning', 1)}<span><b>Unverträglich</b>${esc(liste(k.allergien))}</span></div>` : ''}<div class="reiter" role="tablist">${TABS.map(([v, t]) => `<button type="button" role="tab" id="kt-${v}" aria-selected="${tab.wert === v}" data-akt="k-tab" data-wert="${v}">${t}</button>`).join('')}</div><div class="k-inhalt k-${tab.wert}" role="tabpanel">${inhalte[tab.wert](k, w)}</div>`; },
    nach: () => { const a = BD.$('.reiter [aria-selected=true]'); if (a) a.parentElement.scrollLeft = a.offsetLeft - 20; } });
  aktionen['k-tab'] = d => { tab.wert = d.wert; BD.zeige(); };
  aktionen['k-alle'] = () => { tab.alle = true; BD.zeige(); };
  BD.kundeTab = (id, v) => { Object.assign(tab, { id, wert: v, alle: false }); };

  /* ================= Anlegen und bearbeiten ================= */
  let B = null; BD.entwurf('kundin', () => B, x => { B = x; });
  blaetter['kundin-form'] = () => { const k = B, hautwahl = BD.HAUT.map(([n, f], i) => `<label class="ton" style="--f:${f}"><input type="radio" name="haut" value="${i}"${+k.haut === i ? ' checked' : ''}><span class="nur-vorlesen">${n}</span></label>`).join('');
    return { titel: k.id ? 'Kundin bearbeiten' : 'Neue Kundin', inhalt: `<form id="kf" class="form" data-form="kundin"><div class="reihe">${feld('Vorname', 'vor', k.vor, { required: true })}${feld('Nachname', 'nach', k.nach)}</div>${feld('Telefon', 'tel', k.tel, { typ: 'tel' })}<div class="reihe">${feld('Geburtstag', 'geb', k.geb, { typ: 'date', max: heute() })}${feld('Instagram', 'insta', k.insta, { placeholder: '@name', autocapitalize: 'none' })}</div>${feld('E-Mail', 'mail', k.mail, { typ: 'email' })}
      ${feld('Unverträglichkeiten', 'allergien', (k.allergien || []).join(', '), { hinweis: 'Mehrere mit Komma trennen. Sie erscheinen als Warnung bei jedem Termin.' })}${feld('Lieblingsstyles', 'styles', (k.styles || []).join(', '), { hinweis: 'Zum Beispiel Cat Eye, Mandelform, warme Blondtöne' })}${feld('Notiz', 'notiz', k.notiz, { zeilen: 3 })}
      <fieldset class="toene"><legend>Hautton für die Zeichnungen</legend><div>${hautwahl}</div></fieldset>${chips('Augenfarbe', 'auge', BD.AUGEN, k.auge)}
      ${k.id ? knopf('Kundin löschen', { akt: 'kundin-weg', d: { id: k.id }, art: 'gefahr', i: 'trash' }) : ''}</form>`, fuss: '<button type="submit" form="kf" class="knopf haupt">Speichern</button>' }; };
  aktionen['kundin-neu'] = () => { if (!L.platzFuerKundin(BD.S)) return BD.blatt('voll'); B = { vor: '', nach: '', haut: 1, auge: 'Braun' }; BD.blatt('kundin-form'); };
  aktionen['kundin-bearbeiten'] = d => { B = BD.klon(K(d.id)); BD.blatt('kundin-form'); };
  formulare.kundin = w => {
    if (!w.vor) return BD.meldung('Trag noch den Vornamen ein.'); const teile = s => s.split(',').map(x => x.trim()).filter(Boolean), id = B.id; BD.blattZu(true);
    const daten = { vor: w.vor, nach: w.nach, tel: w.tel, geb: w.geb, mail: w.mail, insta: w.insta && !w.insta.startsWith('@') ? '@' + w.insta : w.insta, allergien: teile(w.allergien), styles: teile(w.styles), notiz: w.notiz, haut: +w.haut, auge: w.auge }; let neu = '';
    BD.aendern(id ? 'Kundenkarte gespeichert' : `${w.vor} ist angelegt`, S => { if (id) Object.assign(K(id), daten); else { neu = BD.neu('k'); S.kundinnen.push({ id: neu, seit: heute(), profile: {}, ...daten }); } }); if (neu) BD.gehe('kundin-' + neu);
  };
  aktionen['kundin-weg'] = d => { const n = L.voll(K(d.id)); BD.blattZu(true); BD.aendern(`${n} gelöscht`, S => { S.kundinnen = S.kundinnen.filter(k => k.id !== d.id); S.warteliste = S.warteliste.filter(w => w.kid !== d.id); S.formulare.ausgefuellt = S.formulare.ausgefuellt.filter(f => f.kid !== d.id); S.termine = S.termine.filter(t => t.kid !== d.id || t.status === 'fertig'); S.galerie.forEach(g => { if (g.kid === d.id) g.kid = ''; }); }); BD.gehe('kundinnen'); };
}
