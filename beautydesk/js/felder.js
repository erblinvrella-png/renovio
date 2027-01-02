'use strict';
/* BeautyDesk – Eigene Angaben: Was sich der Laden bei jeder Behandlung zusätzlich merkt, zum Beispiel den Kleber oder einen Allergietest.
   BD.S.felder: [{ id, art, name, wahl }]. Ist wahl leer, schreibt man hinein. Was bei einer Behandlung gewählt ist, steht in ihrer Karte unter eigen: [{ id, name, text }]. */
{
  const { esc, ic, $, aktionen, blaetter, formulare, knopf, feld, chips } = BD, L = BD.logik;
  const F = id => L.finde(BD.S, 'felder', id), von = art => BD.S.felder.filter(f => f.art === art), sauber = t => t.replace(/\s+/g, ' ').trim(), klein = t => t.toLocaleLowerCase('de');
  const gibtEs = (art, name, ausser) => von(art).find(f => f.id !== ausser && klein(f.name) === klein(name));

  /* ---------- Im Blatt „Was hast du gemacht?“ ---------- */
  /* Was der Laden gelöscht hat, zeigt nur noch die alte Behandlung, zu der es gehört. Steht ein Wert nicht mehr zur Auswahl, ist er trotzdem zu sehen. */
  BD.angaben = (k, neu) => { const da = von(k.art), eigen = k.eigen || [], alte = neu ? [] : eigen.filter(e => !da.some(f => f.id === e.id)).map(e => ({ ...e, wahl: [e.text] }));
    return `${[...da, ...alte].map(f => { const w = eigen.find(e => e.id === f.id)?.text || '', l = f.wahl.length && w && !f.wahl.includes(w) ? [...f.wahl, w] : f.wahl;
      return l.length ? `<fieldset class="chips" data-angabe="${f.id}"><legend>${esc(f.name)}</legend><div>${l.map(v => `<button type="button" class="chip-knopf" data-akt="ka-eigen" data-id="${f.id}" data-wert="${esc(v)}" aria-pressed="${v === w}">${esc(v)}</button>`).join('')}</div></fieldset>`
        : `<div data-angabe="${f.id}">${feld(esc(f.name), 'e-' + f.id, w, { live: 'ka-eigen', 'data-id': f.id, maxlength: 120 })}</div>`; }).join('')}<div class="knoepfe dicht">${knopf('Eigenes hinzufügen', { akt: 'felder', d: { art: k.art }, i: 'plus', klasse: 'klein' })}</div>`; };
  BD.angabeSetzen = (k, id, text) => { const alt = k.eigen || [], e = { id, name: (F(id) || alt.find(e => e.id === id)).name, text }; k.eigen = alt.some(e => e.id === id) ? alt.map(x => x.id === id ? e : x) : [...alt, e]; };
  /* Vor dem Merken: Leeres fällt weg, es gelten die Namen und die Reihenfolge von heute */
  BD.angabenFertig = (k, neu) => { const ort = e => { const i = BD.S.felder.indexOf(F(e.id)); return i < 0 ? 1e6 : i; };
    const l = (k.eigen || []).map(e => ({ id: e.id, name: F(e.id)?.name || e.name, text: sauber(e.text) })).filter(e => e.text && (!neu || F(e.id))).sort((a, b) => ort(a) - ort(b)); if (l.length) k.eigen = l; else delete k.eigen; };

  /* ---------- Anlegen und ändern ---------- */
  const eingaben = (f, art, zu) => `<form data-form="feld" id="ef" class="form"><input type="hidden" name="id" value="${f.id || ''}"><input type="hidden" name="fuer" value="${art}"><input type="hidden" name="zu" value="${zu ? 1 : ''}">${feld('Wie soll es heißen?', 'name', f.name, { maxlength: 40, placeholder: 'Zum Beispiel Lieblingsfarbe' })}${feld('Was steht zur Auswahl?', 'wahl', f.wahl.join(', '), { maxlength: 300, placeholder: 'Hell, Mittel, Dunkel' })}<p class="leise">Trenn alles mit Kommas. Lässt du das Feld leer, kannst du jedes Mal frei schreiben.</p></form>`;
  /* art steht fest, wenn man aus einer Behandlung kommt. Unter „Laden“ fragt das Blatt danach, sobald es mehrere gibt. */
  let gewaehlt = '';
  blaetter.felder = ({ art }) => { const { arten } = BD.S.laden, a = art || (arten.includes(gewaehlt) ? gewaehlt : arten[0]), da = von(a), frei = BD.ANGABEN[a].filter(([n]) => !gibtEs(a, n));
    return { titel: 'Eigene Angaben', inhalt: `<p class="leise vorsatz">Was du dir bei jeder Behandlung merken willst.</p>${!art && arten.length > 1 ? chips('Wofür?', 'art', arten.map(x => [x, BD.artName(x)]), a, { bei: 'felder-art' }) : ''}
        ${da.length ? `<div class="liste">${da.map(f => BD.aenderbar(f, 'feld', esc(f.wahl.join(', ')) || 'Zum Hineinschreiben')).join('')}</div>` : ''}
        ${frei.length ? `<h3>Passt auch dazu</h3><div class="vorschlaege">${frei.map(([n]) => `<button type="button" class="chip-knopf" data-akt="feld-vorschlag" data-name="${n}" data-art="${a}" data-zu="${art ? 1 : ''}">${ic('plus')}${n}</button>`).join('')}</div>` : ''}
        <h3>Selbst etwas anlegen</h3>${eingaben({ name: '', wahl: [] }, a, art)}`, fuss: knopf('Hinzufügen', { typ: 'submit', form: 'ef', art: 'haupt' }) }; };
  aktionen.felder = d => BD.blatt('felder', d.art ? { art: d.art } : {});
  aktionen['felder-art'] = d => { gewaehlt = d.wert; BD.zeigeBlatt(); };
  blaetter.feld = ({ id }) => { const f = F(id); return f ? { titel: 'Angabe ändern', inhalt: eingaben(f, f.art), fuss: `${knopf('Löschen', { akt: 'feld-weg', d: { id }, art: 'gefahr', i: 'trash' })}${knopf('Speichern', { typ: 'submit', form: 'ef', art: 'haupt' })}` } : null; };
  aktionen.feld = d => BD.blatt('feld', { id: d.id });

  /* zu: danach geht es in der Behandlung weiter, und das Neue ist gleich zu sehen */
  function anlegen(art, name, wahl, zu) { let id = ''; if (zu) BD.blattZu(); BD.aendern(`${name} hinzugefügt`, S => { id = BD.neu('a'); S.felder.push({ id, art, name, wahl }); }); $(`#blatt [data-angabe="${id}"]`)?.scrollIntoView({ block: 'center' }); }
  aktionen['feld-vorschlag'] = d => anlegen(d.art, d.name, [...BD.ANGABEN[d.art].find(([n]) => n === d.name)[1]], d.zu);
  formulare.feld = w => { const name = sauber(w.name), wahl = L.teile(w.wahl), gibt = gibtEs(w.fuer, name, w.id); if (!name) return BD.meldung('Schreib zuerst hin, wie es heißen soll.'); if (gibt) return BD.meldung(`${gibt.name} gibt es schon.`); if (!w.id) return anlegen(w.fuer, name, wahl, w.zu);
    BD.blattZu(); BD.aendern('Gespeichert', S => { Object.assign(F(w.id), { name, wahl }); S.termine.forEach(t => t.karte?.eigen?.forEach(e => { if (e.id === w.id) e.name = name; })); }); };
  aktionen['feld-weg'] = d => { const { name } = F(d.id); BD.blattZu(); BD.aendern(`${name} gelöscht. Was du schon gemerkt hast, bleibt stehen.`, S => { S.felder = S.felder.filter(f => f.id !== d.id); }); };
}
