'use strict';
/* BeautyDesk – Gutscheine verkaufen und einlösen, Stempelkarte. Beides lässt sich beim Kassieren benutzen. */
{
  const { esc, ic, heute, geld, wort, summe, fDatum, fKurz, klein, num, betrag, $, seite, aktionen, blaetter, formulare, live, knopf, feld, zeile, abschnitt } = BD, L = BD.logik;
  const sauber = t => t.replace(/\s+/g, ' ').trim(), cent = n => Math.round(n * 100) / 100;

  /* ================= Gutscheine ================= */
  const G = id => L.finde(BD.S, 'gutscheine', id), fuer = g => g.name ? `Für ${g.name}` : 'Ohne Namen';
  BD.extra('gutscheine', { name: 'Gutscheine', i: 'gift~', text: 'Verkaufen und einlösen' });
  const gutschein = (g, akt, d) => zeile({ vorn: `<span class="nr drei">${g.nr}</span>`, titel: fuer(g), sub: `Verkauft am ${fDatum(g.am)}`, rechts: `${geld(g.rest)}${g.rest < g.wert ? `<small class="von">von ${geld(g.wert)}</small>` : ''}`, akt, d });
  seite('gutscheine', { tab: 'termine', zurueck: 'termine', titel: 'Gutscheine', taste: ['Gutschein verkaufen', 'gutschein-neu', 'gift'],
    kopf: () => { const l = L.offeneGutscheine(BD.S); return `<h1 tabindex="-1" ${BD.laengstes('Gutscheine')}>Gutscheine</h1>${l.length ? `<p>${wort(l.length, 'Gutschein', 'Gutscheine')} offen, zusammen ${geld(summe(l, g => g.rest))}</p>` : ''}`; },
    inhalt: () => { const S = BD.S, l = L.offeneGutscheine(S), weg = S.gutscheine.filter(g => !g.rest).sort((a, b) => b.nr - a.nr);
      return `${l.length ? `<div class="liste">${l.map(g => gutschein(g, 'gutschein', { id: g.id })).join('')}</div>` : `<p class="leise zu-text">${weg.length ? 'Alle Gutscheine sind eingelöst.' : 'Noch kein Gutschein. Beim Verkaufen bekommt jeder seine Nummer, beim Kassieren löst du ihn ein.'}</p>`}
        ${weg.length ? abschnitt('Eingelöst', `<div class="liste">${weg.slice(0, 20).map(g => zeile({ vorn: `<span class="nr drei leer">${g.nr}</span>`, titel: fuer(g), sub: `Verkauft am ${fDatum(g.am)}`, rechts: geld(g.wert), akt: 'gutschein', d: { id: g.id } })).join('')}</div>`) : ''}`; } });

  blaetter['gutschein-neu'] = () => ({ titel: 'Gutschein verkaufen', inhalt: `<form data-form="gutschein-neu" id="gnf" class="form"><div>${feld('Wie viel ist er wert?', 'betrag', '', { einheit: '€', inputmode: 'decimal', klasse: 'gross', maxlength: 8 })}<div class="vorschlaege">${[25, 50, 75, 100].map(n => `<button type="button" class="chip-knopf" data-akt="g-wert" data-n="${n}">${n} €</button>`).join('')}</div></div>${feld('Für wen?', 'name', '', { maxlength: 60, placeholder: 'Kannst du auch leer lassen' })}</form>`, fuss: knopf('Verkaufen', { typ: 'submit', form: 'gnf', art: 'haupt' }) });
  aktionen['gutschein-neu'] = () => BD.blatt('gutschein-neu');
  aktionen['g-wert'] = d => { $('#f-betrag').value = d.n; };
  formulare['gutschein-neu'] = w => { const wert = cent(Math.abs(num(w.betrag))); if (!wert) return BD.meldung('Wie viel soll er wert sein?'); const id = BD.neu('g'), nr = L.naechsteNummer(BD.S); BD.blattZu(true);
    BD.aendern('', S => { S.gutscheine.push({ id, nr, am: heute(), wert, rest: wert, name: sauber(w.name) }); S.buchungen.push({ id: BD.neu('b'), datum: heute(), was: `Gutschein ${nr} verkauft`, betrag: wert, gutschein: id }); }); BD.blatt('gutschein', { id, neu: 1 }); };

  blaetter.gutschein = ({ id, neu }) => { const g = G(id); if (!g) return null; const S = BD.S, wo = S.termine.filter(t => t.zahlung?.gutschein?.id === id).sort((a, b) => L.nachZeit(b, a));
    return { titel: `Gutschein ${g.nr}`, inhalt: `<div class="schein"><b>${geld(g.rest)}</b><span>${g.rest < g.wert ? `übrig von ${geld(g.wert)}` : esc(fuer(g))}</span>${g.rest < g.wert && g.name ? `<span>${esc(fuer(g))}</span>` : ''}<small>Verkauft am ${fDatum(g.am)}</small></div>
        ${neu ? `<p class="notiz">Schreib die Nummer ${g.nr} auf den Gutschein. Beim Einlösen suchst du danach.</p>` : g.rest ? `<form data-form="gutschein" id="gf" class="form"><input type="hidden" name="id" value="${g.id}">${feld('Wie viel wird eingelöst?', 'betrag', betrag(g.rest), { einheit: '€', inputmode: 'decimal', maxlength: 8 })}<p class="leise">Gehört er zu einem Termin, wähl ihn lieber beim Kassieren aus.</p></form>` : ''}
        ${wo.length ? `<h3>Eingelöst bei</h3><div class="liste">${wo.map(t => zeile({ titel: L.name(S, t.kid), sub: `${fKurz(t.datum)}, ${esc(t.was || 'Behandlung')}`, rechts: geld(t.zahlung.gutschein.betrag), akt: 'termin', d: { id: t.id } })).join('')}</div>` : ''}`,
      fuss: neu ? knopf('Fertig', { akt: 'blatt-alle-zu', art: 'haupt' }) : `${knopf('Löschen', { akt: 'gutschein-weg', d: { id }, art: 'gefahr', i: 'trash' })}${g.rest ? knopf('Einlösen', { typ: 'submit', form: 'gf', art: 'haupt' }) : ''}` }; };
  aktionen.gutschein = d => BD.blatt('gutschein', { id: d.id });
  formulare.gutschein = w => { const g = G(w.id), n = cent(Math.abs(num(w.betrag))); if (!n) return BD.meldung('Der Betrag fehlt noch.'); if (n > g.rest) return BD.meldung(`Darauf sind nur noch ${geld(g.rest)}.`); BD.blattZu(true); BD.aendern(`${geld(n)} eingelöst`, () => { const x = G(w.id); x.rest = cent(x.rest - n); }); };
  aktionen['gutschein-weg'] = d => { const { nr } = G(d.id); BD.blattZu(true); BD.aendern(`Gutschein ${nr} gelöscht`, S => { S.gutscheine = S.gutscheine.filter(g => g.id !== d.id); S.buchungen = S.buchungen.filter(b => b.gutschein !== d.id); }); };

  /* Beim Kassieren: nach Nummer oder Name suchen und antippen */
  let Q = ''; const treffer = () => { const q = klein(Q.trim()), l = L.offeneGutscheine(BD.S).filter(g => !q || String(g.nr).includes(q) || klein(g.name).includes(q)); return l.length ? `<div class="liste">${l.slice(0, 30).map(g => gutschein(g, 'kasse-nimm', { id: g.id })).join('')}</div>` : '<p class="leise zu-text">Keinen offenen Gutschein gefunden.</p>'; };
  blaetter['kasse-gutscheine'] = () => ({ titel: 'Welcher Gutschein?', klasse: 'hoch', inhalt: `${L.offeneGutscheine(BD.S).length > 5 ? `<label class="suche oben-auf">${ic('magnifying-glass')}<input type="search" id="g-suche" value="${esc(Q)}" data-live="g-suche" placeholder="Nummer oder Name" aria-label="Gutschein suchen" autocomplete="off"></label>` : ''}<div id="g-treffer">${treffer()}</div>` });
  live['g-suche'] = v => { Q = v; $('#g-treffer').innerHTML = treffer(); };
  aktionen['kasse-gutscheine'] = () => { Q = ''; BD.blatt('kasse-gutscheine'); };

  /* ================= Stempelkarte ================= */
  const an = () => BD.S.extras.includes('stempel'), K = id => L.finde(BD.S, 'kundinnen', id);
  BD.extra('stempel', { name: 'Stempelkarte', kurz: 'Stempel', i: 'seal-check~', text: 'Nach genug Besuchen gibt es ein Geschenk', stand: S => { const n = S.kundinnen.filter(k => L.stempel(S, k.id).voll).length; return n ? { zahl: n, sagt: `${n} voll` } : {}; } });
  const reihe = n => { const z = BD.S.stempel.ziel; return `<span class="stempel" role="img" aria-label="${n} von ${z} Stempeln">${Array.from({ length: z }, (_, i) => `<i${i < n ? ' class="da"' : ''}></i>`).join('')}</span>`; };
  const einloesen = (kid, klasse = 'klein') => knopf('Einlösen', { akt: 'stempel-weg', d: { kid }, i: 'gift', klasse });
  seite('stempel', { tab: 'termine', zurueck: 'termine', titel: 'Stempelkarte', rechts: () => knopf('Ändern', { akt: 'stempel-aendern', art: 'still' }),
    kopf: () => `<h1 tabindex="-1" ${BD.laengstes('Stempelkarte')}>Stempelkarte</h1><p>Nach ${BD.S.stempel.ziel} Besuchen: ${esc(BD.S.stempel.was)}</p>`,
    inhalt: () => { const S = BD.S, l = S.kundinnen.map(k => ({ k, ...L.stempel(S, k.id) })).filter(x => x.n).sort((a, b) => b.n - a.n || a.k.name.localeCompare(b.k.name, 'de')), voll = l.filter(x => x.voll), rest = l.filter(x => !x.voll);
      if (!l.length) return `<p class="leise zu-text">Noch keine Stempel. Jeder bezahlte Besuch ab dem ${fDatum(S.stempel.seit)} zählt von selbst.</p>`;
      return `${voll.length ? abschnitt('Geschenk fällig', `<div class="liste">${voll.map(({ k, n }) => `<div class="zeile faellig"><span class="z-text"><b>${esc(k.name)}</b>${reihe(n)}</span>${einloesen(k.id)}</div>`).join('')}</div>`) : ''}
        ${rest.length ? abschnitt(voll.length ? 'Auf dem Weg' : '', `<div class="liste">${rest.map(({ k, n }) => zeile({ titel: k.name, sub: reihe(n), rechts: `<small>${n} von ${S.stempel.ziel}</small>`, hash: 'kundin-' + k.id })).join('')}</div>`) : ''}`; } });
  aktionen['stempel-weg'] = d => BD.aendern(`Geschenk für ${K(d.kid).name} eingelöst`, S => { const k = K(d.kid); k.belohnt = (k.belohnt || 0) + S.stempel.ziel; });
  /* Im Termin und beim Kassieren: nur, wenn etwas fällig ist */
  BD.belohnung = kid => an() && K(kid) && L.stempel(BD.S, kid).voll ? `<div class="belohnung">${ic('seal-check~')}<span>Stempelkarte voll: ${esc(BD.S.stempel.was)}</span>${einloesen(kid)}</div>` : '';
  /* Auf der Karte der Kundin */
  BD.stempelAbschnitt = kid => { if (!an()) return ''; const { n, voll } = L.stempel(BD.S, kid), s = BD.S.stempel; return abschnitt('Stempelkarte', `<div class="karte stempelkarte">${reihe(n)}<p>${voll ? `Voll: ${esc(s.was)}` : `Noch ${wort(s.ziel - n, 'Besuch', 'Besuche')} bis: ${esc(s.was)}`}</p>${voll ? einloesen(kid, '') : ''}</div>`); };
  blaetter.stempel = () => { const s = BD.S.stempel; return { titel: 'Stempelkarte ändern', inhalt: `<form data-form="stempel" id="stf" class="form">${BD.anzahl('Nach wie vielen Besuchen?', 'ziel', s.ziel)}${feld('Was gibt es dann?', 'was', s.was, { maxlength: 60, placeholder: '10 € geschenkt' })}${feld('Besuche zählen ab', 'seit', s.seit, { typ: 'date', max: heute() })}</form>`, fuss: knopf('Speichern', { typ: 'submit', form: 'stf', art: 'haupt' }) }; };
  aktionen['stempel-aendern'] = () => BD.blatt('stempel');
  formulare.stempel = w => { const ziel = Math.round(num(w.ziel)), was = sauber(w.was); if (ziel < 2) return BD.meldung('Nimm mindestens 2 Besuche.'); if (ziel > 20) return BD.meldung('Nimm höchstens 20 Besuche.'); if (!was) return BD.meldung('Was gibt es dann geschenkt?'); BD.blattZu(true); BD.aendern('Gespeichert', S => { S.stempel = { ziel, was, seit: w.seit && w.seit <= heute() ? w.seit : S.stempel.seit }; }); };
}
