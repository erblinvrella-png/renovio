'use strict';
/* BeautyDesk – Kundinnen: Liste, Karte und Eintragen */
{
  const { esc, ic, heute, plusTage, tageZwischen, tageBisGeburtstag, wort, geld, alter, fRel, fSatz, fDatum, fKurz, klein, $, seite, aktionen, blaetter, formulare, live, knopf, feld, zeile, abschnitt, avatar } = BD, L = BD.logik;
  const K = id => L.finde(BD.S, 'kundinnen', id);
  /* „vor 3 Wochen“ sagt im Laden mehr als ein Datum */
  const vorWieLange = d => { const n = tageZwischen(d, heute()); return n < 1 ? 'heute' : n < 2 ? 'gestern' : n < 14 ? `vor ${n} Tagen` : n < 63 ? `vor ${Math.round(n / 7)} Wochen` : n < 730 ? `vor ${Math.round(n / 30.4)} Monaten` : `vor ${Math.floor(n / 365)} Jahren`; };

  /* Zwei Gruppen, an die man sonst nicht denkt. Gibt es gerade niemanden darin, steht sie nicht da. */
  const GRUPPEN = { '': ['Alle'], lange: ['Lange nicht da', S => L.langeNicht(S)], geb: ['Geburtstag bald', S => L.geburtstagBald(S)] };
  const wirdBald = k => { const n = tageBisGeburtstag(k.geb); return `${fRel(plusTage(heute(), n))}, wird ${alter(k.geb) + (n ? 1 : 0)}`; };
  let Q = '', F = '';
  const liste = () => { const S = BD.S, da = Q.trim() || S.kundinnen.length < 6 ? [] : Object.keys(GRUPPEN).filter(f => !f || GRUPPEN[f][1](S).length), gruppe = da.includes(F) ? F : '', l = gruppe ? GRUPPEN[gruppe][1](S) : L.suche(S, Q), heuteTag = heute(), gruppen = [];
    if (!l.length) return `<p class="leise zu-text">${Q.trim() ? 'Niemand gefunden.' : 'Noch keine Kundin.'}</p>`;
    const kommt = {}, war = {}; S.termine.forEach(t => { if (t.status === 'offen' && !L.vorbei(t)) { if (!kommt[t.kid] || L.nachZeit(t, kommt[t.kid]) < 0) kommt[t.kid] = t; } else if (t.status === 'fertig' && !(war[t.kid] > t.datum)) war[t.kid] = t.datum; });
    l.forEach(k => { const b = Q.trim() || gruppe ? '' : klein(k.name)[0]?.toUpperCase() || ''; if (gruppen.at(-1)?.[0] !== b) gruppen.push([b, '']); const n = kommt[k.id]; gruppen.at(-1)[1] += zeile({ vorn: avatar(k.name), titel: k.name, sub: gruppe === 'geb' ? wirdBald(k) : n ? `Kommt ${n.datum === heuteTag ? `heute um ${n.von}` : fSatz(n.datum)}` : war[k.id] ? `Zuletzt ${vorWieLange(war[k.id])}` : 'Noch kein Besuch', rechts: ic('caret-right'), hash: 'kundin-' + k.id }); });
    return (da.length > 1 ? `<div class="wisch" role="group" aria-label="Welche Kundinnen?">${da.map(f => `<button type="button" class="chip-knopf" data-akt="k-gruppe" data-f="${f}" aria-pressed="${f === gruppe}">${GRUPPEN[f][0]}</button>`).join('')}</div>` : '') + gruppen.map(([b, z]) => `${b ? `<h2>${esc(b)}</h2>` : ''}<div class="liste">${z}</div>`).join(''); };
  seite('kundinnen', { titel: 'Kundinnen', taste: ['Kundin eintragen', 'kundin-neu', 'user-plus'],
    kopf: () => `<h1 tabindex="-1">Kundinnen</h1>${BD.S.kundinnen.length > 5 || Q ? `<label class="suche">${ic('magnifying-glass')}<input type="search" id="k-suche" value="${esc(Q)}" data-live="k-suche" placeholder="Name oder Handynummer" aria-label="Kundin suchen" autocomplete="off"></label>` : ''}`,
    inhalt: () => `<div id="k-liste" class="nach-abc">${liste()}</div>` });
  live['k-suche'] = v => { Q = v; $('#k-liste').innerHTML = liste(); };
  aktionen['k-gruppe'] = d => { F = d.f; BD.zeige(); };

  /* ---------- Die Karte einer Kundin ---------- */
  let alle = '';
  seite('kundin', { tab: 'kundinnen', titel: ([id]) => K(id)?.name ?? null, zurueck: 'kundinnen', taste: ([id]) => ['Termin eintragen', 'termin-neu', 'plus', { kid: id, tag: heute() }],
    kopf: ([id]) => { const k = K(id), b = L.besuche(BD.S, id).filter(t => t.status === 'fertig'), geb = k.geb ? `Geburtstag ${fDatum(k.geb).slice(0, 6)}, ${alter(k.geb)} Jahre` : '';
      return `<div class="k-kopf">${avatar(k.name, 1)}<div><h1 tabindex="-1" ${BD.laengstes(k.name)}>${esc(k.name)}</h1><p>${b.length ? `${wort(b.length, 'Besuch', 'Besuche')}, zuletzt ${vorWieLange(b[0].datum)}` : 'Noch kein Besuch'}</p>${L.umsatz(BD.S, id) ? `<p>Bisher ${geld(L.umsatz(BD.S, id))}</p>` : ''}${geb ? `<p>${geb}</p>` : ''}</div></div>
        <div class="knoepfe">${k.tel ? knopf(k.tel, { link: 'tel:' + k.tel.replace(/[^\d+]/g, ''), i: 'phone' }) : ''}${knopf('Ändern', { akt: 'kundin-aendern', d: { id }, i: 'pencil-simple' })}</div>`; },
    inhalt: ([id]) => { const S = BD.S, k = K(id), n = L.naechster(S, id), b = L.besuche(S, id), m = L.letzteKarte(S, id), kurz = alle === id ? b : b.slice(0, 5);
      return `${k.achtung ? `<p class="achtung">${ic('warning', 1)}<span>${esc(k.achtung)}</span></p>` : ''}${k.notiz ? `<p class="notiz">${esc(k.notiz)}</p>` : ''}
        ${n ? abschnitt('Nächster Termin', `<div class="liste">${zeile({ i: 'calendar-blank', titel: `${fRel(n.datum)} um ${n.von}`, sub: esc(n.was), rechts: ic('caret-right'), akt: 'termin', d: { id: n.id } })}</div>`) : ''}
        ${abschnitt('Zuletzt gemacht', m ? `<p class="leise">${fDatum(m.datum)}${m.was ? `, ${esc(m.was)}` : ''}</p>${BD.behandlung(m)}` : '<p class="leise">Merk dir hier, was du gemacht hast. Beim nächsten Mal steht es schon da.</p>', knopf(m ? 'Neu' : 'Eintragen', { akt: 'karte', d: { kid: id }, i: 'plus', klasse: 'klein' }))}
        ${BD.stempelAbschnitt(id)}${b.length ? abschnitt('Besuche', `<div class="liste">${kurz.map(t => zeile({ titel: t.was || 'Behandlung', sub: `${fKurz(t.datum)}${t.datum.slice(0, 4) === heute().slice(0, 4) ? '' : ` ${t.datum.slice(0, 4)}`}${t.karte?.vorher || t.karte?.nachher ? ', mit Foto' : ''}`, rechts: t.status === 'fehlte' ? '<small>Nicht gekommen</small>' : t.zahlung ? geld(L.bezahlt(t)) : '', akt: 'termin', d: { id: t.id } })).join('')}</div>${b.length > kurz.length ? knopf(`Alle ${b.length} Besuche zeigen`, { akt: 'k-alle', d: { id }, art: 'still' }) : ''}`) : ''}`; } });
  aktionen['k-alle'] = d => { alle = d.id; BD.zeige(); };

  /* ---------- Eintragen und ändern. Nur der Name ist nötig. ---------- */
  blaetter.kundin = ({ id, name = '', fuer }) => { const k = id ? K(id) : { name, tel: '', achtung: '', notiz: '', geb: '' }; if (!k) return null;
    return { titel: id ? 'Kundin ändern' : 'Neue Kundin', inhalt: `<form data-form="kundin" id="kf" class="form"><input type="hidden" name="id" value="${esc(id || '')}"><input type="hidden" name="fuer" value="${esc(fuer || '')}">
        ${feld('Vor- und Nachname', 'name', k.name, { required: true, maxlength: 60, autocapitalize: 'words', ...(id || name ? {} : { 'data-fokus': true }) })}${feld('Handy', 'tel', k.tel, { typ: 'tel', maxlength: 30 })}${feld('Was verträgt sie nicht?', 'achtung', k.achtung, { maxlength: 120, placeholder: 'Zum Beispiel Latex' })}${feld('Geburtstag', 'geb', k.geb, { typ: 'date', max: heute() })}${feld('Notiz', 'notiz', k.notiz, { zeilen: 2, maxlength: 600 })}</form>`,
      fuss: `${id ? knopf('Löschen', { akt: 'kundin-weg', d: { id }, art: 'gefahr', i: 'trash' }) : ''}${knopf(id ? 'Speichern' : 'Eintragen', { typ: 'submit', form: 'kf', art: 'haupt' })}` }; };
  aktionen['kundin-neu'] = d => BD.blatt('kundin', { name: d.name || '', fuer: d.fuer || '' });
  aktionen['kundin-aendern'] = d => BD.blatt('kundin', { id: d.id });
  formulare.kundin = w => { const { id, fuer, ...x } = w; if (!x.name) return BD.meldung('Der Name fehlt noch.'); x.name = x.name.replace(/\s+/g, ' ');
    if (id) { BD.blattZu(true); return BD.aendern(`${x.name} gespeichert`, () => { Object.assign(K(id), x); }); }
    const neu = BD.neu('k'), rein = S => { S.kundinnen.push({ id: neu, ...x, seit: heute() }); };
    if (fuer === 'termin') { BD.neueKundinImTermin(neu); rein(BD.S); BD.S.geaendert = true; BD.sichern(); BD.blattZu(); return BD.zeige(); }
    BD.blattZu(true); BD.aendern(`${x.name} eingetragen`, rein); BD.gehe('kundin-' + neu); };
  /* Die Einnahmen bleiben stimmig, alles Persönliche ist weg */
  aktionen['kundin-weg'] = d => { const n = K(d.id).name; BD.blattZu(true); BD.aendern(`${n} gelöscht`, S => { S.kundinnen = S.kundinnen.filter(k => k.id !== d.id); S.termine = S.termine.filter(t => t.kid !== d.id || t.zahlung); S.termine.forEach(t => { if (t.kid === d.id) { t.kid = ''; t.karte = null; } }); }); };
}
