'use strict';
/* BeautyDesk – Material: was da ist und was ausgeht. Checkliste: was vor dem Öffnen und nach Feierabend zu tun ist. */
{
  const { esc, ic, heute, wort, num, $, $$, seite, aktionen, blaetter, formulare, knopf, rund, feld, chips, abschnitt } = BD, L = BD.logik;
  const sauber = t => t.replace(/\s+/g, ' ').trim();

  /* ================= Material ================= */
  const Mat = id => L.finde(BD.S, 'material', id), knapp = m => m.menge <= m.ab;
  BD.extra('material', { name: 'Material', i: 'package~', text: 'Was da ist und was du nachkaufen musst', stand: S => { const n = L.nachkaufen(S).length; return n ? { zahl: n, sagt: `${n} nachkaufen` } : {}; } });
  /* Wer in welcher Gruppe steht, gilt, bis man die Seite verlässt. Sonst springt eine Zeile weg, während man noch zählt. */
  let G = {}; addEventListener('hashchange', () => { G = {}; });
  const vorrat = m => `<div class="zeile vorrat"><span class="z-text"><b>${esc(m.name)}</b>${knapp(m) && !G[m.id] ? `<small class="warn">${ic('warning', 1)}Nachkaufen</small>` : ''}</span><span class="zaehler"><button type="button" class="rund" data-akt="material-zahl" data-id="${m.id}" data-n="-1" aria-label="${esc(m.name)}, eins weniger"${m.menge ? '' : ' disabled'}>${ic('minus')}</button><b>${m.menge}</b><button type="button" class="rund" data-akt="material-zahl" data-id="${m.id}" data-n="1" aria-label="${esc(m.name)}, eins mehr">${ic('plus')}</button></span></div>`;
  seite('material', { tab: 'termine', zurueck: 'termine', titel: 'Material', rechts: () => BD.S.material.length ? BD.bearbeitenKnopf() : '', taste: ['Material hinzufügen', 'material-neu'],
    inhalt: () => { const S = BD.S, l = S.material; l.forEach(m => { G[m.id] ??= knapp(m); });
      if (BD.bearbeitet() && l.length) return `<div class="liste">${l.map(m => BD.aenderbar(m, 'material-aendern', m.ab ? `Nachkaufen, sobald nur noch ${m.ab} da ${m.ab === 1 ? 'ist' : 'sind'}` : 'Nachkaufen, sobald es leer ist')).join('')}</div>`;
      const weg = l.filter(m => G[m.id]), da = l.filter(m => !G[m.id]), frei = [...new Set(S.laden.arten.flatMap(a => BD.VORRAT[a]))].filter(v => !l.some(m => m.name === v));
      return `${weg.length ? abschnitt('Nachkaufen', `<div class="liste">${weg.map(vorrat).join('')}</div>`, knopf('Liste kopieren', { akt: 'einkauf-kopieren', i: 'copy', klasse: 'klein' })) : ''}${da.length ? (weg.length ? abschnitt('Ist da', `<div class="liste">${da.map(vorrat).join('')}</div>`) : `<div class="liste">${da.map(vorrat).join('')}</div>`) : ''}
        ${l.length ? '' : '<p class="leise zu-text">Noch nichts eingetragen. Tipp an, was du im Laden hast. Geht etwas aus, steht es hier oben.</p>'}${frei.length && l.length < 8 ? `${l.length ? '<h3 class="mehr">Auch im Laden?</h3>' : ''}<div class="vorschlaege">${frei.map(v => `<button type="button" class="chip-knopf" data-akt="material-vorschlag" data-name="${v}">${ic('plus')}${v}</button>`).join('')}</div>` : ''}`; } });
  aktionen['material-zahl'] = d => BD.aendern('', () => { const m = Mat(d.id); m.menge = Math.max(0, m.menge + +d.n); });
  aktionen['material-vorschlag'] = d => BD.aendern('', S => { S.material.push({ id: BD.neu('v'), name: d.name, menge: 1, ab: 0 }); });
  aktionen['einkauf-kopieren'] = async () => { const t = `Nachkaufen:\n${L.nachkaufen(BD.S).map(m => m.name).join('\n')}`; try { await navigator.clipboard.writeText(t); BD.meldung('Einkaufsliste kopiert. Füg sie ein, wo du sie brauchst.'); } catch { BD.meldung('Kopieren geht in dieser Ansicht nicht.'); } };

  /* Eine Zahl mit Minus und Plus, die sich auch eintippen lässt */
  const anzahl = (label, name, wert) => `<div class="stufe"><label for="f-${name}">${label}</label>${rund('minus', 'Weniger', 'schritt', { f: name, n: -1 })}<input id="f-${name}" name="${name}" value="${wert}" inputmode="numeric" maxlength="4" autocomplete="off" enterkeyhint="done">${rund('plus', 'Mehr', 'schritt', { f: name, n: 1 })}</div>`;
  aktionen.schritt = d => { const f = $('#f-' + d.f); f.value = Math.max(0, Math.round(num(f.value)) + +d.n); };
  BD.anzahl = anzahl;
  blaetter.material = ({ id }) => { const m = id ? Mat(id) : { name: '', menge: 1, ab: 1 }; if (!m) return null;
    return { titel: id ? 'Material ändern' : 'Material hinzufügen', inhalt: `<form data-form="material" id="mf" class="form"><input type="hidden" name="id" value="${esc(id || '')}">${feld('Wie heißt es?', 'name', m.name, { maxlength: 60, ...(id ? {} : { 'data-fokus': true }) })}${anzahl('Wie viel hast du davon?', 'menge', m.menge)}${anzahl('Nachkaufen, sobald nur noch so viel da ist', 'ab', m.ab)}</form>`,
      fuss: `${id ? knopf('Löschen', { akt: 'material-weg', d: { id }, art: 'gefahr', i: 'trash' }) : ''}${knopf(id ? 'Speichern' : 'Hinzufügen', { typ: 'submit', form: 'mf', art: 'haupt' })}` }; };
  aktionen['material-neu'] = () => BD.blatt('material');
  aktionen['material-aendern'] = d => BD.blatt('material', { id: d.id });
  formulare.material = w => { const name = sauber(w.name), x = { name, menge: Math.round(num(w.menge)), ab: Math.round(num(w.ab)) }; if (!name) return BD.meldung('Wie heißt es?'); BD.blattZu(true); G = {}; BD.aendern(w.id ? 'Gespeichert' : `${name} hinzugefügt`, S => { if (w.id) Object.assign(Mat(w.id), x); else S.material.push({ id: BD.neu('v'), ...x }); }); };
  aktionen['material-weg'] = d => { const n = Mat(d.id).name; BD.blattZu(true); BD.aendern(`${n} gelöscht`, S => { S.material = S.material.filter(m => m.id !== d.id); }); };

  /* ================= Checkliste ================= */
  const WANN = { auf: 'Vor dem Öffnen', zu: 'Nach Feierabend' }, Auf = id => L.finde(BD.S, 'aufgaben', id);
  const wieWeit = S => { const ids = L.erledigt(S), n = S.aufgaben.filter(a => ids.includes(a.id)).length, von = S.aufgaben.length; return { n, von, sagt: !von ? 'Noch nichts auf der Liste' : n === von ? 'Alles erledigt' : `${n} von ${von} erledigt` }; };
  BD.extra('checkliste', { name: 'Checkliste', i: 'list-checks~', text: 'Vor dem Öffnen und nach Feierabend', stand: S => { const { n, von, sagt } = wieWeit(S); return { p: von ? Math.round(n / von * 100) : 0, sagt }; } });
  seite('checkliste', { tab: 'termine', zurueck: 'termine', uhr: true, titel: 'Checkliste', rechts: () => BD.S.aufgaben.length ? BD.bearbeitenKnopf() : '', taste: ['Aufgabe hinzufügen', 'aufgabe-neu'],
    kopf: () => `<h1 tabindex="-1" ${BD.laengstes('Checkliste')}>Checkliste</h1><p>${wieWeit(BD.S).sagt}</p>`,
    inhalt: () => { const S = BD.S, da = L.erledigt(S), neu = BD.bearbeitet(); if (!S.aufgaben.length) return '<p class="leise zu-text">Schreib auf, was jeden Tag zu tun ist. Morgens fängt die Liste wieder von vorn an.</p>';
      return Object.entries(WANN).map(([w, n]) => { const l = S.aufgaben.filter(a => a.wann === w); return l.length ? abschnitt(n, `<div class="liste">${l.map(a => neu ? BD.aenderbar(a, 'aufgabe') : BD.haekchen(a, da.includes(a.id), 'haken')).join('')}</div>`) : ''; }).join(''); } });
  /* Abhaken gilt nur für heute und ist keine Änderung am Laden */
  aktionen.haken = d => { const S = BD.S, ids = L.erledigt(S).filter(x => x !== d.id); S.haken = { am: heute(), ids: d.wert ? [...ids, d.id] : ids }; BD.sichern(); BD.zeige(); };
  blaetter.aufgabe = ({ id }) => { const a = id ? Auf(id) : { name: '', wann: 'auf' }; if (!a) return null;
    return { titel: id ? 'Aufgabe ändern' : 'Neue Aufgabe', inhalt: `<form data-form="aufgabe" id="auf" class="form"><input type="hidden" name="id" value="${esc(id || '')}">${feld('Was ist zu tun?', 'name', a.name, { maxlength: 60, ...(id ? {} : { 'data-fokus': true }) })}${chips('Wann?', 'wann', Object.entries(WANN), a.wann, { klasse: 'halb' })}</form>`,
      fuss: `${id ? knopf('Löschen', { akt: 'aufgabe-weg', d: { id }, art: 'gefahr', i: 'trash' }) : ''}${knopf(id ? 'Speichern' : 'Hinzufügen', { typ: 'submit', form: 'auf', art: 'haupt' })}` }; };
  aktionen['aufgabe-neu'] = () => BD.blatt('aufgabe');
  aktionen.aufgabe = d => BD.blatt('aufgabe', { id: d.id });
  formulare.aufgabe = w => { const name = sauber(w.name); if (!name) return BD.meldung('Was ist zu tun?'); BD.blattZu(true); BD.aendern(w.id ? 'Gespeichert' : `${name} hinzugefügt`, S => { if (w.id) Object.assign(Auf(w.id), { name, wann: w.wann }); else S.aufgaben.push({ id: BD.neu('a'), name, wann: w.wann }); }); };
  aktionen['aufgabe-weg'] = d => { BD.blattZu(true); BD.aendern('Gelöscht', S => { S.aufgaben = S.aufgaben.filter(a => a.id !== d.id); }); };
}
