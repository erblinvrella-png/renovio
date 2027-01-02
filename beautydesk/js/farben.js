'use strict';
/* BeautyDesk – Eigene Farbkarte für Nägel und Haare, und der Mischrechner für Haarfarbe.
   Farbe: { id, art, name, f, weg }. f ist immer #RRGGBB in Großbuchstaben. weg: gelöscht, der Name bleibt aber für frühere Behandlungen. */
{
  const { esc, ic, num, ARTEN, $, $$, seite, aktionen, blaetter, formulare, live, knopf, rund, feld, chips } = BD, L = BD.logik;
  const sauber = t => t.replace(/\s+/g, ' ').trim(), F = id => L.finde(BD.S, 'farben', id), MIT = ['nails', 'haare'], hier = () => BD.S.laden.arten.filter(a => MIT.includes(a));
  const da = art => BD.S.farben.filter(f => f.art === art && !f.weg);

  /* ================= Farben ================= */
  BD.extra('farben', { name: 'Farben', i: 'palette~', text: 'Deine eigene Farbkarte', arten: MIT });
  /* Der Name zu einer Farbe, auch wenn sie inzwischen gelöscht ist */
  BD.farbName = (art, f) => (BD.S.farben.find(x => x.art === art && x.f === f && !x.weg) || BD.S.farben.find(x => x.art === art && x.f === f))?.name || (art === 'haare' ? BD.HAARFARBEN[f]?.[0] : BD.LACKE.find(l => l[1] === f)?.[0]) || 'Eigene Farbe';
  /* Auswahl in der Behandlung: eigene zuerst, dann die üblichen. wert: was gerade gewählt ist, bleibt immer dabei. */
  BD.farbWahl = (art, wert) => { const eigen = da(art).map(f => [f.f, f.name, f.f]), fest = art === 'haare' ? Object.entries(BD.HAARFARBEN).map(([c, [n, f]]) => [c, `${n} ${c}`, f]) : BD.LACKE.filter(([, f]) => !eigen.some(e => e[0] === f)).map(([n, f]) => [f, n, f]), l = [...eigen, ...fest]; return l.some(o => o[0] === wert) ? l : [[wert, BD.farbName(art, wert), wert], ...l]; };

  const nagel = f => `<button type="button" data-akt="farbe" data-id="${f.id}"><i style="--f:${f.f}"></i><span>${esc(f.name)}</span></button>`;
  seite('farben', { tab: 'termine', zurueck: 'termine', titel: 'Farben', taste: ['Farbe hinzufügen', 'farbe-neu'],
    kopf: () => `<h1 tabindex="-1">Farben</h1>${hier().some(a => da(a).length) ? '<p>Bei jeder Behandlung stehen sie ganz vorn.</p>' : ''}`,
    inhalt: () => { const arten = hier().filter(a => da(a).length); return arten.length ? arten.map(a => `<section class="abschnitt">${hier().length > 1 ? `<h2>${ARTEN[a].name}</h2>` : ''}<div class="farbkarte">${da(a).map(nagel).join('')}</div></section>`).join('') : '<p class="leise zu-text">Noch keine eigene Farbe. Leg die an, die bei dir im Regal stehen. Danach kannst du sie bei jeder Behandlung auswählen.</p>'; } });

  blaetter.farbe = ({ id, art, feld: f }) => { const x = id ? F(id) : { name: '', f: art === 'haare' ? '#A86B3C' : '#C2185B', art: art || hier()[0] }; if (!x) return null;
    return { titel: id ? 'Farbe ändern' : 'Neue Farbe', inhalt: `<form data-form="farbe" id="ff" class="form"><input type="hidden" name="id" value="${esc(id || '')}"><input type="hidden" name="feld" value="${esc(f || '')}"><label class="farbwahl" style="--f:${x.f}"><i></i><span>Tipp hier und such den Ton aus</span><input type="color" id="f-f" name="f" value="${x.f.toLowerCase()}" data-live="farbe-f" aria-label="Farbton"></label>
        ${feld('Wie heißt sie?', 'name', x.name, { maxlength: 40, placeholder: 'Zum Beispiel Marke und Nummer' })}${!id && !art && hier().length > 1 ? chips('Wofür?', 'art', hier().map(a => [a, ARTEN[a].name]), x.art, { klasse: 'halb' }) : `<input type="hidden" name="art" value="${x.art}">`}</form>`,
      fuss: `${id ? knopf('Löschen', { akt: 'farbe-weg', d: { id }, art: 'gefahr', i: 'trash' }) : ''}${knopf(id ? 'Speichern' : 'Hinzufügen', { typ: 'submit', form: 'ff', art: 'haupt' })}` }; };
  live['farbe-f'] = (v, el) => el.parentElement.style.setProperty('--f', v);
  aktionen['farbe-neu'] = d => BD.blatt('farbe', { art: d.art, feld: d.feld });
  aktionen.farbe = d => BD.blatt('farbe', { id: d.id });
  /* Wird ein Ton geändert, ziehen frühere Behandlungen mit. Es ist ja dieselbe Farbe. */
  const umfaerben = (S, art, alt, neu) => S.termine.forEach(({ karte: k }) => { if (k?.art !== art) return; if (art === 'nails') k.finger.forEach(f => { if (f.f === alt) f.f = neu; }); else ['ansatz', 'laengen', 'spitzen'].forEach(w => { if (k[w] === alt) k[w] = neu; }); });
  formulare.farbe = w => { const name = sauber(w.name), f = w.f.toUpperCase(), gibt = da(w.art).find(x => x.f === f && x.id !== w.id); if (!name) return BD.meldung('Wie heißt die Farbe?'); if (gibt) return BD.meldung(`Diesen Ton gibt es schon: ${gibt.name}.`);
    BD.blattZu(); BD.aendern(w.id ? 'Gespeichert' : `${name} hinzugefügt`, S => { if (!w.id) return void S.farben.push({ id: BD.neu('f'), art: w.art, name, f }); const x = F(w.id); if (x.f !== f) umfaerben(S, x.art, x.f, f); Object.assign(x, { name, f }); }); if (w.feld) BD.karteFarbe(w.feld, f); };
  aktionen['farbe-weg'] = d => { const { name } = F(d.id); BD.blattZu(true); BD.aendern(`${name} gelöscht`, () => { F(d.id).weg = true; }); };

  /* ================= Mischen ================= */
  BD.extra('mischen', { name: 'Mischen', i: 'drop-half~', text: 'Farbe und Entwickler ausrechnen', arten: ['haare'] });
  const R = { gramm: 40, teil: 1.5, volumen: 6 }, zahl = n => n.toLocaleString('de-DE', { maximumFractionDigits: 1 }), TEILE = [[1, '1 : 1'], [1.5, '1 : 1,5'], [2, '1 : 2']];
  const ergebnis = () => { const { entwickler, zusammen } = L.mischung(R.gramm, R.teil); return `<div class="schale" style="--a:${Math.round(100 / (1 + R.teil))}%"><i></i></div><dl><div class="m-farbe"><dd>${zahl(R.gramm)} g</dd> <dt>Farbe</dt></div> <div><dd>${zahl(entwickler)} g</dd> <dt>Entwickler ${R.volumen} %</dt></div> <div class="m-summe"><dt>Zusammen</dt> <dd>${zahl(zusammen)} g</dd></div></dl>`; };
  const rechner = () => `<div class="mischung" aria-live="polite">${ergebnis()}</div><div class="form"><div class="stufe"><label for="f-gramm">Wie viel Farbe?</label>${rund('minus', 'Weniger', 'm-gramm', { n: -5 })}<input id="f-gramm" name="gramm" value="${zahl(R.gramm)}" inputmode="decimal" maxlength="5" autocomplete="off" enterkeyhint="done" data-live="m-gramm">${rund('plus', 'Mehr', 'm-gramm', { n: 5 })}</div>
      ${chips('Verhältnis', 'teil', TEILE, R.teil, { bei: 'm-wahl' })}${chips('Entwickler', 'volumen', [3, 6, 9, 12].map(v => [v, `${v} %`]), R.volumen, { bei: 'm-wahl' })}</div>`;
  const neu = () => $$('.mischung').forEach(e => { e.innerHTML = ergebnis(); });
  live['m-gramm'] = v => { R.gramm = Math.min(999, Math.abs(num(v))); neu(); };
  aktionen['m-gramm'] = (d, el) => { R.gramm = Math.max(0, Math.min(999, R.gramm + +d.n)); el.parentElement.querySelector('input').value = zahl(R.gramm); neu(); };
  aktionen['m-wahl'] = (d, el) => { R[el.name] = +el.value; neu(); };
  seite('mischen', { tab: 'termine', zurueck: 'termine', titel: 'Mischen', kopf: () => '<h1 tabindex="-1">Mischen</h1><p>Farbe und Entwickler ausrechnen.</p>', inhalt: () => `${rechner()}<p class="leise klein-text">Welches Verhältnis richtig ist, steht auf der Tube.</p>` });
  blaetter.mischen = () => ({ titel: 'Mischen', inhalt: rechner(), fuss: knopf('Übernehmen', { akt: 'rezept-nimm', art: 'haupt' }) });
  aktionen['rezept-rechnen'] = () => BD.blatt('mischen');
  aktionen['rezept-nimm'] = () => { const { entwickler } = L.mischung(R.gramm, R.teil); BD.blattZu(); BD.karteRezept(`${zahl(R.gramm)} g Farbe, ${zahl(entwickler)} g Entwickler ${R.volumen} %`); };
}
