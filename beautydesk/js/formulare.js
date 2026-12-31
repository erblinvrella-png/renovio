'use strict';
/* BeautyDesk – Digitale Kundenformulare: Vorlagen, Ausfüllen auf dem Studio-Gerät, Unterschrift mit dem Finger */
{
  const { esc, ic, heute, fDatum, fKurz, wort, klein, seite, zeile, abschnitt, leer, knopf, feld, wahl, schalter, avatar, aktionen, formulare, blaetter, live, BEREICHE } = BD, L = BD.logik;
  const V = id => BD.S.formulare.vorlagen.find(v => v.id === id), A = id => BD.S.formulare.ausgefuellt.find(a => a.id === id), K = id => L.finde(BD.S, 'kundinnen', id);
  const unterschrift = d => `<svg class="unterschrift" viewBox="0 0 140 50" role="img" aria-label="Unterschrift"><path d="${esc(d)}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  seite('formulare', { titel: 'Formulare', haupt: true, funktion: 'formulare', wozu: 'Anamnese und Einwilligung direkt auf dem Handy ausfüllen und unterschreiben lassen.',
    aktionen: () => BD.rund('plus', 'Eigenes Formular anlegen', 'vorlage'),
    kopf: () => '<p>Gib deiner Kundin das Handy: Fragen antippen, unterschreiben, fertig. Unverträglichkeiten und Wünsche landen automatisch in ihrer Karte.</p>',
    inhalt: () => {
      const S = BD.S, fehlt = S.termine.filter(t => L.belegt(t) && t.status !== 'fertig' && !L.vorbei(t) && t.datum <= BD.plusTage(heute(), 7)).sort(L.nachZeit).map(t => [t, L.fehlendeFormulare(S, t.kid, L.bereichVon(S, t))[0]]).filter(([, f]) => f), einmal = [...new Map(fehlt.map(x => [x[0].kid + x[1].id, x])).values()].slice(0, 6), zuletzt = S.formulare.ausgefuellt.slice().sort((a, b) => a.datum < b.datum ? 1 : -1).slice(0, 8);
      return `<div class="zwei-spalten"><div>${einmal.length ? abschnitt('Fehlt vor dem nächsten Termin', `<div class="liste">${einmal.map(([t, f]) => zeile({ vorn: avatar(K(t.kid) || {}), titel: L.voll(K(t.kid)), sub: `${esc(f.name)}, Termin ${BD.fSatz(t.datum)} um ${t.von}`, rechts: ic('caret-right'), hash: `ausfuellen-${f.id}-${t.kid}` })).join('')}</div>`) : ''}
        ${abschnitt('Deine Formulare', `<div class="liste">${S.formulare.vorlagen.map(v => zeile({ i: v.bereich ? BEREICHE[v.bereich].ic : 'clipboard-text', titel: v.name, sub: `${wort(v.fragen.length, 'Frage', 'Fragen')}, ${v.pflicht ? 'vor der ersten Behandlung' : 'freiwillig'}`, rechts: `${S.formulare.ausgefuellt.filter(a => a.vid === v.id).length}<small>ausgefüllt</small>`, akt: 'formular', d: { id: v.id } })).join('')}</div>`)}</div>
        <div>${abschnitt('Zuletzt unterschrieben', zuletzt.length ? `<div class="liste">${zuletzt.map(a => zeile({ vorn: avatar(K(a.kid) || {}), titel: L.voll(K(a.kid)), sub: `${esc(L.formularStand(S, a).name)}, ${fKurz(a.datum)}`, rechts: unterschrift(a.unterschrift), akt: 'formular-ansehen', d: { id: a.id } })).join('')}</div>` : leer('signature', 'Noch nichts unterschrieben', 'Ausgefüllte Formulare erscheinen hier und in der Kundenkarte.'))}</div></div>`;
    } });

  /* ---------- Formular öffnen: wer füllt es aus? ---------- */
  let Q = '';
  const wer = id => { const q = klein(Q), l = BD.S.kundinnen.filter(k => !q || klein(L.voll(k)).includes(q)).sort((a, b) => BD.S.formulare.ausgefuellt.some(f => f.vid === id && f.kid === a.id) - BD.S.formulare.ausgefuellt.some(f => f.vid === id && f.kid === b.id) || L.voll(a).localeCompare(L.voll(b), 'de')).slice(0, 7); return l.length ? `<div class="liste">${l.map(k => { const f = BD.S.formulare.ausgefuellt.find(x => x.vid === id && x.kid === k.id); return zeile({ vorn: avatar(k), titel: L.voll(k), sub: f ? `Schon am ${fDatum(f.datum)} ausgefüllt` : 'Noch nicht ausgefüllt', akt: 'gehe', d: { hash: `ausfuellen-${id}-${k.id}` } }); }).join('')}</div>` : '<p class="leise">Niemand gefunden.</p>'; };
  blaetter.formular = ({ id }) => { const v = V(id); return v ? { titel: v.name, inhalt: `<label class="suchfeld">${ic('magnifying-glass')}<span class="nur-vorlesen">Kundin suchen</span><input type="search" id="fo-q" data-live="formular" data-vid="${id}" value="${esc(Q)}" placeholder="Wer füllt es aus?" autocomplete="off"></label><div id="fo-wer" class="abstand">${wer(id)}</div>`, fuss: knopf('Fragen bearbeiten', { akt: 'vorlage', d: { id }, i: 'pencil-simple' }) } : null; };
  aktionen.formular = d => { Q = ''; BD.blatt('formular', { id: d.id }); };
  live.formular = (v, el) => { Q = v; BD.$('#fo-wer').innerHTML = wer(el.dataset.vid); };

  /* ---------- Ausfüllen ---------- */
  let F = null; BD.entwurf('formular', () => [Q, F, T], x => { [Q, F, T] = x; });
  seite('ausfuellen', { titel: ([vid, kid]) => V(vid) && K(kid) ? V(vid).name : null, zurueck: ([, kid]) => K(kid) ? 'kundin-' + kid : 'formulare', gehoertZu: 'formulare', funktion: 'formulare', fuerKundin: true, eingabe: true,   // die Kundin hält das Gerät: ohne Menü
    kopf: ([, kid]) => `<p>${esc(L.voll(K(kid)))}</p>`,
    inhalt: ([vid, kid]) => { const v = V(vid); if (F?.fertig && F.key === vid + kid && A(F.fertig)) return leer('seal-check', `Danke, ${K(kid).vor}`, 'Alles ist gespeichert. Gib das Gerät jetzt bitte zurück.', knopf('Weiter zur Kundenkarte', { akt: 'gehe', d: { hash: 'kundin-' + kid } }));
      if (F?.key !== vid + kid || F.fertig) F = { key: vid + kid, vid, kid, antworten: v.fragen.map(() => ''), strich: '', fehlt: false };
      return `<form class="ausfuellen" data-form="ausfuellen">${v.fragen.map((f, i) => f.art === 'janein' ? `<fieldset class="ja-nein${F.fehlt && !F.antworten[i] ? ' offen' : ''}" data-bei="af-wert" data-i="${i}"><legend>${esc(f.t)}</legend><div>${['Nein', 'Ja'].map(a => `<label class="chip"><input type="radio" name="q${i}" value="${a.toLowerCase()}"${F.antworten[i] === a.toLowerCase() ? ' checked' : ''}><span>${a}</span></label>`).join('')}</div></fieldset>` : feld(esc(f.t), 'q' + i, F.antworten[i], { zeilen: 2, live: 'ausfuellen', 'data-i': i, placeholder: f.zweck === 'wunsch' ? 'Schreib auf, was dir wichtig ist' : 'Leer lassen, wenn nichts bekannt ist' })).join('')}
        <div class="erklaerung"><p>${esc(v.text)}</p></div>
        <div class="unterschrift-feld${F.fehlt && !F.strich ? ' offen' : ''}"><div class="a-kopf"><h2>Unterschrift</h2><button type="button" class="text-knopf" data-akt="strich-weg">Noch einmal</button></div><svg id="pad" viewBox="0 0 350 125" role="img" aria-label="Feld für die Unterschrift, mit dem Finger schreiben"><path class="linie" d="M24 98H326"/><path id="strich" d="${F.strich}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><small>${esc(L.voll(K(kid)))}, ${fDatum(heute())}</small></div>
        <button type="submit" class="knopf haupt voll">Unterschreiben und speichern</button></form>`; },
    nach: () => {
      const p = BD.$('#pad'), s = BD.$('#strich'); if (!p) return; let an = false, letzter = null;
      const punkt = e => { const r = p.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 3500) / 10, Math.round((e.clientY - r.top) / r.height * 1250) / 10]; };
      p.onpointerdown = e => { e.preventDefault(); BD.begonnen(); an = true; try { p.setPointerCapture(e.pointerId); } catch { /* Maus ohne Erfassung */ } letzter = punkt(e); F.strich += `M${letzter.join(' ')}l.1 0`; s.setAttribute('d', F.strich); };
      p.onpointermove = e => { if (!an) return; const n = punkt(e); if (Math.hypot(n[0] - letzter[0], n[1] - letzter[1]) < 2) return; const m = [(letzter[0] + n[0]) / 2, (letzter[1] + n[1]) / 2].map(x => Math.round(x * 10) / 10); F.strich += `Q${letzter.join(' ')} ${m.join(' ')}`; letzter = n; s.setAttribute('d', F.strich); };
      p.onpointerup = p.onpointercancel = () => { if (an) BD.begonnen(); an = false; };
    } });
  aktionen['af-wert'] = (d, el) => { F.antworten[+d.i] = el.value; el.closest('fieldset').classList.remove('offen'); };
  live.ausfuellen = (v, el) => { F.antworten[+el.dataset.i] = v; };
  aktionen['strich-weg'] = () => { F.strich = ''; BD.$('#strich').setAttribute('d', ''); };
  formulare.ausfuellen = () => {
    const v = V(F.vid), offen = v.fragen.some((f, i) => f.art === 'janein' && !F.antworten[i]), kurz = F.strich.length < 60;
    if (offen || kurz) { F.fehlt = true; const ps = F.strich; BD.zeige(); F.strich = ps; BD.$('.ausfuellen .offen')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return BD.meldung(offen ? 'Bitte beantworte noch die markierten Fragen.' : 'Bitte unterschreib noch im Feld.'); }
    const f = F, faktor = f.strich.replace(/-?[\d.]+/g, n => Math.round(n * 4) / 10); F = { key: f.key, fertig: BD.neu('e') };
    BD.aendern('Formular ist unterschrieben', S => {
      const k = K(f.kid), neu = v.fragen.map((q, i) => !q.hinweis ? '' : q.hinweis === 'direkt' ? (/^(keine?|nein|nichts|-)\.?$/i.test(f.antworten[i].trim()) ? '' : f.antworten[i].trim()) : f.antworten[i] === 'ja' ? q.hinweis : '').filter(Boolean);
      S.formulare.ausgefuellt = S.formulare.ausgefuellt.filter(a => !(a.vid === f.vid && a.kid === f.kid)); S.formulare.ausgefuellt.push({ id: F.fertig, vid: f.vid, kid: f.kid, datum: heute(), antworten: f.antworten, unterschrift: faktor, name: L.voll(k) });
      k.allergien ||= []; neu.forEach(n => { if (!k.allergien.includes(n)) k.allergien.push(n); });
    });
    BD.kundeTab(f.kid, 'formulare'); scrollTo(0, 0);
  };
  addEventListener('hashchange', () => { if (F?.fertig && BD.weg()[0] !== 'ausfuellen') F = null; });

  /* ---------- Ansehen ---------- */
  blaetter['formular-fertig'] = ({ id }) => { const a = A(id); if (!a) return null; const v = L.formularStand(BD.S, a); return { titel: v.name, inhalt: `<p class="fliess">${esc(a.name)}, unterschrieben am ${fDatum(a.datum)}</p><dl class="antworten-liste">${v.fragen.map((f, i) => `<div><dt>${esc(f.t)}</dt><dd>${a.antworten[i] === 'ja' ? 'Ja' : a.antworten[i] === 'nein' ? 'Nein' : esc(a.antworten[i] || 'Keine Angabe')}</dd></div>`).join('')}</dl><p class="leise">${esc(v.text)}</p><div class="unterschrieben">${unterschrift(a.unterschrift)}</div>`, fuss: `${knopf('Löschen', { akt: 'formular-weg', d: { id }, art: 'gefahr', i: 'trash' })}${V(a.vid) ? knopf('Neu ausfüllen', { akt: 'gehe', d: { hash: `ausfuellen-${a.vid}-${a.kid}` } }) : ''}` }; };
  aktionen['formular-ansehen'] = d => BD.blatt('formular-fertig', { id: d.id });
  aktionen['formular-weg'] = d => { BD.blattZu(true); BD.aendern('Formular gelöscht', S => { S.formulare.ausgefuellt = S.formulare.ausgefuellt.filter(a => a.id !== d.id); }); };

  /* ---------- Eigene Vorlagen ---------- */
  let T = null;
  const lies = () => { const f = BD.$('#vf'); if (!f) return; T.name = f.elements.name.value; T.text = f.elements.text.value; T.bereich = f.elements.bereich.value; T.pflicht = f.elements.pflicht.checked; T.fragen.forEach((q, i) => { const art = f.elements['a' + i].value; q.t = f.elements['t' + i].value; if (art !== q.art) { q.art = art; q.hinweis = ''; delete q.zweck; } }); };
  /* Was die App mit der Antwort macht, soll man beim Ändern der Frage sehen */
  const folge = f => f.zweck === 'wunsch' ? 'Die Antwort erscheint als Wunsch in der Kundenkarte.' : f.zweck === 'buchungsseite' ? 'Nur bei Ja zeigt deine Buchungsseite Bilder dieser Kundin.' : f.hinweis === 'direkt' ? 'Die Antwort wird als Unverträglichkeit in die Kundenkarte übernommen.' : f.hinweis ? 'Bei Ja erscheint eine Unverträglichkeit in der Kundenkarte.' : '';
  blaetter.vorlage = () => ({ titel: T.id ? 'Formular bearbeiten' : 'Eigenes Formular', inhalt: `<form id="vf" class="form" data-form="vorlage">${feld('Name', 'name', T.name, { required: true, 'data-fokus': !T.id })}${wahl('Für welchen Bereich?', 'bereich', [['', 'Für alle'], ...Object.entries(BEREICHE).map(([b, x]) => [b, x.name])], T.bereich)}${schalter('Vor der ersten Behandlung nötig', 'pflicht', T.pflicht, { hinweis: 'BeautyDesk erinnert dich, wenn es noch fehlt' })}
      <fieldset class="form"><legend class="leg">Fragen</legend>${T.fragen.map((f, i) => `<div class="frage-zeile">${feld(`Frage ${i + 1}`, 't' + i, f.t, { zeilen: 2, hinweis: folge(f) })}${wahl('Antwort', 'a' + i, [['janein', 'Ja oder Nein'], ['text', 'Freier Text']], f.art, { bei: 'frage-art' })}${BD.rund('trash', `Frage ${i + 1} löschen`, 'frage-weg', { i })}</div>`).join('')}${knopf('Frage hinzufügen', { akt: 'frage-dazu', i: 'plus' })}</fieldset>
      ${feld('Erklärung über der Unterschrift', 'text', T.text, { zeilen: 3 })}${T.id ? knopf('Formular löschen', { akt: 'vorlage-weg', art: 'gefahr', i: 'trash' }) : ''}</form>`, fuss: '<button type="submit" form="vf" class="knopf haupt">Speichern</button>' });
  aktionen.vorlage = d => { T = d.id ? BD.klon(V(d.id)) : { name: '', bereich: '', pflicht: false, fragen: [{ t: '', art: 'janein', hinweis: '' }], text: 'Ich habe alle Fragen wahrheitsgemäß beantwortet und bin mit der Behandlung einverstanden.' }; BD.blatt('vorlage'); };
  aktionen['frage-dazu'] = () => { lies(); T.fragen.push({ t: '', art: 'janein', hinweis: '' }); BD.zeigeBlatt(); BD.$('#f-t' + (T.fragen.length - 1))?.focus(); };
  aktionen['frage-art'] = () => { lies(); BD.zeigeBlatt(); };
  aktionen['frage-weg'] = d => { lies(); T.fragen.splice(+d.i, 1); BD.zeigeBlatt(); };
  formulare.vorlage = () => { lies(); T.fragen = T.fragen.filter(f => f.t.trim()); if (!T.name.trim()) return BD.meldung('Gib dem Formular noch einen Namen.'); if (!T.fragen.length) return BD.meldung('Trag mindestens eine Frage ein.'); const t = T; BD.blattZu(true); BD.aendern(`${t.name} gespeichert`, S => { if (t.id) { L.festhalten(S, t.id); Object.assign(V(t.id), t); } else S.formulare.vorlagen.push({ ...t, id: BD.neu('f') }); }); };
  aktionen['vorlage-weg'] = () => { const t = T; BD.blattZu(true); BD.aendern(`${t.name} gelöscht`, S => { L.festhalten(S, t.id); S.formulare.vorlagen = S.formulare.vorlagen.filter(v => v.id !== t.id); }); };
}
