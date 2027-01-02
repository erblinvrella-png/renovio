'use strict';
/* BeautyDesk – Rechenlogik. Reine Funktionen auf dem Datenstand S, ohne Oberfläche.
   Termin:  { id, kid, dids, was, art, datum, von, dauer, preis, mid, status, zahlung: { datum, womit, betrag }, karte }
            status: offen, fertig oder fehlte (nicht gekommen). Nachgetragene Behandlungen haben keine Uhrzeit (von: '').
            Mit Gutschein bezahlt: zahlung.gutschein = { id, betrag }, dann ist zahlung.betrag nur, was bar oder mit Karte dazukam. zahlung.trinkgeld steht für sich.
   Pause:   { id, mid, datum, von, dauer, was }, belegt Zeit wie ein Termin
   Buchung: { id, datum, was, betrag }, bei Ausgaben ist betrag negativ. gutschein: id, wenn es der Verkauf eines Gutscheins war */
{
  const { heute, jetztMin, minuten, uhr, plusTage, wochentag, feiertag, tageBisGeburtstag, summe, klein } = BD;

  const finde = (S, art, id) => S[art].find(x => x.id === id);
  const name = (S, kid) => finde(S, 'kundinnen', kid)?.name || 'Ehemalige Kundin';
  const bis = t => minuten(t.von) + t.dauer;
  const belegt = t => !!t.von && t.status !== 'fehlte';
  const nachZeit = (a, b) => (a.datum + (a.von || '99')).localeCompare(b.datum + (b.von || '99'));
  const vorbei = t => t.datum < heute() || (t.datum === heute() && (!t.von || bis(t) <= jetztMin()));
  const laeuft = t => t.status === 'offen' && t.datum === heute() && minuten(t.von) <= jetztMin() && bis(t) > jetztMin();
  /* Mehrere Behandlungen in einem Termin: Namen, Dauer und Preis zusammen */
  const zusammen = (S, dids) => { const l = dids.map(d => finde(S, 'dienste', d)).filter(Boolean); return { was: l.map(d => d.name).join(' + '), art: l[0]?.art || S.laden.arten[0], dauer: summe(l, d => d.dauer), preis: summe(l, d => d.preis) }; };

  /* ---------- Kalender ---------- */
  const termineAm = (S, datum, mid) => S.termine.filter(t => t.datum === datum && (!mid || t.mid === mid)).sort(nachZeit);
  const urlaub = (S, datum) => S.laden.urlaub.find(u => u.von <= datum && datum <= u.bis) || null;
  const oeffnung = (S, datum) => { const z = S.laden.woche[wochentag(datum)]; return z && !feiertag(datum) && !urlaub(S, datum) ? z.map(minuten) : null; };
  const pausenAm = (S, datum, mid) => S.pausen.filter(p => p.datum === datum && (!mid || p.mid === mid));
  /* Termine und Pausen: alles, was Zeit belegt */
  const belegtAm = (S, datum, mid, ohne) => [...termineAm(S, datum, mid).filter(belegt), ...pausenAm(S, datum, mid)].filter(t => t.id !== ohne).sort(nachZeit);
  /* Freie Anfangszeiten: jede halbe Stunde und direkt im Anschluss an einen Termin, damit keine Lücken entstehen */
  function freieZeiten(S, { datum, dauer, mid, ohne }) {
    const z = oeffnung(S, datum); if (!z || datum < heute()) return [];
    const voll = belegtAm(S, datum, mid, ohne).map(t => [minuten(t.von), bis(t)]), frueh = datum === heute() ? jetztMin() : 0, starts = voll.map(([, b]) => b);
    for (let v = z[0]; v < z[1]; v += 30) starts.push(v);
    return [...new Set(starts)].filter(v => v >= z[0] && v >= frueh && v + dauer <= z[1] && !voll.some(([a, b]) => v < b && v + dauer > a)).sort((a, b) => a - b).map(uhr);
  }
  /* Lücken von mindestens einer halben Stunde, für die Tagesansicht */
  function luecken(S, datum, mid) {
    const z = oeffnung(S, datum), l = []; if (!z || datum < heute()) return l;
    let ab = datum === heute() ? Math.max(z[0], Math.ceil(jetztMin() / 15) * 15) : z[0];
    for (const t of belegtAm(S, datum, mid)) { if (minuten(t.von) - ab >= 30) l.push([ab, minuten(t.von)]); ab = Math.max(ab, bis(t)); }
    if (z[1] - ab >= 30) l.push([ab, z[1]]);
    return l.map(([a, b]) => ({ von: uhr(a), bis: uhr(b), ganz: a === z[0] && b === z[1] }));
  }
  const konflikt = (S, { id, datum, von, dauer, mid }) => von ? belegtAm(S, datum, mid, id).find(t => minuten(von) < bis(t) && minuten(von) + dauer > minuten(t.von)) || null : null;

  /* ---------- Kundinnen ---------- */
  /* Nummern finden sich mit und ohne Leerzeichen, und 0170 findet auch +49 170 */
  const ziffern = t => t.replace(/\D/g, ''), ohneVorwahl = t => ziffern(t).replace(/^((00)?49|0)/, '');
  const suche = (S, q) => { const w = klein(q).trim(), nr = /^[\d\s+/().-]+$/.test(w) && ziffern(w).length > 2 ? w : '', kurz = ohneVorwahl(nr);
    return S.kundinnen.filter(k => !w || klein(k.name).includes(w) || (nr && ziffern(k.tel).includes(ziffern(nr))) || (kurz && ohneVorwahl(k.tel).startsWith(kurz))).sort((a, b) => a.name.localeCompare(b.name, 'de')); };
  /* Neueste zuerst, am selben Tag das zuletzt Eingetragene */
  const besuche = (S, kid) => S.termine.filter(t => t.kid === kid && (t.status !== 'offen' || t.karte)).reverse().sort((a, b) => nachZeit(b, a));
  const naechster = (S, kid) => S.termine.filter(t => t.kid === kid && t.status === 'offen' && !vorbei(t)).sort(nachZeit)[0] || null;
  const letzteKarte = (S, kid, art) => besuche(S, kid).find(t => t.karte && (!art || t.karte.art === art)) || null;
  /* Wer am 29. Februar geboren ist, feiert in anderen Jahren am 1. März */
  const geburtstage = (S, datum) => { const schalt = new Date(+datum.slice(0, 4), 1, 29).getMonth() === 1, tag = datum.slice(5); return S.kundinnen.filter(k => k.geb && (k.geb.slice(5) === tag || (!schalt && tag === '03-01' && k.geb.slice(5) === '02-29'))); };

  /* Letzter Besuch vor mehr als acht Wochen und noch kein neuer Termin. Wer am längsten weg ist, steht oben. */
  const langeNicht = (S, tage = 56) => { const war = {}, kommt = new Set(); S.termine.forEach(t => { if (t.status === 'fertig') { if (!(war[t.kid] > t.datum)) war[t.kid] = t.datum; } else if (t.status === 'offen' && !vorbei(t)) kommt.add(t.kid); }); return S.kundinnen.filter(k => war[k.id] && war[k.id] < plusTage(heute(), -tage) && !kommt.has(k.id)).sort((a, b) => war[a.id].localeCompare(war[b.id])); };
  const geburtstagBald = (S, tage = 14) => S.kundinnen.filter(k => k.geb && tageBisGeburtstag(k.geb) <= tage).sort((a, b) => tageBisGeburtstag(a.geb) - tageBisGeburtstag(b.geb));
  /* Jeder bezahlte Besuch seit dem ersten Tag der Stempelkarte ist ein Stempel. kundin.belohnt: so viele sind schon eingelöst. */
  const stempel = (S, kid) => { const n = Math.max(0, S.termine.filter(t => t.kid === kid && t.zahlung && t.datum >= S.stempel.seit).length - (finde(S, 'kundinnen', kid)?.belohnt || 0)); return { n, voll: n >= S.stempel.ziel }; };

  /* ---------- Geld ---------- */
  /* Was die Behandlung gebracht hat, egal ob bar, mit Karte oder mit Gutschein */
  const bezahlt = t => t.zahlung ? t.zahlung.betrag + (t.zahlung.gutschein?.betrag || 0) : 0;
  /* Die Zahlung eines Termins eintragen oder wegnehmen (z: null). Was vom Gutschein kam, geht erst zurück und dann neu ab. */
  const cent = n => Math.round(n * 100) / 100, aufGutschein = (S, z, n) => { const g = z?.gutschein && finde(S, 'gutscheine', z.gutschein.id); if (g) g.rest = Math.min(g.wert, Math.max(0, cent(g.rest + n * z.gutschein.betrag))); };
  const zahle = (S, t, z) => { aufGutschein(S, t.zahlung, 1); t.zahlung = z; aufGutschein(S, z, -1); };
  const umsatz = (S, kid) => summe(S.termine.filter(t => t.kid === kid), bezahlt);
  function geldListe(S, monat) {
    const t = S.termine.filter(t => t.zahlung?.datum.startsWith(monat)).map(t => ({ datum: t.zahlung.datum, titel: name(S, t.kid), sub: t.was, betrag: t.zahlung.betrag, zahlung: t.zahlung, trinkgeld: t.zahlung.trinkgeld || 0, tid: t.id }));
    const b = S.buchungen.filter(b => b.datum.startsWith(monat)).map(b => ({ datum: b.datum, titel: b.was, sub: '', betrag: b.betrag, bid: b.id, gid: b.gutschein }));
    return [...t, ...b].reverse().sort((a, b) => b.datum.localeCompare(a.datum));
  }
  const monatswerte = (S, monat) => { const l = geldListe(S, monat), ein = summe(l, x => Math.max(0, x.betrag)), aus = summe(l, x => Math.max(0, -x.betrag)), trinkgeld = summe(l, x => x.trinkgeld); return { ein, aus, trinkgeld, rest: ein + trinkgeld - aus }; };
  const nichtKassiert = S => S.termine.filter(t => t.status === 'offen' && vorbei(t)).sort(nachZeit);
  /* Die häufigsten Behandlungen eines Monats */
  function beliebt(S, monat, wieViele = 3) {
    const n = {}; S.termine.filter(t => t.status === 'fertig' && t.datum.startsWith(monat)).forEach(t => { const l = t.dids.map(d => finde(S, 'dienste', d)?.name).filter(Boolean); (l.length ? l : [t.was]).forEach(w => { if (w) n[w] = (n[w] || 0) + 1; }); });
    return Object.entries(n).map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, 'de')).slice(0, wieViele);
  }

  /* ---------- Extras ---------- */
  const erledigt = S => S.haken.am === heute() ? S.haken.ids : [];
  const nachkaufen = S => S.material.filter(m => m.menge <= m.ab);
  const offeneGutscheine = S => S.gutscheine.filter(g => g.rest > 0).sort((a, b) => b.nr - a.nr), naechsteNummer = S => Math.max(100, ...S.gutscheine.map(g => g.nr)) + 1;
  const rund = n => Math.round(n * 10) / 10, mischung = (gramm, teil) => ({ entwickler: rund(gramm * teil), zusammen: rund(gramm + gramm * teil) });
  /* Fotos aus Behandlungen (danach, sonst vorher) und eigene Bilder, neueste zuerst, jedes nur einmal */
  function galerie(S) {
    const da = new Set(), l = [...S.termine.filter(t => t.karte?.nachher || t.karte?.vorher).map(t => ({ bild: t.karte.nachher || t.karte.vorher, datum: t.datum, tid: t.id })), ...S.werke.map(w => ({ bild: w.bild, datum: w.am, wid: w.id }))];
    return l.sort((a, b) => b.datum.localeCompare(a.datum)).filter(x => { const k = x.bild.id || x.bild.src; return !da.has(k) && da.add(k); });
  }

  /* ---------- Eigene Angaben ---------- */
  /* Als Text. Der Name steht in der Behandlung selbst, damit auch lesbar bleibt, was der Laden inzwischen gelöscht hat. */
  const eigenes = k => (k.eigen || []).map(e => `${e.name}: ${e.text}`).join(', ');
  /* „Normal, Sensitiv“ oder eins je Zeile. Das Komma in 0,07 trennt nicht, die in 10,11,12 schon. */
  const teile = t => [...new Set(t.replace(/\d+(,\d+){2,}/g, z => z.match(/0,\d+|\d+/g).join('\n')).replace(/(\D),/g, '$1\n').replace(/,(?!\d)/g, '\n').split(/[\n;]/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean))];

  BD.logik = { finde, name, bis, belegt, nachZeit, vorbei, laeuft, zusammen, termineAm, urlaub, oeffnung, pausenAm, freieZeiten, luecken, konflikt, suche, besuche, naechster, letzteKarte, geburtstage, langeNicht, geburtstagBald, stempel, bezahlt, zahle, umsatz, geldListe, monatswerte, nichtKassiert, beliebt, erledigt, nachkaufen, offeneGutscheine, naechsteNummer, mischung, galerie, eigenes, teile };
}
