'use strict';
/* BeautyDesk – Geld: was reinkam, was rausging und was übrig bleibt */
{
  const { esc, ic, heute, plusMonate, fMonat, fMonatKurz, fRel, geld, num, betrag, $, seite, aktionen, blaetter, formulare, knopf, feld, chips, zeile, abschnitt } = BD, L = BD.logik;
  let M = '', alles = '';
  const jetzt = () => heute().slice(0, 7), monat = () => M || jetzt();

  /* Jeder Monat ist ein Nagel: je länger, desto mehr kam rein. Antippen zeigt den Monat. */
  function monate() {
    const S = BD.S, erster = [...S.termine.filter(t => t.zahlung).map(t => t.zahlung.datum), ...S.buchungen.map(b => b.datum)].sort()[0]?.slice(0, 7) || jetzt(), l = [];
    for (let m = jetzt(), n = 0; n < 36 && (n < 6 || m >= erster); m = plusMonate(m, -1), n++) l.unshift([m, L.monatswerte(S, m).ein]);
    const hoch = Math.max(1, ...l.map(x => x[1]));
    return `<div class="monate wisch" role="group" aria-label="Monat wählen">${l.map(([m, ein]) => `<button type="button" data-akt="monat" data-monat="${m}" aria-pressed="${m === monat()}" aria-label="${fMonat(m)}, ${geld(ein)} eingenommen"><span><i style="--h:${Math.round(ein / hoch * 100)}%"></i></span><b>${fMonatKurz(m)}</b></button>`).join('')}</div>`;
  }

  seite('geld', { titel: 'Geld', taste: ['Geld eintragen', 'geld-neu'], kopf: () => `<h1 tabindex="-1">Geld</h1>${monate()}`,
    inhalt: () => { const S = BD.S, m = monat(), w = L.monatswerte(S, m), l = L.geldListe(S, m), offen = L.nichtKassiert(S), gern = L.beliebt(S, m), kurz = alles === m ? l : l.slice(0, 12), tage = [...new Set(kurz.map(x => x.datum))];
      return `<section class="rechnung"><h2>${fMonat(m)}</h2><dl><div class="summe"><dt>Bleibt übrig</dt><dd>${geld(w.rest)}</dd></div><div><dt>Eingenommen</dt><dd>${geld(w.ein)}</dd>${w.trinkgeld ? `<dt>und ${geld(w.trinkgeld)} Trinkgeld</dt>` : ''}</div><div><dt>Ausgegeben</dt><dd>${geld(-w.aus)}</dd></div></dl></section>
        ${offen.length ? abschnitt('Noch nicht kassiert', `<div class="liste">${offen.map(t => zeile({ titel: L.name(S, t.kid), sub: `${fRel(t.datum)}, ${esc(t.was)}`, rechts: geld(t.preis), akt: 'termin', d: { id: t.id } })).join('')}</div>`) : ''}
        ${gern.length > 1 ? abschnitt('Am meisten gemacht', `<ol class="beliebt">${gern.map(x => `<li><span>${esc(x.name)}</span> <b>${x.n}-mal</b><i style="--b:${Math.round(x.n / gern[0].n * 100)}%"></i></li>`).join('')}</ol>`) : ''}
        ${l.length ? `<div class="nach-tag">${tage.map(t => `<h2>${fRel(t)}</h2><div class="liste">${kurz.filter(x => x.datum === t).map(x => zeile({ titel: x.titel, sub: x.sub ? `${esc(x.sub)}, ${BD.zahlweise(x.zahlung, 1)}` : '', rechts: `<span class="${x.betrag > 0 ? '' : 'raus'}">${geld(x.betrag)}</span>`, akt: x.tid ? 'termin' : x.gid ? 'gutschein' : 'buchung', d: { id: x.tid || x.gid || x.bid } })).join('')}</div>`).join('')}</div>${l.length > kurz.length ? knopf(`Alle ${l.length} Einträge zeigen`, { akt: 'geld-alle', art: 'still' }) : ''}` : '<p class="leise zu-text">In diesem Monat steht noch nichts.</p>'}`; } });
  aktionen.monat = d => { M = d.monat === jetzt() ? '' : d.monat; BD.zeige(); };
  aktionen['geld-alle'] = () => { alles = monat(); BD.zeige(); };

  /* ---------- Etwas eintragen, das nicht über einen Termin läuft ---------- */
  const WOFUER = { aus: ['Material', 'Miete', 'Werbung', 'Versicherung'], ein: ['Produkt verkauft', 'Trinkgeld'] };
  blaetter.buchung = ({ id }) => { const b = id ? L.finde(BD.S, 'buchungen', id) : { datum: heute(), was: '', betrag: 0 }; if (!b) return null;
    return { titel: id ? 'Eintrag ändern' : 'Geld eintragen', inhalt: `<form data-form="buchung" id="bf" class="form"><input type="hidden" name="id" value="${esc(id || '')}">
        ${chips('Ausgegeben oder eingenommen?', 'art', [['aus', 'Ausgegeben'], ['ein', 'Eingenommen']], b.betrag > 0 ? 'ein' : 'aus', { stumm: true, klasse: 'halb' })}
        ${feld('Wie viel?', 'betrag', b.betrag ? betrag(Math.abs(b.betrag)) : '', { einheit: '€', inputmode: 'decimal', klasse: 'gross', maxlength: 12, ...(id ? {} : { 'data-fokus': true }) })}
        <div>${feld('Wofür?', 'was', b.was, { maxlength: 60 })}${Object.entries(WOFUER).map(([a, l]) => `<div class="vorschlaege nur-${a}">${l.map(w => `<button type="button" class="chip-knopf" data-akt="b-was" data-was="${w}">${w}</button>`).join('')}</div>`).join('')}</div>
        ${feld('Wann?', 'datum', b.datum, { typ: 'date', max: heute() })}</form>`,
      fuss: `${id ? knopf('Löschen', { akt: 'buchung-weg', d: { id }, art: 'gefahr', i: 'trash' }) : ''}${knopf(id ? 'Speichern' : 'Eintragen', { typ: 'submit', form: 'bf', art: 'haupt' })}` }; };
  aktionen['geld-neu'] = () => BD.blatt('buchung');
  aktionen.buchung = d => BD.blatt('buchung', { id: d.id });
  aktionen['b-was'] = d => { $('#f-was').value = d.was; };
  formulare.buchung = w => { const b = Math.abs(num(w.betrag)); if (!b) return BD.meldung('Der Betrag fehlt noch.');
    const x = { datum: w.datum && w.datum <= heute() ? w.datum : heute(), was: w.was || (w.art === 'ein' ? 'Einnahme' : 'Ausgabe'), betrag: w.art === 'ein' ? b : -b }; BD.blattZu(true); M = x.datum.slice(0, 7) === jetzt() ? '' : x.datum.slice(0, 7);
    BD.aendern(`${geld(b)} ${w.art === 'ein' ? 'eingenommen' : 'ausgegeben'}`, S => { if (w.id) Object.assign(L.finde(S, 'buchungen', w.id), x); else S.buchungen.push({ id: BD.neu('b'), ...x }); }); };
  aktionen['buchung-weg'] = d => { BD.blattZu(true); BD.aendern('Eintrag gelöscht', S => { S.buchungen = S.buchungen.filter(b => b.id !== d.id); }); };
}
